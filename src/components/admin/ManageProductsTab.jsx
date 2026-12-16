import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../../context/StoreContext';
import { LOGO } from '../../assets/logo';
import { Edit2, Trash2, Search, X, Check, Eye, EyeOff } from 'lucide-react';

export const ManageProductsTab = () => {
  const { products, categories, beans, saveProduct, deleteProduct, showToast } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('الكل');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Edit modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCat, setEditCat] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editSpice, setEditSpice] = useState('');
  const [editBeans, setEditBeans] = useState([]);
  const [editImg, setEditImg] = useState('');
  const [editAvailable, setEditAvailable] = useState(true);

  const allCategories = ['الكل', ...new Set(products.map((p) => p.cat).filter(Boolean))];

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCat === 'الكل' || p.cat === selectedCat;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const openEdit = (product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditCat(product.cat);
    const basePrice = product.variants?.[0]?.price || product.price || 0;
    setEditPrice(basePrice);
    setEditSpice(product.spicePrice > 0 ? product.spicePrice : '');
    setEditBeans(product.beans || []);
    setEditImg(product.img || '');
    setEditAvailable(product.available !== false);
  };

  const closeEdit = () => {
    setEditingProduct(null);
  };

  const handleEditImageUpload = (e) => {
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
        setEditImg(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanName = editName.trim();
    const cleanCat = editCat.trim();
    const numPrice = Number(editPrice);
    const numSpice = Number(editSpice) > 0 ? Number(editSpice) : 0;
    const matchedCat = categories.find((c) => (c.title || c.name) === cleanCat);
    const resolvedBeanTypeIds = beans
      .filter((b) => editBeans.includes(b.name))
      .map((b) => b.id);

    const updated = {
      ...editingProduct,
      name: cleanName,
      cat: cleanCat,
      categoryId: matchedCat?.id || '',
      price: numPrice,
      spicePrice: numSpice,
      variants: numSpice > 0
        ? [{ name: 'ساده', price: numPrice }, { name: 'محوج', price: numPrice + numSpice }]
        : [{ name: '', price: numPrice }],
      beans: editBeans,
      beanTypeIds: resolvedBeanTypeIds,
      img: editImg,
      available: editAvailable,
    };

    setIsSavingEdit(true);
    try {
      await saveProduct(updated);
      closeEdit();
    } catch (err) {
      showToast(err?.message || 'تعذر حفظ تعديلات المنتج', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteProduct(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleAvailable = async (product) => {
    setTogglingId(product.id);
    try {
      await saveProduct({
        ...product,
        available: product.available === false,
      });
    } finally {
      setTogglingId(null);
    }
  };

  const toggleBean = (name) => {
    setEditBeans((prev) =>
      prev.includes(name) ? prev.filter((b) => b !== name) : [...prev, name]
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>إدارة المنتجات ({products.length})</h2>
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <input
          type="search"
          placeholder="ابحث باسم المنتج..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingRight: '40px' }}
        />
        <Search size={18} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--ink-muted)' }} />
      </div>

      {/* Category Tabs */}
      <div className="chips-container chips-scroll-mobile" style={{ marginBottom: '20px' }}>
        {allCategories.map((cat) => (
          <button
            key={cat}
            className={`cat-nav-btn ${selectedCat === cat ? 'active' : ''}`}
            onClick={() => setSelectedCat(cat)}
          >
            {cat} ({cat === 'الكل' ? products.length : products.filter((p) => p.cat === cat).length})
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="kpi-card" style={{ textAlign: 'center', padding: '30px', color: 'var(--ink-muted)' }}>
          لا توجد منتجات مطابقة للبحث أو القسم المحدد.
        </div>
      ) : (
        <div className="admin-products-grid">
          {filteredProducts.map((p) => {
            const price = p.variants?.[0]?.price || p.price || 0;
            return (
              <div key={p.id} className="order-card admin-product-row-card">
                <img
                  src={p.img || LOGO}
                  alt={p.name}
                  onError={(e) => {
                    if (e.currentTarget.src !== LOGO) e.currentTarget.src = LOGO;
                  }}
                  className="admin-product-thumb"
                />

                <div className="admin-product-info">
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--gold-primary)', fontWeight: 700 }}>{p.cat}</span>
                    {p.available === false && (
                      <span className="badge badge-rejected" style={{ fontSize: '10px', padding: '1px 7px' }}>غير متوفر</span>
                    )}
                  </div>
                  <h4 className="admin-product-title">
                    {p.name}
                  </h4>
                  <div style={{ fontSize: '13.5px', fontWeight: 900, color: 'var(--ink-primary)' }}>
                    {p.variants?.length > 1
                      ? `ساده: ${price} ج • محوج: ${p.variants[1].price} ج`
                      : `${price} ج.م / كجم`}
                  </div>
                </div>

                <div className="admin-product-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleToggleAvailable(p)}
                    disabled={togglingId === p.id}
                    title={p.available === false ? 'إظهار المنتج كمتوفر' : 'تعيين كغير متوفر'}
                  >
                    {p.available === false ? <Eye size={14} /> : <EyeOff size={14} />}
                    {togglingId === p.id
                      ? 'جاري...'
                      : p.available === false
                        ? 'تفعيل'
                        : 'إيقاف'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => openEdit(p)}
                    title="تعديل المنتج"
                  >
                    <Edit2 size={14} />
                    تعديل
                  </button>
                  {confirmDeleteId === p.id ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                      >
                        <Trash2 size={14} />
                        {deletingId === p.id ? 'جاري الحذف...' : 'تأكيد'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === p.id}
                      >
                        إلغاء
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setConfirmDeleteId(p.id)}
                      title="حذف المنتج"
                    >
                      <Trash2 size={14} />
                      حذف
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && typeof document !== 'undefined' && createPortal(
        <div className="invoice-portal-root">
          <div className="modal-overlay invoice-modal-overlay" onClick={closeEdit} />
          <div className="modal-sheet invoice-preview-modal" role="dialog" aria-modal="true" style={{ maxWidth: '540px' }}>
            <div className="modal-header">
              <h3>تعديل المنتج: {editingProduct.name}</h3>
              <button className="drawer-close" onClick={closeEdit}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label>اسم المنتج</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className="admin-form-grid">
                <div className="form-group">
                  <label>الفئة</label>
                  <select value={editCat} onChange={(e) => setEditCat(e.target.value)}>
                    {[...new Set([...categories.map((c) => c.title || c.name), ...allCategories.filter((c) => c !== 'الكل')])].filter(Boolean).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>السعر للكيلو ساده (ج.م)</label>
                  <input
                    type="number"
                    min="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>سعر التحويجة للكيلو (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0 = بدون تحويج"
                    value={editSpice}
                    onChange={(e) => setEditSpice(e.target.value)}
                  />
                </div>
              </div>

              {/* Bean Ingredients selection */}
              <div className="form-group">
                <label>المكونات وحبوب البن</label>
                <div className="chips-container" style={{ marginTop: '6px' }}>
                  {beans.map((b) => (
                    <label key={b.id} className="chip-label">
                      <input
                        type="checkbox"
                        checked={editBeans.includes(b.name)}
                        onChange={() => toggleBean(b.name)}
                      />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Image upload */}
              <div className="form-group">
                <label>صورة المنتج</label>
                <input type="file" accept="image/*" onChange={handleEditImageUpload} />
                {editImg && (
                  <img
                    src={editImg}
                    alt=""
                    style={{
                      maxHeight: '100px',
                      borderRadius: 'var(--radius-sm)',
                      marginTop: '8px',
                    }}
                  />
                )}
              </div>

              <div className="form-group">
                <label className="chip-label" style={{ width: 'fit-content' }}>
                  <input
                    type="checkbox"
                    checked={editAvailable}
                    onChange={(e) => setEditAvailable(e.target.checked)}
                  />
                  <span>المنتج متوفر للطلب في المتجر</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={isSavingEdit}>
                  <Check size={16} />
                  {isSavingEdit ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                </button>
                <button type="button" className="btn btn-outline" onClick={closeEdit} disabled={isSavingEdit}>
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
