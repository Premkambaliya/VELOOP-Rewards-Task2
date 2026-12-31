import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { GiveawayParticipation } from '../src/models/index.js';
import { seedDatabase } from '../src/seed/seed.js';

let mongoServer;
let app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await GiveawayParticipation.syncIndexes();
  await seedDatabase({ reset: true });
  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('Phase 5: Backend Foundation, Models, Auth & Read APIs', () => {
  it('returns serverTime from GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.serverTime).toBeTruthy();
  });

  it('enforces compound unique index (userId + giveawayId) on GiveawayParticipation', async () => {
    await GiveawayParticipation.create({
      userId: 'VE_INDEX_TEST',
      giveawayId: 'GW-TEST-1',
      prizeId: 'PRIZE-001',
      entryCurrency: 'VEs',
      entryAmount: 250,
      transactionId: 'TX-INDEX-1',
    });

    await expect(
      GiveawayParticipation.create({
        userId: 'VE_INDEX_TEST',
        giveawayId: 'GW-TEST-1',
        prizeId: 'PRIZE-002',
        entryCurrency: 'VEs',
        entryAmount: 200,
        transactionId: 'TX-INDEX-2',
      })
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('returns authoritative current giveaway and all 6 prize tiers', async () => {
    const res = await request(app).get('/api/giveaways/current');
    expect(res.status).toBe(200);
    expect(res.body.isMockData).toBe(false);
    expect(res.body.currentGiveaway.id).toBe('GW-2026-08');
    expect(res.body.currentGiveaway.status).toBe('ACTIVE');
    expect(res.body.currentGiveaway.prizes).toHaveLength(6);
  });

  it('resolves individual prize by slug via GET /api/giveaways/:id', async () => {
    const res = await request(app).get('/api/giveaways/iphone-15-pro');
    expect(res.status).toBe(200);
    expect(res.body.prize.entryFee).toBe(250);
    expect(res.body.prize.currency).toBe('VEs');
  });

  it('never exposes winners for an ACTIVE giveaway', async () => {
    const res = await request(app).get('/api/giveaways/GW-2026-08/winners');
    expect(res.status).toBe(200);
    expect(res.body.finalized).toBe(false);
    expect(res.body.winners).toEqual([]);
  });

  it('returns masked previous winners without PII', async () => {
    const res = await request(app).get('/api/giveaways/previous/winners');
    expect(res.status).toBe(200);
    expect(res.body.previousWinners.length).toBeGreaterThan(0);
    for (const w of res.body.previousWinners) {
      expect(w.maskedUserId).toMatch(/^\w{2}\*\*\*\*\w{2}$/);
      expect(w.email).toBeUndefined();
      expect(w.phone).toBeUndefined();
    }
  });

  it('requires JWT for /my-status and returns authoritative balances after login', async () => {
    const unauth = await request(app).get('/api/giveaways/GW-2026-08/my-status');
    expect(unauth.status).toBe(401);
    expect(unauth.body.code).toBe('LOGIN_REQUIRED');

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alex@veloop.demo',
      password: 'Demo@1234',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeTruthy();

    const statusRes = await request(app)
      .get('/api/giveaways/GW-2026-08/my-status')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`);

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.userId).toBe('VE10025');
    expect(statusRes.body.balances.VEs).toBe(850);
  });
});
