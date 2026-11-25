-- ShoktiFoods order checks (Phase 7). Paste into the Supabase SQL editor and run it, ideally before launch:
-- placing test orders uses up order numbers (the numbering skips them). Result: one PASS or FAIL row per
-- check. All test data (orders, stock, settings) is undone at the end; nothing is saved.

create or replace function pg_temp.verdict(p_ok boolean, p_name text) returns text language sql as $$
  select case when p_ok is true then 'PASS  ' else 'FAIL  ' end || p_name $$;

-- Runs one statement and returns OK, or ERR:<code>:<message> if the database refused it.
create or replace function pg_temp.attempt(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return 'OK'; exception when others then return 'ERR:' || sqlstate || ':' || sqlerrm; end $$;

-- Places an order the way the website does: one call to create_order with the service role.
create or replace function pg_temp.place(p_items jsonb, p_method public.payment_method default 'cod', p_trx text default null, p_phone text default '01711223344')
returns jsonb language sql as $$
  select public.create_order(null, 'en', 'Test Customer', p_phone, null, 'Dhaka', null, 'Test address', null, p_method, p_trx, p_items) $$;

create or replace function pg_temp.line(p_variant uuid, p_qty integer) returns jsonb language sql as $$
  select jsonb_build_array(jsonb_build_object('variant_id', p_variant, 'quantity', p_qty)) $$;

create or replace function pg_temp.stock(p_variant uuid) returns text language sql as $$
  select quantity || '/' || reserved from public.inventory where variant_id = p_variant $$;

create or replace function pg_temp.run_order_checks() returns table (result text) language plpgsql as $$
declare
  v_cat uuid; v_cat_draft uuid; v_p1 uuid; v_p_draft uuid; v_p_dcat uuid;
  v1 uuid; v_top uuid; v_below uuid; v_off uuid; v_zero uuid; v_low uuid; v_dr uuid; v_dc uuid;
  v_log text[] := '{}'; r jsonb; o record; e text; n bigint; q integer; id1 uuid;
begin
  begin
    insert into public.site_settings (key, value, is_public) values ('delivery', '{"charge_minor":12000,"free_threshold_minor":299900}', true)
      on conflict (key) do update set value = excluded.value;
    insert into public.site_settings (key, value, is_public) values ('payment_wallets', '{"bkash":{"number":"01711000000"}}', true)
      on conflict (key) do update set value = excluded.value;
    insert into public.categories (slug, name_bn, name_en, status) values ('sf-t-cat', 'টেস্ট', 'Test', 'published') returning id into v_cat;
    insert into public.categories (slug, name_bn, name_en, status) values ('sf-t-cat-draft', 'টেস্ট', 'Test', 'draft') returning id into v_cat_draft;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-p1', v_cat, 'টেস্ট', 'Test', 'published') returning id into v_p1;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-pd', v_cat, 'টেস্ট', 'Test', 'draft') returning id into v_p_draft;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-pc', v_cat_draft, 'টেস্ট', 'Test', 'published') returning id into v_p_dcat;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p1, 'SF-T-1', 'ক', 'a', 100000) returning id into v1;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p1, 'SF-T-TOP', 'ক', 'a', 299900) returning id into v_top;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p1, 'SF-T-BELOW', 'ক', 'a', 299899) returning id into v_below;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor, is_active) values (v_p1, 'SF-T-OFF', 'ক', 'a', 1000, false) returning id into v_off;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p1, 'SF-T-ZERO', 'ক', 'a', 1000) returning id into v_zero;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p1, 'SF-T-LOW', 'ক', 'a', 1000) returning id into v_low;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p_draft, 'SF-T-DR', 'ক', 'a', 1000) returning id into v_dr;
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_p_dcat, 'SF-T-DC', 'ক', 'a', 1000) returning id into v_dc;
    update public.inventory set quantity = 50 where variant_id in (v1, v_top, v_below, v_off, v_dr, v_dc);
    update public.inventory set quantity = 2 where variant_id = v_low;   -- v_zero keeps 0

    -- Prices and delivery
    r := pg_temp.place(pg_temp.line(v1, 1));
    select * into o from public.orders where order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(o.subtotal_minor = 100000 and o.delivery_minor = 12000 and o.total_minor = 112000, 'below the free-delivery amount the charge is added');
    id1 := o.id;
    r := pg_temp.place(pg_temp.line(v_top, 1));
    select * into o from public.orders where order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(o.delivery_minor = 0 and o.total_minor = 299900, 'exactly at the threshold delivery is free');
    r := pg_temp.place(pg_temp.line(v_below, 1));
    select * into o from public.orders where order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(o.delivery_minor = 12000 and o.total_minor = 311899, 'one poisha below the threshold delivery is charged');
    r := pg_temp.place(jsonb_build_array(jsonb_build_object('variant_id', v1, 'quantity', 1, 'price', 1)));
    select i.unit_price_minor into n from public.order_items i join public.orders x on x.id = i.order_id where x.order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(n = 100000, 'a price sent by the browser is ignored');
    update public.product_variants set price_minor = 1 where id = v1;
    select i.unit_price_minor into n from public.order_items i where i.order_id = id1;
    v_log := v_log || pg_temp.verdict(n = 100000, 'an order keeps the price it was placed at');
    r := pg_temp.place(jsonb_build_array(jsonb_build_object('variant_id', v_low, 'quantity', 1), jsonb_build_object('variant_id', v_low, 'quantity', 1)));
    select count(*), max(i.quantity) into n, q from public.order_items i join public.orders x on x.id = i.order_id where x.order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(n = 1 and q = 2, 'the same product twice becomes one line');
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '2/2', 'placing an order reserves stock without removing it');

    -- Refusals
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_low, 1))) like '%ERR_OUT_OF_STOCK', 'more than the free stock is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '2/2', 'a refused order leaves stock untouched');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_zero, 1))) like '%ERR_OUT_OF_STOCK', 'a product with no stock is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_off, 1))) like '%ERR_UNAVAILABLE', 'an inactive variant is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_dr, 1))) like '%ERR_UNAVAILABLE', 'a draft product is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_dc, 1))) like '%ERR_UNAVAILABLE', 'a product in an unpublished category is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_top, 21))) like '%ERR_INVALID_INPUT', 'more than 20 of one product is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L)', pg_temp.line(v_top, 0))) like '%ERR_INVALID_INPUT', 'a quantity of zero is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt('select pg_temp.place(''[]''::jsonb)') like '%ERR_EMPTY_CART', 'an empty cart is refused');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L, ''cod'', null, ''12345'')', pg_temp.line(v_top, 1))) like 'ERR:23514%', 'an invalid phone number is refused');

    -- Payment
    r := pg_temp.place(pg_temp.line(v_top, 1), 'cod');
    select p.status::text || coalesce(p.transaction_id, '-') into e from public.payments p join public.orders x on x.id = p.order_id where x.order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(e = 'unpaid-', 'cash on delivery starts unpaid without a transaction ID');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L, ''bkash'', null)', pg_temp.line(v_top, 1))) like '%ERR_INVALID_INPUT', 'a wallet payment needs a transaction ID');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L, ''nagad'', ''ABC999'')', pg_temp.line(v_top, 1))) like '%ERR_PAYMENT_UNAVAILABLE', 'a wallet that is not set up is refused');
    r := pg_temp.place(pg_temp.line(v_top, 1), 'bkash', 'abc123xyz');
    select p.status::text || p.transaction_id into e from public.payments p join public.orders x on x.id = p.order_id where x.order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(e = 'pending_verificationABC123XYZ', 'a wallet payment waits for verification, ID in capitals');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('select pg_temp.place(%L, ''bkash'', ''ABC123xyz'')', pg_temp.line(v_top, 1))) like 'ERR:23505%', 'the same transaction ID cannot be used twice');

    -- Order status and stock (v_low: quantity 2, reserved 2 from the merged order above)
    select x.id into id1 from public.orders x join public.order_items i on i.order_id = x.id where i.variant_id = v_low limit 1;
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('update public.orders set status = ''shipped'' where id = %L', id1)) like '%ERR_ORDER_TRANSITION', 'an order cannot skip steps');
    update public.orders set status = 'confirmed' where id = id1;
    update public.orders set status = 'processing' where id = id1;
    update public.orders set status = 'shipped' where id = id1;
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '0/0', 'shipping takes the stock out for good');
    update public.orders set status = 'cancelled' where id = id1;
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '2/0', 'cancelling after dispatch returns the stock');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('update public.orders set status = ''pending'' where id = %L', id1)) like '%ERR_ORDER_TRANSITION', 'a cancelled order stays cancelled');
    r := pg_temp.place(pg_temp.line(v_low, 2));
    select x.id into id1 from public.orders x where x.order_no = r ->> 'order_no';
    update public.orders set status = 'cancelled' where id = id1;
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '2/0', 'cancelling before dispatch releases the reservation');
    r := pg_temp.place(pg_temp.line(v_low, 2));
    select x.id into id1 from public.orders x where x.order_no = r ->> 'order_no';
    update public.orders set status = 'confirmed' where id = id1;
    update public.orders set status = 'processing' where id = id1;
    update public.orders set status = 'shipped' where id = id1;
    update public.orders set status = 'delivered' where id = id1;
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('update public.orders set status = ''cancelled'' where id = %L', id1)) like '%ERR_ORDER_TRANSITION', 'a delivered order cannot be cancelled');
    update public.orders set status = 'returned' where id = id1;
    v_log := v_log || pg_temp.verdict(pg_temp.stock(v_low) = '0/0', 'a return after delivery does not put stock back');

    -- Payment rules
    r := pg_temp.place(pg_temp.line(v_top, 1), 'cod');
    select x.id into id1 from public.orders x where x.order_no = r ->> 'order_no';
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('update public.payments set status = ''paid'' where order_id = %L', id1)) like '%ERR_COD_NOT_SHIPPED', 'cash on delivery cannot be marked paid before shipping');
    v_log := v_log || pg_temp.verdict(pg_temp.attempt(format('update public.payments set status = ''refunded'' where order_id = %L', id1)) like '%ERR_PAYMENT_TRANSITION', 'an unpaid payment cannot be refunded');

    raise exception 'SF_ROLLBACK';
  exception when others then
    if sqlerrm <> 'SF_ROLLBACK' then v_log := v_log || ('FAIL  script stopped: ' || sqlerrm); end if;
  end;
  return query select x from unnest(v_log) with ordinality as u(x, i) order by i;
end $$;

select * from pg_temp.run_order_checks();
