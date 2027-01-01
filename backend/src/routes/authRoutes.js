import { Router } from 'express';
import { getMe, login, refresh, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { loginSchema, refreshSchema, registerSchema } from '../validators/authValidators.js';

const router = Router();

router.post('/register', authRateLimiter, validateBody(registerSchema), register);
router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.post('/refresh', authRateLimiter, validateBody(refreshSchema), refresh);
router.get('/me', requireAuth, getMe);

export default router;
