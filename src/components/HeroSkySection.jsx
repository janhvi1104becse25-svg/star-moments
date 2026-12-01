import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  MousePointerClick,
  PlusCircle,
  Sparkles,
  Star,
  Wand2,
} from 'lucide-react';
import { CATEGORIES, getCategoryMeta } from '../data/sampleMoments';
import { getTotalReactions } from '../utils/dateHelpers';

/**
 * HeroSkySection is the centerpiece of WishSky:
 * 1. Hero intro with headline, subtitle, primary CTAs, and live sky statistics.
 * 2. Large interactive night sky where every happy moment shines as a clickable star,
 *    with shooting star launch animations, constellation lines, and hover previews.
 */
export default function HeroSkySection({
  moments,
  totalMoments,
  totalReactions,
  storageMode,
  highlightedStarId,
  launchingStar,
  onSelectStar,
  onShareClick,
  onSpreadHappiness,
}) {
  const [skyCategory, setSkyCategory] = useState('All');
  const [hoveredId, setHoveredId] = useState(null);
  const [ambientMeteors, setAmbientMeteors] = useState([]);

  // Filter visible stars in the sky by selected category
  const visibleStars = useMemo(() => {
    if (skyCategory === 'All') return moments;
    return moments.filter((m) => m.category === skyCategory);
  }, [moments, skyCategory]);

  // Decorative background starfield inside the sky viewport
  const bgParticles = useMemo(() => {
    const items = [];
    for (let i = 0; i < 85; i += 1) {
      const x = ((i * 73 + 19) % 97) + 1.5;
      const y = ((i * 41 + 29) % 95) + 2;
      const size = (i % 3) + 1;
      const delay = ((i * 0.37) % 4).toFixed(2);
      const duration = (2.4 + (i % 5) * 0.7).toFixed(2);
      items.push({ id: i, x, y, size, delay, duration });
    }
    return items;
  }, []);

  // Build soft constellation edges between nearby stars for visual magic
  const constellationLines = useMemo(() => {
    const lines = [];
    const subset = visibleStars.slice(0, 18);
    for (let i = 0; i < subset.length; i += 1) {
      for (let j = i + 1; j < subset.length; j += 1) {
        const a = subset[i];
        const b = subset[j];
        const dist = Math.hypot(a.starX - b.starX, a.starY - b.starY);
        if (dist > 8 && dist < 24) {
          lines.push({
            id: `${a.id}-${b.id}`,
            x1: a.starX,
            y1: a.starY,
            x2: b.starX,
            y2: b.starY,
          });
        }
      }
    }
    return lines.slice(0, 14);
  }, [visibleStars]);

  // Periodically spawn subtle ambient shooting stars in the sky
  useEffect(() => {
    const spawnMeteor = () => {
      const id = `meteor-${Date.now()}-${Math.random()}`;
      const startX = 10 + Math.random() * 65;
      const startY = 5 + Math.random() * 35;
      setAmbientMeteors((prev) => [...prev.slice(-2), { id, startX, startY }]);

      setTimeout(() => {
        setAmbientMeteors((prev) => prev.filter((m) => m.id !== id));
      }, 1500);
    };

    const initialTimer = setTimeout(spawnMeteor, 1600);
    const interval = setInterval(spawnMeteor, 5200);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  return (
    <section id="home" className="hero-sky-section">
      {/* Hero Headline & Statistics */}
      <div className="container hero-content">
        <div className="hero-pill">
          <span className="pulse-dot" aria-hidden="true" />
          <span>
            {storageMode === 'supabase'
              ? 'Live Shared Sky • Synced via Supabase'
              : 'Interactive Demo Sky • Saved in Your Browser'}
          </span>
        </div>

        <h1 className="hero-title">
          Every Little Happy Moment{' '}
          <span className="text-gradient">Deserves to Shine.</span>
        </h1>

        <p className="hero-subtitle">
          Share your happiness. Light up someone’s sky.
        </p>

        <div className="hero-cta-row">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={onShareClick}
          >
            <PlusCircle size={20} />
            <span>Share Your Moment</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={onSpreadHappiness}
            disabled={moments.length === 0}
          >
            <Wand2 size={19} />
            <span>Spread Happiness</span>
          </button>
        </div>

        {/* Live Sky Statistics */}
        <div className="stats-grid">
          <div className="stat-card glass-panel">
            <div className="stat-icon stat-icon-gold">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="stat-value">{totalMoments}</div>
              <div className="stat-label">Total Moments Shared</div>
            </div>
          </div>

          <div className="stat-card glass-panel">
            <div className="stat-icon stat-icon-purple">
              <Star size={20} />
            </div>
            <div>
              <div className="stat-value">{visibleStars.length}</div>
              <div className="stat-label">Stars Shining Now</div>
            </div>
          </div>

          <div className="stat-card glass-panel">
            <div className="stat-icon stat-icon-rose">
              <Heart size={20} />
            </div>
            <div>
              <div className="stat-value">{totalReactions}</div>
              <div className="stat-label">Reactions Received</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Attraction: Interactive Shooting Star Sky */}
      <div className="container sky-stage-wrapper">
        <div className="sky-toolbar glass-panel">
          <div className="sky-toolbar-title">
            <span className="sky-badge-live">
              <Star size={14} /> Interactive Sky
            </span>
            <span className="sky-instruction">
              <MousePointerClick size={14} /> Click any glowing star to read its
              moment &amp; react
            </span>
          </div>

          <div className="sky-filter-pills" role="tablist" aria-label="Filter stars by category">
            <button
              type="button"
              role="tab"
              aria-selected={skyCategory === 'All'}
              className={`filter-pill ${skyCategory === 'All' ? 'active' : ''}`}
              onClick={() => setSkyCategory('All')}
            >
              All ({moments.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                role="tab"
                aria-selected={skyCategory === cat.name}
                className={`filter-pill ${skyCategory === cat.name ? 'active' : ''}`}
                onClick={() => setSkyCategory(cat.name)}
              >
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Night Sky Canvas Container */}
        <div
          className="interactive-sky glass-panel"
          role="region"
          aria-label="Interactive Shooting Star Night Sky"
        >
          {/* Ambient crescent moon & horizon glow */}
          <div className="sky-moon" aria-hidden="true" />
          <div className="sky-horizon-glow" aria-hidden="true" />

          {/* Distant twinkling non-clickable micro stars */}
          <div className="sky-bg-layer" aria-hidden="true">
            {bgParticles.map((p) => (
              <span
                key={p.id}
                className="sky-bg-dot"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                }}
              />
            ))}
          </div>

          {/* Subtle SVG Constellation Lines connecting nearby moment stars */}
          <svg
            className="constellation-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {constellationLines.map((line) => (
              <line
                key={line.id}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="rgba(180, 200, 255, 0.14)"
                strokeWidth="0.18"
                strokeDasharray="0.8 0.8"
              />
            ))}
          </svg>

          {/* Ambient shooting stars streaking across the sky */}
          {ambientMeteors.map((meteor) => (
            <div
              key={meteor.id}
              className="shooting-star-streak ambient"
              style={{
                left: `${meteor.startX}%`,
                top: `${meteor.startY}%`,
              }}
              aria-hidden="true"
            />
          ))}

          {/* Celebratory Shooting Star Animation when a user submits a new moment */}
          {launchingStar && (
            <div
              key={launchingStar.id}
              className="shooting-star-streak launch-special"
              style={{
                '--target-x': `${launchingStar.starX}%`,
                '--target-y': `${launchingStar.starY}%`,
              }}
              aria-hidden="true"
            >
              <span className="launch-trail-label">
                ✨ New Star Launching!
              </span>
            </div>
          )}

          {/* Empty State if sky has no moments or no stars in selected category */}
          {visibleStars.length === 0 ? (
            <div className="sky-empty-state">
              <div className="empty-orb">🌠</div>
              <h3>
                {moments.length === 0
                  ? 'The night sky is waiting for its first star'
                  : `No ${skyCategory} stars in the sky yet`}
              </h3>
              <p>
                {moments.length === 0
                  ? 'Share a small happy moment, gratitude, or achievement to light up the darkness.'
                  : 'Try viewing all categories or be the first to launch a star in this category!'}
              </p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onShareClick}
                >
                  <PlusCircle size={17} />
                  <span>Launch a Star</span>
                </button>
                {skyCategory !== 'All' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSkyCategory('All')}
                  >
                    Show All Stars
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Interactive Moment Stars */
            visibleStars.map((moment, idx) => {
              const meta = getCategoryMeta(moment.category);
              const isHighlighted = highlightedStarId === moment.id;
              const isHovered = hoveredId === moment.id;
              const totalCount = getTotalReactions(moment);
              const tooltipBelow = moment.starY < 32;
              const tooltipAlignRight = moment.starX > 72;
              const tooltipAlignLeft = moment.starX < 28;

              return (
                <div
                  key={moment.id}
                  className={`star-node-wrapper ${
                    isHighlighted ? 'is-highlighted' : ''
                  } ${isHovered ? 'is-hovered' : ''}`}
                  style={{
                    left: `${moment.starX}%`,
                    top: `${moment.starY}%`,
                    '--star-color': meta.color,
                    '--star-glow': meta.glow,
                    '--star-scale': moment.starSize || 1.15,
                    animationDelay: `${(idx % 7) * 0.4}s`,
                  }}
                >
                  <button
                    type="button"
                    className="star-button"
                    onClick={() => onSelectStar(moment)}
                    onMouseEnter={() => setHoveredId(moment.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(moment.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-label={`Happy moment by ${moment.authorName} in ${moment.category}: ${moment.text}`}
                  >
                    <span className="star-halo" aria-hidden="true" />
                    <span className="star-core" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="star-svg">
                        <path
                          d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </button>

                  {/* Smooth hover preview tooltip */}
                  <div
                    className={`star-tooltip glass-panel ${
                      tooltipBelow ? 'below' : 'above'
                    } ${tooltipAlignRight ? 'align-right' : ''} ${
                      tooltipAlignLeft ? 'align-left' : ''
                    }`}
                    role="tooltip"
                  >
                    <div className="tooltip-header">
                      <span
                        className="tooltip-category"
                        style={{ color: meta.color }}
                      >
                        {meta.emoji} {moment.category}
                      </span>
                      <span className="tooltip-reactions">❤️ {totalCount}</span>
                    </div>
                    <p className="tooltip-text">
                      “
                      {moment.text.length > 72
                        ? `${moment.text.slice(0, 72)}…`
                        : moment.text}
                      ”
                    </p>
                    <div className="tooltip-author">— {moment.authorName}</div>
                  </div>
                </div>
              );
            })
          )}

          {/* Legend at bottom corner of sky */}
          <div className="sky-legend">
            {CATEGORIES.map((cat) => (
              <span key={cat.name} className="legend-item">
                <span
                  className="legend-dot"
                  style={{
                    backgroundColor: cat.color,
                    boxShadow: `0 0 8px ${cat.glow}`,
                  }}
                />
                <span>{cat.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
