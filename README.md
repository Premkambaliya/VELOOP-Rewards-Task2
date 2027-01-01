# VELOOP Rewards — Giveaway Section & Fraud-Protected Backend

A complete, fintech-inspired **VELOOP Rewards Giveaway Platform** featuring a responsive React + Vite frontend (Phases 1–4), a zero-trust Node.js + Express + MongoDB backend (Phases 5–7), and verified end-to-end security/lifecycle tests, API documentation, and deployment configurations (Phase 8 — see [phases.md](./phases.md)).

---

## 1. Project Overview
VELOOP Rewards Giveaways delivers a trustworthy, transparent, and engaging reward experience without cheap, noisy, or gambling-style visuals. Users inspect prizes, review exact entry costs (`VEs`, `SVEs`, `Tokens`) on dedicated prize pages, verify balances before confirming participation, track live countdowns, view privacy-masked winner announcements, and claim prizes through a type-driven fulfillment flow.

---

## 2. Giveaway Concept
- **Transparent Pre-Join Review:** Every `"Join Now"` button on the main page routes to a dedicated Individual Giveaway Details page (`/giveaway/:slug`) rather than auto-joining.
- **Multi-Currency Entry Model:** Supports `VEs`, `SVEs`, and `Tokens` configured per reward:
  - `iPhone 15 Pro` — `250 VEs` (1 Winner)
  - `Apple Watch Series 9` — `200 VEs` (3 Winners)
  - `AirPods Pro (2nd Gen)` — `500 SVEs` (5 Winners)
  - `₹2,000 Amazon Voucher` — `500 VEs` (10 Winners)
  - `₹500 Amazon Voucher` — `300 VEs` (10 Winners)
  - `₹20 Voucher` — `2,000 Tokens` (25 Winners)
- **Zero-Trust Architecture:** Frontend handles presentation and clear UX; Backend + MongoDB serve as the single source of truth.

---

## 3. Features
- **Hero Banner & Illustration:** VELOOP Rewards lockup, live wallet balance pill, official pedestal gift box & ticket artwork, restrained float motion, and state-aware CTAs.
- **Live Statistics & Countdown:** Auto-updating `Days : Hrs : Min : Sec` countdown synced with giveaway status.
- **Interactive Prize Showcase:** Category filters (`All Rewards`, `Tech Gadgets`, `Gift Vouchers`), participant & winner counts, currency balance eligibility tags, and responsive carousel/grids.
- **Dedicated Details Pages (`/giveaway/:slug`):** Back navigation, explicit entry fee card, currency-specific balance check, 7-step timeline, prize specifications, Terms & Conditions (with placeholder-marked refund policy), and expandable Important Information checklist.
- **Entry Confirmation & Login Flow:** Balance-after-joining preview modal (`EntryConfirmModal`), loading state (`Joining Giveaway...`), `You're In!` success view, duplicate-entry prevention, and `/login` redirect for visitors.
- **Winners Ecosystem:** Auto-rotating `WinnerSlider` (pauses on hover, masked IDs only), `Winners` & `Previous Winners` tabs, controlled non-gambling winner reveal, and non-winner isolation.
- **Dynamic Prize Claim Modal:** Type-driven forms (`PHYSICAL` shipping address vs `GIFT_CARD` email-only) with 5 claim lifecycle states.
- **Custom VELOOP Loader & States:** Branded orbital gift loader (`GiveawayLoader`), shimmer skeletons, empty states, and retryable error states.
- **Backend & Full-Stack Integration (Phases 5–7):** Express + Mongoose API with 10 collections/models, compound unique indexes (`{ userId, giveawayId }` and `{ giveawayId, prizeId, slotIndex }`), JWT auth (`/api/auth/register`, `/login`, `/refresh`, `/me`), MongoDB ACID session transactions on `POST /join`, `Idempotency-Key` & 5x concurrency protection, `0–100` Fraud Risk Scoring (`FraudEvent` + `AuditLog`), server-controlled winner selection, protected `POST /claim`, Admin RBAC (`/api/admin/*`), and live Frontend–Backend integration.

---

