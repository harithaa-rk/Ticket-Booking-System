import request from 'supertest';
import { jest } from '@jest/globals';
import { createApp } from '../../src/app.js';
import Event from '../../src/models/Event.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from '../setup/testDb.js';

const futureDate = (daysFromNow) =>
  new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

const pastDate = (daysAgo) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

describe('GET /api/events', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectTestDb();
    await Event.init();
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('returns an empty array when there are no events in the database', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Events retrieved successfully',
      data: [],
    });
  });

  it('returns upcoming events sorted by date and excludes past events', async () => {
    await Event.create([
      {
        eventCode: 'EVT-PAST-1',
        name: 'Past Tech Meetup',
        description: 'Already happened.',
        category: 'Meetup',
        venue: 'Old Hall',
        eventDate: pastDate(2),
        ticketPrice: 200,
        totalSeats: 100,
        availableSeats: 20,
      },
      {
        eventCode: 'EVT-FUT-2',
        name: 'Cloud Architecture Workshop',
        description: 'Hands-on session.',
        category: 'Workshop',
        venue: 'Tech Park Auditorium',
        eventDate: futureDate(10),
        ticketPrice: 999,
        totalSeats: 80,
        availableSeats: 45,
      },
      {
        eventCode: 'EVT-FUT-1',
        name: 'Acoustic Evening Live',
        description: 'Intimate live music performance.',
        category: 'Concert',
        venue: 'Symphony Hall',
        eventDate: futureDate(3),
        ticketPrice: 750,
        totalSeats: 150,
        availableSeats: 90,
      },
    ]);

    const response = await request(app).get('/api/events');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data.map((e) => e.eventCode)).toEqual([
      'EVT-FUT-1',
      'EVT-FUT-2',
    ]);
  });

  it('filters upcoming events by event-name search query (case-insensitive)', async () => {
    await Event.create([
      {
        eventCode: 'EVT-CONF-1',
        name: 'React Craftsmanship Conference',
        description: 'Frontend architecture deep dive.',
        category: 'Conference',
        venue: 'Convention Center',
        eventDate: futureDate(5),
        ticketPrice: 1200,
        totalSeats: 300,
        availableSeats: 180,
      },
      {
        eventCode: 'EVT-MUSIC-1',
        name: 'Classical Strings Night',
        description: 'Evening concert.',
        category: 'Concert',
        venue: 'Grand Theatre',
        eventDate: futureDate(6),
        ticketPrice: 800,
        totalSeats: 200,
        availableSeats: 110,
      },
    ]);

    const response = await request(app).get('/api/events?search=craftsmanship');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].name).toBe('React Craftsmanship Conference');
  });

  it('rejects overly long search query with 400 validation error', async () => {
    const longQuery = 'a'.repeat(101);
    const response = await request(app).get(`/api/events?search=${longQuery}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(Array.isArray(response.body.errors)).toBe(true);
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  it('handles database failure safely without exposing stack traces or credentials', async () => {
    jest
      .spyOn(Event, 'find')
      .mockImplementation(() => {
        throw new Error('mongodb+srv://secret_user:secret_pass@cluster0.mongodb.net failed');
      });

    const response = await request(app).get('/api/events');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: 'Internal server error',
      errors: [],
    });
    expect(JSON.stringify(response.body)).not.toContain('secret_pass');
    expect(JSON.stringify(response.body)).not.toContain('stack');
  });
});

describe('GET /api/events when database is disconnected', () => {
  const app = createApp();

  beforeAll(async () => {
    await disconnectTestDb();
  });

  it('returns 503 when database is disconnected', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual([]);
  });
});
