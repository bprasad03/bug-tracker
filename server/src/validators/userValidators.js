import { z } from 'zod';
import { ROLES } from '../models/User.js';

// bcrypt ignores everything after 72 bytes, so longer passwords would be cut silently.
const MAX_PASSWORD_BYTES = 72;

const email = z
  .string('Email is required')
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'))
  .transform((value) => value.toLowerCase());

export const registerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});

export const updateUserSchema = z.object({
  role: z.enum(ROLES, `Role must be one of: ${ROLES.join(', ')}`).optional(),
  isActive: z.boolean('Must be true or false').optional(),
});
