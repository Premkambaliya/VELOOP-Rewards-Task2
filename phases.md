# VELOOP Rewards – Complete Giveaway System Implementation Plan (8 Phases)

> **Source:** VELOOP Rewards – Giveaway Section (Frontend Development + Backend Development & Fraud Protection Specification, 88 Pages)  
> **Core Principle:** Build a production-grade, trustworthy, fintech-inspired reward experience — **never** cheap/casino-like, and with **zero trust** in client-side values once the backend is connected.  
> **Estimated Timeline:** 20–24 Days (~2.5–3 days per phase, each phase producing a standalone, working, testable milestone).

---

## Reference & Asset Links (From Brief)

- **Assets Folder:** https://drive.google.com/drive/folders/1CgffcCUUo89deG8xR8grzmy4rEidNPl_?usp=sharing
- **Reference Designs:** https://drive.google.com/drive/folders/1G3LIdcgKUJmy9mPcD0QuMDcj3vsT4hyi?usp=sharing
- **Rule:** Use reference images for composition, typography hierarchy, and visual quality—**do not clone them**. Build a VELOOP-branded implementation.

---

## Recommended Tech Stack

### 1. Frontend Stack
| Layer | Technology | Status | Why Use It |
| :--- | :--- | :--- | :--- |
| **Core Framework** | **React.js (18+) + Vite** | Required | Fast HMR, modern ES modules, clean production builds. |
| **Routing** | **React Router DOM (`react-router-dom`)** | Essential | Required for dedicated `/giveaway/:slug` details pages and `/login` redirects. |
| **Styling & Layout** | **Bootstrap 5 + CSS Modules (`.module.css`)** | Required | Bootstrap provides responsive grids (`320px+` to `1920px+`) and accessible primitives; CSS Modules keep custom fintech styling scoped without global leaks. |
| **State & Hooks** | **React Hooks (`useState`, `useEffect`, `useMemo`, `useContext`, custom hooks)** | Required | Clean separation of UI presentation from API/data state. |
| **Icons** | **Lucide React (`lucide-react`)** + optional **React Icons** | Allowed & Recommended | Crisp, consistent, fintech-style vector icons (`lucide-react` is lightweight and tree-shakeable). |
| **Animations** | **Framer Motion (`framer-motion`)** + CSS transitions | Allowed & Recommended | Smooth, restrained animations for hero micro-interactions, modals, tab transitions, custom loader, and non-gambling winner reveal. |
| **HTTP Client** | **Axios** (or a typed `fetch` wrapper) | Recommended | Centralized interceptors for JWT `Authorization` headers, `Idempotency-Key` headers, and standardized error mapping. |
| **Device Signal** | **Web Crypto (`crypto.subtle`) + lightweight client signal helper** | Recommended | Generates a privacy-conscious `deviceHash` for backend fraud evaluation without collecting raw invasive PII. |

### 2. Backend & Database Stack
| Layer | Technology | Status | Why Use It |
| :--- | :--- | :--- | :--- |
| **Runtime & Server** | **Node.js (LTS 20+) + Express.js** | Required | Modular REST API with clean middleware pipeline (Auth -> Validation -> Rate Limit -> Fraud -> Service). |
| **Database & ODM** | **MongoDB (Atlas) + Mongoose** | Required | **Important:** MongoDB **multi-document transactions/sessions** require a Replica Set. Using **MongoDB Atlas** (even M0 free tier) gives replica-set transactions out of the box. |
| **Authentication** | **JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`** | Required | Supports access tokens + refresh token strategy (or integrates directly with VELOOP's existing auth middleware). |
| **Validation** | **Zod** (recommended) or Joi | Recommended | Strict schema validation for `/join`, `/claim`, and `/admin` payloads with clean error extraction. |
| **Security & Hardening** | **`helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`** | Recommended | Enforces security headers, strict `CLIENT_URL` CORS allowlist (never `cors(*)`), rate limiting on `/join`, `/claim`, `/login`, and NoSQL injection protection. |
| **Logging & IDs** | **`pino` (or `winston`) + `morgan` + `crypto.randomUUID()`** | Recommended | Structured JSON audit logs, request tracing IDs, and unique transaction/idempotency identifiers. |

### 3. Testing, Tooling & Deployment Stack
- **Testing:** **Vitest + Supertest** (backend API, concurrency/race-condition, and security tamper tests) + **Vitest + React Testing Library** (frontend state & component tests).
- **Version Control:** **Git & GitHub** (with `.env.example`, strict `.gitignore` excluding `node_modules/`, `.env`, `dist/`).
- **Deployment:** **Vercel** (Frontend — explicitly recommended in brief), **Render / Railway** (Backend Express API), **MongoDB Atlas** (Database).

---

## Architecture Blueprint (Target Structure)

### Frontend (`frontend/src/`)
```text
src/
├── components/
│   ├── GiveawayHero/
│   ├── GiveawayStats/
│   ├── PrizeCard/
│   ├── FeaturedGiveaways/
│   ├── HowToParticipate/
│   ├── WinnerSlider/
│   ├── WinnersTabs/
│   ├── WinnerCard/
│   ├── PreviousWinnerCard/
│   ├── PrizeClaimModal/
│   ├── GiveawayRules/
│   ├── FAQ/
│   ├── TrustSection/
│   ├── Countdown/
│   ├── GiveawayLoader/          # Custom VELOOP-themed loader (mandatory)
│   └── EntryConfirmModal/       # Confirmation modal with balance preview
├── pages/
│   ├── Giveaway/                # Main Giveaway Home Page
│   ├── GiveawayDetails/         # Dedicated /giveaway/:slug Page
│   └── LoginPlaceholder/        # Simulated /login redirect target (until integrated)
├── services/
│   └── giveawayApi.js           # API-shaped service (mock in Phases 1–4, live HTTP in Phase 7)
├── context/
│   └── GiveawayContext.jsx      # User session, balances (VEs/SVEs/Tokens), demo state switcher
├── data/
│   └── giveawayData.js          # Structured mock API payloads & prize configurations
├── utils/
│   ├── prizeHelpers.js          # Reusable prize-type & currency formatting logic
│   └── deviceHash.js            # Privacy-conscious client hash helper
├── assets/
└── styles/
    └── tokens.css               # VELOOP fintech color palette, spacing, typography
