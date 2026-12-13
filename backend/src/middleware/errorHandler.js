import ApiError from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Normalizes Mongoose validation errors into client-safe error details.
 */
function formatMongooseValidationError(err) {
  return Object.values(err.errors || {}).map((item) => ({
    field: item.path,
    message: item.message,
  }));
}

/**
 * Centralized Express error-handling middleware.
 * Never exposes stack traces, database credentials, or internal details.
 */
export default function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err?.name === 'ValidationError') {
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors: formatMongooseValidationError(err),
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      message: 'Malformed JSON request body',
      errors: [],
    });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('Unhandled backend error:', err?.name || 'Error');
  }

  return sendError(res, {
    statusCode: 500,
    message: 'Internal server error',
    errors: [],
  });
}
