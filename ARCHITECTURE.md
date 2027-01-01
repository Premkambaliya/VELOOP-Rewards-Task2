# VELOOP Rewards — Giveaway System Architecture & Workflows

> **Document Scope:** Complete technical architecture, component hierarchy, end-to-end user & backend workflows, database entity-relationship model, lifecycle state machine, and fraud-protection analytics for the **VELOOP Rewards Giveaway Platform**.
>
> - **Frontend (Phases 1–4 + Live Sync + Vercel SPA Config):** Implemented & verified in `frontend/`
> - **Backend & Integration (Phases 5–8):** Implemented & verified zero-trust API in `backend/` (25/25 tests passing) + Render Blueprint (`render.yaml`)

---

## 1. High-Level System Architecture

The platform follows a strict **Zero-Trust Separation of Concerns**:
- **Frontend (`React 18 + Vite`)** = Presentation, restrained motion, balance preview, and state-aware UX.
- **Backend (`Node.js + Express`)** = Authoritative business logic, server time validation, fraud scoring, and RBAC.
- **Database (`MongoDB Replica Set + Mongoose`)** = Single source of truth with ACID transactions and compound unique indexes.

```mermaid
flowchart TD
    User["VELOOP User (Mobile 320px+ / Tablet / Desktop)"] --> FE["React + Vite Frontend (CSS Modules + Bootstrap 5)"]
    FE -->|"HTTPS + JWT + Idempotency-Key + deviceHash"| GW["Express API Gateway"]

    subgraph SecurityLayer["Backend Security & Protection Pipeline (Implemented Phases 5-7)"]
        GW --> HelmetCors["Helmet Headers + Strict CORS Allowlist"]
        HelmetCors --> RateLimit["Rate Limiter (/join, /claim, /login)"]
        RateLimit --> Auth["JWT Auth & RBAC Middleware"]
        Auth --> Validate["Zod Request Validation & Sanitization"]
        Validate --> Idempotency["Idempotency Key Guard"]
        Idempotency --> Fraud["Fraud Risk Scoring Engine (0-100)"]
    end

    Fraud -->|"LOW / MEDIUM"| Service["Domain Services (Giveaway, Participation, Winner, Claim)"]
    Fraud -->|"CRITICAL (80-100)"| Block["Reject Request & Log FraudEvent"]

    subgraph DataLayer["MongoDB Replica Set (Single Source of Truth)"]
        Service -->|"ACID Transaction Session"| DB_Wallet[("User Wallet Balances")]
        Service -->|"Unique Index: userId + giveawayId"| DB_Part[("GiveawayParticipation")]
        Service --> DB_Tx[("GiveawayEntryTransaction")]
        Service --> DB_Main[("Giveaway / Prize / Winner / Claim")]
        Service --> DB_Audit[("AuditLog & FraudEvent")]
    end
```

---

## 2. Frontend Architecture (Implemented: Phases 1–4)

The React frontend uses **route-level code splitting** (`React.lazy` + `Suspense`), a centralized **Context Store** ([GiveawayContext.jsx](frontend/src/context/GiveawayContext.jsx)), an API-shaped service layer ([giveawayApi.js](frontend/src/services/giveawayApi.js)), and reusable prize-type helpers ([prizeHelpers.js](frontend/src/utils/prizeHelpers.js)).

```mermaid
flowchart LR
    Main["main.jsx + tokens.css"] --> App["App.jsx (GiveawayProvider + BrowserRouter)"]
    App --> Suspense["Suspense Fallback: GiveawayLoader"]

    Suspense --> RouteHome["Route: / (GiveawayPage.jsx)"]
    Suspense --> RouteDetails["Route: /giveaway/:slug (Lazy: GiveawayDetailsPage.jsx)"]
    Suspense --> RouteLogin["Route: /login (Lazy: LoginPage.jsx)"]
    App --> Switcher["DemoStateSwitcher (7 User States + Lifecycle Controls)"]

    subgraph HomeSections["Main Giveaway Page Sections"]
        RouteHome --> Hero["GiveawayHero + HeroIllustration + Countdown"]
        RouteHome --> Stats["GiveawayStats (4 Metric Cards)"]
        RouteHome --> Slider["WinnerSlider (Auto-Rotate + Pause on Hover)"]
        RouteHome --> ClaimArea["WinnerClaimArea (Winner Verification / Non-Winner View)"]
        RouteHome --> Featured["FeaturedGiveaways + PrizeCard (6 Tiers)"]
        RouteHome --> HowTo["HowToParticipate + Entry Progress"]
        RouteHome --> Tabs["WinnersTabs (Winners vs Previous Winners)"]
        RouteHome --> Trust["TrustSection + GiveawayRules + FAQ"]
    end

    RouteHome --> ClaimModal["PrizeClaimModal (PHYSICAL vs GIFT_CARD Form)"]
    RouteDetails --> ConfirmModal["EntryConfirmModal (Fee + Balance Preview)"]
```

