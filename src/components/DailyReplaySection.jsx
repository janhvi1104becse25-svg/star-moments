import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { getCategoryMeta } from '../data/sampleMoments';
import {
  formatDayLabel,
  formatTimeOnly,
  getLocalDayKey,
  getTotalReactions,
} from '../utils/dateHelpers';

/**
 * DailyReplaySection ("Today's Sky Replay") groups happy moments by day,
 * lets users switch between Today and previous days, and replays that day's
 * stars sequentially across a dedicated replay sky stage.
 */
export default function DailyReplaySection({ moments, onSelectStar, onShareClick }) {
  const todayKey = getLocalDayKey(new Date());
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayStep, setReplayStep] = useState(0);

  // Collect all distinct days that have moments (always ensuring Today is included)
  const availableDays = useMemo(() => {
    const keys = new Set([todayKey]);
    moments.forEach((m) => {
      const k = getLocalDayKey(m.createdAt);
      if (k) keys.add(k);
    });
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [moments, todayKey]);

  // Moments for the selected day sorted chronologically (morning -> night)
  const dayMoments = useMemo(() => {
    return moments
      .filter((m) => getLocalDayKey(m.createdAt) === selectedDay)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [moments, selectedDay]);

  // Reset replay index when day changes
  useEffect(() => {
    setIsPlaying(false);
    setReplayStep(dayMoments.length);
  }, [selectedDay, dayMoments.length]);

  // Sequential replay timer: illuminates one star every 1.6 seconds
  useEffect(() => {
    if (!isPlaying || dayMoments.length === 0) return undefined;

    const timer = setInterval(() => {
      setReplayStep((prev) => {
        if (prev >= dayMoments.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);

    return () => clearInterval(timer);
  }, [isPlaying, dayMoments.length]);

  const handleTogglePlay = () => {
    if (dayMoments.length === 0) return;

    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    // If replay already finished or hasn't started, begin from star #1
    if (replayStep >= dayMoments.length || replayStep === 0) {
      setReplayStep(1);
    }
    setIsPlaying(true);
  };

  const handleRestart = () => {
    if (dayMoments.length === 0) return;
    setReplayStep(1);
    setIsPlaying(true);
  };

  const visibleReplayMoments = dayMoments.slice(0, replayStep);
  const spotlightMoment =
    visibleReplayMoments.length > 0
      ? visibleReplayMoments[visibleReplayMoments.length - 1]
      : null;

  return (
    <section id="replay" className="section replay-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="section-eyebrow">
              <CalendarDays size={15} />
              <span>Daily Sky Replay</span>
            </div>
            <h2 className="section-title">Today’s Sky Replay</h2>
            <p className="section-description">
              Relive every glowing moment shared on a single day in
              chronological order, or revisit memories from previous nights.
            </p>
          </div>

          <div className="replay-date-controls">
            <label htmlFor="replay-date-picker" className="sr-only">
              Pick a date to replay
            </label>
            <input
              id="replay-date-picker"
              type="date"
              className="date-picker-input"
              max={todayKey}
              value={selectedDay}
              onChange={(e) => {
                if (e.target.value) setSelectedDay(e.target.value);
              }}
            />
          </div>
        </div>

        {/* Quick Day Selector Pills */}
        <div className="day-tabs" role="tablist" aria-label="Select replay day">
          {availableDays.slice(0, 6).map((dayKey) => {
            const count = moments.filter(
              (m) => getLocalDayKey(m.createdAt) === dayKey
            ).length;
            return (
              <button
                key={dayKey}
                type="button"
                role="tab"
                aria-selected={selectedDay === dayKey}
                className={`day-tab ${selectedDay === dayKey ? 'active' : ''}`}
                onClick={() => setSelectedDay(dayKey)}
              >
                <span>{formatDayLabel(dayKey)}</span>
                <span className="day-tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Replay Interactive Stage + Day Timeline */}
        {dayMoments.length === 0 ? (
          <div className="empty-card glass-panel">
            <div className="empty-orb">🌙</div>
            <h3>No stars were shared on {formatDayLabel(selectedDay)}</h3>
            <p>
              This night sky was quiet. Pick another day above or launch a new
              star into today’s sky!
            </p>
            <div className="empty-actions">
              {selectedDay !== todayKey && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedDay(todayKey)}
                >
                  Jump to Today
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={onShareClick}
              >
                <Sparkles size={16} />
                <span>Share a Moment</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="replay-layout">
            {/* Mini Animated Replay Sky */}
            <div className="replay-stage-card glass-panel">
              <div className="replay-stage-bar">
                <div className="replay-stage-info">
                  <Star size={16} className="gold-icon" />
                  <span>
                    {formatDayLabel(selectedDay)} • {visibleReplayMoments.length} /{' '}
                    {dayMoments.length} stars lit
                  </span>
                </div>

                <div className="replay-buttons">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleTogglePlay}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                    <span>
                      {isPlaying
                        ? 'Pause Replay'
                        : replayStep < dayMoments.length
                        ? 'Resume Replay'
                        : 'Play Sky Replay'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRestart}
                    title="Restart replay from first star of the day"
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>
              </div>

              <div className="replay-sky-canvas">
                {visibleReplayMoments.map((moment, idx) => {
                  const meta = getCategoryMeta(moment.category);
                  const isNewest =
                    isPlaying && idx === visibleReplayMoments.length - 1;
                  return (
                    <button
                      key={moment.id}
                      type="button"
                      className={`replay-star-dot ${isNewest ? 'just-appeared' : ''}`}
                      style={{
                        left: `${moment.starX}%`,
                        top: `${moment.starY}%`,
                        '--star-color': meta.color,
                        '--star-glow': meta.glow,
                      }}
                      onClick={() => onSelectStar(moment)}
                      title={`${moment.authorName}: ${moment.text}`}
                      aria-label={`Replay star by ${moment.authorName}`}
                    />
                  );
                })}

                {/* Live Replay Spotlight Caption */}
                {spotlightMoment && (
                  <div className="replay-spotlight glass-panel">
                    <div className="replay-spotlight-top">
                      <span className="replay-time-badge">
                        <Clock size={12} />
                        <span>{formatTimeOnly(spotlightMoment.createdAt)}</span>
                      </span>
                      <span className="replay-spotlight-author">
                        {spotlightMoment.authorName}
                      </span>
                    </div>
                    <p className="replay-spotlight-text">
                      “{spotlightMoment.text}”
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Chronological Day Timeline List */}
            <div className="replay-timeline glass-panel">
              <h3 className="replay-timeline-heading">
                Moments on {formatDayLabel(selectedDay)}
              </h3>
              <div className="replay-timeline-list">
                {dayMoments.map((moment, idx) => {
                  const meta = getCategoryMeta(moment.category);
                  const isLit = idx < replayStep;
                  return (
                    <button
                      key={moment.id}
                      type="button"
                      className={`replay-item ${isLit ? 'lit' : 'dimmed'}`}
                      onClick={() => onSelectStar(moment)}
                    >
                      <div className="replay-item-header">
                        <span
                          className="replay-cat"
                          style={{ color: meta.color }}
                        >
                          {meta.emoji} {moment.category}
                        </span>
                        <span className="replay-item-time">
                          {formatTimeOnly(moment.createdAt)}
                        </span>
                      </div>
                      <p className="replay-item-text">{moment.text}</p>
                      <div className="replay-item-footer">
                        <span>— {moment.authorName}</span>
                        <span>❤️ {getTotalReactions(moment)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
