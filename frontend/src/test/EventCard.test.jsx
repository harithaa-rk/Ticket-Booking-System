import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import EventCard from '../components/events/EventCard.jsx';

describe('EventCard', () => {
  it('renders supplied event details accurately', () => {
    const sampleEvent = {
      _id: 'evt-1',
      eventCode: 'EVT-TEST-01',
      name: 'Clean Architecture Workshop',
      description: 'Practical modular design.',
      category: 'Workshop',
      venue: 'Indiranagar Studio, Bengaluru',
      eventDate: '2026-12-28T10:00:00.000Z',
      ticketPrice: 1250,
      totalSeats: 60,
      availableSeats: 24,
    };

    render(
      <MemoryRouter>
        <EventCard event={sampleEvent} />
      </MemoryRouter>
    );

    expect(screen.getByText('Clean Architecture Workshop')).toBeInTheDocument();
    expect(screen.getByText('Workshop')).toBeInTheDocument();
    expect(screen.getByText('Indiranagar Studio, Bengaluru')).toBeInTheDocument();
    expect(screen.getByText(/24 seats available/i)).toBeInTheDocument();
    expect(screen.getByText(/1,250/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view details/i })).toBeInTheDocument();
  });

  it('displays Sold out when availableSeats is zero and Free when ticketPrice is zero', () => {
    const freeSoldOutEvent = {
      _id: 'evt-2',
      eventCode: 'EVT-TEST-02',
      name: 'Open Source Community Meetup',
      description: 'Community lightning talks.',
      category: 'Meetup',
      venue: 'Civic Hub',
      eventDate: '2026-12-30T14:00:00.000Z',
      ticketPrice: 0,
      totalSeats: 40,
      availableSeats: 0,
    };

    render(
      <MemoryRouter>
        <EventCard event={freeSoldOutEvent} />
      </MemoryRouter>
    );

    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText(/sold out/i)).toBeInTheDocument();
  });
});
