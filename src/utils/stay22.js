// Stay22 affiliate hotel link builder.
// Stay22's Allora system pays out across Booking, Expedia, Airbnb, etc.
// from a single deep link, picking the highest-converting option per visitor.
//
// Sign up at stay22.com/affiliates to get your aid.
// Set VITE_STAY22_AID in .env.local to activate.
//
// Without an aid, links still work but no affiliate commission is tracked.

const STAY22_AID = import.meta.env.VITE_STAY22_AID || 'vegasevents';

/**
 * Build a Stay22 search link for hotels near an event venue.
 * Pre-fills the venue location and check-in date matching the event.
 * Checkout defaults to next day (event-night stay).
 *
 * @param {Object} event Event object with venue and startDate
 * @returns {string|null} Stay22 deep link, or null if missing data
 */
export function buildStay22Link(event) {
  if (!event?.venue || !event?.startDate) return null;

  const venueName = event.venue.name || '';
  const city = event.venue.city || 'Las Vegas';
  const state = event.venue.state_province || 'NV';
  const address = encodeURIComponent(`${venueName}, ${city}, ${state}`);

  const eventDate = new Date(event.startDate);
  const checkin = formatYYYYMMDD(eventDate);
  const checkoutDate = new Date(eventDate);
  checkoutDate.setDate(checkoutDate.getDate() + 1);
  const checkout = formatYYYYMMDD(checkoutDate);

  const params = new URLSearchParams({
    aid: STAY22_AID,
    address,
    checkin,
    checkout,
    adults: '2',
  });

  // Stay22's universal hotel search link
  return `https://www.stay22.com/search?${params.toString()}`;
}

function formatYYYYMMDD(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
