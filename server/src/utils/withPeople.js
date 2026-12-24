const PEOPLE_PATHS = ['reporter', 'assignee', 'comments.author'];

/** Replaces the user IDs in a bug with { _id, name }, ready to send to the client. */
export function withPeople(bug) {
  return bug.populate(PEOPLE_PATHS.map((path) => ({ path, select: 'name' })));
}
