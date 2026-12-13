import EventCard from './EventCard.jsx';

/**
 * Responsive multi-column grid of EventCard components.
 */
export default function EventGrid({ events }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event._id || event.eventCode} event={event} />
      ))}
    </div>
  );
}
