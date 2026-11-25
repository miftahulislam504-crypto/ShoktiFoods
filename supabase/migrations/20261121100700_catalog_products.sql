-- Products, images, variants and specification rows.
-- Products and variants are archived (status / is_active), never deleted,
-- so historical orders keep a valid reference.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null references public.categories (id) on delete restrict,
  name_bn text not null check (btrim(name_bn) <> ''),
  name_en text not null check (btrim(name_en) <> ''),
  summary_bn text,
  summary_en text,
  description_bn text,
  description_en text,
  origin_bn text,
  origin_en text,
  ingredients_bn text,
  ingredients_en text,
  storage_bn text,
  storage_en text,
  seo_title_bn text,
  seo_title_en text,
  seo_description_bn text,
  seo_description_en text,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create index products_status_featured_idx on public.products (status, is_featured);

create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  media_id uuid not null references public.media_assets (id) on delete restrict,
  sort_order integer not null default 0,
  unique (product_id, media_id)
);

create index product_images_product_idx on public.product_images (product_id);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique check (btrim(sku) <> ''),
  label_bn text not null check (btrim(label_bn) <> ''),
  label_en text not null check (btrim(label_en) <> ''),
  weight_grams integer check (weight_grams > 0),
  price_minor bigint not null check (price_minor >= 0),
  -- Previous price. Present only when it is higher than the current price.
  compare_at_minor bigint check (compare_at_minor is null or compare_at_minor > price_minor),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants (product_id);

create trigger product_variants_updated_at before update on public.product_variants
for each row execute function public.set_updated_at();

create table public.product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label_bn text not null,
  label_en text not null,
  value_bn text not null,
  value_en text not null,
  sort_order integer not null default 0
);

create index product_attributes_product_idx on public.product_attributes (product_id);

alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_attributes enable row level security;

create policy "products public read published" on public.products
  for select to anon, authenticated
  using (status = 'published');

create policy "products staff write" on public.products
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "product_images public read" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));

create policy "product_images staff write" on public.product_images
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "product_variants public read" on public.product_variants
  for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));

create policy "product_variants staff write" on public.product_variants
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "product_attributes public read" on public.product_attributes
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));

create policy "product_attributes staff write" on public.product_attributes
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());
