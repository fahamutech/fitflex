# FitFlex Rewards — M6f real-device UAT plan (proposal, not started)

Prepared 22 Dec 2026 with the M6d closure and M6e report. **Nothing here has been run.** M6f needs the owner's go-ahead,
real phones, a scanner and the two owner actions listed in §2. It reuses the existing UAT pieces; nothing new is provisioned.

## 1. Purpose

Browser UAT (M6c–M6e) proved the flows on Flutter web and the portal. What a browser cannot prove is the counter itself:
a real camera reading a phone screen under gym lighting, a USB scanner, phones going to the background or losing signal
mid-confirmation, small screens with large text, and screen readers. M6f covers exactly those.

## 2. What it reuses (no new infrastructure)

| Piece | Where | State |
|---|---|---|
| UAT APK workflow (manual, refuses the live API and the production Firebase project) | [fitflex-mobile#357](https://github.com/fahamutech/fitflex-mobile/pull/357) | **Open, not to be merged without the owner** (CI/CD change) |
| Device UAT guide (private LAN for Android, restricted local HTTPS for iPhone) | `docs/uat/rewards-device-uat.md` in mobile#357 | Proposal |
| Isolated backend + synthetic seed | `scripts/uat/rewards-m6c-demo.mjs`, `rewards-m5b-demo.mjs`, `rewards-demo-common.mjs` (fitflex-functions#474) | Refuses live hosts and non-`fitflex_(ci\|uat)_` databases |
| Portal | M6e build with `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION=true`, run locally against the same isolated backend | Local only |

**Owner actions before M6f can start** (from mobile#357): create a separate Firebase UAT project and Android app, and add
the `GOOGLE_SERVICES_JSON_UAT` secret. iPhone needs the TestFlight-free route in the guide (local HTTPS) or a UAT build;
no App Store or Play upload is part of M6f.

## 3. Devices and kit

| Role | Minimum | Notes |
|---|---|---|
| Member phone A | Android 9–11, small screen (≈5.0–5.5″, 720p) | Large text 130% and 200% |
| Member phone B | iPhone (iOS 16+) | VoiceOver pass |
| Partner phone | Android mid-range | Camera scanning in the M6d app |
| Partner portal | Laptop + Chrome; tablet (iPad or Android) in landscape | Reception mode |
| Scanner | Any USB HID (keyboard-wedge) 2D scanner that reads QR from a screen | Configure suffix = Enter |
| Webcam | Laptop built-in camera | Portal camera scanning |

Lighting: one run at a bright counter and one under dim light. Screen brightness on the member phone at 50% and 100%.

## 4. Scenarios

Each scenario runs in **English and Swahili** unless marked. Every result records device, OS, app build, time (EAT) and
the reference shown on both sides.

### 4.1 Member phone × partner phone (M6c + M6d)
1. Physical QR: member opens the reward, partner scans with the phone camera, validates, confirms; both screens show the same reference; member screen flips to "used" without a refresh.
2. Manual fallback: partner types the 6-digit code.
3. Code regenerated while the partner is mid-check: the old code is refused, the new one works.
4. Member app sent to the background during the 120 s check, then resumed after confirm: shows "used".
5. Member phone loses connectivity (aeroplane mode) during confirm; reconnects: state is right with no double redemption.
6. Partner app killed during confirm (swipe away): reopen → pending/recovery shows, retry gives the same reference, inventory reduced once.
7. Partner taps "Reward unavailable": member sees the notice (D-R62/D-R67) with the protected date; a second report within 24 h counts once.
8. Membership QR shown by mistake: partner app refuses it and records no check-in.

### 4.2 Member phone × partner portal (M6c + M6e)
1. USB scanner reading the member's phone screen into the portal code box: one check, never auto-confirmed (Enter from the scanner does not confirm).
2. Webcam scanning in the portal (Chrome camera permission prompt, deny then allow).
3. Typed code with the keyboard only (Tab order, Enter, Space; focus moves to the result card).
4. Reception mode on a tablet in landscape: large code box; after "Next member" the cursor is back in the box.
5. Two receptionists (portal + partner phone) confirm the same reward: exactly one redemption.
6. Browser refreshed during confirm: the recovery prompt appears; "Check what happened" gives the same reference.
7. Owner removes `loyalty_redeem` from a staff member mid-check: confirm refused with the permission message.
8. Portal at gym B, reward from gym A: refused; switching gym clears an open check.
9. Redemption outage (`LOYALTY_REDEEM=false` on the isolated backend): plain message; history and cases still work.

### 4.3 Accessibility and display
1. TalkBack (Android) and VoiceOver (iPhone): reward card, code, countdown, success announcement ("Redemption successful…").
2. Portal with VoiceOver/NVDA: success is announced once; status messages are live regions.
3. Large text 200% on the smallest phone: no clipped Swahili labels on the reward card, code screen or notice.
4. Light and dark themes on both apps.
5. Timestamps read "22 Dec 2026, 00:28 EAT" / "22 Des 2026, 00:28 EAT" everywhere (D-R70), phone set to another time zone.

### 4.4 Counter timing (record, no pass mark)
Time from "member opens reward" to "reward handed over" for: camera, scanner, typed code. Five runs each; median and worst.

## 5. Pass rules

- No double redemption in any scenario (check `LoyaltyRedemption` count per reward on the isolated database).
- No credential (QR text or 6-digit code) in URLs, logs, analytics, local/session storage or screenshots after use.
- No membership, event or marketplace credential is ever accepted.
- Every user-facing string in Swahili; Swahili still needs native review (not a pass criterion for M6f).

## 6. Evidence

Photos or screen recordings per scenario (synthetic data only; the member QR blurred or already spent), the
backend audit rows for each reference, and a short results table per device. Stored with the M6f report, not in the apps.

## 7. Out of scope

Production flags, live data, store uploads, push notifications (M9), dashboards (M8), campaign management (M7).
