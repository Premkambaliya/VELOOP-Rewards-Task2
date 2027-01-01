import { IdempotencyRecord } from '../models/index.js';

/**
 * Idempotency guard for mutation endpoints (e.g. POST /join).
 * Prevents double deductions when a user rapidly clicks Join multiple times
 * or replays the exact same request with the same Idempotency-Key header.
 */
export async function idempotencyGuard(req, res, next) {
  const rawKey = req.headers['idempotency-key'];
  if (!rawKey || !req.user?.id) {
    return next();
  }

  const key = String(rawKey).trim().slice(0, 128);
  if (!key) return next();

  const userId = req.user.id;
  req.idempotencyKey = key;

  try {
    const existing = await IdempotencyRecord.findOne({ key, userId }).lean();
    if (existing) {
      if (existing.state === 'COMPLETED') {
        return res.status(existing.statusCode || 200).json(existing.responseBody);
      }
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_REQUEST_IN_PROGRESS',
        message: 'Your participation request is already being processed.',
      });
    }

    await IdempotencyRecord.create({
      key,
      userId,
      method: req.method,
      path: req.originalUrl,
      state: 'IN_PROGRESS',
    });

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      const code = res.statusCode || 200;
      if (code < 500) {
        IdempotencyRecord.updateOne(
          { key, userId },
          { state: 'COMPLETED', statusCode: code, responseBody: body }
        ).catch(() => {});
      } else {
        IdempotencyRecord.deleteOne({ key, userId }).catch(() => {});
      }
      return originalJson(body);
    };

    res.on('close', () => {
      if (!res.writableEnded) {
        IdempotencyRecord.deleteOne({ key, userId, state: 'IN_PROGRESS' }).catch(() => {});
      }
    });

    return next();
  } catch (err) {
    if (err?.code === 11000) {
      const saved = await IdempotencyRecord.findOne({ key, userId }).lean();
      if (saved?.state === 'COMPLETED') {
        return res.status(saved.statusCode || 200).json(saved.responseBody);
      }
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_REQUEST_IN_PROGRESS',
        message: 'Your participation request is already being processed.',
      });
    }
    return next(err);
  }
}
