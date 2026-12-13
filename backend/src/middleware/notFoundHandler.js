import { sendError } from '../utils/apiResponse.js';

/**
 * Handles requests that do not match any registered route.
 */
export default function notFoundHandler(_req, res) {
  return sendError(res, {
    statusCode: 404,
    message: 'Route not found',
    errors: [],
  });
}
