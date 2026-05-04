import { Router } from 'express';
import { authRoutes } from './auth.routes.js';
import { episodesRoutes } from './episodes.routes.js';

export const router = Router();

router.use('/auth', authRoutes);
router.use('/episodes', episodesRoutes);
