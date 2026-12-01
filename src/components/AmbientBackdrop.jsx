import React, { useMemo } from 'react';

/**
 * AmbientBackdrop renders the deep space background layer:
 * dark navy / midnight purple / obsidian gradients, soft nebula clouds,
 * and subtle twinkling background stars behind the entire site.
 */
export default function AmbientBackdrop() {
  // Generate deterministic decorative micro-stars so they never flicker on re-renders.
  const microStars = useMemo(() => {
    const stars = [];
    for (let i = 0; i < 65; i += 1) {
      const seed = (i * 9301 + 49297) % 233280;
      const rand1 = seed / 233280;
      const rand2 = ((i * 4231 + 17891) % 233280) / 233280;
      const rand3 = ((i * 7919 + 31337) % 233280) / 233280;
      stars.push({
        id: i,
        left: `${(rand1 * 100).toFixed(2)}%`,
        top: `${(rand2 * 100).toFixed(2)}%`,
        size: rand3 > 0.8 ? 2.5 : rand3 > 0.45 ? 1.8 : 1.2,
        delay: `${(rand1 * 5).toFixed(2)}s`,
        duration: `${(3 + rand2 * 4).toFixed(2)}s`,
      });
    }
    return stars;
  }, []);

  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="nebula nebula-purple" />
      <div className="nebula nebula-indigo" />
      <div className="nebula nebula-gold" />
      {microStars.map((star) => (
        <span
          key={star.id}
          className="micro-star"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
    </div>
  );
}
