-- Orders. Rows are created only by trusted server code (service role or a
-- security definer function added in Phase 5). No insert or delete policy
-- exists for anon or authenticated users, so the browser can never write a
-- total, price or stock figure.

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique default ('SF-' || nextval('public.order_number_seq')),
  user_id uuid references auth.users (id) on delete set null,
  status public.order_status not null default 'pending',
  customer_name text not null check (btrim(customer_name) <> ''),
  customer_phone text not null check (customer_phone ~ '^01[3-9][0-9]{8}$'),
  customer_email text,
  shipping_district text not null check (btrim(shipping_district) <> ''),
  shipping_area text,
  shipping_address text not null check (btrim(shipping_address) <> ''),
  note text,
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  delivery_minor bigint not null check (delivery_minor >= 0),
  total_minor bigint not null,
  locale text not null default 'bn' check (locale in ('bn', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_minor = subtotal_minor - discount_minor + delivery_minor)
);

create index orders_user_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);
create index orders_created_idx on public.orders (created_at desc);

create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

-- Name, SKU, variant and price are copied at purchase time so a later product
-- edit never changes an old order.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  sku text not null,
  product_name_bn text not null,
  product_name_en text not null,
  variant_label_bn text not null,
  variant_label_en text not null,
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  quantity integer not null check (quantity > 0),
  line_total_minor bigint not null,
  check (line_total_minor = unit_price_minor * quantity)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_status_history_order_idx on public.order_status_history (order_id);

create or replace function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, from_status, to_status, changed_by)
    values (new.id, null, new.status, (select auth.uid()));
  elsif new.status is distinct from old.status then
    insert into public.order_status_history (order_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, (select auth.uid()));
  end if;
  return null;
end;
$$;

create trigger orders_status_history
after insert or update of status on public.orders
for each row execute function public.log_order_status();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy "orders read own or staff" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

create policy "orders staff update" on public.orders
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "order_items read own or staff" on public.order_items
  for select to authenticated
  using (
    public.is_staff()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))
  );

create policy "order_status_history read own or staff" on public.order_status_history
  for select to authenticated
  using (
    public.is_staff()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))
  );

-- Even staff can change only the status from the browser-facing API.
revoke update on public.orders from authenticated;
grant update (status) on public.orders to authenticated;
