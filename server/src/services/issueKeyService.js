import { Project } from '../models/Project.js';
import { ProjectCounter } from '../models/ProjectCounter.js';

/**
 * Returns the next key in a project, such as BT-1.
 * MongoDB applies $inc atomically, so simultaneous requests can never get the same number.
 */
export async function nextIssueKey(projectId) {
  const project = await Project.findById(projectId).select('key').orFail();
  const counter = await ProjectCounter.findByIdAndUpdate(
    projectId,
    { $inc: { lastNumber: 1 } },
    { upsert: true, returnDocument: 'after' },
  );
  return `${project.key}-${counter.lastNumber}`;
}
