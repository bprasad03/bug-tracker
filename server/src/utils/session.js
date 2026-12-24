import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const SESSION_COOKIE = 'session';
const SESSION_SECONDS = 24 * 60 * 60;
const ALGORITHM = 'HS256';

// Scripts cannot read an httpOnly cookie, and "strict" stops other sites from sending it.
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.isProduction, path: '/' };

export function createToken(userId) {
  return jwt.sign({}, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: String(userId),
    expiresIn: SESSION_SECONDS,
  });
}

/** Returns the user ID in the token, or null when the token is missing, forged or expired. */
export function readToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] }).sub;
  } catch {
    return null;
  }
}

export function startSession(res, userId) {
  res.cookie(SESSION_COOKIE, createToken(userId), {
    ...cookieOptions,
    maxAge: SESSION_SECONDS * 1000,
  });
}

export function endSession(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}
