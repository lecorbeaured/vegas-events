# VegasLive Events

Las Vegas affiliate ticket site with three monetization streams:

1. **StubHub ticket sales** via Partnerize affiliate links
2. **Stay22 hotel cross-sell** on every event card (Booking, Expedia, Airbnb consolidated)
3. **Resend email capture** on the empty-search state, building an audience for repeat broadcasts

Built and maintained by [EBSS Web Studio](https://ebssweb.com).

## Tech Stack
- React 18 + Vite 5 (frontend)
- React Router 6 (client routing)
- Vercel (hosting + serverless functions, via `vercel.json`)
- StubHub Catalog API (event data, geofenced to Las Vegas)
- Partnerize (ticket affiliate tracking)
- Stay22 (hotel affiliate widget)
- Resend (email audience)

## Live Site
https://vegas-events.vercel.app

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```
Local-only vars (prefixed `VITE_`):
- `VITE_STUBHUB_TOKEN` : StubHub OAuth2 bearer token
- `VITE_PARTNERIZE_CAMPAIGN` : Partnerize campaign ref
- `VITE_STAY22_AID` : Stay22 affiliate ID

Server-side vars (set in Vercel dashboard, NOT in `.env.local`):
- `RESEND_API_KEY` : Resend API key (`re_xxx`)
- `RESEND_AUDIENCE_ID` : Resend audience UUID

### 3. Run locally
```bash
npm run dev
```

Note: the `/api/subscribe` endpoint only runs in Vercel's environment. To test locally, install `vercel` CLI and use:
```bash
vercel dev
```

### 4. Deploy to Vercel
```bash
npx vercel --prod
```
Or push to GitHub and connect the repo at vercel.com. The included `vercel.json` handles SPA rewrites, security headers, and asset caching.

In the Vercel dashboard, add all five env vars under Settings, Environment Variables.

## No Token? Mock Mode
Without `VITE_STUBHUB_TOKEN`, the app runs on 16 mock Las Vegas events so the UI is previewable immediately.

## Monetization Flow

**Per ticket sale (Partnerize):**
```
https://prf.hn/click/camref:[CAMPAIGN]/pubref:vegasevents_live/destination:[stubhub_url]
```

**Per hotel booking (Stay22):**
The "Need a hotel that night?" link on each card opens a Stay22 search prefilled with venue address and event date. Stay22 routes to whichever hotel network converts best for that user (Booking, Expedia, Airbnb, etc.) and pays out a flat commission to your `aid`.

**Per email captured (Resend):**
The empty-search state captures a "notify me when X tickets drop" email. Stored in your Resend audience for future broadcast campaigns. Contact's `first_name` field stores their original search term for segmentation.

## File Structure
```
api/
  subscribe.js      Vercel serverless function: POST email to Resend audience
src/
  components/       Header, Footer, EventCard (with hotel CTA), LoadingGrid, EmailCapture
  hooks/            useEvents (StubHub data fetching)
  pages/            HomePage
  styles/           global.css
  utils/            api.js (StubHub + Partnerize), stay22.js, format.js
public/
  favicon.svg
  og-image.svg
  robots.txt
  sitemap.xml
vercel.json         (SPA rewrites, security headers, cache)
```

## SEO Included
- Meta title, description, keywords, canonical
- Open Graph and Twitter Card tags
- Schema.org WebSite and FAQPage markup
- robots.txt and sitemap.xml (covers /, /concerts, /sports, /theater, /comedy)
- FAQ section for AEO and featured snippets
- Mobile responsive