## 4. Giveaway States
The frontend and backend handle all giveaway lifecycle statuses and **7 user states**:

| State Type | Supported States |
| :--- | :--- |
| **Giveaway Lifecycle** | `ACTIVE` (live countdown & open entries), `ENDED` (entries locked, winner reveal), `UPCOMING` (`Next Giveaway Starts In 3 Days` + `Notify Me`), `ARCHIVED` (moved to Previous Winners) |
| **User States (7)** | `1. Visitor` (`Login to Participate`), `2. Logged-in Not Joined` (`Join Giveaway`), `3. Participant` (`You're Participating ✓`), `4. Winner` (`Claim Your Prize`), `5. Non-Winner` (`Better luck next time!`), `6. Giveaway Ended` (`View Winners`), `7. Upcoming` (`Notify Me`) |
| **UI Fetch States** | `LOADING` (Custom VELOOP Loader + Skeletons), `EMPTY` (`No Current Giveaway`, `No Previous Winners`, `No Active Participation`), `ERROR` (`Unable to load giveaway` + `Try Again`) |

---

## 5. Winner System
- **Strict Live Integrity:** Active giveaways never display premature winners (`Winners` tab states `"Giveaway is still live — Winners will be announced after the giveaway ends"`).
- **Privacy Masking:** Public winner lists and the horizontal slider expose only masked IDs (e.g., `VE****42`, `VE****25`), never email, phone, or address PII.
- **Configurable Distribution:** Enforces `1` winner for `iPhone 15 Pro` and configurable multi-winners (`3`, `5`, `10`, `25`) for secondary prizes.
- **Winner Matching & Lifecycle:** Matches `currentUserId === winner.userId` to surface the Winner Verification card; non-winners cannot access claim forms. Previous cycle winners remain preserved under `Previous Winners`.

---

## 6. Prize Claim System
Claim forms are driven strictly by `PRIZE_TYPE_CONFIG[prize.type]` (`PHYSICAL`, `GIFT_CARD`, `DIGITAL`):
- **Physical Prizes (`iPhone 15 Pro`, `Apple Watch Series 9`, `AirPods Pro`):** Collects & validates `Full Name`, `Phone Number`, `Complete Address`, `City`, `State`, and `PIN Code`.
- **Amazon Gift Cards / Digital Vouchers:** Collects & validates **Email Address only** (never asks for physical delivery address).
- **5 Claim Statuses:** `Not Submitted`, `Submitted` (`Claim Submitted ✓`), `Processing` (`Prize Verification In Progress`), `Completed` (`Prize Delivered ✓`), and `Expired` (`Claim Window Expired`).

---

## 7. Technology Stack
- **Frontend:** React 18, Vite 6, Bootstrap 5, CSS Modules (`.module.css`), React Router DOM v6, Framer Motion, Lucide React.
- **Backend (Phase 5+):** Node.js, Express 4, MongoDB (Atlas) + Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, `express-rate-limit`, `express-mongo-sanitize`, Pino.
- **Testing:** Vitest, Supertest, `mongodb-memory-server`.

---

## 8. Installation
```bash
# 1. Clone repository
git clone https://github.com/Premkambaliya/VELOOP-Rewards-Task2.git
cd VELOOP-Rewards-Task2

# 2. Install Frontend dependencies
cd frontend
npm install

# 3. Install Backend dependencies
cd ../backend
npm install
```

Configure environment files (never commit `.env`):
- `backend/.env` (copy from `backend/.env.example` and set `MONGO_URI`, `JWT_SECRET`, `REFRESH_SECRET`, `CLIENT_URL=http://localhost:5173`)
- `frontend/.env` (copy from `frontend/.env.example` and set `VITE_API_URL=http://localhost:5000/api`, `VITE_USE_BACKEND=true` or `false` for standalone Demo Mock mode)

---

## 9. Development
```bash
# Seed MongoDB Atlas (from backend/)
npm run seed

# Terminal 1 — Run Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Run Frontend Dev Server (http://localhost:5173)
cd frontend
npm run dev

# Run Backend Integration Tests
cd backend
npm test
```

---

