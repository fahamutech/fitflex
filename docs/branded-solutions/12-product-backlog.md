# FBS-0 · 12 — Prioritised product backlog

Deliverable 15. Priority: **P0** = needed for the pilot, **P1** = needed to sell Branded package, **P2** = Enterprise / scale, **P3** = later. Size: S ≤ 1 build-week, M 1–3, L 3+.

| ID | Item | Phase | Priority | Size | Depends on |
|---|---|---|---|---|---|
| FBS-B01 | Migrate remaining legacy guard sites to org-authz (`owner-gyms` ×12, `checkins` ×4, `gym-sharing` ×3, `challenges`, `communications`, `gym-reviews`, `owner-settlements`, `social`) | 1 | P0 | M | — |
| FBS-B02 | Two-tenant isolation spec suite | 1 | P0 | M | B01 |
| FBS-B03 | `GymOrganization` table + `Gym.organizationId` + participation field | 1 | P0 | S | — |
| FBS-B04 | Backfill script (dry run, report, admin-confirmed grouping) | 1 | P0 | S | B03 |
| FBS-B05 | Org-level `OrgMembership` + `manager` role (constraint widening) | 1 | P0 | S | B03 |
| FBS-B06 | `GymMemberLink` table + sync integration | 1 | P0 | M | B03 |
| FBS-B07 | Tenant context middleware (presentation only) + forged-header spec | 1 | P0 | S | B03 |
| FBS-B08 | Admin Tenants list (read) | 1 | P0 | S | B03 |
| FBS-B09 | `branded.*` feature keys + package plan versions as data | 5a | P0 | S | partner plans |
| FBS-B10 | Participation shadow rule at check-in (log only) | 1 | P1 | S | B03 |
| FBS-B11 | My Gym shell, switcher, preferred gym | 2 | P0 | M | B06 |
| FBS-B12 | Join / link flow + owner confirm screen | 2 | P0 | M | B06 |
| FBS-B13 | Mobile `BrandTheme` extension for brand slots | 2 | P0 | M | coordinate mobile#313 |
| FBS-B14 | Gym onboarding link/QR + iOS universal links | 2 | P1 | M | B11 |
| FBS-B15 | Membership freeze | 2 | P1 | M | — |
| FBS-B16 | Push payload tenant routing | 2 | P1 | S | B11 |
| FBS-B17 | Brand config schema, versions, publish/rollback | 3 | P0 | M | B03 |
| FBS-B18 | Portal Brand Studio editor + preview | 3 | P1 | M | B17 |
| FBS-B19 | Public tenant resolver | 3 | P0 | S | B17 |
| FBS-B20 | Brand moderation / admin review queue | 3 | P1 | S | B17 |
| FBS-B21 | Path-based branded web app + per-tenant manifest | 6 | P1 | M | B19, D-FBS-09 |
| FBS-B22 | Classes module (schedule, booking, waitlist, attendance) | 4 | P1 | L | B11 |
| FBS-B23 | Support / complaints inbox | 4 | P2 | M | B11 |
| FBS-B24 | Billing subject `gym_organization` + enforcement of `branded.*` | 5 | P1 | M | B09 |
| FBS-B25 | Tenant suspension / offboarding / export | 1/8 | P1 | M | counsel |
| FBS-B26 | Support grants (time-boxed tenant access) | 1/8 | P1 | S | B05 |
| FBS-B27 | Custom domains with DNS verification | 6 | P2 | M | B21 |
| FBS-B28 | Active-member meter | 5 | P2 | S | P4c (RC) |
| FBS-B29 | Multi-branch reports, cross-branch membership | 8 | P2 | L | B05 |
| FBS-B30 | Native flavour generator + CI matrix | 9/7 | P2 | L | B19, D-FBS-18 |
| FBS-B31 | Hotel channel (B2B org type + guest pass) | 8 | P3 | L | decision |
| FBS-B32 | Referral programme | 4 | P3 | M | — |
| FBS-B33 | Tenant-scoped analytics from backend aggregates | 8 | P2 | M | — |
| FBS-B34 | Member import (CSV) with consent handling | 2/8 | P2 | M | counsel |
