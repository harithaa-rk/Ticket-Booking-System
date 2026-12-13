import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import eventRoutes from './eventRoutes.js';
import { createAuthRoutes } from './authRoutes.js';

/**
 * Creates top-level API router mounting health, event, and authentication endpoints.
 */
export function createApiRoutes({ authRateLimiter } = {}) {
  const router = Router();

  router.use('/health', healthRoutes);
  router.use('/events', eventRoutes);
  router.use('/auth', createAuthRoutes(authRateLimiter));

  return router;
}

export default createApiRoutes;
