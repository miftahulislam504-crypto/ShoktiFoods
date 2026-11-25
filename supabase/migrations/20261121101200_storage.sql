-- Storage: one public bucket for site images. Files are served by public URL;
-- only staff can list, upload, replace or delete. SVG is not allowed (script risk).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "media staff select" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_staff());

create policy "media staff insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());

create policy "media staff update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_staff())
  with check (bucket_id = 'media' and public.is_staff());

create policy "media staff delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());
