# IOS · 12 — Apple reviewer package (IOS-7)

Status: **template. No reviewer account exists yet and nothing has been sent to Apple.** Credentials are typed by the owner straight into App Store Connect (App Review Information, and TestFlight → Beta App Review Information). They are never written in a repository, a PR, a chat or this document.

## 1. Accounts to create (owner or admin, in the environment the review build uses)

| Role | Sign-in | Must have | Created |
|---|---|---|---|
| Member | Email + PIN (no SMS needed) | An active pass; two past check-ins; one upcoming trainer booking; one shop order | ☐ |
| Trainer | Email + PIN | Approved profile; availability; the booking above | ☐ |
| Gym owner | Email + PIN | Approved; owns the demo gym | ☐ |
| Vendor | Email + PIN | Approved; three products; the order above | ☐ |

Rules: dedicated accounts on a FitFlex-controlled mailbox; no real person's data; normal permissions for the role (no admin rights, no bypass of PIN or approval rules); accounts must not expire during review; change the PINs after approval.

## 2. Demo gym and check-in without being in Tanzania

- One demo gym, clearly named (for example "FitFlex Demo Gym, Dar es Salaam"), approved, with photos and hours, visible in the list regardless of the phone's location.
- Check-in: the member shows a QR in the app and the gym side scans it. A reviewer has one phone, so provide **a 60–90 second screen recording** of a real check-in (member phone and gym phone) and offer the gym-owner account so the reviewer can see the recorded visit.
- If the gym entrance QR flow is in the build, attach the demo gym's printable QR image to the review notes as an attachment (generated from the portal; not stored in a repository).

## 3. Payment testing instructions (fill in after D-IOS-07)

State exactly one of:
- "Payments use AzamPay mobile money. Mobile money needs a Tanzanian number, so the member demo account already holds an active pass. To see the payment screen, open Passes → choose a pass → the app asks for a mobile money number; no charge is made unless a Tanzanian wallet approves the prompt."
- or the manual-approval wording, if that is the decision.

Do not describe a sandbox as live payment.

## 4. App Review notes (draft, EN)

> FitFlex Africa connects people in Tanzania with partner gyms, personal trainers and fitness shops.
>
> **What is sold.** Everything a member pays for is a physical service or product used outside the app: entry to partner gyms (passes and gym memberships), in-person one-to-one personal training, and physical fitness goods collected at a gym. Under guideline 3.1.3(e) these use a local payment provider (AzamPay: mobile money and bank) and not in-app purchase. The app sells no digital content, subscriptions or premium features.
>
> **Sign-in.** Accounts are FitFlex's own (phone or email and a PIN). There is no third-party or social sign-in on iOS. Demo accounts for a member, a trainer, a gym owner and a vendor are in the sign-in fields; each signs in with email and PIN and needs no SMS.
>
> **Location.** The app works with location off. Location is used to sort gyms by distance and, only while the user records a run they started, in the background so the run continues with the screen locked. A video is attached.
>
> **Check-in.** Members check in by showing a QR code at the gym desk. A video is attached, and the gym-owner demo account shows the recorded visits.
>
> **Camera, photos, contacts.** Camera scans QR codes and takes photos the user chooses to add. Contacts opens the system picker to find one friend; the address book is not uploaded.
>
> **Account deletion.** Profile → Delete account.
>
> **User content.** Members can post activities, comments and reviews. They can report content and block people; reports are reviewed by FitFlex staff. Contact: [support address].
>
> **Not in this version.** These modules exist in our code base and are switched off in this build; they are not reachable by any user: events and tickets, rewards, training programmes, the AI assistant, partner plans and billing. Push notifications and step counting are not available on iPhone in this version.
>
> **Region.** The service operates in Tanzania. The demo gym is visible from any location.
>
> Contact during review: [name, phone with country code, email].

Edit the "Not in this version" list to match the build exactly before sending. Remove any line that is not true on the day.

## 5. Attachments checklist

| Item | Done |
|---|---|
| Check-in video (member + gym) | ☐ |
| Run recording with locked screen video | ☐ |
| Demo gym QR image (if applicable) | ☐ |
| Reviewer accounts entered in App Store Connect, tested the same day on a clean phone | ☐ |
| Notes match the build's switches | ☐ |
| Support contact answered within a working day during review | ☐ |

## 6. Support contact

Pending D-IOS-05. The website currently shows `support@fitflex.africa`, WhatsApp and phone `+255 722 710 695`, office hours 8:00–17:00 EAT.
