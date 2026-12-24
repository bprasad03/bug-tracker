import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { getStats } from '../controllers/statsController.js';
import { requireLogin } from '../middleware/auth.js';
import { authRoutes } from './authRoutes.js';
import { bugRoutes } from './bugRoutes.js';
import { projectRoutes } from './projectRoutes.js';
import { userRoutes } from './userRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', getHealth);
apiRoutes.use('/auth', authRoutes);

// Everything below needs a logged-in user.
apiRoutes.use(requireLogin);
apiRoutes.get('/stats', getStats);
apiRoutes.use('/bugs', bugRoutes);
apiRoutes.use('/projects', projectRoutes);
apiRoutes.use('/users', userRoutes);
