import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { toCategoryId } from '../services/api';

export const CategoryNav = () => {
  const { categories, products } = useStore();
  const [activeTitle, setActiveTitle] = useState('');

  // Only categories that come from backend or products
  const allCategoryTitles = [
    ...categories.map((c) => c.title || c.name),
    ...new Set(
      products
        .map((p) => p.cat)
        .filter((cat) => cat && !categories.some((c) => (c.title || c.name) === cat))
    ),
  ];

  const resolvedActive = allCategoryTitles.includes(activeTitle)
    ? activeTitle
    : allCategoryTitles[0] || '';

  const scrollToCategory = (title) => {
    setActiveTitle(title);
    const id = toCategoryId(title);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="category-nav-bar" aria-label="أقسام منيو بن عبدالقادر">
      <div className="container" style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '0' }}>
        {allCategoryTitles.map((title) => (
          <button
            key={title}
            className={`cat-nav-btn ${resolvedActive === title ? 'active' : ''}`}
            onClick={() => scrollToCategory(title)}
          >
            {title}
          </button>
        ))}
      </div>
    </nav>
  );
};
