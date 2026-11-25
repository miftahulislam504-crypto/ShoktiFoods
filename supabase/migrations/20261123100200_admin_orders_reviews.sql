-- Phase 6 (3 of 4): payment rules and review moderation.

-- Payment status moves, enforced for every update from any source. Mirrored in
-- src/features/orders/payment-rules.ts (a test compares the two).
--   unpaid                -> paid, failed      (cash on delivery: only once shipped or delivered)
--   pending_verification  -> paid, failed
--   paid                  -> refunded          (only after the order is cancelled or returned)
-- Nothing is marked paid on a cancelled or returned order.
-- Errors: ERR_PAYMENT_TRANSITION, ERR_REFUND_RULE, ERR_PAYMENT_ORDER_CLOSED, ERR_COD_NOT_SHIPPED.
create or replace function public.guard_payment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.order_status;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  select status into v_order from public.orders where id = new.order_id;

  if not (
    (old.status = 'unpaid' and new.status in ('paid', 'failed'))
    or (old.status = 'pending_verification' and new.status in ('paid', 'failed'))
    or (old.status = 'paid' and new.status = 'refunded')
  ) then
    raise exception 'ERR_PAYMENT_TRANSITION';
  end if;
  if new.status = 'refunded' and v_order not in ('cancelled', 'returned') then
    raise exception 'ERR_REFUND_RULE';
  end if;
  if new.status = 'paid' and v_order in ('cancelled', 'returned') then
    raise exception 'ERR_PAYMENT_ORDER_CLOSED';
  end if;
  if new.status = 'paid' and new.method = 'cod' and v_order not in ('shipped', 'delivered') then
    raise exception 'ERR_COD_NOT_SHIPPED';
  end if;
  return new;
end;
$$;

-- Runs before payments_stamp_verification (triggers fire in name order).
create trigger payments_guard_status
before update of status on public.payments
for each row execute function public.guard_payment_status();

-- Reviews. A review belongs to one order line, so "verified purchase" is a
-- database fact. Customers submit reviews through server code (a later task);
-- staff can only moderate: change the status, never the text or the rating.
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  reviewer_name text not null check (btrim(reviewer_name) <> ''),
  rating smallint not null check (rating between 1 and 5),
  body text not null default '' check (length(body) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, product_id)
);

create index reviews_status_idx on public.reviews (status, created_at desc);
create index reviews_product_idx on public.reviews (product_id);

create trigger reviews_updated_at before update on public.reviews
for each row execute function public.set_updated_at();

alter table public.reviews enable row level security;

create policy "reviews public read approved" on public.reviews
  for select to anon, authenticated
  using (status = 'approved');

create policy "reviews staff all" on public.reviews
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

revoke insert, update, delete on public.reviews from anon, authenticated;
grant update (status) on public.reviews to authenticated;

create trigger reviews_audit after update on public.reviews
for each row execute function public.audit_row_change('review', 'id');
