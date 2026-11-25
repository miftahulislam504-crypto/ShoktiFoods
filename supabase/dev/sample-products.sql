-- DEV ONLY. Three clearly marked test products so the storefront can be checked
-- on a local database before the admin panel (Phase 6) exists. Do NOT run this on
-- the production database. Not loaded by `supabase db reset` (seed.sql is).
--
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/dev/sample-products.sql
--
-- Prices are poisha (45000 = 450 taka). No photos: the cards show a plain
-- placeholder block until real photos are uploaded.

with cat as (select id from public.categories where slug = 'honey'),
p as (
  insert into public.products (slug, category_id, name_bn, name_en, summary_bn, summary_en, description_bn, description_en, is_featured, sort_order, status)
  select v.slug, cat.id, v.name_bn, v.name_en, v.summary_bn, v.summary_en, v.description_bn, v.description_en, v.featured, v.ord, 'published'
  from cat, (values
    ('sample-single', 'নমুনা পণ্য ১ (পরীক্ষা)', 'Sample product 1 (test)', 'পরীক্ষার জন্য একটি সাইজের পণ্য।', 'A one-size product for testing.', 'শুধু ডেভেলপমেন্ট পরীক্ষার লেখা।', 'Development test text only.', true, 1),
    ('sample-sizes',  'নমুনা পণ্য ২ (পরীক্ষা)', 'Sample product 2 (test)', 'পরীক্ষার জন্য একাধিক সাইজ ও ছাড়ের দাম।', 'Several sizes and a discounted price, for testing.', null, null, true, 2),
    ('sample-out',    'নমুনা পণ্য ৩ (পরীক্ষা)', 'Sample product 3 (test)', null, null, null, null, false, 3)
  ) as v(slug, name_bn, name_en, summary_bn, summary_en, description_bn, description_en, featured, ord)
  on conflict (slug) do nothing
  returning id, slug
),
variants as (
  insert into public.product_variants (product_id, sku, label_bn, label_en, weight_grams, price_minor, compare_at_minor, sort_order)
  select p.id, v.sku, v.label_bn, v.label_en, v.grams, v.price, v.compare, v.ord
  from p join (values
    ('sample-single', 'DEV-1-500', '৫০০ গ্রাম', '500 g', 500, 45000, null::bigint, 1),
    ('sample-sizes',  'DEV-2-250', '২৫০ গ্রাম', '250 g', 250, 25000, null::bigint, 1),
    ('sample-sizes',  'DEV-2-500', '৫০০ গ্রাম', '500 g', 500, 45000, 50000::bigint, 2),
    ('sample-out',    'DEV-3-1000', '১ কেজি',   '1 kg',  1000, 90000, null::bigint, 1)
  ) as v(slug, sku, label_bn, label_en, grams, price, compare, ord) on v.slug = p.slug
  on conflict (sku) do nothing
  returning id, sku
)
insert into public.inventory (variant_id, quantity)
select id, case when sku = 'DEV-3-1000' then 0 else 20 end from variants
on conflict (variant_id) do nothing;