### Key Frontend Architectural Rules
1. **No Direct Join from Main Page:** Every `Join Now` CTA on `PrizeCard` routes to `/giveaway/:slug` so users always inspect entry fees, rules, and balance checks first.
2. **Configuration-Driven Prize Logic:** All 6 prize tiers, currencies (`VEs`, `SVEs`, `Tokens`), and fulfillment schemas (`PHYSICAL`, `GIFT_CARD`, `DIGITAL`) live in structured data and `PRIZE_TYPE_CONFIG` rather than hardcoded component branches.
3. **Responsive Adaptation:**
   - **Mobile (`320px–767px`):** Stacked hero, horizontal scroll-snap prize carousel, 2-column stats, touch-friendly tabs.
   - **Tablet (`768px–991px`):** Balanced 2-column prize grid (`2x3`).
   - **Desktop (`1024px–1920px+`):** 3-column prize grid and full multi-section fintech composition.

---

## 3. End-to-End Participation & Zero-Trust Backend Flow

This sequence illustrates the complete user journey from browsing `/` to completing an atomic, fraud-checked giveaway entry on `/giveaway/:slug`.

```mermaid
sequenceDiagram
    actor U as User
    participant UI as React Frontend
    participant API as Express Auth & Validation
    participant FR as Fraud Scoring Service
    participant DB as MongoDB Transaction

    U->>UI: Opens Giveaway Home (/)
    UI-->>U: Renders Custom GiveawayLoader -> Active Prizes
    U->>UI: Clicks "Join Now" on Prize Card
    UI->>U: Navigates to /giveaway/:slug (Mandatory Review)
    U->>UI: Reviews Rules, Entry Fee & Balance Check
    U->>UI: Clicks "Join Giveaway - 250 VEs"
    UI-->>U: Opens EntryConfirmModal (Balance After Joining Preview)
    U->>UI: Clicks "Confirm & Join" (Button enters Joining... loader)

    UI->>API: POST /api/giveaways/:id/join (JWT + Idempotency-Key + deviceHash)
    Note over API: Ignores any client-sent amount, currency, or userId
    API->>API: Verify JWT, Rate Limit & Server Time (startAt <= now <= endAt)
    API->>FR: Evaluate Signals (deviceHash, IP, Account Age, Frequency)

    alt Risk Score >= 80 (CRITICAL)
        FR-->>API: BLOCKED
        API-->>UI: 403 SUSPICIOUS_ACTIVITY (Friendly message, no deduction)
    else Risk Score < 80
        API->>DB: Start Mongoose Session Transaction
        DB->>DB: Atomic Debit Wallet (balance >= entryFee)
        DB->>DB: Insert GiveawayParticipation (Unique: userId + giveawayId)
        DB->>DB: Insert GiveawayEntryTransaction (balanceBefore -> balanceAfter)
        DB-->>API: Commit Transaction + Write AuditLog
        API-->>UI: 201 Success + Updated Balance
        UI-->>U: Shows "You're In!" Animation + Locks Duplicate Entry
    end
```

---

## 4. Giveaway Lifecycle & Claim State Machine

The system enforces strict transitions between **Giveaway Statuses**, **Winner Verification**, **Non-Winner Isolation**, and **5 Prize Claim States**.

```mermaid
stateDiagram-v2
    [*] --> UPCOMING: Scheduled by Admin
    UPCOMING --> ACTIVE: Server Time >= startAt
    ACTIVE --> ENDED: Server Time > endAt (Entries Locked)

    state ENDED {
        [*] --> SelectingWinners: Backend Enforces winnerCount
        SelectingWinners --> WinnerReveal: Controlled Non-Gambling Reveal
        WinnerReveal --> MatchedWinner: currentUserId === winner.userId
        WinnerReveal --> NonWinner: Not in Winner List (No Claim Access)

        state MatchedWinner {
            [*] --> NOT_SUBMITTED: Claim Window Open (7 Days)
            NOT_SUBMITTED --> SUBMITTED: Form Validated (Physical / Email)
            NOT_SUBMITTED --> EXPIRED: Claim Deadline Passed
            SUBMITTED --> PROCESSING: Admin Verification In Progress
            PROCESSING --> COMPLETED: Prize Delivered
        }
    }

    ENDED --> ARCHIVED: Next Giveaway Launches (Winners Move to Previous Winners)
    ARCHIVED --> [*]
```

