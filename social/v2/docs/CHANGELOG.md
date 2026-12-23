# Social v2 change log

## 2.0.0 — 2026-12-15

Added (all new files under `social/v2`; nothing in `social/tools`, `social/data` or the Metricool setup was changed):

- `config/strategy.json`: pillars and targets, format mix, reel types and durations, nine template families, CTA mix, lead keywords with what each delivers, personas and language per audience, January/February campaigns, Ramadan note, hashtag sets, diversity and QA rules.
- `config/claims-register.json`: 37 claims with production status, evidence and caveat.
- `templates/families.js`: nine families (lifestyle photo, versus/scatter/fragment, phone demo, tips/tip card, chart, chat, story, statement, poster, banner, CTA variants), reel type scale, compact reel chat, overflow/safe-area/image/font self-check.
- `tools/render-v2.js`: Chrome-based renderer, per-slide QA, ffmpeg contact sheets (no Python Playwright or Pillow needed).
- `tools/reel-v2.js`: scenes from cards and real app recordings, synthesised original sound (bed, whoosh, ping, tap, thud), SRT, cover; QA for audio, size, spec duration and reel-type range.
- `tools/lint-v2.js`: claims gate (unverified claims, in-app payment, App Store, delivery, unconfirmed cities, prices), lead-CTA honesty, template rotation, CTA runs, audience runs, hook similarity and opening words against history, claim and photo reuse, mix targets.
- `tools/pack-v2.js`: production folders, alt text per slide type, QA report with readiness (ready / ready after review / not ready) and blockers; optional extras kept apart from required assets.
- `tools/review-v2.js`: dashboard with filters, slide navigation, video, editable captions in both languages, approve/revise/reject with notes saved in the browser, export/import of decisions, mobile width, grid preview, before/after; falls back with a warning when the browser blocks storage.
- `tools/history-v2.js` + `history/`: the superseded v1 batch and the studio records, for cross-month checks.
- `assets/screens/`: 13 real app screens from the October demo recordings (sample data).
- `pilot/batch-pilot.json`, `plan/2027-01..02-calendar.json`, docs.

Known limits: decisions in the dashboard live in the browser until exported and do not write `approvals.jsonl`; AI video, real filming, voiceover and licensed music are outside this system; the plugin skill SK-005 is unchanged and still produces v1-style batches if used.

## 2.0.1 — 2026-12-16 (Phase 4: full January–February batch)

- `batch/build-2027-01-02.js` → `batch/2027-01..02.json`: all 31 posts (8 approved pilots + 23 new), QA scores and notes.
- Renderer: `[SW?]` reviewer markers are never drawn on slides.
- Lint: blocks production notes on slides ("Video:", "follows this cover", TODO, bracketed fill-ins).
- Reel builder: clip scenes use `shortest=1` and capped threads (ffmpeg was killed for memory, exit 137); ffmpeg errors now show their real message.
- Screens README: owner-members / owner-earnings show sample amounts that read like prices; prefer check-ins / dashboard.
- History: `history/2027-01..02-v2.jsonl` for next month's checks.
- Calendar: P09 CTA changed to save (three lead CTAs in a row); P10 hook revised after QA.
