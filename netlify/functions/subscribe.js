// POST /.netlify/functions/subscribe
// Adds an email to a Resend Audience.
//
// Set in Netlify dashboard, Site settings, Environment variables:
//   RESEND_API_KEY
//   RESEND_AUDIENCE_ID

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const { email, search_term } = body;

  if (!email || typeof email !== 'string') {
    return { statusCode: 400, body: JSON.stringify({ error: 'Email required' }) };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid email' }) };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const audienceId = process.env.RESEND_AUDIENCE_ID;

  if (!apiKey || !audienceId) {
    console.error('Resend env vars missing');
    return { statusCode: 500, body: JSON.stringify({ error: 'Server not configured' }) };
  }

  try {
    const resp = await fetch(
      `https://api.resend.com/audiences/${audienceId}/contacts`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          unsubscribed: false,
          first_name: search_term ? `Searched: ${search_term}` : '',
        }),
      }
    );

    if (!resp.ok) {
      if (resp.status === 409) {
        return { statusCode: 200, body: JSON.stringify({ ok: true, already_subscribed: true }) };
      }
      const errText = await resp.text();
      console.error('Resend error:', resp.status, errText);
      return { statusCode: 500, body: JSON.stringify({ error: 'Subscribe failed' }) };
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    console.error('Subscribe handler error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};
