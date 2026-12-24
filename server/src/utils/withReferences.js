const REFERENCES = [
  { path: 'project', select: 'name key status' },
  { path: 'reporter', select: 'name' },
  { path: 'assignee', select: 'name' },
  { path: 'comments.author', select: 'name' },
];

/** Replaces the project and user IDs in a bug with their names, ready to send to the client. */
export function withReferences(bug) {
  return bug.populate(REFERENCES);
}
