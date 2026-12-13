/**
 * Sends a standardized JSON success response.
 */
export function sendSuccess(res, { statusCode = 200, message, data = null }) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Sends a standardized JSON error response.
 */
export function sendError(res, { statusCode = 500, message, errors = [] }) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
