import { getConfig } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import User from './models/User.js';
import Event from './models/Event.js';
import Booking from './models/Booking.js';

async function startServer() {
  const config = getConfig();

  if (!config.mongoUri) {
    console.error(
      'Startup failed: MONGODB_URI is not configured in the root .env file.'
    );
    process.exit(1);
  }

  if (!config.jwtSecret) {
    console.error(
      'Startup failed: JWT_SECRET is not configured in the root .env file.'
    );
    process.exit(1);
  }

  try {
    await connectDatabase(config.mongoUri);
    await Promise.all([User.init(), Event.init(), Booking.init()]);
    console.info('Connected to MongoDB and verified model indexes.');
  } catch (error) {
    console.error(
      'Startup failed: unable to connect to MongoDB.',
      error?.name || 'DatabaseError'
    );
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.info(`INCUBYTE Tickets API listening on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    console.info(`Received ${signal}. Closing HTTP server and database connection.`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
