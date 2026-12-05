import React, { useMemo } from 'react';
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
import { AdminPortal } from './components/admin/AdminPortal';
import { ProductCard } from './components/ProductCard';
import { Coffee, SearchX, X } from 'lucide-react';

export const App = () => {
  const { categories, products, isLoading, searchQuery, setSearchQuery } = useStore();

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

  // Group products by category
  const productsByCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.cat || 'أخرى';
      if (!map[cat]) map[cat] = [];
      map[cat].push(p);
    });
    return map;
  }, [products]);

  // Find any dynamically added categories
  const dynamicCategories = useMemo(() => {
    const standardTitles = new Set(categories.map((c) => c.title));
    const allPresent = Object.keys(productsByCategory);
    return allPresent.filter((cat) => !standardTitles.has(cat));
  }, [categories, productsByCategory]);

  return (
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
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px',
                borderBottom: '1px solid var(--border-subtle)',
                paddingBottom: '14px',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 800 }}>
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
                    <span>☕ بن عبدالقادر — أصل القهوة في سوهاج</span>
                    <span className="marquee-dot">✦</span>
                    <span>تحميص يومي طازج وطحن حسب الطلب</span>
                    <span className="marquee-dot">✦</span>
                    <span>برازيلي • كولومبي • يمني • حبشي • إندونيسي</span>
                    <span className="marquee-dot">✦</span>
                    <span>توصيل سريع داخل سوهاج وجميع المراكز</span>
                    <span className="marquee-dot">✦</span>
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

      {/* Full Admin Management Portal */}
      <AdminPortal />

      {/* Floating Feedback Toasts */}
      <ToastContainer />
    </div>
  );
};

export default App;
