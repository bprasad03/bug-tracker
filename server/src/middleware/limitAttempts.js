import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../utils/HttpError.js';

const WINDOW_MS = 15 * 60 * 1000;

/** Slows down password guessing and mass sign-ups from one IP address. */
export function limitAttempts(options) {
  return rateLimit({
    windowMs: WINDOW_MS,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new HttpError(429, 'Too many attempts. Please try again in 15 minutes.')),
    ...options,
  });
}
