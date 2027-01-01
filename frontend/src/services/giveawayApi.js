import { GIVEAWAY_ASSETS } from '../assets';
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
import { generateIdempotencyKey, getClientDeviceHash } from '../utils/deviceHash';
import { apiRequest, clearAuthTokens, getAccessToken, setAuthTokens } from './apiClient';

function hydratePrizeImages(prizes = []) {
  return prizes.map((p) => ({
    ...p,
    image: p.image || GIVEAWAY_ASSETS.prizes[p.imageKey] || GIVEAWAY_ASSETS.giftBoxPedestalImg,
  }));
}

/**
 * Unified Giveaway API Service.
 * - mode === 'demo': resolves structured mock data (Phases 1–4 standalone).
 * - mode === 'backend': fetches authoritative records from Express + MongoDB API.
 *   Per Section 60, backend errors NEVER silently fall back to fake stats.
 */
export async function fetchCurrentGiveaway(mode = 'demo') {
  if (mode === 'backend') {
    const [currentRes, prevRes] = await Promise.all([
      apiRequest('/giveaways/current'),
      apiRequest('/giveaways/previous/winners').catch(() => ({ previousWinners: [] })),
    ]);

    const currentGiveaway = currentRes.currentGiveaway
      ? {
          ...currentRes.currentGiveaway,
          badge: currentRes.currentGiveaway.badge || 'EXCLUSIVE GIVEAWAY',
          prizes: hydratePrizeImages(currentRes.currentGiveaway.prizes),
        }
      : null;

    let endedWinners = [];
    if (currentGiveaway && currentGiveaway.status === 'ENDED') {
      const winRes = await apiRequest(`/giveaways/${currentGiveaway.id}/winners`).catch(() => ({
        winners: [],
      }));
      endedWinners = winRes.winners || [];
    }

    const previousWinners = prevRes.previousWinners || [];
    const sliderSource = [...endedWinners, ...previousWinners];
    const winnerSliderMessages = sliderSource.slice(0, 8).map((w) => ({
      id: w.id,
      maskedUserId: w.maskedUserId,
      prizeName: w.prizeName,
      giveawayTitle: w.giveawayName || currentGiveaway?.title || 'VELOOP Rewards Giveaway',
    }));

    return {
      isMockData: false,
      serverTime: currentRes.serverTime,
      stats: currentRes.stats,
      currentGiveaway,
      userFromBackend: currentRes.user || null,
      howToParticipate: HOW_TO_PARTICIPATE_STEPS,
      trustPillars: TRUST_PILLARS,
      rules: GIVEAWAY_RULES,
      faq: GIVEAWAY_FAQ,
      individualHowItWorks: INDIVIDUAL_HOW_IT_WORKS_STEPS,
      individualTerms: INDIVIDUAL_TERMS_SECTIONS,
      importantInfo: IMPORTANT_INFORMATION_ITEMS,
      participationRulesSummary: PARTICIPATION_RULES_SUMMARY,
      winnerSliderMessages,
      endedWinners,
      previousWinners,
    };
  }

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

export async function fetchGiveawayBySlug(slug, mode = 'demo') {
  if (mode === 'backend') {
    const res = await apiRequest(`/giveaways/${encodeURIComponent(slug)}`);
    return {
      giveaway: {
        ...res.giveaway,
        prizes: hydratePrizeImages(res.giveaway.prizes),
      },
      prize: res.prize ? hydratePrizeImages([res.prize])[0] : null,
      howItWorks: INDIVIDUAL_HOW_IT_WORKS_STEPS,
      terms: INDIVIDUAL_TERMS_SECTIONS,
      importantInfo: IMPORTANT_INFORMATION_ITEMS,
      participationRules: PARTICIPATION_RULES_SUMMARY,
    };
  }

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

export async function fetchMyGiveawayStatus(giveawayId, mode = 'demo') {
  if (mode === 'backend') {
    if (!getAccessToken()) {
      return {
        isMockData: false,
        isLoggedIn: false,
        currentUserId: null,
        maskedUserId: null,
        balances: { VEs: 0, SVEs: 0, Tokens: 0 },
        entriesCount: 0,
        targetEntriesGoal: 40,
        participatingGiveawayIds: [],
        participatingPrizeIds: [],
      };
    }
    const res = await apiRequest(`/giveaways/${encodeURIComponent(giveawayId)}/my-status`);
    return {
      isMockData: false,
      isLoggedIn: true,
      currentUserId: res.userId,
      maskedUserId: res.maskedUserId,
      balances: res.balances,
      entriesCount: res.hasParticipated ? 1 : 0,
      targetEntriesGoal: 40,
      participatingGiveawayIds: res.hasParticipated ? [res.giveawayId] : [],
      participatingPrizeIds: res.participation?.prizeId ? [res.participation.prizeId] : [],
      isWinner: res.isWinner,
      matchedWinner: res.matchedWinner,
      claimStatus: res.claimStatus,
    };
  }

  return Promise.resolve({ ...MOCK_USER_STATUS });
}

export async function loginBackendUser(email, password) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });
  return res.user;
}

export async function registerBackendUser(displayName, email, password) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ displayName, email, password }),
  });
  setAuthTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });
  return res.user;
}

export function logoutBackendUser() {
  clearAuthTokens();
}

export async function joinGiveawayBackend({ giveawayId, prizeId, prizeSlug }) {
  const [deviceHash] = await Promise.all([getClientDeviceHash()]);
  const idempotencyKey = generateIdempotencyKey();

  return apiRequest(`/giveaways/${encodeURIComponent(prizeSlug || giveawayId)}/join`, {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey,
      'x-device-hash': deviceHash,
    },
    // Zero-trust: send ONLY target IDs, never amount, currency, or userId
    body: JSON.stringify({ giveawayId, prizeId }),
  });
}

export async function submitPrizeClaimBackend({ giveawayId, formValues }) {
  const deviceHash = await getClientDeviceHash();
  return apiRequest(`/giveaways/${encodeURIComponent(giveawayId)}/claim`, {
    method: 'POST',
    headers: {
      'x-device-hash': deviceHash,
    },
    body: JSON.stringify(formValues),
  });
}
