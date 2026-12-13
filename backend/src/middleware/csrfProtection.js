import crypto from 'node:crypto';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAMES } from '../utils/cookies.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function tokensMatch(expected, actual) {
  if (!expected || !actual) {
    return false;
  }
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(actual, 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Validates the double-submit CSRF token on state-changing cookie-authenticated requests.
 */
export default function csrfProtection(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const hasAuthCookie = Boolean(req.cookies?.[COOKIE_NAMES.AUTH]);
  if (!hasAuthCookie) {
    return next();
  }

  const cookieCsrf = req.cookies?.[COOKIE_NAMES.CSRF];
  const headerCsrf = req.get('X-CSRF-Token');

  if (!tokensMatch(cookieCsrf, headerCsrf)) {
    return next(new ApiError(403, 'Invalid or missing CSRF token'));
  }

  return next();
}
