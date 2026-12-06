import React from 'react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';

export const CartDrawer = () => {
  const {
    cart,
    products,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotal,
    setIsCheckoutOpen,
  } = useStore();

  if (!isCartOpen) return null;

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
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
            cart.map((item) => (
              <div key={item.key} className="cart-item">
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
                    {[item.variant, item.roast ? `تحميص ${item.roast}` : '', item.weight].filter(Boolean).join(' • ')}
                  </div>
                  <div className="cart-item-price">
                    {item.price * item.qty} ج.م{' '}
                    {item.qty > 1 && (
                      <small style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                        ({item.price} ج/قطعة)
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
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout Trigger */}
        {cart.length > 0 && (
          <div style={{ marginTop: 'auto' }}>
            <div className="cart-total-box">
              <span>الإجمالي:</span>
              <span style={{ color: 'var(--gold-primary)' }}>{cartTotal} ج.م</span>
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
