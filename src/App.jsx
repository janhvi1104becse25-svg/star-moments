import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AmbientBackdrop from './components/AmbientBackdrop';
import Navbar from './components/Navbar';
import HeroSkySection from './components/HeroSkySection';
import ShareMomentSection from './components/ShareMomentSection';
import ExploreSection from './components/ExploreSection';
import DailyReplaySection from './components/DailyReplaySection';
import AboutSection from './components/AboutSection';
import StarModal from './components/StarModal';
import Footer from './components/Footer';
import {
  clearDemoMoments,
  createMoment,
  fetchMoments,
  getUserReactedMap,
  resetDemoMoments,
  saveUserReactedMap,
  subscribeToSkyUpdates,
  toggleReactionOnMoment,
} from './services/momentsService';
import { getTotalReactions } from './utils/dateHelpers';
import { playReactionSparkle, playStarLaunchChime } from './utils/sound';

/**
 * Root WishSky application component.
 * Manages shared moments state, active star popup, shooting star launch animation,
 * sound toggle (off by default), and localStorage/Supabase synchronization.
 */
export default function App() {
  const [moments, setMoments] = useState([]);
  const [storageMode, setStorageMode] = useState('local');
  const [loading, setLoading] = useState(true);
  const [selectedStar, setSelectedStar] = useState(null);
  const [highlightedStarId, setHighlightedStarId] = useState(null);
  const [launchingStar, setLaunchingStar] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(false); // Disabled by default
  const [userReactions, setUserReactions] = useState(() => getUserReactedMap());
  const [toastMessage, setToastMessage] = useState('');

  const shareInputRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3600);
  }, []);

  const highlightStar = useCallback((starId) => {
    setHighlightedStarId(starId);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedStarId(null);
    }, 4500);
  }, []);

  // Load initial moments and subscribe to realtime updates if Supabase is configured
  const loadSky = useCallback(async () => {
    try {
      const { moments: loaded, mode } = await fetchMoments();
      setMoments(loaded);
      setStorageMode(mode);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSky();
    const unsubscribe = subscribeToSkyUpdates(loadSky);
    return () => {
      unsubscribe();
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [loadSky]);

  // Keep selectedStar synced if reactions update
  useEffect(() => {
    if (!selectedStar) return;
    const latest = moments.find((m) => m.id === selectedStar.id);
    if (latest) {
      setSelectedStar(latest);
    }
  }, [moments, selectedStar]);

  // Aggregate sky statistics
  const totalReactions = useMemo(() => {
    return moments.reduce((acc, m) => acc + getTotalReactions(m), 0);
  }, [moments]);

  // Scroll smoothly to Share a Moment form and focus textarea
  const scrollToShareForm = () => {
    const el = document.querySelector('#share');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => shareInputRef.current?.focus(), 450);
    }
  };

  // Scroll smoothly to the Interactive Sky and spotlight a specific star
  const focusStarInSky = (moment) => {
    const skyEl = document.querySelector('.sky-stage-wrapper');
    if (skyEl) {
      skyEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    highlightStar(moment.id);
  };

  // Handle launching a new happy moment star
  const handleLaunchMoment = async (formData) => {
    const created = await createMoment(formData, moments);
    setMoments((prev) => [created, ...prev]);

    // Trigger celebratory shooting star animation & optional chime
    setLaunchingStar(created);
    playStarLaunchChime(soundEnabled);
    highlightStar(created.id);
    showToast('Your happy moment is now shining in the sky! 🌠');

    setTimeout(() => {
      setLaunchingStar((current) =>
        current?.id === created.id ? null : current
      );
    }, 2200);

    return created;
  };

  // Handle emoji reaction clicks (works in StarModal and Explore cards)
  const handleReact = async (moment, reactionKey) => {
    const mapKey = `${moment.id}:${reactionKey}`;
    const alreadyReacted = Boolean(userReactions[mapKey]);

    // Optimistic UI update
    const nextMap = { ...userReactions };
    if (alreadyReacted) {
      delete nextMap[mapKey];
    } else {
      nextMap[mapKey] = true;
      playReactionSparkle(soundEnabled);
    }
    setUserReactions(nextMap);
    saveUserReactedMap(nextMap);

    const delta = alreadyReacted ? -1 : 1;
    setMoments((prev) =>
      prev.map((item) =>
        item.id === moment.id
          ? {
              ...item,
              reactions: {
                ...item.reactions,
                [reactionKey]: Math.max(
                  0,
                  (item.reactions?.[reactionKey] || 0) + delta
                ),
              },
            }
          : item
      )
    );

    try {
      const saved = await toggleReactionOnMoment(
        moment,
        reactionKey,
        alreadyReacted
      );
      setMoments((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
    } catch {
      // Revert if persistence fails
      setUserReactions(userReactions);
      saveUserReactedMap(userReactions);
      loadSky();
      showToast('Could not save reaction right now.');
    }
  };

  // "Spread Happiness" picks a random happy moment from the sky
  const handleSpreadHappiness = () => {
    if (moments.length === 0) return;
    const pool =
      moments.length > 1 && selectedStar
        ? moments.filter((m) => m.id !== selectedStar.id)
        : moments;
    const randomMoment = pool[Math.floor(Math.random() * pool.length)];
    highlightStar(randomMoment.id);
    setSelectedStar(randomMoment);
    playReactionSparkle(soundEnabled);
  };

  // Demo helpers for Local mode
  const handleRestoreDemo = () => {
    const restored = resetDemoMoments();
    setMoments(restored);
    setUserReactions({});
    setSelectedStar(null);
    showToast('Sample stars restored to the sky ✨');
  };

  const handleClearDemo = () => {
    const cleared = clearDemoMoments();
    setMoments(cleared);
    setUserReactions({});
    setSelectedStar(null);
    showToast('Sky cleared — empty state active 🌙');
  };

  return (
    <div className="wishsky-app">
      <AmbientBackdrop />

      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onSpreadHappiness={handleSpreadHappiness}
        hasMoments={moments.length > 0}
      />

      <main>
        {loading ? (
          <div className="loading-sky-state">
            <div className="empty-orb">🌠</div>
            <p>Illuminating the night sky...</p>
          </div>
        ) : (
          <>
            <HeroSkySection
              moments={moments}
              totalMoments={moments.length}
              totalReactions={totalReactions}
              storageMode={storageMode}
              highlightedStarId={highlightedStarId}
              launchingStar={launchingStar}
              onSelectStar={setSelectedStar}
              onShareClick={scrollToShareForm}
              onSpreadHappiness={handleSpreadHappiness}
            />

            <ShareMomentSection
              inputRef={shareInputRef}
              onLaunchMoment={handleLaunchMoment}
              onViewInSky={focusStarInSky}
            />

            <ExploreSection
              moments={moments}
              userReactions={userReactions}
              onReact={handleReact}
              onLocateInSky={focusStarInSky}
              onShareClick={scrollToShareForm}
            />

            <DailyReplaySection
              moments={moments}
              onSelectStar={setSelectedStar}
              onShareClick={scrollToShareForm}
            />

            <AboutSection />
          </>
        )}
      </main>

      <Footer
        storageMode={storageMode}
        totalMoments={moments.length}
        onRestoreDemo={handleRestoreDemo}
        onClearDemo={handleClearDemo}
      />

      <StarModal
        moment={selectedStar}
        userReactions={userReactions}
        onReact={handleReact}
        onClose={() => setSelectedStar(null)}
      />

      {/* Floating toast notification */}
      {toastMessage && (
        <div className="toast-banner glass-panel" role="status" aria-live="polite">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
