# IOS · 05 — Growth & Acquisition dashboard requirements (IOS-4)

## 1. What existed

| Existing | Reused as |
|---|---|
| `/admin/promotion-analytics` page and components (date range, tiles, line chart, funnel, "not tracked" notice) | Pattern for the new page |
| Admin ACL scopes and nav groups in `Shell.tsx` | New scope `growth`, item in the Insights group |
| `AuditLog` and the reason check | Configuration history |
| Ops alerts email | TestFlight expiry alerts |
| `/admin/settings` editor pattern | Distribution editor |

No leads inbox, CRM or acquisition view existed. A standalone marketing platform was not built.

## 2. Version 1 (built, dormant): `/admin/growth`

Flag `NEXT_PUBLIC_ACQUISITION_GATEWAY`; server flag `ACQUISITION_GATEWAY`; scope `growth` (super-admins pass).

| Tab | Shows | Source |
|---|---|---|
| Overview | Landing-page visits; Android / iPhone / computer visits; store-link taps by store; registrations: total, attributed, self-reported, unattributed; attributed funnel registered → first check-in → first payment; daily trend; "how people heard" | `GET /admin/acquisition/overview` |
| Campaigns | source, medium, campaign, visits, store taps, registered, checked in, paid | same |
| Partners | partner, ref, same measures | same |
| Distribution | Active Android link, active iPhone channel and link, availability, last verified, TestFlight build and expiry with a warning badge, messages; edit form with reason and confirmation; history | `GET/PUT /admin/app-distribution` |

Every tab carries the reading rules from [04](04-attribution-and-event-catalogue.md) §5 in English and Kiswahili.

Controls: scope check on the server and in the portal; reason required; optimistic version check (409 if someone else saved first); audit row per change; no automatic change of public links.

## 3. Requested items not in version 1

| Requested | Why not yet | Needs |
|---|---|---|
| Confirmed installs | Only the store consoles know | Owner reads App Store Connect and Play Console; a manual entry field could be added |
| Attributed revenue; revenue by cohort | Payments in production run in sandbox mode; money figures would mislead | D-IOS-07, then a finance-reviewed definition |
| Membership purchases, trainer bookings, marketplace purchases by cohort | Data exists; left out to keep v1 small | Next slice IOS-4b |
| Repeat visits, retention | Same | IOS-4b |
| Partner activation | Needs a definition of "activated partner" | Owner |
| Partner type (gym, trainer, vendor, corporate, hotel, event) per code | Codes are free text; there is no registry linking a code to a partner record | D-IOS-09 |
| Leads from the website | Website leads live in a separate Supabase table; the backend intake is dormant | Website intake go-live (separate work) |

## 4. Acceptance for version 1

- An admin without `growth` cannot open the page or call the routes.
- With either switch off the section is absent.
- A link that is not Apple's or Google's is refused with a clear message.
- A saved change appears in history with who, when, why, before and after.
- Numbers on the page equal the route's response for the same dates.
