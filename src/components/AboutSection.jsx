import React from 'react';
import { HeartHandshake, ShieldCheck, Sparkles, Stars } from 'lucide-react';

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Every Win Matters',
    description:
      'Whether it is a major milestone or a quiet warm cup of tea, small joys deserve to be remembered.',
  },
  {
    icon: HeartHandshake,
    title: 'Shared Positivity',
    description:
      'Click any star in the night sky to read someone’s bright memory and send uplifting emoji reactions back.',
  },
  {
    icon: ShieldCheck,
    title: 'Open or Anonymous',
    description:
      'Share your moment proudly with your name, or toggle Anonymous mode to shine quietly in the sky.',
  },
];

/**
 * AboutSection explains the purpose and heart behind WishSky.
 */
export default function AboutSection() {
  return (
    <section id="about" className="section about-section">
      <div className="container">
        <div className="about-card glass-panel">
          <div className="about-header">
            <div className="section-eyebrow">
              <Stars size={15} />
              <span>About WishSky</span>
            </div>
            <h2 className="section-title">
              A Constellation Built From Little Joys
            </h2>
            <p className="about-quote">
              “Sometimes even the smallest happy moments can make someone’s day
              brighter. WishSky brings people together through little moments of
              happiness, turning individual memories into a beautiful shared
              constellation.”
            </p>
          </div>

          <div className="about-pillars">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="pillar-card">
                  <div className="pillar-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
