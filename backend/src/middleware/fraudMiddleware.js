import crypto from 'node:crypto';
import { normalizeDeviceHash } from '../services/fraudService.js';

/**
 * Extracts privacy-conscious device/network context for downstream fraud evaluation.
 */
export function attachSecurityContext(req, _res, next) {
  req.requestId = crypto.randomUUID();
  req.deviceHash = normalizeDeviceHash(req.headers['x-device-hash'], req.headers['user-agent']);
  req.clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : '') ||
    req.ip ||
    '';
  next();
}
