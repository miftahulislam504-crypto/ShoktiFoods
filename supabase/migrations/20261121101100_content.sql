-- Site settings, banners and pages. Everything the storefront shows that is not
-- a product (logo, announcement, delivery charge, contact details, policies)
-- is edited from the admin panel, not in code.

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('home_hero', 'home_campaign')),
  media_id uuid not null references public.media_assets (id) on delete restrict,
  title_bn text,
  title_en text,
  -- Relative path or https URL only.
  link_url text check (link_url is null or link_url ~ '^(/|https://)'),
  sort_order integer not null default 0,
  status public.publish_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create index banners_placement_idx on public.banners (placement, status, sort_order);

create trigger banners_updated_at before update on public.banners
for each row execute function public.set_updated_at();

-- Policy and informational pages (privacy, terms, delivery, return-refund, about...).
-- Bodies are Markdown, one per language.
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_bn text not null check (btrim(title_bn) <> ''),
  title_en text not null check (btrim(title_en) <> ''),
  body_bn text not null default '',
  body_en text not null default '',
  seo_description_bn text,
  seo_description_en text,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger pages_updated_at before update on public.pages
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;
alter table public.banners enable row level security;
alter table public.pages enable row level security;

create policy "site_settings public read" on public.site_settings
  for select to anon, authenticated
  using (is_public);

create policy "site_settings staff all" on public.site_settings
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "banners public read active" on public.banners
  for select to anon, authenticated
  using (
    status = 'published'
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  );

create policy "banners staff all" on public.banners
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "pages public read published" on public.pages
  for select to anon, authenticated
  using (status = 'published');

create policy "pages staff all" on public.pages
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());
