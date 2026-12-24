import { Bug } from '../models/Bug.js';
import { HttpError } from './HttpError.js';

export async function findBugOrFail(id) {
  const bug = await Bug.findById(id);
  if (!bug) throw new HttpError(404, 'Bug not found');
  return bug;
}
