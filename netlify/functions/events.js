// GET /.netlify/functions/events?q=...&genre_id=...&page=...&page_size=...
//
// Server-side proxy for the StubHub Catalog API.
// Avoids CORS by running on Netlify's edge instead of the browser,
// and keeps the StubHub token off the client.
//
// Set in Netlify, Site settings, Environment variables:
//   STUBHUB_TOKEN      OAuth2 bearer token (NO `VITE_` prefix — server only)
//
// Returns JSON shape matching the StubHub catalog response, normalized
// for the frontend useEvents hook.

const LV_LAT = 36.1699;
const LV_LNG = -115.1398;
const LV_RADIUS_METERS = 50000;
const STUBHUB_BASE = 'https://api.stubhub.net';

export const handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const token = process.env.STUBHUB_TOKEN;

  // No token? Return the same mock data the frontend used to ship locally,
  // so the UI still renders during dev and during affiliate-program approval wait.
  if (!token) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getMockResponse(event.queryStringParameters || {})),
    };
  }

  const qs = event.queryStringParameters || {};
  const params = new URLSearchParams({
    latitude: LV_LAT,
    longitude: LV_LNG,
    max_distance_in_meters: LV_RADIUS_METERS,
    page: qs.page || '1',
    page_size: qs.page_size || '24',
    exclude_parking_passes: qs.exclude_parking_passes ?? 'true',
  });

  if (qs.q) params.set('q', qs.q);
  if (qs.genre_id) params.set('genre_id', qs.genre_id);

  try {
    const resp = await fetch(`${STUBHUB_BASE}/catalog/events/search?${params}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/hal+json',
      },
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('StubHub error:', resp.status, errText);
      return {
        statusCode: resp.status,
        body: JSON.stringify({ error: `StubHub API: ${resp.status}` }),
      };
    }

    const data = await resp.json();
    const events = (data._embedded?.items || []).map(normalizeEvent);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events,
        total: data.total_items || 0,
        page: data.page || 1,
        page_size: data.page_size || 24,
      }),
    };
  } catch (err) {
    console.error('Events proxy error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};

function normalizeEvent(raw) {
  return {
    id: raw.id,
    name: raw.name,
    startDate: raw.start_date,
    endDate: raw.end_date,
    dateConfirmed: raw.date_confirmed,
    timeConfirmed: raw.time_confirmed,
    type: raw.type,
    status: raw.status,
    minPrice: raw.min_ticket_price,
    // Original StubHub URL — frontend wraps it through Partnerize
    url: raw._links?.['event:webpage']?.href || `https://www.stubhub.com/event/${raw.id}`,
    venue: raw._embedded?.venue,
    genre: raw._embedded?.genre?.name || '',
    categories: raw._embedded?.categories || [],
  };
}

