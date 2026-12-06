import React, { useEffect, useRef, useState } from 'react';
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
        <h2 className="category-title">
          <Coffee size={22} color="#db8b3a" />
          {title}
        </h2>
        {desc && <p className="category-subtitle">{desc}</p>}
      </div>

      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </section>
  );
};