```

### Backend (`backend/src/`)
```text
backend/
├── src/
│   ├── controllers/
│   │   ├── giveawayController.js
│   │   ├── participationController.js
│   │   ├── winnerController.js
│   │   ├── claimController.js
│   │   └── adminGiveawayController.js
│   ├── models/
│   │   ├── Giveaway.js
│   │   ├── Prize.js
│   │   ├── GiveawayParticipation.js
│   │   ├── GiveawayEntryTransaction.js
│   │   ├── GiveawayWinner.js
│   │   ├── PrizeClaim.js
│   │   ├── FraudEvent.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── giveawayRoutes.js
│   │   ├── participationRoutes.js
│   │   ├── winnerRoutes.js
│   │   ├── claimRoutes.js
│   │   └── adminGiveawayRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── adminMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   ├── validationMiddleware.js
│   │   ├── idempotencyMiddleware.js
│   │   ├── fraudMiddleware.js
│   │   └── errorMiddleware.js
│   ├── services/
│   │   ├── giveawayService.js
│   │   ├── participationService.js
│   │   ├── balanceService.js
│   │   ├── fraudService.js
│   │   ├── winnerService.js
│   │   ├── claimService.js
│   │   └── auditService.js
│   ├── utils/
│   ├── validators/
│   ├── config/
│   └── app.js
└── server.js
```

---

## The 8 Development Phases

Each phase is self-contained, builds cleanly on the previous one, and results in a **working, testable application** at the end of the phase.

---

### Phase 1: Project Setup, Design System, Data Model & Giveaway Hero Foundation
**Goal:** Establish the React + Vite + Bootstrap + CSS Modules project, download and organize provided assets, define the API-ready mock data structure, and build a working top-of-page Giveaway experience.

#### Tasks & Features
1. **Asset & Reference Audit:**
   - Download assets and reference images from the provided Google Drive folders.
   - Optimize images (WebP/compressed PNG) into `src/assets/` and define visual direction (fintech-inspired, trustworthy, subtle glow/motion—no casino/neon clutter).
2. **Project Initialization:**
   - Scaffold `frontend/` with Vite + React, install `bootstrap`, `lucide-react`, `framer-motion`, `react-router-dom`.
   - Set up `styles/tokens.css` (brand colors, typography hierarchy, surface elevations, accessible contrast ratios) and base Bootstrap overrides.
3. **API-Shaped Mock Data & Reusable Helpers (`src/data/giveawayData.js`, `src/utils/prizeHelpers.js`):**
   - Model the exact API response structure (`id`, `slug`, `title`, `status`, `startDate`, `endDate`, `participants`, `prizes[]`, `rules`, `eligibility`).
   - Configure all 6 required prizes with exact joining fees & currencies in structured data (no hardcoded `if (prize === "Amazon")` logic):
     - `iPhone 15 Pro` — `250 VEs`, `winnerCount: 1`, `type: "PHYSICAL"`
     - `Apple Watch` — `200 VEs`, `winnerCount: 3`, `type: "PHYSICAL"`
     - `AirPods Pro` — `500 SVEs`, `winnerCount: 5`, `type: "PHYSICAL"`
     - `₹2,000 Amazon Voucher` — `500 VEs`, `winnerCount: 10`, `type: "GIFT_CARD"`
     - `₹500 Amazon Voucher` — `300 VEs`, `winnerCount: 10`, `type: "GIFT_CARD"`
     - `₹20 Voucher` — `2,000 Tokens`, `winnerCount: 25`, `type: "DIGITAL"` / `GIFT_CARD`
   - Define prize-type configuration map (`PHYSICAL`, `GIFT_CARD`, `DIGITAL`) and currency validation helpers.
4. **Core Top-of-Page Components:**
   - `GiveawayHero`: Exclusive Giveaway badge, main headline, supporting copy, state-aware primary CTA, and multi-layered hero illustration (gift box, smartphone, coins, trophy, reward ticket) with restrained hover/parallax/glow animations.
   - `GiveawayStats`: 4 key metrics (`24 Active Giveaways`, `8.5K+ Participants`, `1.2K+ Prizes Won`, `Ends In`). Clearly marked internally as development dummy data.
   - `Countdown`: Live `DD : HH : MM : SS` countdown timer that ticks every second and transitions cleanly at zero.
   - `HowToParticipate` & `EntrySystem`: Visual 4-step timeline (`01 Sign Up / Login` -> `02 Complete Tasks` -> `03 Earn Entries` -> `04 Win Rewards`) + `Your Entries` progress indicator.

#### Phase 1 Definition of Done (Working Check)
- App runs locally via `npm run dev` with zero console errors.
- Hero, Stats, Live Countdown, and How-To-Participate sections render cleanly and react to mock data.

**Phase 1 Output Preview:**
![Phase 1 Giveaway Hero and Stats](./docs/screenshots/01-desktop-hero-and-stats.png)

---

### Phase 2: Prize Showcase, Trust, Rules, FAQ & Complete Responsive Main Page
**Goal:** Complete the entire Main Giveaway Page with interactive prize cards, trust-building sections, all 7 user/giveaway states, and full responsiveness across Mobile (`320px+`), Tablet (`768px+`), Laptop (`1024px+`), Desktop (`1440px+`), and Large Screens (`1920px+`).

#### Tasks & Features
1. **Interactive Prize Showcase (`FeaturedGiveaways` & `PrizeCard`):**
   - Display prize position (`1st Prize`, `2nd Prize`, `3rd Prize`, `Lucky Draw`), prize image, name, short description, participant count, remaining time, entry requirement (`250 VEs`, `500 SVEs`, etc.), and `Join Now →` button.
   - Subtle interactive hover/focus states (elevation, border highlight, gentle image motion, shadow transition).
   - Clicking `Join Now →` navigates to `/giveaway/:slug` (linked in Phase 3; route stubbed cleanly in Phase 2).
2. **Trust, Rules & FAQ Sections:**
   - `TrustSection`: 4 pillars (*100% Transparent*, *Secure*, *Fair Participation*, *Reward Transparency*—avoiding unverified "100% guaranteed" claims).
   - `GiveawayRules`: Visually scannable *Giveaway Rules & Guidelines* (eligibility, participation requirements, entry rules, winner selection, claim period, disqualification, fraud/abuse policy).
   - `FAQ`: Expandable accordion answering the 7 core user questions (*How do I participate?*, *How are winners selected?*, *When are winners announced?*, *What happens if I win?*, *How do I claim my prize?*, *Can I participate in multiple giveaways?*, *What happens after the giveaway ends?*).
3. **Giveaway Status & State Management (`GiveawayContext`):**
   - Support all 3 giveaway states (`ACTIVE`, `ENDED`, `UPCOMING`) and all 7 user states (`Visitor`, `Logged-in Not Participating`, `Logged-in Participant`, `Winner`, `Non-Winner`, `Ended`, `Upcoming`).
   - Add a clean **Demo State Switcher** (dev-only floating panel) so reviewers can test every state (`ACTIVE`/`ENDED`/`UPCOMING`, Logged-out/In, Sufficient/Insufficient Balance, Winner/Non-Winner) immediately.
   - Build proper **Empty States** (*No Current Giveaway*, *No Active Participation*), **Skeleton Loaders**, and **Error/Retry State**.
4. **Responsive Layout Adaptation (Not Just Shrinking):**
   - **Mobile (`320px+`):** Stacked hero, horizontal scroll/carousel for prize cards, 2-column or stacked stats, easily reachable CTAs.
   - **Tablet (`768px+`):** Balanced 2-column prize grid (`2x2`).
   - **Desktop (`1440px+` / `1920px+`):** Full multi-section fintech composition with comfortable max-width container and compact footer.

#### Phase 2 Definition of Done (Working Check)
- Complete Main Giveaway Page works smoothly across `320px`, `768px`, `1024px`, `1440px`, and `1920px`.
- Toggling any giveaway status or user state updates CTAs, badges, and empty/error states accurately.

**Phase 2 Output Preview (Desktop & Mobile):**
![Phase 2 Featured Giveaways Grid](./docs/screenshots/02-featured-giveaways.png)

![Phase 2 Mobile Responsive Hero](./docs/screenshots/07-mobile-responsive.png)

---

### Phase 3: Dedicated Individual Giveaway Details Pages & Participation Flow
**Goal:** Implement the mandatory dedicated `/giveaway/:slug` details pages so every `"Join Now"` click routes to a transparent pre-join review, balance verification, confirmation modal, and join flow.

#### Tasks & Features
1. **Routing & Navigation:**
   - Configure React Router routes for `/` (Main Giveaway Page), `/giveaway/:slug` (Individual Giveaway Details Page for `iphone-15-pro`, `apple-watch`, `airpods`, `amazon-2000`, `amazon-500`, `amazon-20`, plus fallback 404/not-found), and `/login` (demo login page).
   - **Mandatory Rule:** Every `"Join Now"` button on the main page navigates to `/giveaway/:slug`; it **never** joins directly.
   - Dedicated header navbar with visible back button (`← Giveaway Home` on desktop/tablet, `← Giveaway` on mobile).
2. **Individual Page Hero & Prize Information Card:**
   - Prize-specific header visuals (prize asset + subtle background shapes/soft lighting), badge, title (`Win an iPhone 15 Pro`), status dot (`GIVEAWAY LIVE`), live countdown.
   - Prize Info Card: Winner count, participant count, remaining time, **unmistakable Entry Fee & Currency** (`250 VEs`, `500 SVEs`, `2,000 Tokens`).
3. **Balance Verification & Currency-Specific Validation:**
   - Compare user's mock wallet balance for the **exact required currency** (`VEs`, `SVEs`, or `Tokens`):
     - Sufficient: `Your Balance: 350 VEs` -> `✓ You have enough VEs` -> `[ Join Giveaway – 250 VEs ]`.
     - Insufficient: `Your Balance: 120 VEs` -> `Insufficient VEs (You need 130 more VEs)` -> CTA transforms to `[ Earn More VEs → ]` (disabled from joining).
   - Visitor (Not Logged In): Clicking Join shows *Login Required* prompt (`[ Login ]` / `[ Create Account ]`) redirecting to `/login`.
4. **Entry Fee Confirmation Modal & Post-Join States:**
   - Clicking `[ Join Giveaway – 250 VEs ]` opens `EntryFeeConfirmationModal` (does NOT join immediately).
   - Modal dynamically adapts currency (`VEs` / `SVEs` / `Tokens`), showing: Prize, Entry Fee, Current Balance, Balance After Joining, rules acknowledgement, `[ Cancel ]` and `[ Confirm & Join ]`.
   - Upon confirmation: button enters loading state (`Joining Giveaway...`), records participation, deducts mock balance, and shows `SuccessfulJoinState` (`You're In!` with subtle celebration animation).
   - Subsequent visits show `AlreadyJoinedState` (`✓ You're Already Participating` — blocks duplicate entries).
