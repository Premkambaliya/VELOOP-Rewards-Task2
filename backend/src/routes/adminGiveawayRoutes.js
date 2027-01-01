import { Router } from 'express';
import {
  createGiveaway,
  getAdminGiveawayOverview,
  triggerWinnerSelection,
  updateGiveawayStatus,
  updatePrizeClaimStatus,
} from '../controllers/adminGiveawayController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import {
  createGiveawaySchema,
  updateClaimStatusSchema,
  updateGiveawayStatusSchema,
} from '../validators/adminValidators.js';

const router = Router();

// Every admin action requires Authentication + Admin Authorization + Validation
router.use(requireAuth, requireAdmin);

router.post('/giveaways', validateBody(createGiveawaySchema), createGiveaway);
router.patch(
  '/giveaways/:id/status',
  validateBody(updateGiveawayStatusSchema),
  updateGiveawayStatus
);
router.post('/giveaways/:id/select-winners', triggerWinnerSelection);
router.get('/giveaways/:id/overview', getAdminGiveawayOverview);
router.patch('/claims/:claimId/status', validateBody(updateClaimStatusSchema), updatePrizeClaimStatus);

export default router;
