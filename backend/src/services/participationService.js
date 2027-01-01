import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  Giveaway,
  GiveawayEntryTransaction,
  GiveawayParticipation,
  Prize,
} from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { AUDIT_ACTIONS, recordAuditLog } from './auditService.js';
import { debitUserBalanceAtomic } from './balanceService.js';
import { evaluateParticipationRisk } from './fraudService.js';

async function resolveJoinTarget(idOrSlug, requestedPrizeId) {
  let giveaway = await Giveaway.findOne({
    $or: [{ giveawayId: idOrSlug }, { slug: idOrSlug }],
  });
  let prize = null;

  if (giveaway) {
    if (requestedPrizeId) {
      prize = await Prize.findOne({
        giveawayId: giveaway.giveawayId,
        $or: [{ prizeId: requestedPrizeId }, { slug: requestedPrizeId }],
      });
    } else {
      prize = await Prize.findOne({ giveawayId: giveaway.giveawayId }).sort({ prizeId: 1 });
    }
  } else {
    // Support joining directly via /api/giveaways/:prizeSlug/join
    prize = await Prize.findOne({
      $or: [{ prizeId: idOrSlug }, { slug: idOrSlug }],
    });
    if (prize) {
      giveaway = await Giveaway.findOne({ giveawayId: prize.giveawayId });
    }
  }

  if (!giveaway) {
    throw new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Giveaway was not found.');
  }

  return { giveaway, prize };
}

/**
 * Complete Zero-Trust Participation Flow (PDF Backend Section 41):
 * Load Giveaway -> Check Status -> Check Server Time -> Check Prize -> Check Eligibility ->
 * Check Existing Participation -> Check Fraud Signals -> Start MongoDB Transaction ->
 * Atomic Balance Debit -> Create Participation -> Create Entry Transaction -> Commit -> Audit
 */
