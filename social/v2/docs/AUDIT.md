# Phase 1 audit: FitFlex social content system (2026-12-15)

Scope: the January–February 2027 batch (`2026-12-30_2027-02-28-social-batch.zip`, 31 posts) and the system that produced it: the `social-content-pipeline` skill (SK-005, installed plugin), the repo's Social Studio (`social/`), the claims bank and the house format.

## 1. Current state

| What | Finding |
|---|---|
| Formats | 23 carousels and 8 "reels"; every carousel was 7 slides: cover, four numbered points, checklist, CTA |
| Reels | Eight 18-second slide slideshows, 3 s per slide, **no audio track**, no people, no hook beyond the first slide |
| CTAs | 31 of 31 posts ended in a keyword lead CTA (PASS, PARTNER, TRAINER, VENDOR, TEAM) promising a DM |
| Captions | Both full languages on every post, the same pattern each time: hook sentence + feature list + CTA + the same 5 hashtags per audience |
| Visuals | One template family (slate/volt "point"); no photos, no app screens, no illustrations |
| Swahili | Written to mirror the English sentence; several lines read as translations ("Hifadhi kwa moyo", "Maazimio au ziara?") |
| Story | Feature first. The audience's problem is mostly implied, and the bigger idea (fragmented fitness: Instagram, WhatsApp, PDF, DM) never appears |
| Governance | The lint enforced format, prices and blocked words. Claims were checked against a "claims bank" built from *what had been said publicly*, not against what is live in production |

## 2. Root causes of the repetition

1. **One renderer, one family.** `render_slides.py` offered three families, but the planner and examples steered everything to the point family; nothing in the pipeline asked for variety.
2. **The plan fixed format before story.** `plan_calendar.py` assigns audience, format and language per slot, then an angle per feature. Nothing in the plan says why the post exists or what the reader feels.
3. **The house format was reverse-engineered from November** and then enforced as a rule (7 slides, checklist, CTA keyword). Consistency was rewarded and difference was flagged.
4. **The reel builder was a slideshow exporter** (`build_reel`: loop PNGs, fade, concat). It had no notion of scenes, sound, subtitles or production states.
5. **The CTA was tied to the audience**, so every post got the keyword.
6. **No memory across batches.** The lint only compared hooks against the previous 30 days in Metricool, not against earlier batches or angles.
7. **Claims were sourced from marketing, not from the product.** Because November captions mentioned in-app M-Pesa payment, the bank treated it as safe; production still runs AzamPay in sandbox.

## 3. Product claims that need confirmation before use

Full register: `social/v2/config/claims-register.json` (and `docs/CLAIMS-REGISTER.md`). The most important:

| Claim | Status | Why it matters |
|---|---|---|
| Pay by M-Pesa / Airtel Money in the app (C04) | AVAILABLE_IN_CLOSED_TESTING | Production uses `AZAMPAY_ENV=sandbox` (owner decision 2026-12-07). Already claimed in approved December posts and November posts |
| App on the App Store / iPhone (C33) | AVAILABLE_IN_CLOSED_TESTING | iOS 1.0.5 is on TestFlight only. Several reels posted directly to Instagram say "Google Play & App Store" |
| Comment a keyword, get a DM (C34) | REQUIRES_CONFIRMATION | `social/ops/comment-to-dm-design.md`: docs only, nothing built in Meta. Every v1 post promised a DM |
| Pass prices (C02) | REQUIRES_CONFIRMATION | Canon lists them; the backend seeds them as `draft` to be activated with a date |
| Coverage / gym count (C05, C06) | REQUIRES_CONFIRMATION / PLANNED | Live list: 18 active entries, many named "Test Gym"; none in Zanzibar or Arusha |
| Every gym inspected (C08) | REQUIRES_CONFIRMATION | Test gyms are listed publicly |
| Renewal reminders 3/1/0 days (C12), retention groups (C13) | REQUIRES_CONFIRMATION | Module is live; exact behaviour in production not confirmed |
| Marketplace ordering (C23) | AVAILABLE_IN_CLOSED_TESTING | Conditionally ready, manual payments only |
| Delivery (C35) | REQUIRES_CONFIRMATION | Product says collect at a partner gym; one direct reel says "delivery chap" |

v1 posts affected: P14 (marketplace + M-Pesa), P21 (upgrade + payment), P30 (pay by M-Pesa), P31 (paid before session), and every post's keyword DM promise.

## 4. Asset and capability gaps

| Gap | Effect | What v2 does |
|---|---|---|
| No human photography of real FitFlex users | Lifestyle content relies on 24 licensed Pexels photos (never presented as members) | Template A uses them as scenes; AI-video prompts and shot lists for real filming |
| No approved product screenshots | Product claims were text only | 13 real app screens cropped from the October demo recordings (sample data, labelled) |
| No music licence | Reels were silent | Original synthesised sound bed in every rendered reel; licensed music added from Instagram's library at posting |
| No voice talent | No voiceover | Swahili VO scripts per reel; ElevenLabs workflow already exists in `AppDemo/voiceover/` |
| No live-action video | Comedy and lifestyle reels can't be finished here | Clearly separated states: `motion_ready`, `animatic`, `storyboard` |
| Python Playwright and Pillow not installed | The plugin renderer fails on this Mac | v2 renders with local Chrome + ffmpeg (no new dependencies) |
| Pipeline skill only exists as an installed plugin | Can't be edited at source safely | v2 lives in the repo (`social/v2`), versioned, reviewable, reversible |
| No comment-to-DM automation | Lead CTAs need a person | Lint warns on every lead CTA until C34 is confirmed |

## 5. Recommended system changes (implemented in `social/v2`)

1. Strategy config with pillars, personas, CTA mix, campaigns, reel types and diversity rules (`config/strategy.json`).
2. Claims register with production statuses; lint blocks unverified claims (`config/claims-register.json`, `tools/lint-v2.js`).
3. Nine template families with a self-check for overflow, unsafe areas, missing images and fonts (`templates/families.js`, `tools/render-v2.js`).
4. Reel builder with scenes, real app clips, original sound, subtitles, covers and duration checks (`tools/reel-v2.js`).
5. Production packs: storyboard, AI-video prompts, voiceover, alt text, captions per post (`tools/pack-v2.js`).
6. Persistent content history across batches (`tools/history-v2.js`, `history/`).
7. QA scoring with blocking rules and a revision note (`pack-v2.js` → `qa-report.md`).
8. A review dashboard with filters, carousel navigation, video, editable captions, saved decisions, export, grid and before/after (`tools/review-v2.js`).
