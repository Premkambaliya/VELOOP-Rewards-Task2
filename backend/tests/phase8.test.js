import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { makeLimiter } from '../src/middleware/rateLimitMiddleware.js';
import { GiveawayParticipation, GiveawayWinner, User } from '../src/models/index.js';
import { seedDatabase } from '../src/seed/seed.js';

let replSet;
let app;
let lowBalToken;
let alexToken;
let adminToken;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
  await Promise.all([GiveawayParticipation.syncIndexes(), GiveawayWinner.syncIndexes()]);
  app = createApp();
}, 60000);

beforeEach(async () => {
  await seedDatabase({ reset: true });

  const [lowRes, alexRes, adminRes] = await Promise.all([
    request(app).post('/api/auth/login').send({
      email: 'lowbal@veloop.demo',
      password: 'Demo@1234',
    }),
    request(app).post('/api/auth/login').send({
      email: 'alex@veloop.demo',
      password: 'Demo@1234',
    }),
    request(app).post('/api/auth/login').send({
      email: 'admin@veloop.demo',
      password: 'Admin@1234',
    }),
  ]);

  lowBalToken = lowRes.body.accessToken;
  alexToken = alexRes.body.accessToken;
  adminToken = adminRes.body.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
});

describe('Phase 8: E2E Security Audit, Rate Limiting, CORS, Multi-Currency & Full Lifecycle', () => {
  it('enforces exact currency-specific balance errors for SVEs and Tokens', async () => {
    // lowbal has 250 SVEs and 900 Tokens; AirPods requires 500 SVEs, Voucher requires 2000 Tokens
    const sveFail = await request(app)
      .post('/api/giveaways/airpods/join')
      .set('Authorization', `Bearer ${lowBalToken}`)
      .set('Idempotency-Key', 'p8-sve-check')
      .send({ giveawayId: 'GW-2026-08', prizeId: 'PRIZE-003' });

    expect(sveFail.status).toBe(400);
    expect(sveFail.body.code).toBe('INSUFFICIENT_SVE_BALANCE');

    const tokenFail = await request(app)
      .post('/api/giveaways/amazon-20/join')
      .set('Authorization', `Bearer ${lowBalToken}`)
      .set('Idempotency-Key', 'p8-token-check')
      .send({ giveawayId: 'GW-2026-08', prizeId: 'PRIZE-006' });

    expect(tokenFail.status).toBe(400);
    expect(tokenFail.body.code).toBe('INSUFFICIENT_TOKEN_BALANCE');

    // Balances remain untouched
    const freshLow = await User.findOne({ userId: 'VE10026' }).lean();
    expect(freshLow.balances).toEqual({ VEs: 120, SVEs: 250, Tokens: 900 });
  });

  it('applies Helmet security headers and strict CORS allowlist', async () => {
    const allowed = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowed.headers['x-content-type-options']).toBe('nosniff');

    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://malicious-clone.example');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
    expect(blocked.status).toBeGreaterThanOrEqual(400);
  });

  it('sanitizes NoSQL operator injection attempts cleanly', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $ne: '' },
        password: { $gt: '' },
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('exposes RateLimit headers and returns 429 RATE_LIMITED when exhausted', async () => {
    const healthRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@veloop.demo', password: 'WrongPassword!' });
    expect(healthRes.headers['ratelimit-limit']).toBeDefined();

    // Exercise limiter contract directly with low burst threshold
    const limitedApp = express();
    limitedApp.post(
      '/test-limit',
      makeLimiter({
        windowMs: 60 * 1000,
        max: 2,
        message: 'Too many attempts',
      }),
      (_req, res) => res.json({ ok: true })
    );

    expect((await request(limitedApp).post('/test-limit')).status).toBe(200);
    expect((await request(limitedApp).post('/test-limit')).status).toBe(200);
    const third = await request(limitedApp).post('/test-limit');
    expect(third.status).toBe(429);
    expect(third.body.code).toBe('RATE_LIMITED');
  });

  it('completes full multi-cycle lifecycle from ACTIVE -> ENDED -> CLAIM -> ARCHIVED -> next ACTIVE giveaway', async () => {
    // 1. Alex joins GW-2026-08 (PRIZE-001, 250 VEs)
    const join1 = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('Idempotency-Key', 'p8-lifecycle-join-1')
      .send({ giveawayId: 'GW-2026-08', prizeId: 'PRIZE-001' });
    expect(join1.status).toBe(201);
    expect(join1.body.balanceAfter).toBe(600);

    // 2. Admin transitions GW-2026-08 -> ENDED & selects winners
    const endRes = await request(app)
      .patch('/api/admin/giveaways/GW-2026-08/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ENDED' });
    expect(endRes.status).toBe(200);

    const drawRes = await request(app)
      .post('/api/admin/giveaways/GW-2026-08/select-winners')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(drawRes.status).toBe(201);
    expect(drawRes.body.count).toBe(1);

    // 3. Winner submits physical claim & admin marks COMPLETED
    const claimRes = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({
        fullName: 'Alex Rivera',
        phone: '9876543210',
        address: '101 VELOOP Plaza',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
      });
    expect(claimRes.status).toBe(201);

    const completeRes = await request(app)
      .patch(`/api/admin/claims/${claimRes.body.claimId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'COMPLETED' });
    expect(completeRes.status).toBe(200);

    // 4. Archive GW-2026-08 & create next ACTIVE giveaway GW-2026-10 via admin API
    await request(app)
      .patch('/api/admin/giveaways/GW-2026-08/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ARCHIVED' });

    const createNext = await request(app)
      .post('/api/admin/giveaways')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        giveawayId: 'GW-2026-10',
        slug: 'winter-mega-rewards',
        title: 'Winter Mega Rewards',
        description: 'Next active community giveaway following GW-2026-08 archival.',
        status: 'ACTIVE',
        startAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        prizes: [
          {
            prizeId: 'PRIZE-101',
            slug: 'winter-iphone-16',
            category: 'tech',
            position: '1st Prize',
            name: 'iPhone 16 Pro',
            shortDescription: 'Latest flagship smartphone for active community members.',
            imageKey: 'iphone15Pro',
            type: 'PHYSICAL',
            currency: 'VEs',
            entryFee: 300,
            winnerCount: 1,
            estimatedValue: '₹1,39,900',
          },
        ],
      });
    expect(createNext.status).toBe(201);

    // 5. Previous winners preserves GW-2026-08 winner & /current promotes GW-2026-10
    const [currentNext, prevWinners] = await Promise.all([
      request(app).get('/api/giveaways/current'),
      request(app).get('/api/giveaways/previous/winners'),
    ]);
    expect(currentNext.status).toBe(200);
    expect(currentNext.body.currentGiveaway.id).toBe('GW-2026-10');
    expect(currentNext.body.currentGiveaway.status).toBe('ACTIVE');
    expect(currentNext.body.currentGiveaway.prizes).toHaveLength(1);

    const gw8Prev = prevWinners.body.previousWinners.filter((w) => w.giveawayId === 'GW-2026-08');
    expect(gw8Prev).toHaveLength(1);
    expect(gw8Prev[0].maskedUserId).toBe('VE****25');

    // 6. Confirm Alex can participate in the newly launched GW-2026-10 giveaway
    const joinNext = await request(app)
      .post('/api/giveaways/winter-iphone-16/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('Idempotency-Key', 'p8-lifecycle-join-next')
      .send({ giveawayId: 'GW-2026-10', prizeId: 'PRIZE-101' });
    expect(joinNext.status).toBe(201);
    expect(joinNext.body.balanceAfter).toBe(300);
  });
});
