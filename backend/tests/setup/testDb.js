import fs from 'node:fs';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet = null;

const LOCAL_MONGOD_PATH =
  'C:\\Program Files\\mongodb-win32-x86_64-windows-8.0.12\\bin\\mongod.exe';

/**
 * Starts an in-memory MongoDB replica set so tests run in isolation
 * with transaction support without touching production Atlas data.
 */
export async function connectTestDb() {
  const hasSystemBinary = Boolean(process.env.MONGOMS_SYSTEM_BINARY) || fs.existsSync(LOCAL_MONGOD_PATH);
  const systemBinary = process.env.MONGOMS_SYSTEM_BINARY || LOCAL_MONGOD_PATH;

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
    instanceOpts: [{ launchTimeout: 45000 }],
    ...(hasSystemBinary
      ? { binary: { systemBinary, version: '8.0.12' } }
      : {}),
  });

  const uri = replSet.getUri();
  await mongoose.connect(uri);
  return uri;
}

/**
 * Clears all documents across collections between tests.
 */
export async function clearTestDb() {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

/**
 * Disconnects Mongoose and stops the in-memory replica set.
 */
export async function disconnectTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}
