import { Router } from 'express';
import { listUsers, updateUser } from '../controllers/userController.js';
import { requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validateBody.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { updateUserSchema } from '../validators/userValidators.js';

export const userRoutes = Router();

userRoutes.use(requireRole('admin'));
userRoutes.param('id', validateObjectId);

userRoutes.get('/', listUsers);
userRoutes.patch('/:id', validateBody(updateUserSchema), updateUser);
