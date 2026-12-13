import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(currentDir, '../../..', '.env');

let envLoaded = false;

/**
 * Loads environment variables from the single root-level .env file
 * regardless of the working directory used to start the backend.
 */
export function loadEnv() {
  if (!envLoaded) {
    dotenv.config({ path: rootEnvPath });
    envLoaded = true;
  }
}

/**
 * Returns normalized application configuration values.
 */
export function getConfig() {
  loadEnv();
  const parsedPort = Number(process.env.PORT || 5000);

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000,
    mongoUri: (process.env.MONGODB_URI || '').trim(),
    jwtSecret: (process.env.JWT_SECRET || '').trim(),
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '24h').trim(),
    clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').trim(),
  };
}
