import { z } from 'zod';

/**
 * Only non-trusted identifiers (giveawayId / prizeId) are accepted from the client.
 * Price, currency, balance, and userId are ALWAYS resolved server-side.
 */
export const joinGiveawaySchema = z.object({
  giveawayId: z.string().trim().min(1).max(80).optional(),
  prizeId: z.string().trim().min(1).max(80).optional(),
});
