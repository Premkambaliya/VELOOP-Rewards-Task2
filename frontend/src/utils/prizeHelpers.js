/**
 * Reusable prize-type, currency, user-state, and countdown helpers.
 * Keeps business logic decoupled from individual UI components.
 */

export const GIVEAWAY_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  ENDED: 'ENDED',
  UPCOMING: 'UPCOMING',
  ARCHIVED: 'ARCHIVED',
});

export const USER_STATES = Object.freeze({
  VISITOR: 'VISITOR',
  LOGGED_IN_NOT_JOINED: 'LOGGED_IN_NOT_JOINED',
  PARTICIPANT: 'PARTICIPANT',
  WINNER: 'WINNER',
  NON_WINNER: 'NON_WINNER',
});

export const VIEW_STATES = Object.freeze({
  READY: 'READY',
  LOADING: 'LOADING',
  EMPTY: 'EMPTY',
  ERROR: 'ERROR',
});

export const CLAIM_STATUS = Object.freeze({
  NOT_SUBMITTED: 'NOT_SUBMITTED',
  SUBMITTED: 'SUBMITTED',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  EXPIRED: 'EXPIRED',
});

export const CLAIM_STATUS_META = Object.freeze({
  [CLAIM_STATUS.NOT_SUBMITTED]: {
    label: 'Action Required',
    headline: 'Claim Your Prize',
    description: 'Submit your fulfillment details within the 7-day claim window.',
    tone: 'primary',
  },
  [CLAIM_STATUS.SUBMITTED]: {
    label: 'Claim Submitted ✓',
    headline: 'Claim Submitted ✓',
    description: 'Our team will process your prize shortly.',
    tone: 'emerald',
  },
  [CLAIM_STATUS.PROCESSING]: {
    label: 'Processing',
    headline: 'Prize Verification In Progress',
    description: 'Your submitted details are currently being verified.',
    tone: 'amber',
  },
  [CLAIM_STATUS.COMPLETED]: {
    label: 'Completed',
    headline: 'Prize Delivered ✓',
    description: 'Your reward has been fulfilled and delivered.',
    tone: 'emerald',
  },
  [CLAIM_STATUS.EXPIRED]: {
    label: 'Expired',
    headline: 'Claim Window Expired',
    description: 'The 7-day prize claim deadline has passed.',
    tone: 'danger',
  },
});

export const PRIZE_TYPES = Object.freeze({
  PHYSICAL: 'PHYSICAL',
  GIFT_CARD: 'GIFT_CARD',
  DIGITAL: 'DIGITAL',
});

export const PRIZE_TYPE_CONFIG = Object.freeze({
  [PRIZE_TYPES.PHYSICAL]: {
    label: 'Physical Reward',
    claimMethod: 'Shipping Address Verification',
    requiredFields: ['fullName', 'phone', 'address', 'city', 'state', 'pinCode'],
  },
  [PRIZE_TYPES.GIFT_CARD]: {
    label: 'Gift Card',
    claimMethod: 'Verified Email Delivery',
    requiredFields: ['email'],
  },
  [PRIZE_TYPES.DIGITAL]: {
    label: 'Digital Voucher',
    claimMethod: 'Account / Email Delivery',
    requiredFields: ['email'],
  },
});

export const CURRENCY_CONFIG = Object.freeze({
  VEs: {
    code: 'VEs',
    label: 'VEs',
    fullName: 'VELOOP Earnings',
    shortTag: 'VE',
  },
  SVEs: {
    code: 'SVEs',
    label: 'SVEs',
    fullName: 'Super VELOOP Earnings',
    shortTag: 'SVE',
  },
  Tokens: {
    code: 'Tokens',
    label: 'Tokens',
    fullName: 'VELOOP Tokens',
    shortTag: 'TK',
  },
});

/**
 * Format an entry fee with its currency label cleanly.
 */
export function formatEntryCost(amount, currency) {
  const safeAmount = Number(amount || 0).toLocaleString('en-IN');
  const currencyMeta = CURRENCY_CONFIG[currency];
  return `${safeAmount} ${currencyMeta ? currencyMeta.label : currency}`;
}

/**
 * Format large participant/reward counts into readable shorthand (e.g. 8540 -> 8.5K+).
 */
export function formatCompactMetric(value) {
  const num = Number(value || 0);
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K+`;
  }
  return num.toLocaleString('en-IN');
}

/**
 * Check whether user balances satisfy a prize's currency & fee requirement.
 */
export function checkBalanceEligibility(userBalances = {}, prize = {}) {
  const currency = prize.currency;
  const required = Number(prize.entryFee || 0);
  const available = Number(userBalances[currency] || 0);
  const deficit = Math.max(0, required - available);

  return {
    currency,
    required,
    available,
    deficit,
    isSufficient: available >= required,
  };
}

/**
 * Break down remaining milliseconds into padded days/hours/minutes/seconds.
 */
export function getRemainingTimeParts(targetIsoDate, nowMs = Date.now()) {
  const targetMs = new Date(targetIsoDate).getTime();
  const diff = Math.max(0, targetMs - nowMs);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    totalMs: diff,
    isExpired: diff <= 0,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

/**
 * Format concise remaining label for prize cards (e.g. "12d remaining").
 */
export function formatShortRemaining(targetIsoDate, status) {
  if (status === GIVEAWAY_STATUS.ENDED) return 'Ended';
  if (status === GIVEAWAY_STATUS.UPCOMING) return 'Starts in 3d';
  const parts = getRemainingTimeParts(targetIsoDate);
  const d = Number(parts.days);
  const h = Number(parts.hours);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${Number(parts.minutes)}m left`;
  return `${Number(parts.minutes)}m ${Number(parts.seconds)}s left`;
}

/**
 * Determine primary Hero CTA label & behavior from giveaway status + user state.
 */
export function getPrimaryCtaConfig({ giveawayStatus, userState, notifySubscribed }) {
  if (giveawayStatus === GIVEAWAY_STATUS.UPCOMING) {
    return {
      label: notifySubscribed ? 'Reminder Set ✓' : 'Notify Me',
      tone: 'upcoming',
      actionType: 'notify',
    };
  }

  if (giveawayStatus === GIVEAWAY_STATUS.ENDED) {
    if (userState === USER_STATES.WINNER) {
      return {
        label: 'Claim Your Prize',
        tone: 'winner',
        actionType: 'scroll-status',
      };
    }
    return {
      label: 'View Winners',
      tone: 'ended',
      actionType: 'scroll-winners',
    };
  }

  switch (userState) {
    case USER_STATES.VISITOR:
      return {
        label: 'Login to Participate',
        tone: 'primary',
        actionType: 'scroll-prizes',
      };
    case USER_STATES.PARTICIPANT:
      return {
        label: "You're Participating ✓",
        tone: 'success',
        actionType: 'scroll-prizes',
      };
    default:
      return {
        label: 'Join Giveaway',
        tone: 'primary',
        actionType: 'scroll-prizes',
      };
  }
}
