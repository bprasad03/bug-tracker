import { Router } from 'express';
import { getCurrentUser, login, logout, register } from '../controllers/authController.js';
import { requireLogin } from '../middleware/auth.js';
import { limitAttempts } from '../middleware/limitAttempts.js';
import { validateBody } from '../middleware/validateBody.js';
import { loginSchema, registerSchema } from '../validators/userValidators.js';

export const authRoutes = Router();

authRoutes.post('/register', limitAttempts({ limit: 20 }), validateBody(registerSchema), register);
authRoutes.post(
  '/login',
  limitAttempts({ limit: 10, skipSuccessfulRequests: true }),
  validateBody(loginSchema),
  login,
);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireLogin, getCurrentUser);
