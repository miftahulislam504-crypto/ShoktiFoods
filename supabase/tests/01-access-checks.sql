-- ShoktiFoods access checks (Phase 7). Paste this whole file into the Supabase SQL editor and run it.
-- It creates test users and data, then tries to break the rules as a visitor, a customer, a manager
-- and the owner. The result is a table with one PASS or FAIL row per check. Everything the script
-- creates is undone at the end, so nothing is saved. A FAIL row means an access rule is wrong.

create or replace function pg_temp.verdict(p_ok boolean, p_name text) returns text language sql as $$
  select case when p_ok is true then 'PASS  ' else 'FAIL  ' end || p_name $$;

-- Runs one statement as a visitor (p_user null) or as that user, and returns its single result,
-- or ERR:<code>:<message> when the database refused. 42501 is "permission denied / policy violation".
create or replace function pg_temp.try_as(p_user uuid, p_sql text) returns text language plpgsql as $$
declare r text;
begin
  if p_user is null then
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    perform set_config('request.jwt.claim.sub', '', true);
    set local role anon;
  else
    perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', p_user::text, true);
    set local role authenticated;
  end if;
  begin execute p_sql into r; exception when others then r := 'ERR:' || sqlstate || ':' || sqlerrm; end;
  reset role;
  return r;
end $$;

create or replace function pg_temp.none(r text) returns boolean language sql as $$ select r = '0' or r like 'ERR:42501%' $$;
create or replace function pg_temp.num(r text) returns bigint language sql as $$ select case when r ~ '^[0-9]+$' then r::bigint else -1 end $$;

create or replace function pg_temp.run_access_checks() returns table (result text) language plpgsql as $$
declare
  c_owner constant uuid := '00000000-0000-4000-8000-0000000000a1';
  c_mgr   constant uuid := '00000000-0000-4000-8000-0000000000a2';
  c_a     constant uuid := '00000000-0000-4000-8000-0000000000b1';
  c_b     constant uuid := '00000000-0000-4000-8000-0000000000b2';
  v_cat uuid; v_prod uuid; v_ord_a uuid; v_ord_b uuid; v_var uuid;
  v_log text[] := '{}'; v_leaks text[]; t text;
  private_tables constant text[] := array['orders','order_items','payments','inventory','inventory_movements','profiles','staff_roles','audit_logs','rate_limits','slug_redirects','addresses'];