---

## 5. Database Entity-Relationship Model (Implemented Phase 5–7)

All 8 required MongoDB collections plus the authoritative User Wallet ensure financial integrity, privacy, and auditability.

```mermaid
erDiagram
    USER_WALLET ||--o{ GIVEAWAY_PARTICIPATION : "participates once per event"
    USER_WALLET ||--o{ GIVEAWAY_ENTRY_TRANSACTION : "generates ledger"
    USER_WALLET ||--o{ FRAUD_EVENT : "triggers signals"
    GIVEAWAY ||--|{ PRIZE : "configures"
    GIVEAWAY ||--o{ GIVEAWAY_PARTICIPATION : "receives entries"
    GIVEAWAY ||--o{ GIVEAWAY_WINNER : "records winners"
    PRIZE ||--o{ GIVEAWAY_WINNER : "enforces winnerCount"
    GIVEAWAY_WINNER ||--o| PRIZE_CLAIM : "claims within 7 days"
    GIVEAWAY_PARTICIPATION ||--|| GIVEAWAY_ENTRY_TRANSACTION : "linked by transactionId"

    GIVEAWAY {
        string id PK
        string slug UK
        string title
        string status "UPCOMING|ACTIVE|ENDED|ARCHIVED"
        date startAt
        date endAt
    }

    PRIZE {
        string id PK
        string giveawayId FK
        string type "PHYSICAL|GIFT_CARD|DIGITAL"
        string currency "VEs|SVEs|Tokens"
        number entryFee
        number winnerCount
    }

    GIVEAWAY_PARTICIPATION {
        string id PK
        string userId "Compound UK with giveawayId"
        string giveawayId "Compound UK with userId"
        string prizeId FK
        string deviceHash
        string transactionId FK
        date joinedAt
    }

    GIVEAWAY_ENTRY_TRANSACTION {
        string transactionId PK
        string idempotencyKey UK
        string type "ENTRY|REVERSAL"
        string status "PENDING|SUCCESS|FAILED|REVERSED"
        number balanceBefore
        number balanceAfter
    }

    GIVEAWAY_WINNER {
        string id PK
        string giveawayId FK
        string prizeId FK
        string userId FK
        string maskedUserId
        date selectedAt
    }

    PRIZE_CLAIM {
        string id PK
        string winnerId FK
        string prizeType
        string status "SUBMITTED|PROCESSING|COMPLETED|EXPIRED"
        object encryptedDetails
    }

    FRAUD_EVENT {
        string id PK
        string userId FK
        string deviceHash
        number riskScore
        string action "ALLOWED|FLAGGED|BLOCKED"
    }

    AUDIT_LOG {
        string id PK
        string action
        string requestId
        string result
        date createdAt
    }
```

---

## 6. Prize Distribution & Currency Analytics

### Configured Winner Counts per Prize Tier
Enforced on the frontend display and strictly capped server-side during Phase 7 winner selection (`winnerCount = 1` for iPhone 15 Pro, configurable multi-winners for other tiers).

```mermaid
xychart-beta
    title "Configured Winners per Prize Tier (GW-2026-08)"
    x-axis ["iPhone 15 Pro", "Apple Watch S9", "AirPods Pro 2", "Amazon 2000", "Amazon 500", "Quick Voucher 20"]
    y-axis "Number of Winners" 0 --> 28
    bar [1, 3, 5, 10, 10, 25]
```

### Multi-Currency Entry Fee & Fulfillment Matrix
| Prize Tier | Slug Route | Entry Fee | Currency | Winners | Prize Type | Claim Requirement |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **iPhone 15 Pro** | `/giveaway/iphone-15-pro` | `250` | `VEs` | `1` | `PHYSICAL` | Full Name, Phone, Address, City, State, PIN |
| **Apple Watch Series 9** | `/giveaway/apple-watch` | `200` | `VEs` | `3` | `PHYSICAL` | Full Name, Phone, Address, City, State, PIN |
| **AirPods Pro (2nd Gen)** | `/giveaway/airpods` | `500` | `SVEs` | `5` | `PHYSICAL` | Full Name, Phone, Address, City, State, PIN |
| **₹2,000 Amazon Voucher** | `/giveaway/amazon-2000` | `500` | `VEs` | `10` | `GIFT_CARD` | Email Address Only |
| **₹500 Amazon Voucher** | `/giveaway/amazon-500` | `300` | `VEs` | `10` | `GIFT_CARD` | Email Address Only |
| **₹20 Voucher** | `/giveaway/amazon-20` | `2,000` | `Tokens` | `25` | `DIGITAL` | Email Address Only |

