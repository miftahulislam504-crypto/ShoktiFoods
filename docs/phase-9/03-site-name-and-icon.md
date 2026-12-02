# Site name and icon in Google

Status: changed 2026-12-02. **Not checked on the live site yet.**

## What was wrong

| Sign in Google | Cause in the code |
| --- | --- |
| Grey globe instead of the logo next to the result | The icon files were in `public/icons`, but no page linked them and there was no `/favicon.ico`. Google only picks up an icon from a `<link rel="icon">` on the home page. |
| The name above the result shows `shoktifoods.com` | The WebSite data said `ShoktiFoods` (no space), and its `url` was `/en`, not the domain root. Google asks for the name on the **root home page**. When it cannot choose a name it falls back to the domain. |
| Title `ShoktiFoods: honey, ghee, jaggery, nuts and dry foods` | It came from `home.srHeading` (title and hidden heading). Now it is only `Shokti Foods`. The keywords stay in the description line. |

## What changed

- `src/lib/brand-name.ts`: one place for the name, `Shokti Foods`, and the other spelling `ShoktiFoods`.
- `meta.siteName` and `home.srHeading` (English and Bengali) are `Shokti Foods`; page titles read `Product | Shokti Foods`.
- WebSite and Organization data on the home page: `name`, `alternateName`, and `url` = `https://shoktifoods.com/`.
- `src/app/favicon.ico` (16, 32, 48 px), `src/app/icon.png` (192 px) and `src/app/apple-icon.png` (180 px) are new. Next.js turns files with these names into `<link rel="icon">` tags on every page, so no image name is written in source code (the project rule). Google asks for a square that is a multiple of 48 px; 192 is.
- They are copies of the logo icons in `public/icons`, which stay as they were.

## After you deploy

1. Open `https://shoktifoods.com/favicon.ico` and `https://shoktifoods.com/icon.png`: the logo must show.
2. View the source of `https://shoktifoods.com/en` and search for `rel="icon"` and `"@type":"WebSite"`.
3. Search Console, URL inspection, `https://shoktifoods.com/`, **Request indexing**.
4. Wait. Google says an icon change takes days or longer, and neither the icon nor the preferred site name is guaranteed.

If the name still shows the domain after a few weeks: Google rarely gives two different sites the same site name, and "Shakti Foods" is also used by other businesses (one in Gujarat, one selling rice in the USA). The more your own pages, Facebook page and listings use exactly `Shokti Foods`, the better the chance.

The box at the top of that search result (address in Mahuva, Gujarat) is another company's Google Business Profile, not yours. A panel with photos for your shop needs your own profile at business.google.com, which Google verifies.
