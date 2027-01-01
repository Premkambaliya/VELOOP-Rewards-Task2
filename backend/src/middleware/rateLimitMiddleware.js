import rateLimit from 'express-rate-limit';
import { ERROR_CODES } from '../utils/errorCodes.js';

export function makeLimiter({ windowMs, max, message, keyByUser = false }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      if (keyByUser && req.user?.id) {
        return `user:${req.user.id}`;
      }
      return req.ip || 'unknown';
    },
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        code: ERROR_CODES.RATE_LIMITED,
        message,
      });
    },
  });
}

const isTest = process.env.NODE_ENV === 'test';

export const authRateLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 200 : 30,
  message: 'Too many login attempts. Please wait a few minutes before trying again.',
});

export const joinRateLimiter = makeLimiter({
  windowMs: 60 * 1000,
  max: isTest ? 100 : 12,
  keyByUser: true,
  message: 'Too many participation requests. Please wait a moment and try again.',
});

export const claimRateLimiter = makeLimiter({
  windowMs: 5 * 60 * 1000,
  max: isTest ? 100 : 10,
  keyByUser: true,
  message: 'Too many claim attempts. Please wait a few minutes before trying again.',
});
