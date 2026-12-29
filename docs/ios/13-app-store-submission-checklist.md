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

## 4. App privacy answers (draft; must match the app's privacy manifest and the final policy)

Revised 2026-12-28 to match `ios/Runner/PrivacyInfo.xcprivacy` in the mobile repo (mobile #388), which was derived from what the app's code actually sends to the FitFlex backend. The earlier draft of this table said "No" to health and financial information; the code says otherwise. Enter the answers below in App Store Connect, and change the manifest in the same commit if any answer changes. No tracking; no tracking domains.

| App Store Connect data type | Collected | Linked to user | Tracking | Purpose | What it is in FitFlex |
|---|---|---|---|---|---|
| Name | Yes | Yes | No | App functionality | Display name; legal name in partner verification |
| Email address | Yes | Yes | No | App functionality | Sign-in and recovery |
| Phone number | Yes | Yes | No | App functionality | Sign-in; mobile-money payer number |
| Physical address | Yes | Yes | No | App functionality | Partner verification address |
| Health | Yes | Yes | No | App functionality | Height and weight in the member profile |
| Fitness | Yes | Yes | No | App functionality | Activities, workouts, goals, recorded runs |
| Payment info | Yes | Yes | No | App functionality | Bank and account number at bank checkout; mobile-money number and network |
| Precise location | Yes | Yes | No | App functionality | GPS of a recorded run; gym coordinates set by an owner |
| Coarse location | Yes | Yes | No | App functionality | Shop area chosen for "near you" |
| Contacts | Yes | Yes | No | App functionality | One friend's phone or email picked for an invitation. The address book is not uploaded. **Judgement call 1** |
| Emails or text messages | Yes | Yes | No | App functionality | Enquiry conversations with trainers and vendors |
| Photos or videos | Yes | Yes | No | App functionality | Profile, gym and product photos; verification documents |
| Other user content | Yes | Yes | No | App functionality | Reviews, comments, posts, run notes, reports |
| User ID | Yes | Yes | No | App functionality | Account id and username |
| Purchase history | Yes | Yes | No | App functionality | Passes, subscriptions, shop and event orders |
| Product interaction | Yes | Yes | No | Analytics, App functionality | First-party counts of promotion and shop views. **Judgement calls 2 and 3** |
| Other data | Yes | Yes | No | App functionality | Date of birth, gender, fitness goals and level; verification tax and identity details |
| Device ID, search history, browsing history, advertising data, diagnostics | No | — | — | — | No push token is sent from iPhone; no crash or analytics SDK is in the app |

Judgement calls for the owner, with counsel where it touches the policy:

1. **Contacts.** Declared because a picked contact's phone or email is sent to the server to find or invite a friend. Arguable either way; declaring is the safer answer. Whether the backend keeps that value after the lookup is not verified.
2. **Product interaction "linked".** The usage-count endpoint also accepts anonymous callers; signed-in requests were assumed to be linked.
3. **"Analytics" as a purpose.** Added for product interaction only, because the app does send first-party usage counts. Nothing is shared with a third party.

Not verified: what the plugins' own privacy manifests declare (plugin sources were not available), and whether the backend stores shop search text.

The optional "How did you hear about FitFlex?" answer, when that switch is on, falls under "Other data → linked → Analytics"; add the Analytics purpose to Other data before switching it on for iPhone.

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
