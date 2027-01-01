import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  FraudEvent,
  Giveaway,
  GiveawayEntryTransaction,
  GiveawayParticipation,
  Prize,
  User,
} from '../src/models/index.js';
import { seedDatabase } from '../src/seed/seed.js';
import { createReversalTransaction } from '../src/services/balanceService.js';

let replSet;
let app;
let alexToken;
let lowBalToken;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
  await Promise.all([
    GiveawayParticipation.syncIndexes(),
    GiveawayEntryTransaction.syncIndexes(),
  ]);
  app = createApp();
}, 60000);

beforeEach(async () => {
  await seedDatabase({ reset: true });

  const [alexRes, lowRes] = await Promise.all([
    request(app).post('/api/auth/login').send({
      email: 'alex@veloop.demo',
      password: 'Demo@1234',
    }),
    request(app).post('/api/auth/login').send({
      email: 'lowbal@veloop.demo',
      password: 'Demo@1234',
    }),
  ]);
  alexToken = alexRes.body.accessToken;
  lowBalToken = lowRes.body.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
});

describe('Phase 6: Atomic Participation, Idempotency, Concurrency & Fraud Protection', () => {
  it('completes normal join atomically with ledger transaction and audit logs', async () => {
    const res = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('x-device-hash', 'device-alex-01')
      .send({ giveawayId: 'GW-2026-08' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.entryCurrency).toBe('VEs');
    expect(res.body.entryAmount).toBe(250);
    expect(res.body.balanceBefore).toBe(850);
    expect(res.body.balanceAfter).toBe(600);

    const txRes = await request(app)
      .get('/api/giveaways/my/transactions')
      .set('Authorization', `Bearer ${alexToken}`);
    expect(txRes.status).toBe(200);
    expect(txRes.body.transactions).toHaveLength(1);
    expect(txRes.body.transactions[0].status).toBe('SUCCESS');

    const logs = await AuditLog.find({ userId: 'VE10025' }).lean();
    expect(logs.map((l) => l.action)).toEqual(
      expect.arrayContaining(['ENTRY_FEE_DEDUCTED', 'JOIN_GIVEAWAY'])
    );
  });

  it('prevents double charge via Idempotency-Key on rapid repeated clicks', async () => {
    const key = 'idem-double-click-001';
    const first = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('Idempotency-Key', key)
      .send({ giveawayId: 'GW-2026-08' });

    const second = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('Idempotency-Key', key)
      .send({ giveawayId: 'GW-2026-08' });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(second.body.transactionId).toBe(first.body.transactionId);

    const user = await User.findOne({ userId: 'VE10025' }).lean();
    expect(user.balances.VEs).toBe(600);
  });

  it('handles 5 simultaneous parallel join requests with exactly 1 participation and 1 deduction', async () => {
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map(() =>
        request(app)
          .post('/api/giveaways/iphone-15-pro/join')
          .set('Authorization', `Bearer ${alexToken}`)
          .set('x-device-hash', 'race-device-01')
          .send({ giveawayId: 'GW-2026-08' })
      )
    );

    const successes = results.filter((r) => r.status === 201);
    const duplicates = results.filter((r) => r.status === 409);

    expect(successes).toHaveLength(1);
    expect(duplicates.length).toBeGreaterThanOrEqual(1);

    const participations = await GiveawayParticipation.find({
      userId: 'VE10025',
      giveawayId: 'GW-2026-08',
    }).lean();
    expect(participations).toHaveLength(1);

    const user = await User.findOne({ userId: 'VE10025' }).lean();
    expect(user.balances.VEs).toBe(600);
  });

  it('ignores tampered amount/currency/userId and enforces true DB fees & balances', async () => {
    // lowbal has 120 VEs (needs 250 VEs for iPhone) and tries sending amount: 1, currency: Tokens, userId: VE10025
    const res = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${lowBalToken}`)
      .send({
        giveawayId: 'GW-2026-08',
        amount: 1,
        currency: 'Tokens',
        userId: 'VE10025',
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INSUFFICIENT_VE_BALANCE');

    // lowbal also tries AirPods (500 SVEs) with only 250 SVEs
    const sveRes = await request(app)
      .post('/api/giveaways/airpods/join')
      .set('Authorization', `Bearer ${lowBalToken}`)
      .send({ currency: 'VEs', amount: 10 });

    expect(sveRes.status).toBe(400);
    expect(sveRes.body.code).toBe('INSUFFICIENT_SVE_BALANCE');
  });

  it('rejects joining UPCOMING and expired giveaways based on server time', async () => {
    const upcomingRes = await request(app)
      .post('/api/giveaways/GW-2026-09/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({});
    expect(upcomingRes.status).toBe(400);
    expect(upcomingRes.body.code).toBe('GIVEAWAY_NOT_ACTIVE');

    // Set endAt in the past while status still says ACTIVE
    await Giveaway.updateOne(
      { giveawayId: 'GW-2026-08' },
      { endAt: new Date(Date.now() - 60_000) }
    );

    const expiredRes = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({});
    expect(expiredRes.status).toBe(400);
    expect(expiredRes.body.code).toBe('GIVEAWAY_ENDED');
  });

  it('allows a previous participant to join a new active giveaway event', async () => {
    const join1 = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({});
    expect(join1.status).toBe(201);

    await Giveaway.create({
      giveawayId: 'GW-2026-NEW',
      slug: 'new-wave-giveaway',
      title: 'New Wave Giveaway',
      description: 'Fresh cycle',
      status: 'ACTIVE',
      startAt: new Date(Date.now() - 10_000),
      endAt: new Date(Date.now() + 86_400_000),
    });
    await Prize.create({
      prizeId: 'PRIZE-NEW-1',
      giveawayId: 'GW-2026-NEW',
      slug: 'new-watch',
      category: 'tech',
      position: '1st Prize',
      name: 'Watch Ultra',
      shortDescription: 'New prize',
      imageKey: 'appleWatch',
      type: 'PHYSICAL',
      currency: 'VEs',
      entryFee: 200,
      winnerCount: 1,
    });

    const join2 = await request(app)
      .post('/api/giveaways/new-watch/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({});
    expect(join2.status).toBe(201);
    expect(join2.body.balanceAfter).toBe(400);
  });

  it('blocks multi-account same-device abuse without penalizing shared Wi-Fi IPs alone', async () => {
    // 1. Alex joins with device-shared-99
    await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .set('x-device-hash', 'device-shared-99')
      .send({});

    // 2. Create a brand-new (<24h) suspicious alt account using the SAME deviceHash + payload tamper
    const altHash = await bcrypt.hash('Demo@1234', 10);
    await User.create({
      userId: 'VE_ALT_01',
      email: 'alt@veloop.demo',
      passwordHash: altHash,
      displayName: 'Alt Account',
      maskedUserId: 'VE****01',
      balances: { VEs: 500, SVEs: 0, Tokens: 0 },
      accountCreatedAt: new Date(),
    });
    const altLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alt@veloop.demo', password: 'Demo@1234' });

    const fraudRes = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${altLogin.body.accessToken}`)
      .set('x-device-hash', 'device-shared-99')
      .send({ amount: 1 });

    expect(fraudRes.status).toBe(403);
    expect(fraudRes.body.code).toBe('SUSPICIOUS_ACTIVITY');

    // Verify alt account balance was NOT deducted
    const altUser = await User.findOne({ userId: 'VE_ALT_01' }).lean();
    expect(altUser.balances.VEs).toBe(500);

    const fraudEvents = await FraudEvent.find({ userId: 'VE_ALT_01' }).lean();
    expect(fraudEvents).toHaveLength(1);
    expect(fraudEvents[0].action).toBe('BLOCKED');
    expect(fraudEvents[0].riskScore).toBeGreaterThanOrEqual(80);

    // 3. Legitimate older user (lowbal? create older user with 300 VEs) on same IP but DIFFERENT device succeeds
    await User.create({
      userId: 'VE_WIFI_OK',
      email: 'wifi@veloop.demo',
      passwordHash: altHash,
      displayName: 'Legit WiFi User',
      maskedUserId: 'VE****OK',
      balances: { VEs: 300, SVEs: 0, Tokens: 0 },
      accountCreatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    });
    const legitLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wifi@veloop.demo', password: 'Demo@1234' });

    const legitRes = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${legitLogin.body.accessToken}`)
      .set('x-device-hash', 'device-legit-unique-77')
      .send({});
    expect(legitRes.status).toBe(201);
  });

  it('supports non-destructive compensating REVERSAL transactions', async () => {
    const joinRes = await request(app)
      .post('/api/giveaways/iphone-15-pro/join')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({});

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await createReversalTransaction({
          originalTransactionId: joinRes.body.transactionId,
          session,
        });
      });
    } finally {
      await session.endSession();
    }

    const user = await User.findOne({ userId: 'VE10025' }).lean();
    expect(user.balances.VEs).toBe(850);

    const txs = await GiveawayEntryTransaction.find({ userId: 'VE10025' }).lean();
    expect(txs).toHaveLength(2);
    expect(txs.map((t) => t.type)).toEqual(expect.arrayContaining(['ENTRY', 'REVERSAL']));
  });
});
