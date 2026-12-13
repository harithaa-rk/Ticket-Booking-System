import { isDatabaseConnected } from '../config/db.js';
import { listUpcomingEvents } from '../services/eventService.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Handles GET /api/events to return upcoming events matching optional search criteria.
 */
export async function getEvents(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      throw new ApiError(503, 'Database connection is unavailable');
    }

    const { search = '' } = req.validated || {};
    const events = await listUpcomingEvents({ search });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Events retrieved successfully',
      data: events,
    });
  } catch (error) {
    return next(error);
  }
}
