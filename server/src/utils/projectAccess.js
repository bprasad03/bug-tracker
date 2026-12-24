import { Project } from '../models/Project.js';
import { HttpError } from './HttpError.js';

/** Admins see every project. Everyone else sees the projects they are a member of. */
export function visibleProjects(user) {
  return user.role === 'admin' ? {} : { members: user._id };
}

/** Projects the user may not see also give 404, so their existence is not revealed. */
export async function findProjectOrFail(id, user) {
  const project = await Project.findOne({ $and: [{ _id: id }, visibleProjects(user)] });
  if (!project) throw new HttpError(404, 'Project not found');
  return project;
}

export async function canAddBugsTo(projectId, user) {
  const project = await Project.exists({
    $and: [{ _id: projectId, status: 'active' }, visibleProjects(user)],
  });
  return Boolean(project);
}