begin
  begin
    insert into auth.users (id, email) values (c_owner, 'sf-t-owner@example.invalid'), (c_mgr, 'sf-t-mgr@example.invalid'),
      (c_a, 'sf-t-a@example.invalid'), (c_b, 'sf-t-b@example.invalid');
    insert into public.staff_roles (user_id, role) values (c_owner, 'owner'), (c_mgr, 'manager');
    insert into public.categories (slug, name_bn, name_en, status) values ('sf-t-cat', 'টেস্ট', 'Test', 'published') returning id into v_cat;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-pub', v_cat, 'টেস্ট', 'Test', 'published') returning id into v_prod;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-draft', v_cat, 'টেস্ট', 'Test', 'draft');
    insert into public.product_variants (product_id, sku, label_bn, label_en, price_minor) values (v_prod, 'SF-T-1', '১ কেজি', '1 kg', 10000) returning id into v_var;
    insert into public.pages (slug, title_bn, title_en, body_bn, body_en, status) values ('sf-t-page', 'টেস্ট', 'Test', 'x', 'x', 'published'), ('sf-t-page-draft', 'টেস্ট', 'Test', 'x', 'x', 'draft');
    insert into public.site_settings (key, value, is_public) values ('sf_t_public', '{}', true), ('sf_t_private', '{}', false);
    insert into public.orders (order_no, user_id, customer_name, customer_phone, shipping_district, shipping_address, subtotal_minor, delivery_minor, total_minor)
      values ('SF-T-A', c_a, 'A', '01711111111', 'Dhaka', 'Road 1', 1000, 0, 1000) returning id into v_ord_a;
    insert into public.orders (order_no, user_id, customer_name, customer_phone, shipping_district, shipping_address, subtotal_minor, delivery_minor, total_minor)
      values ('SF-T-B', c_b, 'B', '01722222222', 'Dhaka', 'Road 2', 1000, 0, 1000) returning id into v_ord_b;
    insert into public.payments (order_id, method, amount_minor) values (v_ord_a, 'cod', 1000), (v_ord_b, 'cod', 1000);
    insert into public.audit_logs (actor_id, action, entity) values (c_owner, 'test', 'test');

    -- Visitor (not signed in)
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(null, 'select count(*) from public.products where slug = ''sf-t-draft''')), 'visitor cannot see a draft product');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(null, 'select count(*) from public.products where slug = ''sf-t-pub''') = '1', 'visitor sees a published product');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(null, 'select count(*) from public.pages where slug like ''sf-t-page%''') = '1', 'visitor sees published pages, not drafts');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(null, 'select count(*) from public.site_settings where key like ''sf_t_%''') = '1', 'visitor reads public settings only');
    v_leaks := '{}';
    foreach t in array private_tables loop
      if not pg_temp.none(pg_temp.try_as(null, format('select count(*) from public.%I', t))) then v_leaks := v_leaks || t; end if;
    end loop;
    v_log := v_log || pg_temp.verdict(cardinality(v_leaks) = 0, 'visitor reads no private table ' || array_to_string(v_leaks, ','));
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(null, format('with i as (insert into public.products (slug, category_id, name_bn, name_en) values (''sf-hack'', %L, ''x'', ''x'') returning 1) select count(*) from i', v_cat))), 'visitor cannot create a product');

    -- Customer A
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_a, format('select count(*) from public.orders where id in (%L, %L)', v_ord_a, v_ord_b)) = '1', 'customer sees own order only');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_a, format('select count(*) from public.payments where order_id = %L', v_ord_b))), 'customer cannot see another customer''s payment');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_a, format('select count(*) from public.profiles where id in (%L, %L)', c_a, c_b)) = '1', 'customer sees own profile only');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_a, format('with u as (update public.orders set status = ''delivered'' where id = %L returning 1) select count(*) from u', v_ord_a))), 'customer cannot change an order status');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_a, format('with u as (update public.profiles set full_name = ''Hacked'' where id = %L returning 1) select count(*) from u', c_b))), 'customer cannot edit another profile');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_a, format('with i as (insert into public.staff_roles (user_id, role) values (%L, ''owner'') returning 1) select count(*) from i', c_a))), 'customer cannot make themselves owner');
    v_leaks := '{}';
    foreach t in array array['inventory','inventory_movements','audit_logs','rate_limits','slug_redirects'] loop
      if not pg_temp.none(pg_temp.try_as(c_a, format('select count(*) from public.%I', t))) then v_leaks := v_leaks || t; end if;
    end loop;
    v_log := v_log || pg_temp.verdict(cardinality(v_leaks) = 0, 'customer reads no staff table ' || array_to_string(v_leaks, ','));
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_a, format('select public.adjust_inventory(%L, 5, ''restock'', null)', v_var)) like 'ERR:%ERR_NOT_STAFF', 'customer cannot change stock');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_a, 'select public.rate_limit_hit(''sf-t'', 1, 60)') like 'ERR:42501%', 'customer cannot call the rate limiter');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_a, 'select public.create_order(null, ''en'', ''x'', ''01711111111'', null, ''Dhaka'', null, ''x'', null, ''cod''::public.payment_method, null, ''[]''::jsonb)') like 'ERR:42501%', 'customer cannot call create_order directly');

    -- Manager
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_mgr, format('select count(*) from public.orders where id in (%L, %L)', v_ord_a, v_ord_b)) = '2', 'manager sees all orders');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_mgr, format('with u as (update public.orders set status = ''confirmed'' where id = %L returning 1) select count(*) from u', v_ord_a)) = '1', 'manager can confirm an order');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_mgr, 'with i as (insert into public.site_settings (key, value, is_public) values (''announcement'', ''{"enabled":false}'', true) on conflict (key) do update set value = excluded.value returning 1) select count(*) from i') = '1', 'manager can edit the announcement');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_mgr, 'with u as (update public.site_settings set value = ''{"x":1}'' where key = ''sf_t_public'' returning 1) select count(*) from u')), 'manager cannot edit owner-only settings');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_mgr, 'select count(*) from public.audit_logs')), 'manager cannot read the audit log');
    v_log := v_log || pg_temp.verdict(pg_temp.none(pg_temp.try_as(c_mgr, format('with i as (insert into public.staff_roles (user_id, role) values (%L, ''manager'') returning 1) select count(*) from i', c_a))), 'manager cannot add staff');

    -- Owner
    v_log := v_log || pg_temp.verdict(pg_temp.num(pg_temp.try_as(c_owner, 'select count(*) from public.audit_logs')) >= 1, 'owner reads the audit log');
    v_log := v_log || pg_temp.verdict(pg_temp.try_as(c_owner, 'with u as (update public.site_settings set value = ''{"x":1}'' where key = ''sf_t_public'' returning 1) select count(*) from u') = '1', 'owner can edit any setting');
    v_log := v_log || pg_temp.verdict(pg_temp.num(pg_temp.try_as(c_owner, 'select count(*) from public.staff_roles')) >= 2, 'owner sees all staff roles');

    raise exception 'SF_ROLLBACK';
  exception when others then
    reset role;
    if sqlerrm <> 'SF_ROLLBACK' then v_log := v_log || ('FAIL  script stopped: ' || sqlerrm); end if;
  end;
  return query select x from unnest(v_log) with ordinality as u(x, i) order by i;
end $$;

select * from pg_temp.run_access_checks();