## 10. Build
```bash
cd frontend
npm run build
npm run preview
```
Outputs optimized production bundles with lazy-loaded route chunks (`GiveawayDetailsPage`, `LoginPage`) into `frontend/dist/`.

---

## 11. Folder Structure
```text
VELOOP task2/
├── docs/screenshots/              # Captured responsive & state screenshots
├── frontend/
│   ├── src/
│   │   ├── assets/                # Provided official prize/hero PNGs & manifest
│   │   ├── components/            # Modular UI components + CSS Modules
│   │   ├── context/               # GiveawayContext (shared state & demo switcher)
│   │   ├── data/                  # API-shaped mock data & rules/FAQ config
│   │   ├── pages/                 # GiveawayPage, GiveawayDetailsPage, LoginPage
│   │   ├── services/              # apiClient.js & giveawayApi.js
│   │   ├── styles/                # tokens.css & global.css
│   │   ├── utils/                 # prizeHelpers.js, deviceHash.js
│   ├── vercel.json                # Vercel SPA rewrites for React Router deep links
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/                # env.js (root-safe .env + prod secret guard), db.js (SRV DNS fallback)
│   │   ├── controllers/           # authController, giveawayController, claimController, adminGiveawayController
│   │   ├── middleware/            # auth, fraud, idempotency, rateLimit, validation, error handlers
│   │   ├── models/                # Mongoose models + compound unique indexes
│   │   ├── routes/                # authRoutes, giveawayRoutes, adminGiveawayRoutes
│   │   ├── seed/                  # seed.js
│   │   ├── services/              # giveaway, balance, fraud, participation, winner, claim, audit
│   │   ├── utils/                 # AppError, errorCodes, logger, masking
│   │   ├── validators/            # authValidators, claimValidators, adminValidators
│   │   └── app.js
│   ├── tests/                     # phase5..phase8 tests (25/25 passing)
│   └── server.js
├── render.yaml                    # Render Web Service Blueprint (backend/)
├── ARCHITECTURE.md                # Diagrams, ER model, sequences & charts
├── PROJECT_SUMMARY.md             # Short summary of completed & upcoming work
├── phases.md                      # 8-phase execution roadmap
└── README.md
```

---

## 12. Component Architecture
- **State Provider:** `GiveawayProvider` wraps `BrowserRouter` (`Suspense` fallback -> `GiveawayLoader`) so balances, joined prizes, and giveaway statuses sync across `/` and `/giveaway/:slug`.
- **Main Page (`GiveawayPage`):** `GiveawayHero` (`HeroIllustration` + `Countdown`) -> `GiveawayStats` -> `WinnerSlider` -> `WinnerClaimArea` -> `FeaturedGiveaways` (`PrizeCard`) -> `HowToParticipate` -> `WinnersTabs` (`WinnerCard`, `PreviousWinnerCard`) -> `TrustSection` -> `GiveawayRules` -> `FAQ` -> `PrizeClaimModal`.
- **Details Page (`GiveawayDetailsPage`):** Sticky back nav -> Responsive prize visual & fee verification -> `EntryConfirmModal` -> 7-step timeline -> `About the Prize` -> `Participation Rules` -> `Terms & Conditions` -> Expandable `Important Information`.

---

## 13. Responsive Design
Tested across all required breakpoints (`320px+` to `1920px+`):
- **Mobile (`320px–767px`):** Stacked hero, horizontal scroll-snap prize carousel (`FeaturedGiveaways`), 2-column compact stats, mobile back button (`← Giveaway`), touch-friendly tabs & modals.
- **Tablet (`768px–991px`):** Balanced 2-column prize grid and 2-column stats/rules.
- **Laptop / Desktop / Large (`1024px+`, `1440px+`, `1920px+`):** 3-column prize grid, side-by-side hero & details layout, and centered Bootstrap container.

---

