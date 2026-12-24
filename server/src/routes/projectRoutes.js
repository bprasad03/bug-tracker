import { Router } from 'express';
import {
  addMember,
  archiveProject,
  createProject,
  getProject,
  listProjects,
  removeMember,
  updateProject,
} from '../controllers/projectController.js';
import { requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validateBody.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import {
  addMemberSchema,
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidators.js';

export const projectRoutes = Router();

projectRoutes.param('id', validateObjectId);
projectRoutes.param('userId', validateObjectId);

projectRoutes.get('/', listProjects);
projectRoutes.get('/:id', getProject);

// Everything below changes projects, which only admins may do.
projectRoutes.use(requireRole('admin'));
projectRoutes.post('/', validateBody(createProjectSchema), createProject);
projectRoutes.patch('/:id', validateBody(updateProjectSchema), updateProject);
projectRoutes.delete('/:id', archiveProject);
projectRoutes.post('/:id/members', validateBody(addMemberSchema), addMember);
projectRoutes.delete('/:id/members/:userId', removeMember);
