# 49 · Swahili review workbook (all strings, with proposals)

Date: 16 December 2026. Workbook: [49-swahili-review-workbook.xlsx](49-swahili-review-workbook.xlsx). This supersedes the string list in doc 43.

**Nothing in this workbook is approved.** Every Swahili text is a proposal for a native Tanzanian Swahili reviewer. The app still shows "[SW pending review]" followed by the English, and no text from this workbook has been put into the app.

| Figure | Count |
|---|---|
| Strings in the workbook | 592: 585 gym directory and environment banner (doc 43), plus 7 from the test sign-in page (UAT and test builds only, added 16 Dec) |
| With a proposed Swahili text | 592: 361 earlier drafts from doc 24, and 231 new proposals written 16 Dec 2026 |
| Approved | 0 |
| Legal or consent strings | 89, also listed on their own sheet. These need counsel's OK as well as native review. Legal text is still draft, pending Tanzanian counsel. |
| Placeholders (`{name}`, `{n}` …) different from the English | 0 |

How the strings are organised:
- **By module.**
- **By operational priority**:
  - **P1**: what field representatives see every day;
  - **P2**: supervisor and report screens;
  - **P3**: general and test-only strings.
- **Review columns**: reviewer, comments, final approved Swahili, approval status and whether counsel is needed.

**Conflict with project rule 11.** CLAUDE.md says "Do not generate new Swahili translations". On 16 Dec 2026 the owner explicitly asked for a proposed translation of every string, for native review. The proposals therefore stay in this review workbook only, clearly marked as not approved. They go into the app only after a native speaker approves them, in a separate PR.
