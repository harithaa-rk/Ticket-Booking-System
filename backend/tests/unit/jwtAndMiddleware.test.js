import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import { signAuthToken, verifyAuthToken } from '../../src/utils/jwt.js';
import authorizeAdmin from '../../src/middleware/authorizeAdmin.js';
import ApiError from '../../src/utils/ApiError.js';

describe('JWT Utilities & Admin Authorization Middleware', () => {
  const ORIGINAL_SECRET = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-only-jwt-secret-key-for-jest-suite';
  });

  afterAll(() => {
    if (ORIGINAL_SECRET === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = ORIGINAL_SECRET;
    }
  });

  it('signs and verifies a valid JWT with userId, role, and expiration', () => {
    const token = signAuthToken({ userId: 'user-123', role: 'user' });
    const decoded = verifyAuthToken(token);

    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('user');
    expect(typeof decoded.exp).toBe('number');
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
  });

  it('rejects an expired JWT', () => {
    const expiredToken = jwt.sign(
      { userId: 'user-123', role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );

    expect(() => verifyAuthToken(expiredToken)).toThrow(jwt.TokenExpiredError);
  });

  it('rejects a JWT signed with an incorrect secret', () => {
    const tamperedToken = jwt.sign(
      { userId: 'user-123', role: 'admin' },
      'wrong-secret'
    );

    expect(() => verifyAuthToken(tamperedToken)).toThrow(jwt.JsonWebTokenError);
  });

  it('authorizeAdmin rejects unauthenticated request with 401', () => {
    const next = jest.fn();
    authorizeAdmin({}, {}, next);

    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(ApiError);
    expect(err.statusCode).toBe(401);
  });

  it('authorizeAdmin rejects non-admin user with 403', () => {
    const next = jest.fn();
    authorizeAdmin({ user: { id: 'u1', role: 'user' } }, {}, next);

    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(ApiError);
    expect(err.statusCode).toBe(403);
  });

  it('authorizeAdmin calls next without error for admin user', () => {
    const next = jest.fn();
    authorizeAdmin({ user: { id: 'a1', role: 'admin' } }, {}, next);

    expect(next).toHaveBeenCalledWith();
  });
});
