# Category images

Source: `docs/phase-2/design/source-category-collage.png` (838 x 1268, supplied by the owner, five photos with Bengali label pills baked in).

These files are seed input only. `npm run seed:media` uploads them to Supabase Storage and links them in the database; the website reads the images from Storage, never from this folder.

What was done: each photo was cropped out of the collage (outer margin and rounded corners trimmed). Where a label pill was baked into the top right, that area was filled with a smooth blend of the surrounding background. The design places a real HTML label pill over exactly that area, so the patch is never visible.

| File | Size | Notes |
|---|---|---|
| honey.jpg | 773 x 379 | Wide tile |
| ghee.jpg | 343 x 344 | Square |
| jaggery.jpg | 343 x 344 | Square |
| nuts-dry-foods.jpg | 368 x 369 | Square |
| others.jpg | 367 x 368 | Square |

Limits to fix before launch: (1) resolution is low for sharp display on high-density phones; request label-free originals of at least 1200 px per tile; (2) the label pill must cover the patched area (top right) until label-free originals replace these files; (3) confirm the owner has the right to use these photos, and use real product photos on product pages.
