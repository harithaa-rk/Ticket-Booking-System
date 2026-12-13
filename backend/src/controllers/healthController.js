import { getDatabaseStatus, isDatabaseConnected } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Reports service availability and live MongoDB connectivity status.
 */
export function getHealth(_req, res) {
  const connected = isDatabaseConnected();
  const databaseStatus = getDatabaseStatus();

  if (!connected) {
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable',
      data: {
        status: 'degraded',
        database: databaseStatus,
      },
      errors: [],
    });
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Service is healthy',
    data: {
      status: 'ok',
      database: databaseStatus,
    },
  });
}
