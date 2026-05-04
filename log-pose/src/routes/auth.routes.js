import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../middlewares/validate.js';
import { userController } from '../modules/users/user.controller.js';
import { registerSchema, loginSchema } from '../modules/users/user.schema.js';

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMIT', message: 'Muitas tentativas, tente em 1 minuto' } },
});

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), userController.register);
authRoutes.post('/login', loginLimiter, validate(loginSchema), userController.login);
