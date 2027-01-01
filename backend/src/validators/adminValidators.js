import { z } from 'zod';

export const createGiveawaySchema = z.object({
  giveawayId: z.string().trim().min(3).max(60),
  slug: z.string().trim().min(3).max(80),
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(1000),
  status: z.enum(['UPCOMING', 'ACTIVE', 'ENDED', 'ARCHIVED']).default('UPCOMING'),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  prizes: z
    .array(
      z.object({
        prizeId: z.string().trim().min(2).max(60),
        slug: z.string().trim().min(2).max(80),
        category: z.enum(['tech', 'voucher']),
        position: z.string().trim().min(2).max(60),
        name: z.string().trim().min(2).max(120),
        shortDescription: z.string().trim().min(5).max(400),
        imageKey: z.string().trim().min(2).max(80).default('iphone15Pro'),
        type: z.enum(['PHYSICAL', 'GIFT_CARD', 'DIGITAL']),
        currency: z.enum(['VEs', 'SVEs', 'Tokens']),
        entryFee: z.number().min(0),
        winnerCount: z.number().int().min(1),
        estimatedValue: z.string().trim().optional(),
      })
    )
    .min(1),
});

export const updateGiveawayStatusSchema = z.object({
  status: z.enum(['UPCOMING', 'ACTIVE', 'ENDED', 'ARCHIVED']),
});

export const updateClaimStatusSchema = z.object({
  status: z.enum(['SUBMITTED', 'PROCESSING', 'COMPLETED', 'EXPIRED']),
});
