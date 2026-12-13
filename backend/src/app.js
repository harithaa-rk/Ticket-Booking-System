import express from 'express';
import cookieParser from 'cookie-parser';
import { createApiRoutes } from './routes/index.js';
import securityAndCors from './middleware/securityHeaders.js';
import notFoundHandler from './middleware/notFoundHandler.js';
import errorHandler from './middleware/errorHandler.js';

/**
 * Creates and configures the Express application instance without binding a port.
 */
export function createApp({ authRateLimiter } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(securityAndCors);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api', createApiRoutes({ authRateLimiter }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
