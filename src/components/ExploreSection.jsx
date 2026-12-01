import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Compass,
  Flame,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { CATEGORIES, getCategoryMeta, REACTIONS } from '../data/sampleMoments';
import { formatMomentDate, getTotalReactions } from '../utils/dateHelpers';

/**
 * ExploreSection allows users to browse all shared happy moments as cards,
 * filter by category, search by keyword, sort by Newest or Most Loved, and react.
 */
export default function ExploreSection({
  moments,
  userReactions,
  onReact,
  onLocateInSky,
  onShareClick,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'loved'

  const filteredMoments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = moments.filter((m) => {
      const matchesCategory =
        selectedCategory === 'All' || m.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!query) return true;
      return (
        m.text.toLowerCase().includes(query) ||
        m.authorName.toLowerCase().includes(query) ||
        m.category.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'loved') {
        const diff = getTotalReactions(b) - getTotalReactions(a);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [moments, searchQuery, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  return (
    <section id="explore" className="section explore-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="section-eyebrow">
              <Compass size={15} />
              <span>Explore Moments</span>
            </div>
            <h2 className="section-title">Browse the Shared Sky</h2>
            <p className="section-description">
              Discover uplifting stories from others, filter by mood, and send
              stars of appreciation.
            </p>
          </div>
        </div>

        {/* Search, Sort & Category Controls */}
        <div className="explore-controls glass-panel">
          <div className="explore-top-controls">
            <div className="search-input-wrap">
              <Search size={18} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search moments, names, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search happy moments"
              />
            </div>

            <div className="sort-toggle" role="group" aria-label="Sort moments">
              <button
                type="button"
                className={`sort-btn ${sortBy === 'newest' ? 'active' : ''}`}
                onClick={() => setSortBy('newest')}
              >
                <Clock size={15} />
                <span>Newest</span>
              </button>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'loved' ? 'active' : ''}`}
                onClick={() => setSortBy('loved')}
              >
                <Flame size={15} />
                <span>Most Loved</span>
              </button>
            </div>
          </div>

          <div className="explore-filter-row">
            <button
              type="button"
              className={`filter-pill ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All ({moments.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`filter-pill ${
                  selectedCategory === cat.name ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Empty State or Moment Cards Grid */}
        {filteredMoments.length === 0 ? (
          <div className="empty-card glass-panel">
            <div className="empty-orb">✨</div>
            <h3>
              {moments.length === 0
                ? 'No happy moments have been shared yet'
                : 'No matching moments found'}
            </h3>
            <p>
              {moments.length === 0
                ? 'Be the very first person to brighten WishSky with a happy moment!'
                : 'Try adjusting your search query or switching category filters.'}
            </p>
            <div className="empty-actions">
              {moments.length === 0 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onShareClick}
                >
                  <Sparkles size={16} />
                  <span>Share Your Moment</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearFilters}
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="moments-grid">
            {filteredMoments.map((moment) => {
              const meta = getCategoryMeta(moment.category);
              return (
                <article
                  key={moment.id}
                  className="moment-card glass-panel"
                  style={{
                    '--card-accent': meta.color,
                    '--card-glow': meta.glow,
                  }}
                >
                  <div className="moment-card-header">
                    <span
                      className="category-badge"
                      style={{
                        color: meta.color,
                        borderColor: meta.glow,
                      }}
                    >
                      {meta.emoji} {moment.category}
                    </span>

                    <button
                      type="button"
                      className="locate-star-btn"
                      onClick={() => onLocateInSky(moment)}
                      title="View this star in the Interactive Sky"
                    >
                      <span>View Star</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>

                  <p className="moment-card-text">“{moment.text}”</p>

                  <div className="moment-card-meta">
                    <span className="moment-author">
                      <User size={14} />
                      <span>{moment.authorName}</span>
                    </span>
                    <span className="moment-date">
                      {formatMomentDate(moment.createdAt)}
                    </span>
                  </div>

                  <div className="moment-card-reactions">
                    {REACTIONS.map((reaction) => {
                      const count = moment.reactions?.[reaction.key] || 0;
                      const isReacted = Boolean(
                        userReactions[`${moment.id}:${reaction.key}`]
                      );

                      return (
                        <button
                          key={reaction.key}
                          type="button"
                          className={`reaction-chip ${isReacted ? 'reacted' : ''}`}
                          onClick={() => onReact(moment, reaction.key)}
                          aria-pressed={isReacted}
                          aria-label={`React with ${reaction.label} (${count})`}
                        >
                          <span>{reaction.emoji}</span>
                          <span>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
