-- Categories. Slugs are Latin-script (owner decision) and shared by /bn and /en.
-- Names exist in both languages (not null). Optional text has no cross-language
-- fallback: if a translation is missing the UI hides that block.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_bn text not null check (btrim(name_bn) <> ''),
  name_en text not null check (btrim(name_en) <> ''),
  description_bn text,
  description_en text,
  seo_title_bn text,
  seo_title_en text,
  seo_description_bn text,
  seo_description_en text,
  image_id uuid references public.media_assets (id) on delete set null,
  sort_order integer not null default 0,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index categories_status_sort_idx on public.categories (status, sort_order);

create trigger categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

create policy "categories public read published" on public.categories
  for select to anon, authenticated
  using (status = 'published');

create policy "categories staff write" on public.categories
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());
