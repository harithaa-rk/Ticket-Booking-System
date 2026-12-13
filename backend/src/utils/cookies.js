import crypto from 'node:crypto';
import { getConfig } from '../config/env.js';

export const COOKIE_NAMES = {
  AUTH: 'incubyte_token',
  CSRF: 'incubyte_csrf',
};

const AUTH_COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function baseCookieOptions() {
  const { nodeEnv } = getConfig();
  const isProduction = nodeEnv === 'production';

  return {
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
  };
}

/**
 * Sets the HttpOnly JWT session cookie and the matching readable CSRF cookie.
 */
export function setAuthCookies(res, token) {
  const base = baseCookieOptions();
  const csrfToken = crypto.randomBytes(32).toString('hex');

  res.cookie(COOKIE_NAMES.AUTH, token, {
    ...base,
    httpOnly: true,
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
  });

  res.cookie(COOKIE_NAMES.CSRF, csrfToken, {
    ...base,
    httpOnly: false,
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
  });
}

/**
 * Ensures a CSRF cookie exists for an already-authenticated session.
 */
export function ensureCsrfCookie(req, res) {
  if (!req.cookies?.[COOKIE_NAMES.CSRF]) {
    const csrfToken = crypto.randomBytes(32).toString('hex');
    res.cookie(COOKIE_NAMES.CSRF, csrfToken, {
      ...baseCookieOptions(),
      httpOnly: false,
      maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
  }
}

/**
 * Clears session and CSRF cookies using matching attributes.
 */
export function clearAuthCookies(res) {
  const base = baseCookieOptions();

  res.clearCookie(COOKIE_NAMES.AUTH, {
    ...base,
    httpOnly: true,
  });

  res.clearCookie(COOKIE_NAMES.CSRF, {
    ...base,
    httpOnly: false,
  });
}
