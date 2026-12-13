const VARIANT_STYLES = {
  primary:
    'bg-terracotta text-white hover:bg-terracotta-hover border border-transparent shadow-xs',
  secondary:
    'bg-surface text-navy hover:bg-surface-muted border border-border',
  ghost:
    'bg-transparent text-navy-soft hover:bg-surface-muted border border-transparent',
};

const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-lg',
  lg: 'px-5 py-3 text-base rounded-xl',
};

/**
 * Reusable accessible button supporting consistent visual variants.
 */
export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_STYLES[variant] || VARIANT_STYLES.primary} ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
