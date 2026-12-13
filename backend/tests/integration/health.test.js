import request from 'supertest';
import { createApp } from '../../src/app.js';
import { connectTestDb, disconnectTestDb } from '../setup/testDb.js';

describe('GET /api/health', () => {
  const app = createApp();

  afterEach(async () => {
    await disconnectTestDb();
  });

  it('returns 200 and reports connected when database is available', async () => {
    await connectTestDb();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Service is healthy',
      data: {
        status: 'ok',
        database: 'connected',
      },
    });
  });

  it('returns 503 and reports disconnected when database is unavailable', async () => {
    await disconnectTestDb();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.data).toEqual({
      status: 'degraded',
      database: 'disconnected',
    });
    expect(Array.isArray(response.body.errors)).toBe(true);
  });
});
