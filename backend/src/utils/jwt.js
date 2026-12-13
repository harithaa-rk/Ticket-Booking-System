import jwt from 'jsonwebtoken';
import { getConfig } from '../config/env.js';

function getRequiredJwtSecret() {
  const { jwtSecret } = getConfig();
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwtSecret;
}

/**
 * Signs a short-lived HS256 JWT containing user identity and role.
 */
export function signAuthToken({ userId, role }) {
  const { jwtExpiresIn } = getConfig();
  const secret = getRequiredJwtSecret();

  return jwt.sign({ userId, role }, secret, {
    algorithm: 'HS256',
    expiresIn: jwtExpiresIn,
  });
}

/**
 * Verifies a JWT signature and expiration using the configured HS256 secret.
 */
export function verifyAuthToken(token) {
  const secret = getRequiredJwtSecret();

  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
  });
}
