/**
 * Reusable text/search/email form input with optional icon, action, and error message.
 */
export default function Input({
  id,
  label,
  type = 'text',
  className = '',
  leadingIcon = null,
  trailingAction = null,
  error = '',
  helperText = '',
  ...props
}) {
  const errorId = error && id ? `${id}-error` : undefined;
  const helperId = helperText && id ? `${id}-helper` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-navy mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-slate-muted"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={id}
          type={type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-surface text-navy placeholder:text-slate-muted/80 py-3 text-sm sm:text-base shadow-xs transition-colors focus:outline-none ${
            error
              ? 'border-terracotta focus:border-terracotta'
              : 'border-border focus:border-navy'
          } ${leadingIcon ? 'pl-10' : 'pl-4'} ${trailingAction ? 'pr-20' : 'pr-4'} ${className}`}
          {...props}
        />
        {trailingAction && (
          <div className="absolute right-2 flex items-center">
            {trailingAction}
          </div>
        )}
      </div>
      {helperText && !error && (
        <p id={helperId} className="mt-1.5 text-xs text-slate-muted">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-terracotta">
          {error}
        </p>
      )}
    </div>
  );
}
