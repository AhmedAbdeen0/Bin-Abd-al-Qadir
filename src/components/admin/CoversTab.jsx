import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Upload, Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';

export const CoversTab = () => {
  const { covers, saveCover, deleteCover } = useStore();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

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

    const currentOrder = current.order ?? index;
    const targetOrder = target.order ?? targetIndex;

    await saveCover({ ...current, order: targetOrder });
    await saveCover({ ...target, order: currentOrder });
  };

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteCover(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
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
          <label>العنوان الرئيسي للبنر</label>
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
            <div className="admin-cover-body">
              {cover.img && (
                <img
                  src={cover.img}
                  alt=""
                  className="admin-cover-thumb"
                />
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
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

            <div className="admin-cover-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleToggleActive(cover)}
              >
                {cover.active ? <EyeOff size={14} /> : <Eye size={14} />}
                {cover.active ? 'إيقاف' : 'تفعيل'}
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleMove(idx, 'up')}
                disabled={idx === 0}
                title="تحريك لأعلى"
              >
                <ArrowUp size={14} />
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleMove(idx, 'down')}
                disabled={idx === sortedCovers.length - 1}
                title="تحريك لأسفل"
              >
                <ArrowDown size={14} />
              </button>

              {confirmDeleteId === cover.id ? (
                <div className="admin-cover-del" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleConfirmDelete(cover.id)}
                    disabled={deletingId === cover.id}
                  >
                    <Trash2 size={14} />
                    {deletingId === cover.id ? 'جاري الحذف...' : 'تأكيد الحذف'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmDeleteId(null)}
                    disabled={deletingId === cover.id}
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger btn-sm admin-cover-del"
                  onClick={() => setConfirmDeleteId(cover.id)}
                >
                  <Trash2 size={14} />
                  حذف
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
