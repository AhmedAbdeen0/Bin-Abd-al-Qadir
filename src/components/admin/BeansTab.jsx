import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Plus, Trash2, Coffee } from 'lucide-react';

export const BeansTab = () => {
  const { beans, products, saveBean, deleteBean } = useStore();
  const [newBeanName, setNewBeanName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = newBeanName.trim();
    if (!trimmed) return;

    setIsSaving(true);
    try {
      await saveBean({ name: trimmed });
      setNewBeanName('');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteBean(id);
    setConfirmDeleteId(null);
  };

  // Count how many products use this bean
  const getUsageCount = (beanName) => {
    return products.filter((p) => (p.beans || []).includes(beanName)).length;
  };

  return (
    <div style={{ maxWidth: '680px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '16px' }}>
        أنواع ومصادر حبوب البن
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        هذه الأنواع تظهر في اختيارات التوليفات والخلطات الخاصة بمنتجات بن عبدالقادر.
      </p>

      {/* Add New Bean Form */}
      <form onSubmit={handleAdd} className="order-card" style={{ marginBottom: '22px' }}>
        <label htmlFor="bname" style={{ display: 'block', fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>
          إضافة نوع أو محصول بن جديد
        </label>
        <div className="admin-inline-add">
          <input
            id="bname"
            type="text"
            placeholder="مثال: كوستاريكي، كيني، رواندي..."
            value={newBeanName}
            onChange={(e) => setNewBeanName(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            <Plus size={16} />
            إضافة
          </button>
        </div>
      </form>

      {/* Beans List Grid */}
      <div className="admin-beans-grid">
        {beans.map((bean) => {
          const usage = getUsageCount(bean.name);
          return (
            <div
              key={bean.id}
              className="order-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                margin: '0',
                minWidth: 0,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <strong style={{ fontSize: '15px', color: 'var(--ink-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Coffee size={15} color="#db8b3a" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{bean.name}</span>
                </strong>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  مستخدم في {usage} منتج
                </div>
              </div>

              {confirmDeleteId === bean.id ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(bean.id)}
                  >
                    تأكيد
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmDeleteId(null)}
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-icon"
                  style={{ width: '38px', height: '38px', color: '#dc2626', flexShrink: 0 }}
                  onClick={() => setConfirmDeleteId(bean.id)}
                  title="حذف هذا النوع"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
