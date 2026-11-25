-- Phase 6 (2 of 4): controlled stock changes. Staff no longer write the
-- inventory table directly. Every change goes through adjust_inventory(), which
-- locks the row, refuses to go below the reserved quantity and records who
-- changed what and why.

create table public.inventory_movements (
  id bigint generated always as identity primary key,
  variant_id uuid references public.product_variants (id) on delete set null,
  sku text not null,
  delta integer not null check (delta <> 0),
  quantity_after integer not null check (quantity_after >= 0),
  reason text not null check (reason in ('restock', 'correction', 'damaged', 'return_ok', 'other')),
  note text check (note is null or length(note) <= 300),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index inventory_movements_variant_idx on public.inventory_movements (variant_id, created_at desc);
create index inventory_movements_created_idx on public.inventory_movements (created_at desc);

alter table public.inventory_movements enable row level security;

-- Read only. Rows are written by adjust_inventory() and nothing else.
create policy "inventory_movements staff read" on public.inventory_movements
  for select to authenticated
  using (public.is_staff());

revoke insert, update, delete on public.inventory_movements from authenticated;
revoke insert, update, delete on public.inventory from authenticated;

-- Every variant has a stock row from the moment it exists.
create or replace function public.create_inventory_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.inventory (variant_id) values (new.id) on conflict (variant_id) do nothing;
  return new;
end;
$$;

create trigger product_variants_inventory
after insert on public.product_variants
for each row execute function public.create_inventory_row();

insert into public.inventory (variant_id)
select id from public.product_variants
on conflict (variant_id) do nothing;

-- Adds or removes stock. Returns the new quantity.
-- Errors: ERR_NOT_STAFF, ERR_INVALID_INPUT, ERR_BELOW_RESERVED.
create or replace function public.adjust_inventory(p_variant uuid, p_delta integer, p_reason text, p_note text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sku text;
  v_row public.inventory%rowtype;
  v_after integer;
begin
  if not public.is_staff() then
    raise exception 'ERR_NOT_STAFF';
  end if;
  if p_delta is null or p_delta = 0 or abs(p_delta) > 100000
     or p_reason not in ('restock', 'correction', 'damaged', 'return_ok', 'other') then
    raise exception 'ERR_INVALID_INPUT';
  end if;

  select sku into v_sku from public.product_variants where id = p_variant;
  if v_sku is null then
    raise exception 'ERR_INVALID_INPUT';
  end if;

  insert into public.inventory (variant_id) values (p_variant) on conflict (variant_id) do nothing;
  select * into v_row from public.inventory where variant_id = p_variant for update;

  v_after := v_row.quantity + p_delta;
  if v_after < v_row.reserved then
    raise exception 'ERR_BELOW_RESERVED';
  end if;

  update public.inventory set quantity = v_after where variant_id = p_variant;
  insert into public.inventory_movements (variant_id, sku, delta, quantity_after, reason, note, created_by)
  values (p_variant, v_sku, p_delta, v_after, p_reason, nullif(btrim(p_note), ''), (select auth.uid()));
  return v_after;
end;
$$;

-- Changes the "low stock" warning level of one variant.
create or replace function public.set_low_stock_threshold(p_variant uuid, p_threshold integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'ERR_NOT_STAFF';
  end if;
  if p_threshold is null or p_threshold < 0 or p_threshold > 100000 then
    raise exception 'ERR_INVALID_INPUT';
  end if;
  insert into public.inventory (variant_id, low_stock_threshold) values (p_variant, p_threshold)
  on conflict (variant_id) do update set low_stock_threshold = excluded.low_stock_threshold;
end;
$$;

revoke execute on function public.adjust_inventory(uuid, integer, text, text) from public, anon;
revoke execute on function public.set_low_stock_threshold(uuid, integer) from public, anon;
grant execute on function public.adjust_inventory(uuid, integer, text, text) to authenticated;
grant execute on function public.set_low_stock_threshold(uuid, integer) to authenticated;
