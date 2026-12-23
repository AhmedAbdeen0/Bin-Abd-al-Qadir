import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { ShoppingBag, Search, Menu, Sun, Moon, User, ShieldCheck } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const Header = () => {
  const {
    cartCount,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    setIsMenuOpen,
    setIsAuthOpen,
    setIsMyOrdersOpen,
    customer,
    isGuest,
    theme,
    toggleTheme,
    isAdmin,
    setIsAdminOpen,
  } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 14);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.round((y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 450);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  return (
    <header className={`app-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="header-inner">
          {/* Logo & Roastery Name */}
          <a href="#" className="logo-wrapper" aria-label="الصفحة الرئيسية لبن عبدالقادر">
            <img src={LOGO} alt="شعار بن عبدالقادر" className="logo-img" />
            <div className="logo-title-group">
              <h1>بن عبدالقادر</h1>
              <span>محمصات وبن عريق • سوهاج</span>
            </div>
          </a>

          {/* Action Buttons */}
          <div className="header-actions">
            {/* Search Toggle */}
            <button
              className="btn-icon"
              aria-label="بحث في المنتجات"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
            >
              <Search size={22} />
            </button>

            {/* Dark/Light Mode */}
            <button
              className="btn-icon"
              aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={20} color="#f5a647" /> : <Moon size={20} />}
            </button>

            {/* Cart Trigger */}
            <button
              className={`btn-icon ${cartBump ? 'cart-bump' : ''}`}
              aria-label={`سلة المشتريات بها ${cartCount} أصناف`}
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag size={22} />
              {cartCount > 0 && <span className="counter-badge">{cartCount}</span>}
            </button>

            {/* User Profile / Auth (Tablet & Desktop) */}
            {!isAdmin && (
              <button
                className="btn btn-outline btn-sm header-account-btn"
                onClick={() => (customer || isGuest ? setIsMyOrdersOpen(true) : setIsAuthOpen(true))}
                title={
                  customer
                    ? `طلباتي (${customer.name})`
                    : isGuest
                      ? 'طلباتي (ضيف)'
                      : 'تسجيل الدخول أو المتابعة كضيف'
                }
              >
                <User size={15} />
                <span>{customer ? customer.name : isGuest ? 'ضيف • طلباتي' : 'دخول / حسابي'}</span>
              </button>
            )}

            {/* Admin Badge Shortcut */}
            {isAdmin && (
              <button
                className="btn btn-sm btn-dark header-admin-btn"
                onClick={() => setIsAdminOpen(true)}
                title="لوحة الإدارة"
              >
                <ShieldCheck size={16} color="#db8b3a" />
                <span>الإدارة</span>
              </button>
            )}

            {/* PWA Install Shortcut (Desktop/Android/iOS when available) */}
            <PWAInstallButton variant="header" />

            {/* Menu Trigger */}
            <button
              className="btn-icon"
              aria-label="فتح القائمة الرئيسية"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Input */}
      {isSearchOpen && (
        <div className="search-container">
          <div className="container">
            <div className="search-input-wrapper">
              <input
                type="search"
                id="search-input"
                placeholder="ابحث عن نوع البن أو التوليفة أو النكهة المفضلة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <Search size={18} className="search-icon-inside" />
            </div>
          </div>
        </div>
      )}

      {/* Smooth Golden Scroll Progress Bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-bar" style={{ width: `${scrollProgress}%` }} />
      </div>
    </header>
  );
};
