import Event from '../models/Event.js';

const REGEX_SPECIAL_CHARS = /[.*+?^${}()|[\]\\]/g;

/**
 * Escapes regular expression metacharacters in user-supplied search input.
 */
function escapeRegex(value) {
  return value.replace(REGEX_SPECIAL_CHARS, '\\$&');
}

/**
 * Retrieves upcoming events from MongoDB, excluding past events,
 * optionally filtered by a case-insensitive event-name search.
 */
export async function listUpcomingEvents({ search = '' } = {}) {
  const filter = {
    eventDate: { $gt: new Date() },
  };

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    filter.name = {
      $regex: escapeRegex(trimmedSearch),
      $options: 'i',
    };
  }

  return Event.find(filter).sort({ eventDate: 1 }).lean();
}
