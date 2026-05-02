// POST /api/subscribe
// Adds an email to a Resend Audience for later broadcast campaigns.
//
// Required env vars (set in Vercel dashboard):
//   RESEND_API_KEY     Your Resend API key (starts with re_)
//   RESEND_AUDIENCE_ID The audience UUID from Resend dashboard
//
// Resend Audiences API: https://resend.com/docs/api-reference/contacts/create-contact

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Parse body (Vercel auto-parses JSON when content-type is application/json)
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { email, search_term } = body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email required' });
  }

  // Loose RFC 5322 check, good enough to block obvious junk
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const audienceId = process.env.RESEND_AUDIENCE_ID;

  if (!apiKey || !audienceId) {
    console.error('Resend env vars missing');
    return res.status(500).json({ error: 'Server not configured' });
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
          // Use first_name field to stash the search term so you know
          // what they were looking for when broadcasting later
          first_name: search_term ? `Searched: ${search_term}` : '',
        }),
      }
    );

    if (!resp.ok) {
      const errText = await resp.text();
      // 409 = already subscribed, treat as success from user's POV
      if (resp.status === 409) {
        return res.status(200).json({ ok: true, already_subscribed: true });
      }
      console.error('Resend error:', resp.status, errText);
      return res.status(500).json({ error: 'Subscribe failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Subscribe handler error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
