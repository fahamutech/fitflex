# Partner Monetisation — Feature Registry and Traceability Matrix

Date: 2026-12-01 · For P3 (shadow only). Source of truth: the `PartnerFeature` registry after migration `20270222090000` (48 entries) and `src/shared/partner-shadow-map.mjs` (35 watched entry points).
Inspected: `fitflex-functions` (routes and services), `fitflex-portal` (`app/owner`, `app/vendor`, `app/dashboard`, `app/checkins`), `fitflexmobile` (`lib/screens/owner`, `trainer`, `vendor`, `partner`).

Backend routes were checked against the code and by a test (every watched route must exist). Portal and mobile columns name the screen folders that call those routes; they were identified by reading the folders, not by running each screen.

**The catalogue below is authorised for simulation only.** Nothing is restricted, priced or offered. Partners are on the operational default plan, which lists every capability marked *Built*.

How to read it:

- **Status** — *Built*: exists in the code today. *Built (switch off)*: exists, but its own release switch is off on the server. *Planned*: does not exist; registered so the catalogue is complete, never offered, never granted.
- **Type** — *on/off*; *stock* = how many the partner has; *flow* = how many per month.
- **B / G / P** — the proposed Basic / Growth / Pro value in the simulation drafts. "—" = not in that tier. "∞" = unlimited.
- **Watch** — where shadow evaluation observes it (`METHOD path`). The same backend route serves the portal and the app, so one watcher covers both.
- **Never restricted** — outcome is always `never_gated`; counted for adoption only.

## 1. Gym owners (`partnerType = gym`, billed to the owner account)

| Capability (your list) | Registry key | Status | Type | B | G | P | Backend | Portal | Mobile | Depends on / existing limits | Watch |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Gym profile and discovery | `gym.profile` | Built | on/off | ✓ | ✓ | ✓ | `gyms.mjs`, `owner-gyms.mjs` (`GET/PUT /owner/gyms`) · `owner-gym-service` | `/owner/manage` | `owner_manage_gyms_page` | KYC gate for new gyms (`pending_verification`) | not watched (always on) |
| QR check-in | `gym.qr_checkin` | Built · **never restricted** | on/off | ✓ | ✓ | ✓ | `checkins.mjs` (`POST /operator/checkins`, `/operator/verify-qr`) · `check-in-service` | `/checkins`, `/scan` | `owner_qr_scanner_page`, `owner_checkins_page` | staff scope `checkins`; gym must be verified | `POST /operator/checkins` |
| Membership management | `gym.member_management` | Built | on/off | ✓ | ✓ | ✓ | `owner-members.mjs` (10 routes) · `member-management-service` | `/owner/memberships`, `/dashboard` | `owner/members/*` | staff scope `members` | `GET /owner/members` |
| Settlement and payout history | `gym.settlement_history` | Built · **never restricted** | on/off | ✓ | ✓ | ✓ | `owner-settlements.mjs`, `GET /owner/earnings`, `/owner/invoices` | `/owner/statements` | `owner_earnings_page`, `owner_statement_page` | staff scope `payments` | `GET /owner/settlements` |
| Basic attendance reporting | `gym.attendance_reports` | Built | on/off | ✓ | ✓ | ✓ | `GET /operator/dashboard` (`checkins.mjs`) | `/dashboard` | `owner_dashboard_page` | visible to any gym staff | `GET /operator/dashboard` |
| Gym locations (1 / 3 / 10) | `gym.locations` | Built | stock | 1 | 3 | 10 | `POST /owner/gyms` · count = gyms on the owner account | `/owner/manage` | `owner_manage_gyms_page` | — | `POST /owner/gyms` |
| Staff accounts (2 / 5 / 15) | `gym.staff_seats` | Built | stock | 2 | 5 | 15 | `owner-staff.mjs` (`POST /owner/staff`) · `owner-staff-service` | `/owner/manage` (invitations) | `owner_staff_page` | owner only | `POST /owner/staff` |
| Gym photographs (5 / 15 / 30) | `gym.gallery_photos` | Built | stock | 5 | 15 | 30 | `PUT /owner/gyms/:gymId` (`images`) | `/owner/manage` | `owner_manage_gyms_page` | **System cap is 10 per gym today** (`GYM_MAX_IMAGES`). 15 and 30 need that cap raised: a product change, not a plan setting. | `PUT /owner/gyms/:gymId` |
| Custom gym passes | `gym.custom_passes` | Built (switch off: `GYM_CUSTOM_PASSES`) | on/off | — | ✓ | ✓ | `gym-passes.mjs` (`/owner/gyms/:gymId/pass-plans…`) | `/owner/memberships` | `shared/gym_passes` | — | `POST /owner/gyms/:gymId/pass-plans` |
| Bulk member communication | `gym.member_messaging` | Built | on/off | — | ✓ | ✓ | `communications.mjs` (`/owner/communications/campaigns…`) | `/owner/communications` | `owner/communications/*` | staff scope `communications`; SMS cost is FitFlex's | with the allowance below |
| Communication allowance ("configurable" / "enhanced") | `gym.message_campaigns` | Built (countable) | flow | — | ∞ | ∞ | campaigns scheduled or sent per month | same | same | needs `gym.member_messaging`. **No number was given**, so the drafts say unlimited. | `POST …/campaigns/:id/schedule`, `…/send` |
| Advanced retention insights | `gym.engagement_insights` | Built | on/off | — | — | ✓ | `GET /owner/engagement` (`gym-sharing.mjs`) | `/owner` (engagement) | `owner_home_tab` | — | `GET /owner/engagement` |
| Advanced analytics | `gym.analytics_advanced` | **Planned** | on/off | — | — | — | none beyond the attendance dashboard | — | — | — | — |
| Multi-branch reporting | `gym.multi_branch_reporting` | **Planned** | on/off | — | — | — | the existing dashboard already totals an owner's gyms; no separate capability | — | — | **Ambiguous:** gating it would take away what the dashboard does today. Left planned. | — |
| Promotional campaigns (5 / 20 a month) | `gym.promo_campaigns` | **Planned** | flow | — | — | — | promotions are created by FitFlex staff (`/admin/promotions`); a gym has no route | — | — | — | — |
| *(not in your list)* Gym web page and QR check-in page | `gym.web_page` | Built (switch: `WEB_GYM_PROFILE`) | on/off | ✓ | ✓ | ✓ | `web-gym-profile.mjs`, `web-checkin.mjs` | `/g` | — | **Placed in Basic by me** so the proposal takes nothing public away. To confirm. | not watched (public page) |
| *(not in your list)* Home photo and logo | `gym.photos` | Built (switch: `PARTNER_MEDIA`) | on/off | ✓ | ✓ | ✓ | `partner-media.mjs` | — (admin sets) | `partner_media_page` | **Placed in Basic by me.** To confirm. | not watched |
| *(P2 entry)* Promoted placements | `gym.promotions` | **Planned** (corrected from Built) | on/off | — | — | — | admin-only | — | — | P2 registered this as built; a gym has no entry point. Corrected in the P3 migration. | — |

