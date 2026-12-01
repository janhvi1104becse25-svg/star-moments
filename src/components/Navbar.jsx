import React, { useState } from 'react';
import { Menu, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Explore Sky', href: '#explore' },
  { label: 'Share a Moment', href: '#share' },
  { label: 'Daily Replay', href: '#replay' },
  { label: 'About', href: '#about' },
];

/**
 * Sticky glassmorphism navigation bar with logo, section links,
 * "Spread Happiness" random moment button, sound toggle, and mobile drawer.
 */
export default function Navbar({
  soundEnabled,
  onToggleSound,
  onSpreadHappiness,
  hasMoments,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="navbar-wrapper">
      <nav className="navbar glass-panel" aria-label="Primary Navigation">
        <a
          href="#home"
          className="brand-logo"
          onClick={(e) => handleNavClick(e, '#home')}
        >
          <span className="brand-name">WishSky</span>
          <span className="brand-emoji" aria-hidden="true">
            🌠
          </span>
        </a>

        {/* Desktop navigation links */}
        <ul className="nav-links">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="nav-link"
                onClick={(e) => handleNavClick(e, item.href)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right utility actions */}
        <div className="nav-actions">
          <button
            type="button"
            className="btn-icon-toggle"
            onClick={onToggleSound}
            aria-label={
              soundEnabled ? 'Mute star chime sound' : 'Enable star chime sound'
            }
            title={
              soundEnabled ? 'Sound effects: On' : 'Sound effects: Off (Click to enable)'
            }
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            type="button"
            className="btn-spread-nav"
            onClick={onSpreadHappiness}
            disabled={!hasMoments}
            title="Show a random happy moment from the sky"
          >
            <Sparkles size={16} />
            <span>Spread Happiness</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="mobile-drawer glass-panel">
          <ul className="mobile-nav-list">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="mobile-nav-link"
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-drawer-actions">
            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() => {
                setMobileOpen(false);
                onSpreadHappiness();
              }}
              disabled={!hasMoments}
            >
              <Sparkles size={16} />
              <span>Spread Happiness</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
