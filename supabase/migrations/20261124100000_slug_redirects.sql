-- Phase 7: permanent redirects when a published product, category or page changes
-- its URL name (slug). The redirect stores the item's id, not the new slug, so
-- several renames in a row never create a chain: the old address always resolves
-- to whatever the current address is.

create table public.slug_redirects (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('product', 'category', 'page')),
  old_slug text not null check (old_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (kind, old_slug)
);

alter table public.slug_redirects enable row level security;

-- Staff may look; nobody writes directly. Only the trigger below writes.
create policy "slug_redirects staff read" on public.slug_redirects
  for select to authenticated
  using (public.is_staff());

revoke all on public.slug_redirects from anon;
revoke insert, update, delete on public.slug_redirects from authenticated;

create or replace function public.record_slug_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text := tg_argv[0];
begin
  -- An address that is live again (new item, or a rename back) is not a redirect.
  delete from public.slug_redirects where kind = v_kind and old_slug = new.slug;

  if tg_op = 'UPDATE' and new.slug is distinct from old.slug then
    insert into public.slug_redirects (kind, old_slug, target_id)
    values (v_kind, old.slug, new.id)
    on conflict (kind, old_slug) do update set target_id = excluded.target_id;
  end if;
  return null;
end;
$$;

create trigger products_slug_redirect
  after insert or update of slug on public.products
  for each row execute function public.record_slug_change('product');

create trigger categories_slug_redirect
  after insert or update of slug on public.categories
  for each row execute function public.record_slug_change('category');

create trigger pages_slug_redirect
  after insert or update of slug on public.pages
  for each row execute function public.record_slug_change('page');

-- Returns the current slug of the item that used to live at p_slug, but only
-- while that item is published, so a draft is never revealed.
create or replace function public.resolve_slug_redirect(p_kind text, p_slug text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_target uuid;
  v_slug text;
begin
  select target_id into v_target
  from public.slug_redirects
  where kind = p_kind and old_slug = p_slug;
  if v_target is null then
    return null;
  end if;

  if p_kind = 'product' then
    select slug into v_slug from public.products where id = v_target and status = 'published';
  elsif p_kind = 'category' then
    select slug into v_slug from public.categories where id = v_target and status = 'published';
  elsif p_kind = 'page' then
    select slug into v_slug from public.pages where id = v_target and status = 'published';
  end if;
  return v_slug;
end;
$$;

revoke execute on function public.resolve_slug_redirect(text, text) from public;
grant execute on function public.resolve_slug_redirect(text, text) to anon, authenticated;