5. **Informational Sections on Individual Page:**
   - **How This Giveaway Works:** 7-step visual timeline (`01 Review` -> `07 Winner claims prize`).
   - **About the Prize:** Product image, description, defined prize value, winner count, delivery/claim type summary.
   - **Terms & Conditions & Participation Rules:** Eligibility, entry requirement, duration, winner selection, claim deadline, disqualification, clearly marked placeholder text for unfinalized refund/re-entry rules.
   - **Important Information:** Expandable accordion covering all 10 key policy bullets + compact footer (*Have questions? Contact VELOOP Rewards support*).

#### Phase 3 Definition of Done (Working Check)
- Clicking any prize card on `/` opens its unique `/giveaway/:slug` page.
- Visitor redirect, insufficient balance block, currency-accurate confirmation modal, balance deduction, success state, and duplicate-join lock all work cleanly.

**Phase 3 Output Preview (Individual Details & Confirmation Modal):**
![Phase 3 Individual Giveaway Details Page](./docs/screenshots/03-individual-giveaway-details.png)

![Phase 3 Entry Fee Confirmation Modal](./docs/screenshots/04-entry-confirm-modal.png)

---

### Phase 4: Winners Ecosystem, Lifecycle Transitions, Dynamic Claim Modal & Frontend Polish
**Goal:** Build the social-proof winner slider, Winners / Previous Winners tabs with strict lifecycle accuracy, winner-matched dynamic claim modals, accessibility, and production build readiness for the frontend.