## 14. Animation Details
- **Restrained Fintech Motion:** Subtle Framer Motion float/hover elevation on `HeroIllustration`, `PrizeCard` image lift & border highlight, accordion height transitions (`FAQ`, `Important Information`), modal entrance/exit transitions, and `prefers-reduced-motion` accessibility support in `global.css`.
- **Non-Gambling Winner Reveal:** Controlled step transition (`Giveaway Ended` -> `Selecting Winners...` -> Finalized list) with zero slot-machine or flashy casino effects.
- **Custom Loader:** Branded `GiveawayLoader` with rotating orbital ring and cycling messages.

---

## 15. Mock Data Structure
Structured in [giveawayData.js](./frontend/src/data/giveawayData.js) to mirror backend REST payloads:
```json
{
  "id": "GW-2026-08",
  "slug": "summer-rewards-giveaway",
  "title": "Summer Rewards Giveaway",
  "status": "ACTIVE",
  "startDate": "...",
  "endDate": "...",
  "participants": 8540,
  "prizes": [
    {
      "id": "PRIZE-001",
      "slug": "iphone-15-pro",
      "name": "iPhone 15 Pro",
      "type": "PHYSICAL",
      "currency": "VEs",
      "entryFee": 250,
      "winnerCount": 1
    }
  ]
}
```

---

## 16. Backend Integration (Phases 5–7 Completed)
- **Phase 5 (Completed):** Express + MongoDB Atlas schemas, JWT auth (`/api/auth/*`), seed script, and authoritative `GET /api/giveaways/*` endpoints wired via [apiClient.js](./frontend/src/services/apiClient.js) and [giveawayApi.js](./frontend/src/services/giveawayApi.js).
- **Phase 6 (Completed):** Atomic `POST /api/giveaways/:id/join` with MongoDB session transactions, `Idempotency-Key` guard, fraud risk scoring (`0–100`), `FraudEvent`, compensating `REVERSAL` entries, and `AuditLog`.
- **Phase 7 (Completed):** `/api/auth/register`, server-controlled winner selection (`slotIndex` unique guard), protected `POST /api/giveaways/:id/claim`, Admin RBAC routes (`/api/admin/*`), and full live Frontend–Backend integration across Phases 1–7 (with `ENDED` priority over `UPCOMING`, live `WinnerSlider`, privacy-safe `matchedWinnerId` highlight, one-entry-per-event UI guards, and backend-aware `DemoStateSwitcher`).

---

## 17. Screenshots

| # | Category | Preview |
| :---: | :--- | :--- |
| **1** | **Desktop View** | ![Desktop View](./docs/screenshots/01-desktop-hero-and-stats.png) |
| **2** | **Tablet View (`768px`)** | ![Tablet View](./docs/screenshots/09-tablet-view.png) |
| **3** | **Mobile View (`390px`)** | ![Mobile View](./docs/screenshots/07-mobile-responsive.png) |
| **4** | **Active Giveaway** | ![Active Giveaway](./docs/screenshots/02-featured-giveaways.png) |
| **5** | **Ended Giveaway** | ![Ended Giveaway](./docs/screenshots/12-ended-giveaway.png) |
| **6** | **Upcoming Giveaway** | ![Upcoming Giveaway](./docs/screenshots/11-upcoming-giveaway.png) |
| **7** | **Winner Tab** | ![Winner Tab](./docs/screenshots/08-winners-tab.png) |
| **8** | **Previous Winners** | ![Previous Winners](./docs/screenshots/10-previous-winners-tab.png) |
| **9** | **Winner Claim Modal (Physical)** | ![Winner Claim Modal](./docs/screenshots/06-prize-claim-modal.png) |
| **10** | **Amazon Gift-Card Claim Modal** | ![Amazon Gift-Card Claim Modal](./docs/screenshots/14-amazon-gift-card-claim-modal.png) |
| **11** | **Non-Winner State** | ![Non-Winner State](./docs/screenshots/13-non-winner-state.png) |

*Additional Individual Details & Confirmation Modal Views:*
- Individual Details (`/giveaway/iphone-15-pro`): [03-individual-giveaway-details.png](./docs/screenshots/03-individual-giveaway-details.png)
- Entry Fee Confirmation Modal: [04-entry-confirm-modal.png](./docs/screenshots/04-entry-confirm-modal.png)
- Winner Verification Banner: [05-winner-claim-and-winners.png](./docs/screenshots/05-winner-claim-and-winners.png)

