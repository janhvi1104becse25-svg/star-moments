import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Rocket,
  Sparkles,
  UserCheck,
  UserX,
  AlertCircle,
} from 'lucide-react';
import { CATEGORIES } from '../data/sampleMoments';

const MAX_CHARS = 200;

const INSPIRATION_PROMPTS = [
  'Made someone smile today...',
  'Finished something I was nervous about!',
  'A quiet cup of tea and a good song.',
  'Grateful for a friend who checked in on me.',
];

/**
 * ShareMomentSection lets users compose a happy moment (up to 200 chars),
 * choose a category, post with their name or anonymously, and launch it into the sky.
 */
export default function ShareMomentSection({
  inputRef,
  onLaunchMoment,
  onViewInSky,
}) {
  const [authorName, setAuthorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [text, setText] = useState('');
  const [category, setCategory] = useState('Happiness');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [launchedStar, setLaunchedStar] = useState(null);

  const remaining = MAX_CHARS - text.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedText = text.trim();
    const trimmedName = authorName.trim();

    if (!isAnonymous && !trimmedName) {
      setError('Please enter your name or toggle "Post Anonymously".');
      return;
    }

    if (!trimmedText) {
      setError('Please write a short happy moment before launching your star.');
      return;
    }

    if (trimmedText.length > MAX_CHARS) {
      setError(`Your moment must be ${MAX_CHARS} characters or fewer.`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await onLaunchMoment({
        authorName: trimmedName,
        isAnonymous,
        text: trimmedText,
        category,
      });

      setLaunchedStar(created);
      setText('');
      setError('');
    } catch (err) {
      setError(err?.message || 'Something went wrong while launching your star.');
    } finally {
      setSubmitting(false);
    }
  };

  const applyPrompt = (promptText) => {
    setText(promptText);
    setError('');
    inputRef?.current?.focus();
  };

  return (
    <section id="share" className="section share-section">
      <div className="container share-grid">
        {/* Left column: Encouraging copy & prompt ideas */}
        <div className="share-intro">
          <div className="section-eyebrow">
            <Sparkles size={15} />
            <span>Share a Moment</span>
          </div>
          <h2 className="section-title">
            Send Your Happy Moment Into the Night Sky
          </h2>
          <p className="section-description">
            Big milestone or tiny everyday smile — every positive memory adds
            light to the WishSky constellation. Write up to 200 characters and
            watch your shooting star take flight.
          </p>

          <div className="prompt-ideas glass-panel">
            <div className="prompt-ideas-title">Need inspiration? Try one:</div>
            <div className="prompt-chips">
              {INSPIRATION_PROMPTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="prompt-chip"
                  onClick={() => applyPrompt(item)}
                >
                  “{item}”
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Share Form Card */}
        <div className="share-card glass-panel">
          <form onSubmit={handleSubmit} noValidate>
            {/* Name & Anonymous Toggle */}
            <div className="form-group">
              <div className="label-row">
                <label htmlFor="author-name-input" className="form-label">
                  Your Name
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isAnonymous}
                  className={`anon-toggle ${isAnonymous ? 'active' : ''}`}
                  onClick={() => {
                    setIsAnonymous((prev) => !prev);
                    setError('');
                  }}
                >
                  {isAnonymous ? (
                    <>
                      <UserX size={14} />
                      <span>Posting Anonymously</span>
                    </>
                  ) : (
                    <>
                      <UserCheck size={14} />
                      <span>Post Anonymously</span>
                    </>
                  )}
                </button>
              </div>

              <input
                id="author-name-input"
                type="text"
                className="form-input"
                placeholder={
                  isAnonymous
                    ? 'Anonymous Stargazer'
                    : 'e.g., Aarav, Maya, or Nickname'
                }
                value={isAnonymous ? '' : authorName}
                disabled={isAnonymous}
                maxLength={40}
                onChange={(e) => {
                  setAuthorName(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            {/* Moment Textarea */}
            <div className="form-group">
              <div className="label-row">
                <label htmlFor="moment-text-input" className="form-label">
                  Your Happy Moment
                </label>
                <span
                  className={`char-counter ${
                    remaining <= 20 ? 'warn' : ''
                  } ${remaining < 0 ? 'danger' : ''}`}
                >
                  {text.length} / {MAX_CHARS}
                </span>
              </div>

              <textarea
                ref={inputRef}
                id="moment-text-input"
                className="form-textarea"
                rows={4}
                maxLength={MAX_CHARS}
                placeholder="Write a small happy moment, gratitude, win, or warm memory..."
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            {/* Category Selector */}
            <div className="form-group">
              <span className="form-label">Choose a Star Category</span>
              <div className="category-grid" role="radiogroup" aria-label="Moment Category">
                {CATEGORIES.map((cat) => {
                  const selected = category === cat.name;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`category-option ${selected ? 'selected' : ''}`}
                      style={{
                        '--cat-color': cat.color,
                        '--cat-glow': cat.glow,
                      }}
                      onClick={() => setCategory(cat.name)}
                    >
                      <span>{cat.emoji}</span>
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Validation Error Message */}
            {error && (
              <div className="form-alert error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Launch Success Message */}
            {launchedStar && !error && (
              <div className="form-alert success" role="status">
                <CheckCircle2 size={18} />
                <div className="success-alert-body">
                  <span>Your happy moment is now shining in the sky!</span>
                  <button
                    type="button"
                    className="btn-link-inline"
                    onClick={() => onViewInSky(launchedStar)}
                  >
                    <Eye size={14} />
                    <span>See your star in the sky</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={submitting}
            >
              <Rocket size={19} />
              <span>{submitting ? 'Launching Star...' : 'Launch My Star'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
