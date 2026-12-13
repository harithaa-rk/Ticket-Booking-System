import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../app/App.jsx';
import * as authApi from '../features/auth/services/authApi.js';
import * as eventsApi from '../services/eventsApi.js';

vi.mock('../features/auth/services/authApi.js', () => ({
  fetchCurrentUser: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock('../services/eventsApi.js', () => ({
  fetchUpcomingEvents: vi.fn(),
}));

const renderWithRouter = (initialEntries = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );

describe('Authentication, Session & Protected Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    eventsApi.fetchUpcomingEvents.mockResolvedValue([]);
  });

  it('shows authentication loading state during initial session verification', async () => {
    let resolveSession;
    authApi.fetchCurrentUser.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSession = resolve;
        })
    );

    renderWithRouter(['/bookings']);

    expect(screen.getByText(/verifying your session/i)).toBeInTheDocument();

    resolveSession(null);
    expect(
      await screen.findByRole('heading', { name: /sign in to incubyte tickets/i })
    ).toBeInTheDocument();
  });

  it('renders login form, validates required fields, and handles login failure and success', async () => {
    authApi.fetchCurrentUser.mockResolvedValue(null);
    authApi.loginUser
      .mockRejectedValueOnce({
        response: { data: { message: 'Invalid email or password' } },
      })
      .mockResolvedValueOnce({
        id: 'u-1',
        name: 'Asha Rao',
        email: 'asha@example.com',
        role: 'user',
      });

    const user = userEvent.setup();
    renderWithRouter(['/login']);

    expect(
      await screen.findByRole('heading', { name: /sign in to incubyte tickets/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create an account/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(authApi.loginUser).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/email address/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^password$/i));
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Bookings' })).toBeInTheDocument();
  });

  it('renders registration form, validates required and confirmation fields, and handles failure & success', async () => {
    authApi.fetchCurrentUser.mockResolvedValue(null);
    authApi.registerUser
      .mockRejectedValueOnce({
        response: { data: { message: 'An account with this email already exists' } },
      })
      .mockResolvedValueOnce({
        id: 'u-2',
        name: 'Vikram Sen',
        email: 'vikram@example.com',
        role: 'user',
      });

    const user = userEvent.setup();
    renderWithRouter(['/register']);

    expect(
      await screen.findByRole('heading', { name: /create your account/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      await screen.findByText(/full name must be between 2 and 100 characters/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Vikram Sen');
    await user.type(screen.getByLabelText(/email address/i), 'vikram@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.type(screen.getByLabelText(/^confirm password$/i), 'Mismatch123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(authApi.registerUser).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/^confirm password$/i));
    await user.type(screen.getByLabelText(/^confirm password$/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('An account with this email already exists')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Vikram Sen')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected route to login and returns after login', async () => {
    authApi.fetchCurrentUser.mockResolvedValue(null);
    authApi.loginUser.mockResolvedValue({
      id: 'u-3',
      name: 'Meera Iyer',
      email: 'meera@example.com',
      role: 'user',
    });

    const user = userEvent.setup();
    renderWithRouter(['/bookings']);

    expect(
      await screen.findByRole('heading', { name: /sign in to incubyte tickets/i })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'meera@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByRole('heading', { name: /^my bookings$/i })).toBeInTheDocument();
  });

  it('initializes authenticated user session, renders authenticated nav, rejects admin route, and logs out', async () => {
    authApi.fetchCurrentUser.mockResolvedValue({
      id: 'u-4',
      name: 'Rohan Das',
      email: 'rohan@example.com',
      role: 'user',
    });
    authApi.logoutUser.mockResolvedValue(undefined);

    const user = userEvent.setup();
    renderWithRouter(['/admin']);

    expect(await screen.findByText('Rohan Das')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Bookings' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin Dashboard' })).not.toBeInTheDocument();
    expect(screen.getByText(/access denied/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /logout/i }));

    await waitFor(() => {
      expect(authApi.logoutUser).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument();
  });

  it('displays Admin Dashboard navigation and allows access to admin route for admin users', async () => {
    authApi.fetchCurrentUser.mockResolvedValue({
      id: 'a-1',
      name: 'Kavya Admin',
      email: 'admin@example.com',
      role: 'admin',
    });

    renderWithRouter(['/admin']);

    expect(await screen.findByText('Kavya Admin')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
  });
});
