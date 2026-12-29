# IOS · 15 — Operational support runbook

For whoever looks after iPhone distribution and the `/join` link. Assumes the work in [08](08-implementation-tracker.md) is merged and deployed; until then only §2 "website file" paths exist.

## 1. Where things are

| Thing | Place |
|---|---|
| Public link page | `https://www.fitflex.africa/join/` (repo `nassabuba/fitflex-website`, Cloudflare Pages) |
| Where iPhone/Android links are set | Portal → Admin → Growth & Acquisition → Distribution; fallback `site.config.json` in the website repo |
| Numbers | Portal → Admin → Growth & Acquisition |
| TestFlight groups, builds, public link | App Store Connect → Apps → FitFlex → TestFlight |
| Backend switch | env `ACQUISITION_GATEWAY`; notes in `fitflex-functions/ACQUISITION_GATEWAY.md` |
| Expiry alerts | Ops alerts email (`OPS_ALERT_EMAILS`), job `testflight-expiry-check` |

## 2. Routine tasks

| Task | Steps |
|---|---|
| New TestFlight build for customers | Check it on a phone → add it to the external group by hand → update build label and expiry date in Distribution → note the reason |
| Make a campaign link | `https://www.fitflex.africa/join/?source=<where>&campaign=<name>`; add `&partner=<code>` or `&ref=<code>` for a partner. Lower-case letters, digits, dot, dash, underscore. Open it once on a phone before sending. |
| Make a poster QR | Any QR tool, encoding a campaign link as above. Never encode a TestFlight or store link directly: it cannot be changed later. |
| Weekly check | Open `/join/` on an iPhone and an Android phone; set "last verified" in Distribution |
| Read installs | App Store Connect → TestFlight → group → public link (viewed / installed); Play Console. The portal shows taps, not installs. |

## 3. Incidents

| Symptom | Likely cause | Action |
|---|---|---|
| iPhone users say the link shows "not accepting testers" | Tester limit reached, link disabled, or build expired | App Store Connect: check the group. Raise the limit or add a valid build. If it will take more than an hour, set a maintenance message in Distribution. |
| Alert email: TestFlight build expires in N days | 90-day limit | [02](02-testflight-owner-action-guide.md) §8 |
| Testers say the app will not open ("beta has expired") | Build expired | Add a current build to the group; testers update in TestFlight. Set iPhone unavailable on `/join` until done. |
| `/join` shows "not open yet" on iPhone although TestFlight is live | Backend switch off or unreachable and the website file still says `none`; or the saved link failed validation | Check Distribution; check `site.config.json`; the link must be exactly `https://testflight.apple.com/join/<code>` |
| `/join` iPhone button opens the wrong build or old link | Stale value in `site.config.json` while backend is off | Update the file and merge, or switch the backend on |
| Portal says "someone else changed this" | Two admins editing | Reload, re-apply |
| Numbers on Growth are zero | Backend switch off; or page origin not in `ACQUISITION_ORIGINS`; or dates | Check switch and env; counting never back-fills |
| A sudden spike on one campaign code | Reloads, a shared link going viral, or junk traffic | Compare with console installs and registrations before quoting it |
| Apple rejects a beta or App Store build | See the message in App Store Connect → Resolution Center | Do not resubmit unchanged. Record the guideline, fix, reply. Customers keep the last approved build. |

## 4. Customer support answers

| Question | Answer |
|---|---|
| "Is this the real app? Why TestFlight?" | Yes. FitFlex for iPhone is in Apple's early access programme. TestFlight is Apple's own app for that. It is free. |
| "It asks for my Apple ID" | That is Apple, to install TestFlight. FitFlex staff never ask for an Apple ID, password or code. |
| "I am under 13 / TestFlight is not available to me" | Use FitFlex in the browser for now. |
| "The app says the beta expired" | Open TestFlight and update FitFlex. Your account is unchanged. |
| "Will I lose my pass when the App Store version comes?" | No. It is on your account. Sign in with the same details. |

## 5. Rollback and incident response

| Change | Roll back by |
|---|---|
| Distribution setting | Edit it back in the portal (history shows the previous values) |
| `/join` page | Cloudflare → Workers & Pages → project → Deployments → roll back to the previous production deployment |
| Backend module | Unset `ACQUISITION_GATEWAY`. Public config answers `enabled:false`, the page uses its build-time links, counting stops. The tables stay; the migration has a `down`. |
| Portal section | Build variable `NEXT_PUBLIC_ACQUISITION_GATEWAY=false` and redeploy |
| Mobile prompt | It is compile-time and off; nothing to roll back until a build turns it on |
| Public TestFlight link | Disable the link on the group; set iPhone unavailable on `/join` |
| App Store release | Remove from sale in App Store Connect; set `/join` back to TestFlight or unavailable |

Security or privacy incident involving this work: follow the existing incident route; relevant facts are that `/join` stores no IP address or cookie, and `UserAcquisition` holds a member's optional answer and codes only.
