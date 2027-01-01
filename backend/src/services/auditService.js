import crypto from 'node:crypto';
import { AuditLog } from '../models/index.js';
import { logger } from '../utils/logger.js';

export const AUDIT_ACTIONS = Object.freeze({
  JOIN_GIVEAWAY: 'JOIN_GIVEAWAY',
  ENTRY_FEE_DEDUCTED: 'ENTRY_FEE_DEDUCTED',
  JOIN_REJECTED: 'JOIN_REJECTED',
  DUPLICATE_ATTEMPT: 'DUPLICATE_ATTEMPT',
  FRAUD_FLAGGED: 'FRAUD_FLAGGED',
  CLAIM_SUBMITTED: 'CLAIM_SUBMITTED',
  WINNER_SELECTED: 'WINNER_SELECTED',
});

export async function recordAuditLog({
  userId = null,
  action,
  giveawayId = null,
  prizeId = null,
  amount = null,
  currency = null,
  result,
  requestId = crypto.randomUUID(),
  ipAddress = '',
  deviceHash = '',
  metadata = null,
}) {
  try {
    await AuditLog.create({
      userId,
      action,
      giveawayId,
      prizeId,
      amount,
      currency,
      result,
      requestId,
      ipAddress,
      deviceHash,
      metadata,
    });
  } catch (err) {
    logger.warn({ err, action, userId }, 'Failed to persist AuditLog entry');
  }
}
