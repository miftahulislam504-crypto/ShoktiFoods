-- ShoktiFoods slug redirect and rate limit checks (Phase 7). Paste into the Supabase SQL editor and run.
-- Result: one PASS or FAIL row per check. All test data is undone at the end; nothing is saved.

create or replace function pg_temp.verdict(p_ok boolean, p_name text) returns text language sql as $$
  select case when p_ok is true then 'PASS  ' else 'FAIL  ' end || p_name $$;

-- Calls the redirect lookup the way a visitor does.
create or replace function pg_temp.resolve_as_visitor(p_kind text, p_slug text) returns text language plpgsql as $$
declare r text;
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin select public.resolve_slug_redirect(p_kind, p_slug) into r; exception when others then r := 'ERR:' || sqlstate; end;
  reset role;
  return coalesce(r, '(none)');
end $$;

create or replace function pg_temp.run_slug_checks() returns table (result text) language plpgsql as $$
declare
  v_cat uuid; v_prod uuid; v_draft uuid; v_page uuid;
  v_log text[] := '{}'; n bigint; r text;
begin
  begin
    insert into public.categories (slug, name_bn, name_en, status) values ('sf-t-cat', 'টেস্ট', 'Test', 'published') returning id into v_cat;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-pub', v_cat, 'টেস্ট', 'Test', 'published') returning id into v_prod;
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-draft', v_cat, 'টেস্ট', 'Test', 'draft') returning id into v_draft;
    insert into public.pages (slug, title_bn, title_en, body_bn, body_en, status) values ('sf-t-page', 'টেস্ট', 'Test', 'x', 'x', 'published') returning id into v_page;

    -- A rename records a redirect from the old address to the item.
    update public.products set slug = 'sf-t-pub-2' where id = v_prod;
    select count(*) into n from public.slug_redirects where kind = 'product' and old_slug = 'sf-t-pub' and target_id = v_prod;
    v_log := v_log || pg_temp.verdict(n = 1, 'renaming a product records a redirect');
    v_log := v_log || pg_temp.verdict(pg_temp.resolve_as_visitor('product', 'sf-t-pub') = 'sf-t-pub-2', 'a visitor is sent to the new product address');

    -- Two renames in a row: every old address goes straight to the current one.
    update public.products set slug = 'sf-t-pub-3' where id = v_prod;
    v_log := v_log || pg_temp.verdict(pg_temp.resolve_as_visitor('product', 'sf-t-pub') = 'sf-t-pub-3'
      and pg_temp.resolve_as_visitor('product', 'sf-t-pub-2') = 'sf-t-pub-3', 'old addresses reach the current one without a chain');

    -- Renaming back, or a new item taking an old address, removes that redirect.
    update public.products set slug = 'sf-t-pub' where id = v_prod;
    select count(*) into n from public.slug_redirects where kind = 'product' and old_slug = 'sf-t-pub';
    v_log := v_log || pg_temp.verdict(n = 0, 'an address that is live again is no longer a redirect');
    insert into public.products (slug, category_id, name_bn, name_en, status) values ('sf-t-pub-2', v_cat, 'টেস্ট', 'Test', 'draft');
    select count(*) into n from public.slug_redirects where kind = 'product' and old_slug = 'sf-t-pub-2';
    v_log := v_log || pg_temp.verdict(n = 0, 'a new item that takes an old address replaces its redirect');

    -- Drafts are never revealed through a redirect.
    update public.products set slug = 'sf-t-draft-2' where id = v_draft;
    v_log := v_log || pg_temp.verdict(pg_temp.resolve_as_visitor('product', 'sf-t-draft') = '(none)', 'a redirect to a draft product reveals nothing');

    -- Categories and pages work the same way, and kinds do not mix.
    update public.categories set slug = 'sf-t-cat-2' where id = v_cat;
    update public.pages set slug = 'sf-t-page-2' where id = v_page;
    v_log := v_log || pg_temp.verdict(pg_temp.resolve_as_visitor('category', 'sf-t-cat') = 'sf-t-cat-2'
      and pg_temp.resolve_as_visitor('page', 'sf-t-page') = 'sf-t-page-2'
      and pg_temp.resolve_as_visitor('product', 'sf-t-cat') = '(none)', 'category and page renames redirect, kinds stay separate');
    v_log := v_log || pg_temp.verdict(pg_temp.resolve_as_visitor('product', 'never-existed') = '(none)', 'an unknown address gives no redirect');

    -- Rate limiter: counts per window and refuses past the limit.
    v_log := v_log || pg_temp.verdict(public.rate_limit_hit('sf-t:bucket', 2, 60) and public.rate_limit_hit('sf-t:bucket', 2, 60), 'the first attempts within the limit are allowed');
    v_log := v_log || pg_temp.verdict(public.rate_limit_hit('sf-t:bucket', 2, 60) = false, 'the attempt past the limit is refused');
    v_log := v_log || pg_temp.verdict(public.rate_limit_hit('sf-t:other', 2, 60), 'another bucket is counted separately');
    begin perform public.rate_limit_hit('', 1, 60); r := 'accepted'; exception when others then r := sqlerrm; end;
    v_log := v_log || pg_temp.verdict(r like '%ERR_INVALID_INPUT%', 'an empty bucket name is rejected');
    begin perform public.rate_limit_hit('sf-t:x', 1, 100000); r := 'accepted'; exception when others then r := sqlerrm; end;
    v_log := v_log || pg_temp.verdict(r like '%ERR_INVALID_INPUT%', 'a window longer than a day is rejected');

    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    set local role anon;
    begin perform public.rate_limit_hit('sf-t:visitor', 1, 60); r := 'accepted'; exception when insufficient_privilege then r := 'denied'; when others then r := sqlerrm; end;
    reset role;
    v_log := v_log || pg_temp.verdict(r = 'denied', 'a visitor cannot call the rate limiter directly');

    raise exception 'SF_ROLLBACK';
  exception when others then
    reset role;
    if sqlerrm <> 'SF_ROLLBACK' then v_log := v_log || ('FAIL  script stopped: ' || sqlerrm); end if;
  end;
  return query select x from unnest(v_log) with ordinality as u(x, i) order by i;
end $$;

select * from pg_temp.run_slug_checks();
