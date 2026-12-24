// These only decide what to show. The API enforces the same rules.
export const isAdmin = (user) => user.role === 'admin';

export const canReportBugs = (user) => user.role !== 'developer';

/** Only admins and developers can be assigned bugs. */
export const canBeAssigned = (user) => isAdmin(user) || user.role === 'developer';

export const canChangeStatus = (user, bug) =>
  isAdmin(user) || (user.role === 'developer' && bug.assignee?._id === user._id);

export const canDeleteComment = (user, comment) =>
  isAdmin(user) || comment.author?._id === user._id;
