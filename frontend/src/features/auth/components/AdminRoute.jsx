import { Link, Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';

/**
 * Guards admin-only routes, enforcing both session authentication and admin role.
 */
export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-md px-4 py-16 text-center"
      >
        <p className="text-sm font-medium text-slate-muted">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-terracotta/30 bg-surface p-6 shadow-xs sm:p-8">
          <span className="inline-block rounded-full border border-terracotta/30 bg-terracotta-soft px-3 py-1 text-xs font-medium text-terracotta">
            403 Forbidden
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-navy">
            Access Denied
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-muted">
            You do not have administrator permissions to view this page.
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center rounded-lg bg-terracotta px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-terracotta-hover"
            >
              Return to Discover
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
