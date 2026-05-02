// StubHub API Config
// Las Vegas coordinates
const LV_LAT = 36.1699;
const LV_LNG = -115.1398;
const LV_RADIUS_METERS = 50000; // 50km radius

const STUBHUB_BASE = 'https://api.stubhub.net';
const STUBHUB_SANDBOX = 'https://sandbox.api.stubhub.net';

// Partnerize affiliate config
// Replace with your actual Partnerize campaign ref and tracking domain
const PARTNERIZE_CAMPAIGN = 'YOUR_PARTNERIZE_CAMPAIGN_ID';
const PARTNERIZE_PUB_REF = 'vegasevents_live';

/**
 * Build an affiliate-tracked StubHub URL via Partnerize
 * Partnerize deep link format:
 * https://prf.hn/click/camref:[campaignRef]/destination:[encodedDestinationURL]
 */
export function buildAffiliateLink(stubhubUrl) {
  if (!PARTNERIZE_CAMPAIGN || PARTNERIZE_CAMPAIGN === 'YOUR_PARTNERIZE_CAMPAIGN_ID') {
    // Fallback: direct link (pre-affiliate setup)
    return stubhubUrl;
  }
  const encoded = encodeURIComponent(stubhubUrl);
  return `https://prf.hn/click/camref:${PARTNERIZE_CAMPAIGN}/pubref:${PARTNERIZE_PUB_REF}/destination:${encoded}`;
}

/**
 * Fetch Las Vegas events from StubHub Catalog API
 * Requires: Authorization header with OAuth2 Bearer token
 * Token is injected via environment variable VITE_STUBHUB_TOKEN
 */
export async function fetchVegasEvents({
  q = '',
  genre_id = null,
  page = 1,
  page_size = 24,
  exclude_parking_passes = true,
} = {}) {
  const token = import.meta.env.VITE_STUBHUB_TOKEN;

  if (!token) {
    console.warn('VITE_STUBHUB_TOKEN not set. Using mock data.');
    return getMockEvents({ q, genre_id, page, page_size });
  }

  const params = new URLSearchParams({
    latitude: LV_LAT,
    longitude: LV_LNG,
    max_distance_in_meters: LV_RADIUS_METERS,
    page,
    page_size,
    exclude_parking_passes,
  });

  if (q) params.set('q', q);
  if (genre_id) params.set('genre_id', genre_id);

  const endpoint = `${STUBHUB_BASE}/catalog/events/search?${params}`;

  const res = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/hal+json',
    },
  });

  if (!res.ok) throw new Error(`StubHub API error: ${res.status}`);
  const data = await res.json();

  const events = data._embedded?.items || [];
  return {
    events: events.map(normalizeEvent),
    total: data.total_items || 0,
    page: data.page || 1,
    page_size: data.page_size || page_size,
  };
}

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
    url: buildAffiliateLink(raw._links?.['event:webpage']?.href || `https://www.stubhub.com/event/${raw.id}`),
    venue: raw._embedded?.venue,
    genre: raw._embedded?.genre?.name || '',
    categories: raw._embedded?.categories || [],
  };
}

