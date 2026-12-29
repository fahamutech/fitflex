# §14 External packs A–F (prepared; not sent)

No external party has been contacted. Nothing here states a tax rate, legal approval or provider guarantee as fact. Each pack lists:
- the questions;
- what already exists;
- the evidence needed back;
- who is responsible;
- the stage it blocks;
- the decision the owner must take.

Register ids: `../06-external-dependency-register.md`.

## A. Legal (Tanzanian counsel)

- **Questions:** Q-01..Q-36 in the counsel review pack (Legal/Counsel Review 2026-10-18), plus the partner billing questions:
  - enforceability of partner billing terms;
  - account credit (never cash, no withdrawals);
  - the protected-benefit wording;
  - billing-owner designation evidence (what written confirmation suffices for co-owned gyms);
  - PDPA 2022 basis for observation (doc 13 item 5);
  - retention and legal holds.
- **Existing docs:**
  - `p5c1-payment-credit-terms-draft-for-counsel-2026-12-23.md`;
  - in-app terms drafts;
  - `invoice-examples/`;
  - doc 05;
  - the P5b authorisation pack.
- **Evidence back:** engagement letter; written opinions; approved texts with version ids.
- **Responsible:** owner → counsel.
- **Blocks:** P7.3 partner-facing wording; P7.4.
- **Owner decision:** send the pack; choose counsel. (E-01..E-04)

## B. Accountant / tax adviser

- **Questions:**
  - Q-37..Q-49 (S10 fiscal pack, `14_`);
  - VAT treatment of partner subscriptions, add-ons and usage packs;
  - EFD/VFD receipt obligations;
  - Zanzibar (ZRA);
  - whether a tax configuration may change for future invoices only (L-3 never changes issued invoices).
- **Existing docs:**
  - tax configuration design (TEST `TZ-UAT` only);
  - invoice examples;
  - the L-3 filing note in `docs/partner-centre-api.md`.
- **Evidence back:** written advice; an approved tax configuration per jurisdiction, entered two-person.
- **Responsible:** owner → adviser; finance enters it.
- **Blocks:** P7.4.
- **Owner decision:** engage the adviser; approve the configurations. (E-05..E-07)

## C. AzamPay

- **Questions:**
  - sandbox credentials for partner billing;
  - a written statement whether the callback amount and currency are authoritative (attestation);
  - callback signing for this product;
  - settlement reporting format.
- **Existing docs:**
  - `p5c-azampay-assessment-2026-12-15.md`;
  - P5c decision register;
  - all provider evidence so far is MOCKED and labelled.
- **Evidence back:** credentials placed in the secret store by the owner; written guarantee; sandbox run log with real sandbox callbacks.
- **Responsible:** owner.
- **Blocks:** provider checkout only. Manual payment does not need it (§15).
- **Owner decision:** request in writing; keep attestation off until the guarantee exists. (E-08..E-10, E-16)

## D. Finance and support

- **Questions:**
  - who are the finance maker, checker, support officer and escalation owner;
  - the faster targets for the three priority classes;
  - the public-holiday list;
  - how a payment received is matched (bank statement or mobile-money statement).
- **Existing docs:**
  - doc 10 (targets, staffing matrix);
  - P5c operations and handover;
  - the P6.1 runbook;
  - the reconciliation checklist.
- **Evidence back:** named people with scopes; targets set (`PARTNER_ENQUIRY_TARGET_*`); training record.
- **Responsible:** owner.
- **Blocks:** P7.3 (answers) and P7.4 (money).
- **Owner decision:** name people; set targets. (E-18, E-19)

## E. Technical infrastructure and security

- **Questions:**
  - KEK custody and rotation;
  - fingerprint key;
  - alert addresses;
  - observation roles in production;
  - R-16 decision;
  - R-01 checker separation query;
  - R-13 reference-collision preflight;
  - BL-53 alert owner.
- **Existing docs:**
  - doc 13;
  - P5b.1 readiness;
  - P7.0 doc 01 (security);
  - the closure security review in the report.
- **Evidence back:** keys set (values never shared); `check` outputs; query outputs; written decisions.
- **Responsible:** owner + BFast.
- **Blocks:** P7.1 (KEK, alerts, R-16) and P7.4 (R-01, R-13, BL-53, fingerprint).
- **Owner decision:** each item in register E-11..E-17.

## F. UAT and localisation

- **Questions:**
  - who the authorised testers are;
  - which devices;
  - the Android and iOS operator inputs (doc 11 §3–4);
  - who the native Kiswahili reviewer is;
  - the review window.
- **Existing docs:**
  - doc 11, doc 12;
  - P6.1 UAT pack (18 personas, 91 cases);
  - `../kiswahili/` workbook (867 keys, 425 texts, 141 P1).
- **Evidence back:** device evidence pack signed by authorised testers; reviewed workbook.
- **Responsible:** owner.
- **Blocks:** P7.3.
- **Owner decision:** name testers and reviewer; supply the operator inputs. (E-20..E-22)
