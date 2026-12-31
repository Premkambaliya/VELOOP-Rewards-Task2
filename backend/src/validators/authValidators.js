import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(6).max(120),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});
