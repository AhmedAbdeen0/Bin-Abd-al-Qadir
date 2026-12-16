import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../services/api';
import { Plus, Trash2, Store, Edit2, Check, X, RefreshCw } from 'lucide-react';

export const DrinksTab = () => {
  const { inStoreDrinks, refreshInStoreDrinks, saveInStoreDrink, deleteInStoreDrink, showToast } = useStore();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [savingEditId, setSavingEditId] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const refreshRef = useRef(refreshInStoreDrinks);
  refreshRef.current = refreshInStoreDrinks;

  useEffect(() => {
    refreshRef.current?.().catch(() => {});
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshInStoreDrinks();
      showToast('تم تحديث قائمة المشروبات من السيرفر');
    } catch {
      showToast('تعذر تحديث قائمة المشروبات من السيرفر', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const numPrice = Number(price);
    if (!cleanName || Number.isNaN(numPrice) || numPrice <= 0) {
      showToast('اكتب اسم المشروب وسعر صحيح', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await saveInStoreDrink({ name: cleanName, price: numPrice });
      setName('');
      setPrice('');
    } catch (err) {
      showToast(err?.message || 'تعذر إضافة المشروب إلى السيرفر', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (drink) => {
    setEditingId(drink.id);
    setEditName(drink.name);
    setEditPrice(String(drink.price));
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (id) => {
    const cleanName = editName.trim();
    const numPrice = Number(editPrice);
    if (!cleanName || Number.isNaN(numPrice) || numPrice <= 0) {
      showToast('اكتب اسم وسعر صحيح', 'error');
      return;
    }
    setSavingEditId(id);
    try {
      await saveInStoreDrink({ id, name: cleanName, price: numPrice });
      setEditingId(null);
    } catch (err) {
      showToast(err?.message || 'تعذر تحديث المشروب في السيرفر', 'error');
    } finally {
      setSavingEditId(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteInStoreDrink(id);
      setConfirmDeleteId(null);
    } catch (err) {
      showToast(err?.message || 'تعذر حذف المشروب من السيرفر', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '680px' }}>
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
          مشروبات المحل ({inStoreDrinks.length})
        </h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={14} />
          <span>{isRefreshing ? 'جاري التحديث...' : 'تحديث'}</span>
        </button>
      </div>

      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        تحكم في قائمة المشروبات المعروضة للزوار في قسم "المشروبات (في المحل)" بالإضافة والتعديل والحذف.
      </p>

      {/* Add New Drink Form */}
      <form onSubmit={handleAdd} className="order-card" style={{ marginBottom: '22px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>إضافة مشروب جديد</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0, flex: '1 1 180px' }}>
            <label htmlFor="drink-name">اسم المشروب</label>
            <input
              id="drink-name"
              type="text"
              placeholder="مثال: قهوة تركي، لاتيه..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0, width: '115px' }}>
            <label htmlFor="drink-price">السعر (ج.م)</label>
            <input
              id="drink-price"
              type="number"
              min="1"
              step="0.5"
              placeholder="25"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSaving} style={{ height: '42px' }}>
            <Plus size={16} />
            إضافة
          </button>
        </div>
      </form>

      {/* Drinks List */}
      {inStoreDrinks.length === 0 ? (
        <div className="kpi-card" style={{ textAlign: 'center', padding: '30px', color: 'var(--ink-muted)' }}>
          لا توجد مشروبات مضافة حالياً.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {inStoreDrinks.map((drink) => (
            <div
              key={drink.id}
              className="order-card"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '12px 14px',
                margin: 0,
              }}
            >
              {editingId === drink.id ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', flex: 1, alignItems: 'center' }}>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    style={{ flex: '1 1 160px' }}
                    aria-label="اسم المشروب"
                  />
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    style={{ width: '96px' }}
                    aria-label="سعر المشروب"
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleSaveEdit(drink.id)}
                    disabled={savingEditId === drink.id}
                  >
                    <Check size={14} />
                    {savingEditId === drink.id ? 'جاري الحفظ...' : 'حفظ'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setEditingId(null)}
                    disabled={savingEditId === drink.id}
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <Store size={17} color="#db8b3a" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: '15px', color: 'var(--ink-primary)', display: 'block' }}>
                        {drink.name}
                      </strong>
                      <span style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--gold-primary)' }}>
                        <span dir="ltr">{formatMoney(drink.price)}</span> ج.م
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {confirmDeleteId === drink.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(drink.id)}
                          disabled={deletingId === drink.id}
                        >
                          {deletingId === drink.id ? 'جاري الحذف...' : 'تأكيد'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === drink.id}
                        >
                          إلغاء
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => startEdit(drink)}
                          title="تعديل المشروب"
                        >
                          <Edit2 size={14} />
                          تعديل
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmDeleteId(drink.id)}
                          title="حذف المشروب"
                        >
                          <Trash2 size={14} />
                          حذف
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
