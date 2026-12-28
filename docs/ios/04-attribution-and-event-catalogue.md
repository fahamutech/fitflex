# IOS · 04 — Acquisition attribution and event catalogue (IOS-3)

## 1. Link parameters

`/join/` reads these from the address. Standard `utm_` names are accepted as aliases.

| Parameter | Alias | Meaning | Example |
|---|---|---|---|
| `source` | `utm_source` | Where the link was placed | `instagram`, `whatsapp`, `poster`, `qr` |
| `medium` | `utm_medium` | Kind of placement | `story`, `paid`, `print`, `desktop` |
| `campaign` | `utm_campaign` | Campaign name | `january2027`, `earlyaccess` |
| `content` | `utm_content` | Which creative | `reel3` |
| `partner` | — | A partner organisation's code | `gym001` |
| `ref` | — | A person's referral code | `trainer001` |

Values are lower-cased and must match `^[a-z0-9][a-z0-9._-]{0,63}$`. Anything else is dropped, on the page and again on the server; the visit is still counted. The examples are illustrations, not partner records. There is no code registry yet: a code means whatever the campaign owner says it means (D-IOS-09).

Examples: `/join/?source=instagram&campaign=january2027`, `/join/?source=whatsapp&campaign=earlyaccess`, `/join/?partner=gym001`, `/join/?ref=trainer001`.

## 2. What survives installation

| Journey | Do the web codes reach the app? | What we do |
|---|---|---|
| iPhone via TestFlight | **No.** TestFlight passes nothing to the app. Apple reports only totals for the public link (viewed, installed). | Self-reported source in the app |
| iPhone via App Store | **No** for an ordinary link. Apple offers campaign links (`ct`/`pt` tokens) that show in App Analytics as totals for users who share analytics; they never reach the app. | Self-reported source; App Analytics totals |
| Android via Google Play | **Possible.** `/join` appends a `referrer=` text with the same codes to the Play link. Google keeps it for the installed app to read through the Install Referrer library. The app does not read it yet. | Sent today; reading it is a later slice (IOS-3d) |
| Any phone, web version | Not applicable | — |

Rejected: device fingerprinting, matching by IP or user agent, clipboard tricks, advertising IDs, third-party attribution SDKs. None is used.

## 3. Privacy-preserving link between a campaign and a member

After a new member reaches the app, a one-time optional sheet asks "How did you hear about FitFlex?" with a list of channels and an optional invite code. It never blocks sign-up, can be skipped, and is asked once. The answer is stored against the account (`UserAcquisition`), is deleted with the account, and is labelled **self-reported**. `/join` can show the visitor their code ("Your invite code: GYM001") so they can type it in.

## 4. Event catalogue

Classes: **C** confirmed individual event (a real account did it); **A** anonymous count (a page load, not a person); **P** aggregate from a store console; **S** self-reported; **E** estimate.

| # | Event | Class | Captured by | Stored as | Status |
|---|---|---|---|---|---|
| 1 | Acquisition page viewed | A | `/join` → `page_view` | `AcquisitionEvent` | Built |
| 2 | Platform detected | A | `platform_detected` | same | Built |
| 3 | Platform chosen by hand | A | `platform_selected` | same | Built |
| 4 | Android store link tapped | A | `android_click` | same | Built |
| 5 | iPhone TestFlight link tapped | A | `ios_testflight_click` | same | Built |
| 6 | iPhone App Store link tapped | A | `ios_app_store_click` | same | Built |
| 7 | Partner entry tapped | A | `partner_click` | same | Built |
| 8 | Optional lead sent | A | `lead_submitted` (name reserved); today the SMS form goes to the existing website lead store | — | Not wired on `/join` |
| 9 | TestFlight link viewed / installs | P | App Store Connect, public link | read by hand | Owner reads console |
| 10 | Play installs | P | Play Console | read by hand | Owner reads console |
| 11 | First app launch | — | Not captured: the app has no analytics SDK and no anonymous launch ping | — | Not built (D-IOS-10) |
| 12 | Registration completed | C | `User` row created | existing | Reported |
| 13 | Source given | S | `POST /me/acquisition-source` | `UserAcquisition` | Built, dormant |
| 14 | Onboarding completed | C | No single server marker found | — | Not reported in v1 |
| 15 | First verified gym check-in | C | existing check-in records | existing | Reported for attributed members |
| 16 | First successful payment | C | existing payment records | existing | Reported for attributed members |
| 17 | First trainer booking | C | existing bookings | existing | Not in v1 |
| 18 | First marketplace purchase | C | existing orders | existing | Not in v1 |
| 19 | Repeat engagement | C | existing check-ins | existing | Not in v1 |

## 5. Rules for reading the numbers

- A tap on a store link is **not** an install. The dashboard never calls it one.
- Web counts are page loads. A reload or a second device counts again. There is no visitor identity.
- One of each event is counted per page load (the page sends each once; the server ignores repeats of the same visit and event).
- Web counts and member counts are compared by campaign or partner **code**, never by person. "Visits 400, registered 12" for a campaign means 12 members named that code, not that 12 of those 400 visitors signed up.
- Registrations with no source are **unattributed**. Expect most to be, until the prompt ships and people answer it.
- No estimates are shown in v1.

## 6. Consent and data protection

| Point | Position |
|---|---|
| What `/join` stores | event name, day and time, platform, language, page path, the six codes, a random id made for that page load. No IP address, no user agent, no cookie, no local storage. |
| Is that personal data? | Not by itself. A `ref` code that names one trainer relates to that trainer, not the visitor. |
| Notice | A plain paragraph on `/join` with links to the privacy policy and cookie notice |
| Self-reported source | Optional, tied to the account, deleted on account deletion (`ON DELETE CASCADE`) |
| Abuse controls | Origin allow-list (`ACQUISITION_ORIGINS`), 60 requests a minute per address held in memory only, strict value pattern, fixed event list |
| Legal review | The privacy policy text is still a draft pending Tanzanian counsel. It should gain one sentence on campaign counting and one on the optional source question (D-IOS-08). |

## 7. Limits to state whenever these numbers are quoted

1. iPhone installs cannot be tied to a campaign by any compliant means; only Apple's totals exist.
2. Android install attribution is prepared but not read by the app yet.
3. Self-reported answers can be wrong or missing.
4. Counting works only while the backend switch is on; earlier visits are not back-filled.
5. Revenue by campaign is not shown in v1. With production payments in sandbox mode, "paid" does not mean money received (D-IOS-07).
