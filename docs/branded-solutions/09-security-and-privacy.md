# FBS-0 · 09 — Security and privacy assessment

Deliverable 12. Applies the `security-and-privacy-reviewer` checklist (auth, tenancy, KYC, privacy, payouts) to the proposed design. Legal positions are **not** given: items that need Tanzanian counsel (PDPA 2022) are listed as questions.

## 1. Threats and controls

| # | Threat | Current control (evidence) | Gap | Required control |
|---|---|---|---|---|
| S-01 | Staff of gym A reads gym B's members | `gymIds` filtering in services; `resolveOperatorGymSelection` | Not centralised; 24 legacy guard sites; ACL in JWT up to 7 days | Finish org-authz migration; enforce membership authz for all FBS routes; cross-tenant isolation spec suite |
| S-02 | Client-supplied tenant id used for access | n/a | New risk | Tenant header is presentation-only; authz ignores it; spec proving a forged header returns nothing extra |
| S-03 | Directory-only or unclaimed gym gains tenant powers | commerce gate, ownership states (RC) | RC only | Org activation requires claimed + KYC; DB check constraint where feasible |
| S-04 | Member falsely claims membership to see gym content | n/a | New | Link needs evidence; pending link shows nothing private |
| S-05 | Gym enumerates FitFlex accounts via invites/links | custom-pass privacy rules (masked, generic errors, rate limits) | — | Reuse the same rules for `GymMemberLink` |
| S-06 | Gym messages a network visitor | `assertGymRecipients` (DB-level) | — | Keep; extend to class reminders |
| S-07 | Network exposure of a private gym's members | participation not modelled | New | Participation never widens member visibility; member consent per gym recorded with version |
| S-08 | Brand Studio abuse (phishing links, offensive images, impersonation) | moderation module, media rules | — | Link allow-list, moderation on first publish, admin takedown, impersonation check on name/logo |
| S-09 | Branded domain takeover / phishing | n/a | New | Domain verification (DNS TXT), only verified domains resolve; HSTS; no wildcard trust |
| S-10 | Support staff overreach | admin scopes | No per-tenant grant | Support grants with expiry, reason, approver; audited reads |
| S-11 | Tenant suspension leaks or deletes member data | n/a | New | Suspension stops sales/campaigns only; member access to own data kept |
| S-12 | Native app signing keys leaked | one Play upload key in CI secrets | Multiplies with C | Keys in CI secret store only; client-owned accounts preferred; rotation runbook |
| S-13 | Analytics SDK leaks cross-tenant data | none installed | — | Any SDK needs approval; events carry no PII; tenant-scoped dashboards from backend aggregates |
| S-14 | Audit trail not attributable to tenant | `AuditLog` append-only | No tenant column | Add `organizationId` to new audit entries |

## 2. Privacy and data ownership

| Topic | Proposed position (for counsel review) |
|---|---|
| Who is controller of a direct member's gym record | Gym for its membership/attendance records; FitFlex for the account and network data; FitFlex as processor for gym records (D-FBS-19, counsel Q) |
| Shared identity | One FitFlex account per person; gyms see only what the link and sharing consent allow (`gym-sharing-service.mjs` model) |
| Consent | Recorded per link with version and time: (a) gym may see attendance + profile basics, (b) optional activity sharing (existing toggles), (c) optional marketing by that gym |
| Portability | Member can export own data (account deletion/export exists); gym can export its members' gym records on offboarding |
| Offboarding | Gym export window; links end; members keep their FitFlex account and history; gym-specific content removed from member view |
| Retention | Reuse partner retention policies (P5b, RC only) pattern; durations need counsel |
| Children | Gym imports may include minors; age handling needs a policy before import is allowed |
| Cross-border | Hosting location unchanged by FBS; no new processors in FBS-1..6 |

Questions for counsel (to be numbered in the legal register after the current next number, Q-50, per memory note): controller/processor split for gym records; whether gym member imports need fresh consent; retention periods after gym offboarding; terms for tenant data export; store-account ownership terms for native apps.

## 3. Isolation test strategy (to be built in FBS-1)

- Two-tenant fixture (org A with 2 branches, org B with 1) on the CI database only (`FITFLEX_USE_CI_DB=1`).
- For every FBS route and every migrated legacy route: caller from A cannot read/write B (expect 403/404 with identical bodies), forged tenant header changes nothing, suspended membership grants nothing, removed staff lose access on next request.
- Shadow-mode mismatch counter (`orgAuthzStats`) must read zero unexplained mismatches before enforce.
