import { Router } from 'express';
import {
  getCurrentGiveaway,
  getGiveawayById,
  getMyStatus,
  getPreviousGiveaways,
} from '../controllers/giveawayController.js';
import { joinGiveaway, listMyTransactions } from '../controllers/participationController.js';
import { getGiveawayWinners, getPreviousWinners } from '../controllers/winnerController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { attachSecurityContext } from '../middleware/fraudMiddleware.js';
import { idempotencyGuard } from '../middleware/idempotencyMiddleware.js';
import { joinRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { joinGiveawaySchema } from '../validators/participationValidators.js';

const router = Router();

router.get('/current', optionalAuth, getCurrentGiveaway);
router.get('/previous', getPreviousGiveaways);
router.get('/previous/winners', getPreviousWinners);
router.get('/my/transactions', requireAuth, listMyTransactions);

router.get('/:id', getGiveawayById);
router.get('/:id/winners', getGiveawayWinners);
router.get('/:id/my-status', requireAuth, getMyStatus);

router.post(
  '/:id/join',
  requireAuth,
  joinRateLimiter,
  attachSecurityContext,
  validateBody(joinGiveawaySchema),
  idempotencyGuard,
  joinGiveaway
);

export default router;
