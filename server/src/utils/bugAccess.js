import { Bug, FINISHED_STATUSES } from '../models/Bug.js';
import { Project } from '../models/Project.js';
import { visibleProjects } from './projectAccess.js';

/** Counts the bugs assigned to a user that are not resolved or closed yet. */
export function unfinishedAssignedCount(userId, extraFilter = {}) {
  return Bug.countDocuments({
    ...extraFilter,
    assignee: userId,
    status: { $nin: FINISHED_STATUSES },
  });
}

/**
 * Builds the filter for the bugs a user may see. Admins see every bug. Everyone else sees
 * the bugs they reported or are assigned to, in the projects they are a member of.
 */
export async function visibleBugs(user) {
  if (user.role === 'admin') return {};

  const projectIds = await Project.distinct('_id', visibleProjects(user));
  return {
    // Null matches bugs saved before projects existed.
    project: { $in: [...projectIds, null] },
    $or: [{ reporter: user._id }, { assignee: user._id }],
  };
}

export function canChangeStatus(user, bug) {
  if (user.role === 'admin') return true;
  return user.role === 'developer' && user._id.equals(bug.assignee);
}

export function canDeleteComment(user, comment) {
  return user.role === 'admin' || user._id.equals(comment.author);
}
