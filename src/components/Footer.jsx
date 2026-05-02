import { NavLink } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="logo">
              <span className="logo-mark">Vegas<span style={{ color: 'var(--accent)' }}>Live</span></span>
            </div>
            <p>
              Your go-to source for live events in Las Vegas. Real-time listings for
              concerts, sports, comedy and theater at venues across the Strip.
            </p>
          </div>

          <div className="footer-links">
            <div className="footer-col">
              <h4>Browse</h4>
              <ul>
                <li><NavLink to="/concerts">Concerts</NavLink></li>
                <li><NavLink to="/sports">Sports</NavLink></li>
                <li><NavLink to="/theater">Theater</NavLink></li>
                <li><NavLink to="/comedy">Comedy</NavLink></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Venues</h4>
              <ul>
                <li><a href="https://www.stubhub.com/t-mobile-arena-tickets" target="_blank" rel="noopener noreferrer sponsored">T-Mobile Arena</a></li>
                <li><a href="https://www.stubhub.com/allegiant-stadium-tickets" target="_blank" rel="noopener noreferrer sponsored">Allegiant Stadium</a></li>
                <li><a href="https://www.stubhub.com/mgm-grand-garden-arena-tickets" target="_blank" rel="noopener noreferrer sponsored">MGM Grand Garden</a></li>
                <li><a href="https://www.stubhub.com/colosseum-at-caesars-palace-tickets" target="_blank" rel="noopener noreferrer sponsored">Caesars Colosseum</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Info</h4>
              <ul>
                <li><a href="/sitemap.xml">Sitemap</a></li>
                <li><a href="https://www.stubhub.com/terms" target="_blank" rel="noopener noreferrer">StubHub Terms</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© {year} VegasLive Events. All rights reserved.</p>
          <p className="footer-disclaimer">
            VegasLive Events participates in the StubHub affiliate program via Partnerize.
            We may earn a commission on ticket purchases made through links on this site.
          </p>
        </div>
      </div>
    </footer>
  );
}
