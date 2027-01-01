import crypto from 'node:crypto';
import { AuditLog, FraudEvent, GiveawayParticipation } from '../models/index.js';
import { AUDIT_ACTIONS, recordAuditLog } from './auditService.js';

/**
 * Privacy-conscious device hash normalizer.
 * Stores only a SHA-256 digest rather than raw device/browser metadata.
 */
export function normalizeDeviceHash(rawHeader = '', userAgent = '') {
  const source = String(rawHeader || userAgent || 'unknown').trim();
  if (!source || source === 'unknown') return 'unknown';
  return crypto.createHash('sha256').update(`vl-device:${source}`).digest('hex').slice(0, 32);
}

export function classifyRiskScore(score) {
  if (score >= 80) return { classification: 'CRITICAL', action: 'BLOCKED' };
  if (score >= 60) return { classification: 'HIGH', action: 'FLAGGED' };
  if (score >= 30) return { classification: 'MEDIUM', action: 'ALLOWED' };
  return { classification: 'LOW', action: 'ALLOWED' };
}

/**
 * Multi-signal fraud risk evaluation (Sections 21-28).
 * Never bans legitimate users solely on shared Wi-Fi / IP address.
 */
export async function evaluateParticipationRisk({
  user,
  giveawayId,
  deviceHash,
  ipAddress,
  rawBody = {},
  requestId,
}) {
  let riskScore = 0;
  const signals = [];

  // 1. Same-device participation by another account in the same giveaway
  if (deviceHash && deviceHash !== 'unknown') {
    const otherAccountSameDevice = await GiveawayParticipation.countDocuments({
      giveawayId,
      deviceHash,
      userId: { $ne: user.id },
    });
    if (otherAccountSameDevice > 0) {
      riskScore += 55;
      signals.push('SAME_DEVICE_MULTI_ACCOUNT');
    }
  }

  // 2. New account velocity (< 24 hours old)
  const accountAgeHours =
    (Date.now() - new Date(user.accountCreatedAt || Date.now()).getTime()) / (1000 * 60 * 60);
  if (accountAgeHours < 24) {
    riskScore += 20;
    signals.push('NEW_ACCOUNT_UNDER_24H');
  }

  // 3. Repeated recent failed/blocked attempts (last 10 minutes)
  const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
  const recentFailures = await AuditLog.countDocuments({
    userId: user.id,
    action: { $in: [AUDIT_ACTIONS.JOIN_REJECTED, AUDIT_ACTIONS.FRAUD_FLAGGED] },
    createdAt: { $gte: tenMinsAgo },
  });
  if (recentFailures >= 3) {
    riskScore += 25;
    signals.push('REPEATED_FAILED_ATTEMPTS');
  }

  // 4. Shared IP cluster signal (contributes modestly; never sole ban reason)
  if (ipAddress) {
    const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000);
    const sameIpOtherAccounts = await GiveawayParticipation.distinct('userId', {
      giveawayId,
      ipAddress,
      joinedAt: { $gte: twoMinsAgo },
      userId: { $ne: user.id },
    });
    if (sameIpOtherAccounts.length >= 2) {
      riskScore += 15;
      signals.push('HIGH_FREQUENCY_SHARED_IP');
    }
  }

  // 5. Client payload tampering detection (e.g. spoofing amount, currency, userId)
  const tamperedFields = ['amount', 'currency', 'userId', 'balance', 'winnerStatus'].filter(
    (field) => Object.prototype.hasOwnProperty.call(rawBody, field)
  );
  if (tamperedFields.length > 0) {
    riskScore += 20;
    signals.push(`CLIENT_PAYLOAD_TAMPER_${tamperedFields.join('_').toUpperCase()}`);
  }

  const clampedScore = Math.min(100, riskScore);
  const { classification, action } = classifyRiskScore(clampedScore);

  if (clampedScore >= 30) {
    await FraudEvent.create({
      userId: user.id,
      giveawayId,
      deviceHash,
      ipAddress,
      riskScore: clampedScore,
      classification,
      reason:
        action === 'BLOCKED'
          ? 'Critical multi-signal fraud threshold exceeded'
          : 'Elevated participation risk signals detected',
      signals,
      action,
    });
  }

  if (action === 'FLAGGED' || action === 'BLOCKED') {
    await recordAuditLog({
      userId: user.id,
      action: AUDIT_ACTIONS.FRAUD_FLAGGED,
      giveawayId,
      result: action === 'BLOCKED' ? 'REJECTED' : 'FLAGGED',
      requestId,
      ipAddress,
      deviceHash,
      metadata: { riskScore: clampedScore, classification, signals },
    });
  }

  return {
    riskScore: clampedScore,
    classification,
    action,
    signals,
  };
}
