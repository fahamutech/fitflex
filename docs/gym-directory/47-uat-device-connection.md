# 47 · Connecting test phones: certificate install, trust and removal (option B2)

Date: 16 December 2026. Operator side: [doc 46](46-uat-operator-procedure.md).

**Not yet tried on a real phone.** These steps follow the current iOS, Android and macOS menus, but no phone has run them yet. Record the model, OS and browser in the workbook's Devices sheet.

## Why a certificate

Phone browsers allow location and other device features only on secure (HTTPS) pages, and secure pages need a certificate the phone trusts. The operator's Mac has its own **test certificate authority**:
- **It is limited.** Its name constraints let it vouch only for private network addresses, `localhost` and `*.local` names. It cannot vouch for any public website, so trusting it does not let it impersonate a real site.
- **Its private key never leaves the Mac.** Phones get only the public certificate.
- **Remove it when UAT ends** (§4).

Installing a certificate you choose is a normal phone feature. It does not switch off any protection, and nothing else on the phone changes.

**Never tap through a certificate warning** ("Show details → visit this website", "Proceed anyway"). If a warning appears after the certificate is installed, stop and tell the operator.

## 1. Before you start

1. **Same Wi-Fi.** Phone and Mac must be on the same Wi-Fi. The operator runs `node scripts/uat/uat.mjs start`, which prints:
   - the phone address, for example `https://10.132.216.184:4311/`;
   - the certificate download address, for example `http://10.132.216.184:4312/`;
   - the certificate's **SHA-256 fingerprint**.
2. **Check the fingerprint.** Compare what the download page shows with what the operator reads from the Mac. Install only if they match.