## 2. Personal trainers (`partnerType = trainer`, billed to the trainer)

| Capability | Registry key | Status | Type | B | G | P | Backend | Portal | Mobile | Depends on / existing limits | Watch |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Trainer profile and discovery | `trainer.profile` | Built | on/off | ✓ | ✓ | ✓ | `trainers.mjs` (`GET/PUT /trainer/me`) · `trainer-service` | **none** | `trainer_home_page`, `trainer_registration_page` | KYC gate (`verification_required`) | not watched |
| Booking management | `trainer.session_bookings` | Built | on/off | ✓ | ✓ | ✓ | `trainer-bookings.mjs` (`/trainer/bookings…`) · `trainer-booking-service` | **none** | `trainer_schedule`, `trainer_enquiries_page` | existing bookings are never restricted | `GET /trainer/bookings` |
| Payment and settlement history | `trainer.settlement_history` | Built · **never restricted** | on/off | ✓ | ✓ | ✓ | `trainer-settlements.mjs` (`/trainer/statements`), `/trainer/earnings` | **none** | `trainer_payouts_page` | — | `GET /trainer/statements` |
| Basic scheduling | `trainer.schedule` | Built | on/off | ✓ | ✓ | ✓ | `GET /trainer/schedule` | **none** | `trainer_schedule` | — | `GET /trainer/schedule` |
| Client management, active clients (5 / 25 / 100) | `trainer.clients` | Built | stock | 5 | 25 | 100 | `trainer-clients.mjs` · count = relationships with status `active` | **none** | `trainer_clients_tab`, `trainer_client_page` | — | `POST /trainer/clients/:id/accept` |
| Custom training plan builder | `trainer.plan_builder` | Built | on/off | — | ✓ | ✓ | `training.mjs` (`POST /trainer/clients/:id/training-plans`) · `training/trainer-plan-service` | **none** | `trainer_training_plan_page`, `trainer_plan_editor_page` | — | `POST /trainer/clients/:id/training-plans` |
| Reusable training templates | `trainer.plan_templates` | Built | on/off | — | ✓ | ✓ | `trainer-clients.mjs` (`/trainer/plans` — saved workout plans) | **none** | `trainer_plan_editor_page` | — | `POST /trainer/plans` |
| Advanced client insights | `trainer.client_insights` | **Planned** | on/off | — | — | — | the client page has a summary; nothing "advanced" exists | — | — | — | — |
| Promotional allowances | `trainer.promo_campaigns` | **Planned** | flow | — | — | — | admin-only promotions | — | — | — | — |
| Group training management | `trainer.group_training` | **Planned** | on/off | — | — | — | not found in the booking or client code | — | — | — | — |
| Advanced business analytics | `trainer.business_analytics` | **Planned** | on/off | — | — | — | only `/trainer/earnings` exists | — | — | — | — |
| *(not in your list)* Home photo and logo | `trainer.photos` | Built (switch: `PARTNER_MEDIA`) | on/off | ✓ | ✓ | ✓ | `partner-media.mjs` | — | `partner_media_page` | Placed in Basic by me. To confirm. | not watched |
| *(P2 entry)* Promoted placements | `trainer.promotions` | **Planned** (corrected) | on/off | — | — | — | admin-only | — | — | — | — |

