# FitFlex Design System: shared tokens

`tokens.json` is the one place for FitFlex's colours, typeface, corner sizes and spacing on the
product: the website (www.fitflex.africa), the portal (portal.fitflex.africa) and the app.
It is Godliving's FitFlex Design System v1.0, which the owner chose for the app on 28 Dec 2026.

- **Lime** `#D4EF68` is a fill only, with forest text on it.
- **Forest** `#102D24` is the ink and the second fill.
- **Page** is sage `#F3F5F0` in light and near-black `#090A0A` in dark.
- **Type** is Plus Jakarta Sans. Cards have a 20px corner, buttons are pills.

## How each app uses it

Each app keeps its own copy in its own format, because the three are built separately:

| App | Its copy | Notes |
|---|---|---|
| Portal | `fitflex-portal/app/globals.css` | Already on this system since Phase 2B. |
| App | `fitflexmobile/lib/shared/design_tokens.dart` | Behind the `LIGHT_SYSTEM_UI` switch (off) until the owner turns it on. |
| Website | `nassabuba/fitflex-website` `src/assets/css/site.css` | Moving in its own pull request. |

`node design/check-tokens.mjs` compares each copy with `tokens.json` and lists any value that differs.
Pass `--website <path to site.css>` to include the website, which is not a submodule yet.
Change `tokens.json` first, then each app's copy, then run the check.

## Not covered

Social posts keep `social/brand/brand-tokens.json` (primary `#1F7A3A`, decided 16 Oct 2026) until the owner
decides whether the social look moves to this system too.
