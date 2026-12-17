# FBS-0 · 08 — White-label application feasibility

Deliverable 11. Based on the actual stack: Flutter 3.x app `fitflexmobile` (Android `com.fitflexafrica.mobile`, iOS `com.fitflexafrica.app`, one Firebase project `fitflex-af-pilot`, no flavours, GitHub Actions builds), Flutter web build already deployed to Firebase Hosting (`deploy-web.yml`), and a Next.js static portal with a member area `/m`.

Statements about store policy are from general knowledge and are marked **(verify)**: they must be checked against the current Apple and Google policy text before any commitment.

## 1. Options compared

| | A. Shared app, dynamic branding (My Gym) | B. Branded web app (PWA) | C. Native apps from shared codebase | D. Hybrid: A + B by default, C for Enterprise |
|---|---|---|---|---|
| Codebase | same | same Flutter web build (or `/m`) | same, one flavour per tenant | same |
| Gym's name/icon on home screen | No (FitFlex icon) | Yes (per-tenant manifest) | Yes | Yes where needed |
| Store presence | FitFlex listing | none needed | one listing per gym | few |
| Build/release effort per gym | none | none (config only) | high: icon, splash, ids, signing, push, review, every release × N | limited to Enterprise |
| Push notifications | yes (FCM, one project) | Web push: Android/desktop yes; iOS only for installed PWAs on recent iOS **(verify)** | yes, per-app FCM registration | mixed |
| Camera QR scan | yes | yes (browser camera, ZXing already vendored for web) | yes | |
| Step counting, background run recording | yes | **no** (web limits) | yes | |
| Payments | AzamPay flow | AzamPay checkout page (web) exists | AzamPay | |
| Store-policy risk | none | none | Apple 4.2.6 / 4.3 "template apps" and Google repetitive-content policies; Apple expects template-generated apps to be submitted from the client's own developer account **(verify)** | contained |
| Time to first gym | weeks after FBS-1/2 | weeks after FBS-3 | months | |
| Ongoing cost driver | none extra | hosting bandwidth only | developer accounts, macOS build minutes, support load per app | |

## 2. Technical work per option

**A (shared app):** brand token indirection (`BrandTheme` ThemeExtension) for brand slots; My Gym shell; tenant resolver client; push payloads carry `gymId`/`organizationId` so taps route to My Gym.

**B (web):** reuse the Flutter web build (feature parity with the app; heavier first load) **or** the portal `/m` area (lighter; subset of features; React). Tenant from path `/b/<slug>` first; per-tenant `manifest.webmanifest` generated at runtime or served by the resolver; service worker scope per path. Decision D-FBS-09.

**C (native):**
- Android `productFlavors` (or `--dart-define` + per-flavour `applicationIdSuffix`), iOS schemes/targets or xcconfig per tenant — generated from `AppBuild` config, never hand-edited forks.
- Per-app Firebase app registration (Android + iOS) for FCM; `google-services.json`/`GoogleService-Info.plist` per flavour.
- Signing: Android upload key per app; iOS distribution certificate + provisioning profile per app; held in the CI secret store, never in the repo or DB.
- Deep links: per-app domain or path association; iOS associated-domains entitlement (not configured today).
- Versioning: shared semantic version; per-app build number.
- CI: matrix job keyed by tenant list; store upload via existing Play/TestFlight workflows extended to a list.
- Analytics/crash isolation: none exists today; any SDK is a new dependency needing approval.
- Ownership: who owns the store account (client vs FitFlex) is a legal/commercial decision (D-FBS-18).

## 3. Recommendation by scale

| Branded customers | Recommended approach | Rationale |
|---|---|---|
| 10 | A for all; B (path-based) for those on Branded package; C for at most 1–2 Enterprise pilots, built by hand-held pipeline | Validate demand before investing in automation |
| 50 | A + B as standard; C only on Enterprise contract, flavour generation scripted, CI matrix | Release effort × N becomes visible |
| 100 | A + B standard; C behind a fully automated pipeline (FBS-9) with client-owned store accounts and a release-train policy (all apps ship the same version) | Manual per-app work is no longer viable |
| 500 | A + B only for the long tail; C limited to a capped number of Enterprise apps; consider a single "container" branded app per region if store policy allows **(verify)** | Store-policy and maintenance risk dominate |

**Overall recommendation: D.** Build A first (it reuses the most and is needed by B and C anyway), then B, and offer C only as an Enterprise add-on after FBS-9 automation exists. No per-gym forks at any scale.

## 4. Prerequisites that all options share

1. Tenant data model and enforced authz (FBS-1).
2. Published brand config and resolver (FBS-3).
3. Mobile brand-slot token indirection (FBS-2/3).
4. Push payloads with tenant context.
5. iOS universal links (also benefits the standard app).
