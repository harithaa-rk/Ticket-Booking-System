import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import useAuth from '../hooks/useAuth.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeRedirectTarget(fromState) {
  const pathname = fromState?.pathname;
  if (
    typeof pathname === 'string' &&
    pathname.startsWith('/') &&
    !pathname.startsWith('//') &&
    pathname !== '/login' &&
    pathname !== '/register'
  ) {
    return `${pathname}${fromState.search || ''}`;
  }
  return '/';
}

/**
 * User sign-in page with client-side validation, loading state, and safe redirect.
 */
export default function LoginPage() {
  const { isAuthenticated, isLoading: isSessionLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = getSafeRedirectTarget(location.state?.from);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSessionLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        'Unable to sign in right now. Please try again.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
          Account Access
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">
          Sign In to INCUBYTE Tickets
        </h1>
        <p className="mt-2 text-sm text-slate-muted">
          Enter your credentials to view your bookings and manage your session.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-terracotta/30 bg-terracotta-soft/60 px-4 py-3 text-sm font-medium text-navy"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <Input
            id="login-email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            error={fieldErrors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((prev) => ({ ...prev, email: '' }));
            }}
          />

          <PasswordInput
            id="login-password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            error={fieldErrors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
          />

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-slate-muted">
          New to INCUBYTE Tickets?{' '}
          <Link
            to="/register"
            className="font-medium text-terracotta hover:text-terracotta-hover"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