#### Tasks & Features
1. **Winner Announcement Slider (`WinnerSlider`):**
   - Horizontal auto-rotating banner (`User VE****72 won an iPhone 15 Pro`, etc.) with smooth transitions, pause-on-hover, mobile readability, masked IDs only (zero PII), and internal mock/demo labeling.
2. **Winners & Previous Winners Tabs (`WinnersTabs`, `WinnerCard`, `PreviousWinnerCard`):**
   - **`Winners` Tab:**
     - If current giveaway is `ACTIVE`: explicitly display *"Giveaway is still live — Winners will be announced after the giveaway ends"* (never falsely show winners for an active giveaway).
     - If `ENDED`: run a controlled, polished (non-gambling) reveal state (`Giveaway Ended` -> `Selecting Winners...` -> `Winner Revealed`) and display configured winner cards (`1` iPhone winner, `3` Apple Watch winners, `5` AirPods winners, etc.) with masked IDs (`VE****42`).
   - **`Previous Winners` Tab:**
     - Display historical completed giveaways (e.g., *August Reward Rush*, *Summer Rewards*) with masked ID, prize, giveaway name, date, prize category, and winner status.
     - Support lifecycle transition where ending an active giveaway and starting a new one preserves old winners under `Previous Winners`.
     - Include *No Previous Winners* empty state.
