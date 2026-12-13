import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAMES } from '../utils/cookies.js';
import { verifyAuthToken } from '../utils/jwt.js';
import { formatSafeUser } from '../services/authService.js';

/**
 * Verifies the HttpOnly JWT session cookie and loads the current user record
 * from MongoDB so deleted accounts and role changes take effect immediately.
 */
export default async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAMES.AUTH];
    if (!token || typeof token !== 'string') {
      return next(new ApiError(401, 'Authentication required'));
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (error) {
      if (error?.name === 'TokenExpiredError') {
        return next(new ApiError(401, 'Session expired. Please log in again.'));
      }
      return next(new ApiError(401, 'Invalid authentication credential'));
    }

    if (!decoded?.userId) {
      return next(new ApiError(401, 'Invalid authentication credential'));
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return next(new ApiError(401, 'Authenticated account no longer exists'));
    }

    req.user = formatSafeUser(user);
    return next();
  } catch (error) {
    return next(error);
  }
}
