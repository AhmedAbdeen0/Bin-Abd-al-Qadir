import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { ShoppingBag, Check } from 'lucide-react';

export const ProductCard = ({ product, index = 0 }) => {
  const { weights, addToCart } = useStore();

  const variants = product.variants && product.variants.length > 0
    ? product.variants
    : [{ name: '', price: product.price || 0 }];

  // Selected variant index
  const [variantIndex, setVariantIndex] = useState(0);

  // Selected weight (default to 'كيلو' or index 3 if available)
  const defaultWeightIndex = weights.length >= 4 ? 3 : 0;
  const [weightIndex, setWeightIndex] = useState(defaultWeightIndex);

  // Added animation state
  const [isJustAdded, setIsJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const showPlaceholder = !product.img || imgFailed;

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleCardLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  const selectedVariant = variants[variantIndex] || variants[0];
  const selectedWeight = weights[weightIndex] || weights[0];

  // Calculate price dynamically
  const calculatedPrice = Math.round((selectedVariant.price || 0) * selectedWeight.ratio);

  const handleAdd = () => {
    const success = addToCart(product, selectedVariant, selectedWeight);
    if (success) {
      setIsJustAdded(true);
      setTimeout(() => setIsJustAdded(false), 1200);
    }
  };

  // Ingredients text
  const beansList = product.beans && product.beans.length > 0 ? product.beans : [];

  return (
    <article
      className={`product-card ${tilt.hovered ? 'is-tilting' : ''}`}
      data-category={product.cat}
      onMouseMove={handleCardMove}
      onMouseLeave={handleCardLeave}
      style={{
        animationDelay: `${Math.min(index, 8) * 75}ms`,
        '--rx': `${tilt.rx.toFixed(2)}deg`,
        '--ry': `${tilt.ry.toFixed(2)}deg`,
        '--gx': `${tilt.gx.toFixed(1)}%`,
        '--gy': `${tilt.gy.toFixed(1)}%`,
      }}
    >
      <div className="card-spotlight" aria-hidden="true" />
      {/* Product Thumbnail */}
      <div className={`product-thumb ${showPlaceholder ? 'placeholder' : ''}`}>
        <img
          src={showPlaceholder ? LOGO : product.img}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>

      <div className="roastery-badge">بن عبدالقادر</div>
      <h3 className="product-name">{product.name}</h3>

      {/* Blend Ingredients */}
      <div className="beans-tags">
        {beansList.length > 0 ? (
          <span>المكونات: {beansList.join('، ')}</span>
        ) : (
          <span style={{ opacity: 0.6 }}>قهوة فاخرة محمصة بعناية</span>
        )}
      </div>

      {/* Current Calculated Price */}
      <div className="product-price" key={calculatedPrice}>
        {calculatedPrice > 0 ? (
          <span className="price-pop">
            {calculatedPrice} <small style={{ fontSize: '13px', fontWeight: 600 }}>ج.م</small>
          </span>
        ) : (
          <span style={{ fontSize: '14px', color: 'var(--ink-muted)' }}>غير متوفر</span>
        )}
      </div>

      {/* Selectors Row */}
      <div className="selectors-row">
        {variants.length > 1 && (
          <select
            className="variant-select"
            value={variantIndex}
            onChange={(e) => setVariantIndex(Number(e.target.value))}
            aria-label="نوع التحويجة"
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
        >
          {weights.map((w, idx) => (
            <option key={w.id} value={idx}>
              {w.name} ({w.grams})
            </option>
          ))}
        </select>
      </div>

      {/* Add To Cart Button */}
      <button
        className={`btn btn-add-cart ${isJustAdded ? 'added' : ''}`}
        onClick={handleAdd}
        disabled={calculatedPrice <= 0}
      >
        {isJustAdded ? (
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
