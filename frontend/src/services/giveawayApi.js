import {
  ENDED_GIVEAWAY_WINNERS,
  GIVEAWAY_FAQ,
  GIVEAWAY_RULES,
  HOW_TO_PARTICIPATE_STEPS,
  IMPORTANT_INFORMATION_ITEMS,
  INDIVIDUAL_HOW_IT_WORKS_STEPS,
  INDIVIDUAL_TERMS_SECTIONS,
  MOCK_GIVEAWAY_RESPONSE,
  MOCK_USER_STATUS,
  PARTICIPATION_RULES_SUMMARY,
  PREVIOUS_GIVEAWAY_WINNERS,
  TRUST_PILLARS,
  WINNER_SLIDER_MESSAGES,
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
    individualHowItWorks: INDIVIDUAL_HOW_IT_WORKS_STEPS,
    individualTerms: INDIVIDUAL_TERMS_SECTIONS,
    importantInfo: IMPORTANT_INFORMATION_ITEMS,
    participationRulesSummary: PARTICIPATION_RULES_SUMMARY,
    winnerSliderMessages: WINNER_SLIDER_MESSAGES,
    endedWinners: ENDED_GIVEAWAY_WINNERS,
    previousWinners: PREVIOUS_GIVEAWAY_WINNERS,
  });
}

export async function fetchGiveawayBySlug(slug) {
  const prize = MOCK_GIVEAWAY_RESPONSE.currentGiveaway.prizes.find((p) => p.slug === slug);
  if (!prize) return Promise.resolve(null);
  return Promise.resolve({
    giveaway: MOCK_GIVEAWAY_RESPONSE.currentGiveaway,
    prize,
    howItWorks: INDIVIDUAL_HOW_IT_WORKS_STEPS,
    terms: INDIVIDUAL_TERMS_SECTIONS,
    importantInfo: IMPORTANT_INFORMATION_ITEMS,
    participationRules: PARTICIPATION_RULES_SUMMARY,
  });
}

export async function fetchMyGiveawayStatus() {
  return Promise.resolve({ ...MOCK_USER_STATUS });
}
