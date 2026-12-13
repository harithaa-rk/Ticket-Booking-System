import mongoose from 'mongoose';

/**
 * Connects Mongoose to MongoDB using the provided connection string.
 */
export async function connectDatabase(mongoUri) {
  if (!mongoUri || typeof mongoUri !== 'string' || !mongoUri.trim()) {
    throw new Error(
      'MONGODB_URI is missing. Provide a valid MongoDB Atlas connection string in the root .env file.'
    );
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

/**
 * Gracefully disconnects Mongoose from MongoDB.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Returns true when Mongoose currently holds an active database connection.
 */
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

/**
 * Maps Mongoose readyState codes to human-readable status strings.
 */
export function getDatabaseStatus() {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return stateMap[mongoose.connection.readyState] || 'disconnected';
}

/**
 * Executes a callback inside a MongoDB replica-set transaction session.
 * Prepared for atomic booking and cancellation workflows in later modules.
 */
export async function withTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
