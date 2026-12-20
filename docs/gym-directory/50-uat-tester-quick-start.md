# 50 · Gym directory testing: quick start for testers (one page)

You are testing the FitFlex gym directory on your own phone. Everything you see is **made up**: test gyms, test phone numbers, test accounts. Nothing you do reaches the real FitFlex app or any real gym.

## Before the session (10 minutes, once per phone)

1. **Join the same Wi-Fi as the test Mac.** The operator tells you which network.
2. **Install the test certificate.** It lets your phone open the test site safely.
   - In **Safari** (iPhone) or **Chrome** (Android), open the address the operator gives you, ending in **`:4312`**.
   - **Check the fingerprint.** Read the first and last four pairs of characters on the page to the operator. Continue only if they say it matches.
   - **iPhone:** download it, install it in Settings → General → VPN & Device Management, then turn it on in Settings → General → About → Certificate Trust Settings.
   - **Android:** download it, then install it under Settings → Security → Encryption & credentials → Install a certificate → CA certificate.
   - Full steps with pictures of the menus: doc 47.
3. **Open the test site:** **https://10.132.216.184:4311/** (the operator tells you if it changes). You should see **no warning**, and a coloured **UAT strip** at the bottom of the page. If you see a warning, **stop and tell the operator**: never tap "continue anyway".
4. **Allow location** for the test site when it asks (needed for the "Use my location" tests).

## Signing in

- The operator sends you a **personal sign-in link** by direct message when the session starts.
- **Open it within 15 minutes** on the phone you test with. It works **once**.
- **Do not forward it** or post it in a group. Treat it like a password.
- Your session lasts up to **8 hours**. If you see "already used, expired or replaced", ask the operator for a new link.

## While testing

1. Open the workbook **48-uat-workbook-rounds.xlsx**, sheet **Test cases**. Start with **Round 1**, in the order shown.
2. For each case, follow the **Steps** and compare with the **Expected result**.
3. In **your** platform's column (Android or iPhone), choose:
   - **Pass**: it did exactly what the expected result says;
   - **Fail**: anything different, even small;
   - **Blocked**: you could not do the test (no network, a step impossible);
   - leave a cell that says **N/A** as it is.
4. For a **Fail**, add a line in the **Defect register**: what you did, what you expected, what happened, a screenshot.
   - Name each screenshot `UAT-GD-xx_Android_D1_20261217` (case, platform, device, date).
   - Never photograph real people, real gyms or real phone numbers.
5. Cases marked **Critical** (red) matter most. If one fails, tell the operator straight away.
6. Also run the five **Session checks** (sheet "Session checks") in Round 1.
7. Do not mark anything Pass that you have not done yourself on your phone.

## Finishing

- Tap **Sign out** when you finish. The operator then ends any remaining sessions.
- At the very end of testing (not each day), **remove the test certificate** (doc 47, section 4).

## If something goes wrong

| You see | Do |
|---|---|
| A certificate or "not private" warning | Stop. Tell the operator. Do not continue. |
| The page will not load | Check the Wi-Fi. Tell the operator. |
| "Link already used, expired or replaced" | Ask the operator for a new link. |
| Location never asked | Phone settings → Location on; allow it for the browser. |
| Anything that looks like a real gym or real person's data | Stop and tell the operator straight away. |
