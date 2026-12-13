import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app.js';
import { createApiRoutes } from '../../src/routes/index.js';
import User from '../../src/models/User.js';
import authenticate from '../../src/middleware/authenticate.js';
import authorizeAdmin from '../../src/middleware/authorizeAdmin.js';
import notFoundHandler from '../../src/middleware/notFoundHandler.js';
import errorHandler from '../../src/middleware/errorHandler.js';
import { createRateLimiter } from '../../src/middleware/rateLimit.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from '../setup/testDb.js';

function extractCookies(setCookieHeaders = []) {
  const cookies = {};
  for (const header of setCookieHeaders) {
    const [pair] = header.split(';');
    const eqIndex = pair.indexOf('=');
    if (eqIndex > 0) {
      const name = pair.slice(0, eqIndex).trim();
      const value = pair.slice(eqIndex + 1).trim();
      cookies[name] = value;
    }
  }
  return cookies;
}

describe('Authentication & Authorization API (/api/auth)', () => {
  const ORIGINAL_SECRET = process.env.JWT_SECRET;
  const authRateLimiter = createRateLimiter({ windowMs: 60_000, max: 50 });
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api', createApiRoutes({ authRateLimiter }));
  // Mount a test-only admin endpoint before 404/error handlers
  app.get('/api/test-admin-only', authenticate, authorizeAdmin, (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Admin access granted',
      data: { user: req.user },
    });
  });
  app.use(notFoundHandler);
  app.use(errorHandler);

  beforeAll(async () => {
    process.env.JWT_SECRET = 'integration-test-jwt-secret-value';
    await connectTestDb();
    await User.init();
  });

  afterEach(async () => {
    authRateLimiter.reset();
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
    if (ORIGINAL_SECRET === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = ORIGINAL_SECRET;
    }
  });

  const validRegistration = () => ({
    name: 'Priya Nair',
    email: '  Priya.Nair@Example.COM  ',
    password: 'Password123',
    confirmPassword: 'Password123',
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user with hashed password, role "user", HttpOnly cookie, and no password hash returned', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(validRegistration());

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toEqual({
        id: expect.any(String),
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        role: 'user',
      });
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.token).toBeUndefined();

      const setCookies = res.headers['set-cookie'] || [];
      const parsed = extractCookies(setCookies);
      expect(parsed.incubyte_token).toBeDefined();
      expect(parsed.incubyte_csrf).toBeDefined();
      expect(setCookies.some((c) => c.startsWith('incubyte_token=') && /HttpOnly/i.test(c))).toBe(true);

      const storedWithHash = await User.findOne({ email: 'priya.nair@example.com' }).select('+password');
      expect(storedWithHash).not.toBeNull();
      expect(storedWithHash.password).not.toBe('Password123');
      expect(storedWithHash.password.startsWith('$2')).toBe(true);
      expect(await bcrypt.compare('Password123', storedWithHash.password)).toBe(true);

      const storedDefaultQuery = await User.findOne({ email: 'priya.nair@example.com' });
      expect(storedDefaultQuery.password).toBeUndefined();
    });

    it('rejects missing name, missing email, invalid email, missing password, and weak password', async () => {
      const missingName = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegistration(), name: '   ' });
      expect(missingName.status).toBe(400);

      const missingEmail = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Priya', password: 'Password123', confirmPassword: 'Password123' });
      expect(missingEmail.status).toBe(400);

      const invalidEmail = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegistration(), email: 'not-an-email' });
      expect(invalidEmail.status).toBe(400);

      const missingPassword = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Priya', email: 'priya@example.com', confirmPassword: 'Password123' });
      expect(missingPassword.status).toBe(400);

      const weakPassword = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegistration(), password: 'short', confirmPassword: 'short' });
      expect(weakPassword.status).toBe(400);

      const mismatchPassword = await request(app)
        .post('/api/auth/register')
        .send({ ...validRegistration(), confirmPassword: 'Different123' });
      expect(mismatchPassword.status).toBe(400);
    });

    it('rejects duplicate normalized email with 409', async () => {
      await request(app).post('/api/auth/register').send(validRegistration());

      const dup = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegistration(),
          email: 'priya.nair@example.com',
        });

      expect(dup.status).toBe(409);
      expect(dup.body.success).toBe(false);
    });

    it('rejects role escalation attempt in registration payload and never creates an admin', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegistration(),
          email: 'escalate@example.com',
          role: 'admin',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);

      const user = await User.findOne({ email: 'escalate@example.com' });
      expect(user).toBeNull();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validRegistration());
    });

    it('logs in with valid credentials, returns safe user, and issues signed JWT cookie', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'PRIYA.NAIR@example.com', password: 'Password123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toEqual({
        id: expect.any(String),
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        role: 'user',
      });
      expect(res.body.data.user.password).toBeUndefined();

      const cookies = extractCookies(res.headers['set-cookie']);
      expect(cookies.incubyte_token).toBeDefined();
      const decoded = jwt.verify(cookies.incubyte_token, process.env.JWT_SECRET);
      expect(decoded.userId).toBe(res.body.data.user.id);
      expect(decoded.role).toBe('user');
    });

    it('returns identical generic 401 message for wrong password and unknown email', async () => {
      const wrongPassword = await request(app)
        .post('/api/auth/login')
        .send({ email: 'priya.nair@example.com', password: 'WrongPassword1' });

      const unknownEmail = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'Password123' });

      expect(wrongPassword.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
    });

    it('rejects missing credentials and unexpected fields with 400', async () => {
      const missing = await request(app).post('/api/auth/login').send({ email: '' });
      expect(missing.status).toBe(400);

      const extraField = await request(app)
        .post('/api/auth/login')
        .send({ email: 'priya.nair@example.com', password: 'Password123', role: 'admin' });
      expect(extraField.status).toBe(400);
    });
  });

  describe('GET /api/auth/me & POST /api/auth/logout', () => {
    it('returns authenticated user for valid cookie and rejects missing/invalid/expired/deleted-user tokens', async () => {
      const reg = await request(app).post('/api/auth/register').send(validRegistration());
      const cookies = extractCookies(reg.headers['set-cookie']);
      const userId = reg.body.data.user.id;

      const meOk = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`incubyte_token=${cookies.incubyte_token}`]);
      expect(meOk.status).toBe(200);
      expect(meOk.body.data.user.email).toBe('priya.nair@example.com');
      expect(meOk.body.data.user.password).toBeUndefined();

      const meNoCookie = await request(app).get('/api/auth/me');
      expect(meNoCookie.status).toBe(401);

      const meInvalid = await request(app)
        .get('/api/auth/me')
        .set('Cookie', ['incubyte_token=invalid.jwt.value']);
      expect(meInvalid.status).toBe(401);

      const expiredToken = jwt.sign(
        { userId, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: -5 }
      );
      const meExpired = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`incubyte_token=${expiredToken}`]);
      expect(meExpired.status).toBe(401);

      await User.findByIdAndDelete(userId);
      const meDeleted = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`incubyte_token=${cookies.incubyte_token}`]);
      expect(meDeleted.status).toBe(401);
    });

    it('enforces CSRF protection on logout and clears auth cookies when valid', async () => {
      const reg = await request(app).post('/api/auth/register').send(validRegistration());
      const cookies = extractCookies(reg.headers['set-cookie']);

      const missingCsrf = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', [
          `incubyte_token=${cookies.incubyte_token}`,
          `incubyte_csrf=${cookies.incubyte_csrf}`,
        ]);
      expect(missingCsrf.status).toBe(403);

      const logoutOk = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', [
          `incubyte_token=${cookies.incubyte_token}`,
          `incubyte_csrf=${cookies.incubyte_csrf}`,
        ])
        .set('X-CSRF-Token', cookies.incubyte_csrf);

      expect(logoutOk.status).toBe(200);
      expect(logoutOk.body.success).toBe(true);
      const cleared = extractCookies(logoutOk.headers['set-cookie']);
      expect(cleared.incubyte_token).toBe('');
      expect(cleared.incubyte_csrf).toBe('');
    });
  });

  describe('Role-Based Admin Authorization & Rate Limiting', () => {
    it('allows admin users and rejects normal users, unauthenticated requests, and stale admin JWTs after demotion', async () => {
      const userReg = await request(app).post('/api/auth/register').send(validRegistration());
      const userCookies = extractCookies(userReg.headers['set-cookie']);

      const unauth = await request(app).get('/api/test-admin-only');
      expect(unauth.status).toBe(401);

      const normalUser = await request(app)
        .get('/api/test-admin-only')
        .set('Cookie', [`incubyte_token=${userCookies.incubyte_token}`]);
      expect(normalUser.status).toBe(403);

      // Controlled test fixture: promote user directly in test DB
      const passwordHash = await bcrypt.hash('AdminPass123', 10);
      const adminDoc = await User.create({
        name: 'Admin Fixture',
        email: 'admin@example.com',
        password: passwordHash,
        role: 'admin',
      });

      const adminLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'AdminPass123' });
      const adminCookies = extractCookies(adminLogin.headers['set-cookie']);

      const adminAllowed = await request(app)
        .get('/api/test-admin-only')
        .set('Cookie', [`incubyte_token=${adminCookies.incubyte_token}`]);
      expect(adminAllowed.status).toBe(200);
      expect(adminAllowed.body.data.user.role).toBe('admin');

      // Demote admin in DB; existing JWT with stale role='admin' must be rejected via DB lookup
      await User.findByIdAndUpdate(adminDoc._id, { role: 'user' });
      const demotedAdmin = await request(app)
        .get('/api/test-admin-only')
        .set('Cookie', [`incubyte_token=${adminCookies.incubyte_token}`]);
      expect(demotedAdmin.status).toBe(403);
    });

    it('returns 429 when authentication rate limit is exceeded', async () => {
      const strictLimiter = createRateLimiter({ windowMs: 60_000, max: 2 });
      const limitedApp = createApp({ authRateLimiter: strictLimiter });

      await request(limitedApp).post('/api/auth/login').send({ email: 'a@b.com', password: 'Password1' });
      await request(limitedApp).post('/api/auth/login').send({ email: 'a@b.com', password: 'Password1' });
      const third = await request(limitedApp)
        .post('/api/auth/login')
        .send({ email: 'a@b.com', password: 'Password1' });

      expect(third.status).toBe(429);
      expect(third.body.success).toBe(false);
    });
  });
});
