import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { maskUserId } from '../utils/masking.js';

function issueTokens(user) {
  const payload = { sub: user.userId, role: user.role };
  const accessToken = jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  const refreshToken = jwt.sign(payload, env.refreshSecret, { expiresIn: env.refreshExpiresIn });
  return { accessToken, refreshToken };
}

export async function register(req, res, next) {
  try {
    const { displayName, email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return next(
        new AppError(409, ERROR_CODES.VALIDATION_ERROR, 'An account with this email already exists.')
      );
    }

    const userId = `VE${crypto.randomInt(20000, 99999)}`;
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      userId,
      email: normalizedEmail,
      passwordHash,
      displayName,
      maskedUserId: maskUserId(userId),
      role: 'user',
      balances: { VEs: 500, SVEs: 600, Tokens: 2500 },
      accountCreatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    });

    const tokens = issueTokens(user);
    return res.status(201).json({
      success: true,
      ...tokens,
      user: {
        userId: user.userId,
        maskedUserId: user.maskedUserId,
        displayName: user.displayName,
        role: user.role,
        balances: user.balances,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Invalid email or password.'));
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Invalid email or password.'));
    }

    if (user.isSuspended) {
      return next(new AppError(403, ERROR_CODES.PARTICIPATION_BLOCKED, 'Account is suspended.'));
    }

    const tokens = issueTokens(user);
    return res.json({
      success: true,
      ...tokens,
      user: {
        userId: user.userId,
        maskedUserId: user.maskedUserId,
        displayName: user.displayName,
        role: user.role,
        balances: user.balances,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.validatedBody;
    const decoded = jwt.verify(refreshToken, env.refreshSecret);
    const user = await User.findOne({ userId: decoded.sub }).lean();

    if (!user || user.isSuspended) {
      return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Invalid refresh token.'));
    }

    const tokens = issueTokens(user);
    return res.json({
      success: true,
      ...tokens,
    });
  } catch {
    return next(new AppError(401, ERROR_CODES.LOGIN_REQUIRED, 'Invalid or expired refresh token.'));
  }
}

export async function getMe(req, res) {
  return res.json({
    success: true,
    user: {
      userId: req.user.id,
      maskedUserId: req.user.maskedUserId,
      displayName: req.user.displayName,
      role: req.user.role,
      balances: req.user.balances,
    },
  });
}
