import { useState, useCallback, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import EventCard from '../components/EventCard';
import LoadingGrid from '../components/LoadingGrid';
import EmailCapture from '../components/EmailCapture';
import { useEvents } from '../hooks/useEvents';

const GENRES = [
  { label: 'All Events', value: null },
  { label: '🎵 Concerts', value: 'concerts' },
  { label: '🏆 Sports', value: 'sports' },
  { label: '🎭 Theater', value: 'theater' },
  { label: '😂 Comedy', value: 'comedy' },
];

const GENRE_ID_MAP = {
  concerts: 1,
  sports: 3,
  theater: 4,
  comedy: 6,
};

export default function HomePage({ defaultGenre = null }) {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGenre, setActiveGenre] = useState(defaultGenre);

  useEffect(() => {
    setActiveGenre(defaultGenre);
  }, [defaultGenre]);

  const genreId = activeGenre ? GENRE_ID_MAP[activeGenre] : null;

  const { events, total, loading, error } = useEvents({
    q: searchQuery,
    genre_id: genreId,
  });

  const handleSearch = useCallback((e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  }, [searchInput]);

  const handleSearchKey = useCallback((e) => {
    if (e.key === 'Enter') {
      setSearchQuery(searchInput.trim());
    }
  }, [searchInput]);

  return (
    <>
      <Header />

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container">
            <p className="hero-eyebrow">Las Vegas, Nevada</p>
            <h1>
              Live Events.<br />
              <em>Real Tickets.</em><br />
              Right Now.
            </h1>
            <p className="hero-sub">
              Concerts, sports, comedy and theater across the Strip.
              Secure tickets through StubHub, the world's largest marketplace.
            </p>
            <div className="hero-stats">
              <div>
                <p className="hero-stat-num">50+</p>
                <p className="hero-stat-label">Venues</p>
              </div>
              <div>
                <p className="hero-stat-num">1,000+</p>
                <p className="hero-stat-label">Events/month</p>
              </div>
              <div>
                <p className="hero-stat-num">100%</p>
                <p className="hero-stat-label">Guaranteed</p>
              </div>
            </div>
          </div>
        </section>

        {/* FILTERS */}
        <section className="filters-bar">
          <div className="container">
            <div className="filters-inner">
              <div className="search-box">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  className="search-input"
                  type="text"
                  placeholder="Search artist, team, show..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={handleSearchKey}
                  aria-label="Search events"
                />
              </div>

              <div className="genre-filters" role="group" aria-label="Filter by genre">
                {GENRES.map(g => (
                  <button
                    key={g.label}
                    className={`genre-btn ${activeGenre === g.value ? 'active' : ''}`}
                    onClick={() => setActiveGenre(g.value)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              {!loading && (
                <span className="results-count">
                  {total > 0 ? `${total} events` : `${events.length} events`}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* EVENTS */}
        <section className="events-section">
          <div className="container">
            {loading ? (
              <LoadingGrid />
            ) : error ? (
              <div className="state-container">
                <div className="empty-icon">⚠️</div>
                <p className="empty-title">Something went wrong</p>
                <p className="empty-sub">{error}</p>
              </div>
            ) : events.length === 0 ? (
              <div className="state-container">
                <div className="empty-icon">🎟️</div>
                <p className="empty-title">No events found</p>
                <p className="empty-sub">
                  Try a different search or browse all categories.
                </p>
                <EmailCapture searchTerm={searchQuery} />
              </div>
            ) : (
              <div className="events-grid" role="list">
                {events.map(event => (
                  <div key={event.id} role="listitem">
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FAQ for AEO */}
        <section className="faq-section">
          <div className="container">
            <h2>About Las Vegas Live Events</h2>
            <div className="faq-grid">
              <div className="faq-item">
                <p className="faq-q">Where can I buy Las Vegas event tickets?</p>
                <p className="faq-a">
                  VegasLive Events lists real-time ticket availability sourced from StubHub,
                  the world's largest ticket marketplace. Click any event card to be taken
                  directly to a secure purchase page.
                </p>
              </div>
              <div className="faq-item">
                <p className="faq-q">What types of events are listed?</p>
                <p className="faq-a">
                  We cover all live events in Las Vegas: concerts at the Colosseum and
                  T-Mobile Arena, Golden Knights and Raiders games, WNBA Aces games,
                  comedy shows, theater productions including Cirque du Soleil, and
                  special events across 50+ Strip venues.
                </p>
              </div>
              <div className="faq-item">
                <p className="faq-q">Are the tickets guaranteed?</p>
                <p className="faq-a">
                  All tickets are purchased through StubHub, which offers a FanProtect
                  Guarantee. Your tickets are guaranteed to be valid and delivered before
                  the event, or you get your money back.
                </p>
              </div>
              <div className="faq-item">
                <p className="faq-q">How often are listings updated?</p>
                <p className="faq-a">
                  Event listings are pulled in real-time from the StubHub catalog API,
                  so prices and availability reflect the current market. Prices can
                  change frequently based on demand.
                </p>
              </div>
              <div className="faq-item">
                <p className="faq-q">What is the best venue in Las Vegas?</p>
                <p className="faq-a">
                  It depends on the type of event. For arena concerts and hockey, T-Mobile
                  Arena is the top choice. For NFL football, Allegiant Stadium. For
                  intimate residency shows, the Colosseum at Caesars Palace. For Cirque
                  du Soleil, the Bellagio.
                </p>
              </div>
              <div className="faq-item">
                <p className="faq-q">Can I find last-minute tickets?</p>
                <p className="faq-a">
                  Yes. StubHub lists tickets up until showtime in most cases, so you can
                  find same-day and last-minute tickets on this site. Prices often drop
                  the closer you get to the event date.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
