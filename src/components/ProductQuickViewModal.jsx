import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { X, ShoppingBag, Check, Coffee, Share2, Heart } from 'lucide-react';

export const ProductQuickViewModal = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    weights,
    roastLevels,
    grindTypes,
    addToCart,
    showToast,
    isFavorite,
    toggleFavorite,
  } = useStore();

  const [variantIndex, setVariantIndex] = useState(0);
  const [weightIndex, setWeightIndex] = useState(weights.length >= 4 ? 3 : 0);
  const [roastLevel, setRoastLevel] = useState(roastLevels?.[1] || 'وسط');
  const [grindType, setGrindType] = useState(grindTypes?.[0] || 'تركي ناعم');
  const [isJustAdded, setIsJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setVariantIndex(0);
    setWeightIndex(weights.length >= 4 ? 3 : 0);
    setRoastLevel(roastLevels?.[1] || 'وسط');
    setGrindType(grindTypes?.[0] || 'تركي ناعم');
    setIsJustAdded(false);
    setImgFailed(false);
  }, [quickViewProduct?.id, weights.length, roastLevels, grindTypes]);

  const product = quickViewProduct;
  const variants = product?.variants && product.variants.length > 0
    ? product.variants
    : [{ name: '', price: product?.price || 0 }];

  const selectedVariant = variants[variantIndex] || variants[0];
  const selectedWeight = weights[weightIndex] || weights[0];
  const calculatedPrice = Math.round((selectedVariant.price || 0) * selectedWeight.ratio);
  const isUnavailable = product?.available === false;
  const showPlaceholder = !product?.img || imgFailed;

  const handleClose = () => setQuickViewProduct(null);

  const handleShare = async () => {
    if (!product) return;
    const shareUrl = `${window.location.origin}/?product=${encodeURIComponent(product.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} | بن عبدالقادر`,
          text: `جرّب ${product.name} من محمصة بن عبدالقادر`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // ignore user cancel or fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('تم نسخ رابط المنتج للمشاركة');
    } catch {
      showToast('تعذر نسخ الرابط، انسخه من المتصفح', 'error');
    }
  };

  const handleAdd = () => {
    if (!product || isUnavailable || calculatedPrice <= 0) return;
    const ok = addToCart(product, selectedVariant, selectedWeight, roastLevel, grindType);
    if (ok) {
      setIsJustAdded(true);
      setTimeout(() => setIsJustAdded(false), 1200);
    }
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="qv-overlay"
          className="modal-overlay motion-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
        />
      )}
      {product && (
        <motion.div
          key="qv-sheet"
          className="modal-sheet quickview-sheet motion-modal-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qv-title"
          initial={{ opacity: 0, x: '-50%', y: '-46%', scale: 0.94 }}
          animate={{ opacity: 1, x: '-50%', y: '-50%', scale: 1 }}
          exit={{ opacity: 0, x: '-50%', y: '-47%', scale: 0.95 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              {product.cat && <span className="order-item-detail-cat">{product.cat}</span>}
              <h3 id="qv-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {product.name}
              </h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                className={`btn btn-outline btn-sm ${isFavorite(product.id) ? 'qv-fav-active' : ''}`}
                onClick={() => toggleFavorite(product.id, product.name)}
                title={isFavorite(product.id) ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
                aria-pressed={isFavorite(product.id)}
                style={{ padding: '6px 10px', fontSize: '12px' }}
              >
                <Heart size={14} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                className="btn btn-outline btn-sm"
                onClick={handleShare}
                title="مشاركة رابط المنتج"
                style={{ padding: '6px 10px', fontSize: '12px' }}
              >
                <Share2 size={14} />
                <span>مشاركة</span>
              </motion.button>
              <button className="drawer-close" onClick={handleClose} aria-label="إغلاق">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="quickview-body">
            <motion.div
              className={`quickview-image-wrap ${showPlaceholder ? 'placeholder' : ''}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {isUnavailable && (
                <span className="product-unavailable-badge">غير متوفر</span>
              )}
              <img
                src={showPlaceholder ? LOGO : product.img}
                alt={product.name}
                onError={() => setImgFailed(true)}
              />
            </motion.div>

            <div className="quickview-info">
              <div className="roastery-badge" style={{ marginBottom: '4px' }}>بن عبدالقادر • تحميص يومي طازج</div>

              {Array.isArray(product.beans) && product.beans.length > 0 ? (
                <div className="quickview-beans">
                  <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--ink-secondary)', marginBottom: '6px' }}>
                    <Coffee size={14} style={{ verticalAlign: 'middle', marginLeft: '5px', color: 'var(--gold-primary)' }} />
                    مكونات التوليفة:
                  </div>
                  <div className="chips-container">
                    {product.beans.map((b, i) => (
                      <span key={i} className="quickview-bean-chip">{b}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '13.5px', color: 'var(--ink-muted)', marginBottom: '12px' }}>
                  قهوة فاخرة محمصة ومطحونة بعناية فائقة لتناسب ذوقك.
                </p>
              )}

              {/* Weight Price Comparison Grid */}
              <div className="quickview-prices-box">
                <div style={{ fontSize: '12px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-secondary)' }}>
                  أسعار الأوزان ({selectedVariant.name || 'الافتراضي'}):
                </div>
                <div className="quickview-weights-grid">
                  {weights.map((w, idx) => {
                    const p = Math.round((selectedVariant.price || 0) * w.ratio);
                    const active = idx === weightIndex;
                    return (
                      <motion.button
                        key={w.id}
                        type="button"
                        whileTap={isUnavailable ? undefined : { scale: 0.96 }}
                        disabled={isUnavailable}
                        className={`quickview-weight-btn ${active ? 'active' : ''}`}
                        onClick={() => setWeightIndex(idx)}
                      >
                        <span className="qv-w-name">{w.name}</span>
                        <span className="qv-w-grams">{w.grams}</span>
                        <span className="qv-w-price">{p} ج</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {variants.length > 1 && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-secondary)' }}>
                    نوع التحويجة:
                  </div>
                  <div className="chips-container">
                    {variants.map((v, idx) => (
                      <motion.button
                        key={idx}
                        type="button"
                        whileTap={isUnavailable ? undefined : { scale: 0.95 }}
                        disabled={isUnavailable}
                        className={`cat-nav-btn ${variantIndex === idx ? 'active' : ''}`}
                        onClick={() => setVariantIndex(idx)}
                      >
                        {v.name} ({v.price} ج/كجم)
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-secondary)' }}>
                  درجة التحميص:
                </div>
                <div className="chips-container">
                  {(roastLevels || ['فاتح', 'وسط', 'غامق']).map((r) => (
                    <motion.button
                      key={r}
                      type="button"
                      whileTap={isUnavailable ? undefined : { scale: 0.95 }}
                      disabled={isUnavailable}
                      className={`cat-nav-btn ${roastLevel === r ? 'active' : ''}`}
                      onClick={() => setRoastLevel(r)}
                    >
                      تحميص {r}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, marginBottom: '6px', color: 'var(--ink-secondary)' }}>
                  درجة الطحن:
                </div>
                <div className="chips-container">
                  {(grindTypes || ['تركي ناعم', 'حبوب كاملة', 'إسبريسو', 'فلتر', 'فرنش برس']).map((g) => (
                    <motion.button
                      key={g}
                      type="button"
                      whileTap={isUnavailable ? undefined : { scale: 0.95 }}
                      disabled={isUnavailable}
                      className={`cat-nav-btn ${grindType === g ? 'active' : ''}`}
                      onClick={() => setGrindType(g)}
                    >
                      {g}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="quickview-footer">
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)', fontWeight: 600 }}>السعر المحدد</div>
                  <motion.div
                    key={calculatedPrice}
                    initial={{ scale: 0.9, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    style={{ fontSize: '22px', fontWeight: 900, color: 'var(--gold-primary)' }}
                  >
                    {calculatedPrice > 0 ? `${calculatedPrice} ج.م` : 'غير متوفر'}
                  </motion.div>
                </div>

                <motion.button
                  type="button"
                  whileTap={isUnavailable || calculatedPrice <= 0 ? undefined : { scale: 0.97 }}
                  className={`btn ${isJustAdded ? 'btn-add-cart added' : 'btn-primary'}`}
                  style={{ flex: 1, minHeight: '46px' }}
                  onClick={handleAdd}
                  disabled={isUnavailable || calculatedPrice <= 0}
                >
                  {isUnavailable ? (
                    <span>غير متوفر حالياً</span>
                  ) : isJustAdded ? (
                    <>
                      <Check size={17} />
                      <span>تمت الإضافة للسلة</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={17} />
                      <span>أضف إلى السلة</span>
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
