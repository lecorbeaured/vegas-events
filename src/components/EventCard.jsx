import { formatDate, formatTime, formatPrice, getStatusBadge, genreIcon } from '../utils/format';
import { buildStay22Link } from '../utils/stay22';

export default function EventCard({ event }) {
  const badge = getStatusBadge(event.status);
  const price = formatPrice(event.minPrice);
  const hotelLink = buildStay22Link(event);

  return (
    <article className="event-card">
      <div className="event-meta">
        <span className="event-genre">
          {genreIcon(event.genre)} {event.genre || event.categories[0]?.name || 'Event'}
        </span>
        {badge && (
          <span className="event-status-badge">{badge.label}</span>
        )}
      </div>

      <h2 className="event-name">{event.name}</h2>

      {event.venue && (
        <p className="event-venue">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          {event.venue.name}, {event.venue.city}
        </p>
      )}

      <div className="event-datetime">
        <div className="event-date-block">
          <span className="event-date-label">Date</span>
          <span className="event-date-val">{formatDate(event.startDate)}</span>
        </div>
        <div className="event-date-block">
          <span className="event-date-label">Time</span>
          <span className="event-date-val">{formatTime(event.startDate, event.timeConfirmed)}</span>
        </div>
      </div>

      <div className="event-footer">
        <div className="event-price">
          {price} <span>/ ticket</span>
        </div>
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="buy-btn"
          aria-label={`Buy tickets for ${event.name}`}
        >
          Get Tickets
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </a>
      </div>

      {hotelLink && (
        <a
          href={hotelLink}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="event-hotel-link"
          aria-label={`Find a hotel near ${event.venue?.name || 'the venue'} that night`}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>
          </svg>
          Need a hotel that night?
        </a>
      )}
    </article>
  );
}
