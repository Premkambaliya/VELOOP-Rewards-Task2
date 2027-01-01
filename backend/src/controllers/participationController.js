import { executeJoinGiveaway, getUserTransactions } from '../services/participationService.js';

export async function joinGiveaway(req, res, next) {
  try {
    const idOrSlug = req.params.id || req.validatedBody?.giveawayId;
    const requestedPrizeId = req.validatedBody?.prizeId;

    const result = await executeJoinGiveaway({
      user: req.user,
      idOrSlug,
      requestedPrizeId,
      deviceHash: req.deviceHash,
      ipAddress: req.clientIp,
      rawBody: req.body || {},
      idempotencyKey: req.idempotencyKey || null,
      requestId: req.requestId,
    });

    return res.status(201).json({
      success: true,
      message: `Successfully joined ${result.prizeName}!`,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listMyTransactions(req, res, next) {
  try {
    const transactions = await getUserTransactions(req.user.id);
    return res.json({
      success: true,
      transactions,
    });
  } catch (err) {
    return next(err);
  }
}