3. **Winner Detection, Non-Winner View & Dynamic Claim System (`PrizeClaimModal`):**
   - Match `currentUserId === winner.userId` (mocked via Demo Switcher in Phase 4).
   - **Non-Winners:** Never see or access the claim form; instead see *"Didn't win this time? Keep participating for the next giveaway"* + `[Explore Next Giveaway →]`.
   - **Winners:** See personalized *Congratulations!* banner -> Winner Verification summary (Prize, Giveaway name, `Winner ✓`, `Claim within: 7 days`) -> `[Claim Your Prize]` button.
   - **Type-Driven Claim Modal:** Uses prize `type` configuration (no hardcoded `if prize === "Amazon"`):
     - `PHYSICAL`: Full Name, Phone Number, Complete Address, City, State, PIN Code (with client validation).
     - `GIFT_CARD`: Email Address **only** (never asks for physical address).
     - `DIGITAL`: Digital delivery email/account confirmation.
   - Support all 5 claim states (`Not Submitted`, `Submitted`, `Processing`, `Completed`, `Expired`).
4. **Frontend Quality, Accessibility & Performance Pass:**
   - Keyboard navigation, visible focus rings, `aria-label`s, `Esc`/backdrop modal closing, accessible tab roles, `alt` tags, lazy-loaded routes/images, and `npm run build` verification with zero console errors.

#### Phase 4 Definition of Done (Working Check)
- Complete frontend works standalone end-to-end across all 7 user states, both claim modal types, winner/previous-winner tabs, and passes `npm run build`.

**Phase 4 Output Preview (Winner Verification, Claim Modal & Winners Tab):**
![Phase 4 Winner Claim Area](./docs/screenshots/05-winner-claim-and-winners.png)

![Phase 4 Physical Prize Claim Modal](./docs/screenshots/06-prize-claim-modal.png)

![Phase 4 Winners Tab](./docs/screenshots/08-winners-tab.png)

---

### Phase 5: Backend Foundation, MongoDB Schemas, Auth & Authoritative Read APIs
**Goal:** Stand up the modular Node.js + Express + MongoDB backend as the single source of truth for giveaways, prizes, balances, and auth.

#### Tasks & Features
1. **Backend Project Setup & Security Baseline:**
   - Initialize `backend/` (`express`, `mongoose`, `dotenv`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `zod`, `jsonwebtoken`, `bcryptjs`, `pino`).
   - Configure `.env` and commit `.env.example` (`MONGO_URI`, `JWT_SECRET`, `REFRESH_SECRET`, `CLIENT_URL`, `PORT`).
   - Set up strict CORS (origin from `CLIENT_URL` only), security headers, JSON payload size limits, and centralized `errorMiddleware.js`.
