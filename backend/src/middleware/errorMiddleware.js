import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, ERROR_CODES.GIVEAWAY_NOT_FOUND, 'Requested API endpoint was not found.'));
}

export function errorHandler(err, req, res, _next) {
  // Never expose raw MongoServerError E11000 strings to users
  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      code: ERROR_CODES.ALREADY_PARTICIPATING,
      message: "You're already participating. You can participate again when a new giveaway event begins.",
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  logger.error({ err, path: req.originalUrl, method: req.method }, 'Unhandled backend error');

  return res.status(500).json({
    success: false,
    code: ERROR_CODES.INTERNAL_ERROR,
    message:
      env.nodeEnv === 'development'
        ? err?.message || 'Internal server error'
        : 'Something went wrong while processing your request. Please try again.',
  });
}
