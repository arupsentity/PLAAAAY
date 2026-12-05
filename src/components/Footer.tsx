import { Link } from '../router';
import { CATEGORIES, categoryPath } from '../games/categories';
import { GUIDES, guidePath } from '../content/guides';
import { SITE } from '../config/site';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo variant="dark" height={34} uid="ftr" />
          <p className="footer-tag">{SITE.tagline}</p>
          <p className="footer-small">Free browser games. No downloads, no accounts, your best scores stay on your device.</p>
        </div>
        <nav aria-label="Categories">
          <p className="footer-h">Categories</p>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={categoryPath(c.slug)}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Guides">
          <p className="footer-h">Guides</p>
          <ul>
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link to={guidePath(g.slug)}>{g.h1.replace(/^./, (c) => c.toUpperCase())}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Site">
          <p className="footer-h">{SITE.name}</p>
          <ul>
            <li>
              <Link to="/games/">All games</Link>
            </li>
            <li>
              <Link to="/about/">About</Link>
            </li>
            <li>
              <Link to="/privacy/">Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms/">Terms and Conditions</Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date(SITE.launchDate).getFullYear()} {SITE.name}. All games are original browser games.</span>
        <span className="footer-credit" style={{ display: "none" }}>
          by Team <a href="https://ensual.in/" target="_blank" rel="noopener noreferrer">Ensual</a><sup>®</sup>
        </span>
      </div>
    </footer>
  );
}
