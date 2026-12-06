import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Upload, Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';

export const CoversTab = () => {
  const { covers, saveCover, deleteCover } = useStore();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const sortedCovers = [...covers].sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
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

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title && !image) return;

    setIsUploading(true);
    try {
      await saveCover({
        title: title.trim(),
        subtitle: subtitle.trim(),
        img: image,
        active: true,
        order: covers.length,
      });

      setTitle('');
      setSubtitle('');
      setImage('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleActive = async (cover) => {
    await saveCover({
      ...cover,
      active: !cover.active,
    });
  };

  const handleMove = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedCovers.length) return;

    const current = sortedCovers[index];
    const target = sortedCovers[targetIndex];

    const currentOrder = current.order || index;
    const targetOrder = target.order || targetIndex;

    await saveCover({ ...current, order: targetOrder });
    await saveCover({ ...target, order: currentOrder });
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`هل أنت متأكد من حذف صورة الغلاف "${title || 'المحددة'}"؟`)) {
      await deleteCover(id);
    }
  };

  return (
    <div style={{ maxWidth: '720px' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '16px' }}>
        صور وبنرات واجهة المتجر
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        يمكنك تفعيل أو إيقاف الصور والتحكم في ترتيب ظهورها في واجهة الموقع للمستخدمين.
      </p>

      {/* Add Cover Form */}
      <form onSubmit={handleAdd} className="order-card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>إضافة صورة غلاف جديدة</h3>

        <div className="form-group">
          <label>العنوان الرئيسي للبナー</label>
          <input
            type="text"
            placeholder="مثال: بن عبدالقادر ف الأصل حاضر"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>الوصف الفرعي (اختياري)</label>
          <input
            type="text"
            placeholder="مثال: توليفات خاصة وطحن مخصص لجميع الأذواق..."
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>الصورة (يفضل عرضية عالية الجودة)</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {image && (
            <img
              src={image}
              alt=""
              style={{
                width: '100%',
                maxHeight: '180px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-sm)',
                marginTop: '10px',
              }}
            />
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={isUploading}>
          <Plus size={16} />
          حفظ صورة الغلاف
        </button>
      </form>

      {/* Existing Covers List */}
      <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '14px' }}>
        الصور الحالية ({sortedCovers.length})
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {sortedCovers.map((cover, idx) => (
          <div key={cover.id} className="order-card" style={{ margin: '0' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              {cover.img && (
                <img
                  src={cover.img}
                  alt=""
                  style={{
                    width: '120px',
                    height: '70px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-sm)',
                  }}
                />
              )}

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '16px' }}>{cover.title || 'بدون عنوان'}</strong>
                  <span className={`badge ${cover.active ? 'badge-accepted' : 'badge-rejected'}`}>
                    {cover.active ? 'مفعلة في الواجهة' : 'متوقفة'}
                  </span>
                </div>
                {cover.subtitle && (
                  <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '4px' }}>
                    {cover.subtitle}
                  </p>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleToggleActive(cover)}
              >
                {cover.active ? <EyeOff size={14} /> : <Eye size={14} />}
                {cover.active ? 'إيقاف' : 'تفعيل'}
              </button>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleMove(idx, 'up')}
                disabled={idx === 0}
                title="تحريك لأعلى"
              >
                <ArrowUp size={14} />
              </button>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleMove(idx, 'down')}
                disabled={idx === sortedCovers.length - 1}
                title="تحريك لأسفل"
              >
                <ArrowDown size={14} />
              </button>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(cover.id, cover.title)}
                style={{ marginRight: 'auto' }}
              >
                <Trash2 size={14} />
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
