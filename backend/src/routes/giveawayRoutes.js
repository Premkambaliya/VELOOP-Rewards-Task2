import { Router } from 'express';
import {
  getCurrentGiveaway,
  getGiveawayById,
  getMyStatus,
  getPreviousGiveaways,
} from '../controllers/giveawayController.js';
import { getGiveawayWinners, getPreviousWinners } from '../controllers/winnerController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/current', optionalAuth, getCurrentGiveaway);
router.get('/previous', getPreviousGiveaways);
router.get('/previous/winners', getPreviousWinners);
router.get('/:id', getGiveawayById);
router.get('/:id/winners', getGiveawayWinners);
router.get('/:id/my-status', requireAuth, getMyStatus);

export default router;
