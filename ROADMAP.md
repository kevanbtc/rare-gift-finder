# Rare Gift Finder / PriceDropClub Competitor Roadmap

## Phase 1: Data Foundation (Completed)
- [x] **Schema Upgrade**:
    - Add `PriceHistory` model (1:N with Deal).
    - Add `User` model for alerts/subscriptions.
    - Add `Alert` model for triggers.
    - Add `images` and `productId` to Deal.
- [x] **Hunt Engine Refactor**:
    - Update `saveResults` to push to `PriceHistory`.
    - Implement "Deduplication" logic using `productId` or fuzzy title matching.

## Phase 2: Intelligence Layer (Completed)
- [x] **Deal Scoring**: Implement `calculateDealScore()` using volatility and rarity.
- [x] **API Layer**: Create `/api/v1/deals` endpoints with filtering.

## Phase 3: User Facing (Completed)
- [x] **Frontend**: Add Price History Graph (Recharts).
- [x] **Alerts**: Implement Email/SMS triggers (Twilio/Resend).

## Phase 3.5: Community & AI (Current Focus)
- [ ] **Discord Bot**: Push high-confidence deals to a Discord channel.
- [ ] **Telegram Bot**: Push alerts to a Telegram channel/group.
- [ ] **Hugging Face Integration**: Use LLMs to generate "Why to Buy" summaries and analyze sentiment.

## Phase 4: Monetization (Whop/Stripe)
- [ ] **Whop Integration**:
    - Webhook handler for subscription events.
    - Access gating middleware.
