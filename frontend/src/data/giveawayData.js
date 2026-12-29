import { GIVEAWAY_ASSETS } from '../assets';
import { GIVEAWAY_STATUS, PRIZE_TYPES } from '../utils/prizeHelpers';

/**
 * Structured API-shaped mock data for frontend development.
 * Note: Marked internally as mock/demo data; will be replaced by live backend responses in Phase 7.
 */
const NOW = Date.now();
const TWELVE_DAYS_MS = ((12 * 24 + 8) * 60 + 45) * 60 * 1000 + 32 * 1000;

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
    participants: 8540,
    prizes: [
      {
        id: 'PRIZE-001',
        slug: 'iphone-15-pro',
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
};
