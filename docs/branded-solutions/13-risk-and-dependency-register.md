# FBS-0 · 13 — Risk and dependency register

Deliverable 16. Likelihood / impact: L, M, H.

## 1. Risks

| ID | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| R-01 | Cross-tenant data leak through a service that filters by client-supplied ids | M | H | Enforce org-authz; isolation suite; forged-header specs; security review per PR | Eng |
| R-02 | Enforcing org-authz breaks existing owner/staff access | M | H | Shadow first; mismatch counter zero; per-route-group enforce; instant revert to shadow | Eng + owner |
| R-03 | Foundations stuck on RC (gym directory, P4c, loyalty) delay FBS | H | M | Build FBS on RC; plan promotion order with owner | Owner |
| R-04 | Mobile token refactor collides with Design System v1.0 (mobile#313) | H | M | Decide order (D-FBS-08); bound refactor to brand slots | Eng |
| R-05 | Tenant colours conflict with approved design system (rule 9) | M | M | Brand slots only, contrast checks, owner decision D-FBS-07 | Owner |
| R-06 | Wrong grouping of existing gyms into organisations | M | M | Dry-run report; admin confirmation; no automatic merges | Ops |
| R-07 | Pending association used to probe accounts | L | M | Verified contacts, masked replies, rate limits | Eng |
| R-08 | Store rejection of white-label apps | M | H | Native only for Enterprise; client-owned accounts; policy check | Owner |
| R-09 | Native release overhead grows linearly | H | M | FBS-9 automation before FBS-7; release train | Eng |
| R-10 | Flutter web too slow on low-end Android for branded web | M | M | Pilot measurement; fallback to `/m` | Eng |
| R-11 | Partner billing not live (TEST only), payments to FitFlex manual | H | M | Manual agreements for pilot; billing go-live separate decision | Owner |
| R-12 | Privacy/ownership unclear for gym member records | M | H | Counsel questions before imports/offboarding | Owner + counsel |
| R-13 | Classes module scope grows large | H | M | Slice; MVP without classes possible | PM |
| R-14 | Swahili quality for brand content | M | L | Bilingual fields required; native review flag | Ops |
| R-15 | Support overreach into tenants | L | H | Support grants, audit | Eng |
| R-16 | Participation change strands members with live network passes | M | M | Admin-approved change with transition window (D-FBS-06) | Owner |
| R-17 | Shared checkouts / parallel sessions edit same files | M | M | Worktrees, unique branches, coordinate with open PRs | Eng |

## 2. Dependencies

| ID | Dependency | Current state | Needed by |
|---|---|---|---|
| DP-01 | Gym directory P1/P2 (states, commerce gate, claims) | RC only | FBS-1 activation rule |
| DP-02 | Identity V2 + `V2_ORG_AUTHZ` | main, off | FBS-1 |
| DP-03 | Partner plans/commercial/billing/add-ons | main, off (TEST docs) | FBS-5 |
| DP-04 | P4c usage, Release 2 (functions#435, portal#341) | RC / open, held | FBS-5c metering |
| DP-05 | Loyalty M2+ | M1 on RC | FBS-4 rewards |
| DP-06 | Design System v1.0 (fitflex-mobile#313) | open | FBS-2 theming |
| DP-07 | Communications WhatsApp provider | dormant connector | FBS-4 WhatsApp channel |
| DP-08 | AzamPay production | sandbox | FBS-2 purchases live |
| DP-09 | Counsel review (PDPA, terms) | drafts, not sent | imports, offboarding, native store ownership |
| DP-10 | Apple developer config for universal links | not configured | FBS-2 onboarding links on iPhone |

## 3. Update after FBS-1.0 / FBS-1.1 (2026-12-17)

| ID | Risk | Likelihood | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| R-01 (update) | Cross-tenant data access | L (paths tested) | H | FBS-1.0 puts 103 of the 105 gym operator routes on org-authz (the other 2 are scope-less by design); FBS-1.1 asserts isolation across 19 capabilities in off, shadow and enforce | Reduced; not closed (enforce off, org entity missing) |
| R-18 | Stale staff permissions: a reduced ACL keeps working for up to 7 days (legacy) | H | H | Enforce for gym routes (D-FBS-10 path) and/or `sessionsValidAfter` bump on revocation | Open: must fix before a branded pilot |
| R-19 | Ownership transfer leaves the previous owner's staff active at the gym | M | H | End or re-confirm staff memberships on transfer | Open: must fix before pilots where gyms change hands |
| R-20 | Shared staff edited or deleted by one owner for all owners (FBS11-D2/D3) | L today (shared staff rare) | H | Per-gym edits; per-gym ACL on `OrgMembership` (FBS-1.4) | Open: must fix before multi-owner or chain pilots |
| R-21 | Foreign `gymId` silently replaced instead of refused (FBS10-D2) | M | L–M | Refuse with 403 | Open (behaviour change needs approval) |
| R-22 | Dashboard settlement figures follow the JWT ACL (FBS10-D1) | M | M | Read scope fresh | Open (behaviour change needs approval) |
| R-23 | Roadmap still shows "6 before 4" after D-FBS-01 moved basic communication and classes into the MVP | M | M | Split FBS-4 into basic and advanced; re-sequence | Open (docs) |
| R-24 | Data model assumes one brand per organisation, but D-FBS-02 requires several | M | M | Revise `03` before FBS-1.2 | Open (docs) |

