import { getMyPrizeClaimStatus, submitWinnerPrizeClaim } from '../services/claimService.js';

export async function submitClaim(req, res, next) {
  try {
    const result = await submitWinnerPrizeClaim({
      idOrSlug: req.params.id,
      authUser: req.user,
      rawBody: req.body || {},
      ipAddress: req.clientIp,
      deviceHash: req.deviceHash,
      requestId: req.requestId,
    });

    return res.status(201).json({
      success: true,
      message: 'Claim Submitted ✓ Our team will process your prize.',
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyClaim(req, res, next) {
  try {
    const result = await getMyPrizeClaimStatus({
      idOrSlug: req.params.id,
      authUser: req.user,
    });
    return res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}
