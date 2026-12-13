import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EventGrid from '../components/events/EventGrid.jsx';
import useUpcomingEvents from '../features/events/useUpcomingEvents.js';

/**
 * Primary event discovery dashboard showcasing upcoming events and name search.
 */
export default function DiscoverPage() {
  const {
    events,
    searchInput,
    committedSearch,
    isLoading,
    error,
    setSearchInput,
    submitSearch,
    clearSearch,
    retry,
  } = useUpcomingEvents();

  const handleSubmit = (event) => {
    event.preventDefault();
    submitSearch();
  };

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
              Curated Live Experiences
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Discover Events Worth Experiencing.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-muted sm:text-lg">
              Explore upcoming conferences, workshops, concerts, and community
              gatherings with transparent ticket pricing and live seat
              availability.
            </p>
          </div>

          <form
            role="search"
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Input
              id="event-search-input"
              type="search"
              aria-label="Search events"
              placeholder="Search events by name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              leadingIcon={
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              }
              trailingAction={
                searchInput ? (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-muted hover:bg-surface-muted hover:text-navy"
                  >
                    Clear
                  </button>
                ) : null
              }
            />
            <Button type="submit" size="lg" className="sm:shrink-0">
              Search
            </Button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">
              Upcoming Events
            </h2>
            {committedSearch && !isLoading && !error && (
              <p className="mt-1 text-sm text-slate-muted">
                Showing results for{' '}
                <span className="font-medium text-navy">
                  &ldquo;{committedSearch}&rdquo;
                </span>
              </p>
            )}
          </div>

          {!isLoading && !error && events.length > 0 && (
            <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-navy-soft">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>

        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={retry} />
        ) : events.length === 0 ? (
          committedSearch ? (
            <EmptyState
              title={`No events found matching "${committedSearch}".`}
              description="Try a different event name or clear the search filter to browse all upcoming events."
              actionLabel="Clear Search"
              onAction={clearSearch}
            />
          ) : (
            <EmptyState
              title="No upcoming events yet."
              description="Scheduled events will appear here automatically as soon as they are published."
            />
          )
        ) : (
          <EventGrid events={events} />
        )}
      </section>
    </div>
  );
}