2. **Database Models (Mongoose Schemas + Indexes):**
   - `Giveaway` (`id`/`slug`, `title`, `description`, `status`: `UPCOMING | ACTIVE | ENDED | ARCHIVED`, `startAt`, `endAt`, `rules`, `eligibility`, `participationSettings`, `timestamps`).
   - `Prize` (`giveawayId`, `name`, `slug`, `position`, `image`, `description`, `type`: `PHYSICAL | GIFT_CARD | DIGITAL`, `currency`: `VEs | SVEs | Tokens`, `entryFee`, `winnerCount`, `claimDeadlineDays`).
   - `GiveawayParticipation` (`userId`, `giveawayId`, `prizeId`, `entryCurrency`, `entryAmount`, `deviceHash`, `status`, `joinedAt`, `transactionId`) with **mandatory compound unique index `{ userId: 1, giveawayId: 1 }`** (or `{ userId: 1, giveawayId: 1, prizeId: 1 }` if each prize item is its own giveaway event—align with `Giveaway` slug structure!).
   - `GiveawayEntryTransaction` (`userId`, `giveawayId`, `prizeId`, `currency`, `amount`, `type`: `ENTRY | REVERSAL`, `status`: `PENDING | SUCCESS | FAILED | REVERSED`, `balanceBefore`, `balanceAfter`, `transactionId`, `idempotencyKey`, `createdAt`).
   - `GiveawayWinner` (`giveawayId`, `prizeId`, `userId`, `maskedUserId`, `selectionMethod`, `selectedAt`, `status`) with unique protection against accidental duplicate winner rows.
   - `PrizeClaim` (`giveawayId`, `prizeId`, `winnerId`, `userId`, `prizeType`, `fulfillmentDetails`, `status`: `SUBMITTED | PROCESSING | COMPLETED | EXPIRED`, `submittedAt`).
   - `FraudEvent` (`userId`, `giveawayId`, `deviceHash`, `ipAddress`, `riskScore`, `classification`, `reason`, `signals[]`, `action`: `ALLOWED | FLAGGED | BLOCKED`, `createdAt`).
   - `AuditLog` (`userId`, `action`, `giveawayId`, `amount`, `currency`, `result`, `requestId`, `metadata`, `createdAt`).
   - `User` / `Wallet` model (supporting `VEs`, `SVEs`, `Tokens` balances, `role`: `user | admin`, `accountCreatedAt`) — or adapter connecting to existing VELOOP user collection.
3. **Authentication & Seed Data:**
   - Implement `authMiddleware.js` (verifies JWT, attaches `req.user = { id, role }`, never reads `userId` from body) + `adminMiddleware.js` + `/api/auth/login` & `/api/auth/refresh` (for standalone testing/integration).
   - Create `seed.js` script to populate realistic active, upcoming, and archived giveaways, all 6 prize tiers, sample previous winners, and test user accounts (normal user, low-balance user, winner user, admin user).
