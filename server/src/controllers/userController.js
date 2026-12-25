import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { unfinishedAssignedCount } from '../utils/bugAccess.js';
import { HttpError } from '../utils/HttpError.js';

export async function listUsers(req, res) {
  res.json(await User.find().sort({ name: 1, _id: 1 }));
}

/**
 * Counts the unfinished bugs this change would leave with someone who cannot work on them:
 * deactivated users and reporters cannot work on any, and developers only in their projects.
 */
async function countStrandedBugs(user, { role, isActive }) {
  if ((isActive === false && user.isActive) || (role === 'reporter' && user.role !== 'reporter')) {
    return unfinishedAssignedCount(user._id);
  }
  if (role === 'developer' && user.role === 'admin') {
    const projectIds = await Project.distinct('_id', { members: user._id });
    // Developers can still work on bugs saved before projects existed.
    return unfinishedAssignedCount(user._id, { project: { $nin: [...projectIds, null] } });
  }
  return 0;
}

export async function updateUser(req, res) {
  // Guarantees that at least one active admin always remains.
  if (req.user._id.equals(req.params.id)) {
    throw new HttpError(403, 'You cannot change your own role or access');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');

  const strandedCount = await countStrandedBugs(user, req.body);
  if (strandedCount > 0) {
    throw new HttpError(409, `Reassign this person's unfinished bugs first (${strandedCount})`);
  }

  user.set(req.body);
  await user.save();
  res.json(user);
}
