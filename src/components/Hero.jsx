import React from 'react';
import { LOGO } from '../assets/logo';
import { Flame, Award, MapPin, Coffee, PhoneCall, ArrowDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Hero = () => {
  const { covers } = useStore();
  const activeCover = covers.find((c) => c.active);

  const titleText = activeCover?.title || 'بن عبدالقادر ف الأصل حاضر';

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
      <div className="container">
        <div className="hero-logo-stage">
          <div className="hero-logo-box">
            <img src={activeCover?.img || LOGO} alt="بن عبدالقادر" />
          </div>
        </div>

        <div className="hero-eyebrow">
          <Coffee size={13} color="#e69e4c" />
          <span>تحميص يومي طازج على أصوله • سوهاج</span>
        </div>

        <h1 className="hero-title">{titleText}</h1>

        <p className="hero-tagline">
          {activeCover?.subtitle || 'توليفات بن خاصة، سينجل أوريجين عالمي، إسبريسو ونكهات طازجة مطحونة بعناية حسب طلبك'}
        </p>

        <div className="hero-features">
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
        </div>

        <div className="hero-cta-wrap">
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
        </div>
      </div>
    </section>
  );
};