4. **Authoritative Read Endpoints:**
   - `GET /api/giveaways/current` (returns active/upcoming giveaways + server timestamp `serverTime` + user balances if logged in).
   - `GET /api/giveaways/:id` (by ID or slug — returns authoritative status computed/validated against server time).
   - `GET /api/giveaways/previous` & `GET /api/giveaways/previous/winners` (returns masked winner info only—zero PII).
   - `GET /api/giveaways/:id/winners` (returns empty/pending notice if `ACTIVE`, masked winners if `ENDED`/`ARCHIVED`).
   - `GET /api/giveaways/:id/my-status` (authenticated user's participation status, entries, and winner/claim status).

#### Phase 5 Definition of Done (Working Check) ✅
- `npm run dev` connects to MongoDB Atlas, `seed.js` populates collections cleanly, and all `GET` endpoints return real DB records with masked winner IDs and JWT protection on `my-status` (7/7 tests passing).

---

### Phase 6: Atomic Participation Engine, Transactions & Fraud Protection Layer
**Goal:** Implement the zero-trust `POST /api/giveaways/:id/join` pipeline with MongoDB ACID transactions, idempotency, race-condition protection, fraud risk scoring, and audit logging.

#### Tasks & Features
1. **Zero-Trust Participation Validation (`participationService.js`):**
   - Ignore any `amount`, `currency`, `userId`, `balance`, or `status` sent in request body; read only `giveawayId` (and optional `prizeId` if sub-prize) + authenticated `req.user.id`.
   - Enforce server-side checks in strict order:
     1. Giveaway exists (`GIVEAWAY_NOT_FOUND`).
     2. Authoritative status is `ACTIVE` and server time `startAt <= now <= endAt` (`GIVEAWAY_NOT_ACTIVE` / `GIVEAWAY_ENDED`).
     3. User eligibility & no existing participation (`ALREADY_PARTICIPATING`).
     4. Authoritative entry fee & currency read from DB (`VEs`, `SVEs`, or `Tokens`).
     5. User wallet has sufficient balance in the **exact required currency** (`INSUFFICIENT_VE_BALANCE`, `INSUFFICIENT_SVE_BALANCE`, `INSUFFICIENT_TOKEN_BALANCE`).
2. **Idempotency & Race Condition Protection:**
   - Implement `idempotencyMiddleware.js` checking an `Idempotency-Key` header (stored in DB/cache with response replay) so rapid double-clicks return the original result without double charging.
   - Wrap participation inside a **MongoDB `mongoose.startSession()` transaction**:
     1. Conditional atomic wallet debit (`{ _id: userId, [currencyField]: { $gte: entryFee } }`, `$inc: { [currencyField]: -entryFee }`).
     2. Insert `GiveawayParticipation` (protected by compound unique index `{ userId: 1, giveawayId: 1 }`).
     3. Insert `GiveawayEntryTransaction` (`balanceBefore`, `balanceAfter`, `status: "SUCCESS"`, `type: "ENTRY"`).
     4. Commit transaction; on any failure (including duplicate key `E11000`), abort transaction cleanly so zero partial writes occur, and map `E11000` to friendly `ALREADY_PARTICIPATING`.
3. **Fraud Protection Layer (`fraudMiddleware.js` & `fraudService.js`):**
   - Extract privacy-conscious signals: `deviceHash`, IP address, session info, request frequency, account age, recent failed attempts, and `GiveawayParticipation` device-reuse count for the same `giveawayId`.
   - Calculate `riskScore (0–100)`:
     - `0–29 LOW` -> Allow
     - `30–59 MEDIUM` -> Allow + log signal
     - `60–79 HIGH` -> Flag for review (`FraudEvent` created) / policy check
     - `80–100 CRITICAL` -> Block (`SUSPICIOUS_ACTIVITY` / `PARTICIPATION_BLOCKED`) — **never** deduct balance or create participation!
   - **Rule:** Never auto-ban solely on shared Wi-Fi/IP; combine multiple signals.
   - Never leak fraud-scoring rules in API error responses.
4. **Rate Limiting & Audit Logging:**
   - Apply strict `express-rate-limit` on `POST /join`, `POST /claim`, and `POST /login` returning friendly `RATE_LIMITED` JSON responses.
   - Persist `AuditLog` entries for `JOIN_GIVEAWAY`, `ENTRY_FEE_DEDUCTED`, `JOIN_REJECTED`, `DUPLICATE_ATTEMPT`, and `FRAUD_FLAGGED`.
   - Include transaction schema support for `REVERSAL` compensating entries (never deleting financial records).

#### Phase 6 Definition of Done (Working Check) ✅
- Parallel simultaneous `POST /join` requests (e.g. `Promise.all` with 5 concurrent calls) create **exactly 1 participation** and **1 deduction**.
- Tampered requests (`amount: 1`, swapped `currency`, spoofed `userId`, ended giveaway) are rejected with proper error codes and logged in `AuditLog`/`FraudEvent` (8/8 Phase 6 tests + 7/7 Phase 5 tests passing).

---

### Phase 7: Winner Selection, Protected Prize Claims, Admin APIs & Full-Stack Integration
**Goal:** Complete backend winner selection, protected claim processing, admin controls, and connect the React frontend to the live Express API—eliminating all mock data fallbacks.

#### Tasks & Features
1. **Backend Winner Selection & Integrity (`winnerService.js`):**
   - Select winners server-side only after giveaway ends (`now > endAt` or admin finalize).
   - Enforce exact `winnerCount` per prize (`winnerCount = 1` for iPhone 15 Pro; configurable `3`, `5`, `10` for others) using atomic/transactional guards so concurrent calls cannot create extra winners.
   - Exclude blocked/fraud-flagged participations from winner eligibility.
   - Record `selectionMethod`, `selectedAt`, `GiveawayWinner`, and `AuditLog` (`WINNER_SELECTED`), keeping old winners tied to their original `giveawayId` for historical integrity.
2. **Protected Prize Claim API (`claimController.js` & `claimService.js`):**
   - `POST /api/giveaways/:id/claim`:
     - Verify `req.user.id === winner.userId` (ignore any `winnerId` or `type` sent by client).
     - Resolve prize & `prize.type` from DB (`PHYSICAL`, `GIFT_CARD`, `DIGITAL`).
     - Validate physical fields (`fullName`, `phone`, `address`, `city`, `state`, `pinCode`) for `PHYSICAL`, or `email` for `GIFT_CARD`.
     - Prevent duplicate claims or expired-window claims (`CLAIM_NOT_ALLOWED`).
     - Log `CLAIM_SUBMITTED` in `AuditLog`; **never** include sensitive claim PII in public winner lists or logs.
   - `GET /api/giveaways/:id/my-claim`: returns claim status (`Not Submitted` / `Submitted` / `Processing` / `Completed` / `Expired`) for the authenticated winner only.
3. **Protected Admin Endpoints (`adminGiveawayController.js`):**
   - Guarded by `authMiddleware` + `adminMiddleware` + Zod validation:
     - Create/update giveaway & prize configurations.
     - Transition giveaway status (`UPCOMING -> ACTIVE -> ENDED -> ARCHIVED`).
     - Trigger/finalize winner selection.
     - View participations/fraud events & update prize claim status (`PROCESSING -> COMPLETED`).
4. **Frontend-Backend Integration & Custom VELOOP Loader:**
   - Replace mock data calls in `src/services/giveawayApi.js` with live Axios calls to `/api/giveaways/...`, passing JWT tokens and generated `Idempotency-Key` + `deviceHash`.
   - Build and wire the **Mandatory Custom VELOOP Giveaway Loader** (`GiveawayLoader` — animated gift box/reward progress ring + rotating messages like *"Preparing today's rewards..."*, *"Checking active giveaways..."*, *"Loading available prizes..."*, *"Bringing your rewards closer..."*) — **no generic Bootstrap spinner**.
   - Map all backend error codes (`INSUFFICIENT_VE_BALANCE`, `ALREADY_PARTICIPATING`, `GIVEAWAY_ENDED`, `SUSPICIOUS_ACTIVITY`, `RATE_LIMITED`, etc.) to friendly UI messages.
   - **Strict Rule:** Remove silent fallbacks to fake data! If the API fails, render `"Unable to load giveaway"` + `[Try Again]`.

#### Phase 7 Definition of Done (Working Check) ✅
- Full user journey runs end-to-end against live MongoDB: Load with custom VELOOP loader -> Browse `/giveaway/:slug` (with one-entry-per-event guards across sibling prizes) -> Confirm & Join -> Atomic balance deduction -> Giveaway Ends (`ENDED` prioritized over `UPCOMING` on `/current`) -> Admin selects winners -> Winner sees `WinnerSlider` / `WinnersTabs` (`matchedWinnerId`) & Claim Modal and submits shipping/email -> Non-winner sees non-winner state.
- Root-safe `backend/.env` path loading and backend-aware `DemoStateSwitcher` verified alongside live MongoDB Atlas API probes (**20/20 backend tests + `vite build` passing**).

---

### Phase 8: End-to-End Testing, Security Audit, Screenshots, Documentation & Deployment
**Goal:** Verify every requirement from both Frontend and Backend checklists, document the system professionally, capture all required screenshots, and deploy live.

#### Tasks & Features
1. **Automated & Manual Verification (Checklist Audit):**
   - **Normal & Edge Flows:** Valid join, insufficient balance across `VEs`/`SVEs`/`Tokens`, upcoming/ended/archived giveaway states, new giveaway after previous ends (new participation allowed, old winners moved to Previous Winners).
   - **Concurrency & Idempotency:** Rapid multi-clicks & simultaneous `POST /join` calls -> 1 participation, 1 deduction.
   - **Security & Tamper Tests:** Unauthenticated join/claim, modified `userId`, modified `amount=1`, currency swap (`Tokens -> VEs`), modified `winnerId`, replayed requests, rate-limit exhaustion, suspicious device triggers, non-winner claim rejection, admin route access as regular user.
   - **UI/UX Audit:** Desktop/Tablet/Mobile responsiveness, keyboard accessibility, zero console errors, production build (`vite build`).
2. **Required Screenshots Capture:**
   - Desktop (`1440px+`), Tablet (`768px`), Mobile (`320px–390px`)
   - Active Giveaway, Ended Giveaway, Upcoming Giveaway
   - Winners Tab, Previous Winners Tab
   - Physical Prize Claim Modal, Amazon Gift Card Claim Modal, Non-Winner State
3. **Complete Documentation (`README.md`):**
   - Include all 18 required frontend sections (Project Overview, Giveaway Concept, Features, Giveaway States, Winner System, Prize Claim System, Tech Stack, Installation, Development, Build, Folder Structure, Component Architecture, Responsive Design, Animation Details, Mock/Data Structure, Future Integration, Screenshots, Live Demo) **plus** complete **Backend API Documentation** (Endpoint, Method, Authentication, Request, Response, Error Codes).
4. **GitHub & Production Deployment:**
   - Verify `.gitignore` (no `node_modules`, `.env`, private keys, or build junk) and push clean repo to GitHub.
   - Deploy Backend API (Render/Railway) connected to MongoDB Atlas, set production environment variables (`CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, `REFRESH_SECRET`).
   - Deploy Frontend to **Vercel** pointing to the live Backend API URL and smoke-test every flow in production.

#### Phase 8 Definition of Done (Working Check) ✅
- Full backend test suite (`phase5.test.js`, `phase6.test.js`, `phase7.test.js`, `phase8.test.js`) passes **25/25 tests** covering atomic joins, concurrency races, idempotency, fraud protection, multi-currency balance checks (`VEs`/`SVEs`/`Tokens`), strict CORS/Helmet/NoSQL sanitization, rate limiting (`429 RATE_LIMITED`), winner selection bounds, protected claims, and multi-cycle giveaway continuity.
- Frontend production build (`npm --prefix frontend run build`) succeeds cleanly (`1998` modules).
- All 14 screenshots captured in `docs/screenshots/`, complete 19-section [README.md](./README.md) with Backend API Reference updated, production secret guard enabled in `backend/src/config/env.js`, and deployment configs added ([frontend/vercel.json](./frontend/vercel.json) + [render.yaml](./render.yaml)).
