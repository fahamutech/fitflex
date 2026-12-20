# Gym directory: admin screens

2026-12-14, revision 2 (photos added). Design for Phase 2 ([plan](../gym-directory/20-phase-2-plan.md)). **Approved and built.** These are the design pictures, with made-up gyms. Source: `gym-directory-admin/mockup.html`.

Built only from the portal's existing pieces (`docs/design-system.md` in `fitflex-portal`): `PageHeader`, `FilterChip`, `Tabs`, `DataTable`, `Field`, `Dialog`, `Badge`, `Alert`, `LocationPicker`, `ReasonField`. No new colours or components.

## Screens

**1. List.** Chips count the listings and filter them. Nothing here shows a partner gym.

![List](gym-directory-admin/1-list.png)

**2. One listing.** Details and History tabs. The warning appears only when a likely duplicate exists.

![Listing](gym-directory-admin/2-edit.png)

Also on this screen, not drawn: email, opening hours, amenities, and the open or closed control.

**2b. Photos.** On the Details tab, below the map. Up to five. The first is the main one. Arrow buttons reorder, so no dragging is needed.

![Photos](gym-directory-admin/6-photos.png)

Adding one asks who allowed it. Save stays off until that, the note, the description and the confirmation are filled in.

![Add a photo](gym-directory-admin/7-add-photo.png)

**3. Publish.** A basis, its details and a reason are all required.

![Publish](gym-directory-admin/3-publish.png)

**4. Compare and merge.** A partner gym is always kept. Between two listings, staff choose; the older one is preselected.

![Merge](gym-directory-admin/4-merge.png)

**5. Phone.** Rows become cards and chips wrap.

![Phone](gym-directory-admin/5-phone.png)

## States

| State | What shows |
|---|---|
| Loading | `SkeletonTable` |
| No listings yet | "No gyms listed yet", with Add listing |
| No match | "No listing matches", with Clear filters |
| Failed to load | `ErrorState` with a retry, never an empty list |
| No permission | The menu item is absent; the page sends staff to their first allowed page, as today |
| Switched off | "Not available yet", and no request is made |
| Saved | Toast, and "Saved" beside the button |
| Someone saved first | "This listing changed while you were editing." Reload, with your text kept to copy |
| Leaving with unsaved changes | Closing the tab and "Back to the directory" ask first. Side menu links do not, as on other pages |
| No photos yet | "No photos yet. A listing can be published without one." |
| Photo refused | Says why beside it: wrong type, too big, too small or unreadable |
| Five photos | Add photo is off: "5 of 5 added" |
| Merged record | Read-only, with a link to the kept gym and "Separate again" |

## Words

- "Listing", "Published", "Unpublished", "Draft", "Due a check". Never "partner", "verified" or "approved" for a listing.
- Publishing says plainly that members cannot see it yet.
- Every label has English and a marked Swahili placeholder, `[SW pending review]`, as on the custom pass screens. No new Swahili is written (engineering rule 11). Layouts allow text 40% longer.

## Accessibility

- Everything works by keyboard. Focus moves to the first error on a failed save, and back to the opener when a dialog closes.
- Status is always text, never colour alone. Contrast AA.
- Each photo has a short description, read out in place of the picture.
- The map is optional: latitude and longitude can be typed.
- The duplicate warning is announced when it appears.

## Accepted when

1. The seven screens match, at 1280 and 390 px wide, with no sideways page scroll.
2. Every state above can be reached in a browser test.
3. Names, focus and keyboard use are checked in the browser tests. No automated scanner exists in the portal, and adding one is a new dependency (not done).
4. No price, tier, commission, payout or owner field appears.
5. A photo cannot be saved without who allowed it, a note, a description and the confirmation.

## Phase 2 corrections (22)

Added on 2026-12-14: overview, map, checking queue, Quick Add for phones, owner permission card, archive and restore, preview, social links and internal notes. Buttons follow the two permissions. Screenshots are in `docs/gym-directory/phase-2-corrections-screens/`.