// Mock data for development / no-token mode
function getMockEvents({ q, genre_id, page, page_size }) {
  const all = MOCK_EVENTS.filter(e => {
    if (q && !e.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (genre_id && e._genreId !== genre_id) return false;
    return true;
  });
  const start = (page - 1) * page_size;
  return {
    events: all.slice(start, start + page_size),
    total: all.length,
    page,
    page_size,
  };
}

const MOCK_EVENTS = [
  {
    id: 1001, name: 'Adele: Weekends with Adele', startDate: '2025-05-10T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 189, currency_code: 'USD', display: '$189' },
    venue: { name: 'Colosseum at Caesars Palace', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/adele-las-vegas-tickets'), _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1002, name: 'Vegas Golden Knights vs Colorado Avalanche', startDate: '2025-05-12T19:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 74, currency_code: 'USD', display: '$74' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/golden-knights'), _genreId: 3,
    categories: [{ name: 'NHL Hockey' }],
  },
  {
    id: 1003, name: 'Bruno Mars at MGM Grand Garden Arena', startDate: '2025-05-15T21:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 145, currency_code: 'USD', display: '$145' },
    venue: { name: 'MGM Grand Garden Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/bruno-mars-las-vegas'), _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1004, name: 'Katt Williams: Woke Foke Tour', startDate: '2025-05-17T20:00:00-07:00',
    status: 'Normal', genre: 'Comedy', minPrice: { amount: 55, currency_code: 'USD', display: '$55' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/katt-williams-las-vegas'), _genreId: 6,
    categories: [{ name: 'Comedy' }],
  },
  {
    id: 1005, name: 'Las Vegas Raiders vs Kansas City Chiefs', startDate: '2025-05-20T17:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 120, currency_code: 'USD', display: '$120' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/raiders'), _genreId: 3,
    categories: [{ name: 'NFL Football' }],
  },
  {
    id: 1006, name: 'Cirque du Soleil: O', startDate: '2025-05-22T19:30:00-07:00',
    status: 'Normal', genre: 'Theater', minPrice: { amount: 98, currency_code: 'USD', display: '$98' },
    venue: { name: 'Bellagio', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/cirque-du-soleil-o'), _genreId: 4,
    categories: [{ name: 'Cirque' }],
  },
  {
    id: 1007, name: 'Drake: It\'s All a Blur Tour', startDate: '2025-05-25T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 175, currency_code: 'USD', display: '$175' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/drake-las-vegas'), _genreId: 1,
    categories: [{ name: 'Hip-Hop' }],
  },
  {
    id: 1008, name: 'Garth Brooks: The Trilogy Tour', startDate: '2025-05-28T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 88, currency_code: 'USD', display: '$88' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/garth-brooks-las-vegas'), _genreId: 1,
    categories: [{ name: 'Country' }],
  },
  {
    id: 1009, name: 'UFC 305: Championship Night', startDate: '2025-06-01T18:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 200, currency_code: 'USD', display: '$200' },
    venue: { name: 'T-Mobile Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/ufc-las-vegas'), _genreId: 3,
    categories: [{ name: 'MMA' }],
  },
  {
    id: 1010, name: 'Celine Dion Farewell Tour', startDate: '2025-06-05T20:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 210, currency_code: 'USD', display: '$210' },
    venue: { name: 'Colosseum at Caesars Palace', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/celine-dion-las-vegas'), _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1011, name: 'Jojo Siwa: Karma World Tour', startDate: '2025-06-08T19:00:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 45, currency_code: 'USD', display: '$45' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com'), _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
  {
    id: 1012, name: 'Blue Man Group', startDate: '2025-06-10T20:00:00-07:00',
    status: 'Normal', genre: 'Theater', minPrice: { amount: 62, currency_code: 'USD', display: '$62' },
    venue: { name: 'Luxor Hotel', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com/blue-man-group'), _genreId: 4,
    categories: [{ name: 'Performance Art' }],
  },
  {
    id: 1013, name: 'Vegas Aces vs New York Liberty (WNBA)', startDate: '2025-06-12T19:00:00-07:00',
    status: 'Normal', genre: 'Sports', minPrice: { amount: 35, currency_code: 'USD', display: '$35' },
    venue: { name: 'Michelob Ultra Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com'), _genreId: 3,
    categories: [{ name: 'WNBA Basketball' }],
  },
  {
    id: 1014, name: 'Morgan Wallen: One Thing At A Time Tour', startDate: '2025-06-15T19:30:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 130, currency_code: 'USD', display: '$130' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com'), _genreId: 1,
    categories: [{ name: 'Country' }],
  },
  {
    id: 1015, name: 'Kevin Hart: Acting My Age Tour', startDate: '2025-06-18T20:00:00-07:00',
    status: 'Normal', genre: 'Comedy', minPrice: { amount: 68, currency_code: 'USD', display: '$68' },
    venue: { name: 'MGM Grand Garden Arena', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com'), _genreId: 6,
    categories: [{ name: 'Comedy' }],
  },
  {
    id: 1016, name: 'Taylor Swift: The Eras Tour', startDate: '2025-06-21T18:30:00-07:00',
    status: 'Normal', genre: 'Concerts', minPrice: { amount: 390, currency_code: 'USD', display: '$390' },
    venue: { name: 'Allegiant Stadium', city: 'Las Vegas', state_province: 'NV' },
    url: buildAffiliateLink('https://www.stubhub.com'), _genreId: 1,
    categories: [{ name: 'Pop' }],
  },
];
