import { z } from 'zod';

export const physicalClaimSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z
    .string()
    .trim()
    .refine((v) => /^\d{10}$/.test(v.replace(/\D/g, '').slice(-10)), 'Valid 10-digit phone required'),
  address: z.string().trim().min(5, 'Complete address is required').max(300),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Valid 6-digit PIN code is required'),
});

export const giftCardClaimSchema = z.object({
  email: z.string().trim().email('Valid email address is required').max(120),
});
