# Portal environments: no silent production backend (Scope C2)

15 December 2026. Owner approval of 15 December 2026, Scope C2. Built in fitflex-portal#338, **merged into `release-candidate`** on 16 December 2026 (ce75a72); not on `main`. This changes how the portal is built (`next.config.mjs`), so it is called out in the PR. **No workflow, repository variable or hosting setting was changed.**

## 1. The problem (verified in the code)

`src/lib/api.ts` used `process.env.NEXT_PUBLIC_API_BASE || 'https://fitflex-faas.bfast.smartstock.co.tz'`. Both workflows (`portal-checks.yml` build job and `deploy-hosting.yml`) also default to the live address when the repository variable is not set, and **no repository variable is set**. Any test, UAT or staging build without the variable therefore talked to the live backend, and nothing on screen said so.

## 2. What it does now

The backend address is decided once, when the portal is built or the development server starts, in `config/environment.mjs` (used by `next.config.mjs` and by the tests):

| `NEXT_PUBLIC_API_BASE` | `NEXT_PUBLIC_FITFLEX_ENV` | Build (`next build`) | Development server (`next dev`) |
|---|---|---|---|
| not set | any | **refused** `api_base_missing` | **refused** |
| not an http(s) address | any | **refused** `api_base_invalid` | **refused** |
| any | not one of production, staging, uat, test, development | **refused** `environment_unknown` | **refused** |
| live backend | staging, uat, test or development | **refused** `non_production_on_live_api` | **refused** |
| another backend | production | **refused** `production_on_other_api` | **refused** |
| live backend | not set | allowed, **production** (how the deploy builds today) | **refused** `development_on_live_api` |
| live backend | production | allowed, production | allowed (on purpose) |
| another backend | staging / uat / test / development | allowed, that environment, **banner** | allowed, banner |
| another backend | not set | allowed, **development**, banner | allowed, banner |

A refusal stops the build with a `[portal] …` message saying what to set. There is no fallback address in the code any more.

**The banner.** Every environment except production shows a fixed strip at the bottom of every page, for example "Development environment. Not the live FitFlex service. Backend: localhost:4310". It uses the design-system warning colours, cannot be clicked through by accident (it does not block the page), and is translated (Swahili placeholder pending review).

**Remaining gap.** A build given the live address and no environment name is treated as production (rule 5), so it shows no banner. A UAT or staging build is safe only if it sets `NEXT_PUBLIC_FITFLEX_ENV`; workflow change 1 below makes production explicit.

## 3. Production behaviour: unchanged

The deploy workflow builds with the live address and no environment name. Under the rules above that build is **production**, so the deployed portal is the same as before, with no banner. Verified with a local build made the same way as the deploy: it builds, and 0 of 147 pages carry the banner.

## 4. Recommended workflow changes (not made: need your approval)

1. `deploy-hosting.yml`: add `NEXT_PUBLIC_FITFLEX_ENV: production`, so a production build says so on purpose.
2. `portal-checks.yml`, build job: build against a test address with `NEXT_PUBLIC_FITFLEX_ENV: test` instead of the live default. The job only compiles, so it does not need the live backend.
3. Remove the `|| 'https://fitflex-faas…'` default from both workflows once 1 and 2 are in place.

Until then the workflows behave exactly as now.

## 5. Setting up a test or UAT portal

```
NEXT_PUBLIC_API_BASE=https://<test backend address>
NEXT_PUBLIC_FITFLEX_ENV=uat        # or staging / test
NEXT_PUBLIC_GYM_DIRECTORY=true     # only on the test build
npm run build
```

The build fails if the address is missing or is the live one. Check the banner on the first page: it names the environment and the backend.

## 6. Tests

`tests/e2e/portal-environment.spec.ts` (4 tests):

- every refusal case;
- every approved case;
- the real `next.config.mjs` loaded for a build and for a dev server;
- a browser check that the banner is visible, names the backend, does not block clicks, and that no request goes to the live host.

Also checked by hand:

- a real `next build` with no address fails with the `[portal]` message (exit 1);
- a UAT build on the live address is refused;
- a deploy-style build passes with no banner.

The full main e2e suite on this branch is reported in the completion report. Type check is clean.
