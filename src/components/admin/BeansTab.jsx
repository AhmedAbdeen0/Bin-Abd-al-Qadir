import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Plus, Trash2, Coffee } from 'lucide-react';

export const BeansTab = () => {
  const { beans, products, saveBean, deleteBean } = useStore();
  const [newBeanName, setNewBeanName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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

  const handleDelete = async (id, name) => {
    if (window.confirm(`هل أنت متأكد من حذف نوع البن "${name}"؟`)) {
      await deleteBean(id);
    }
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
        <div style={{ display: 'flex', gap: '8px' }}>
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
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
                padding: '12px 16px',
                margin: '0',
              }}
            >
              <div>
                <strong style={{ fontSize: '16px', color: 'var(--ink-primary)' }}>
                  <Coffee size={15} color="#db8b3a" style={{ marginLeft: '6px', verticalAlign: 'middle' }} />
                  {bean.name}
                </strong>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  مستخدم في {usage} منتج
                </div>
              </div>

              <button
                className="btn-icon"
                style={{ width: '32px', height: '32px', color: '#dc2626' }}
                onClick={() => handleDelete(bean.id, bean.name)}
                title="حذف هذا النوع"
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
