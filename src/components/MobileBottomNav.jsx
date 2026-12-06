import React from 'react';
import { useStore } from '../context/StoreContext';
import { Home, ShoppingBag, Search, User, ShieldCheck } from 'lucide-react';

export const MobileBottomNav = () => {
  const {
    cartCount,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    customer,
    setIsAuthOpen,
    setIsMyOrdersOpen,
    isAdmin,
    setIsAdminOpen,
  } = useStore();

  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccountClick = () => {
    if (isAdmin) {
      setIsAdminOpen(true);
    } else if (customer) {
      setIsMyOrdersOpen(true);
    } else {
      setIsAuthOpen(true);
    }
  };

  return (
    <nav className="bottom-nav" aria-label="شريط التنقل السريع">
      <button className="bottom-nav-item" onClick={handleHomeClick}>
        <Home size={22} />
        <span>الرئيسية</span>
      </button>

      <button className="bottom-nav-item" onClick={() => setIsCartOpen(true)}>
        <div style={{ position: 'relative' }}>
          <ShoppingBag size={22} />
          {cartCount > 0 && <span className="counter-badge">{cartCount}</span>}
        </div>
        <span>السلة</span>
      </button>

      <button
        className={`bottom-nav-item ${isSearchOpen ? 'active' : ''}`}
        onClick={() => {
          setIsSearchOpen(!isSearchOpen);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <Search size={22} />
        <span>البحث</span>
      </button>

      <button className="bottom-nav-item" onClick={handleAccountClick}>
        {isAdmin ? (
          <>
            <ShieldCheck size={22} color="#db8b3a" />
            <span>الإدارة</span>
          </>
        ) : (
          <>
            <User size={22} />
            <span>{customer ? 'طلباتي' : 'حسابي'}</span>
          </>
        )}
      </button>
    </nav>
  );
};
