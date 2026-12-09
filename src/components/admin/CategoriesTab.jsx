import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Plus, Trash2, Tag } from 'lucide-react';

export const CategoriesTab = () => {
  const { categories, products, saveCategory, deleteCategory, showToast } = useStore();
  const [newCatName, setNewCatName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const getUsageCount = (catTitle) =>
    products.filter((p) => (p.cat || '').trim() === (catTitle || '').trim()).length;

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    if (categories.some((c) => (c.title || c.name || '').trim().toLowerCase() === trimmed.toLowerCase())) {
      showToast('هذه الفئة موجودة بالفعل', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await saveCategory({ name: trimmed });
      setNewCatName('');
    } catch (err) {
      showToast(err?.message || 'تعذر إضافة الفئة', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    const usage = getUsageCount(title);
    if (usage > 0) {
      showToast(`لا يمكن حذف "${title}" لأنها تحتوي على ${usage} منتج. احذف المنتجات أو انقلها أولاً.`, 'error');
      setConfirmDeleteId(null);
      return;
    }

    setDeletingId(id);
    try {
      await deleteCategory(id);
      setConfirmDeleteId(null);
    } catch (err) {
      showToast(err?.message || 'تعذر حذف الفئة من السيرفر', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '680px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '16px' }}>
        أقسام وفئات المنتجات ({categories.length})
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        أضف أقسام المتجر الرئيسية أو احذف الأقسام التجريبية الفارغة لتظهر بشكل منظم للعملاء.
      </p>

      {/* Add Category Form */}
      <form onSubmit={handleAdd} className="order-card" style={{ marginBottom: '22px' }}>
        <label htmlFor="cat-add-name" style={{ display: 'block', fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>
          إضافة قسم أو فئة جديدة
        </label>
        <div className="admin-inline-add">
          <input
            id="cat-add-name"
            type="text"
            placeholder="مثال: التوليفات، إسبريسو، قهوة تركي..."
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            <Plus size={16} />
            {isSaving ? 'جاري الإضافة...' : 'إضافة'}
          </button>
        </div>
      </form>

      {/* Categories List */}
      {categories.length === 0 ? (
        <div className="kpi-card" style={{ textAlign: 'center', padding: '30px', color: 'var(--ink-muted)' }}>
          لا توجد أقسام مسجلة حالياً.
        </div>
      ) : (
        <div className="admin-beans-grid">
          {categories.map((cat) => {
            const title = cat.title || cat.name || 'بدون اسم';
            const usage = getUsageCount(title);
            return (
              <div
                key={cat.id}
                className="order-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '12px 14px',
                  margin: '0',
                  minWidth: 0,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: '15px', color: 'var(--ink-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Tag size={15} color="#db8b3a" style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
                  </strong>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                    {usage > 0 ? `يحتوي على ${usage} منتج` : 'قسم فارغ (جاهز للحذف)'}
                  </div>
                </div>

                {confirmDeleteId === cat.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(cat.id, title)}
                      disabled={deletingId === cat.id}
                    >
                      {deletingId === cat.id ? '...' : 'تأكيد'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={deletingId === cat.id}
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '38px', height: '38px', color: '#dc2626', flexShrink: 0 }}
                    onClick={() => setConfirmDeleteId(cat.id)}
                    title="حذف هذا القسم"
                    aria-label={`حذف قسم ${title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
