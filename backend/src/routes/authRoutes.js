import { Router } from 'express';
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import authenticate from '../middleware/authenticate.js';
import csrfProtection from '../middleware/csrfProtection.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  validateLogin,
  validateRegister,
} from '../validators/authValidators.js';

/**
 * Creates authentication routes with configurable rate limiting.
 */
export function createAuthRoutes(authRateLimiter = createRateLimiter()) {
  const router = Router();

  router.post(
    '/register',
    authRateLimiter,
    validateRequest(validateRegister),
    register
  );
  router.post('/login', authRateLimiter, validateRequest(validateLogin), login);
  router.get('/me', authenticate, getCurrentUser);
  router.post('/logout', csrfProtection, logout);

  return router;
}

export default createAuthRoutes;