// Mock data fallback — same set as before, lets UI work without a token.
function getMockResponse({ q = '', genre_id, page = 1, page_size = 24 }) {
  const all = MOCK_EVENTS.filter((e) => {
    if (q && !e.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (genre_id && e._genreId !== Number(genre_id)) return false;
    return true;
  });
  const p = Number(page);
  const sz = Number(page_size);
  const start = (p - 1) * sz;
  return {
    events: all.slice(start, start + sz),
    total: all.length,
    page: p,
    page_size: sz,
  };
}

const MOCK_EVENTS = [
  {
    id: 1001, name: 'Adele: Weekends with Adele', startDate: '2026-05-10T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 189, currency_code: 'USD', display: '$189' },
    venue: { name: 'Colosseum at Caesars Palace', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/adele-las-vegas-tickets', _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1002, name: 'Vegas Golden Knights vs Colorado Avalanche', startDate: '2026-05-12T19:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 74, currency_code: 'USD', display: '$74' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/golden-knights', _genreId: 3,
    categories: [{ name: 'NHL Hockey' }],
  },
  {
    id: 1003, name: 'Bruno Mars at MGM Grand Garden Arena', startDate: '2026-05-15T21:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 145, currency_code: 'USD', display: '$145' },
    venue: { name: 'MGM Grand Garden Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/bruno-mars-las-vegas', _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1004, name: 'Katt Williams: Woke Foke Tour', startDate: '2026-05-17T20:00:00-07:00',
    status: 'Normal', genre: 'Comedy', minPrice: { amount: 55, currency_code: 'USD', display: '$55' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/katt-williams-las-vegas', _genreId: 6,
    categories: [{ name: 'Comedy' }],
  },
  {
    id: 1005, name: 'Las Vegas Raiders vs Kansas City Chiefs', startDate: '2026-05-20T17:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 120, currency_code: 'USD', display: '$120' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/raiders', _genreId: 3,
    categories: [{ name: 'NFL Football' }],
  },
  {
    id: 1006, name: 'Cirque du Soleil: O', startDate: '2026-05-22T19:30:00-07:00',
    status: 'Normal', genre: 'Theater', minPrice: { amount: 98, currency_code: 'USD', display: '$98' },
    venue: { name: 'Bellagio', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/cirque-du-soleil-o', _genreId: 4,
    categories: [{ name: 'Cirque' }],
  },
  {
    id: 1007, name: "Drake: It's All a Blur Tour", startDate: '2026-05-25T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 175, currency_code: 'USD', display: '$175' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/drake-las-vegas', _genreId: 1,
    categories: [{ name: 'Hip-Hop' }],
  },
  {
    id: 1008, name: 'Garth Brooks: The Trilogy Tour', startDate: '2026-05-28T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 88, currency_code: 'USD', display: '$88' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/garth-brooks-las-vegas', _genreId: 1,
    categories: [{ name: 'Country' }],
  },
  {
    id: 1009, name: 'UFC 305: Championship Night', startDate: '2026-06-01T18:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 200, currency_code: 'USD', display: '$200' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/ufc-las-vegas', _genreId: 3,
    categories: [{ name: 'MMA' }],
  },
  {
    id: 1010, name: 'Celine Dion Farewell Tour', startDate: '2026-06-05T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 210, currency_code: 'USD', display: '$210' },
    venue: { name: 'Colosseum at Caesars Palace', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/celine-dion-las-vegas', _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1011, name: 'Jojo Siwa: Karma World Tour', startDate: '2026-06-08T19:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 45, currency_code: 'USD', display: '$45' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com', _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1012, name: 'Blue Man Group', startDate: '2026-06-10T20:00:00-07:00',
    status: 'Normal', genre: 'Theater', minPrice: { amount: 62, currency_code: 'USD', display: '$62' },
    venue: { name: 'Luxor Hotel', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com/blue-man-group', _genreId: 4,
    categories: [{ name: 'Performance Art' }],
  },
  {
    id: 1013, name: 'Vegas Aces vs New York Liberty (WNBA)', startDate: '2026-06-12T19:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 35, currency_code: 'USD', display: '$35' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com', _genreId: 3,
    categories: [{ name: 'WNBA Basketball' }],
  },
  {
    id: 1014, name: 'Morgan Wallen: One Thing At A Time Tour', startDate: '2026-06-15T19:30:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 130, currency_code: 'USD', display: '$130' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com', _genreId: 1,
    categories: [{ name: 'Country' }],
  },
  {
    id: 1015, name: 'Kevin Hart: Acting My Age Tour', startDate: '2026-06-18T20:00:00-07:00',
    status: 'Normal', genre: 'Comedy', minPrice: { amount: 68, currency_code: 'USD', display: '$68' },
    venue: { name: 'MGM Grand Garden Arena', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com', _genreId: 6,
    categories: [{ name: 'Comedy' }],
  },
  {
    id: 1016, name: 'Penn & Teller', startDate: '2026-06-20T21:00:00-07:00',
    status: 'Normal', genre: 'Theater', minPrice: { amount: 78, currency_code: 'USD', display: '$78' },
    venue: { name: 'Rio Las Vegas', city: 'Las Vegas', state_province: 'NV' },
    url: 'https://www.stubhub.com', _genreId: 4,
    categories: [{ name: 'Magic' }],
  },
];