---

## 18. Live Demo & Production Deployment
- **Local Frontend:** `http://localhost:5173` (`npm --prefix frontend run dev`)
- **Local Backend API:** `http://localhost:5000/api/health` (`npm --prefix backend run dev`)
- **Cloud Deployment Configs Included:**
  - **Backend (Render Blueprint):** Configured in [render.yaml](./render.yaml) (`rootDir: backend`, `healthCheckPath: /api/health`). Set `MONGO_URI` and `CLIENT_URL` (your Vercel URL) in Render; `JWT_SECRET` and `REFRESH_SECRET` are auto-generated and strictly required when `NODE_ENV=production`.
  - **Frontend (Vercel):** Set Project Root Directory to `frontend` using [frontend/vercel.json](./frontend/vercel.json) SPA rewrites (`/(.*) -> /index.html`). Configure `VITE_API_URL=https://<your-render-backend>.onrender.com/api` and `VITE_USE_BACKEND=true` (or `false` for standalone Demo Mock mode).

---

## 19. Backend API Documentation

Base URL: `/api` (JSON request/response, Helmet headers, strict CORS allowlist, MongoDB NoSQL injection sanitization).

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth | Request Body / Notes | Success Response & Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | `{ displayName, email, password }` (`password` min 6 chars) | `201` `{ accessToken, refreshToken, user }` • Errors: `400 VALIDATION_ERROR`, `409 EMAIL_ALREADY_EXISTS` / duplicate email, `429 RATE_LIMITED` |
| `POST` | `/api/auth/login` | Public (Rate-limited) | `{ email, password }` | `200` `{ accessToken, refreshToken, user }` • Errors: `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `429 RATE_LIMITED` |
| `POST` | `/api/auth/refresh` | Public (Rate-limited) | `{ refreshToken }` | `200` `{ accessToken, refreshToken }` • Errors: `401 INVALID_TOKEN` |
| `GET` | `/api/auth/me` | Bearer JWT | — | `200` `{ user }` (balances, maskedUserId, role) • Errors: `401 LOGIN_REQUIRED` |

### Giveaway Read & User Status Endpoints (`/api/giveaways`)

| Method | Endpoint | Auth | Notes | Success Response & Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server clock & service check | `200` `{ success: true, service, serverTime }` |
| `GET` | `/api/giveaways/current` | Optional JWT | Resolves `ACTIVE` -> `ENDED` -> `UPCOMING`, stats, 6 prizes, and authenticated `user` summary | `200` `{ isMockData: false, serverTime, stats, currentGiveaway, user }` |
| `GET` | `/api/giveaways/:id` | Public | `:id` accepts giveaway ID, giveaway slug, prize ID, or prize slug | `200` `{ serverTime, giveaway, prize }` • Errors: `404 GIVEAWAY_NOT_FOUND` |
| `GET` | `/api/giveaways/previous` | Public | Completed / archived giveaways | `200` `{ serverTime, giveaways, previousWinners }` |
| `GET` | `/api/giveaways/previous/winners` | Public | Masked winner list (`maskedUserId` only, zero PII) | `200` `{ serverTime, giveaways, previousWinners }` |
| `GET` | `/api/giveaways/:id/winners` | Public | Never returns premature winners when `ACTIVE`/`UPCOMING` | `200` `{ finalized: boolean, winners: [] }` • Errors: `404 GIVEAWAY_NOT_FOUND` |
| `GET` | `/api/giveaways/:id/my-status` | Bearer JWT | User balances, event participation, `isWinner`, `matchedWinner`, `claimStatus` | `200` `{ balances, hasParticipated, isWinner, claimStatus }` • Errors: `401 LOGIN_REQUIRED` |
| `GET` | `/api/giveaways/:id/my-claim` | Bearer JWT | Winner claim status (`NOT_SUBMITTED`, `SUBMITTED`, `PROCESSING`, `COMPLETED`, `EXPIRED`) | `200` `{ claimStatus, claim }` • Errors: `401 LOGIN_REQUIRED` |
| `GET` | `/api/giveaways/my/transactions` | Bearer JWT | User participation ledger (`ENTRY` / `REVERSAL` records) | `200` `{ success: true, transactions }` • Errors: `401 LOGIN_REQUIRED` |

### Zero-Trust Participation & Claim Endpoints (`/api/giveaways`)

| Method | Endpoint | Auth & Headers | Request Body | Success Response & Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/giveaways/:id/join` | Bearer JWT, `Idempotency-Key` (optional), `x-device-hash` | `{ giveawayId?, prizeId? }` *(client amounts/currencies/userId ignored)* | `201` `{ transactionId, balanceBefore, balanceAfter, entryCurrency, entryAmount, prizeName }` • Errors: `400 GIVEAWAY_NOT_ACTIVE`, `400 GIVEAWAY_ENDED`, `400 INSUFFICIENT_VE_BALANCE` / `INSUFFICIENT_SVE_BALANCE` / `INSUFFICIENT_TOKEN_BALANCE`, `403 SUSPICIOUS_ACTIVITY` / `PARTICIPATION_BLOCKED`, `409 ALREADY_PARTICIPATING`, `429 RATE_LIMITED` |
| `POST` | `/api/giveaways/:id/claim` | Bearer JWT, `x-device-hash` | **PHYSICAL:** `{ fullName, phone, address, city, state, pinCode }` • **GIFT_CARD / DIGITAL:** `{ email }` | `201` `{ claimId, status: "SUBMITTED", prizeType, prizeName, submittedAt }` • Errors: `400 VALIDATION_ERROR`, `403 CLAIM_NOT_ALLOWED`, `409 CLAIM_NOT_ALLOWED`, `429 RATE_LIMITED` |

