import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../services/api';
import { Coffee, Store } from 'lucide-react';

export const InStoreDrinks = () => {
  const { inStoreDrinks } = useStore();
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible) return undefined;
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
      { threshold: 0.05, rootMargin: '60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible, inStoreDrinks?.length]);

  const shown = isVisible || typeof IntersectionObserver === 'undefined';

  if (!inStoreDrinks || inStoreDrinks.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="المشروبات-في-المحل"
      className={`reveal-section ${shown ? 'is-visible' : ''}`}
      style={{ margin: '48px 0 30px' }}
    >
      <div className="category-header">
        <motion.h2
          className="category-title"
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <Store size={22} color="#c97a2b" />
          <span>المشروبات (في المحل)</span>
        </motion.h2>
        <motion.p
          className="category-subtitle"
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          استمتع بفنجان قهوة طازج محضر بأيدي باريستا محترفين داخل فروعنا
        </motion.p>
      </div>

      <div className="in-store-card">
        {inStoreDrinks.map((drink, idx) => (
          <motion.div
            key={drink.id || idx}
            className="drink-row"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.35,
              delay: Math.min(idx, 8) * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            whileHover={{ x: -4 }}
          >
            <span className="drink-name">
              <Coffee size={16} color="#c97a2b" style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
              {drink.name}
            </span>
            <span className="drink-price">
              <span dir="ltr">{formatMoney(drink.price)}</span> ج.م
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
