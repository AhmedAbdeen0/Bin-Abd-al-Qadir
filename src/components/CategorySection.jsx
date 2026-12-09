import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ProductCard } from './ProductCard';
import { Coffee } from 'lucide-react';
import { toCategoryId } from '../services/api';

export const CategorySection = ({ title, desc, products }) => {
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
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!products || products.length === 0) return null;

  const sectionId = toCategoryId(title);
  const shown = isVisible || typeof IntersectionObserver === 'undefined';

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      className={`category-section reveal-section ${shown ? 'is-visible' : ''}`}
      style={{ marginBottom: '36px' }}
    >
      <div className="category-header">
        <motion.h2
          className="category-title"
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <Coffee size={22} color="#db8b3a" />
          <span>{title}</span>
        </motion.h2>
        {desc && (
          <motion.p
            className="category-subtitle"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            {desc}
          </motion.p>
        )}
      </div>

      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </section>
  );
};
