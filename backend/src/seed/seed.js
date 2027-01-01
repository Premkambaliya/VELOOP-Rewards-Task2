import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import {
  AuditLog,
  FraudEvent,
  Giveaway,
  GiveawayEntryTransaction,
  GiveawayParticipation,
  GiveawayWinner,
  Prize,
  PrizeClaim,
  User,
} from '../models/index.js';
import { logger } from '../utils/logger.js';
import { maskUserId } from '../utils/masking.js';

export async function seedDatabase({ reset = true } = {}) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Giveaway.deleteMany({}),
      Prize.deleteMany({}),
      GiveawayParticipation.deleteMany({}),
      GiveawayEntryTransaction.deleteMany({}),
      GiveawayWinner.deleteMany({}),
      PrizeClaim.deleteMany({}),
      FraudEvent.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
  }

  const now = Date.now();
  const twelveDaysMs = ((12 * 24 + 8) * 60 + 45) * 60 * 1000 + 32 * 1000;
  const userPassHash = await bcrypt.hash('Demo@1234', 10);
  const adminPassHash = await bcrypt.hash('Admin@1234', 10);

  await User.insertMany([
    {
      userId: 'VE10025',
      email: 'alex@veloop.demo',
      passwordHash: userPassHash,
      displayName: 'Alex (Demo)',
      maskedUserId: maskUserId('VE10025'),
      role: 'user',
      balances: { VEs: 850, SVEs: 1200, Tokens: 3500 },
      accountCreatedAt: new Date(now - 90 * 24 * 60 * 60 * 1000),
    },
    {
      userId: 'VE10026',
      email: 'lowbal@veloop.demo',
      passwordHash: userPassHash,
      displayName: 'Riya (Low Balance)',
      maskedUserId: maskUserId('VE10026'),
      role: 'user',
      balances: { VEs: 120, SVEs: 250, Tokens: 900 },
      accountCreatedAt: new Date(now - 45 * 24 * 60 * 60 * 1000),
    },
    {
      userId: 'VE99999',
      email: 'admin@veloop.demo',
      passwordHash: adminPassHash,
      displayName: 'VELOOP Admin',
      maskedUserId: maskUserId('VE99999'),
      role: 'admin',
      balances: { VEs: 5000, SVEs: 5000, Tokens: 10000 },
      accountCreatedAt: new Date(now - 365 * 24 * 60 * 60 * 1000),
    },
  ]);

  await Giveaway.insertMany([
    {
      giveawayId: 'GW-2026-08',
      slug: 'summer-rewards-giveaway',
      title: 'Summer Rewards Giveaway',
      badge: 'EXCLUSIVE GIVEAWAY',
      headline: 'Giveaway Rewards',
      description:
        'Complete eligible activities, collect entries, and participate transparently for a chance to win verified tech & gift rewards.',
      status: 'ACTIVE',
      startAt: new Date(now - 3 * 24 * 60 * 60 * 1000),
      endAt: new Date(now + twelveDaysMs),
      nextStartAt: new Date(now + 15 * 24 * 60 * 60 * 1000),
      participantsCount: 8540,
      rules: [
        {
          id: 'eligibility',
          title: 'Eligibility',
          detail: 'Open to active, verified VELOOP Rewards users meeting minimum account standing.',
        },
        {
          id: 'entry-rules',
          title: 'Entry Rules',
          detail: 'One participation per user per giveaway event enforced at database level.',
        },
      ],
    },
    {
      giveawayId: 'GW-2026-09',
      slug: 'autumn-rewards-giveaway',
      title: 'Autumn Rewards Giveaway',
      badge: 'UPCOMING GIVEAWAY',
      headline: 'Next Giveaway Wave',
      description: 'Upcoming seasonal reward pool opening right after the current giveaway concludes.',
      status: 'UPCOMING',
      startAt: new Date(now + 15 * 24 * 60 * 60 * 1000),
      endAt: new Date(now + 29 * 24 * 60 * 60 * 1000),
      participantsCount: 0,
    },
    {
      giveawayId: 'GW-2026-07',
      slug: 'august-reward-rush',
      title: 'August Reward Rush',
      description: 'Completed August community giveaway event.',
      status: 'ARCHIVED',
      startAt: new Date('2026-07-20T00:00:00Z'),
      endAt: new Date('2026-08-05T18:00:00Z'),
      participantsCount: 6420,
    },
    {
      giveawayId: 'GW-2026-06',
      slug: 'summer-rewards-2026',
      title: 'Summer Rewards',
      description: 'Completed July community giveaway event.',
      status: 'ARCHIVED',
      startAt: new Date('2026-07-01T00:00:00Z'),
      endAt: new Date('2026-07-22T18:00:00Z'),
      participantsCount: 5190,
    },
  ]);

  await Prize.insertMany([
    {
      prizeId: 'PRIZE-001',
      giveawayId: 'GW-2026-08',
      slug: 'iphone-15-pro',
      category: 'tech',
      position: '1st Prize',
      name: 'iPhone 15 Pro',
      shortDescription: '256GB Titanium flagship smartphone unlocked for global networks.',
      imageKey: 'iphone15Pro',
      type: 'PHYSICAL',
      currency: 'VEs',
      entryFee: 250,
      winnerCount: 1,
      participantsCount: 2340,
      estimatedValue: '₹1,34,900',
      claimDeadlineDays: 7,
    },
    {
      prizeId: 'PRIZE-002',
      giveawayId: 'GW-2026-08',
      slug: 'apple-watch',
      category: 'tech',
      position: '2nd Prize',
      name: 'Apple Watch Series 9',
      shortDescription: 'GPS + Cellular smartwatch with Always-On Retina display.',
      imageKey: 'appleWatch',
      type: 'PHYSICAL',
      currency: 'VEs',
      entryFee: 200,
      winnerCount: 3,
      participantsCount: 1890,
      estimatedValue: '₹44,900',
      claimDeadlineDays: 7,
    },
    {
      prizeId: 'PRIZE-003',
      giveawayId: 'GW-2026-08',
      slug: 'airpods',
      category: 'tech',
      position: '3rd Prize',
      name: 'AirPods Pro (2nd Gen)',
      shortDescription: 'Active Noise Cancellation wireless earbuds with MagSafe case.',
      imageKey: 'airpodsPro',
      type: 'PHYSICAL',
      currency: 'SVEs',
      entryFee: 500,
      winnerCount: 5,
      participantsCount: 1620,
      estimatedValue: '₹24,900',
      claimDeadlineDays: 7,
    },
    {
      prizeId: 'PRIZE-004',
      giveawayId: 'GW-2026-08',
      slug: 'amazon-2000',
      category: 'voucher',
      position: 'Lucky Draw',
      name: '₹2,000 Amazon Voucher',
      shortDescription: 'Official Amazon Pay digital gift card delivered directly to your inbox.',
      imageKey: 'amazon2000',
      type: 'GIFT_CARD',
      currency: 'VEs',
      entryFee: 500,
      winnerCount: 10,
      participantsCount: 1450,
      estimatedValue: '₹2,000',
      claimDeadlineDays: 7,
    },
    {
      prizeId: 'PRIZE-005',
      giveawayId: 'GW-2026-08',
      slug: 'amazon-500',
      category: 'voucher',
      position: 'Lucky Draw',
      name: '₹500 Amazon Voucher',
      shortDescription: 'Instant redeemable Amazon shopping gift voucher.',
      imageKey: 'amazon500',
      type: 'GIFT_CARD',
      currency: 'VEs',
      entryFee: 300,
      winnerCount: 10,
      participantsCount: 820,
      estimatedValue: '₹500',
      claimDeadlineDays: 7,
    },
    {
      prizeId: 'PRIZE-006',
      giveawayId: 'GW-2026-08',
      slug: 'amazon-20',
      category: 'voucher',
      position: 'Quick Entry',
      name: '₹20 Voucher',
      shortDescription: 'Accessible token-entry reward voucher for active community members.',
      imageKey: 'amazon20',
      type: 'DIGITAL',
      currency: 'Tokens',
      entryFee: 2000,
      winnerCount: 25,
      participantsCount: 420,
      estimatedValue: '₹20',
      claimDeadlineDays: 7,
    },
  ]);

  await GiveawayWinner.insertMany([
    {
      giveawayId: 'GW-2026-07',
      prizeId: 'HIST-001',
      slotIndex: 0,
      userId: 'VE88482',
      maskedUserId: maskUserId('VE88482'),
      prizeName: 'iPhone 15 Pro',
      prizeCategory: 'Flagship Tech',
      prizeType: 'PHYSICAL',
      selectedAt: new Date('2026-08-05T19:00:00Z'),
      claimDeadlineAt: new Date('2026-08-12T19:00:00Z'),
      status: 'DELIVERED',
    },
    {
      giveawayId: 'GW-2026-07',
      prizeId: 'HIST-002',
      slotIndex: 0,
      userId: 'VE33142',
      maskedUserId: maskUserId('VE33142'),
      prizeName: 'Apple Watch Series 9',
      prizeCategory: 'Wearables',
      prizeType: 'PHYSICAL',
      selectedAt: new Date('2026-08-06T12:00:00Z'),
      claimDeadlineAt: new Date('2026-08-13T12:00:00Z'),
      status: 'DELIVERED',
    },
    {
      giveawayId: 'GW-2026-06',
      prizeId: 'HIST-003',
      slotIndex: 0,
      userId: 'VE55167',
      maskedUserId: maskUserId('VE55167'),
      prizeName: 'AirPods Pro (2nd Gen)',
      prizeCategory: 'Audio',
      prizeType: 'PHYSICAL',
      selectedAt: new Date('2026-07-22T19:00:00Z'),
      claimDeadlineAt: new Date('2026-07-29T19:00:00Z'),
      status: 'DELIVERED',
    },
    {
      giveawayId: 'GW-2026-06',
      prizeId: 'HIST-004',
      slotIndex: 0,
      userId: 'VE66115',
      maskedUserId: maskUserId('VE66115'),
      prizeName: '₹2,000 Amazon Voucher',
      prizeCategory: 'Gift Card',
      prizeType: 'GIFT_CARD',
      selectedAt: new Date('2026-07-22T19:05:00Z'),
      claimDeadlineAt: new Date('2026-07-29T19:05:00Z'),
      status: 'CLAIMED',
    },
  ]);

  logger.info('Seeded VELOOP Giveaway database cleanly.');
}

// Allow running via `npm run seed` directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDatabase(env.mongoUri)
    .then(() => seedDatabase({ reset: true }))
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error({ err }, 'Seed failed');
      process.exit(1);
    });
}
