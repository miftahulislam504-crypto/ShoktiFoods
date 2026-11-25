-- Phase 6 (1 of 4): admin foundation. Automatic audit trail, owner-only rules
-- for sensitive data, a guard that keeps one Owner, and a staff e-mail lookup.

-- One generic trigger writes the audit trail for staff changes. Because it runs
-- in the database, no admin screen (or direct API call) can skip it. Work done
-- without a signed-in user (seed scripts, order creation) is not logged here.
-- Long values are cut to 120 characters so a page body never bloats the log.
create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entity text := tg_argv[0];
  v_key text := coalesce(tg_argv[1], 'id');
  v_row jsonb;
  v_details jsonb;
begin
  if (select auth.uid()) is null then
    return null;
  end if;

  v_row := to_jsonb(case when tg_op = 'DELETE' then old else new end);

  if tg_op = 'UPDATE' then
    select coalesce(
             jsonb_object_agg(n.key, jsonb_build_object('old', left(o.value::text, 120), 'new', left(n.value::text, 120))),
             '{}'::jsonb)
      into v_details
      from jsonb_each(to_jsonb(new)) as n
      join jsonb_each(to_jsonb(old)) as o on o.key = n.key
     where n.value is distinct from o.value and n.key <> 'updated_at';
    if v_details = '{}'::jsonb then
      return null;
    end if;
  else
    v_details := jsonb_build_object(
      'label', left(coalesce(v_row ->> 'slug', v_row ->> 'sku', v_row ->> 'key', ''), 80));
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values ((select auth.uid()), lower(tg_op), v_entity, v_row ->> v_key, v_details);
  return null;
end;
$$;

create trigger products_audit after insert or update or delete on public.products
for each row execute function public.audit_row_change('product', 'id');
create trigger product_variants_audit after insert or update or delete on public.product_variants
for each row execute function public.audit_row_change('variant', 'id');
create trigger categories_audit after insert or update or delete on public.categories
for each row execute function public.audit_row_change('category', 'id');
create trigger pages_audit after insert or update or delete on public.pages
for each row execute function public.audit_row_change('page', 'id');
create trigger banners_audit after insert or update or delete on public.banners
for each row execute function public.audit_row_change('banner', 'id');
create trigger site_settings_audit after insert or update or delete on public.site_settings
for each row execute function public.audit_row_change('setting', 'key');
create trigger payments_audit after update on public.payments
for each row execute function public.audit_row_change('payment', 'id');

-- Only the owner reads the trail. Only triggers write to it: staff can no longer
-- insert entries by hand, and nobody can change or delete them.
drop policy "audit_logs staff read" on public.audit_logs;
drop policy "audit_logs staff insert" on public.audit_logs;

create policy "audit_logs owner read" on public.audit_logs
  for select to authenticated
  using (public.has_role(array['owner']::public.staff_role[]));

revoke insert, update, delete on public.audit_logs from authenticated;

-- Settings: every staff member can read them. Delivery, payment numbers and
-- contact details are changed by the Owner only; a Manager edits the
-- announcement strip and the brand story.
drop policy "site_settings staff all" on public.site_settings;

create policy "site_settings staff read" on public.site_settings
  for select to authenticated
  using (public.is_staff());

create policy "site_settings owner write" on public.site_settings
  for all to authenticated
  using (public.has_role(array['owner']::public.staff_role[]))
  with check (public.has_role(array['owner']::public.staff_role[]));

create policy "site_settings manager content" on public.site_settings
  for all to authenticated
  using (public.is_staff() and key in ('announcement', 'brand_story'))
  with check (public.is_staff() and key in ('announcement', 'brand_story'));

-- The last Owner can be neither removed nor demoted, so the shop is never locked out.
create or replace function public.guard_last_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner' and (tg_op = 'DELETE' or new.role <> 'owner') then
    if not exists (
      select 1 from public.staff_roles where role = 'owner' and user_id <> old.user_id
    ) then
      raise exception 'ERR_LAST_OWNER';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger staff_roles_last_owner
before update or delete on public.staff_roles
for each row execute function public.guard_last_owner();

-- Lets the server turn an e-mail address into a user id when the Owner adds
-- staff. Only the service role may call it; browsers never can.
create or replace function public.find_user_id_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
$$;

revoke execute on function public.find_user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.find_user_id_by_email(text) to service_role;
