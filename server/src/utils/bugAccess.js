/** Admins see every bug. Everyone else sees the bugs they reported or are assigned to. */
export function visibleBugs(user) {
  if (user.role === 'admin') return {};
  return { $or: [{ reporter: user._id }, { assignee: user._id }] };
}

export function canChangeStatus(user, bug) {
  if (user.role === 'admin') return true;
  return user.role === 'developer' && user._id.equals(bug.assignee);
}

export function canDeleteComment(user, comment) {
  return user.role === 'admin' || user._id.equals(comment.author);
}
