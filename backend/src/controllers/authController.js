import { loginUser, registerUser } from '../services/authService.js';
import {
  clearAuthCookies,
  ensureCsrfCookie,
  setAuthCookies,
} from '../utils/cookies.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Handles POST /api/auth/register to create a new standard user and start a session.
 */
export async function register(req, res, next) {
  try {
    const { user, token } = await registerUser(req.validated);
    setAuthCookies(res, token);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account registered successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Handles POST /api/auth/login to verify credentials and issue an HttpOnly session cookie.
 */
export async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.validated);
    setAuthCookies(res, token);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged in successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Handles GET /api/auth/me to return the currently authenticated user's safe profile.
 */
export function getCurrentUser(req, res) {
  ensureCsrfCookie(req, res);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved successfully',
    data: { user: req.user },
  });
}

/**
 * Handles POST /api/auth/logout to clear authentication and CSRF cookies.
 */
export function logout(_req, res) {
  clearAuthCookies(res);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
    data: null,
  });
}
