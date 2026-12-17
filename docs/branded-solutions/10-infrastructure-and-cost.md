# FBS-0 · 10 — Infrastructure and operating cost considerations

Deliverable 13. **No FitFlex prices or commercial figures are given.** Third-party costs are described by kind; any figure must be checked on the provider's current price page before use.

## 1. What FBS needs, by phase

| Phase | New infrastructure | Paid? |
|---|---|---|
| FBS-1 tenancy | Tables, columns, indexes on the existing Postgres | No new service |
| FBS-2 My Gym | App screens; resolver endpoint | No |
| FBS-3 Brand Studio | Media storage already used by partner media; small config rows | Storage growth only |
| FBS-4 engagement / classes | Tables; scheduled jobs on the existing job runner | No |
| FBS-5 billing | Existing partner billing; AzamPay for FitFlex's own invoices | Payment fees per transaction (provider terms) |
| FBS-6 branded web | Path-based on current Firebase Hosting: none. Subdomains/custom domains: DNS and certificate management; Firebase Hosting custom-domain limits per site and wildcard support **(verify)** | Possibly a paid hosting plan or CDN if limits are reached |
| FBS-7 native | Per-app store accounts (Apple Developer Program annual fee, Google Play one-time registration — **verify current amounts**), macOS CI minutes, per-app Firebase registrations | Yes |
| FBS-8 enterprise | Possibly read replicas / reporting store if multi-branch analytics grow | Evaluate then |
| FBS-9 automation | CI capacity; optional build service | Evaluate then |

## 2. Cost drivers to watch

- **Database:** row growth from member links, class bookings and audit entries; index on `organizationId`. Expected small relative to check-ins and activities.
- **Backend calls:** resolver traffic is cacheable; enforced authz adds one membership read per gated request.
- **Hosting bandwidth:** branded web apps on Flutter web have a large first download; path-based hosting shares the existing site's quota.
- **Native apps:** cost scales linearly with app count (accounts, build minutes, review cycles, support). This is the main reason native is restricted to Enterprise.
- **People cost:** support grants, brand moderation and store releases are operational work; FBS-9 automation exists to cap it.

## 3. Constraints

- Governance rule 5: no new dependencies (SDKs, services) without approval — analytics, crash reporting, build services and CDN changes each need an approval.
- No paid infrastructure is introduced in FBS-0 or proposed for FBS-1..FBS-5.
