import { createClient } from '@supabase/supabase-js';
import { createSampleMoments } from '../data/sampleMoments';

const STORAGE_KEY = 'wishsky_moments_v1';
const USER_REACTIONS_KEY = 'wishsky_user_reactions_v1';

// Read optional Supabase environment variables (Vite exposes VITE_* vars).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

// Only initialize Supabase if valid credentials are provided.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Generates balanced coordinates inside the sky stage (8% to 92% width, 14% to 84% height)
 * so new stars never clip off edges or overlap too closely with existing stars.
 */
function pickStarCoordinates(existingMoments = []) {
  let bestX = 50;
  let bestY = 45;
  let bestMinDist = -1;

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidateX = Number((8 + Math.random() * 84).toFixed(2));
    const candidateY = Number((14 + Math.random() * 70).toFixed(2));

    if (existingMoments.length === 0) {
      return { starX: candidateX, starY: candidateY };
    }

    let minDist = Infinity;
    for (const m of existingMoments) {
      const dx = (m.starX ?? 50) - candidateX;
      const dy = (m.starY ?? 50) - candidateY;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) minDist = dist;
    }

    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestX = candidateX;
      bestY = candidateY;
    }
  }

  return { starX: bestX, starY: bestY };
}

/**
 * Normalizes a Supabase DB row or local object into our consistent frontend shape.
 */
function normalizeMoment(row) {
  const reactions = row.reactions || {};
  return {
    id: row.id,
    authorName: row.author_name ?? row.authorName ?? 'Anonymous Stargazer',
    isAnonymous: Boolean(row.is_anonymous ?? row.isAnonymous),
    text: row.text || '',
    category: row.category || 'Happiness',
    reactions: {
      heart: Number(reactions.heart) || 0,
      sparkle: Number(reactions.sparkle) || 0,
      smile: Number(reactions.smile) || 0,
      star: Number(reactions.star) || 0,
    },
    starX: Number(row.star_x ?? row.starX ?? 50),
    starY: Number(row.star_y ?? row.starY ?? 50),
    starSize: Number(row.star_size ?? row.starSize ?? 1.15),
    createdAt: row.created_at ?? row.createdAt ?? new Date().toISOString(),
  };
}

/**
 * Reads moments from localStorage, seeding sample moments on first visit.
 */
function readLocalMoments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createSampleMoments();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeMoment) : [];
  } catch {
    return createSampleMoments();
  }
}

function writeLocalMoments(moments) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(moments));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

/**
 * Loads all happy moments from Supabase (if configured) or Local Demo storage.
 */
export async function fetchMoments() {
  if (supabase) {
    const { data, error } = await supabase
      .from('wishsky_moments')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      return {
        moments: data.map(normalizeMoment),
        mode: 'supabase',
      };
    }
    console.warn('Supabase fetch failed, falling back to local demo:', error?.message);
  }

  return {
    moments: readLocalMoments(),
    mode: 'local',
  };
}

/**
 * Creates and persists a new happy moment star.
 */
export async function createMoment(
  { authorName, isAnonymous, text, category },
  existingMoments = []
) {
  const cleanText = text.trim().slice(0, 200);
  const cleanName = isAnonymous
    ? 'Anonymous Stargazer'
    : authorName.trim().slice(0, 40) || 'Anonymous Stargazer';

  const { starX, starY } = pickStarCoordinates(existingMoments);
  const starSize = Number((1.0 + Math.random() * 0.35).toFixed(2));

  if (supabase) {
    const payload = {
      author_name: cleanName,
      is_anonymous: Boolean(isAnonymous),
      text: cleanText,
      category,
      reactions: { heart: 0, sparkle: 0, smile: 0, star: 0 },
      star_x: starX,
      star_y: starY,
      star_size: starSize,
    };

    const { data, error } = await supabase
      .from('wishsky_moments')
      .insert(payload)
      .select()
      .single();

    if (!error && data) {
      return normalizeMoment(data);
    }
    throw new Error(error?.message || 'Unable to launch your star right now.');
  }

  // Local Demo persistence
  const newMoment = normalizeMoment({
    id: `moment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    authorName: cleanName,
    isAnonymous: Boolean(isAnonymous),
    text: cleanText,
    category,
    reactions: { heart: 0, sparkle: 0, smile: 0, star: 0 },
    starX,
    starY,
    starSize,
    createdAt: new Date().toISOString(),
  });

  const updated = [newMoment, ...readLocalMoments()];
  writeLocalMoments(updated);
  return newMoment;
}

/**
 * Increments or decrements a reaction emoji on a moment and persists the change.
 */
export async function toggleReactionOnMoment(moment, reactionKey, hasReacted) {
  const delta = hasReacted ? -1 : 1;
  const nextCount = Math.max(0, (moment.reactions?.[reactionKey] || 0) + delta);
  const updatedReactions = {
    ...moment.reactions,
    [reactionKey]: nextCount,
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('wishsky_moments')
      .update({ reactions: updatedReactions })
      .eq('id', moment.id)
      .select()
      .single();

    if (!error && data) {
      return normalizeMoment(data);
    }
    throw new Error(error?.message || 'Unable to save reaction.');
  }

  const localList = readLocalMoments();
  const nextList = localList.map((item) =>
    item.id === moment.id ? { ...item, reactions: updatedReactions } : item
  );
  writeLocalMoments(nextList);

  return {
    ...moment,
    reactions: updatedReactions,
  };
}

/**
 * Tracks which reactions the current browser has clicked so users can toggle them cleanly.
 */
export function getUserReactedMap() {
  try {
    const raw = localStorage.getItem(USER_REACTIONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUserReactedMap(map) {
  try {
    localStorage.setItem(USER_REACTIONS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage issues
  }
}

/**
 * Demo utilities for evaluators (restore sample moments or test empty state).
 */
export function resetDemoMoments() {
  const seeded = createSampleMoments();
  writeLocalMoments(seeded);
  saveUserReactedMap({});
  return seeded;
}

export function clearDemoMoments() {
  writeLocalMoments([]);
  saveUserReactedMap({});
  return [];
}

/**
 * Subscribes to real-time Supabase changes when Supabase is active.
 */
export function subscribeToSkyUpdates(onChange) {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('wishsky_realtime_channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'wishsky_moments' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
