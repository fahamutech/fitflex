# Gym directory: UAT environment setup

15 December 2026. How to run the gym directory, with Scopes A, B, C and Quick Add draft recovery, for acceptance testing, **without touching the live system**. Real-phone testing also needs HTTPS (doc 26 §1); that part needs your decision.

## 1. Rules

- **Database.** An isolated test database only, never the live one. Check its name before starting anything.
- **Accounts and data.** Test accounts and made-up gyms only (names starting "Mfano", phone numbers 0712 000 1xx).
- **Flags.** `GYM_DIRECTORY` and `NEXT_PUBLIC_GYM_DIRECTORY` are switched on **in the test environment only**. Live stays off.
- **Sign-in.** Must not reach live Firebase accounts. Use the fake verification email provider and the identity settings below (memory note "UAT: avoid Firebase prod sign-in").

## 2. Branches

Everything is in `release-candidate` (merged 15–16 December 2026): fitflex-functions#427, #432, #433, #439 and #444; fitflex-portal#334, #335, #336, #337 and #338. Use one worktree per repo on `origin/release-candidate`.

## 3. Backend (local, isolated database)

```bash
createdb fitflex_uat_gymdir
cd <functions worktree> && npm ci
export DATABASE_URL=postgresql://localhost:5432/fitflex_uat_gymdir
npx knex migrate:latest --knexfile knexfile.cjs
node scripts/import-admin-areas.mjs --file=db/data/zanzibar-shehia-nbs-2022.csv --expect-db=fitflex_uat_gymdir --apply   # Zanzibar shehia; the migrations do not load them
export GYM_DIRECTORY=true VERIFICATION_EMAIL_PROVIDER=fake IDENTITY_V2=true V2_PIN_LOGIN=true
npx bfast fs serve --port 4310 --static
```

Then create the test staff accounts on this database:

- one with `directory`;
- one with `directory_manage`;
- one with `gyms` only.

Use `scripts/uat-staff.mjs`, which creates them and prints a sign-in link for each. The steps are in doc 40 §4 step 4. Staff cannot sign in with a PIN (doc 40, correction note).

## 4. Portal

```bash
cd <portal worktree> && npm ci
export NEXT_PUBLIC_API_BASE=http://localhost:4310 NEXT_PUBLIC_FITFLEX_ENV=uat NEXT_PUBLIC_GYM_DIRECTORY=true
npm run dev     # or: npm run build && npx serve out
```

With C2 included, every page shows a **UAT** strip at the bottom naming `localhost:4310`. If the strip is missing, or names the live address, stop.

## 5. The automated checks the same way

The e2e suites start their own backend and portal on isolated databases:

- `tests/e2e/gym-directory*.spec.ts`, with `playwright.gym-directory.config.ts`;
- `tests/e2e/portal-environment.spec.ts`, with the main config.

## 6. What a laptop cannot show

These need a real phone:

- the camera, and HEIC photos;
- GPS accuracy;
- closing the browser for draft recovery;
- opening a CSV on a phone.

Use the cases in `26-real-device-uat-pack.csv` (UAT-GD-01 to UAT-GD-57).