---

## 7. Fraud Protection & Risk Scoring Model

No single signal (such as shared Wi-Fi IP) automatically bans a user. Multiple signals combine into a **0–100 Risk Score** before any wallet debit occurs.

```mermaid
xychart-beta
    title "Fraud Risk Score Classification Thresholds (0 - 100)"
    x-axis ["LOW (Allow)", "MEDIUM (Allow + Log)", "HIGH (Flag Review)", "CRITICAL (Block Entry)"]
    y-axis "Upper Score Threshold" 0 --> 100
    bar [29, 59, 79, 100]
```

```mermaid
flowchart LR
    Signals["Signals: deviceHash + IP + Account Age + Request Rate + Same-Device Count"] --> Scorer["Risk Scoring Engine (0-100)"]
    Scorer -->|"0-29 LOW"| Allow["Process Atomic Participation"]
    Scorer -->|"30-59 MEDIUM"| Monitor["Process + Record Signal Log"]
    Scorer -->|"60-79 HIGH"| Flag["Create FraudEvent + Policy Review"]
    Scorer -->|"80-100 CRITICAL"| Block["Block Request + AuditLog (Zero Deduction)"]
```

---

## 8. Technology Stack & Implementation Roadmap

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend (Phases 1–4)** | React 18, Vite, Bootstrap 5, CSS Modules, React Router DOM, Framer Motion, Lucide React | Responsive fintech UI, lazy routing, restrained animations, state-driven modals |
| **Backend (Phases 5–7)** | Node.js, Express.js, MongoDB + Mongoose, JWT, Zod, Helmet, CORS, Rate Limiter, Pino | Authoritative REST API, ACID transactions, fraud protection, RBAC admin APIs |
| **Deployment (Phase 8)** | Vercel (Frontend), Render / Railway (Backend), MongoDB Atlas (Replica Set DB) | Production hosting with environment-isolated secrets |

### 8-Phase Progress Tracker
- **Phase 1 ✅** — Project setup, VELOOP dark obsidian-violet design system, official assets, mock data, Hero, Stats, Countdown, How-to-Participate.
- **Phase 2 ✅** — Interactive Prize Cards, Featured Giveaways, Trust Section, Rules, FAQ, Demo State Switcher, responsive mobile carousel & grids.
- **Phase 3 ✅** — Dedicated `/giveaway/:slug` details pages, currency-specific balance verification, `EntryConfirmModal`, duplicate-join lock, `/login` redirect.
- **Phase 4 ✅** — `WinnerSlider`, `WinnersTabs` (`Winners` vs `Previous Winners`), controlled non-gambling reveal, type-driven `PrizeClaimModal`, custom `GiveawayLoader`, lazy routes.
- **Phase 5 ✅** — Express + MongoDB schemas, compound unique indexes, JWT auth, seed script, and authoritative `GET` endpoints connected to MongoDB Atlas.
- **Phase 6 ✅** — Atomic `POST /join` with MongoDB replica-set sessions, `Idempotency-Key`, fraud risk scoring (`0–100`), rate limiting, reversals, and `AuditLog` (15/15 tests passing).
- **Phase 7 ✅** — Server-controlled winner selection (`slotIndex` unique guard), protected `POST /claim`, Admin RBAC endpoints, `/api/auth/register`, Login/Logout UI fixes, and full Phase 1–7 live frontend-backend integration (`ENDED` priority over `UPCOMING`, live `WinnerSlider`, `matchedWinnerId` highlight, one-entry-per-event UI guards, root-safe `env.js`, backend-aware `DemoStateSwitcher`).
- **Phase 8 ✅** — Added `phase8.test.js` E2E security & multi-cycle tests (CORS, Helmet, NoSQL sanitization, rate limits, SVEs/Tokens balances, full lifecycle — **25/25 backend tests + `vite build` passing**), production secret guard in `env.js`, full Backend API Reference in [README.md](./README.md), and cloud deployment configs ([frontend/vercel.json](./frontend/vercel.json) + [render.yaml](./render.yaml)).
