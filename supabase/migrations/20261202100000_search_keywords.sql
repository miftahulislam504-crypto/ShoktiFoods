-- Search keywords (part 1 of 2 for the AI SEO feature; part 2 is 20261202100100_ai_seo_jobs.sql).
-- Words people type that are not in the product text: Banglish, spelling
-- variants, English names ("modhu, madhu, honey"). Used by the shop search only.
alter table public.products
  add column search_keywords text
  check (search_keywords is null or char_length(search_keywords) <= 400);

-- product_listing gains one column at the END, so the existing columns keep their
-- order. Same rules as before: published data only, never stock quantities.
create or replace view public.product_listing as
select
  p.id as product_id,
  p.slug,
  c.slug as category_slug,
  p.name_bn,
  p.name_en,
  p.summary_bn,
  p.summary_en,
  p.is_featured,
  p.sort_order,
  p.created_at,
  cheapest.price_minor,
  cheapest.compare_at_minor,
  cheapest.label_bn as variant_label_bn,
  cheapest.label_en as variant_label_en,
  (select count(*) from public.product_variants v
    where v.product_id = p.id and v.is_active)::int as variant_count,
  exists (
    select 1
    from public.product_variants v
    join public.inventory i on i.variant_id = v.id
    where v.product_id = p.id and v.is_active and i.quantity - i.reserved > 0
  ) as in_stock,
  img.bucket as image_bucket,
  img.path as image_path,
  img.width as image_width,
  img.height as image_height,
  img.alt_bn as image_alt_bn,
  img.alt_en as image_alt_en,
  p.search_keywords
from public.products p
join public.categories c on c.id = p.category_id and c.status = 'published'
join lateral (
  select v.price_minor, v.compare_at_minor, v.label_bn, v.label_en
  from public.product_variants v
  where v.product_id = p.id and v.is_active
  order by v.price_minor, v.sort_order
  limit 1
) cheapest on true
left join lateral (
  select m.bucket, m.path, m.width, m.height, m.alt_bn, m.alt_en
  from public.product_images pi
  join public.media_assets m on m.id = pi.media_id
  where pi.product_id = p.id
  order by pi.sort_order, pi.media_id
  limit 1
) img on true
where p.status = 'published';

revoke all on public.product_listing from public, anon, authenticated;
grant select on public.product_listing to anon, authenticated;
