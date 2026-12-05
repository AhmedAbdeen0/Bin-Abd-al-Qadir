import React, { useEffect, useState } from 'react';
import { LOGO } from '../assets/logo';
import { Flame, Sparkles, MapPin, Coffee, PhoneCall } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const FLOATING_BEANS = [
  { top: '14%', right: '8%', size: 28, delay: '0s', duration: '9s', rotate: 20 },
  { top: '68%', right: '12%', size: 22, delay: '1.4s', duration: '11s', rotate: -35 },
  { top: '22%', left: '10%', size: 32, delay: '0.7s', duration: '10s', rotate: -18 },
  { top: '72%', left: '14%', size: 24, delay: '2.1s', duration: '12s', rotate: 40 },
  { top: '42%', right: '22%', size: 18, delay: '1.1s', duration: '8.5s', rotate: 12 },
  { top: '38%', left: '24%', size: 20, delay: '2.8s', duration: '9.5s', rotate: -28 },
];

const ROTATING_PHRASES = [
  'تحميص يومي طازج على أصوله في سوهاج',
  'توليفات خاصة سر الصنعة منذ سنوات',
  'سينجل أوريجين مختار من أفضل مزارع العالم',
  'طحن مخصص فورياً: تركي • إسبريسو • فلتر',
];

export const Hero = () => {
  const { covers } = useStore();
  const activeCover = covers.find((c) => c.active);
  const [spot, setSpot] = useState({ x: 50, y: 30 });
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y });
  };

  const titleText = activeCover?.title || 'بن عبدالقادر ف الأصل حاضر';
  const titleWords = titleText.split(/\s+/).filter(Boolean);

  return (
    <section
      className="hero-section"
      onMouseMove={handleMouseMove}
      style={{ '--hx': `${spot.x}%`, '--hy': `${spot.y}%` }}
    >
      {/* Interactive cursor golden spotlight */}
      <div className="hero-spotlight" aria-hidden="true" />

      {/* Ambient Floating Coffee Beans */}
      <div className="hero-beans-layer" aria-hidden="true">
        {FLOATING_BEANS.map((b, i) => (
          <svg
            key={i}
            className="floating-bean"
            viewBox="0 0 32 32"
            style={{
              top: b.top,
              right: b.right,
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              '--bean-rot': `${b.rotate}deg`,
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          >
            <ellipse cx="16" cy="16" rx="10" ry="14" fill="currentColor" />
            <path
              d="M15 4c2.8 5-1.8 11 1.5 24"
              fill="none"
              stroke="#1b0e0a"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>

      <div className="container">
        {/* Roastery Seal Logo with Orbital Rings & Animated Steam */}
        <div className="hero-logo-stage">
          <svg className="hero-steam-svg" viewBox="0 0 90 40" aria-hidden="true">
            <path className="steam-path steam-1" d="M24 38 C18 28, 30 18, 22 6" />
            <path className="steam-path steam-2" d="M45 38 C38 25, 52 16, 44 2" />
            <path className="steam-path steam-3" d="M66 38 C60 28, 72 18, 64 7" />
          </svg>
          <div className="hero-logo-box">
            <span className="hero-ring-outer" aria-hidden="true" />
            <span className="hero-ring-inner" aria-hidden="true" />
            <img src={activeCover?.img || LOGO} alt="بن عبدالقادر" />
          </div>
        </div>

        {/* Animated Word-by-Word Title */}
        <h1 className="hero-title" aria-label={titleText}>
          {titleWords.map((word, idx) => (
            <span className="hero-word-mask" key={`${word}-${idx}`}>
              <span
                className="hero-word"
                style={{ animationDelay: `${0.08 + idx * 0.09}s` }}
              >
                {word}
              </span>
              {idx < titleWords.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>

        {/* Live Rotating Phrase Pill */}
        <div className="hero-rotating-wrap" aria-live="polite">
          <span key={phraseIdx} className="hero-rotating-text">
            ✨ {ROTATING_PHRASES[phraseIdx]}
          </span>
        </div>

        <p className="hero-tagline">
          {activeCover?.subtitle || 'توليفات بن خاصة، سينجل أوريجين عالمي، إسبريسو ونكهات طازجة مطحونة بعناية في سوهاج'}
        </p>

        {/* Highlights Chips */}
        <div className="hero-features">
          <span className="hero-feature-chip" style={{ '--chip-i': 0 }}>
            <Flame size={15} color="#e69e4c" />
            تحميص يومي طازج
          </span>
          <span className="hero-feature-chip" style={{ '--chip-i': 1 }}>
            <Sparkles size={15} color="#e69e4c" />
            توليفات بن خاصة وسينجل أوريجين
          </span>
          <span className="hero-feature-chip" style={{ '--chip-i': 2 }}>
            <MapPin size={15} color="#e69e4c" />
            فروعنا في سوهاج وتوصيل لجميع المراكز
          </span>
          <span className="hero-feature-chip" style={{ '--chip-i': 3 }}>
            <Coffee size={15} color="#e69e4c" />
            طحن مخصص (تركي / إسبريسو / فلتر)
          </span>
        </div>

        {/* Quick Contact Numbers Badge */}
        <div className="hero-cta-wrap" style={{ marginTop: '22px' }}>
          <a
            href="tel:01043494556"
            className="btn btn-primary btn-sm hero-cta-btn"
            style={{ textDecoration: 'none' }}
          >
            <PhoneCall size={15} />
            اطلب هاتفياً: 01043494556
          </a>
        </div>
      </div>
    </section>
  );
};
