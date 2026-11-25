-- Phase 6 (4 of 4): read-only figures for the admin dashboard and customer list.

-- Figures for the dashboard. Dates use Bangladesh time. Sales leave out
-- cancelled and returned orders. Runs with the caller's rights, so row level
-- security still applies; the explicit check gives a clear error.
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Asia/Dhaka')::date;
  v_orders jsonb;
begin
  if not public.is_staff() then
    raise exception 'ERR_NOT_STAFF';
  end if;

  select jsonb_build_object(
    'total_orders', count(*),
    'today_orders', count(*) filter (where (created_at at time zone 'Asia/Dhaka')::date = v_today),
    'pending_orders', count(*) filter (where status = 'pending'),
    'to_ship_orders', count(*) filter (where status in ('confirmed', 'processing')),
    'sales_today_minor', coalesce(sum(total_minor) filter (
      where status not in ('cancelled', 'returned') and (created_at at time zone 'Asia/Dhaka')::date = v_today), 0),
    'sales_7d_minor', coalesce(sum(total_minor) filter (
      where status not in ('cancelled', 'returned') and (created_at at time zone 'Asia/Dhaka')::date >= v_today - 6), 0),
    'sales_30d_minor', coalesce(sum(total_minor) filter (
      where status not in ('cancelled', 'returned') and (created_at at time zone 'Asia/Dhaka')::date >= v_today - 29), 0),
    'sales_total_minor', coalesce(sum(total_minor) filter (where status not in ('cancelled', 'returned')), 0)
  ) into v_orders
  from public.orders;

  return v_orders || jsonb_build_object(
    'low_stock', (
      select count(*) from public.inventory i
      join public.product_variants v on v.id = i.variant_id
      join public.products p on p.id = v.product_id
      where v.is_active and p.status <> 'archived' and i.quantity - i.reserved <= i.low_stock_threshold),
    'unverified_payments', (select count(*) from public.payments where status = 'pending_verification'),
    'pending_reviews', (select count(*) from public.reviews where status = 'pending')
  );
end;
$$;

-- Customers grouped by phone number (guests have no account). Search matches
-- part of the phone number or name.
create or replace function public.admin_customers(p_search text, p_limit integer, p_offset integer)
returns table (
  phone text,
  name text,
  email text,
  orders_count bigint,
  spent_minor numeric,
  last_order_at timestamptz,
  total_count bigint
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'ERR_NOT_STAFF';
  end if;

  return query
  with g as (
    select
      o.customer_phone as phone,
      (array_agg(o.customer_name order by o.created_at desc))[1] as name,
      (array_agg(o.customer_email order by o.created_at desc) filter (where o.customer_email is not null))[1] as email,
      count(*) as orders_count,
      coalesce(sum(o.total_minor) filter (where o.status not in ('cancelled', 'returned')), 0) as spent_minor,
      max(o.created_at) as last_order_at
    from public.orders o
    where coalesce(p_search, '') = ''
       or o.customer_phone like '%' || p_search || '%'
       or o.customer_name ilike '%' || p_search || '%'
    group by o.customer_phone
  )
  select g.phone, g.name, g.email, g.orders_count, g.spent_minor, g.last_order_at, count(*) over ()
  from g
  order by g.last_order_at desc
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

revoke execute on function public.admin_dashboard_stats() from public, anon;
revoke execute on function public.admin_customers(text, integer, integer) from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.admin_customers(text, integer, integer) to authenticated;
