# P1 founder UAT on real phones: access, checklist, defect register

30 December 2026. Relationship core only. Everything here is **made up** and runs on the owner's Mac. Nothing reaches the live FitFlex service, a real gym or a real person.

**State:** ready for a session. All 12 journeys were rehearsed on this stack, then it was reset. **No real phone has been used yet**: that is this UAT.

## 1. Before the first session, once per phone (about 10 minutes)

Phone and Mac must be on the **same Wi-Fi**. The Mac must be awake.

1. Install this test's certificate. It is a **different one** from earlier FitFlex tests. Follow [doc 47](../gym-directory/47-uat-device-connection.md) §2 (iPhone) or §3 (Android), with these two values instead of the ones printed there:
   - address: `http://10.77.184.184:4372/`
   - fingerprint: `29:E5:93:40:D3:19:9F:27:C5:79:94:5E:7F:28:D9:54:6E:32:C3:8E:AB:09:65:BF:72:50:3F:25:A8:FB:91:C2`
2. On the iPhone, also turn it on in Settings → General → About → Certificate Trust Settings.
3. Open **https://10.77.184.184:4371/** in Safari or Chrome. Expect no warning, and a strip at the bottom that says "UAT environment".

**If a warning appears, stop.** Do not tap through it. Note it in §6.

The numbers change if the Mac joins another Wi-Fi. `start` (below) prints the new address and makes a matching certificate; phones need nothing new.

## 2. Operator commands (on the Mac)

Go to the test checkout first; every command below runs there.

```bash
cd /Users/chollo/FitFlex/.wt-fn-uat-prel-1230
```

| To | Run |
|---|---|
| Start, and check everything | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs start` |
| Check again | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs health` |
| Make sign-in links, **when the session starts** | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs links --session-starting --only=pr_officer_a` |
| End all sessions | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs revoke` |
| Pause a gym (journey 7) | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs relations --suspend="UAT Mwamba Gym"` |
| Switch the feature off (journey 12) | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs relations-switch --to=off` |
| Switch it on again | `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs relations-switch --to=on` |

## 3. Sign-in

**Staff** use a personal link. It works **once**, within **15 minutes**. Treat it like a password: send it only to the tester, open it on the phone that will be used. For another account, sign out and open that account's link.

| Account (`--only=`) | Who | Can |
|---|---|---|
| `pr_officer_a` | Relationship Officer A | Own relationships |
| `pr_officer_b` | Relationship Officer B | Own relationships |
| `pr_manager` | Relationship Manager | All relationships, assign, reopen, erase |
| `supervisor` | Directory staff | Permission, publishing, claims |
| `gyms` | Gym activation staff | Terms and opening a gym |
| `pr_kyc` | KYC staff | Owner verification |

**Gym owners** sign in at `/login` → "PIN", with the email and four-digit PIN in the private file `~/.fitflex-uat-prel/owner-sign-in.txt` on the Mac. Baraka owns UAT Bahari Gym; Chausiku owns the Simba branches.

## 4. The made-up records

