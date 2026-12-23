# FBS-0 · 06 — Brand Studio specification

Deliverable 9. **Proposed.** Starting point: partner media (gym logo + hero photo, `src/services/partner-media-service.mjs`, portal `app/owner/brand-media/page.tsx`, flag `NEXT_PUBLIC_PARTNER_OWN_MEDIA`) and the `/g` gym page.

## 1. Runtime configuration vs build-time settings

| Setting | Runtime (Brand Studio, no release) | Build-time (needs a native release) |
|---|---|---|
| Logo, cover images, banners | ✓ | — |
| Primary / accent colour (validated) | ✓ | — |
| Tagline, welcome message | ✓ (EN + SW) | — |
| Homepage component order, featured services | ✓ (from an allow-list) | — |
| Navigation: which tabs show | ✓ (from an allow-list, gated by entitlements) | — |
| Membership card styling (preset templates) | ✓ | — |
| Announcements | ✓ (communications) | — |
| Contacts, social links, hours | ✓ | — |
| Registration link, onboarding QR | ✓ (generated) | — |
| Communication templates | ✓ (existing templates module) | — |
| App name on home screen, app icon, splash screen | Web app manifest only (runtime per tenant for PWA) | ✓ native |
| Application id / bundle id, signing, push sender | — | ✓ native |
| Store listing text and screenshots | — | ✓ (store console) |
| Font family | — (fixed to the FitFlex design system; rule 9) | — |

Rule 9 of the governance ("no new brand colours or design patterns outside the approved FitFlex design system") means the *FitFlex* product palette is not changed. A tenant's colour is applied only to a defined set of **brand slots** (header, primary button, card accent), with FitFlex semantic colours (success, warning, error) unchanged. This is a product decision to confirm (D-FBS-07).

## 2. Configuration schema (draft)

```json
{
  "schemaVersion": 1,
  "identity": { "displayName": {"en": "", "sw": ""}, "tagline": {"en": "", "sw": ""}, "logoMediaId": "", "coverMediaIds": [] },
  "colours": { "primary": "#RRGGBB", "onPrimary": "auto", "accent": "#RRGGBB" },
  "home": { "welcome": {"en": "", "sw": ""}, "sections": ["membership_card", "announcements", "classes", "trainers", "challenges", "shop"], "banners": [{"mediaId": "", "link": "internal:passes"}] },
  "navigation": { "tabs": ["home", "qr", "classes", "activity", "profile"] },
  "card": { "template": "solid|gradient|photo", "showVisits": true },
  "contact": { "phone": "", "email": "", "whatsapp": "", "website": "", "social": {"instagram": "", "facebook": "", "tiktok": ""} },
  "links": { "registration": "generated", "onboardingQr": "generated" }
}
```

Unknown keys are dropped; invalid values fall back to FitFlex defaults (fail closed, same approach as `normaliseEntitlements` in `src/shared/partner-plans.mjs`).

## 3. Lifecycle

```mermaid
flowchart LR
  D[Draft] -->|owner submits| SUB[Submitted]
  SUB -->|auto checks pass + no review required| PUB[Published vN]
  SUB -->|review required| REV[FitFlex review]
  REV -->|approve| PUB
  REV -->|reject with reason| D
  PUB -->|new draft published| SUP[Superseded]
  SUP -->|rollback = republish| PUB
```

Branded application configuration flow:

```mermaid
flowchart TB
  BS[Brand Studio draft] --> V{Validation}
  V -->|contrast, size, type, moderation| P[Published BrandConfigVersion]
  P --> R[Tenant resolver<br/>/public/tenants/resolve]
  R --> A1[FitFlex app: My Gym theme overlay]
  R --> A2[Branded web app: theme + manifest]
  P -. build inputs only .-> N[Native build pipeline<br/>icon, splash, name, app id]
  N --> ST[Store release]
```

## 4. Safety and quality checks

| Check | Rule |
|---|---|
| Colour contrast | `onPrimary` text on `primary` ≥ 4.5:1 (WCAG AA); if not, auto-pick white/black; refuse colours that fail both |
| Image validation | Reuse partner-media rules (type sniffing, size caps, data-URI caps — `src/shared/partner-media-rules.mjs`, `media-src.mjs`) |
| Moderation | Reuse moderation module (`moderation-service.mjs`): first publish and any image change can require review (setting per package) |
| Text | Length limits per field, both languages; no links outside allow-listed domains; no phone numbers in free text unless in the contact block |
| Fallback | Missing/invalid asset → FitFlex default; suspended tenant → FitFlex default |
| Accessibility | Large-text preview; dark-mode preview; logo alt text in EN/SW |
| Versioning | Every publish is immutable and audited (`AuditLog`), rollback re-publishes an earlier version |
| Preview | Phone-frame preview in portal using the same renderer rules as the app (FBS-3) |

## 5. Surfaces

- Portal: `/owner/brand` (new; extends `/owner/brand-media`).
- Owner mobile app: read-only preview + logo/photo change (already exists for media), full editing stays in the portal (smaller mobile scope).
- Admin: review queue and override in the Branded Solutions admin area.

## 6. Mobile technical prerequisite

The Flutter app references `FFTokens` constants 3,851 times in 298 files. Brand slots need an indirection: a `BrandTheme` `ThemeExtension` with FitFlex defaults, read via `Theme.of(context).extension<BrandTheme>()`, applied only inside My Gym / branded shells. Only components that render brand slots (header, primary button, card) need to move to the extension; the rest of the app keeps `FFTokens`. This keeps the refactor bounded and must be coordinated with open PR fitflex-mobile#313 (Design System v1.0).
