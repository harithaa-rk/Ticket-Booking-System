import { Link, useLocation, useParams } from 'react-router-dom';

function formatEventDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'Date to be announced';
  }
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

/**
 * Displays event summary details passed from the discovery grid or a preparation notice
 * until single-event lookup and ticket booking modules are added.
 */
export default function EventDetailPreviewPage() {
  const { eventCode } = useParams();
  const location = useLocation();
  const event = location.state?.event;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-soft hover:text-navy"
      >
        <span aria-hidden="true">&larr;</span>
        Back to Discover
      </Link>

      {event ? (
        <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full border border-border bg-canvas px-3 py-1 text-xs font-medium text-navy">
              {event.category}
            </span>
            <span className="text-xs font-medium text-slate-muted">
              Code: {event.eventCode}
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-navy sm:text-3xl">
            {event.name}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-navy-soft">
            {event.description}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-muted">
                Date &amp; Time
              </dt>
              <dd className="mt-1 text-sm font-medium text-navy">
                {formatEventDate(event.eventDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-muted">
                Venue
              </dt>
              <dd className="mt-1 text-sm font-medium text-navy">
                {event.venue}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-muted">
                Availability
              </dt>
              <dd className="mt-1 text-sm font-medium text-navy">
                {event.availableSeats} of {event.totalSeats} seats left
              </dd>
            </div>
          </dl>

          <div className="mt-6 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-slate-muted">
            Ticket checkout and seat reservation will be enabled once user
            authentication and booking workflows are connected.
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <h1 className="font-display text-2xl font-bold text-navy">
            Event Details ({eventCode})
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-muted">
            Direct single-event lookup by event code is scheduled for the Event
            Details module. Return to Discover to browse all currently
            published upcoming events.
          </p>
        </div>
      )}
    </section>
  );
}
