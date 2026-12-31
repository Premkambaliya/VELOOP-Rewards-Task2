# VELOOP Rewards — Giveaway Section & Fraud-Protected Backend

A full-stack **VELOOP Rewards Giveaway Platform** built across 8 structured phases (see [phases.md](./phases.md)).

## Current Progress
- [x] **Phase 1:** Project setup, VELOOP fintech design tokens, official assets & reference alignment, API-shaped mock data & prize helpers, `GiveawayHero`, `GiveawayStats`, live `Countdown`, and `HowToParticipate`.
- [x] **Phase 2:** Prize Showcase (`PrizeCard`, `FeaturedGiveaways`), Trust Section, Rules, FAQ, Demo State Switcher, and Full Responsive Main Page.
- [x] **Phase 3:** Dedicated Individual Giveaway Details Pages (`/giveaway/:slug`), Balance Verification, Entry Fee Confirmation Modal, and Participation Flow.
- [x] **Phase 4:** Winners Slider, Winners / Previous Winners Tabs, Controlled Reveal, Dynamic Claim Modal (`PHYSICAL` vs `GIFT_CARD`), Custom VELOOP Loader & Lazy Routing.
- [x] **Phase 5:** Backend Foundation (Node.js, Express, MongoDB/Mongoose Schemas & Unique Indexes), JWT Auth, Seed Script, Read APIs & Frontend Read-API Bridge.
- [ ] **Phase 6:** Atomic Participation Engine, Transactions & Fraud Protection Layer.
- [ ] **Phase 7:** Winner Selection, Protected Prize Claims, Admin APIs & Full-Stack Integration.
- [ ] **Phase 8:** Testing, Security Audit, Screenshots, Full Documentation & Deployment.

## Tech Stack
- **Frontend:** React 18, Vite, Bootstrap 5, CSS Modules, React Router DOM, Framer Motion, Lucide React
- **Backend (Phases 5–7):** Node.js, Express.js, MongoDB + Mongoose, JWT, Zod, Helmet, Rate Limiting

## Run Frontend Locally (Phase 1)
```bash
cd frontend
npm install
npm run dev
```
