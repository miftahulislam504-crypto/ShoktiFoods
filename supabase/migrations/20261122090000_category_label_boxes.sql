-- Where the category name pill sits on a category photo, as percentages of the
-- photo. The supplied photos have a patched area at the top right that the HTML
-- label must cover. Null means "no patched area": the label is a small pill in
-- the top right corner. Admin-uploaded label-free photos leave these empty.

alter table public.categories
  add column label_left_pct numeric(5, 2),
  add column label_top_pct numeric(5, 2),
  add column label_height_pct numeric(5, 2),
  add constraint categories_label_box_all_or_none check (
    (label_left_pct is null and label_top_pct is null and label_height_pct is null)
    or (
      label_left_pct between 0 and 100
      and label_top_pct between 0 and 100
      and label_height_pct between 1 and 100
    )
  );
