# IOS · 14 — TestFlight to App Store migration plan (IOS-9)

Prepared in advance. **Not active.** It starts only after Apple approves the app and the owner authorises release (G8) and the messages (G9).

## 1. What is the same before and after

| Item | Why it carries over |
|---|---|
| Customer and partner accounts, passes, payments, visits, bookings, orders | Held on the FitFlex backend against the account, not on the phone. Same backend for both builds. |
| Referral and acquisition records | `UserAcquisition` is tied to the account; `AcquisitionEvent` is by day and code |
| App identity | Same bundle ID `com.fitflexafrica.app`, same team, same App Store Connect record. The TestFlight build and the App Store build are the same app to iOS. |
| Marketing links and QR codes | They point at `/join/`; only the channel setting changes |

## 2. What must be verified, not assumed

| ID | Check | How | Result |
|---|---|---|---|
| MIG-01 | The App Store build points at the same backend as the TestFlight build | Compare `API_BASE` in the workflow run for each build | Not run |
| MIG-02 | Bundle ID and signing team unchanged | App Store Connect, build details | Not run |
| MIG-03 | Installing from the App Store over a TestFlight install: does the phone keep the session? | Physical iPhone with the last TestFlight build, signed in with a pass; install the App Store version; open | Not run |
| MIG-04 | After MIG-03 the pass, visits, bookings and language are intact after signing in | Same device | Not run |
| MIG-05 | A fresh App Store install can sign in to an account made in TestFlight | Second device | Not run |
| MIG-06 | Run recordings or drafts kept only on the phone (if any) | List local-only data from code; test | Not run |

Apple does not document that on-device data survives the move. Plan for the worst case: the member signs in again. Everything that matters is on the server; the message says so.

## 3. Steps

| # | Step | Who | Gate |
|---|---|---|---|
| 1 | Apple approves; release is set to manual | — | — |
| 2 | Run MIG-01 to MIG-06 with a promo-code or phased install of the approved build | Eng + owner's phone | — |
| 3 | Release on the App Store for the chosen storefronts | Owner | G8 |
| 4 | Open the listing on a phone, copy its link | Owner | — |
| 5 | Portal → Growth & Acquisition → Distribution: paste the App Store link, set iPhone channel to App Store, reason "App Store launch". (Or `site.config.json` `distribution.ios.channel: "app_store"` and `distribution.ios.appStore`.) | Admin | G8 |
| 6 | Open `/join/` on an iPhone and an Android phone; record the verification date | Owner | — |
| 7 | Send the tester messages (§5) | Owner | G9 |
| 8 | Keep the TestFlight group, but disable its public link or lower its limit, so new people land on the App Store | Owner | — |
| 9 | Correct social rules, DM replies, the Flexi knowledge line, `/app/` page | Marketing | — |

Step 5 is reversible in seconds by setting the channel back.

## 4. After launch

- **Continued beta testing:** keep "FitFlex Africa – Early Access 2027" (or a smaller group) for new versions before release. Testers who keep the beta will get beta builds, which replace the App Store version on their phone.
- **Testers who stay on an old beta:** it stops working 90 days after its upload. The message asks them to move.
- **Monitoring for the first two weeks:** App Store Connect (downloads, crashes, ratings), Portal → Growth (visits, App Store taps, registrations), support inbox. Daily for week one.
- **If the App Store version must be pulled:** set the iPhone channel back to TestFlight or to unavailable; `/join` follows at once.

## 5. Messages to existing testers (drafts; send only at G9)

Channel: TestFlight's own "notify testers" note on the last beta build, plus WhatsApp or in-app message through the Communications module with its consent rules. The Kiswahili text is a draft and needs native review.

**English**
> FitFlex Africa is now on the App Store. Thank you for testing it with us.
> To move to the App Store version, open the App Store, search for FitFlex Africa and install it, or use fitflex.africa/join. Sign in with the same phone number or email and PIN. Your pass, visits and bookings are on your account and stay as they are.
> The test version will stop opening when its test period ends, so please switch soon. Need help? [support contact].

**Kiswahili (rasimu, inahitaji mapitio ya mzawa)**
> FitFlex Africa sasa ipo App Store. Asante kwa kuijaribu pamoja nasi.
> Ili kuhamia toleo la App Store, fungua App Store, tafuta FitFlex Africa na uisakinishe, au tumia fitflex.africa/join. Ingia kwa namba ya simu au barua pepe ileile na PIN yako. Pasi, ziara na miadi yako vipo kwenye akaunti yako na vinabaki vilevile.
> Toleo la majaribio litaacha kufunguka muda wake wa majaribio ukiisha, kwa hiyo tafadhali hamia mapema. Unahitaji msaada? [mawasiliano ya msaada].

**Short version for TestFlight "What to Test" on the last beta build**
> FitFlex is now on the App Store. Please install it from there and sign in with the same details. / FitFlex sasa ipo App Store. Tafadhali isakinishe huko na uingie kwa taarifa zilezile.
