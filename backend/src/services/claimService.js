import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { GiveawayWinner, PrizeClaim } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { giftCardClaimSchema, physicalClaimSchema } from '../validators/claimValidators.js';
import { AUDIT_ACTIONS, recordAuditLog } from './auditService.js';
import { resolveGiveawayAndPrize } from './giveawayService.js';

/**
 * Protected Prize Claim Submission (Backend Sections 34-38):
 * - Enforces authenticatedUserId === winner.userId (ignores any client winnerId/type)
 * - Resolves prizeType strictly from DB winner record
 * - Validates PHYSICAL vs GIFT_CARD/DIGITAL details server-side
 * - Never leaks PII in logs or public endpoints
 */
export async function submitWinnerPrizeClaim({
  idOrSlug,
  authUser,
  rawBody = {},
  ipAddress = '',
  deviceHash = '',
  requestId = crypto.randomUUID(),
}) {
  const { giveaway } = await resolveGiveawayAndPrize(idOrSlug);
  const giveawayId = giveaway.id;

  if (giveaway.status === 'ACTIVE' || giveaway.status === 'UPCOMING') {
    throw new AppError(
      403,
      ERROR_CODES.CLAIM_NOT_ALLOWED,
      'Winners have not been announced yet for this giveaway.'
    );
  }

  const winnerDoc = await GiveawayWinner.findOne({
    giveawayId,
    userId: authUser.id,
  });

  if (!winnerDoc) {
    throw new AppError(
      403,
      ERROR_CODES.CLAIM_NOT_ALLOWED,
      'Only verified winners can claim a prize for this giveaway.'
    );
  }

  const now = new Date();
  if (now > new Date(winnerDoc.claimDeadlineAt)) {
    throw new AppError(
      400,
      ERROR_CODES.CLAIM_NOT_ALLOWED,
      'The prize claim window for this giveaway has expired.'
    );
  }

  const existingClaim = await PrizeClaim.findOne({ winnerId: winnerDoc._id }).lean();
  if (existingClaim) {
    throw new AppError(
      409,
      ERROR_CODES.CLAIM_NOT_ALLOWED,
      'Your prize claim has already been submitted.'
    );
  }

  // Authoritative prizeType from DB — never trust body.type
  const prizeType = winnerDoc.prizeType;
  const schema = prizeType === 'PHYSICAL' ? physicalClaimSchema : giftCardClaimSchema;
  const parsed = schema.safeParse(rawBody);

  if (!parsed.success) {
    throw new AppError(
      400,
      ERROR_CODES.VALIDATION_ERROR,
      'Please provide valid prize fulfillment details.',
      parsed.error.flatten().fieldErrors
    );
  }

  const session = await mongoose.startSession();
  let createdClaim;

  try {
    await session.withTransaction(async () => {
      const [claimDoc] = await PrizeClaim.create(
        [
          {
            giveawayId,
            prizeId: winnerDoc.prizeId,
            winnerId: winnerDoc._id,
            userId: authUser.id,
            prizeType,
            fulfillmentDetails: parsed.data,
            status: 'SUBMITTED',
            submittedAt: now,
          },
        ],
        { session }
      );

      winnerDoc.status = 'CLAIMED';
      await winnerDoc.save({ session });
      createdClaim = claimDoc;
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError(409, ERROR_CODES.CLAIM_NOT_ALLOWED, 'Your prize claim has already been submitted.');
    }
    throw err;
  } finally {
    await session.endSession();
  }

  await recordAuditLog({
    userId: authUser.id,
    action: AUDIT_ACTIONS.CLAIM_SUBMITTED,
    giveawayId,
    prizeId: winnerDoc.prizeId,
    result: 'SUCCESS',
    requestId,
    ipAddress,
    deviceHash,
    // Never log PII like phone, address, or email
    metadata: { prizeType, claimId: String(createdClaim._id) },
  });

  return {
    claimId: String(createdClaim._id),
    giveawayId,
    prizeId: winnerDoc.prizeId,
    prizeName: winnerDoc.prizeName,
    prizeType,
    status: createdClaim.status,
    submittedAt: createdClaim.submittedAt,
  };
}

export async function getMyPrizeClaimStatus({ idOrSlug, authUser }) {
  const { giveaway } = await resolveGiveawayAndPrize(idOrSlug);

  const winnerDoc = await GiveawayWinner.findOne({
    giveawayId: giveaway.id,
    userId: authUser.id,
  }).lean();

  if (!winnerDoc) {
    return {
      isWinner: false,
      claimStatus: 'NOT_ELIGIBLE',
      claim: null,
    };
  }

  const claimDoc = await PrizeClaim.findOne({
    winnerId: winnerDoc._id,
    userId: authUser.id,
  })
    .select('giveawayId prizeId prizeType status submittedAt')
    .lean();

  const isExpired = !claimDoc && new Date() > new Date(winnerDoc.claimDeadlineAt);

  return {
    isWinner: true,
    prizeName: winnerDoc.prizeName,
    prizeType: winnerDoc.prizeType,
    claimDeadlineAt: winnerDoc.claimDeadlineAt,
    claimStatus: claimDoc ? claimDoc.status : isExpired ? 'EXPIRED' : 'NOT_SUBMITTED',
    claim: claimDoc
      ? {
          claimId: String(claimDoc._id),
          status: claimDoc.status,
          submittedAt: claimDoc.submittedAt,
        }
      : null,
  };
}
