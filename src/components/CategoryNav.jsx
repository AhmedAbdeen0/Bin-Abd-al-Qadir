import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { toCategoryId } from '../services/api';

const IN_STORE_TITLE = 'المشروبات في المحل';
const IN_STORE_ID = 'المشروبات-في-المحل';

export const CategoryNav = () => {
  const { categories, products } = useStore();
  const [activeTitle, setActiveTitle] = useState('');

  // Only categories that have products (or come from backend) + In-Store Drinks
  const catalogTitles = [
    ...categories
      .map((c) => c.title || c.name)
      .filter((t) => products.some((p) => (p.cat || 'أخرى') === t)),
    ...new Set(
      products
        .map((p) => p.cat)
        .filter((cat) => cat && !categories.some((c) => (c.title || c.name) === cat))
    ),
  ];

  const allNavItems = [
    ...catalogTitles.map((title) => ({ title, id: toCategoryId(title) })),
    { title: IN_STORE_TITLE, id: IN_STORE_ID },
  ];

  useEffect(() => {
    if (allNavItems.length === 0) return undefined;
    const onScroll = () => {
      const offset = 150;
      let current = allNavItems[0].title;
      for (const item of allNavItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = item.title;
        }
      }
      setActiveTitle(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [allNavItems.map((i) => i.id).join('|')]);

  const resolvedActive = allNavItems.some((i) => i.title === activeTitle)
    ? activeTitle
    : allNavItems[0]?.title || '';

  const scrollToCategory = (item) => {
    setActiveTitle(item.title);
    const element = document.getElementById(item.id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav id="category-nav-anchor" className="category-nav-bar" aria-label="أقسام منيو بن عبدالقادر">
      <div className="container" style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '0' }}>
        {allNavItems.map((item) => {
          const isActive = resolvedActive === item.title;
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.95 }}
              className={`cat-nav-btn cat-nav-pill-btn ${isActive ? 'active' : ''}`}
              onClick={() => scrollToCategory(item)}
            >
              {isActive && (
                <motion.span
                  layoutId="activeCategoryPill"
                  className="cat-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>{item.title}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
