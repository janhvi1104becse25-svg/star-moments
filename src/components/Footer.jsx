import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';

/**
 * Footer provides quick navigation links, project info, and optional
 * demo controls in Local Demo mode (restore sample moments or preview empty sky).
 */
export default function Footer({
  storageMode,
  totalMoments,
  onRestoreDemo,
  onClearDemo,
}) {
  const scrollToSection = (e, id) => {
    e.preventDefault();
    const target = document.querySelector(id);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="brand-logo">
            <span className="brand-name">WishSky</span>
            <span aria-hidden="true">🌠</span>
          </div>
          <p className="footer-tagline">
            A Sky Full of Happy Moments • Built for Shooting Star Moments (PS 09)
          </p>
        </div>

        <div className="footer-links">
          <a href="#home" onClick={(e) => scrollToSection(e, '#home')}>
            Home
          </a>
          <a href="#explore" onClick={(e) => scrollToSection(e, '#explore')}>
            Explore Sky
          </a>
          <a href="#share" onClick={(e) => scrollToSection(e, '#share')}>
            Share a Moment
          </a>
          <a href="#replay" onClick={(e) => scrollToSection(e, '#replay')}>
            Daily Replay
          </a>
          <a href="#about" onClick={(e) => scrollToSection(e, '#about')}>
            About
          </a>
        </div>

        {storageMode === 'local' && (
          <div className="footer-demo-controls">
            <button
              type="button"
              className="btn-demo-subtle"
              onClick={onRestoreDemo}
              title="Restore sample happy moments"
            >
              <RotateCcw size={13} />
              <span>Restore Sample Stars</span>
            </button>
            {totalMoments > 0 && (
              <button
                type="button"
                className="btn-demo-subtle"
                onClick={onClearDemo}
                title="Clear local moments to preview empty sky state"
              >
                <Trash2 size={13} />
                <span>Preview Empty Sky</span>
              </button>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