### Admin RBAC Endpoints (`/api/admin` — Requires `role === 'admin'`)

| Method | Endpoint | Request Body | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/giveaways` | `{ giveawayId, slug, title, description, status, startAt, endAt, prizes[] }` | Create a giveaway event & configured prize pool |
| `PATCH` | `/api/admin/giveaways/:id/status` | `{ status }` (`UPCOMING`, `ACTIVE`, `ENDED`, `ARCHIVED`) | Transition lifecycle status cleanly |
| `POST` | `/api/admin/giveaways/:id/select-winners` | — | Atomic, `winnerCount`-bounded winner selection excluding `FLAGGED` entries (`slotIndex` unique guard) |
| `GET` | `/api/admin/giveaways/:id/overview` | — | Participation count, recent `FraudEvent`s, `PrizeClaim`s, and `AuditLog`s |
| `PATCH` | `/api/admin/claims/:claimId/status` | `{ status }` (`SUBMITTED`, `PROCESSING`, `COMPLETED`, `EXPIRED`) | Advance prize fulfillment workflow |

---

## Implementation Progress Tracker
- [x] **Phase 1:** Design tokens, assets, mock data, Hero, Stats, Countdown, How-to-Participate.
- [x] **Phase 2:** Prize cards, Featured Giveaways, Trust, Rules, FAQ, Demo State Switcher, responsive grids/carousel.
- [x] **Phase 3:** Individual `/giveaway/:slug` details pages, balance check, `EntryConfirmModal`, `/login`.
- [x] **Phase 4:** `WinnerSlider`, `WinnersTabs`, Winner/Non-Winner isolation, dynamic `PrizeClaimModal`, `GiveawayLoader`, lazy routes.
- [x] **Phase 5:** Express + MongoDB Atlas models & unique indexes, JWT auth, `seed.js`, Read APIs & Frontend bridge.
- [x] **Phase 6:** Atomic Participation Engine (`POST /join`), MongoDB Transactions, Idempotency & Fraud Layer.
- [x] **Phase 7:** Winner Selection, Protected Claim API, Admin RBAC, Auth Register/Logout & Full Live Integration.
- [x] **Phase 8:** Security/Concurrency/Lifecycle Test Suite (`25/25` passing), Production Build (`vite build`), Backend API Docs & Deployment Blueprints (`vercel.json` + `render.yaml`).
