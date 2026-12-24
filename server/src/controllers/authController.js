import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { endSession, startSession } from '../utils/session.js';

// Compared when the email is unknown, so response time does not reveal which emails exist.
const UNKNOWN_USER_HASH = bcrypt.hashSync('unknown user', 12);

export async function register(req, res) {
  const { name, email, password } = req.body;
  // Everyone starts with the default role. Only an admin can change it.
  const user = await User.create({ name, email, password });
  startSession(res, user._id);
  res.status(201).json(user);
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  const isMatch = await bcrypt.compare(password, user?.password ?? UNKNOWN_USER_HASH);

  if (!user || !isMatch) throw new HttpError(401, 'Wrong email or password');
  if (!user.isActive) throw new HttpError(403, 'This account has been deactivated');

  startSession(res, user._id);
  res.json(user);
}

export function logout(req, res) {
  endSession(res);
  res.status(204).end();
}

export function getCurrentUser(req, res) {
  res.json(req.user);
}
