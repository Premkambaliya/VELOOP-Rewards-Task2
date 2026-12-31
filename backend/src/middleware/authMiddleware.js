import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Authentication required. Please log in.'));
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findOne({ userId: decoded.sub }).lean();
    if (!user || user.isSuspended) {
      return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Account session is invalid or suspended.'));
    }

    req.user = {
      id: user.userId,
      role: user.role,
      maskedUserId: user.maskedUserId,
      displayName: user.displayName,
      balances: user.balances,
      isEligible: user.isEligible,
      accountCreatedAt: user.accountCreatedAt,
    };

    return next();
  } catch {
    return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Invalid or expired access token.'));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findOne({ userId: decoded.sub }).lean();
    if (user && !user.isSuspended) {
      req.user = {
        id: user.userId,
        role: user.role,
        maskedUserId: user.maskedUserId,
        displayName: user.displayName,
        balances: user.balances,
        isEligible: user.isEligible,
        accountCreatedAt: user.accountCreatedAt,
      };
    } else {
      req.user = null;
    }
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export function requireAdmin(req, _res, next) {
  if (!req.user) {
    return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Authentication required.'));
  }
  if (req.user.role !== 'admin') {
    return next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Administrator permission is required.'));
  }
  return next();
}
