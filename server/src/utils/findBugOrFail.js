import { Bug } from '../models/Bug.js';
import { visibleBugs } from './bugAccess.js';
import { HttpError } from './HttpError.js';

/** Bugs the user may not see also give 404, so their existence is not revealed. */
export async function findBugOrFail(id, user) {
  const bug = await Bug.findOne({ $and: [{ _id: id }, await visibleBugs(user)] });
  if (!bug) throw new HttpError(404, 'Bug not found');
  return bug;
}
