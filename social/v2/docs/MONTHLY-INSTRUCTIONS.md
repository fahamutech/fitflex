# Making next month's batch with v2

Run from the repo root in a worktree on a branch from `origin/release-candidate`. Nothing here schedules or publishes.

1. **Refresh the claims register.** Open `config/claims-register.json`; for each claim you plan to use, confirm its status against what is on `main` and deployed (not release-candidate). Owner confirms anything marked REQUIRES_CONFIRMATION before it is used.
2. **Read last month's results.** `node social/tools/performance-report.js` (needs the Monday pulls). Note which pillars, templates and hooks did well only where each group has n ≥ 3.
3. **Plan the calendar.** Copy `plan/2027-01..02-calendar.json` as a pattern. Per slot fill: format, reel type, audience, campaign week, pillar, template, CTA type, claims, Swahili and English hooks, angle. Keep the mix in `strategy.json`; no template twice within three posts; no more than two CTAs of one type in a row.
4. **Write the posts** into a batch file shaped like `pilot/batch-pilot.json`: `preflight`, captions in both languages, `publish_language`, hashtags, slides or `reel.scenes`, `production` (storyboard, AI-video prompts, voiceover) where people or filming are needed. Mark Swahili for native review.
5. **Lint.** `node social/v2/tools/lint-v2.js <batch.json> --json /tmp/lint.json` — fix every error; read every warning.
6. **Render.** `node social/v2/tools/render-v2.js <batch.json> <out>` and `node social/v2/tools/reel-v2.js <batch.json> <out>`. Any slide problem fails the run. Then look at every `contact.png` and play every reel yourself: the self-check can't judge design.
7. **Score.** Add `qa.scores` (13 criteria, 1–10, honest) per post. Revise anything under 8.0 and record what changed in `qa.revisions`.
8. **Pack and review.** `node social/v2/tools/pack-v2.js <batch.json> <out> <batch-folder> --lint /tmp/lint.json` then `node social/v2/tools/review-v2.js <batch-folder>`. Open `review.html` in Chrome (or serve the folder), use the grid preview, and export decisions.
9. **Record history.** `node social/v2/tools/history-v2.js add <batch.json> --name <yyyy-mm>-v2` so next month's lint can compare.
10. **Owner approval and scheduling** stay as before: an `actor: owner` approval line per record, then drafts in Metricool through the existing pipeline. Never schedule a post whose readiness is "not ready".

Large media (MP4s, rendered PNG sets) go to the FitFlex Social Drive folder, not git.
