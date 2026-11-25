-- Image records. The files live in Supabase Storage (bucket "media");
-- this table holds the path, size and alt text. No image is stored in source code.

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  path text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  width integer check (width > 0),
  height integer check (height > 0),
  size_bytes integer check (size_bytes > 0),
  alt_bn text not null default '',
  alt_en text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (bucket, path)
);

alter table public.media_assets enable row level security;

create policy "media_assets public read" on public.media_assets
  for select to anon, authenticated
  using (true);

create policy "media_assets staff write" on public.media_assets
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());
