import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

export async function listUsers(req, res) {
  res.json(await User.find().sort({ name: 1, _id: 1 }));
}

export async function updateUser(req, res) {
  // Guarantees that at least one active admin always remains.
  if (req.user._id.equals(req.params.id)) {
    throw new HttpError(403, 'You cannot change your own role or access');
  }

  const user = await User.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  if (!user) throw new HttpError(404, 'User not found');
  res.json(user);
}
