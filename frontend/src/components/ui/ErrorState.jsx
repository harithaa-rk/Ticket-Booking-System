import Button from './Button.jsx';

/**
 * Actionable error presentation with retry support when an API request fails.
 */
export default function ErrorState({
  title = 'Unable to load events',
  message = 'We could not reach the event service. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-terracotta/30 bg-terracotta-soft/50 px-6 py-10 text-center"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-surface border border-terracotta/30 text-terracotta"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16.5h.01" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-navy-soft">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="primary" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
