import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryNav } from './components/CategoryNav';
import { CategorySection } from './components/CategorySection';
import { InStoreDrinks } from './components/InStoreDrinks';
import { CartDrawer } from './components/CartDrawer';
import { MenuDrawer } from './components/MenuDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { MyOrdersModal } from './components/MyOrdersModal';
import { InquiryModal } from './components/InquiryModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { ProductCard } from './components/ProductCard';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { Coffee, SearchX, X, RefreshCw, ArrowUpDown, Heart } from 'lucide-react';

const AdminPortal = lazy(() =>
  import('./components/admin/AdminPortal').then((mod) => ({ default: mod.AdminPortal }))
);

const getBasePrice = (p) => Number(p?.variants?.[0]?.price ?? p?.price) || 0;

export const App = () => {
  const {
    categories,
    products,
    beans,
    favorites,
    isFavorite,
    isAdmin,
    isAdminOpen,
    isCartOpen,
    setIsCartOpen,
    isMenuOpen,
    setIsMenuOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    isAuthOpen,
    setIsAuthOpen,
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    isInquiryOpen,
    setIsInquiryOpen,
    quickViewProduct,
    setQuickViewProduct,
    isLoading,
    refreshCatalog,
    searchQuery,
    setSearchQuery,
  } = useStore();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key !== 'Escape') return;
      if (quickViewProduct) return setQuickViewProduct(null);
      if (isCheckoutOpen) return setIsCheckoutOpen(false);
      if (isMyOrdersOpen) return setIsMyOrdersOpen(false);
      if (isAuthOpen) return setIsAuthOpen(false);
      if (isInquiryOpen) return setIsInquiryOpen(false);
      if (isCartOpen) return setIsCartOpen(false);
      if (isMenuOpen) return setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [
    quickViewProduct,
    isCheckoutOpen,
    isMyOrdersOpen,
    isAuthOpen,
    isInquiryOpen,
    isCartOpen,
    isMenuOpen,
    setQuickViewProduct,
    setIsCheckoutOpen,
    setIsMyOrdersOpen,
    setIsAuthOpen,
    setIsInquiryOpen,
    setIsCartOpen,
    setIsMenuOpen,
  ]);
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc'
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedBean, setSelectedBean] = useState('all');

  const availableBeanNames = useMemo(() => {
    const names = new Set([
      ...beans.map((b) => b.name),
      ...products.flatMap((p) => (Array.isArray(p.beans) ? p.beans : [])),
    ].filter(Boolean));
    return [...names];
  }, [beans, products]);

  // Search filtered products
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchName = p.name.toLowerCase().includes(query);
      const matchCat = p.cat?.toLowerCase().includes(query);
      const matchBeans = p.beans?.some((b) => b.toLowerCase().includes(query));
      return matchName || matchCat || matchBeans;
    });
  }, [products, searchQuery]);

  const visibleProducts = useMemo(() => {
    let list = [...products];
    if (onlyAvailable) {
      list = list.filter((p) => p.available !== false);
    }
    if (onlyFavorites) {
      list = list.filter((p) => isFavorite(p.id));
    }
    if (selectedBean !== 'all') {
      list = list.filter((p) => Array.isArray(p.beans) && p.beans.includes(selectedBean));
    }
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => getBasePrice(a) - getBasePrice(b));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => getBasePrice(b) - getBasePrice(a));
    }
    return list;
  }, [products, sortBy, onlyAvailable, onlyFavorites, selectedBean, isFavorite]);

  // Group products by category
  const productsByCategory = useMemo(() => {
    const map = {};
    visibleProducts.forEach((p) => {
      const cat = p.cat || 'أخرى';
      if (!map[cat]) map[cat] = [];
      map[cat].push(p);
    });
    return map;
  }, [visibleProducts]);

  // Find any dynamically added categories
  const dynamicCategories = useMemo(() => {
    const standardTitles = new Set(categories.map((c) => c.title));
    const allPresent = Object.keys(productsByCategory);
    return allPresent.filter((cat) => !standardTitles.has(cat));
  }, [categories, productsByCategory]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="app-root">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main id="main-content">
        {/* If search query is active, show search results view */}
        {searchQuery.trim() ? (
          <div className="container" style={{ padding: '30px 16px', minHeight: '60vh' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '24px',
                borderBottom: '1px solid var(--border-subtle)',
                paddingBottom: '14px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 800 }}>
                نتائج البحث عن: "{searchQuery}" ({searchResults.length})
              </h2>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
                مسح البحث
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--ink-muted)' }}>
                <SearchX size={54} color="#db8b3a" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-primary)' }}>
                  لم نجد أي صنف مطابق
                </h3>
                <p style={{ fontSize: '14px' }}>
                  جرب البحث بكلمة أخرى مثل "برازيلي"، "إسبريسو"، "بندق"، أو تصفح المنيو الكامل.
                </p>
              </div>
            ) : (
              <div className="product-grid">
                {searchResults.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Normal Catalog Flow */
          <>
            <Hero />

            {/* Continuous Roastery Marquee Ticker */}
            <div className="roastery-marquee" aria-hidden="true">
              <div className="roastery-marquee-track">
                {[0, 1].map((dup) => (
                  <div className="roastery-marquee-group" key={dup}>
                    <span>بن عبدالقادر — أصل القهوة في سوهاج</span>
                    <span className="marquee-dot">•</span>
                    <span>تحميص يومي طازج وطحن حسب الطلب</span>
                    <span className="marquee-dot">•</span>
                    <span>برازيلي • كولومبي • يمني • حبشي • إندونيسي</span>
                    <span className="marquee-dot">•</span>
                    <span>توصيل سريع داخل سوهاج وجميع المراكز</span>
                    <span className="marquee-dot">•</span>
                  </div>
                ))}
              </div>
            </div>

            <CategoryNav />

            <div className="container" style={{ paddingTop: '10px' }}>
              {isLoading && products.length === 0 ? (
                <div className="product-grid" style={{ marginTop: '28px' }} aria-label="جاري تحميل المنتجات">
                  {[0, 1, 2, 3].map((n) => (
                    <div key={n} className="skeleton-card">
                      <div className="skeleton-box" style={{ aspectRatio: '1' }} />
                      <div className="skeleton-box" style={{ height: '16px', width: '70%', margin: '0 auto' }} />
                      <div className="skeleton-box" style={{ height: '20px', width: '45%', margin: '0 auto' }} />
                      <div className="skeleton-box" style={{ height: '38px' }} />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {products.length === 0 ? (
                    <div
                      className="kpi-card"
                      style={{
                        textAlign: 'center',
                        padding: '40px 20px',
                        margin: '26px auto',
                        maxWidth: '520px',
                      }}
                    >
                      <Coffee size={40} color="#c97a2b" style={{ margin: '0 auto 12px' }} />
                      <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>
                        تعذر عرض المنتجات حالياً
                      </h3>
                      <p style={{ fontSize: '14px', color: 'var(--ink-muted)', marginBottom: '16px' }}>
                        تأكد من اتصالك بالإنترنت واضغط لإعادة تحميل قائمة البن والتوليفات.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={refreshCatalog}
                      >
                        <RefreshCw size={15} />
                        إعادة تحميل المنتجات
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="catalog-toolbar">
                        <div className="catalog-toolbar-count">
                          عرض <strong>{visibleProducts.length}</strong> صنف
                        </div>
                        <div className="catalog-toolbar-controls">
                          <button
                            type="button"
                            className={`cat-nav-btn btn-sm ${onlyFavorites ? 'active' : ''}`}
                            onClick={() => setOnlyFavorites((prev) => !prev)}
                          >
                            <Heart size={13} fill={onlyFavorites ? 'currentColor' : 'none'} />
                            <span>المفضلة{favorites.length > 0 ? ` (${favorites.length})` : ''}</span>
                          </button>

                          <button
                            type="button"
                            className={`cat-nav-btn btn-sm ${onlyAvailable ? 'active' : ''}`}
                            onClick={() => setOnlyAvailable((prev) => !prev)}
                          >
                            المتوفر فقط
                          </button>

                          {availableBeanNames.length > 0 && (
                            <div className="catalog-sort-wrap">
                              <Coffee size={14} color="var(--gold-primary)" />
                              <select
                                value={selectedBean}
                                onChange={(e) => setSelectedBean(e.target.value)}
                                aria-label="فلترة حسب نوع البن"
                              >
                                <option value="all">كل أنواع البن</option>
                                {availableBeanNames.map((bName) => (
                                  <option key={bName} value={bName}>
                                    بن: {bName}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          <div className="catalog-sort-wrap">
                            <ArrowUpDown size={14} color="var(--gold-primary)" />
                            <select
                              value={sortBy}
                              onChange={(e) => setSortBy(e.target.value)}
                              aria-label="ترتيب المنتجات"
                            >
                              <option value="default">الترتيب الافتراضي</option>
                              <option value="price-asc">السعر: من الأقل للأعلى</option>
                              <option value="price-desc">السعر: من الأعلى للأقل</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {visibleProducts.length === 0 ? (
                        <div className="kpi-card" style={{ textAlign: 'center', padding: '32px 18px', margin: '20px auto', maxWidth: '460px' }}>
                          <p style={{ fontSize: '15px', color: 'var(--ink-secondary)', marginBottom: '12px' }}>
                            {onlyFavorites
                              ? 'لم تقم بإضافة أي أصناف إلى المفضلة حتى الآن.'
                              : 'لا توجد أصناف مطابقة للفلاتر المحددة حالياً.'}
                          </p>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setOnlyAvailable(false);
                              setOnlyFavorites(false);
                              setSelectedBean('all');
                              setSortBy('default');
                            }}
                          >
                            عرض كل الأصناف
                          </button>
                        </div>
                      ) : (
                        <>
                          {/* Standard Categories */}
                          {categories.map((cat) => (
                            <CategorySection
                              key={cat.id}
                              title={cat.title}
                              desc={cat.desc}
                              products={productsByCategory[cat.title] || []}
                            />
                          ))}

                          {/* Dynamic Newly Added Categories (if any) */}
                          {dynamicCategories.map((catTitle) => (
                            <CategorySection
                              key={catTitle}
                              title={catTitle}
                              desc="أصناف وتوليفات مضافة حديثاً"
                              products={productsByCategory[catTitle] || []}
                            />
                          ))}
                        </>
                      )}
                    </>
                  )}
                </>
              )}

              {/* In-Store Drinks Menu */}
              <InStoreDrinks />
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Floating Bottom Bar */}
      <MobileBottomNav />

      {/* Slide-out Cart Drawer */}
      <CartDrawer />

      {/* Main Navigation Drawer */}
      <MenuDrawer />

      {/* Checkout Sheet */}
      <CheckoutModal />

      {/* Customer Login / Register Sheet */}
      <AuthModal />

      {/* Customer Past Orders Sheet */}
      <MyOrdersModal />

      {/* Inquiry / Message Sheet */}
      <InquiryModal />

      {/* Product Quick View Sheet */}
      <ProductQuickViewModal />

      {/* Full Admin Management Portal (lazy-loaded only for signed-in admins) */}
      {isAdmin && isAdminOpen && (
        <Suspense
          fallback={
            <div
              className="admin-overlay"
              style={{
                display: 'grid',
                placeItems: 'center',
                color: 'var(--ink-primary)',
                fontWeight: 800,
              }}
            >
              جاري فتح لوحة الإدارة...
            </div>
          }
        >
          <AdminPortal />
        </Suspense>
      )}

      {/* Floating Feedback Toasts */}
      <ToastContainer />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />
    </div>
    </MotionConfig>
  );
};

export default App;
