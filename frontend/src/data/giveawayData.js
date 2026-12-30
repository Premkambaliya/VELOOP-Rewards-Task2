import { GIVEAWAY_ASSETS } from '../assets';
import { GIVEAWAY_STATUS, PRIZE_TYPES } from '../utils/prizeHelpers';

/**
 * Structured API-shaped mock data for frontend development.
 * Note: Marked internally as mock/demo data; will be replaced by live backend responses in Phase 7.
 */
const NOW = Date.now();
const TWELVE_DAYS_MS = ((12 * 24 + 8) * 60 + 45) * 60 * 1000 + 32 * 1000;
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export const MOCK_GIVEAWAY_RESPONSE = {
  isMockData: true,
  serverTime: new Date(NOW).toISOString(),
  stats: {
    totalGiveaways: 24,
    totalParticipants: 8540,
    prizesWon: 1240,
    isDemoLabel: 'Demo development metrics',
  },
  currentGiveaway: {
    id: 'GW-2026-08',
    slug: 'summer-rewards-giveaway',
    title: 'Summer Rewards Giveaway',
    badge: 'EXCLUSIVE GIVEAWAY',
    headline: 'Giveaway Rewards',
    description:
      'Complete eligible activities, collect entries, and participate transparently for a chance to win verified tech & gift rewards.',
    status: GIVEAWAY_STATUS.ACTIVE,
    startDate: new Date(NOW - 3 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(NOW + TWELVE_DAYS_MS).toISOString(),
    nextStartDate: new Date(NOW + THREE_DAYS_MS).toISOString(),
    participants: 8540,
    prizes: [
      {
        id: 'PRIZE-001',
        slug: 'iphone-15-pro',
        category: 'tech',
        position: '1st Prize',
        name: 'iPhone 15 Pro',
        image: GIVEAWAY_ASSETS.prizes.iphone15Pro,
        shortDescription: '256GB Titanium flagship smartphone unlocked for global networks.',
        type: PRIZE_TYPES.PHYSICAL,
        currency: 'VEs',
        entryFee: 250,
        winnerCount: 1,
        participants: 2340,
        estimatedValue: '₹1,34,900',
        claimDeadlineDays: 7,
      },
      {
        id: 'PRIZE-002',
        slug: 'apple-watch',
        category: 'tech',
        position: '2nd Prize',
        name: 'Apple Watch Series 9',
        image: GIVEAWAY_ASSETS.prizes.appleWatch,
        shortDescription: 'GPS + Cellular smartwatch with Always-On Retina display.',
        type: PRIZE_TYPES.PHYSICAL,
        currency: 'VEs',
        entryFee: 200,
        winnerCount: 3,
        participants: 1890,
        estimatedValue: '₹44,900',
        claimDeadlineDays: 7,
      },
      {
        id: 'PRIZE-003',
        slug: 'airpods',
        category: 'tech',
        position: '3rd Prize',
        name: 'AirPods Pro (2nd Gen)',
        image: GIVEAWAY_ASSETS.prizes.airpodsPro,
        shortDescription: 'Active Noise Cancellation wireless earbuds with MagSafe case.',
        type: PRIZE_TYPES.PHYSICAL,
        currency: 'SVEs',
        entryFee: 500,
        winnerCount: 5,
        participants: 1620,
        estimatedValue: '₹24,900',
        claimDeadlineDays: 7,
      },
      {
        id: 'PRIZE-004',
        slug: 'amazon-2000',
        category: 'voucher',
        position: 'Lucky Draw',
        name: '₹2,000 Amazon Voucher',
        image: GIVEAWAY_ASSETS.prizes.amazon2000,
        shortDescription: 'Official Amazon Pay digital gift card delivered directly to your inbox.',
        type: PRIZE_TYPES.GIFT_CARD,
        currency: 'VEs',
        entryFee: 500,
        winnerCount: 10,
        participants: 1450,
        estimatedValue: '₹2,000',
        claimDeadlineDays: 7,
      },
      {
        id: 'PRIZE-005',
        slug: 'amazon-500',
        category: 'voucher',
        position: 'Lucky Draw',
        name: '₹500 Amazon Voucher',
        image: GIVEAWAY_ASSETS.prizes.amazon500,
        shortDescription: 'Instant redeemable Amazon shopping gift voucher.',
        type: PRIZE_TYPES.GIFT_CARD,
        currency: 'VEs',
        entryFee: 300,
        winnerCount: 10,
        participants: 820,
        estimatedValue: '₹500',
        claimDeadlineDays: 7,
      },
      {
        id: 'PRIZE-006',
        slug: 'amazon-20',
        category: 'voucher',
        position: 'Quick Entry',
        name: '₹20 Voucher',
        image: GIVEAWAY_ASSETS.prizes.amazon20,
        shortDescription: 'Accessible token-entry reward voucher for active community members.',
        type: PRIZE_TYPES.DIGITAL,
        currency: 'Tokens',
        entryFee: 2000,
        winnerCount: 25,
        participants: 420,
        estimatedValue: '₹20',
        claimDeadlineDays: 7,
      },
    ],
  },
};

export const HOW_TO_PARTICIPATE_STEPS = [
  {
    step: '01',
    title: 'Sign Up / Login',
    description: 'Access your verified VELOOP Rewards account to unlock giveaway participation.',
    iconKey: 'userCheck',
  },
  {
    step: '02',
    title: 'Complete Tasks',
    description: 'Finish eligible platform activities to build your VEs, SVEs, and Token balances.',
    iconKey: 'checkCircle',
  },
  {
    step: '03',
    title: 'Earn Entries',
    description: 'Select a reward card, review transparent rules, and confirm your entry.',
    iconKey: 'ticket',
  },
  {
    step: '04',
    title: 'Win Rewards',
    description: 'Winners are announced once the countdown ends and can claim directly online.',
    iconKey: 'trophy',
  },
];

export const TRUST_PILLARS = [
  {
    id: 'transparent',
    title: '100% Transparent',
    description: 'Giveaway rules, entry fees, and winner counts are clearly displayed upfront before you join.',
    iconKey: 'eye',
  },
  {
    id: 'secure',
    title: 'Secure',
    description: 'User account details and prize claim information are handled responsibly and never exposed publicly.',
    iconKey: 'lock',
  },
  {
    id: 'fair',
    title: 'Fair Participation',
    description: 'Participation limits and anti-abuse checks keep every giveaway fair for genuine community members.',
    iconKey: 'scale',
  },
  {
    id: 'reward-clarity',
    title: 'Reward Transparency',
    description: 'Every prize lists exact currency requirements, winner limits, and clear fulfillment expectations.',
    iconKey: 'award',
  },
];

export const GIVEAWAY_RULES = [
  {
    id: 'eligibility',
    title: 'Eligibility',
    detail: 'Open to active, verified VELOOP Rewards users meeting the minimum account standing requirements.',
  },
  {
    id: 'participation',
    title: 'Participation Requirements',
    detail: 'Users must review the individual giveaway page and hold sufficient VEs, SVEs, or Tokens before joining.',
  },
  {
    id: 'entry-rules',
    title: 'Entry Rules',
    detail: 'By default, one participation per user is allowed per giveaway event unless explicitly noted otherwise.',
  },
  {
    id: 'winner-selection',
    title: 'Winner Selection',
    detail: 'Winners are finalized server-side after the giveaway countdown closes, strictly matching configured winner counts.',
  },
  {
    id: 'claim-period',
    title: 'Prize Claim Period',
    detail: 'Selected winners must submit verification and delivery details within 7 days of winner announcement.',
  },
  {
    id: 'disqualification',
    title: 'Disqualification Conditions',
    detail: 'Incomplete profiles, expired claim windows, or policy violations may result in prize forfeiture.',
  },
  {
    id: 'fraud-policy',
    title: 'Fraud & Abuse Policy',
    detail: 'Duplicate accounts, automated scripts, or suspicious multi-device participation attempts are flagged and blocked.',
  },
];

export const GIVEAWAY_FAQ = [
  {
    id: 'faq-1',
    question: 'How do I participate?',
    answer:
      'Sign in to your VELOOP Rewards account, pick any active prize card, and click "Join Now" to open its dedicated details page. Review the entry fee, verify your balance, and confirm your participation.',
  },
  {
    id: 'faq-2',
    question: 'How are winners selected?',
    answer:
      'Once the giveaway ends, eligible participations are locked and winners are selected through VELOOP’s backend-controlled selection process matching the exact winner count configured for each prize.',
  },
  {
    id: 'faq-3',
    question: 'When are winners announced?',
    answer:
      'Winners are announced after the live countdown reaches zero and server-side verification finishes. Active giveaways never display premature winners.',
  },
  {
    id: 'faq-4',
    question: 'What happens if I win?',
    answer:
      'If your account ID matches the finalized winner list, you will see a personalized Congratulations banner and a "Claim Your Prize" button directly on the Giveaway page.',
  },
  {
    id: 'faq-5',
    question: 'How do I claim my prize?',
    answer:
      'Physical prizes (iPhone, Apple Watch, AirPods) collect shipping details such as name, phone, address, city, state, and PIN code. Amazon Gift Cards collect only your verified email address.',
  },
  {
    id: 'faq-6',
    question: 'Can I participate in multiple giveaways?',
    answer:
      'Yes! You can participate once per active giveaway event, and when a new giveaway cycle begins, you are eligible to join again.',
  },
  {
    id: 'faq-7',
    question: 'What happens after the giveaway ends?',
    answer:
      'New entries are locked, winners are finalized and published with masked IDs for privacy, and completed winners later move to the Previous Winners tab when the next giveaway launches.',
  },
];

export const INDIVIDUAL_HOW_IT_WORKS_STEPS = [
  { step: '01', title: 'Review the giveaway', detail: 'Inspect the prize details, winner count, and eligibility.' },
  { step: '02', title: 'Check your eligibility', detail: 'Confirm your VELOOP account status and wallet balance.' },
  { step: '03', title: 'Pay the required entry amount', detail: 'Authorize the exact VEs, SVEs, or Tokens entry fee.' },
  { step: '04', title: 'Your participation is recorded', detail: 'Receive an instant confirmation and entry record.' },
  { step: '05', title: 'Wait until the giveaway ends', detail: 'Track the live countdown until submissions lock.' },
  { step: '06', title: 'Winner is selected', detail: 'Backend selection finalizes winners matching configured limits.' },
  { step: '07', title: 'Winner claims the prize', detail: 'Selected winners submit shipping or email details to receive rewards.' },
];

export const INDIVIDUAL_TERMS_SECTIONS = [
  {
    id: 'term-eligibility',
    title: 'Eligibility',
    text: 'Open to registered, verified VELOOP Rewards account holders in good standing.',
  },
  {
    id: 'term-entry',
    title: 'Entry Requirement',
    text: 'Requires the exact currency and amount displayed on this page (VEs, SVEs, or Tokens).',
  },
  {
    id: 'term-participation',
    title: 'Participation',
    text: 'Confirmed entries are recorded per giveaway event after balance verification and confirmation.',
  },
  {
    id: 'term-duration',
    title: 'Giveaway Duration',
    text: 'Participation is accepted strictly between the official start and end timestamps.',
  },
  {
    id: 'term-selection',
    title: 'Winner Selection & Announcement',
    text: 'Winners are finalized server-side after the giveaway closes and published on the Winners tab with masked IDs.',
  },
  {
    id: 'term-claim',
    title: 'Prize Claim & Deadline',
    text: 'Winners must submit valid fulfillment details within 7 days of announcement before the claim window expires.',
  },
  {
    id: 'term-disqualification',
    title: 'Disqualification',
    text: 'Suspicious, fraudulent, abusive, or rule-breaking activity may result in disqualification according to platform rules.',
  },
  {
    id: 'term-refund',
    title: 'Refund / Entry Policy (Placeholder)',
    text: '[Placeholder Content — Pending VELOOP Legal Confirmation] Entry fees deducted upon confirmation are final for the active giveaway cycle unless an event is cancelled by platform administration.',
    isPlaceholder: true,
  },
];

export const IMPORTANT_INFORMATION_ITEMS = [
  'Exact entry currency (VEs, SVEs, or Tokens) is enforced per reward.',
  'Entry amount is shown upfront and verified against your balance before confirmation.',
  'Giveaway duration and live countdown lock automatically when the timer expires.',
  'Number of winners is fixed per prize configuration (e.g., 1 winner for iPhone 15 Pro).',
  'Prize details and fulfillment method (Physical shipping vs Email gift card) are listed below.',
  'Winner selection is server-controlled; active giveaways never display premature winners.',
  'Claim requirements match the prize type — gift cards never request your home address.',
  'Account eligibility requires an active, authenticated VELOOP Rewards profile.',
  'Fraud prevention monitors duplicate devices, rapid retries, and abnormal patterns.',
  'Platform rules apply to all active, upcoming, and archived giveaway events.',
];

export const PARTICIPATION_RULES_SUMMARY = [
  { label: 'One participation per user', value: 'Enforced per giveaway event (Demo rule)' },
  { label: 'Multiple entries', value: 'Not permitted for single-entry pools unless specified' },
  { label: 'Re-entry', value: 'Allowed once a new giveaway cycle begins' },
  { label: 'Additional entries through tasks', value: 'Supported via eligible VELOOP platform tasks (Demo)' },
];

export const WINNER_SLIDER_MESSAGES = [
  { id: 'ws-1', maskedUserId: 'VE****21', prizeName: 'iPhone 15 Pro', giveawayTitle: 'August Reward Rush' },
  { id: 'ws-2', maskedUserId: 'VE****83', prizeName: 'Apple Watch Series 9', giveawayTitle: 'August Reward Rush' },
  { id: 'ws-3', maskedUserId: 'VE****54', prizeName: 'AirPods Pro (2nd Gen)', giveawayTitle: 'Summer Rewards' },
  { id: 'ws-4', maskedUserId: 'VE****92', prizeName: '₹2,000 Amazon Gift Card', giveawayTitle: 'Summer Rewards' },
];

/**
 * Current giveaway winner distribution (shown ONLY when giveaway status === ENDED).
 * Enforces 1 iPhone winner + configurable multi-winners for other prizes.
 */
export const ENDED_GIVEAWAY_WINNERS = [
  // 1st Prize: iPhone 15 Pro (Strictly 1 Winner)
  {
    id: 'WIN-001',
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-001',
    prizeName: 'iPhone 15 Pro',
    prizeType: PRIZE_TYPES.PHYSICAL,
    prizeCategory: '1st Prize',
    userId: 'VE88442',
    maskedUserId: 'VE****42',
    date: '19 Aug 2026',
    status: 'Winner Verified',
  },
  // 2nd Prize: Apple Watch Series 9 (3 Winners — includes VE10025 for Physical Winner demo)
  {
    id: 'WIN-002',
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-002',
    prizeName: 'Apple Watch Series 9',
    prizeType: PRIZE_TYPES.PHYSICAL,
    prizeCategory: '2nd Prize',
    userId: 'VE10025',
    maskedUserId: 'VE****25',
    date: '19 Aug 2026',
    status: 'Winner Verified',
  },
  {
    id: 'WIN-003',
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-002',
    prizeName: 'Apple Watch Series 9',
    prizeType: PRIZE_TYPES.PHYSICAL,
    prizeCategory: '2nd Prize',
    userId: 'VE33191',
    maskedUserId: 'VE****91',
    date: '19 Aug 2026',
    status: 'Winner Verified',
  },
  {
    id: 'WIN-004',
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-002',
    prizeName: 'Apple Watch Series 9',
    prizeType: PRIZE_TYPES.PHYSICAL,
    prizeCategory: '2nd Prize',
    userId: 'VE41219',
    maskedUserId: 'VE****19',
    date: '19 Aug 2026',
    status: 'Winner Verified',
  },
  // 3rd Prize: AirPods Pro (5 Winners)
  ...['27', '64', '11', '78', '09'].map((suffix, idx) => ({
    id: `WIN-AP-${idx + 1}`,
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-003',
    prizeName: 'AirPods Pro (2nd Gen)',
    prizeType: PRIZE_TYPES.PHYSICAL,
    prizeCategory: '3rd Prize',
    userId: `VE500${suffix}`,
    maskedUserId: `VE****${suffix}`,
    date: '19 Aug 2026',
    status: 'Winner Verified',
  })),
  // Lucky Draw: ₹2,000 Amazon Voucher (10 Winners — includes VE10025_GC alias for Gift Card demo)
  ...['14', '36', '48', '52', '61', '73', '84', '89', '95', '99'].map((suffix, idx) => ({
    id: `WIN-AZ-${idx + 1}`,
    giveawayId: 'GW-2026-08',
    prizeId: 'PRIZE-004',
    prizeName: '₹2,000 Amazon Voucher',
    prizeType: PRIZE_TYPES.GIFT_CARD,
    prizeCategory: 'Lucky Draw',
    userId: idx === 0 ? 'VE10025_GC' : `VE700${suffix}`,
    maskedUserId: idx === 0 ? 'VE****25' : `VE****${suffix}`,
    date: '19 Aug 2026',
    status: 'Winner Verified',
  })),
];

export const PREVIOUS_GIVEAWAY_WINNERS = [
  {
    id: 'PREV-001',
    giveawayId: 'GW-2026-07',
    giveawayName: 'August Reward Rush',
    maskedUserId: 'VE****82',
    prizeName: 'iPhone 15 Pro',
    prizeCategory: 'Flagship Tech',
    date: '05 Aug 2026',
    status: 'Prize Delivered ✓',
  },
  {
    id: 'PREV-002',
    giveawayId: 'GW-2026-07',
    giveawayName: 'August Reward Rush',
    maskedUserId: 'VE****42',
    prizeName: 'Apple Watch Series 9',
    prizeCategory: 'Wearables',
    date: '06 Aug 2026',
    status: 'Prize Delivered ✓',
  },
  {
    id: 'PREV-003',
    giveawayId: 'GW-2026-06',
    giveawayName: 'Summer Rewards',
    maskedUserId: 'VE****67',
    prizeName: 'AirPods Pro (2nd Gen)',
    prizeCategory: 'Audio',
    date: '22 Jul 2026',
    status: 'Prize Delivered ✓',
  },
  {
    id: 'PREV-004',
    giveawayId: 'GW-2026-06',
    giveawayName: 'Summer Rewards',
    maskedUserId: 'VE****15',
    prizeName: '₹2,000 Amazon Voucher',
    prizeCategory: 'Gift Card',
    date: '22 Jul 2026',
    status: 'Claimed ✓',
  },
];

export const MOCK_USER_STATUS = {
  isMockData: true,
  isLoggedIn: true,
  currentUserId: 'VE10025',
  maskedUserId: 'VE****25',
  displayName: 'Alex (Demo)',
  balances: {
    VEs: 850,
    SVEs: 1200,
    Tokens: 3500,
  },
  entriesCount: 24,
  targetEntriesGoal: 40,
  participatingGiveawayIds: [],
  participatingPrizeIds: [],
};
