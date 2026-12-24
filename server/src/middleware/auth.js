import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { readToken, SESSION_COOKIE } from '../utils/session.js';

/** Loads the user on every request, so role changes and deactivation apply at once. */
export async function requireLogin(req, res, next) {
  const userId = readToken(req.cookies[SESSION_COOKIE]);
  const user = userId && (await User.findOne({ _id: userId, isActive: true }));
  if (!user) throw new HttpError(401, 'Please log in');
  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to do this');
    }
    next();
  };
}