Pro adds only a larger client limit today: every other Pro capability you listed for trainers is not built.

## 3. Vendors (`partnerType = vendor`, billed to the vendor business)

| Capability | Registry key | Status | Type | B | G | P | Backend | Portal | Mobile | Depends on / existing limits | Watch |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Vendor storefront | `vendor.storefront` | Built | on/off | ✓ | ✓ | ✓ | `shop.mjs` (`/vendor/profile`, `/vendor/products`) | `/vendor`, `/vendor/products` | `vendor_home_page` | KYC gate; suspended vendors hidden | not watched |
| Order management | `vendor.orders` | Built · **never restricted** | on/off | ✓ | ✓ | ✓ | `shop.mjs` (`/vendor/orders…`) | `/vendor/orders` | `vendor/orders` | permission `orders` | `GET /vendor/orders` |
| Settlement and payout history | `vendor.settlement_history` | Built · **never restricted** | on/off | ✓ | ✓ | ✓ | `vendor-settlements.mjs` (`/vendor/statements`) | `/vendor/payouts` | `vendor/settings` | permission `payments` | `GET /vendor/statements` |
| Basic inventory management | `vendor.stock` | Built (switch: `VENDOR_STOCK_LEDGER`) | on/off | ✓ | ✓ | ✓ | `shop.mjs` (`/vendor/stock/low`, stock adjustments) | `/vendor/products` | `vendor/stock` | permission `products` | `GET /vendor/stock/low` |
| Basic sales reporting | *(none)* | **No separate capability** | — | — | — | — | the only reporting is `vendor.reports` | — | — | **Ambiguous:** there is no "basic" report set to keep in Basic. Decide what Basic keeps before any enforcement. | — |
| Product listings (15 / 100 / 500) | `vendor.products` | Built | stock | 15 | 100 | 500 | `POST /vendor/products` · count = products not deleted | `/vendor/products` | `vendor/…products` | — | `POST /vendor/products` |
| Staff accounts (1 / 5 / 15) | `vendor.staff_seats` | Built | stock | 1 | 5 | 15 | `POST /vendor/staff` | `/vendor/settings` | `vendor/settings` | vendor only | `POST /vendor/staff` |
| Advanced sales reporting | `vendor.reports` | Built (switch: `VENDOR_TOOLS` + `VENDOR_REPORTS`) | on/off | — | ✓ | ✓ | `vendor-reports.mjs` (6 sections) | `/vendor/reports` | `vendor/reports` | permission `reports` | `GET /vendor/reports/*` |
| Bulk product import | `vendor.import` | Built (switch: `VENDOR_IMPORT`) | on/off | — | ✓ | ✓ | `vendor-imports.mjs` | `/vendor/import` | `vendor/import` | permission `import`; daily import limits | `POST /vendor/imports` |
| Point of sale | `vendor.pos_sales` | Built (switch: `VENDOR_WALKIN_SALES`) | on/off | — | ✓ | ✓ | `vendor-sales.mjs` | `/vendor/sales` | `vendor/sales` | per-vendor rate limit | `POST /vendor/sales` |
| Promotional campaigns; flash sales and banners | `vendor.flash_sales`, `vendor.banners` | Built (switches: `SHOP_FLASH_SALES`, `SHOP_BANNERS`) | on/off | — | ✓ | ✓ | `shop-flash-sales.mjs`, `shop-banners.mjs` | `/vendor/promotions`, `/vendor/merch` | `vendor/merch` | at most 10 open of each today | `POST /vendor/flash-sales`, `POST /vendor/shop-banners` |
| Purchase management | `vendor.purchases` | Built (switch: `VENDOR_PURCHASES`) | on/off | — | — | ✓ | `vendor-purchases.mjs` | `/vendor/purchases` | `vendor/purchases` | permission `purchases` | `POST /vendor/purchases` |
| Advanced business documents | `vendor.documents` | Built (switch: `VENDOR_DOCUMENTS`) | on/off | — | — | ✓ | `vendor-documents.mjs` | `/vendor/documents` | `vendor/documents` | — | `GET /vendor/documents/:docType/:docId` |
| Enhanced promotional allowances | `vendor.promo_allowance` | **Planned** | flow | — | — | — | — | — | — | — | — |
| *(not in your list)* Customers and credit | `vendor.customers` | Built (switch: `VENDOR_CUSTOMERS`) | on/off | — | ✓ | ✓ | `vendor-customers.mjs` | `/vendor/customers` | `vendor/customers` | **Placed in Growth by me**, beside counter sales, which it depends on. To confirm. | `POST /vendor/customers` |
| *(not in your list)* Home photo and logo | `vendor.photos` | Built (switch: `PARTNER_MEDIA`) | on/off | ✓ | ✓ | ✓ | `partner-media.mjs` | — | `partner_media_page` | Placed in Basic by me. To confirm. | not watched |
| *(P2 entry)* Promoted placements | `vendor.promotions` | **Planned** (corrected) | on/off | — | — | — | admin-only | — | — | — | — |

