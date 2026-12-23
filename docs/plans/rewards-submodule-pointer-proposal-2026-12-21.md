# Rewards · submodule pointer proposal (2026-12-21) — documentation only, not applied

This docs PR changes **no submodule pointer**. Re-pointing the parent repository is a separate step, done only when the
owner asks for it.

| Submodule | Parent `release-candidate` points at | Rewards work now on the submodule's RC | Proposed pointer (when asked) |
|---|---|---|---|
| `fitflex-functions` | `74cfae7` (unchanged by this PR) | M1–M5, M5 refinements (#468), M5B + D-R44/45 (#469) | `2132095` (or later RC head after review) |
| `fitflexmobile` | `6e7693d` (unchanged by this PR) | M5 app, M5 refinements (#355), M5B app (#356) | `c7c373f` |
| `fitflex-portal` | `90b8e24` (unchanged) | none for Rewards M5/M5B | — |

M6a (fitflex-functions#470) and the UAT workflow proposal (fitflex-mobile#357) are open and unmerged. Neither should be
pointed at until the owner has reviewed it and it is merged into its RC.

When re-pointing:
1. Do it in a dedicated `chore/repoint-…` worktree branch from parent RC.
2. Re-read each submodule's RC head immediately before writing the pointer.
3. Open a PR that lists the exact SHAs.
4. Do not include unrelated pointer moves.
