# Gym directory: Quick Add draft recovery (16 December 2026)

Part 7 of the 16 December request. The behaviour was checked in the code in `release-candidate`: portal `src/lib/gym-directory-draft.ts`, `src/components/gym-directory/quick-add.tsx` and `app/providers.tsx`, and backend `src/services/gym-directory-service.mjs`. It was also checked in the evidence run (doc 35, screens 18 and 19, and `quick-add-draft-as-stored.json`).

**Draft recovery is not an offline queue.** Nothing is ever sent by itself. The person reopens Quick Add and presses Save.

## 1. Behaviour

| Topic | Behaviour | Where |
|---|---|---|
| **Storage** | The browser's `localStorage` on this device, under the key `fitflex.gd.quickDraft.v1.<user id>`, one draft per person. It is written 0.4 seconds after the last change, and removed as soon as the form is empty again. If storage is full or blocked, recovery silently does nothing and the form still works. | `writeDraft`, quick-add.tsx line 49 |
| **Fields retained** | Gym name; region, district and ward/shehia ids; local area; where the information came from (and "other" text); street address or landmark; "checked today"; the map pin (latitude, longitude, accuracy); the request id; the user id and time saved | `QuickDraft` type |
| **Fields excluded** | **Public phone number, internal notes, photos, and the owner's answer** (who said it, how, when). The recovered form says these must be typed again. | Draft code header; screen 19 |
| **Page refresh** | The draft is brought back with the notice "Your unsent gym from … was brought back. Check it and save." | Shown in the evidence run (screen 19); portal test "a refresh brings the unsent gym back…" |
| **Browser or tab closed** | The same as refresh: the draft is in `localStorage`, so it survives closing the tab or browser and reopening Quick Add within 24 hours. The browser also asks "Leave site?" before closing a form with typed data. | Simulated with a new page in tests. **Not tried on a real phone.** |
| **App switching** | Leaving the browser for the camera, WhatsApp or a call does not lose the draft. If the phone's browser discards the tab in the background, the draft comes back on reopening. | **Not tried on a real phone** (UAT-GD-54) |
| **Connectivity loss** | If Save fails, the form and the draft stay. When the signal returns, Save is pressed again. The draft keeps the same request id, so if the first send did reach the server, the second returns the **same** listing ("already saved"), not a second one. | Portal test "a save that reached the server but lost its answer…"; E-19 |
| **Expiry** | 24 hours after the last change. An expired, damaged or foreign draft is removed the next time it is read. | `DRAFT_HOURS = 24`, `readDraft` |
| **Logout** | Signing out removes **every** Quick Add draft on the device, whoever it belonged to. The same happens when the session ends because the server answers 401 (`setOnUnauthorized(signOut)`). | `app/providers.tsx`, `clearAllDrafts` |
| **Cross-user isolation** | The key carries the user id, and the id stored inside the draft is checked again on reading. A second person signing in on the same phone does not see the first person's draft; it was also removed at sign-out. | Portal test "one person never sees another's…" |
| **Duplicate prevention** | The listing id is derived from the person's id plus the request id, so the same person sending the same request id always gets the same listing, even after the 24 hours. A different person sending it gets a different listing. Normal duplicate warnings (same name within 300 m, same phone, same address) still apply. | Service lines 471–479 |
| **After saving or discarding** | The draft is removed and a new request id is made for the next gym. | quick-add.tsx lines 53, 93, 119 |

## 2. iPhone Safari and Android Chrome limitations

| Case | iPhone (Safari) | Android (Chrome) |
|---|---|---|
| Private browsing | Storage is cleared when the private tab is closed. **No recovery after closing**; a refresh still works. | Incognito: the same. |
| Storage eviction | Safari may delete site storage of a site **not opened for 7 days** (Intelligent Tracking Prevention). The 24-hour expiry is shorter, so this does not matter in practice. | Chrome evicts storage only when the disk is nearly full. |
| Tab discarded in the background | iOS often reloads background tabs. The draft comes back, but a photo already chosen and not yet sent is lost (photos are never kept). | Same on low-memory phones. |
| "Leave site?" prompt | iOS Safari usually does **not** show it, so the person gets no warning on closing, but the draft is still kept. | Chrome shows it in most cases. |
| Home-screen web app | Has its own storage, separate from Safari. A draft made in one is not seen in the other. | Shares storage with Chrome. |
| Clearing site data or "Clear history" | Removes the draft. | Same. |
| Shared phones | Drafts are per user, and sign-out clears them all. Someone who keeps the phone **without signing out** and opens the browser's developer tools could read the raw stored text (gym name, area, address, pin: business data, no personal data). | Same. |

## 3. What was verified, and what was not

- **Verified automatically, Chromium at phone sizes:**
  - refresh recovery;
  - excluded fields;
  - per-user isolation;
  - discard, sign-out and 24-hour removal;
  - the same listing returned after a lost answer.
- **Verified in the 16 December evidence run:** the stored JSON has no phone and no notes, after both were typed (doc 35 §5).
- **Not verified:** any real phone, Safari's engine, a real browser closure, switching between apps, a real dropped connection, or a home-screen install. These are UAT-GD-54 to 56 and UAT-GD-15 to 18.
