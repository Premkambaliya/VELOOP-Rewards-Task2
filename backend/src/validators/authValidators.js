import { z } from 'zod';

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters').max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(120),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});
