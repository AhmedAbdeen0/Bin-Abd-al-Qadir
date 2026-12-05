import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Coffee, Store } from 'lucide-react';

export const InStoreDrinks = () => {
  const { inStoreDrinks } = useStore();
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shown = isVisible || typeof IntersectionObserver === 'undefined';

  return (
    <section
      ref={sectionRef}
      id="المشروبات-في-المحل"
      className={`reveal-section ${shown ? 'is-visible' : ''}`}
      style={{ margin: '48px 0 30px' }}
    >
      <div className="category-header">
        <h2 className="category-title">
          <Store size={22} color="#c97a2b" />
          المشروبات (في المحل)
        </h2>
        <p className="category-subtitle">
          استمتع بفنجان قهوة طازج محضر بأيدي باريستا محترفين داخل فروعنا
        </p>
      </div>

      <div className="in-store-card">
        {inStoreDrinks.map((drink, idx) => (
          <div
            key={idx}
            className="drink-row"
            style={{ animationDelay: `${idx * 65}ms` }}
          >
            <span className="drink-name">
              <Coffee size={16} color="#c97a2b" style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
              {drink.name}
            </span>
            <span className="drink-price">{drink.price} ج.م</span>
          </div>
        ))}
      </div>
    </section>
  );
};
