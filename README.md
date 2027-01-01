# VELOOP Rewards — Giveaway Section & Fraud-Protected Backend

A complete, fintech-inspired **VELOOP Rewards Giveaway Platform** featuring a responsive React + Vite frontend (Phases 1–4) and a modular zero-trust Node.js + Express + MongoDB backend (Phases 5–7 complete & integrated; Phase 8 deployment next — see [phases.md](./phases.md)).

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
│   │   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/                # env.js (root-safe .env), db.js (with SRV DNS fallback)
│   │   ├── controllers/           # authController, giveawayController, claimController, adminGiveawayController
│   │   ├── middleware/            # auth, fraud, idempotency, rateLimit, validation, error handlers
│   │   ├── models/                # Mongoose models + compound unique indexes
│   │   ├── routes/                # authRoutes, giveawayRoutes, adminGiveawayRoutes
│   │   ├── seed/                  # seed.js
│   │   ├── services/              # giveaway, balance, fraud, participation, winner, claim, audit
│   │   ├── utils/                 # AppError, errorCodes, logger, masking
│   │   ├── validators/            # authValidators, claimValidators, adminValidators
│   │   └── app.js
│   ├── tests/                     # phase5.test.js, phase6.test.js, phase7.test.js (20/20 passing)
│   └── server.js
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

## 18. Live Demo
- **Local Frontend:** `http://localhost:5173` (`npm --prefix frontend run dev`)
- **Local Backend API:** `http://localhost:5000/api/health` (`npm --prefix backend run dev`)
- **Production Deployment (Phase 8):** *Scheduled for Vercel (Frontend) + Render/Railway (Backend) after Phases 6–7 are completed.*

---

## Implementation Progress Tracker
- [x] **Phase 1:** Design tokens, assets, mock data, Hero, Stats, Countdown, How-to-Participate.
- [x] **Phase 2:** Prize cards, Featured Giveaways, Trust, Rules, FAQ, Demo State Switcher, responsive grids/carousel.
- [x] **Phase 3:** Individual `/giveaway/:slug` details pages, balance check, `EntryConfirmModal`, `/login`.
- [x] **Phase 4:** `WinnerSlider`, `WinnersTabs`, Winner/Non-Winner isolation, dynamic `PrizeClaimModal`, `GiveawayLoader`, lazy routes.
- [x] **Phase 5:** Express + MongoDB Atlas models & unique indexes, JWT auth, `seed.js`, Read APIs & Frontend bridge.
- [x] **Phase 6:** Atomic Participation Engine (`POST /join`), MongoDB Transactions, Idempotency & Fraud Layer.
- [x] **Phase 7:** Winner Selection, Protected Claim API, Admin RBAC, Auth Register/Logout & Full Live Integration.
- [ ] **Phase 8:** Security/Concurrency Testing, Full API Docs & Production Deployment.
