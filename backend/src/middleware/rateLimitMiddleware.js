import rateLimit from 'express-rate-limit';
import { ERROR_CODES } from '../utils/errorCodes.js';

function makeLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        code: ERROR_CODES.RATE_LIMITED,
        message,
      });
    },
  });
}

export const authRateLimiter = makeLimiter(
  15 * 60 * 1000,
  30,
  'Too many login attempts. Please wait a few minutes before trying again.'
);

export const joinRateLimiter = makeLimiter(
  60 * 1000,
  12,
  'Too many participation requests. Please wait a moment and try again.'
);

export const claimRateLimiter = makeLimiter(
  5 * 60 * 1000,
  10,
  'Too many claim attempts. Please wait a few minutes before trying again.'
);
