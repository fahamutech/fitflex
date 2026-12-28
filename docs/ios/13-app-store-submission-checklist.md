# IOS · 13 — App Store submission readiness checklist (IOS-8)

Status: **drafts for owner review. Nothing has been entered in App Store Connect. The submission gate (G7) is closed.** Texts make no claim about customer numbers, partner counts or prices.

## 1. Listing

| Field | Limit | Draft | Status |
|---|---|---|---|
| App name | 30 | FitFlex Africa | D-IOS-13 |
| Subtitle | 30 | Gyms, trainers and gear | Draft |
| Promotional text | 170 | Find partner gyms near you, check in with your phone, book personal trainers and order fitness gear to collect at your gym. In English and Kiswahili. | Draft |
| Keywords | 100 bytes | gym,fitness,workout,trainer,pass,tanzania,dar es salaam,mazoezi,kiswahili,check in,run | Draft |
| Category | — | Health & Fitness (secondary: Lifestyle) | Draft |
| Support URL | — | https://www.fitflex.africa/contact/ | Page exists |
| Marketing URL | — | https://www.fitflex.africa/ | Exists |
| Privacy Policy URL | — | https://www.fitflex.africa/legal/privacy/ | **Draft text, pending counsel** |
| Copyright | — | © 2027 FitFlex Africa Technology Limited | Draft |
| Price | — | Free | — |
| Availability | — | Tanzania | D-IOS-14 |
| Primary language | — | English (U.K.); add Swahili localisation if offered | Check in console |

**Description (EN, draft)**

> FitFlex Africa brings gyms, personal trainers and fitness shops in Tanzania into one app.
>
> • Find partner gyms near you, with photos, opening hours and directions.
> • Buy a pass and check in at the gym desk with a QR code on your phone.
> • Book one-to-one sessions with personal trainers at the times they offer.
> • Order fitness gear from local vendors and collect it at your gym.
> • Log workouts, record runs and follow your goals.
> • Join challenges and share activity with friends, if you choose to.
> • Use the app in English or Kiswahili.
>
> Passes, training sessions and products are paid for with mobile money or bank through our payment provider.
>
> FitFlex works with partner gyms in Tanzania. Gyms, trainers and vendors can apply to join at fitflex.africa.

Rules for the final text: no "beta", "TestFlight", "Android" or "Google Play"; no prices; only features that are on in the submitted build; payment sentence must match D-IOS-07.

**What's New (first version):** "First release on the App Store."

A Kiswahili description is to be written by the native reviewer from the approved English.

## 2. Screenshots and icon

| Item | Requirement (read 2026-12-28; confirm in the console) | Status |
|---|---|---|
| iPhone screenshots | 1–10, PNG or JPEG, no transparency; one required iPhone size set (1179×2556 or 1206×2622 reported as accepted) | Not made. Must be captured from the review build with demo data, no test gyms, no prices. |
| iPad screenshots | Needed only if iPad is supported | Avoided by D-IOS-04 |
| App icon 1024 | No alpha | Present, RGB without alpha (code reading) |

Suggested set: gym list, gym profile, pass with QR, trainer booking, shop, activity.

## 3. Review information

Contact, demo sign-in and notes: [12](12-apple-reviewer-package.md).

## 4. App privacy answers (draft; must match [06](06-app-store-compliance-matrix.md) §3 and the final policy)

| Data type | Collected | Linked to user | Tracking | Purpose |
|---|---|---|---|---|
| Name, email, phone | Yes | Yes | No | App functionality |
| Precise location | Yes | Yes | No | App functionality |
| Photos | Yes | Yes | No | App functionality |
| Contacts | No (system picker; one entry searched, not kept) | — | — | Confirm with counsel |
| Fitness | Yes | Yes | No | App functionality |
| Purchase history | Yes | Yes | No | App functionality |
| User content (posts, reviews), customer support | Yes | Yes | No | App functionality |
| User ID | Yes | Yes | No | App functionality |
| Product interaction (promotion views, random session id) | Yes | No | No | Analytics |
| Health, financial info, browsing history, advertising data, diagnostics | No | — | — | — |

The optional "How did you hear about FitFlex?" answer, when that switch is on, is "Other data → linked → Analytics".

## 5. Age rating (new questionnaire; answer truthfully in the console)

| Topic | Answer | Effect |
|---|---|---|
| Health or wellness topics (exercise guidance) | Yes | Reported as 9+ |
| User-generated content, messaging between users | Yes | Declare; controls exist (report, block) |
| Medical or treatment information | No | — |
| Gambling, violence, mature themes, unrestricted web | No | — |
| Advertising | No | — |

Expected rating to confirm in the console; the app is not aimed at children.

## 6. Export compliance

Uses only standard encryption from the operating system (HTTPS). `ITSAppUsesNonExemptEncryption` is `false`. Confirm no plugin bundles its own cryptography before answering.

## 7. Pre-submission checklist

| # | Item | State |
|---|---|---|
| 1 | Scope fixed (D-IOS-03) and switches in the iOS workflow match it | Open |
| 2 | P0 findings C-01, C-02, C-03, C-04 closed with evidence | Open |
| 3 | P1 findings closed or accepted in writing | Open |
| 4 | Device UAT round passed ([11](11-physical-device-uat-workbook.md)) | Not run |
| 5 | Reviewer accounts tested on a clean phone on the day | Open |
| 6 | Listing, screenshots, privacy answers, age rating entered | Open |
| 7 | Agreements, tax and banking in order | Not verified |
| 8 | Release set to **manual** after approval | To set |
| 9 | Social posts and rules consistent with the listing | Open |
| 10 | Rollback and incident plan read ([15](15-operational-runbook.md) §5) | Written |

## 8. Owner approval pack (to assemble at G7)

Recommended build · scope ([07](07-release-scope.md)) · matrix ([06](06-app-store-compliance-matrix.md)) · open risks ([10](10-risk-and-dependency-register.md)) · UAT results ([11](11-physical-device-uat-workbook.md)) · listing (this file) · reviewer package ([12](12-apple-reviewer-package.md)) · rollback plan ([15](15-operational-runbook.md)) · proposed date.

**Recommended submission date: none yet.** It can be set once D-IOS-03, -04, -05, -07 are answered and counsel has returned the policy.
