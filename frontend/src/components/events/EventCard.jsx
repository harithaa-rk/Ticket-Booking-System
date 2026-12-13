import { Link } from 'react-router-dom';
import CategoryArtwork from './CategoryArtwork.jsx';

function formatEventDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'Date to be announced';
  }
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

function formatPrice(price) {
  if (typeof price !== 'number' || Number.isNaN(price)) {
    return 'Price unavailable';
  }
  if (price === 0) {
    return 'Free';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatSeats(availableSeats) {
  if (availableSeats <= 0) {
    return 'Sold out';
  }
  return availableSeats === 1
    ? '1 seat available'
    : `${availableSeats} seats available`;
}

/**
 * Displays a single upcoming event record with neutral category artwork and details action.
 */
export default function EventCard({ event }) {
  const routeKey = encodeURIComponent(event.eventCode || event._id);
  const isSoldOut = event.availableSeats <= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-shadow duration-150 hover:shadow-sm">
      <div className="relative">
        <CategoryArtwork category={event.category} />
        <span className="absolute top-3 left-3 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-navy">
          {event.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-terracotta">
          {formatEventDate(event.eventDate)}
        </p>

        <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-navy">
          {event.name}
        </h3>

        <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-muted">
          <svg
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
            <circle cx="12" cy="11" r="2.2" />
          </svg>
          <span>{event.venue}</span>
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-border pt-4">
            <div>
              <p className="font-display text-base font-bold text-navy">
                {formatPrice(event.ticketPrice)}
              </p>
              <p
                className={`text-xs font-medium ${
                  isSoldOut ? 'text-terracotta' : 'text-slate-muted'
                }`}
              >
                {formatSeats(event.availableSeats)}
              </p>
            </div>

            <Link
              to={`/events/${routeKey}`}
              state={{ event }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3.5 py-2 text-sm font-medium text-navy transition-colors hover:border-navy hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
            >
              View Details
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