## 4. Never restricted

Registered and marked: `gym.qr_checkin`, `gym.settlement_history`, `trainer.settlement_history`, `vendor.orders`, `vendor.settlement_history`.

Not in the registry at all, and never watched for restriction: sign-in and account security; KYC and agreements; refunds; fulfilment of existing orders and bookings; export of a partner's own data; account deletion; the plan pages (`/partner/plans`, `/me/partner-plan`).

Found during the audit and added to the list:

- **Staff sign-in and PIN reset** (`/owner/staff/:id/pin`): a seat limit must never lock an existing staff member out.
- **Reading existing records** over a limit (products, staff, clients, gyms already there): only *creating more* is ever in question.
- **Member-facing pages** (gym page, trainer profile, shop): a partner's plan must not change what members who already paid can see or use.
- **Partner notifications and inbox.**

## 5. Operational default versus the proposal

| | Operational default (`free`, version 2) | Proposed Basic / Growth / Pro (`sim_*`, drafts) |
|---|---|---|
| Who is on it | every partner | nobody |
| Contents | every *Built* capability on, every limit unlimited, listed by name | the tables above |
| Status | approved, in force | draft, `purpose = simulation`; cannot be published, cannot be a default |
| Prices | none | none |
| Purpose | keep what partners have | measure what a proposal would mean |

Comparison of default version 1 ("everything") with version 2 (explicit): `GET /admin/partner-commercial/insights/default-plans` and the Insights → Default plans screen. For gym, trainer and vendor: **nothing lost, nothing gained**. A feature registered from now on is not inherited.

## 6. Portal and mobile parity

One server-side model: watchers sit on backend routes, so a feature is observed the same way from either channel. Gaps found (separate from P3; listed, not fixed):

| # | Gap |
|---|---|
| PG-1 | **Trainers have no web portal at all.** Every trainer capability is mobile-only. Any future upgrade or plan screen for trainers would force them onto the app unless a trainer web area is built. |
| PG-2 | **Home photo and logo** can be set by a partner in the app only; on the portal only FitFlex staff can set it. |
| PG-3 | **Gym staff creation**: the app has a staff page; the portal uses invitations. Both reach `POST /owner/staff` or the invitation route; the invitation route is not watched yet for seat counting. |
| PG-4 | **Vendor stock adjustments** are in the app and portal product screens; only the low-stock read is watched. |
| PG-5 | Flutter web was not run for P3: no mobile code changed. |

## 7. Open points for you

1. Confirm where I placed the five capabilities your list did not mention (gym web page, home photo and logo ×3, vendor customers).
2. Photographs: 15 and 30 are above the system's present cap of 10 per gym.
3. "Basic sales reporting" and "multi-branch reporting" have no separate implementation; say what Basic should keep.
4. Communication allowances need numbers.
5. Ten proposed capabilities are not built (marked Planned). They are left out of the drafts.
