import React, { useEffect, useState } from 'react';
import { Calendar, Sparkles, User, X } from 'lucide-react';
import { getCategoryMeta, REACTIONS } from '../data/sampleMoments';
import { formatMomentDate, getTotalReactions } from '../utils/dateHelpers';

/**
 * StarModal opens when a user clicks a glowing star in the sky,
 * clicks a moment in Replay/Explore, or presses "Spread Happiness".
 */
export default function StarModal({
  moment,
  userReactions,
  onReact,
  onClose,
}) {
  const [poppedKey, setPoppedKey] = useState(null);

  // Close modal with Escape key for accessibility
  useEffect(() => {
    if (!moment) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moment, onClose]);

  if (!moment) return null;

  const meta = getCategoryMeta(moment.category);
  const totalReactions = getTotalReactions(moment);

  const handleReactionClick = (reactionKey) => {
    setPoppedKey(reactionKey);
    onReact(moment, reactionKey);
    setTimeout(() => setPoppedKey(null), 350);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="star-modal-title"
    >
      <div
        className="star-modal glass-panel"
        style={{
          '--modal-accent': meta.color,
          '--modal-glow': meta.glow,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close moment popup"
        >
          <X size={20} />
        </button>

        {/* Glowing star crest */}
        <div className="modal-star-crest" aria-hidden="true">
          <div className="crest-glow" />
          <span className="crest-emoji">{meta.emoji}</span>
        </div>

        <div className="modal-meta-row">
          <span
            className="category-badge"
            style={{
              color: meta.color,
              borderColor: meta.glow,
            }}
          >
            {meta.emoji} {moment.category}
          </span>
          <span className="modal-date">
            <Calendar size={14} />
            <span>{formatMomentDate(moment.createdAt)}</span>
          </span>
        </div>

        <blockquote id="star-modal-title" className="modal-moment-text">
          “{moment.text}”
        </blockquote>

        <div className="modal-author-row">
          <span className="modal-author">
            <User size={15} />
            <span>{moment.authorName}</span>
          </span>
          <span className="modal-total-reactions">
            <Sparkles size={14} />
            <span>{totalReactions} reactions</span>
          </span>
        </div>

        {/* Emoji Reactions */}
        <div className="modal-reactions-section">
          <div className="reactions-heading">Send positivity back to this star</div>
          <div className="reactions-row">
            {REACTIONS.map((reaction) => {
              const count = moment.reactions?.[reaction.key] || 0;
              const isReacted = Boolean(userReactions[`${moment.id}:${reaction.key}`]);
              const isPopped = poppedKey === reaction.key;

              return (
                <button
                  key={reaction.key}
                  type="button"
                  className={`reaction-btn ${isReacted ? 'reacted' : ''} ${
                    isPopped ? 'pop' : ''
                  }`}
                  onClick={() => handleReactionClick(reaction.key)}
                  aria-pressed={isReacted}
                  aria-label={`${reaction.label} (${count})`}
                >
                  <span className="reaction-emoji">{reaction.emoji}</span>
                  <span className="reaction-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