export async function executeJoinGiveaway({
  user,
  idOrSlug,
  requestedPrizeId,
  deviceHash,
  ipAddress,
  rawBody,
  idempotencyKey,
  requestId,
}) {
  let targetGiveawayId = idOrSlug;
  let targetPrizeId = requestedPrizeId || null;

  try {
    const { giveaway, prize } = await resolveJoinTarget(idOrSlug, requestedPrizeId);
    targetGiveawayId = giveaway.giveawayId;
    targetPrizeId = prize?.prizeId || null;

    const now = new Date();
    const authoritativeStatus = giveaway.getAuthoritativeStatus(now);

    if (authoritativeStatus === 'UPCOMING') {
      throw new AppError(
        400,
        ERROR_CODES.GIVEAWAY_NOT_ACTIVE,
        'This giveaway has not started yet.'
      );
    }

    if (authoritativeStatus === 'ENDED' || authoritativeStatus === 'ARCHIVED') {
      throw new AppError(
        400,
        ERROR_CODES.GIVEAWAY_ENDED,
        'This giveaway has ended. Check out the winners and get ready for the next giveaway.'
      );
    }

    if (!prize) {
      throw new AppError(404, ERROR_CODES.PRIZE_NOT_FOUND, 'Selected prize was not found.');
    }

    if (!user.isEligible) {
      throw new AppError(
        403,
        ERROR_CODES.PARTICIPATION_BLOCKED,
        'Your account is not currently eligible for this giveaway.'
      );
    }

    // Application-level duplicate check (backed up by MongoDB unique index userId + giveawayId)
    const existingParticipation = await GiveawayParticipation.findOne({
      userId: user.id,
      giveawayId: giveaway.giveawayId,
    }).lean();

    if (existingParticipation) {
      await recordAuditLog({
        userId: user.id,
        action: AUDIT_ACTIONS.DUPLICATE_ATTEMPT,
        giveawayId: giveaway.giveawayId,
        prizeId: prize.prizeId,
        result: 'REJECTED',
        requestId,
        ipAddress,
        deviceHash,
      });
      throw new AppError(
        409,
        ERROR_CODES.ALREADY_PARTICIPATING,
        "You're already participating. You can participate again when a new giveaway event begins."
      );
    }

    // Fraud Protection Evaluation BEFORE touching wallet balance
    const fraudAssessment = await evaluateParticipationRisk({
      user,
      giveawayId: giveaway.giveawayId,
      deviceHash,
      ipAddress,
      rawBody,
      requestId,
    });

    if (fraudAssessment.action === 'BLOCKED') {
      throw new AppError(
        403,
        ERROR_CODES.SUSPICIOUS_ACTIVITY,
        "We couldn't verify this participation request. Please try again later or contact support if you believe this is an error."
      );
    }

    const transactionId = `TX-${crypto.randomUUID()}`;
    const session = await mongoose.startSession();

    let txOutcome;
    try {
      await session.withTransaction(async () => {
        // 1. Atomic balance check + deduction inside transaction
        const balanceResult = await debitUserBalanceAtomic({
          userId: user.id,
          currency: prize.currency,
          amount: prize.entryFee,
          session,
        });

        // 2. Create Participation (compound unique index userId + giveawayId prevents race duplicates)
        const [participationDoc] = await GiveawayParticipation.create(
          [
            {
              userId: user.id,
              giveawayId: giveaway.giveawayId,
              prizeId: prize.prizeId,
              entryCurrency: prize.currency,
              entryAmount: prize.entryFee,
              deviceHash,
              ipAddress,
              status: fraudAssessment.action === 'FLAGGED' ? 'FLAGGED' : 'CONFIRMED',
              transactionId,
            },
          ],
          { session }
        );

        // 3. Create immutable Entry Transaction ledger record
        const [txDoc] = await GiveawayEntryTransaction.create(
          [
            {
              transactionId,
              ...(idempotencyKey ? { idempotencyKey } : {}),
              userId: user.id,
              giveawayId: giveaway.giveawayId,
              prizeId: prize.prizeId,
              currency: prize.currency,
              amount: prize.entryFee,
              type: 'ENTRY',
              status: 'SUCCESS',
              balanceBefore: balanceResult.balanceBefore,
              balanceAfter: balanceResult.balanceAfter,
            },
          ],
          { session }
        );

        // 4. Increment aggregate counters atomically
        await Giveaway.updateOne(
          { giveawayId: giveaway.giveawayId },
          { $inc: { participantsCount: 1 } },
          { session }
        );
        await Prize.updateOne(
          { prizeId: prize.prizeId },
          { $inc: { participantsCount: 1 } },
          { session }
        );

        txOutcome = {
          participation: participationDoc,
          transaction: txDoc,
          balances: balanceResult.updatedBalances,
        };
      });
    } catch (txErr) {
      if (txErr?.code === 11000) {
        await recordAuditLog({
          userId: user.id,
          action: AUDIT_ACTIONS.DUPLICATE_ATTEMPT,
          giveawayId: giveaway.giveawayId,
          prizeId: prize.prizeId,
          result: 'REJECTED',
          requestId,
          ipAddress,
          deviceHash,
        });
        throw new AppError(
          409,
          ERROR_CODES.ALREADY_PARTICIPATING,
          "You're already participating. You can participate again when a new giveaway event begins."
        );
      }
      throw txErr;
    } finally {
      await session.endSession();
    }

    // Persist Audit Logs for successful debit & join
    await Promise.all([
      recordAuditLog({
        userId: user.id,
        action: AUDIT_ACTIONS.ENTRY_FEE_DEDUCTED,
        giveawayId: giveaway.giveawayId,
        prizeId: prize.prizeId,
        amount: prize.entryFee,
        currency: prize.currency,
        result: 'SUCCESS',
        requestId,
        ipAddress,
        deviceHash,
        metadata: {
          transactionId,
          balanceBefore: txOutcome.transaction.balanceBefore,
          balanceAfter: txOutcome.transaction.balanceAfter,
        },
      }),
      recordAuditLog({
        userId: user.id,
        action: AUDIT_ACTIONS.JOIN_GIVEAWAY,
        giveawayId: giveaway.giveawayId,
        prizeId: prize.prizeId,
        amount: prize.entryFee,
        currency: prize.currency,
        result: fraudAssessment.action === 'FLAGGED' ? 'FLAGGED' : 'SUCCESS',
        requestId,
        ipAddress,
        deviceHash,
        metadata: { riskScore: fraudAssessment.riskScore },
      }),
    ]);

    return {
      giveawayId: giveaway.giveawayId,
      prizeId: prize.prizeId,
      prizeName: prize.name,
      entryCurrency: prize.currency,
      entryAmount: prize.entryFee,
      transactionId,
      balanceBefore: txOutcome.transaction.balanceBefore,
      balanceAfter: txOutcome.transaction.balanceAfter,
      balances: txOutcome.balances,
      joinedAt: txOutcome.participation.joinedAt,
    };
  } catch (err) {
    if (
      err instanceof AppError &&
      err.code !== ERROR_CODES.ALREADY_PARTICIPATING &&
      err.code !== ERROR_CODES.SUSPICIOUS_ACTIVITY
    ) {
      await recordAuditLog({
        userId: user?.id || null,
        action: AUDIT_ACTIONS.JOIN_REJECTED,
        giveawayId: targetGiveawayId,
        prizeId: targetPrizeId,
        result: 'REJECTED',
        requestId,
        ipAddress,
        deviceHash,
        metadata: { code: err.code },
      });
    }
    throw err;
  }
}

export async function getUserTransactions(userId) {
  const rows = await GiveawayEntryTransaction.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return rows.map((tx) => ({
    transactionId: tx.transactionId,
    giveawayId: tx.giveawayId,
    prizeId: tx.prizeId,
    currency: tx.currency,
    amount: tx.amount,
    type: tx.type,
    status: tx.status,
    balanceBefore: tx.balanceBefore,
    balanceAfter: tx.balanceAfter,
    createdAt: tx.createdAt,
  }));
}
