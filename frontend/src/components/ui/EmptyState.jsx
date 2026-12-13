import Button from './Button.jsx';

/**
 * Neutral framed empty state for zero-record and no-search-results views.
 */
export default function EmptyState({
  title,
  description,
  actionLabel = '',
  onAction = null,
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center shadow-xs">
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-canvas text-navy-soft"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-muted leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
