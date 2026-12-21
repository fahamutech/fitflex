# FitFlex Africa social v2: creative strategy and guidelines

Machine-readable version: `social/v2/config/strategy.json`. This document explains it.

## The standard

Make people recognise their problem, see themselves in the story, and understand why FitFlex belongs in their lives.

Arc for every post: **human experience → problem → emotion → discovery → solution → action.** The first slide or the first two seconds must show a situation the reader lives, not a feature.

Before a post is written it answers eight questions (stored as `preflight` in the batch): who it is for, the specific problem, why they'd stop scrolling, what they should feel, what they get even without FitFlex, how FitFlex becomes relevant, the single action, and whether it's worth saving or sharing.

## The flagship idea

Training in Dar today is fragmented: you find the gym on Instagram, the trainer on WhatsApp, the plan in a PDF, the gear by DM, steps in another app, and a second membership when you change area. FitFlex brings gyms, trainers, fitness products and activity into one place. Run it as a recurring flagship story (X01 in January, then once a month in new forms), with partner versions:

| Audience | Fragmentation they live | One-place promise (live claims only) |
|---|---|---|
| Members | 5 apps and 3 chats to train | Partner gyms, trainers, gear, goals in one app |
| Gym owners | Notebook, WhatsApp reminders, cash book | QR check-ins, member visit history, dashboard, statements |
| Trainers | DMs for booking, photos of plans, notebook payments | Profile, slots, plans clients accept, in-app messages |
| Vendors | Same DM questions all day | Listings with photo, price, stock; orders with a notification |
| HR | Paid memberships nobody can account for | Eligibility, coverage and monthly usage insights with CSV |
| Insurers | Wellness spend with no usage signal | Invitation to talk only (claim C28 is PLANNED) |

## Pillars (guideline, ±10 %)

Relatable problems and humour 30 % · product demos 20 % · educational 20 % · partner growth 15 % · community and founder 10 % · direct promotion 5 %.

## Format mix (per 60 days)

12 carousels · 12 reels · 4 single posts · 2 founder or community story posts. Carousels 4–7 slides, different layouts inside one carousel. Reel lengths by type: comedy 20–35 s, demo 15–25 s, founder 30–45 s, interview 20–40 s, POV 10–20 s, educational 20–35 s, motion 10–18 s.

## Template families

| Family | Use it for | Rules |
|---|---|---|
| A Lifestyle (`photo`) | A human moment | Licensed photo or real shoot; never captioned as a member, trainer or partner |
| B Problem vs solution (`versus`, `scatter`, `fragment`) | Before/after, fragmentation | Left side in Fuel, right side in Volt; three lines max each |
| C Product demo (`phone`) | Showing the real app | Real screens only, with the "Data ya mfano · Sample data" label |
| D Educational (`tips`, `tipcard`) | Saveable how-tos | Useful without FitFlex; FitFlex appears once, near the end |
| E Business insight (`chart`) | Owners, HR | Every chart labelled illustrative unless a real source is cited |
| F Conversational (`chat`) | Comedy, DMs, POV | Generic messenger look, no third-party logos, "Fictional conversation" label |
| G Human stories (`story`) | Founder, real partners | Real people with consent only; no invented quotes |
| H Bold statement (`statement`) | One idea, shareable | ≤ 9 words in Swahili |
| I Poster (`poster`) | Single-image posts | One line, brand-recognisable |

Rotation rule: the same family is not used again within three consecutive feed posts. Covers must work in the profile grid (check the dashboard's grid preview).

## Brand rules kept from v1

Approved palette only: ink `#020617`, Volt `#C8F04A`, Fuel `#B8452C` / `#FF8A6B`, Calm `#F7F5F0`, brand green `#1F7A3A`, on-dark green `#00B67A`. Inter and JetBrains Mono. Small logo top right, handle bottom right, progress dots bottom left. Minimum English body size 30 px on a 1080 px slide; reels scale up automatically.

## Swahili

Write the way people speak in Dar es Salaam, not as a translation of the English line. Natural English loanwords are welcome: gym, coach, trainer, workout, membership, session, booking, challenge, fitness, DM. Prefer a question or a scene to a noun phrase ("Walijisajili Januari. Wanakuja gym?" rather than "Maazimio au ziara?"). Every Swahili line is a Claude draft until a native speaker signs it off; lines marked `[SW?]` are the least certain.

## Captions

Lead with the situation, not the product. Six beats: strong opening line, relatable situation, consequence, insight or fix, the natural FitFlex connection, one CTA. Short paragraphs; emojis with a job to do. Publish in one language per post:

| Audience | Publish in |
|---|---|
| Members, gym owners, trainers, vendors | Conversational Swahili (English kept in the database) |
| Corporate HR, insurers | Professional English (Swahili kept in the database) |

Hashtags: `#FitFlexAfrica` plus 2–4 contextual tags from `strategy.json`, never one fixed block.

## CTA engine

Mix per batch: conversation 30 %, share 20 %, save 15 %, lead 25 %, follow 10 %. Never more than two of the same type in a row. A lead CTA must say what the person receives ("Andika PARTNER tukutumie maelezo ya kujiunga kama gym mshirika") and needs claim C34 confirmed: until comment-to-DM exists, the owner names who answers keyword comments by hand within 24 hours.

## Campaigns

- **January 2027: ANZA NA FITFLEX (Start with FitFlex).** Week 1 new beginnings and gym discovery; week 2 convenience and flexibility; week 3 consistency and accountability; week 4 trainers and communities; week 5 progress and business growth.
- **February 2027: ENDELEA NA FITFLEX (Keep going with FitFlex).** Week 1 keeping January's momentum; week 2 friends and partners; week 3 community and flexible routines; week 4 progress and long-term commitment.
- **Ramadan** is expected to start around 8 February 2027 (moon sighting decides). Valentine's Day falls inside it: keep Valentine content light, avoid food and dinner framing, and add respectful training-timing content without medical claims.
- No body shaming, no transformation promises.

## Stories (Instagram and Facebook)

Stories reuse feed assets, so there's no separate production. For each feed post: on the day, one story with the cover and a "new post" sticker; for carousels, a poll built from the hook (e.g. "Gym yako iko karibu na nyumbani au kazini?"); for educational posts, a quiz sticker with one tip; for reels, the first 5 s plus a link sticker to the reel. Weekly: a question box ("Coach, uliza chochote") answered with text stories. Founder and behind-the-scenes posts get 3–4 raw phone stories the same day.

## Measuring and testing

Track per post (from Metricool where available): reach, impressions, shares, saves, comments, profile visits, follows, video watch time and completion, keyword comments, DM enquiries, registrations, partner applications, demo requests and qualified leads. Template: `config/performance-template.csv`. Join every row to pillar, audience, hook style, template, time, language, CTA and format (all in `batch.json`).

A/B tests (one variable at a time, at least 3 posts per arm before reading anything; Metricool's numbers only, no assumptions):

1. Swahili vs English caption on comparable member posts.
2. Photo cover vs typography cover.
3. Problem-led vs benefit-led hook.
4. Short (≤ 60 words) vs longer captions.
5. Comedy reel vs demo reel for trainers.
6. Conversation CTA vs lead CTA on partner posts.
7. 17:00 vs 20:30 EAT.

The Monday performance pull keeps writing snapshots. Monthly, `performance-report.js` groups them; read the groups only when each has n ≥ 3, and say so when it doesn't.
