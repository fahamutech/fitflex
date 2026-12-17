# FBS-0 · 05 — My Gym member experience and journey specifications

Deliverable 8. **Proposed.** All user-facing copy below is English working text; every string ships with a Swahili entry marked `[SW: pending native review]` (CLAUDE.md rule 5, governance rule 11 — no new Swahili is drafted in this pack).

## 1. Principles

- My Gym is a **mode inside the existing member app**, reached from a new "My Gym" entry (tab or home card). The current home, discovery, pass, QR, shop and activity journeys stay exactly as they are.
- The app never switches a member into a gym experience on its own. It enters My Gym only when (a) the member chose a preferred gym, (b) the member opened a gym's onboarding link/QR and confirmed, or (c) the app itself is a standalone branded app.
- My Gym shows **only** what the gym's entitlements and the member's links allow; anything else falls back to FitFlex screens.
- Branding inside My Gym comes from the published `BrandConfigVersion`; if missing, invalid or the tenant is suspended, FitFlex branding is used.

## 2. Feasibility of requested capabilities

| Capability | Feasibility | Reuses | Phase |
|---|---|---|---|
| Preferred home gym | Easy | `Subscription.homeGymId`, new `GymMemberLink.isPreferred` | FBS-2 |
| Multiple linked gyms + switcher | Easy | links list | FBS-2 |
| Gym onboarding QR / link | Medium | gym QR signing (`qr-token.mjs`), `/g` page, Android App Links; iOS universal links missing | FBS-2 |
| Existing member invitations | Medium | verified-contact invite pattern (custom passes) | FBS-2 |
| Secure membership linking | Medium | new `GymMemberLink` states | FBS-2 |
| Purchase and renewal | Easy | custom passes, owner renew, AzamPay | FBS-2 |
| Digital membership card | Easy | `membership_card.dart`, QR tab | FBS-2 |
| Freeze | Medium (new) | — | FBS-2 (slice 2.5) |
| Expiry | Easy | `subscription-status.mjs` | FBS-2 |
| Attendance history | Easy | check-ins, visit history by week | FBS-2 |
| QR check-in | Easy | existing | FBS-2 |
| Visit limits | Easy | BL-012 | FBS-2 |
| Classes, reservations, waiting lists | Hard (new module) | events waitlist patterns | FBS-4 |
| Trainer discovery and booking | Easy | trainers tab filtered by gym | FBS-2 |
| Assigned workout plans | Easy | training plans | FBS-2 |
| Activity and progress | Easy | activity, gym-sharing consent | FBS-2 |
| Announcements, notifications | Easy | communications (direct members) | FBS-2 (read) / FBS-4 (compose) |
| Promotions | Medium | promotions module (FitFlex-run today) | FBS-4 |
| Loyalty | Depends on loyalty M2+ | loyalty (RC) | FBS-4 |
| Challenges | Easy | gym challenges | FBS-2 |
| Events | Medium | events (organiser model) | FBS-4 |
| Merchandise | Medium | shop | FBS-4 |
| Support, feedback, complaints | Medium (new inbox) | reviews, inbox | FBS-4 |
| Guest passes | Medium | custom passes (couples/groups), day rate | FBS-4 |
| Referral | Medium (new) | friend invitations | FBS-4 (later) |
| Branch information, opening hours | Easy | `Gym.operatingHours`, `/g` hours view | FBS-2 |

## 3. Member onboarding flow

```mermaid
flowchart TD
  S([Member opens gym link / scans gym QR]) --> A{Signed in?}
  A -- no --> R[Sign up / sign in<br/>existing FitFlex flow] --> B
  A -- yes --> B[Gym preview: logo, name, branch, hours<br/>from published brand config]
  B --> C{Already a member of this gym?}
  C -- "yes, I have a membership" --> D[Request link<br/>verified contact match?]
  D -- match + direct_sub --> E[Link active]
  D -- no match --> F[Link pending_gym<br/>gym staff confirm]
  F -- confirmed --> E
  F -- declined --> X[Told politely; can buy instead]
  C -- "no, I want to join" --> G[Show gym's plans<br/>custom passes / direct plans]
  G --> H[Pay via AzamPay] --> E
  C -- "just visiting" --> N{Gym accepts network pass?<br/>participation hybrid/network}
  N -- yes --> P[FitFlex pass flow as today]
  N -- no --> G
  E --> Q{Make this my home gym?}
  Q -- yes --> M[My Gym = this gym]
  Q -- no --> L[Linked; reachable from switcher]
```

## 4. Journey specifications by member situation

| # | Situation | What the member sees | Key rules |
|---|---|---|---|
| 1 | No gym membership | Standard FitFlex home. My Gym entry shows "Find your gym" with search, scan-QR and "I'm already a member somewhere" | No gym branding anywhere |
| 2 | One active membership | My Gym opens on that gym: card with status, days left, visits left, QR, hours, trainers, announcements, plan | Preferred set automatically **only after** the member confirms once |
| 3 | Several memberships | Gym switcher at top of My Gym; preferred gym first; each card shows its own status | Switching changes presentation only; no data crosses between gyms |
| 4 | Expired | Card shows "Expired on …", renew button (gym's plans); history still visible | Check-in refused by existing rules with renew CTA |
| 5 | Frozen | Card shows "Frozen until …", unfreeze request if allowed; QR hidden | Check-in refused with `membership_frozen` reason |
| 6 | Pending association | Card shows "Waiting for <gym> to confirm", cancel request option; no QR | No member data shown to gym beyond what the request needs (name masked until confirmed? → D-FBS-11) |
| 7 | Corporate-sponsored | Sponsor badge on card ("Provided by <employer>") from B2B benefit; gym's own plans hidden unless self-pay allowed | Sponsor sees only what A-02 ruling allows (existing B2B rules) |
| 8 | Existing gym member joining FitFlex | Arrives via gym invite / QR; account created; link auto-activated when verified contact matches gym import, else pending_gym | Contact must be verified before matching |
| 9 | Gym stops subscribing to branded services | My Gym falls back to FitFlex branding; membership, history, QR (if paid) keep working until membership ends; branded web/app shows a notice and link to FitFlex app | Member data is never deleted because the gym's package lapsed (D-FBS-17) |
| 10 | Using a standalone branded app | App opens straight into My Gym for that tenant; gym switcher limited to that tenant's branches; "Explore FitFlex network" shown only for hybrid/network tenants | Same account works in the FitFlex app; links shared |

## 5. My Gym screen inventory (FBS-2 scope)

1. My Gym home: brand header, membership card, quick actions (QR, renew, book trainer), announcements, today's hours.
2. Gym switcher sheet.
3. Join / link flow (3 steps).
4. Membership detail: plan, dates, visits, payments, freeze (2.5).
5. Attendance history.
6. Branch info: address, map, hours, contacts, social links.
7. Gym trainers list (filtered).
8. Settings: preferred gym, notifications for this gym, data sharing for this gym (existing `gym-sharing` toggles).

Each screen needs the states: loading, empty, error, offline, suspended-tenant fallback, Swahili length check, large text, dark mode.

## 6. Acceptance criteria (journey level)

- A member with no links never sees gym branding.
- A member is never placed in My Gym without having chosen a gym or opened a gym link and confirmed.
- A pending link never shows a QR and never counts as membership for check-in.
- Switching gyms changes branding and content in one step and never shows the previous gym's data.
- A suspended tenant's members see FitFlex branding and can still view their own history.
- Every string has EN and SW entries; SW entries carry the pending-review marker.
