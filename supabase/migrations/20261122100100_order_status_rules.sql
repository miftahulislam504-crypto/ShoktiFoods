-- Phase 5 (1 of 2): order status rules, stock effects and payment stamping.
-- The order creation function is in the next migration.
--
-- Stock model (inventory.quantity / inventory.reserved):
--   new order            reserved + qty          (stock is held, not yet gone)
--   shipped              quantity - qty, reserved - qty
--   cancelled before shipping    reserved - qty  (stock is released)
--   cancelled after shipping     quantity + qty  (the parcel came back)
--   delivered -> returned        no automatic change (a returned product may be
--                                spoiled; staff adjust stock by hand)

-- Secret used to show a guest their own confirmation page. It is never put in a
-- URL; the server keeps it in an httpOnly cookie after the order is placed.
alter table public.orders add column public_token uuid not null default gen_random_uuid();

-- Allowed order status changes. Kept as a plain CASE so a test can read it and
-- compare it with src/features/orders/status.ts.
create or replace function public.order_transition_allowed(from_status public.order_status, to_status public.order_status)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case from_status
    when 'pending' then to_status in ('confirmed', 'cancelled')
    when 'confirmed' then to_status in ('processing', 'cancelled')
    when 'processing' then to_status in ('shipped', 'cancelled')
    when 'shipped' then to_status in ('delivered', 'cancelled')
    when 'delivered' then to_status in ('returned')
    else false
  end;
$$;

-- Runs for every status change, whoever makes it (staff from the browser API,
-- server code, SQL): invalid jumps are rejected and stock follows the status.
create or replace function public.guard_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  if not public.order_transition_allowed(old.status, new.status) then
    raise exception 'ERR_ORDER_TRANSITION' using detail = old.status::text || ' -> ' || new.status::text;
  end if;

  if new.status = 'shipped' then
    update public.inventory as i
       set quantity = i.quantity - t.qty, reserved = i.reserved - t.qty
      from (select variant_id, sum(quantity)::integer as qty from public.order_items
             where order_id = new.id and variant_id is not null group by variant_id) as t
     where i.variant_id = t.variant_id;
  elsif new.status = 'cancelled' and old.status in ('pending', 'confirmed', 'processing') then
    update public.inventory as i
       set reserved = greatest(i.reserved - t.qty, 0)
      from (select variant_id, sum(quantity)::integer as qty from public.order_items
             where order_id = new.id and variant_id is not null group by variant_id) as t
     where i.variant_id = t.variant_id;
  elsif new.status = 'cancelled' and old.status = 'shipped' then
    update public.inventory as i
       set quantity = i.quantity + t.qty
      from (select variant_id, sum(quantity)::integer as qty from public.order_items
             where order_id = new.id and variant_id is not null group by variant_id) as t
     where i.variant_id = t.variant_id;
  end if;
  return new;
end;
$$;

create trigger orders_guard_status
before update of status on public.orders
for each row execute function public.guard_order_status();

-- Whoever settles a payment is recorded by the database, not taken from the request.
create or replace function public.stamp_payment_verification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status and new.status in ('paid', 'failed', 'refunded') then
    new.verified_by := (select auth.uid());
    new.verified_at := now();
  end if;
  return new;
end;
$$;

create trigger payments_stamp_verification
before update of status on public.payments
for each row execute function public.stamp_payment_verification();
