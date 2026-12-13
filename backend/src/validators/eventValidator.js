const MAX_SEARCH_LENGTH = 100;

/**
 * Validates query parameters for listing upcoming events.
 */
export function listEventsValidator(req) {
  const errors = [];
  const rawSearch = req.query.search;

  let search = '';
  if (rawSearch !== undefined) {
    if (typeof rawSearch !== 'string') {
      errors.push({
        field: 'search',
        message: 'Search query must be a single text value',
      });
    } else {
      search = rawSearch.trim();
      if (search.length > MAX_SEARCH_LENGTH) {
        errors.push({
          field: 'search',
          message: `Search query cannot exceed ${MAX_SEARCH_LENGTH} characters`,
        });
      }
    }
  }

  return {
    errors,
    validated: { search },
  };
}
