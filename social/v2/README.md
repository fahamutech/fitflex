# FitFlex Social v2

The creative system that replaces the single-template pipeline (decided 2026-12-15). Strategy and rules: `docs/STRATEGY.md`. Why it changed: `docs/AUDIT.md`. What changed: `docs/CHANGELOG.md`. How to make next month: `docs/MONTHLY-INSTRUCTIONS.md`.

| Path | What |
|---|---|
| `config/strategy.json` | Pillars, formats, reel types, templates, CTA mix, personas, campaigns, diversity and QA rules |
| `config/claims-register.json` | Every product claim with its production status; lint blocks unverified claims |
| `config/performance-template.csv` | Per-post tracking sheet |
| `templates/families.js` | Nine slide families (A–I) with a built-in overflow / safe-area / missing-asset self-check |
| `tools/render-v2.js` | Carousels, singles and covers → PNG via local Chrome; per-slide QA |
| `tools/reel-v2.js` | Reels: cards + real app clips + original sound + SRT + cover; duration and audio checks |
| `tools/lint-v2.js` | Schema, claims, CTA honesty, diversity against history, mix targets |
| `tools/pack-v2.js` | Per-post production folders, alt text, QA report, readiness |
| `tools/review-v2.js` | Review dashboard (filters, slides, video, captions, decisions, export, grid, before/after) |
| `tools/history-v2.js` | Persistent content history for cross-month checks |
| `assets/screens/` | Real app screens with sample data (see its README) |
| `pilot/batch-pilot.json` | The eight pilot posts |
| `plan/` | Revised January–February 2027 calendar |

No npm dependencies: Node, local Google Chrome (`CHROME_BIN`) and ffmpeg. The v1 tools in `social/tools` are unchanged and still work.
