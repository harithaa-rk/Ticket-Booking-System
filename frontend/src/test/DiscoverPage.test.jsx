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

const renderApp = (initialEntries = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );

describe('INCUBYTE Tickets Application & Event Discovery Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authApi.fetchCurrentUser.mockResolvedValue(null);
  });

  it('renders application brand, tagline, hero, and navigation links', async () => {
    eventsApi.fetchUpcomingEvents.mockResolvedValue([]);

    renderApp();

    expect(screen.getByText('INCUBYTE Tickets')).toBeInTheDocument();
    expect(screen.getByText('Discover. Book. Experience.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /discover events worth experiencing/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Discover' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument();

    await waitFor(() => {
      expect(eventsApi.fetchUpcomingEvents).toHaveBeenCalledTimes(1);
    });
  });

  it('displays loading state while fetching events', async () => {
    let resolvePromise;
    eventsApi.fetchUpcomingEvents.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePromise = resolve;
        })
    );

    renderApp();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/loading upcoming events/i)).toBeInTheDocument();

    resolvePromise([]);
    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  it('displays API event records when returned by the backend', async () => {
    eventsApi.fetchUpcomingEvents.mockResolvedValue([
      {
        _id: '101',
        eventCode: 'EVT-101',
        name: 'Distributed Systems Symposium',
        description: 'Deep dive into consensus protocols.',
        category: 'Conference',
        venue: 'Science Auditorium',
        eventDate: '2026-12-25T09:00:00.000Z',
        ticketPrice: 1800,
        totalSeats: 120,
        availableSeats: 55,
      },
    ]);

    renderApp();

    expect(await screen.findByText('Distributed Systems Symposium')).toBeInTheDocument();
    expect(screen.getByText('Science Auditorium')).toBeInTheDocument();
    expect(screen.getByText('Conference')).toBeInTheDocument();
    expect(screen.getByText(/55 seats available/i)).toBeInTheDocument();
  });

  it('displays empty state when the API returns no events', async () => {
    eventsApi.fetchUpcomingEvents.mockResolvedValue([]);

    renderApp();

    expect(await screen.findByText('No upcoming events yet.')).toBeInTheDocument();
  });

  it('displays error state on API failure and retries when retry is clicked', async () => {
    eventsApi.fetchUpcomingEvents
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce([]);

    const user = userEvent.setup();
    renderApp();

    expect(
      await screen.findByText(/unable to load events/i)
    ).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: /try again/i });
    await user.click(retryButton);

    expect(await screen.findByText('No upcoming events yet.')).toBeInTheDocument();
    expect(eventsApi.fetchUpcomingEvents).toHaveBeenCalledTimes(2);
  });

  it('submits search query to API and displays no-results state when none match', async () => {
    eventsApi.fetchUpcomingEvents
      .mockResolvedValueOnce([
        {
          _id: '201',
          eventCode: 'EVT-201',
          name: 'Chamber Jazz Quartet',
          description: 'Acoustic evening.',
          category: 'Concert',
          venue: 'Town Hall',
          eventDate: '2026-12-29T19:00:00.000Z',
          ticketPrice: 900,
          totalSeats: 100,
          availableSeats: 40,
        },
      ])
      .mockResolvedValueOnce([]);

    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByText('Chamber Jazz Quartet')).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', { name: /search events/i });
    await user.type(searchInput, 'NonExistentFestival');
    await user.click(screen.getByRole('button', { name: /^search$/i }));

    await waitFor(() => {
      expect(eventsApi.fetchUpcomingEvents).toHaveBeenLastCalledWith(
        'NonExistentFestival',
        expect.any(Object)
      );
    });

    expect(
      await screen.findByText(/no events found matching/i)
    ).toBeInTheDocument();
  });
});
