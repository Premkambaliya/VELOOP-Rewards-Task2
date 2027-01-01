# VELOOP Rewards — Unspecified & Open Items in Task PDF (`PDF_MISSING_SPECIFICATIONS.md`)

> **Purpose:** This document lists every place in the **88-page Task PDF** (*Frontend Sections 1–103* & *Backend Sections 1–74*) where the specification asks to build a button, route, rule, state, or endpoint, **but does not specify what comes after that step or leaves business rules open for confirmation**.

---

## Summary Table at a Glance

| # | PDF Task / Section No. | PDF Page | What PDF Tells Us to Build | What Is Missing / Not Mentioned After That |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Frontend §16, §56** | 9, 27–28 | `[ Earn More Entries → ]` CTA & `"Complete eligible activities"` | No `/tasks` / `/activities` page, task API, or entry-earning rules |
| **2** | **Frontend §88** | 43 | `[ Earn More VEs → ]` (plus `SVEs` / `Tokens`) on low balance | No destination route, wallet top-up flow, or earn-currency screen |
| **3** | **Frontend §97, §96** | 48–49, 51 | `[ View Giveaway Status ]` & `[ View Giveaway ]` after join | No dedicated `/status` or `/my-entries` page layout or route |
| **4** | **Frontend §98 & Backend §2** | 49, 53 | `/login` redirect (`[ Login ]`, `[ Create Account ]`) & *"existing VELOOP auth"* | No VELOOP auth host/spec, signup endpoint in §39 API list, Forgot Password, or OTP |
| **5** | **Frontend §17, §59, §33** | 10, 18, 28 | `[ Notify Me ]`, `[ Explore Rewards ]`, `[ Explore Next Giveaway → ]` | No `POST /notify` API, Email/Push channel, or `/rewards` catalog destination |
| **6** | **Frontend §91, §99 & Backend §68** | 45–46, 49, 82 | `Refund/Entry Policy`, Multi-Entry rules, and `REVERSAL` schema | No finalized legal refund policy, admin reversal API trigger, or multi-entry toggle policy |
| **7** | **Frontend §101** | 50 | Individual footer links: `Rules`, `Terms`, `Privacy`, `Support` | No standalone `/privacy` text, `/support` route, or support email/ticket URL |
| **8** | **Backend §67 & §39** | 70, 81 | Transaction History (`Giveaway Entry -250 VEs`) | No Frontend UI page/drawer/tab or Backend §39 endpoint spec to display ledger |
| **9** | **Backend §23, §24, §26, §27** | 63–66 | Fraud risk scoring (`0–100`) & same-device `FLAGGED`/`BLOCKED` | No finalized decision on soft-flag vs hard-block for 2nd account, nor Admin fraud-review UI/unflag flow |
| **10** | **Backend §30–33** | 66–68 | Backend-controlled winner selection (`selectionMethod`, `winnerCount`) | No Frontend Admin Dashboard UI, no mention of cron auto-draw vs manual trigger, or weighted vs uniform draw |
| **11** | **Backend §35–38 & Frontend §32** | 17–18, 68–69 | Protected Claim Form & `Submitted → Processing → Completed / Expired` | No courier tracking API, automated Amazon Gift Card vendor API, expiry cron job, or claim status email alerts |
| **12** | **Frontend §1–2, §73–74 & Backend §71** | 1–2, 33–34, 85 | Official VELOOP Branding & Vercel / Backend Live Hosting URLs | No official VELOOP SVG logo file in Drive assets, and live cloud hosting URLs depend on user deployment accounts |

---

## Detailed Section-by-Section Breakdown

### 1. Tasks System & `Earn More Entries →`
- **Task / Section No.:** **Frontend Section 14, 15, 16 & 56** *(Pages 8–10, 27–28)*
- **What PDF Told Us to Build:** Show steps `"02 Complete Tasks → 03 Earn Entries"` and a CTA `[ Earn More Entries → ]` for participating users (`Your Entries: 24`).
- **What Is NOT Mentioned Anywhere After That:**
  - Where clicking `[ Earn More Entries → ]` should navigate (there is no `/tasks`, `/activities`, or `/missions` page specification).
  - What those eligible activities actually are, how many entries each task awards, or any backend endpoint to list/complete tasks.
- **How We Handled It:** Clicking **Earn More Entries** smoothly scrolls to `#featured-giveaways` with an inline guidance message so the user never hits a broken route (`GiveawayPage.jsx`).

---

### 2. Low-Balance CTA (`Earn More VEs` / `SVEs` / `Tokens`)
- **Task / Section No.:** **Frontend Section 88** *(Page 43)*
- **What PDF Told Us to Build:** When user balance is below the required entry fee (`e.g., 120 < 250 VEs`), replace the join button with `[ Earn More VEs → ]` (or corresponding currency).
- **What Is NOT Mentioned Anywhere After That:**
  - No destination page, wallet top-up/buy screen, referral/task page, or API endpoint is specified after clicking `[ Earn More VEs → ]`.
- **How We Handled It:** Clicking **Earn More** displays a clear inline message stating the exact deficit needed (`earnHint`) without dead-ending the user (`GiveawayDetailsPage.jsx`).

