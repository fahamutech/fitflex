# FitFlex Rewards — M6e partner portal screenshot pack (22 Dec 2026)

There are 43 screens per language, the same file names in `en/` and `sw/`, 86 in total.

**What was captured:**
- Member side: the Flutter web build of mobile RC 03bcb9e (M6c + M6d merged), at 390 px phone width.
- Partner side: the portal on branch `feat/loyalty-m6e-partner-portal-redemption-1222` (PR fitflex-portal#365), with `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION=true`, in local dev only.
- Backend: a local server whose `src` matches functions RC d343282, on the isolated DB `fitflex_ci_rewards_m6e_uat_1222`.
- Each language used a fresh seed.
- Synthetic data only: "Demo …" people and the "Zanzibar Fitness Centre" and "Stone Town Strength" gyms. No request left localhost.

**Credentials:**
- Every reward code or QR visible here was used, replaced or expired when this pack was built. The EN-run database was dropped and reseeded, and the SW codes passed their expiry.
- The membership QR in `portal-15` is a made-up string.

**Widths:**
- Portal: desktop 1440, tablet 820, mobile 390 (`-tablet` and `-mobile` files).
- The others are desktop, full page.

**Themes:**
- The member app is in light, plus `member-04` and `member-05` in dark.
- The portal has no dark theme; it has only the dark sidebar, so no portal dark set exists.

**Swahili:** Swahili text is a draft awaiting native review. The dev banner's "[SW pending review]" marker and the sidebar's "Members" and "Find a page" belong to the existing portal, not M6e.

| Requested screen (Part G) | File(s) |
|---|---|
| Portal navigation | `portal-01-nav-redeem-{desktop,tablet,mobile}` |
| Reception dashboard (Reception mode) | `portal-25-reception-mode`, `-tablet`, `-mobile` |
| Code entry (typed / USB scanner box) | `portal-02-code-entry` |
| QR scanning (camera, Chromium fake camera with a real QR) | `portal-26-camera-qr` |
| Validation card | `portal-03-validation-card` |
| Unavailable (form, recorded, already reported) | `portal-16-unavailable-form`, `portal-17-unavailable-protected-expiry`, `portal-18-unavailable-duplicate` |
| Member notice | `member-03-unavailable-notice`, `member-04-notice-dark` |
| Protected expiry | `portal-17-unavailable-protected-expiry`, `member-03-unavailable-notice` |
| Pending | `portal-20-pending`, `portal-21-refresh-recovery` |
| Success | `portal-04-success`, `member-02-success-same-ref` |
| History | `portal-05-history`, `portal-06-history-detail`, `portal-11-history-corrected` |
| Correction | `portal-07-correction-form`, `portal-08-correction-sent`, `portal-29-correction-requests` |
| Case timeline | `portal-09-case-question`, `portal-10-case-timeline-decided`, `portal-30-reward-cases` |
| Appeal | `portal-27-appeal-form`, `portal-28-appeal-sent` |
| Permission management | `portal-13-permission-management`, `portal-14-no-access`, `portal-22-permission-lost` |
| Disabled state | `portal-31-redemption-paused`, `portal-32-history-during-outage`, `portal-33-all-rewards-off`, `portal-34-all-off-history` |
| Refusals | `portal-12-old-code-refused`, `portal-15-membership-refused`, `portal-19-expired`, `portal-23-wrong-gym`, `portal-24-gym-changed` |
| Member code | `member-01-code`, `member-05-code-dark` |
