import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import useAuth from '../hooks/useAuth.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_POLICY = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/**
 * Public user registration page with inline validation, password policy checks, and feedback.
 */
export default function RegisterPage() {
  const { isAuthenticated, isLoading: isSessionLoading, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSessionLoading && isAuthenticated && !successMessage) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = 'Full name must be between 2 and 100 characters';
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }

    if (!password || !PASSWORD_POLICY.test(password)) {
      nextErrors.password =
        'Password must be at least 8 characters and include a letter and a number';
    }

    if (!confirmPassword || confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      setSuccessMessage('Account created. Redirecting to event discovery...');
      navigate('/', { replace: true });
    } catch (error) {
      const apiErrors = error?.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const mapped = {};
        for (const item of apiErrors) {
          if (item.field && item.message) {
            mapped[item.field] = item.message;
          }
        }
        setFieldErrors((prev) => ({ ...prev, ...mapped }));
      }
      const message =
        error?.response?.data?.message ||
        'Unable to create your account right now. Please try again.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
          Get Started
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">
          Create Your Account
        </h1>
        <p className="mt-2 text-sm text-slate-muted">
          Register with your email to discover events and prepare for bookings.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-terracotta/30 bg-terracotta-soft/60 px-4 py-3 text-sm font-medium text-navy"
          >
            {formError}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-navy"
          >
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <Input
            id="register-name"
            label="Full name"
            type="text"
            placeholder="Priya Nair"
            autoComplete="name"
            value={name}
            error={fieldErrors.name}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((prev) => ({ ...prev, name: '' }));
            }}
          />

          <Input
            id="register-email"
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
            id="register-password"
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            helperText="Minimum 8 characters, including at least one letter and one number."
            value={password}
            error={fieldErrors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
          />

          <PasswordInput
            id="register-confirm-password"
            label="Confirm password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={confirmPassword}
            error={fieldErrors.confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }}
          />

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-slate-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-terracotta hover:text-terracotta-hover"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
