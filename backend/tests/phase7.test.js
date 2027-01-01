import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  GiveawayParticipation,
  GiveawayWinner,
  Prize,
  PrizeClaim,
  User,
} from '../src/models/index.js';
import { seedDatabase } from '../src/seed/seed.js';

let replSet;
let app;
let alexToken;
let adminToken;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
  await Promise.all([
    GiveawayParticipation.syncIndexes(),
    GiveawayWinner.syncIndexes(),
  ]);
  app = createApp();
}, 60000);

beforeEach(async () => {
  await seedDatabase({ reset: true });

  const [alexRes, adminRes] = await Promise.all([
    request(app).post('/api/auth/login').send({
      email: 'alex@veloop.demo',
      password: 'Demo@1234',
    }),
    request(app).post('/api/auth/login').send({
      email: 'admin@veloop.demo',
      password: 'Admin@1234',
    }),
  ]);
  alexToken = alexRes.body.accessToken;
  adminToken = adminRes.body.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
});

describe('Phase 7: Registration, Admin RBAC, Winner Selection & Protected Claims', () => {
  it('registers a new user cleanly and prevents duplicate email registration', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      displayName: 'New Member',
      email: 'member@veloop.demo',
      password: 'Password123',
    });

    expect(reg.status).toBe(201);
    expect(reg.body.accessToken).toBeTruthy();
    expect(reg.body.user.userId).toMatch(/^VE\d{5}$/);
    expect(reg.body.user.balances.VEs).toBe(500);

    const dup = await request(app).post('/api/auth/register').send({
      displayName: 'New Member 2',
      email: 'member@veloop.demo',
      password: 'Password123',
    });
    expect(dup.status).toBe(409);
  });

  it('protects admin routes with authentication and admin role authorization', async () => {
    const unauth = await request(app).post('/api/admin/giveaways/GW-2026-08/select-winners');
    expect(unauth.status).toBe(401);

    const userForbidden = await request(app)
      .post('/api/admin/giveaways/GW-2026-08/select-winners')
      .set('Authorization', `Bearer ${alexToken}`);
    expect(userForbidden.status).toBe(403);
    expect(userForbidden.body.code).toBe('FORBIDDEN');

    // Admin cannot select winners while giveaway is still ACTIVE
    const premature = await request(app)
      .post('/api/admin/giveaways/GW-2026-08/select-winners')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(premature.status).toBe(400);
    expect(premature.body.code).toBe('GIVEAWAY_NOT_ACTIVE');
  });

  it('enforces winnerCount limits under concurrent admin selection and excludes FLAGGED entries', async () => {
    // 2 legitimate participants + 1 FLAGGED participant
    const passHash = await bcrypt.hash('Demo@1234', 10);
    await User.insertMany([
      {
        userId: 'VE_ELIG_2',
        email: 'elig2@veloop.demo',
        passwordHash: passHash,
        displayName: 'Eligible 2',
        maskedUserId: 'VE****_2',
        balances: { VEs: 500, SVEs: 0, Tokens: 0 },
      },
      {
        userId: 'VE_FLAGGED',
        email: 'flagged@veloop.demo',
        passwordHash: passHash,
        displayName: 'Flagged User',
        maskedUserId: 'VE****ED',
        balances: { VEs: 500, SVEs: 0, Tokens: 0 },
      },
    ]);

    await GiveawayParticipation.insertMany([
      {
        userId: 'VE10025',
        giveawayId: 'GW-2026-08',
        prizeId: 'PRIZE-001',
        entryCurrency: 'VEs',
        entryAmount: 250,
        status: 'CONFIRMED',
        transactionId: 'TX-W1',
      },
      {
        userId: 'VE_ELIG_2',
        giveawayId: 'GW-2026-08',
        prizeId: 'PRIZE-001',
        entryCurrency: 'VEs',
        entryAmount: 250,
        status: 'CONFIRMED',
        transactionId: 'TX-W2',
      },
      {
        userId: 'VE_FLAGGED',
        giveawayId: 'GW-2026-08',
        prizeId: 'PRIZE-001',
        entryCurrency: 'VEs',
        entryAmount: 250,
        status: 'FLAGGED',
        transactionId: 'TX-W3',
      },
    ]);

    // Transition giveaway to ENDED via admin API
    const endRes = await request(app)
      .patch('/api/admin/giveaways/GW-2026-08/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ENDED' });
    expect(endRes.status).toBe(200);

    // Run winner selection 3 times concurrently -> strictly 1 iPhone winner, 2 total winners (only 2 CONFIRMED users)
    await Promise.all([
      request(app)
        .post('/api/admin/giveaways/GW-2026-08/select-winners')
        .set('Authorization', `Bearer ${adminToken}`),
      request(app)
        .post('/api/admin/giveaways/GW-2026-08/select-winners')
        .set('Authorization', `Bearer ${adminToken}`),
      request(app)
        .post('/api/admin/giveaways/GW-2026-08/select-winners')
        .set('Authorization', `Bearer ${adminToken}`),
    ]);

    const iphoneWinners = await GiveawayWinner.find({
      giveawayId: 'GW-2026-08',
      prizeId: 'PRIZE-001',
    }).lean();
    expect(iphoneWinners).toHaveLength(1);

    const flaggedWin = await GiveawayWinner.findOne({
      giveawayId: 'GW-2026-08',
      userId: 'VE_FLAGGED',
    }).lean();
    expect(flaggedWin).toBeNull();
  });

  it('protects PHYSICAL & GIFT_CARD claims, blocks non-winners, and hides PII from public APIs', async () => {
    // End giveaway and create 1 PHYSICAL winner (VE10025) + 1 GIFT_CARD winner (VE10026)
    await request(app)
      .patch('/api/admin/giveaways/GW-2026-08/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ENDED' });

    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await GiveawayWinner.insertMany([
      {
        giveawayId: 'GW-2026-08',
        prizeId: 'PRIZE-002',
        slotIndex: 0,
        userId: 'VE10025',
        maskedUserId: 'VE****25',
        prizeName: 'Apple Watch Series 9',
        prizeCategory: '2nd Prize',
        prizeType: 'PHYSICAL',
        claimDeadlineAt: deadline,
      },
      {
        giveawayId: 'GW-2026-08',
        prizeId: 'PRIZE-004',
        slotIndex: 0,
        userId: 'VE10026',
        maskedUserId: 'VE****26',
        prizeName: '₹2,000 Amazon Voucher',
        prizeCategory: 'Lucky Draw',
        prizeType: 'GIFT_CARD',
        claimDeadlineAt: deadline,
      },
    ]);

    // 1. Non-winner (admin VE99999) tries to claim by spoofing winnerId/type -> rejected 403
    const nonWinnerClaim = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ winnerId: 'VE10025', email: 'spoof@evil.com', type: 'GIFT_CARD' });
    expect(nonWinnerClaim.status).toBe(403);
    expect(nonWinnerClaim.body.code).toBe('CLAIM_NOT_ALLOWED');

    // 2. Physical winner (VE10025) tries submitting email-only (spoofing GIFT_CARD) -> rejected 400
    const badPhysical = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({ type: 'GIFT_CARD', email: 'alex@veloop.demo' });
    expect(badPhysical.status).toBe(400);
    expect(badPhysical.body.code).toBe('VALIDATION_ERROR');

    // 3. Physical winner submits valid shipping details -> 201 SUBMITTED
    const okPhysical = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({
        fullName: 'Alex Sharma',
        phone: '9876543210',
        address: '42 Tech Park Road',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pinCode: '380015',
      });
    expect(okPhysical.status).toBe(201);
    expect(okPhysical.body.status).toBe('SUBMITTED');

    // Duplicate claim rejected
    const dupClaim = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${alexToken}`)
      .send({
        fullName: 'Alex Sharma',
        phone: '9876543210',
        address: '42 Tech Park Road',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pinCode: '380015',
      });
    expect(dupClaim.status).toBe(409);

    // 4. Gift Card winner (VE10026) submits email ONLY -> 201 SUBMITTED
    const lowLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'lowbal@veloop.demo', password: 'Demo@1234' });
    const okGift = await request(app)
      .post('/api/giveaways/GW-2026-08/claim')
      .set('Authorization', `Bearer ${lowLogin.body.accessToken}`)
      .send({ email: 'riya.rewards@example.com' });
    expect(okGift.status).toBe(201);
    expect(okGift.body.prizeType).toBe('GIFT_CARD');

    // 5. Admin transitions physical claim -> COMPLETED
    const completeRes = await request(app)
      .patch(`/api/admin/claims/${okPhysical.body.claimId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'COMPLETED' });
    expect(completeRes.status).toBe(200);

    const myClaimRes = await request(app)
      .get('/api/giveaways/GW-2026-08/my-claim')
      .set('Authorization', `Bearer ${alexToken}`);
    expect(myClaimRes.status).toBe(200);
    expect(myClaimRes.body.claimStatus).toBe('COMPLETED');

    // 6. Verify public winner endpoint & AuditLog never leak shipping address/phone/email
    const pubWinners = await request(app).get('/api/giveaways/GW-2026-08/winners');
    const serialized = JSON.stringify(pubWinners.body);
    expect(serialized).not.toContain('9876543210');
    expect(serialized).not.toContain('42 Tech Park Road');
    expect(serialized).not.toContain('riya.rewards@example.com');

    const claimAudits = await AuditLog.find({ action: 'CLAIM_SUBMITTED' }).lean();
    expect(JSON.stringify(claimAudits)).not.toContain('9876543210');
    expect(JSON.stringify(claimAudits)).not.toContain('42 Tech Park Road');

    // Verify PrizeClaim doc stored cleanly in DB
    const storedClaim = await PrizeClaim.findById(okPhysical.body.claimId).lean();
    expect(storedClaim.fulfillmentDetails.city).toBe('Ahmedabad');
  });

  it('keeps newly ENDED giveaway as /current over UPCOMING until archived', async () => {
    const endRes = await request(app)
      .patch('/api/admin/giveaways/GW-2026-08/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ENDED' });
    expect(endRes.status).toBe(200);

    const currentEnded = await request(app).get('/api/giveaways/current');
    expect(currentEnded.status).toBe(200);
    expect(currentEnded.body.currentGiveaway.id).toBe('GW-2026-08');
    expect(currentEnded.body.currentGiveaway.status).toBe('ENDED');
  });
});
