import mongoose from 'mongoose';
import { connectTestDb, clearTestDb, disconnectTestDb } from '../setup/testDb.js';
import User from '../../src/models/User.js';
import Event from '../../src/models/Event.js';
import Booking from '../../src/models/Booking.js';

describe('Database Models Validation & Indexes', () => {
  beforeAll(async () => {
    await connectTestDb();
    await Promise.all([User.init(), Event.init(), Booking.init()]);
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  describe('User Model', () => {
    it('creates a valid user with normalized email and default role "user"', async () => {
      const user = await User.create({
        name: 'Aarav Mehta',
        email: '  Aarav.Mehta@Example.COM  ',
        password: 'hashed_password_placeholder',
      });

      expect(user.email).toBe('aarav.mehta@example.com');
      expect(user.role).toBe('user');
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('rejects duplicate normalized email addresses', async () => {
      await User.create({
        name: 'First User',
        email: 'user@example.com',
        password: 'secret_password',
      });

      await expect(
        User.create({
          name: 'Second User',
          email: 'USER@EXAMPLE.COM',
          password: 'secret_password',
        })
      ).rejects.toThrow(/E11000/);
    });

    it('rejects invalid roles outside user/admin enum', async () => {
      const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'secret_password',
        role: 'superadmin',
      });

      await expect(user.validate()).rejects.toThrow(mongoose.Error.ValidationError);
    });
  });

  describe('Event Model', () => {
    const validEventPayload = () => ({
      eventCode: 'EVT-2026-001',
      name: 'Systems Engineering Summit',
      description: 'Annual conference on distributed systems and craftsmanship.',
      category: 'Conference',
      venue: 'Bengaluru International Centre',
      eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 1499,
      totalSeats: 200,
      availableSeats: 200,
    });

    it('creates a valid event with timestamps and unique eventCode index', async () => {
      const event = await Event.create(validEventPayload());

      expect(event.eventCode).toBe('EVT-2026-001');
      expect(event.ticketPrice).toBe(1499);
      expect(event.createdAt).toBeInstanceOf(Date);

      const indexes = await Event.collection.indexes();
      const eventCodeIndex = indexes.find((idx) => idx.key?.eventCode === 1);
      expect(eventCodeIndex).toBeDefined();
      expect(eventCodeIndex.unique).toBe(true);
    });

    it('rejects invalid event data when required fields or negative price are provided', async () => {
      const invalidEvent = new Event({
        eventCode: 'EVT-BAD-001',
        name: '',
        ticketPrice: -50,
        totalSeats: 0,
        availableSeats: -1,
      });

      let validationError;
      try {
        await invalidEvent.validate();
      } catch (err) {
        validationError = err;
      }

      expect(validationError).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(validationError.errors.name).toBeDefined();
      expect(validationError.errors.description).toBeDefined();
      expect(validationError.errors.category).toBeDefined();
      expect(validationError.errors.venue).toBeDefined();
      expect(validationError.errors.eventDate).toBeDefined();
      expect(validationError.errors.ticketPrice).toBeDefined();
      expect(validationError.errors.totalSeats).toBeDefined();
      expect(validationError.errors.availableSeats).toBeDefined();
    });

    it('rejects duplicate event codes', async () => {
      await Event.create(validEventPayload());

      await expect(
        Event.create({
          ...validEventPayload(),
          name: 'Duplicate Code Event',
        })
      ).rejects.toThrow(/E11000/);
    });

    it('rejects availableSeats greater than totalSeats and non-integer seat counts', async () => {
      const exceedingSeats = new Event({
        ...validEventPayload(),
        eventCode: 'EVT-SEAT-001',
        totalSeats: 50,
        availableSeats: 51,
      });

      await expect(exceedingSeats.validate()).rejects.toThrow(
        mongoose.Error.ValidationError
      );

      const fractionalSeats = new Event({
        ...validEventPayload(),
        eventCode: 'EVT-SEAT-002',
        totalSeats: 50.5,
        availableSeats: 10.2,
      });

      await expect(fractionalSeats.validate()).rejects.toThrow(
        mongoose.Error.ValidationError
      );
    });
  });

  describe('Booking Model', () => {
    it('validates required booking fields, integer quantity, and status enum', async () => {
      const validBooking = new Booking({
        user: new mongoose.Types.ObjectId(),
        event: new mongoose.Types.ObjectId(),
        ticketQuantity: 2,
        ticketPrice: 500,
        totalPrice: 1000,
      });

      await expect(validBooking.validate()).resolves.toBeUndefined();
      expect(validBooking.status).toBe('confirmed');
      expect(validBooking.bookingDate).toBeInstanceOf(Date);

      const invalidBooking = new Booking({
        user: new mongoose.Types.ObjectId(),
        event: new mongoose.Types.ObjectId(),
        ticketQuantity: 0,
        ticketPrice: -10,
        totalPrice: -20,
        status: 'pending',
      });

      let err;
      try {
        await invalidBooking.validate();
      } catch (validationErr) {
        err = validationErr;
      }

      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(err.errors.ticketQuantity).toBeDefined();
      expect(err.errors.ticketPrice).toBeDefined();
      expect(err.errors.totalPrice).toBeDefined();
      expect(err.errors.status).toBeDefined();
    });
  });
});