---

### 3. `[ View Giveaway Status ]` & `[ View Giveaway ]` After Joining
- **Task / Section No.:** **Frontend Section 96 & Section 97** *(Pages 48–49, 51)*
- **What PDF Told Us to Build:**
  - Section 96 (Success modal): `[ View Giveaway ]` button.
  - Section 97 (Already Joined state): `"✓ You're Already Participating"` with `[ View Giveaway Status ]` button.
- **What Is NOT Mentioned Anywhere After That:**
  - The PDF never defines a dedicated `/status` or `/my-entries` page or UI layout for `[ View Giveaway Status ]`.
  - Section 102 (*Page 51*) only writes `Confirm & Join → Participation Successful → Return to Giveaway`.
- **How We Handled It:** `[ View Giveaway Status ]` routes cleanly back to Home (`/`) where the `"You're Participating ✓"` banner, updated balance, countdown, and winners tab are visible; `[ View Giveaway ]` closes the confirmation modal cleanly.

---

### 4. `/login`, Account Creation & Existing VELOOP Auth Spec
- **Task / Section No.:** **Frontend Section 98 & Backend Section 2, 39** *(Pages 49, 53, 70)*
- **What PDF Told Us to Build:** Show `[ Login ]` + `[ Create Account ]` redirecting to `/login`, and *"Use the existing VELOOP authentication system where possible."*
- **What Is NOT Mentioned Anywhere After That:**
  - No UI layout/fields for `/login` or `/register` (e.g., username vs email vs phone, OTP verification, Forgot Password / Reset Password).
  - No existing VELOOP auth server URL, token payload shape, or cookie/header standard is provided, and Backend Section 39 omits auth endpoints (`/register`, `/login`, `/refresh`) from the API list.
- **How We Handled It:** Built a matching VELOOP-branded `/login` page supporting both Sign In & Create Account (`LoginPage.jsx`) and JWT auth routes (`/api/auth/register`, `/login`, `/refresh`, `/me` in `authRoutes.js`), without inventing unrequested OTP/password-reset flows.

---

### 5. `[ Notify Me ]`, `[ Explore Rewards ]`, and `[ Explore Next Giveaway → ]`
- **Task / Section No.:** **Frontend Section 17, 33, 58 & 59** *(Pages 10, 18, 28)*
- **What PDF Told Us to Build:**
  - Upcoming state shows `[ Notify Me ]` and `[ Explore Rewards ]`.
  - Non-winner state shows `[ Explore Next Giveaway → ]`.
- **What Is NOT Mentioned Anywhere After That:**
  - No backend notification subscription endpoint (`POST /api/giveaways/:id/notify`) or delivery medium (Email, Web Push, In-app alert) is specified for `[ Notify Me ]`.
  - No `/rewards` catalog route is defined for `[ Explore Rewards ]`, nor how `[ Explore Next Giveaway → ]` behaves if the next giveaway is not yet scheduled in the DB.
- **How We Handled It:** `[ Notify Me ]` toggles local reminder confirmation state (`Reminder Set ✓`), and `[ Explore Next Giveaway → ]` switches to the Upcoming preview in Demo mode or reloads/scrolls cleanly in live Backend mode (`GiveawayPage.jsx`).

---

### 6. Unfinalized Refund Policy, Multi-Entry Rules & `REVERSAL` Workflow
- **Task / Section No.:** **Frontend Section 91, 99 & Backend Section 68** *(Pages 45–46, 49, 82)*
- **What PDF Told Us to Build:**
  - Section 91: Include `Refund/Entry Policy` (*"Do not invent a refund policy. If the actual VELOOP policy is not finalized, mark the text as placeholder content"*).
  - Section 99: Document multi-entry / re-entry / task rules (*"If these rules are not finalized, use clearly marked mock/demo wording"*).
  - Backend Section 68: Support `REVERSAL` compensating ledger entries instead of deleting records.
- **What Is NOT Mentioned Anywhere After That:**
  - Final legal conditions under which a user or cancelled event triggers a `REVERSAL`, and who has permission to issue it (no admin reversal endpoint/UI is specified).
  - Whether specific future giveaways can override `onePerUser: true`.
- **How We Handled It:** Marked terms & participation rules explicitly as placeholder/demo wording in `giveawayData.js`, and built `createReversalTransaction` in `balanceService.js` (verified by unit/integration tests) ready to attach to a finalized refund endpoint.

---

### 7. Individual Page Footer Links (`Privacy`, `Support`, `Rules`, `Terms`)
- **Task / Section No.:** **Frontend Section 101** *(Page 50)*
- **What PDF Told Us to Build:** Compact footer with `Giveaway Home`, `Rules`, `Terms`, `Privacy`, `Support`, and `"Have questions? Contact VELOOP Rewards support."`
- **What Is NOT Mentioned Anywhere After That:**
  - No Privacy Policy copy or `/privacy` route, and no support portal URL, support email address, or help-desk widget.
- **How We Handled It:** Linked `Rules & Terms` (`#terms-conditions`) and `Privacy` (`#important-info-heading`) to on-page sections and `Support` to Home `/` so no dead links exist (`GiveawayDetailsPage.jsx`).

