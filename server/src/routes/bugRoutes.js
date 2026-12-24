import { Router } from 'express';
import {
  createBug,
  deleteBug,
  getBug,
  listBugs,
  updateBug,
  updateBugStatus,
} from '../controllers/bugController.js';
import { addComment, deleteComment } from '../controllers/commentController.js';
import { requireRole } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

export const bugRoutes = Router();

bugRoutes.param('id', validateObjectId);
bugRoutes.param('commentId', validateObjectId);

bugRoutes.get('/', listBugs);
bugRoutes.post('/', requireRole('admin', 'reporter'), createBug);
bugRoutes.get('/:id', getBug);
bugRoutes.put('/:id', requireRole('admin'), updateBug);
bugRoutes.delete('/:id', requireRole('admin'), deleteBug);
bugRoutes.patch('/:id/status', updateBugStatus);
bugRoutes.post('/:id/comments', addComment);
bugRoutes.delete('/:id/comments/:commentId', deleteComment);
