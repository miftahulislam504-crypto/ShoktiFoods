-- Stock per variant. Exact quantities are staff-only; the storefront reads
-- only the boolean in public.variant_availability.

create table public.inventory (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  reserved integer not null default 0 check (reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now(),
  check (reserved <= quantity)
);

create trigger inventory_updated_at before update on public.inventory
for each row execute function public.set_updated_at();

alter table public.inventory enable row level security;

create policy "inventory staff all" on public.inventory
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Deliberately runs with the view owner's rights (not security_invoker): it
-- exposes only published, active variants and a yes/no, never the quantity.
-- Supabase's linter flags this pattern; it is intended here.
create view public.variant_availability as
select
  v.id as variant_id,
  v.product_id,
  coalesce(i.quantity - i.reserved > 0, false) as in_stock
from public.product_variants v
join public.products p on p.id = v.product_id and p.status = 'published'
left join public.inventory i on i.variant_id = v.id
where v.is_active;

revoke all on public.variant_availability from public;
grant select on public.variant_availability to anon, authenticated;
