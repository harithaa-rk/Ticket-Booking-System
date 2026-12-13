import ApiError from '../utils/ApiError.js';

/**
 * Ensures the authenticated request belongs to an account with role "admin".
 * Must be mounted after `authenticate`.
 */
export default function authorizeAdmin(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin privileges are required'));
  }

  return next();
}
