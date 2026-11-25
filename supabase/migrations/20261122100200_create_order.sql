-- Phase 5 (2 of 2): order creation. Stock rules are described in the previous migration.

-- Creates an order in one transaction. Prices, availability, delivery charge and
-- wallet number are all read here from the database; the caller sends only what
-- the customer chose. Stock rows are locked in variant-id order so two checkouts
-- cannot oversell or deadlock. Any error rolls everything back.
--
-- Errors (message): ERR_INVALID_INPUT, ERR_EMPTY_CART, ERR_UNAVAILABLE and
-- ERR_OUT_OF_STOCK (detail = variant id), ERR_PAYMENT_UNAVAILABLE,
-- ERR_DELIVERY_NOT_CONFIGURED. A reused transaction ID raises unique violation
-- 23505 on payments_trx_unique_idx.
create or replace function public.create_order(
  p_user_id uuid,
  p_locale text,
  p_name text,
  p_phone text,
  p_email text,
  p_district text,
  p_area text,
  p_address text,
  p_note text,
  p_payment_method public.payment_method,
  p_transaction_id text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_charge bigint;
  v_threshold bigint;
  v_delivery bigint;
  v_subtotal bigint := 0;
  v_wallet text;
  v_item record;
  v_var record;
  v_free integer;
  v_lines jsonb := '[]'::jsonb;
  v_order_id uuid;
  v_order_no text;
  v_token uuid;
begin
  if p_locale not in ('bn', 'en') then
    raise exception 'ERR_INVALID_INPUT';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'ERR_EMPTY_CART';
  end if;

  select coalesce((value ->> 'charge_minor')::bigint, 0), nullif(value ->> 'free_threshold_minor', '')::bigint
    into v_charge, v_threshold
    from public.site_settings where key = 'delivery';
  if not found then
    raise exception 'ERR_DELIVERY_NOT_CONFIGURED';
  end if;

  if p_payment_method <> 'cod' then
    if p_transaction_id is null or btrim(p_transaction_id) = '' then
      raise exception 'ERR_INVALID_INPUT';
    end if;
    select value -> p_payment_method::text ->> 'number' into v_wallet
      from public.site_settings where key = 'payment_wallets';
    if v_wallet is null then
      raise exception 'ERR_PAYMENT_UNAVAILABLE';
    end if;
  end if;

  for v_item in
    select (e ->> 'variant_id')::uuid as variant_id, sum((e ->> 'quantity')::integer) as qty
      from jsonb_array_elements(p_items) as e
     group by 1
     order by 1
  loop
    if v_item.qty < 1 or v_item.qty > 20 then
      raise exception 'ERR_INVALID_INPUT';
    end if;

    select v.sku, v.price_minor, v.label_bn, v.label_en, p.name_bn, p.name_en
      into v_var
      from public.product_variants v
      join public.products p on p.id = v.product_id and p.status = 'published'
      join public.categories c on c.id = p.category_id and c.status = 'published'
     where v.id = v_item.variant_id and v.is_active;
    if not found then
      raise exception 'ERR_UNAVAILABLE' using detail = v_item.variant_id::text;
    end if;

    select quantity - reserved into v_free
      from public.inventory where variant_id = v_item.variant_id for update;
    if not found or v_free < v_item.qty then
      raise exception 'ERR_OUT_OF_STOCK' using detail = v_item.variant_id::text;
    end if;

    update public.inventory set reserved = reserved + v_item.qty where variant_id = v_item.variant_id;

    v_subtotal := v_subtotal + v_var.price_minor * v_item.qty;
    v_lines := v_lines || jsonb_build_object(
      'variant_id', v_item.variant_id, 'sku', v_var.sku, 'price', v_var.price_minor, 'qty', v_item.qty,
      'name_bn', v_var.name_bn, 'name_en', v_var.name_en,
      'label_bn', v_var.label_bn, 'label_en', v_var.label_en);
  end loop;

  -- Free delivery applies to the subtotal after discounts (there are none yet).
  v_delivery := case when v_threshold is not null and v_subtotal >= v_threshold then 0 else v_charge end;

  insert into public.orders (
    user_id, customer_name, customer_phone, customer_email, shipping_district, shipping_area,
    shipping_address, note, subtotal_minor, discount_minor, delivery_minor, total_minor, locale)
  values (
    p_user_id, btrim(p_name), p_phone, nullif(btrim(p_email), ''), btrim(p_district), nullif(btrim(p_area), ''),
    btrim(p_address), nullif(btrim(p_note), ''), v_subtotal, 0, v_delivery, v_subtotal + v_delivery, p_locale)
  returning id, order_no, public_token into v_order_id, v_order_no, v_token;

  insert into public.order_items (
    order_id, variant_id, sku, product_name_bn, product_name_en, variant_label_bn, variant_label_en,
    unit_price_minor, quantity, line_total_minor)
  select v_order_id, (l ->> 'variant_id')::uuid, l ->> 'sku', l ->> 'name_bn', l ->> 'name_en',
         l ->> 'label_bn', l ->> 'label_en', (l ->> 'price')::bigint, (l ->> 'qty')::integer,
         (l ->> 'price')::bigint * (l ->> 'qty')::integer
    from jsonb_array_elements(v_lines) as l;

  insert into public.payments (order_id, method, status, amount_minor, wallet_number, transaction_id)
  values (
    v_order_id, p_payment_method,
    (case when p_payment_method = 'cod' then 'unpaid' else 'pending_verification' end)::public.payment_status,
    v_subtotal + v_delivery, v_wallet,
    case when p_payment_method = 'cod' then null else upper(btrim(p_transaction_id)) end);

  return jsonb_build_object('order_no', v_order_no, 'public_token', v_token);
end;
$$;

-- Only trusted server code (service role) may create orders. Browsers cannot call this.
revoke all on function public.create_order(
  uuid, text, text, text, text, text, text, text, text, public.payment_method, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_order(
  uuid, text, text, text, text, text, text, text, text, public.payment_method, text, jsonb
) to service_role;
