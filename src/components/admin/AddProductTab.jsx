import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PlusCircle, Upload, Check } from 'lucide-react';

export const AddProductTab = ({ onProductCreated }) => {
  const { categories, products, beans, saveProduct } = useStore();

  const availableCategories = React.useMemo(() => {
    const names = [
      ...categories.map((c) => c.title || c.name),
      ...products.map((p) => p.cat),
    ].filter(Boolean);
    return [...new Set(names)];
  }, [categories, products]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(() => availableCategories[0] || '__new');
  const [customCat, setCustomCat] = useState('');
  const [price, setPrice] = useState('');
  const [spicedPrice, setSpicedPrice] = useState('');
  const [selectedBeans, setSelectedBeans] = useState([]);
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Handle client-side canvas resize
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setImage(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleBeanToggle = (beanName) => {
    setSelectedBeans((prev) =>
      prev.includes(beanName) ? prev.filter((b) => b !== beanName) : [...prev, beanName]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedName = name.trim();
    const finalCat = category === '__new' ? customCat.trim() : category;
    const numPrice = Number(price);
    const numSpiced = spicedPrice !== '' ? Number(spicedPrice) : 0;

    if (!trimmedName) {
      setError('يرجى إدخال اسم المنتج أو التوليفة');
      return;
    }
    if (!finalCat) {
      setError('يرجى تحديد أو إدخال فئة المنتج');
      return;
    }
    if (!numPrice || numPrice <= 0) {
      setError('يرجى إدخال سعر صحيح للكيلو');
      return;
    }
    if (numSpiced > 0 && numSpiced <= numPrice) {
      setError('سعر المحوج لازم يكون أكبر من سعر السادة');
      return;
    }

    const variants = numSpiced > numPrice
      ? [{ name: 'ساده', price: numPrice }, { name: 'محوج', price: numSpiced }]
      : [{ name: '', price: numPrice }];

    setIsSubmitting(true);
    try {
      await saveProduct({
        name: trimmedName,
        cat: finalCat,
        price: numPrice,
        variants,
        beans: selectedBeans,
        img: image,
        available: true,
      });

      setSuccessMsg(`تمت إضافة منتج "${trimmedName}" بنجاح!`);
      setName('');
      setPrice('');
      setSpicedPrice('');
      setSelectedBeans([]);
      setImage('');
      setCustomCat('');

      if (onProductCreated) {
        onProductCreated();
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء حفظ المنتج');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '18px' }}>
        إضافة منتج جديد للمتجر
      </h2>

      {successMsg && (
        <div
          style={{
            background: 'var(--status-ok-bg)',
            color: 'var(--status-ok-text)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '16px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Check size={18} />
          {successMsg}
        </div>
      )}

      {error && <div className="form-error" style={{ marginBottom: '14px' }}>{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ background: 'var(--bg-surface)' }}>
        <div className="form-group">
          <label htmlFor="pname">اسم المنتج أو التوليفة *</label>
          <input
            id="pname"
            type="text"
            placeholder="مثال: توليفة الملوك، خلطة سبيشال..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="admin-form-grid">
          <div className="form-group">
            <label htmlFor="pcat">الفئة / القسم *</label>
            <select
              id="pcat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {availableCategories.map((cName) => (
                <option key={cName} value={cName}>
                  {cName}
                </option>
              ))}
              <option value="__new">+ فئة جديدة</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pprice">سعر الكيلو ساده (ج.م) *</label>
            <input
              id="pprice"
              type="number"
              min="1"
              placeholder="مثال: 600"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="psprice">سعر الكيلو محوج (اختياري)</label>
          <input
            id="psprice"
            type="number"
            min="1"
            placeholder="اتركه فارغاً لو نوع واحد بدون محوج"
            value={spicedPrice}
            onChange={(e) => setSpicedPrice(e.target.value)}
          />
        </div>

        {category === '__new' && (
          <div className="form-group">
            <label htmlFor="pcust">اسم الفئة الجديدة *</label>
            <input
              id="pcust"
              type="text"
              placeholder="اكتب اسم الفئة الجديدة"
              value={customCat}
              onChange={(e) => setCustomCat(e.target.value)}
              required
            />
          </div>
        )}

        {/* Bean Types Ingredients Multi-Select */}
        <div className="form-group">
          <label>المكونات وحبوب البن في التوليفة</label>
          <div className="chips-container" style={{ marginTop: '6px' }}>
            {beans.map((b) => {
              const isChecked = selectedBeans.includes(b.name);
              return (
                <label key={b.id} className="chip-label">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleBeanToggle(b.name)}
                  />
                  <span>{b.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Product Image Upload */}
        <div className="form-group">
          <label htmlFor="pimg">صورة المنتج</label>
          <input
            id="pimg"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          {image && (
            <div style={{ marginTop: '10px' }}>
              <img
                src={image}
                alt="معاينة الصورة"
                style={{
                  maxHeight: '140px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '10px', padding: '13px' }}
          disabled={isSubmitting}
        >
          <PlusCircle size={18} />
          {isSubmitting ? 'جاري الإضافة...' : 'إضافة المنتج إلى المنيو'}
        </button>
      </form>
    </div>
  );
};
