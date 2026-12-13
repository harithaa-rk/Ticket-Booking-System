import request from 'supertest';
import express from 'express';
import ApiError from '../../src/utils/ApiError.js';
import notFoundHandler from '../../src/middleware/notFoundHandler.js';
import errorHandler from '../../src/middleware/errorHandler.js';

describe('Centralized Error & Not-Found Handling', () => {
  const buildTestApp = () => {
    const app = express();
    app.get('/boom-operational', () => {
      throw new ApiError(400, 'Invalid request parameters', [
        { field: 'search', message: 'Search must be a string' },
      ]);
    });
    app.get('/boom-unexpected', () => {
      throw new Error('Sensitive internal failure with DB details');
    });
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
  };

  it('returns structured 404 JSON for unknown routes', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: 'Route not found',
      errors: [],
    });
  });

  it('formats ApiError with its status code, message, and errors array', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/boom-operational');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      message: 'Invalid request parameters',
      errors: [{ field: 'search', message: 'Search must be a string' }],
    });
  });

  it('masks unexpected internal errors as 500 without leaking details', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/boom-unexpected');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      success: false,
      message: 'Internal server error',
      errors: [],
    });
  });
});