---

### 8. Entry Transaction History UI (`Giveaway Entry -250 VEs`)
- **Task / Section No.:** **Backend Section 67 & Backend Section 39** *(Pages 70, 81–82)*
- **What PDF Told Us to Build:** Section 67 states *"Every entry fee deduction should appear in the appropriate transaction history"* (`Giveaway Entry -250 VEs`, date).
- **What Is NOT Mentioned Anywhere After That:**
  - Backend Section 39 (*API Design*) does not list a `/transactions` endpoint, and Frontend Sections 1–103 contain **no UI screen, page, or drawer** where users view their transaction history table.
- **How We Handled It:** Implemented `GET /api/giveaways/my/transactions` on the backend (`participationController.js`) storing full `GiveawayEntryTransaction` ledger records (`balanceBefore`, `balanceAfter`, timestamps), ready for any future Wallet/History UI view.

---

### 9. Finalized Fraud Thresholds & Admin Review Workflow
- **Task / Section No.:** **Backend Section 23, 24, 26 & 27** *(Pages 63–66)*
- **What PDF Told Us to Build:** Track `deviceHash`, score risk `0–100` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), log `FraudEvent`, and handle same-device secondary accounts (*"flagged for review or rejected according to the platform's finalized policy"*).
- **What Is NOT Mentioned Anywhere After That:**
  - Whether a 2nd account on the same device should strictly hard-block on its own or stay soft-flagged for manual review in production.
  - How admins inspect, approve/unflag false-positive `FraudEvent` records, or handle user support appeals (zero Admin UI is specified).
- **How We Handled It:** Built a multi-signal scorer in `fraudService.js` (same-device multi-account + new account age `<24h` + repeated failed attempts + IP cluster + client tamper checks) so shared Wi-Fi IPs alone never auto-ban legitimate users, while critical abuse blocks safely and logs to `FraudEvent` + `/api/admin/giveaways/:id/overview`.

---

### 10. Automatic Draw Scheduler, Selection Weighting & Admin Dashboard UI
- **Task / Section No.:** **Backend Section 30, 31, 32, 33 & 48–49** *(Pages 66–68, 74–75)*
- **What PDF Told Us to Build:** Backend-controlled winner selection after giveaway ends, enforcing `winnerCount` per prize (`winnerCount = 1` for iPhone) and protected admin actions.
- **What Is NOT Mentioned Anywhere After That:**
  - No Admin Dashboard frontend UI screens are designed in the PDF (neither routes nor wireframes).
  - Not stated whether winner selection triggers automatically via a scheduled cron job when `endAt` expires or only via manual Admin trigger, nor whether weighted tickets (if multi-entry is ever turned on) or uniform random per participant should be used.
- **How We Handled It:** Implemented RBAC-protected `/api/admin/*` routes (`adminGiveawayRoutes.js`) using cryptographic `crypto.randomInt` shuffle (`winnerService.js`) and `slotIndex` unique database guards, ready for both an Admin panel UI or a scheduled worker.

---

### 11. Post-Claim Physical Delivery, Gift Card Vendor API & Claim Expiry Automation
- **Task / Section No.:** **Frontend Section 32 & Backend Section 35–38** *(Pages 17–18, 68–69)*
- **What PDF Told Us to Build:** Validate and store `PrizeClaim` (`PHYSICAL` address vs `GIFT_CARD` email) and support states `Not Submitted → Submitted → Processing → Completed / Expired`.
- **What Is NOT Mentioned Anywhere After That:**
  - Actual post-claim fulfillment integrations: Amazon Gift Card vendor API / voucher code generator, physical shipping courier tracking IDs/webhooks, email/SMS status notifications to the winner, KMS field-level encryption requirements, or an automated cron job marking unclaimed winners as `EXPIRED` in the database after 7 days.
- **How We Handled It:** Enforced strict PII isolation (claims never appear in public endpoints or logs), dynamic server-side `EXPIRED` deadline detection in `GET /api/giveaways/:id/my-claim`, and `PATCH /api/admin/claims/:claimId/status` for fulfillment progression (`claimService.js`).

---

### 12. Official VELOOP Brand SVG Logo & Live Production Hosting URLs
- **Task / Section No.:** **Frontend Section 1–2, 73–74 & Backend Section 71** *(Pages 1–2, 33–34, 85)*
- **What PDF Told Us to Build:** Create a VELOOP-branded platform using Drive assets/references and submit live hosted Frontend (Vercel/Netlify) and Backend API URLs.
- **What Is NOT Mentioned Anywhere After That:**
  - The Drive folder contained 9 prize/hero/ticket PNGs and 2 reference UI layouts, **but no standalone VELOOP official SVG/PNG brand logo file**.
  - Live deployment account credentials/URLs are external to the codebase until deployed by the developer on Render/Vercel.
- **How We Handled It:** Designed a crisp VELOOP Rewards (`VR`) emblem alongside all 9 official Drive PNGs, and added production blueprints ([frontend/vercel.json](./frontend/vercel.json) and [render.yaml](./render.yaml)) + deployment steps in [README.md](./README.md).
