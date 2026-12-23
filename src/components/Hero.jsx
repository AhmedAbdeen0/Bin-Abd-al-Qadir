import React, { useEffect, useState } from 'react';
import { Flame, Award, MapPin, Coffee, PhoneCall, ArrowDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

const EYEBROW_PHRASES = [
  'تحميص يومي طازج على أصوله • سوهاج',
  'طحن مخصص حسب طلبك: تركي • إسبريسو • فلتر',
  'توصيل سريع داخل مدينة سوهاج وجميع المراكز',
];

export const Hero = () => {
  const { covers } = useStore();
  const activeCover = covers.find((c) => c.active);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % EYEBROW_PHRASES.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const titleText = activeCover?.title || 'بن عبدالقادر ف الأصل حاضر';
  const titleWords = titleText.trim().split(/\s+/);
  const subtitleText =
    activeCover?.subtitle ||
    'توليفات بن خاصة، سينجل أوريجين عالمي، إسبريسو ونكهات طازجة مطحونة بعناية حسب طلبك';

  const scrollToMenu = () => {
    const nav = document.getElementById('category-nav-anchor');
    if (nav) {
      nav.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: 360, behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-embers" aria-hidden="true">
        <span className="hero-ember" />
        <span className="hero-ember" />
        <span className="hero-ember" />
        <span className="hero-ember" />
      </div>
      <div className="container">
        <div className="hero-logo-stage">
          <div className="hero-steam-wrap" aria-hidden="true">
            <span className="hero-steam" />
            <span className="hero-steam" />
            <span className="hero-steam" />
          </div>
          <motion.div
            className="hero-logo-box"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* اللوجو الجديد ثابت: ضع الملف في public/images/logo.png */}
            <img src="/images/logo.png" alt="بن عبدالقادر" />
          </motion.div>
        </div>

        <div className="hero-eyebrow" style={{ minHeight: '30px', overflow: 'hidden' }}>
          <Coffee size={13} color="#e69e4c" style={{ flexShrink: 0 }} />
          <AnimatePresence mode="wait">
            <motion.span
              key={phraseIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{ display: 'inline-block' }}
            >
              {EYEBROW_PHRASES[phraseIndex]}
            </motion.span>
          </AnimatePresence>
        </div>

        <h1 className="hero-title hero-title-animated">
          {titleWords.map((word, idx) => (
            <motion.span
              key={`${titleText}-${idx}`}
              className="hero-title-word"
              initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 0.5,
                delay: 0.08 + idx * 0.09,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="hero-tagline"
          key={subtitleText}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          {subtitleText}
        </motion.p>

        <motion.div
          className="hero-features"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="hero-feature-chip">
            <Flame size={14} color="#e69e4c" />
            تحميص يومي طازج
          </span>
          <span className="hero-feature-chip">
            <Award size={14} color="#e69e4c" />
            توليفات خاصة وسينجل أوريجين
          </span>
          <span className="hero-feature-chip">
            <MapPin size={14} color="#e69e4c" />
            توصيل سوهاج وجميع المراكز
          </span>
          <span className="hero-feature-chip">
            <Coffee size={14} color="#e69e4c" />
            طحن تركي / إسبريسو / فلتر
          </span>
        </motion.div>

        <motion.div
          className="hero-cta-wrap"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            type="button"
            onClick={scrollToMenu}
            className="btn btn-primary hero-cta-primary"
          >
            <span>تصفح المنيو واطلب الآن</span>
            <ArrowDown size={16} />
          </button>
          <a
            href="tel:01043494556"
            className="btn hero-cta-secondary"
            style={{ textDecoration: 'none' }}
          >
            <PhoneCall size={15} />
            <span>اطلب هاتفياً: 01043494556</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};
