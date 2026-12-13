import apiClient from './apiClient.js';

/**
 * Fetches upcoming events from the backend API, optionally filtered by event name.
 */
export async function fetchUpcomingEvents(search = '', options = {}) {
  const trimmed = typeof search === 'string' ? search.trim() : '';
  const params = trimmed ? { search: trimmed } : undefined;

  const response = await apiClient.get('/events', {
    params,
    signal: options.signal,
  });

  return Array.isArray(response.data?.data) ? response.data.data : [];
}
