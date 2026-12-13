/**
 * Reusable text/search form input with optional leading icon and clear control.
 */
export default function Input({
  id,
  label,
  type = 'text',
  className = '',
  leadingIcon = null,
  trailingAction = null,
  ...props
}) {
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
          className={`w-full rounded-xl border border-border bg-surface text-navy placeholder:text-slate-muted/80 py-3 text-sm sm:text-base shadow-xs transition-colors focus:border-navy focus:outline-none ${leadingIcon ? 'pl-10' : 'pl-4'} ${trailingAction ? 'pr-20' : 'pr-4'} ${className}`}
          {...props}
        />
        {trailingAction && (
          <div className="absolute right-2 flex items-center">
            {trailingAction}
          </div>
        )}
      </div>
    </div>
  );
}
