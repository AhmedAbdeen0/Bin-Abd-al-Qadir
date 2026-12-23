import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Home, ShoppingBag, Search, User, ShieldCheck } from 'lucide-react';

export const MobileBottomNav = () => {
  const {
    cartCount,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    customer,
    isGuest,
    setIsAuthOpen,
    setIsMyOrdersOpen,
    isAdmin,
    setIsAdminOpen,
  } = useStore();

  const [cartBump, setCartBump] = useState(false);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 450);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccountClick = () => {
    if (isAdmin) {
      setIsAdminOpen(true);
    } else if (customer || isGuest) {
      setIsMyOrdersOpen(true);
    } else {
      setIsAuthOpen(true);
    }
  };

  return (
    <nav className="bottom-nav" aria-label="شريط التنقل السريع">
      <motion.button whileTap={{ scale: 0.92 }} className="bottom-nav-item" onClick={handleHomeClick}>
        <Home size={22} />
        <span>الرئيسية</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.92 }}
        className={`bottom-nav-item ${cartBump ? 'cart-bump' : ''}`}
        onClick={() => setIsCartOpen(true)}
      >
        <div style={{ position: 'relative' }}>
          <ShoppingBag size={22} />
          <AnimatePresence mode="popLayout">
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                className="counter-badge"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 24 }}
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <span>السلة</span>
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.92 }}
        className={`bottom-nav-item ${isSearchOpen ? 'active' : ''}`}
        onClick={() => {
          setIsSearchOpen(!isSearchOpen);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <Search size={22} />
        <span>البحث</span>
      </motion.button>

      <motion.button whileTap={{ scale: 0.92 }} className="bottom-nav-item" onClick={handleAccountClick}>
        {isAdmin ? (
          <>
            <ShieldCheck size={22} color="#db8b3a" />
            <span>الإدارة</span>
          </>
        ) : (
          <>
            <User size={22} />
            <span>{customer || isGuest ? 'طلباتي' : 'حسابي'}</span>
          </>
        )}
      </motion.button>
    </nav>
  );
};
