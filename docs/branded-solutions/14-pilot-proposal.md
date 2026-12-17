# FBS-0 · 14 — Pilot implementation proposal

Deliverable 17. **Proposed; pilot gyms are not named** — selection is the owner's (D-FBS-20).

## 1. Pilot goal

Prove, with 2–3 real partner gyms, that a gym's members will use a gym-branded experience inside FitFlex, and that the gym values it enough to pay — before building web, native or billing automation.

## 2. Pilot shape

| Element | Pilot content |
|---|---|
| Gyms | 2–3 active, claimed, KYC-approved partner gyms; ideally one single-site and one with 2+ branches |
| Participation | One HYBRID gym (accepts network passes), one PRIVATE-leaning gym if available |
| Product | FBS-1 + FBS-2 (My Gym) + minimal branding (logo + one brand colour from partner media) |
| Commercial | Manual agreement through existing `PartnerCommercialArrangement` / complimentary subscription; no automated billing |
| Channel | FitFlex app (Android + iOS TestFlight/Play testing track) and Flutter web for UAT |
| Duration | Agreed with gyms (D-FBS-20) |

## 3. Earliest demonstration (no new code)

Already on `main`/live *(per memory notes; verify on a test account before any demo)*:
- `/g` gym web page from a printed QR (photos, hours, plans, trainers) and browser check-in.
- Gym custom passes (individual/couple/group) and purchase.
- Gym logo and hero photo set by the owner.
- Owner communications to direct members (push).
- Owner Members page, check-in lists, statements.

A clickable **design prototype** of My Gym (design-agent output under `docs/design/`, no code) can be added to show the branded experience before FBS-2 is built.

## 4. Success measures (to be agreed, no targets assumed)

- Share of the pilot gym's direct members who link the gym in the app.
- Weekly My Gym opens per linked member.
- Check-ins through the app vs. desk.
- Renewals made in-app.
- Owner satisfaction interview; willingness to pay (qualitative).

## 5. Exit criteria

Go to FBS-3/FBS-6 when: isolation suite green, zero cross-tenant incidents, pilot gyms' feedback collected, owner decides packaging (D-FBS-13).
