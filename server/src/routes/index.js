import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { getStats } from '../controllers/statsController.js';
import { bugRoutes } from './bugRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', getHealth);
apiRoutes.get('/stats', getStats);
apiRoutes.use('/bugs', bugRoutes);
