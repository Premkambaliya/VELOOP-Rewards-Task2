import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  Giveaway,
  GiveawayParticipation,
  GiveawayWinner,
  Prize,
  User,
} from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { maskUserId } from '../utils/masking.js';
import { AUDIT_ACTIONS, recordAuditLog } from './auditService.js';

/**
 * Cryptographically unbiased shuffle using crypto.randomInt (Fisher-Yates).
 */
function secureShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Server-controlled winner selection (Backend Sections 30-33).
 * - Only allowed after giveaway ends (status === ENDED or now > endAt)
 * - Strictly enforces configured winnerCount per prize (e.g. 1 iPhone winner)
 * - Excludes FLAGGED / BLOCKED participations from eligibility
 * - Atomic transaction prevents duplicate/excess winner creation on concurrent runs
 */
export async function selectWinnersForGiveaway({
  giveawayIdOrSlug,
  adminUserId,
  requestId = crypto.randomUUID(),
}) {
  const giveaway = await Giveaway.findOne({
    $or: [{ giveawayId: giveawayIdOrSlug }, { slug: giveawayIdOrSlug }],
  });

  if (!giveaway) {
    throw new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Giveaway was not found.');
  }

  const now = new Date();
  const effectiveStatus = giveaway.getAuthoritativeStatus(now);
  if (effectiveStatus === 'ACTIVE' || effectiveStatus === 'UPCOMING') {
    throw new AppError(
      400,
      ERROR_CODES.GIVEAWAY_NOT_ACTIVE,
      'Winners can only be selected after the giveaway has ended.'
    );
  }

  const prizes = await Prize.find({ giveawayId: giveaway.giveawayId }).sort({ prizeId: 1 }).lean();
  if (!prizes.length) {
    throw new AppError(404, ERROR_CODES.PRIZE_NOT_FOUND, 'No prizes configured for this giveaway.');
  }

  const eligibleParticipations = await GiveawayParticipation.find({
    giveawayId: giveaway.giveawayId,
    status: 'CONFIRMED',
  }).lean();

  const users = await User.find({
    userId: { $in: eligibleParticipations.map((p) => p.userId) },
    isSuspended: false,
    isEligible: true,
  })
    .select('userId maskedUserId')
    .lean();

  const validUsersMap = new Map(users.map((u) => [u.userId, u]));
  const session = await mongoose.startSession();
  const createdWinners = [];

  try {
    await session.withTransaction(async () => {
      // Acquire transactional write-lock on the Giveaway row to serialize concurrent winner selection runs
      await Giveaway.findOneAndUpdate(
        { giveawayId: giveaway.giveawayId },
        {
          $set: {
            ...(giveaway.status === 'ACTIVE' && now > giveaway.endAt ? { status: 'ENDED' } : {}),
            updatedAt: now,
          },
        },
        { session }
      );

      const existingWinners = await GiveawayWinner.find({
        giveawayId: giveaway.giveawayId,
      })
        .session(session)
        .lean();

      const alreadyWonUserIds = new Set(existingWinners.map((w) => w.userId));
      const usedSlotsByPrize = new Map();
      for (const w of existingWinners) {
        if (!usedSlotsByPrize.has(w.prizeId)) usedSlotsByPrize.set(w.prizeId, new Set());
        usedSlotsByPrize.get(w.prizeId).add(w.slotIndex);
      }

      for (const prize of prizes) {
        const usedSlots = usedSlotsByPrize.get(prize.prizeId) || new Set();
        const availableSlots = [];
        for (let s = 0; s < prize.winnerCount; s += 1) {
          if (!usedSlots.has(s)) availableSlots.push(s);
        }
        if (availableSlots.length === 0) continue;

        // Prefer participants who entered this prize; fall back to remaining event pool if needed
        const prizePool = eligibleParticipations.filter(
          (p) =>
            p.prizeId === prize.prizeId &&
            validUsersMap.has(p.userId) &&
            !alreadyWonUserIds.has(p.userId)
        );
        const fallbackPool = eligibleParticipations.filter(
          (p) =>
            p.prizeId !== prize.prizeId &&
            validUsersMap.has(p.userId) &&
            !alreadyWonUserIds.has(p.userId)
        );

        const candidates = [...secureShuffle(prizePool), ...secureShuffle(fallbackPool)];
        const chosen = candidates.slice(0, availableSlots.length);

        const deadlineAt = new Date(
          now.getTime() + (prize.claimDeadlineDays || 7) * 24 * 60 * 60 * 1000
        );

        for (let idx = 0; idx < chosen.length; idx += 1) {
          const pick = chosen[idx];
          const slotIndex = availableSlots[idx];
          alreadyWonUserIds.add(pick.userId);
          const userMeta = validUsersMap.get(pick.userId);
          const [winnerDoc] = await GiveawayWinner.create(
            [
              {
                giveawayId: giveaway.giveawayId,
                prizeId: prize.prizeId,
                slotIndex,
                userId: pick.userId,
                maskedUserId: userMeta?.maskedUserId || maskUserId(pick.userId),
                prizeName: prize.name,
                prizeCategory: prize.position,
                prizeType: prize.type,
                selectionMethod: 'BACKEND_CRYPTO_RANDOM',
                selectedAt: now,
                claimDeadlineAt: deadlineAt,
                status: 'SELECTED',
              },
            ],
            { session }
          );
          createdWinners.push(winnerDoc);
        }
      }
    });
  } catch (err) {
    // If another concurrent transaction beat us to the exact slotIndex, treat idempotently
    if (err?.code !== 11000) {
      throw err;
    }
  } finally {
    await session.endSession();
  }

  await recordAuditLog({
    userId: adminUserId,
    action: AUDIT_ACTIONS.WINNER_SELECTED,
    giveawayId: giveaway.giveawayId,
    result: 'SUCCESS',
    requestId,
    metadata: { newlySelectedCount: createdWinners.length },
  });

  const allWinners = await GiveawayWinner.find({ giveawayId: giveaway.giveawayId })
    .sort({ prizeId: 1, selectedAt: 1 })
    .lean();

  return allWinners.map((w) => ({
    id: String(w._id),
    giveawayId: w.giveawayId,
    prizeId: w.prizeId,
    maskedUserId: w.maskedUserId,
    prizeName: w.prizeName,
    prizeCategory: w.prizeCategory,
    prizeType: w.prizeType,
    selectedAt: w.selectedAt,
    claimDeadlineAt: w.claimDeadlineAt,
    status: w.status,
  }));
}
