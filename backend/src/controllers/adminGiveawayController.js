import crypto from 'node:crypto';
import {
  AuditLog,
  FraudEvent,
  Giveaway,
  GiveawayParticipation,
  GiveawayWinner,
  Prize,
  PrizeClaim,
} from '../models/index.js';
import { selectWinnersForGiveaway } from '../services/winnerService.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

export async function createGiveaway(req, res, next) {
  try {
    const { prizes, startAt, endAt, ...giveawayFields } = req.validatedBody;
    const giveaway = await Giveaway.create({
      ...giveawayFields,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
    });

    const createdPrizes = await Prize.insertMany(
      prizes.map((p) => ({ ...p, giveawayId: giveaway.giveawayId }))
    );

    return res.status(201).json({
      success: true,
      giveaway,
      prizes: createdPrizes,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateGiveawayStatus(req, res, next) {
  try {
    const { status } = req.validatedBody;
    const giveaway = await Giveaway.findOne({
      $or: [{ giveawayId: req.params.id }, { slug: req.params.id }],
    });

    if (!giveaway) {
      return next(new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Giveaway not found.'));
    }

    const now = new Date();
    giveaway.status = status;
    if (status === 'ACTIVE' && now < giveaway.startAt) {
      giveaway.startAt = now;
    }
    if (status === 'ENDED' && now < giveaway.endAt) {
      giveaway.endAt = now;
    }
    await giveaway.save();

    return res.json({
      success: true,
      giveawayId: giveaway.giveawayId,
      status: giveaway.status,
    });
  } catch (err) {
    return next(err);
  }
}

export async function triggerWinnerSelection(req, res, next) {
  try {
    const winners = await selectWinnersForGiveaway({
      giveawayIdOrSlug: req.params.id,
      adminUserId: req.user.id,
      requestId: req.requestId || crypto.randomUUID(),
    });

    return res.status(201).json({
      success: true,
      count: winners.length,
      winners,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminGiveawayOverview(req, res, next) {
  try {
    const giveaway = await Giveaway.findOne({
      $or: [{ giveawayId: req.params.id }, { slug: req.params.id }],
    }).lean();

    if (!giveaway) {
      return next(new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Giveaway not found.'));
    }

    const [participationsCount, fraudEvents, claims, recentAudits] = await Promise.all([
      GiveawayParticipation.countDocuments({ giveawayId: giveaway.giveawayId }),
      FraudEvent.find({ giveawayId: giveaway.giveawayId }).sort({ createdAt: -1 }).limit(25).lean(),
      PrizeClaim.find({ giveawayId: giveaway.giveawayId }).sort({ submittedAt: -1 }).lean(),
      AuditLog.find({ giveawayId: giveaway.giveawayId }).sort({ createdAt: -1 }).limit(30).lean(),
    ]);

    return res.json({
      success: true,
      giveawayId: giveaway.giveawayId,
      status: giveaway.status,
      participationsCount,
      fraudEvents,
      claims,
      recentAudits,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePrizeClaimStatus(req, res, next) {
  try {
    const { status } = req.validatedBody;
    const claim = await PrizeClaim.findById(req.params.claimId);
    if (!claim) {
      return next(new AppError(404, ERROR_CODES.CLAIM_NOT_ALLOWED, 'Prize claim not found.'));
    }

    claim.status = status;
    await claim.save();

    if (status === 'COMPLETED' || status === 'EXPIRED') {
      await GiveawayWinner.updateOne(
        { _id: claim.winnerId },
        { status: status === 'COMPLETED' ? 'DELIVERED' : 'EXPIRED' }
      );
    }

    return res.json({
      success: true,
      claimId: String(claim._id),
      status: claim.status,
    });
  } catch (err) {
    return next(err);
  }
}
