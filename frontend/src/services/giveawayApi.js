import {
  GIVEAWAY_FAQ,
  GIVEAWAY_RULES,
  HOW_TO_PARTICIPATE_STEPS,
  MOCK_GIVEAWAY_RESPONSE,
  MOCK_USER_STATUS,
  TRUST_PILLARS,
} from '../data/giveawayData';

/**
 * API-shaped service layer.
 * In Phases 1–4, resolves structured mock payloads.
 * In Phase 7, swaps directly to Express REST endpoints (/api/giveaways/*).
 */
export async function fetchCurrentGiveaway() {
  return Promise.resolve({
    ...MOCK_GIVEAWAY_RESPONSE,
    howToParticipate: HOW_TO_PARTICIPATE_STEPS,
    trustPillars: TRUST_PILLARS,
    rules: GIVEAWAY_RULES,
    faq: GIVEAWAY_FAQ,
  });
}

export async function fetchMyGiveawayStatus() {
  return Promise.resolve({ ...MOCK_USER_STATUS });
}
