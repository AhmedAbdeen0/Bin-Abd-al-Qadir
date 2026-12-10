import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../services/api';
import { LOGO } from '../assets/logo';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowLeft, Truck } from 'lucide-react';

export const CartDrawer = () => {
  const {
    cart,
    products,
    customer,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotal,
    freeShippingThreshold,
    setIsCheckoutOpen,
    setIsAuthOpen,
    setAuthNotice,
    setPendingCheckoutAfterAuth,
  } = useStore();

  if (!isCartOpen) return null;

  const hasFreeShipping = freeShippingThreshold !== null && freeShippingThreshold !== undefined;
  const threshold = hasFreeShipping ? freeShippingThreshold : 0;
  const remainingForFree = hasFreeShipping ? Math.max(0, threshold - cartTotal) : null;
  const progressPct = !hasFreeShipping
    ? 0
    : threshold === 0
      ? 100
      : Math.min(100, Math.round((cartTotal / threshold) * 100));

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    if (!customer) {
      setPendingCheckoutAfterAuth(true);
      setAuthNotice('سجّل دخول أو أنشئ حسابك لإتمام الطلب (سلتك محفوظة كما هي)');
      setIsAuthOpen(true);
      return;
    }
    setIsCheckoutOpen(true);
  };

  const resolveThumb = (item) => {
    if (item.img) return item.img;
    const found = products.find((p) => p.id === item.productId);
    return found?.img || LOGO;
  };

  return (
    <>
      <div className="modal-overlay" onClick={() => setIsCartOpen(false)} />
      <aside className={`drawer drawer-left ${isCartOpen ? 'open' : ''}`} aria-label="سلة المشتريات">
        {/* Header */}
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={22} color="#db8b3a" />
            <span>سلتك ({cart.length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {cart.length > 0 && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={clearCart}
                style={{ fontSize: '12px', padding: '5px 9px' }}
              >
                <Trash2 size={13} />
                <span>تفريغ</span>
              </button>
            )}
            <button
              className="drawer-close"
              onClick={() => setIsCartOpen(false)}
              aria-label="إغلاق السلة"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="cart-items-list">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 10px', color: 'var(--ink-muted)' }}>
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: 'var(--bg-accent)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                  fontSize: '32px',
                }}
              >
                <ShoppingBag size={30} color="var(--gold-primary)" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-primary)' }}>
                سلتك فاضية
              </h4>
              <p style={{ fontSize: '14px' }}>تفضل باختيار توليفة البن المفضلة لديك وأضفها إلى السلة</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.div
                  key={item.key}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 28, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="cart-item"
                >
                  <img
                    src={resolveThumb(item)}
                    alt={item.name}
                    className="cart-item-thumb"
                    onError={(e) => {
                      if (e.currentTarget.src !== LOGO) e.currentTarget.src = LOGO;
                    }}
                  />
                  <div className="cart-item-info">
                    <h4 className="cart-item-title">{item.name}</h4>
                    <div className="cart-item-meta">
                      {[item.variant, item.roast ? `تحميص ${item.roast}` : '', item.grind || '', item.weight]
                        .filter(Boolean)
                        .join(' • ')}
                    </div>
                    <div className="cart-item-price">
                      <span dir="ltr">{formatMoney(item.price * item.qty)}</span> ج.م{' '}
                      {item.qty > 1 && (
                        <small style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                          (<span dir="ltr">{formatMoney(item.price)}</span> ج/قطعة)
                        </small>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="qty-control">
                    <button
                      className="qty-btn"
                      onClick={() => updateCartQty(item.key, -1)}
                      aria-label="تقليل الكمية"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="qty-value">{item.qty}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateCartQty(item.key, 1)}
                      aria-label="زيادة الكمية"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => removeFromCart(item.key)}
                    className="btn-icon"
                    style={{ width: '32px', height: '32px', color: '#dc2626', flexShrink: 0 }}
                    title="حذف من السلة"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Footer & Checkout Trigger */}
        {cart.length > 0 && (
          <div style={{ marginTop: 'auto' }}>
            {/* Free Shipping Progress */}
            {hasFreeShipping && (
              <div
                style={{
                  background: remainingForFree === 0 ? 'var(--status-ok-bg)' : 'var(--bg-accent)',
                  border: `1px solid ${remainingForFree === 0 ? '#16a34a44' : 'var(--border-subtle)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  marginBottom: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: remainingForFree === 0 ? 'var(--status-ok-text)' : 'var(--ink-primary)',
                    marginBottom: '7px',
                  }}
                >
                  <Truck size={15} color={remainingForFree === 0 ? '#16a34a' : '#db8b3a'} />
                  <span>
                    {remainingForFree === 0
                      ? threshold === 0
                        ? 'مبروك! التوصيل مجاني لجميع الطلبات داخل سوهاج'
                        : 'مبروك! طلبك مؤهل للتوصيل المجاني داخل سوهاج'
                      : `باقي ${formatMoney(remainingForFree)} ج.م على التوصيل المجاني!`}
                  </span>
                </div>
                <div
                  style={{
                    height: '6px',
                    borderRadius: '99px',
                    background: 'rgba(120, 80, 50, 0.14)',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      height: '100%',
                      borderRadius: '99px',
                      background: remainingForFree === 0
                        ? '#16a34a'
                        : 'linear-gradient(90deg, #c97a2b, #f5b168)',
                    }}
                  />
                </div>
              </div>
            )}

            <div className="cart-total-box">
              <span>الإجمالي:</span>
              <span style={{ color: 'var(--gold-primary)' }}>
                <span dir="ltr">{formatMoney(cartTotal)}</span> ج.م
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--ink-muted)', margin: '10px 0 14px' }}>
              * الأسعار شاملة القيمة والضريبة، التوصيل متاح داخل سوهاج وجميع المراكز.
            </p>

            <button
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px' }}
              onClick={handleCheckoutClick}
            >
              <span>إتمام الطلب</span>
              <ArrowLeft size={18} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
