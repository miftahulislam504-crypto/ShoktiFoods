-- Starting data for local development and first deploy. Everything here is
-- editable later from the admin panel. Images are NOT seeded here: run
-- `npm run seed:media` to upload them to Storage and link them.

insert into public.categories (slug, name_bn, name_en, sort_order, status) values
  ('honey',          'মধু',                'Honey',              1, 'published'),
  ('ghee',           'ঘি',                 'Ghee',               2, 'published'),
  ('jaggery',        'গুড়',               'Jaggery',            3, 'published'),
  ('nuts-dry-foods', 'বাদাম ও ড্রাই ফুড', 'Nuts and Dry Foods', 4, 'published'),
  ('others',         'অন্যান্য পণ্য',      'Other Products',     5, 'published')
on conflict (slug) do nothing;

-- Label pill position on the supplied category photos (percent of the photo).
-- Replace with nulls when label-free photos are uploaded.
update public.categories as c set
  label_left_pct = v.l, label_top_pct = v.t, label_height_pct = v.h
from (values
  ('honey',          75.94, 19.00, 30.08),
  ('ghee',           66.47,  4.94, 23.84),
  ('jaggery',        61.52,  4.07, 24.71),
  ('nuts-dry-foods', 27.72,  2.44, 20.60),
  ('others',         37.06,  2.45, 20.65)
) as v(slug, l, t, h)
where c.slug = v.slug and c.label_left_pct is null;

-- Amounts are poisha: 12000 = 120 taka, 299900 = 2,999 taka.
insert into public.site_settings (key, value, is_public) values
  ('delivery',
   '{"charge_minor": 12000, "free_threshold_minor": 299900}'::jsonb, true),
  ('payment_wallets',
   '{"bkash": {"number": "01632352550"}, "nagad": {"number": "01632352550"}}'::jsonb, true),
  ('contact',
   '{"phone": "01632352550", "whatsapp": "01632352550", "email": "shoktifoods@gmail.com",
     "address_bn": "বেলকুচি, সিরাজগঞ্জ", "address_en": "Belkuchi, Sirajganj",
     "hours_bn": "সবসময় খোলা", "hours_en": "Always open",
     "facebook_url": "https://www.facebook.com/share/19pCYUmuHD/"}'::jsonb, true),
  ('announcement',
   '{"enabled": true,
     "text_bn": "সারা বাংলাদেশে ডেলিভারি ৳১২০ · ৳২,৯৯৯ বা তার বেশি অর্ডারে ডেলিভারি ফ্রি",
     "text_en": "Delivery across Bangladesh ৳120 · Free delivery on orders of ৳2,999 or more"}'::jsonb, true)
on conflict (key) do nothing;
