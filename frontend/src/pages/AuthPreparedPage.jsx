import { Link } from 'react-router-dom';

/**
 * Honest route preparation view for upcoming authentication and protected booking features.
 */
export default function AuthPreparedPage({ title, badge, description }) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-full border border-border bg-canvas px-3 py-1 text-xs font-medium text-terracotta">
          {badge}
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-navy sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-muted sm:text-base">
          {description}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-terracotta px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-terracotta-hover"
          >
            Browse Upcoming Events
          </Link>
        </div>
      </div>
    </section>
  );
}
