# §12 P7.1 observation readiness checklist (prepared only; nothing activated)

Production observation is **not authorised**. No production data was read and no switch changed. Sources: `../../p5b-observation-authorisation-pack-2026-12-15.md`, `../../p5b1-observation-readiness-2026-12-15.md`, `../07-activation-gates-p7-1-to-p7-6.md`. Each item needs evidence before P7.1 can be proposed.

| # | Item | What exists (built, tested on isolated DBs) | Evidence required before P7.1 | Owner | Register |
|---|---|---|---|---|---|
| 1 | R-07 key management (KEK) | Per-run keys wrapped by `PARTNER_OBSERVATION_KEY_ENCRYPTION_KEY`; destroyed on kill, complete, removal and window end | KEK set in the BFast secret store (never chat or git); a test run's approval succeeds in a non-production environment; a rotation and loss procedure agreed | Owner + BFast | E-12 |
| 2 | R-16 capture failure | Mode `fail_closed` (default), `isolate` dormant | Written decision. **`fail_closed` stays** until an alternative capture-and-recovery mechanism is independently validated and approved | Owner | E-14 |
| 3 | Alert routing | `OPS_ALERT_EMAILS`, shadow failure alert | Addresses set; a test alert received and acknowledged | Owner | E-17 |
| 4 | Observation DB identities | `scripts/db/partner-observation-roles.mjs provision / check / drop`; roles `fitflex_obs_source` (allowlisted views only) and `fitflex_obs_store`; `PARTNER_OBSERVATION_SOURCE_DATABASE_URL`, `..._STORE_DATABASE_URL` | Roles provisioned in production by the owner; `check` output showing least privilege (counts only) | Owner + BFast | — |
| 5 | Privacy approval | Data minimisation and pseudonymisation (P5b pack §5) | Counsel / privacy view on PDPA 2022 basis for observation, recorded | Owner + counsel | E-01 |
| 6 | Retention | No period set; only `retention_policy_set` (two people, legal-basis reference) can set one | Approved period recorded through the two-person request | Owner | — |
| 7 | Legal holds | Removal refuses data under an active hold (`legal_hold`) | Hold procedure named (who places and lifts holds) | Owner + counsel | — |
| 8 | Kill switch and rollback | `kill` (reason recorded, key destroyed); switches off without deleting records | Named people who may kill; a rehearsal on a non-production environment, signed | Owner | — |
| 9 | Isolation | Allowlisted views, `REVOKE ALL FROM PUBLIC`, separate store, `PARTNER_OBSERVATION_ENVIRONMENT(S)`, `PARTNER_OBSERVATION_DATABASES` | Values set for production by the owner; guard refusal test in staging | Owner | — |
| 10 | Monitoring | Run status, capture failures, guard refusals (P5b pack §11 thresholds) | Thresholds approved; dashboard or query owner named | Owner + ops | E-15 |
| 11 | Named roles | Two-person run approval (`partner_commercial` + approver) | Named maker, approver, incident lead, data owner | Owner | E-18 |
| 12 | Switches (P7.1 only) | `PARTNER_PLANS`, `PARTNER_USAGE`, `PARTNER_USAGE_ADAPTERS`, `PARTNER_USAGE_OBSERVATION` | Written owner go-ahead for P7.1 naming these switches; every other partner switch stays off | Owner | — |

Status of every row: **not met**. Engineering has nothing further to build for these. They wait for owner and external actions.