Current fingerprint (owner's Mac, CA created 16 Dec 2026, valid until 14 Jun 2027):
`D2:A5:8B:C2:37:F0:1A:95:3F:17:5D:79:13:97:CA:FC:DB:6E:B1:8B:4B:98:BB:F6:98:85:5B:A1:A1:63:AF:A2`

**How to compare the fingerprint.** The download page shows it in groups of two characters. Read the first 4 and the last 4 groups aloud to the operator (`D2:A5:8B:C2 … A1:63:AF:A2`); the operator checks them against `node scripts/uat/uat.mjs ca` on the Mac. After installing you can check it again on the phone:
- **iPhone:** Settings → General → VPN & Device Management → FitFlex UAT test CA → More Details → **SHA-256** fingerprint.
- **Android:** Settings → … → Trusted credentials → User → FitFlex UAT test CA: the details show the **SHA-256** (some makers show only SHA-1: for the current CA that is `F5:27:D8:3E:AD:7D:9B:5E:48:D7:42:C6:DA:A6:4E:09:44:1A:52:87`; the operator can confirm it with `openssl x509 -in ~/.fitflex-uat/ca/ca.crt -noout -fingerprint -sha1`).

If anything differs, remove the certificate and stop.

**If the phone refuses the certificate.** The test CA is restricted ("name-constrained") so it can only vouch for addresses on this local network. If a phone will not trust it, or Safari still warns after the trust switch is on, **stop that activity**: do not tap through, do not try another certificate. Record UAT-GD-57 as Blocked on that phone with the model and OS version, and tell the operator. The owner then chooses among the safe alternatives in [doc 46 (First-time setup)](46-uat-operator-procedure.md#first-time-setup-already-done-on-the-owners-mac-16-dec-2026).

## 2. iPhone (Safari)

### Install and trust

1. **Download it.** In **Safari**, open the certificate address (`http://<Mac IP>:4312/`) and check the fingerprint on the page. Tap **download for iPhone**, then **Allow**. You see "Profile Downloaded".
2. **Install it.** Go to **Settings → General → VPN & Device Management**, tap the **FitFlex UAT test CA** profile, then **Install**. Enter the passcode and tap **Install** again.
3. **Trust it.** Go to **Settings → General → About → Certificate Trust Settings** and turn on **FitFlex UAT test CA**, then tap **Continue**. iOS will not use the certificate for websites until this switch is on.
4. **Open the portal.** In Safari, open `https://<Mac IP>:4311/`. There should be no warning, and the UAT strip at the bottom names the test backend `https://<Mac IP>:4310`.
5. **Location.** Check **Settings → Privacy & Security → Location Services** is on, and that **Safari Websites** is set to **Ask Next Time** or **While Using**. When Quick Add asks for your location, tap **Allow**.

You may use `https://<Mac name>.local:4311/` (printed by `start`) instead of the address. It keeps working when the Mac's IP changes, if the Wi-Fi allows Bonjour.

### Remove (when UAT ends)

1. Go to **Settings → General → VPN & Device Management → FitFlex UAT test CA → Remove Profile**.
2. Check that **Settings → General → About → Certificate Trust Settings** no longer lists it.

## 3. Android (Chrome)

Menu names vary by maker; Samsung's are given where they differ. A screen lock (PIN, pattern or password) is required to install certificates.

### Install

1. **Download it.** In **Chrome**, open `http://<Mac IP>:4312/` and check the fingerprint. Tap **download for Android**; the file `fitflex-uat-ca.cer` is saved.
2. **Install it.**
   - Go to **Settings → Security & privacy → More security settings → Encryption & credentials → Install a certificate → CA certificate**.
   - Samsung: **Settings → Security and privacy → More security settings → Install from device storage → CA certificate**.
   - Read the warning, tap **Install anyway**, and choose `fitflex-uat-ca.cer` from Downloads.
3. **Open the portal.** Close Chrome completely, reopen it and open `https://<Mac IP>:4311/`. There should be no warning, and the UAT strip names the test backend.
4. **Location.** When Quick Add asks, choose **While using the site**. Location must be on in quick settings.

Android may show "Network may be monitored" while the certificate is installed. That is expected and goes away when it is removed.

### Remove (when UAT ends)

1. Go to **Settings → Security & privacy → More security settings → Encryption & credentials → Trusted credentials → User**.
   - Samsung: **… → View security certificates → User**.
2. Tap **FitFlex UAT test CA**, then **Remove**.
3. Do not use "Clear credentials" if other user certificates are on the phone: it removes them all.

## 4. Remove the certificate after UAT

| Device | How |
|---|---|
| iPhone | §2 "Remove" |
| Android | §3 "Remove" |
| Mac (desktop Chrome) | §5 "Remove" |
| Operator's Mac files | `node scripts/uat/uat.mjs stop`, then optionally delete `~/.fitflex-uat` (this destroys the CA key, so no new certificate can be made from it) |

Record the removal date per device on the Devices sheet.

## 5. Desktop Chrome on the Mac

### Install

1. Double-click `~/.fitflex-uat/ca/ca.crt`. **Keychain Access** opens; add it to the **login** keychain.
2. In Keychain Access, find **FitFlex UAT test CA**. Choose **Get Info → Trust**, set **When using this certificate** to **Always Trust**, close the window and enter your Mac password.
3. Open `https://localhost:4311/` or `https://<Mac IP>:4311/` in Chrome.

### Remove

In Keychain Access, open **login → Certificates**, select **FitFlex UAT test CA** and choose **Delete**.

## 6. Signing in

The operator sends each tester a one-time link by direct message, only once the session is starting.
- **Use it quickly.** Open it within 15 minutes, on the phone you will test with. It works once.
- **No link in the address bar.** It disappears from the address bar and history as soon as it opens.
- **Sessions last 8 hours.** Signing out ends the session on the server.
- **"Already used, has expired, or a newer link replaced it"** means you need a new link from the operator.
- **"Could not reach the test backend"** means you should check you are on the same Wi-Fi as the Mac.

## 7. Problems

| What you see | What to do |
|---|---|
| Certificate warning on the portal | Do not continue. iPhone: is the trust switch on (§2 step 3)? Android: restart Chrome. Is the address the one `start` printed? |
| Page does not load at all | Same Wi-Fi? The operator runs `health`. The Wi-Fi may keep devices apart: the operator uses another network (doc 46 §8). |
| Location never asked / refused | Check the phone's location settings (§2 step 5, §3 step 4). In Chrome, open the site settings from the padlock. |
| The Mac's address changed | The operator runs `start` and gives the new address. The certificate stays trusted. Sign in again with a new link. |
