import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../features/auth/hooks/useAuth.js';

/**
 * Primary top navigation bar adapting cleanly to authentication and admin role state.
 */
export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-terracotta' : 'text-navy-soft hover:text-navy'
    }`;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setMobileMenuOpen(false);
      navigate('/', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta rounded-md"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-canvas"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" />
              <path d="M10 6v12" strokeDasharray="2 2" />
            </svg>
          </span>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold tracking-tight text-navy">
              INCUBYTE Tickets
            </span>
            <span className="text-[11px] font-medium tracking-wide text-slate-muted">
              Discover. Book. Experience.
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          <NavLink to="/" end className={linkClass}>
            Discover
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/bookings" className={linkClass}>
              My Bookings
            </NavLink>
          )}
          {isAuthenticated && isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isLoading ? (
            <span className="text-xs font-medium text-slate-muted">
              Checking session...
            </span>
          ) : isAuthenticated ? (
            <>
              <span className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-sm font-medium text-navy">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-navy-soft transition-colors hover:bg-surface-muted hover:text-navy cursor-pointer disabled:opacity-50"
              >
                {isLoggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-surface-muted text-navy'
                      : 'text-navy-soft hover:bg-surface-muted hover:text-navy'
                  }`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-terracotta px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terracotta-hover"
              >
                Register
              </NavLink>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="md:hidden rounded-lg border border-border p-2 text-navy hover:bg-surface-muted"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            {mobileMenuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <NavLink
              to="/"
              end
              className={linkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              Discover
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/bookings"
                className={linkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                My Bookings
              </NavLink>
            )}
            {isAuthenticated && isAdmin && (
              <NavLink
                to="/admin"
                className={linkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Admin Dashboard
              </NavLink>
            )}

            <div className="mt-2 border-t border-border pt-3">
              {isLoading ? (
                <span className="text-xs font-medium text-slate-muted">
                  Checking session...
                </span>
              ) : isAuthenticated ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-navy">
                    {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-navy hover:bg-surface-muted"
                  >
                    {isLoggingOut ? 'Signing out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <NavLink
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-lg border border-border px-3.5 py-2 text-center text-sm font-medium text-navy hover:bg-surface-muted"
                  >
                    Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-lg bg-terracotta px-3.5 py-2 text-center text-sm font-medium text-white hover:bg-terracotta-hover"
                  >
                    Register
                  </NavLink>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
