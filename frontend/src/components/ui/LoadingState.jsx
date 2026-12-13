/**
 * Accessible loading placeholder matching the event grid structure.
 */
export default function LoadingState({ message = 'Loading upcoming events...' }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <p className="text-sm font-medium text-slate-muted">{message}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            aria-hidden="true"
            className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs"
          >
            <div className="h-32 bg-surface-muted animate-pulse" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-24 rounded bg-surface-muted animate-pulse" />
              <div className="h-6 w-3/4 rounded bg-surface-muted animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-surface-muted animate-pulse" />
              <div className="pt-3 border-t border-border flex justify-between">
                <div className="h-5 w-20 rounded bg-surface-muted animate-pulse" />
                <div className="h-8 w-24 rounded-lg bg-surface-muted animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