| Business | Officer | Use in |
|---|---|---|
| Kilima Fitness (no gym linked), and the directory draft UAT Kilima Fitness | A | 3 |
| UAT Bahari Gym (draft, linked; the owner's papers are ready to send) | A | 4 |
| UAT Pwani Fit (registered by its owner, not verified) | Nobody: in the inbox | 5 |
| Simba Gym: Masaki (activated), Mbezi (claimed), Kigamboni (draft) | A | 6 |
| UAT Mwamba Gym (open, one visit, one payment) | A | 7 |
| UAT Jiwe Gym (already suspended) | A | 7 |
| UAT Nyota Fitness, Upepo Gym | B | 8, 9 |
| Mto Gym (a contact with a spelling mistake) | A | 10 |
| Ziwa Gym (its contact asked us to stop; one overdue follow-up) | A | 10, 11 |
| Jangwa Gym | Manager | 9 |

Phone numbers are from the UK range set aside for fiction, so a tap on "call" reaches nobody. **Do not type real names, numbers or gyms.**

## 5. Checklist

Mark each platform **Pass**, **Fail** or **Blocked**. For a Fail, add a row in §6. The rehearsal in an emulated iPhone does not replace the phone.

| # | As | Do | Expect | iPhone | Android |
|---|---|---|---|---|---|
| 1 | Officer A | Add a business: any made-up name, source "Field visit" | It opens, with you as officer. "No gym is linked" | | |
| 2a | Officer A | In it, add a person; choose where the details came from | "Details from: …" shows. Without a source it is not saved | | |
| 2b | Officer A | Record a call ("Interested") and then a meeting with a note | Both are in the history with date and answer | | |
| 2c | Officer A | Plan a follow-up in two days | It is in Follow-ups under "Coming up" | | |
| 3 | Officer A | Kilima Fitness → link a gym → search "Kilima" → UAT Kilima Fitness | Linked. Directory draft "Yes"; permission and published "Not yet" | | |
| 4a | Directory staff | UAT Bahari Gym: record that the owner agreed, then publish | Officer A sees both as "Yes" with today's date | | |
| 4b | Owner Baraka | Claim UAT Bahari Gym | Officer A sees "Ownership claimed: Yes" | | |
| 4c | Directory staff | Gym claims → approve, ticking "visited" | Officer A sees "Ownership verified: Yes" | | |
| 4d | Activation staff | Gym activation → set the terms (any numbers) → start | "Being set up" | | |
| 4e | Owner Baraka | Verification → send | "Submitted for review" | | |
| 4f | KYC staff | Partner verification → Baraka → accept the 4 papers, verify the account, record a site visit, approve | Approved. Officer A: "Partner activated" is **still "Not yet"** | | |
| 4g | Activation staff | Open this gym | Officer A sees "Partner activated: Yes" | | |
| 5 | Officer A | Inbox → UAT Pwani Fit → Review → add as new | Open for business, owner **not verified**, **not activated**. "Members can buy or visit" is "Yes" because today's platform rule allows it; P1 changes no rule | | |
| 6 | Officer A | Open Simba Gym | Three places, each with its own milestones. "1 of 3 places activated". "Converted" cannot be chosen | | |
| 7a | Officer A | Open UAT Jiwe Gym | Activated "Before, not now", old date kept. First visit and first transaction stay "Yes" | | |
| 7b | Officer A | Tap "What the records show" | Payment, FitFlex's earnings, settlement and recognized revenue are separate. Earnings and revenue say "Not recorded". No amount | | |
| 7c | Operator, then A | Look at UAT Mwamba Gym; pause it (§2); reload | It changes from "Yes" to "Before, not now" | | |
| 8 | Officer A | Mto Gym → link a gym → search "UAT Nyota" | Not offered: Officer B's relationship has it | | |
| 9a | Officer A | Look for UAT Nyota Fitness in the list | Not there. B's link, opened by A, says "not found, or a colleague looks after it", with no name or number | | |
| 9b | Manager | Open UAT Nyota Fitness | Everything shows, with "Assign" | | |
| 9c | Activation staff | Look for Partner relationships in the menu | Not there | | |
| 10a | Officer A | Mto Gym → correct the misspelt name | The new name shows; the source stays. An officer has no "Erase" | | |
| 10b | Officer A | Ziwa Gym → plan a call | Refused: "Everyone here asked us to stop". The number cannot be tapped | | |
| 10c | Officer A | Any business → add a person with Ziwa's number and "may contact: yes" | Refused: this person asked us to stop | | |
| 10d | Manager | Mto Gym → erase the contact and give a reason | "Erased contact". Officer A no longer sees the name or number | | |
| 11 | Officer A | From Follow-ups, on the phone, one-handed: open one, record a visit, plan the next, mark one done | Everything fits and can be tapped. Only the board scrolls sideways | | |
| 12 | Operator, then Manager | Switch off (§2), reload | The page is not found, the menu item is gone, the gym directory still works. Switch on again: the records are all there | | |

## 6. Defect register

Severity: **Critical** stops a journey or shows data to the wrong person. **Major** gives a wrong result. **Minor** is a nuisance. **Text** is wording.

| No. | Journey | Phone, version, browser | What you did | Expected | What happened | Severity | Screenshot | Status |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

Found while preparing, before any phone:

| No. | What | Severity | Status |
|---|---|---|---|
| P-1 | The local HTTPS test server dropped `?view=…` from an address typed without its last slash, so the wrong tab opened. Test tool only | Minor | Fixed, with a test |
| P-2 | The first version of the "do not contact" mark could be avoided by adding the same person again to another business | Major | Fixed, with a test |
| P-3 | The browser log shows a React text-mismatch warning (#418) on every page of the UAT build, sign-in included. An older UAT build shows it too. Nothing visible was found | Minor | Open. Not caused by P1; cause not confirmed |
| P-4 | Tabs and filter buttons are 36 px tall, under the 44 px Apple recommends. They are the portal's shared controls | Minor | Open. Judge it in journey 11 |

## 7. Reset and clean up

**Start again with fresh records** (removes only this test's database):

```bash
FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs reset --yes
```

```bash
FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs start
```

```bash
FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs relations
```

**After each session:** `revoke`, then `FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs stop`.

**When UAT is over:**
1. Remove the certificate from each phone ([doc 47](../gym-directory/47-uat-device-connection.md) §4).
2. Remove the database, its account and the private files:

```bash
FITFLEX_UAT_INSTANCE=prel node scripts/uat/uat.mjs teardown --yes
```

## 8. Why it cannot touch the live service

- Its own database, `fitflex_uat_prel`, and a database account that can open nothing else. The backend checks this when it starts and refuses otherwise.
- No payment, SMS, email, WhatsApp, push or AI settings are given to it.
- Only the same Wi-Fi can reach it. There is no tunnel or public address.
- In the rehearsal the pages asked for no address outside this Mac.
- Some made-up facts were written straight into this database because no screen makes them: the owner accounts, listing photos and map pins, visits, one payment for each trading gym, and one overdue date.
