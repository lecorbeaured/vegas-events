import { NavLink } from 'react-router-dom';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner">
          <NavLink to="/" className="logo">
            <span className="logo-mark">
              Vegas<span>Live</span>
            </span>
            <span className="logo-sub">Events</span>
          </NavLink>

          <nav className="header-nav">
            <NavLink to="/concerts" className={({ isActive }) => isActive ? 'active' : ''}>
              Concerts
            </NavLink>
            <NavLink to="/sports" className={({ isActive }) => isActive ? 'active' : ''}>
              Sports
            </NavLink>
            <NavLink to="/theater" className={({ isActive }) => isActive ? 'active' : ''}>
              Theater
            </NavLink>
            <NavLink to="/comedy" className={({ isActive }) => isActive ? 'active' : ''}>
              Comedy
            </NavLink>
          </nav>

          <a
            href="https://www.stubhub.com/las-vegas-tickets"
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="header-cta"
          >
            All Vegas Tickets
          </a>
        </div>
      </div>
    </header>
  );
}
