# IOS · 03 — Acquisition gateway architecture (IOS-2)

Status 2026-12-28: built on branches, **not merged, not deployed, not public**. See [08](08-implementation-tracker.md).

## 1. Decision: `/join` lives on the marketing website

`https://www.fitflex.africa/join/` (Kiswahili twin `/sw/join/`), in `nassabuba/fitflex-website`.

Reasons: the brief asks for the existing website; `fitflex.africa` is the domain already in every caption; the site already has `/app/`, bilingual build, lead forms and cookie-less counting. The portal runs on a `web.app` address, requires sign-in for most paths and ships no page content in its HTML, which is poor for link previews. Recorded as D-IOS-01.

`/app/` stays as the product page and now links to `/join/` when iPhone early access is open.

## 2. Parts

```
 advert / poster / QR / WhatsApp
            │  https://www.fitflex.africa/join/?source=…&campaign=…&partner=…&ref=…
            ▼
 ┌─────────────────────────────┐     GET /public/app-distribution      ┌──────────────────────────┐
 │ Website /join (static page) │ ───────────────────────────────────▶ │ Backend (fitflex-functions)│
 │ build-time copy of the links│     POST /public/acquisition/events   │ flag ACQUISITION_GATEWAY  │
 │ in site.config.json         │ ───────────────────────────────────▶ │ AppDistributionConfig     │
 └──────────┬──────────────────┘                                       │ AcquisitionEvent          │
            │ Android → Google Play                                    │ UserAcquisition           │
            │ iPhone  → TestFlight (now) / App Store (later)           └───────────▲──────────────┘
            ▼                                                                      │ admin + scope "growth"
      app installed → member signs up → optional "How did you hear?" ──────────────┤ POST /me/acquisition-source
                                                                        ┌──────────┴──────────────┐
                                                                        │ Portal /admin/growth     │
                                                                        │ funnel, campaigns,       │
                                                                        │ partners, distribution   │
                                                                        └──────────────────────────┘
```

## 3. Distribution configuration (one place, two layers)

| Layer | Where | When it applies |
|---|---|---|
| Central config | Backend table `AppDistributionConfig`, edited in Portal → Growth & Acquisition → Distribution | When backend flag `ACQUISITION_GATEWAY` is on. The page reads it on load. |
| Build-time copy | `site.config.json` → `stores.googlePlay`, `distribution.*` | Always present in the page. Used when the backend flag is off or the backend cannot be reached. |

Fields (central): Android URL and availability; iPhone TestFlight URL; iPhone App Store URL; active iPhone channel (`testflight`, `app_store`, `none`); iPhone availability; maintenance message (EN, SW); iPhone instructions (EN, SW); last verification date; TestFlight build label and expiry date; version counter; who changed it and when.

Moving from TestFlight to the App Store is one field (`iosChannel`). Printed links and QR codes point at `/join/` and never change.

Rules:
- A change needs an admin with scope `growth`, a written reason and the current version number. Each change writes an `AuditLog` row with before and after in the same transaction. Nothing changes by itself.
- The public answer contains only the active iPhone link. It never includes the inactive link, the expiry date or who edited.
- With the flag off the public route answers `{ "enabled": false }` and every admin route answers 404.

## 4. Open-redirect and link safety

- The page never navigates to anything taken from its own address. `?source=`, `?ref=` and the rest are only counted.
- A store link is accepted only if it is `https`, has no user name, password or port, and matches: `play.google.com/store/apps/details?id=…`; `testflight.apple.com/join/<6–16 letters or digits>` with nothing after it; `apps.apple.com/…/app/…/id<digits>`.
- The same rule runs in three places: the backend on save and again on read, the website build (a bad link stops the build), and the browser before a link is used. A link that fails in the browser makes the page fall back to "not open yet".
- Tests include look-alike hosts (`testflight.apple.com.evil.example`), `javascript:`, `http:`, user-info tricks and extra query strings.

## 5. Page behaviour

| Visitor | What they see |
|---|---|
| Android | Android panel only; hero button goes to Google Play |
| iPhone, channel `testflight` | Early-access notice saying it is a test version and not on the App Store, four steps, one button to Apple's TestFlight page |
| iPhone, channel `app_store` | App Store badge, a line for people who used the early access version |
| iPhone, channel `none` or link missing/invalid | "Not open to everyone yet", button to the web version, WhatsApp |
| Computer or unknown | Both panels, a QR code that opens `/join/` on the phone, the existing SMS-link form |
| Android unavailable | Fallback text and the help contacts |
| Maintenance message set | Shown above the panels in the page language |

Also on the page: language switch that keeps the campaign codes, partner entry points (existing pages: gyms, trainers, vendors, business; hotels and event organisers go to contact), help contacts from `site.config.json`, a plain privacy note with links to the privacy policy and cookie notice. No sign-up form stands between the visitor and the store link. Without JavaScript both phone panels are shown with the build-time links.

Partner onboarding is not duplicated: the cards link to the existing website forms (lead types `gym_application`, `trainer_application`, `vendor_interest`, `business_call`, `contact`). There is no lead type for hotels or events; they use `contact` (gap G-03 in [10](10-risk-and-dependency-register.md)).

## 6. Accessibility and responsiveness

One `h1`; labelled controls; platform chooser is a group of buttons with `aria-pressed`; detection message is a status region; buttons wrap on narrow screens; content fits 320 px; targets at least 40 px high (site standard is 44). Checked by `tests/join.e2e.mjs`. Known, not from this work: the shared site header is 4 px too wide at 320 px on every page.

## 7. Switches

| Switch | Where | Default | Effect when on |
|---|---|---|---|
| `ACQUISITION_GATEWAY` | backend env | off | public config, event intake, `/me/acquisition-source`, admin routes, expiry job |
| `NEXT_PUBLIC_ACQUISITION_GATEWAY` | portal build variable | off | Growth & Acquisition admin section |
| `ACQUISITION_SOURCE_PROMPT` | mobile `--dart-define` | off | optional "How did you hear about FitFlex?" sheet for new members |
| `distribution.ios.channel` | website `site.config.json` | `none` | iPhone panel state |
| `distribution.inviteCodePrompt` | website `site.config.json` | `false` | shows the visitor's invite code on `/join` |
| Merge to website `main` | Cloudflare Pages | — | publishes `/join` |

Order to switch on: backend deployed with flag → portal → set links in Distribution → website published → mobile prompt in a later build.

## 8. Not built (by decision)

Personalised TestFlight invitations; an App Store Connect API integration; a lead form on `/join`; device fingerprinting; a third-party attribution SDK; a new partner CRM.
