import { useCallback, useEffect, useState } from 'react';
import useDebounce from '../../hooks/useDebounce.js';
import { fetchUpcomingEvents } from '../../services/eventsApi.js';

/**
 * Manages upcoming events loading, debounced/submitted search, and error recovery.
 */
export default function useUpcomingEvents() {
  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const debouncedInput = useDebounce(searchInput, 350);

  useEffect(() => {
    const normalized = debouncedInput.trim();
    setCommittedSearch((prev) => (prev === normalized ? prev : normalized));
  }, [debouncedInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      setIsLoading(true);
      setError(null);

      try {
        const records = await fetchUpcomingEvents(committedSearch, {
          signal: controller.signal,
        });
        setEvents(records);
      } catch (err) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }
        const message =
          err?.response?.data?.message ||
          'Unable to connect to the event service right now. Please try again.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      controller.abort();
    };
  }, [committedSearch, reloadToken]);

  const submitSearch = useCallback(() => {
    const normalized = searchInput.trim();
    if (normalized === committedSearch) {
      setReloadToken((count) => count + 1);
    } else {
      setCommittedSearch(normalized);
    }
  }, [searchInput, committedSearch]);

  const clearSearch = useCallback(() => {
    setSearchInput('');
    setCommittedSearch('');
  }, []);

  const retry = useCallback(() => {
    setReloadToken((count) => count + 1);
  }, []);

  return {
    events,
    searchInput,
    committedSearch,
    isLoading,
    error,
    setSearchInput,
    submitSearch,
    clearSearch,
    retry,
  };
}
