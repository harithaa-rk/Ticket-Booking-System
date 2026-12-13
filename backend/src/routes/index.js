import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import eventRoutes from './eventRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/events', eventRoutes);

export default router;
