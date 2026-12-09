import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { ShoppingBag, Check, Heart } from 'lucide-react';

export const ProductCard = ({ product, index = 0 }) => {
  const { weights, roastLevels, grindTypes, addToCart, setQuickViewProduct, isFavorite, toggleFavorite } = useStore();

  const variants = product.variants && product.variants.length > 0
    ? product.variants
    : [{ name: '', price: product.price || 0 }];

  const [variantIndex, setVariantIndex] = useState(0);
  const defaultWeightIndex = weights.length >= 4 ? 3 : 0;
  const [weightIndex, setWeightIndex] = useState(defaultWeightIndex);
  const [roastLevel, setRoastLevel] = useState(roastLevels?.[1] || 'وسط');
  const [grindType, setGrindType] = useState(grindTypes?.[0] || 'تركي ناعم');
  const [isJustAdded, setIsJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const showPlaceholder = !product.img || imgFailed;
  const isUnavailable = product.available === false;

  const selectedVariant = variants[variantIndex] || variants[0];
  const selectedWeight = weights[weightIndex] || weights[0];
  const calculatedPrice = Math.round((selectedVariant.price || 0) * selectedWeight.ratio);

  const handleAdd = () => {
    if (isUnavailable || calculatedPrice <= 0) return;
    const success = addToCart(product, selectedVariant, selectedWeight, roastLevel, grindType);
    if (success) {
      setIsJustAdded(true);
      setTimeout(() => setIsJustAdded(false), 1200);
    }
  };

  const beansList = product.beans && product.beans.length > 0 ? product.beans : [];

  return (
    <article
      className={`product-card ${isUnavailable ? 'is-unavailable' : ''}`}
      data-category={product.cat}
      style={{
        animationDelay: `${Math.min(index, 8) * 55}ms`,
      }}
    >
      <div
        className={`product-thumb ${showPlaceholder ? 'placeholder' : ''}`}
        onClick={() => setQuickViewProduct(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setQuickViewProduct(product); } }}
        aria-label={`عرض تفاصيل ${product.name}`}
        style={{ cursor: 'pointer' }}
      >
        <button
          type="button"
          className={`product-fav-btn ${isFavorite(product.id) ? 'is-fav' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id, product.name);
          }}
          aria-label={isFavorite(product.id) ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} للمفضلة`}
          aria-pressed={isFavorite(product.id)}
          title={isFavorite(product.id) ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
        >
          <Heart size={16} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
        </button>
        {isUnavailable && (
          <span className="product-unavailable-badge">غير متوفر</span>
        )}
        <img
          src={showPlaceholder ? LOGO : product.img}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>

      <div className="roastery-badge">بن عبدالقادر</div>
      <h3
        className="product-name"
        onClick={() => setQuickViewProduct(product)}
        style={{ cursor: 'pointer' }}
      >
        {product.name}
      </h3>

      <div className="beans-tags">
        {beansList.length > 0 ? (
          <span>المكونات: {beansList.join('، ')}</span>
        ) : (
          <span style={{ opacity: 0.6 }}>قهوة فاخرة محمصة بعناية</span>
        )}
      </div>

      <div className="product-price" key={calculatedPrice}>
        {calculatedPrice > 0 ? (
          <span className="price-pop">
            {calculatedPrice} <small style={{ fontSize: '13px', fontWeight: 600 }}>ج.م</small>
          </span>
        ) : (
          <span style={{ fontSize: '14px', color: 'var(--ink-muted)' }}>غير متوفر</span>
        )}
      </div>

      <div className="selectors-row">
        {variants.length > 1 && (
          <select
            className="variant-select"
            value={variantIndex}
            onChange={(e) => setVariantIndex(Number(e.target.value))}
            aria-label="نوع التحويجة"
            disabled={isUnavailable}
          >
            {variants.map((v, idx) => (
              <option key={idx} value={idx}>
                {v.name}
              </option>
            ))}
          </select>
        )}

        <select
          className="weight-select"
          value={weightIndex}
          onChange={(e) => setWeightIndex(Number(e.target.value))}
          aria-label="الوزن المطلوب"
          disabled={isUnavailable}
        >
          {weights.map((w, idx) => (
            <option key={w.id} value={idx}>
              {w.name} ({w.grams})
            </option>
          ))}
        </select>
      </div>

      <div className="roast-row" role="group" aria-label="درجة التحميص">
        <span className="roast-label">تحميص:</span>
        <div className="roast-pills">
          {(roastLevels || ['فاتح', 'وسط', 'غامق']).map((r) => (
            <button
              key={r}
              type="button"
              disabled={isUnavailable}
              className={`roast-pill ${roastLevel === r ? 'active' : ''}`}
              onClick={() => setRoastLevel(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="roast-row grind-row">
        <label className="roast-label" htmlFor={`grind-${product.id}`}>الطحن:</label>
        <select
          id={`grind-${product.id}`}
          className="grind-select"
          value={grindType}
          onChange={(e) => setGrindType(e.target.value)}
          aria-label="درجة الطحن"
          disabled={isUnavailable}
        >
          {(grindTypes || ['تركي ناعم', 'حبوب كاملة', 'إسبريسو', 'فلتر', 'فرنش برس']).map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <button
        className={`btn btn-add-cart ${isJustAdded ? 'added' : ''}`}
        onClick={handleAdd}
        disabled={isUnavailable || calculatedPrice <= 0}
      >
        {isUnavailable ? (
          <span>غير متوفر حالياً</span>
        ) : isJustAdded ? (
          <>
            <Check size={16} />
            تمت الإضافة
          </>
        ) : (
          <>
            <ShoppingBag size={16} />
            أضف إلى السلة
          </>
        )}
      </button>
    </article>
  );
};
