import { z } from 'zod';
import { PROJECT_STATUSES } from '../models/Project.js';

const name = z
  .string('Name is required')
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name must be at most 100 characters');

const description = z
  .string('Description must be text')
  .trim()
  .max(1000, 'Description must be at most 1000 characters');

const key = z
  .string('Key is required')
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z0-9]{1,9}$/, 'Key must be 2 to 10 letters or digits, starting with a letter');

export const createProjectSchema = z.object({ name, key, description: description.optional() });

export const updateProjectSchema = z.object({
  name: name.optional(),
  description: description.optional(),
  status: z
    .enum(PROJECT_STATUSES, `Status must be one of: ${PROJECT_STATUSES.join(', ')}`)
    .optional(),
});

export const addMemberSchema = z.object({
  userId: z.string('Choose a person').regex(/^[0-9a-f]{24}$/i, 'Choose a person'),
});
