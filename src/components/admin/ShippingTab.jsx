import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Check, Plus, Trash2, MapPin, RefreshCw } from 'lucide-react';

export const ShippingTab = () => {
  const {
    deliveryZones,
    refreshDeliveryZones,
    addDeliveryZone,
    saveDeliveryZones,
    deleteDeliveryZone,
    showToast,
  } = useStore();

  const [zoneDrafts, setZoneDrafts] = useState(() =>
    (deliveryZones || []).map((z) => ({ id: z.id || '', name: z.name, fee: String(z.fee) }))
  );
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('');
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState(null);
  const [isAddingZone, setIsAddingZone] = useState(false);
  const [isSavingZones, setIsSavingZones] = useState(false);
  const [deletingIdx, setDeletingIdx] = useState(null);
  const [isRefreshingZones, setIsRefreshingZones] = useState(false);

  const refreshRef = useRef(refreshDeliveryZones);
  refreshRef.current = refreshDeliveryZones;

  useEffect(() => {
    refreshRef.current?.().catch(() => {});
  }, []);

  useEffect(() => {
    setZoneDrafts((deliveryZones || []).map((z) => ({ id: z.id || '', name: z.name, fee: String(z.fee) })));
    setConfirmDeleteIdx(null);
  }, [deliveryZones]);

  const handleZoneChange = (index, field, value) => {
    setZoneDrafts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveZones = async (e) => {
    e.preventDefault();
    const cleaned = [];
    const seen = new Set();

    for (const item of zoneDrafts) {
      const cleanName = item.name.trim();
      const numFee = Number(item.fee);
      if (!cleanName) {
        showToast('لا يمكن ترك اسم المركز فارغاً', 'error');
        return;
      }
      if (item.fee === '' || !Number.isFinite(numFee) || numFee < 0) {
        showToast(`اكتب سعر توصيل صحيح للمركز "${cleanName}" (0 أو أكبر)`, 'error');
        return;
      }
      const dedupeKey = cleanName.toLowerCase();
      if (seen.has(dedupeKey)) {
        showToast(`اسم المركز "${cleanName}" مكرر`, 'error');
        return;
      }
      seen.add(dedupeKey);
      cleaned.push({ ...(item.id ? { id: item.id } : {}), name: cleanName, fee: numFee });
    }

    if (cleaned.length === 0) {
      showToast('يجب وجود منطقة توصيل واحدة على الأقل', 'error');
      return;
    }

    setIsSavingZones(true);
    try {
      await saveDeliveryZones(cleaned);
    } catch (err) {
      showToast(err?.message || 'تعذر حفظ أسعار المراكز في السيرفر', 'error');
    } finally {
      setIsSavingZones(false);
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    const cleanName = newZoneName.trim();
    const numFee = Number(newZoneFee);

    if (!cleanName) {
      showToast('اكتب اسم المركز أو المنطقة', 'error');
      return;
    }
    if (newZoneFee === '' || !Number.isFinite(numFee) || numFee < 0) {
      showToast('اكتب سعر توصيل صحيح (0 أو أكبر)', 'error');
      return;
    }
    if (zoneDrafts.some((z) => z.name.trim().toLowerCase() === cleanName.toLowerCase())) {
      showToast('هذا المركز موجود بالفعل', 'error');
      return;
    }

    setIsAddingZone(true);
    try {
      await addDeliveryZone({ name: cleanName, fee: numFee });
      setNewZoneName('');
      setNewZoneFee('');
    } catch (err) {
      showToast(err?.message || 'تعذر إضافة المركز إلى السيرفر', 'error');
    } finally {
      setIsAddingZone(false);
    }
  };

  const handleDeleteZone = async (indexToRemove) => {
    if (zoneDrafts.length <= 1) {
      showToast('لا يمكن حذف آخر منطقة توصيل', 'error');
      setConfirmDeleteIdx(null);
      return;
    }
    const target = zoneDrafts[indexToRemove];
    setDeletingIdx(indexToRemove);
    try {
      await deleteDeliveryZone(target);
      setConfirmDeleteIdx(null);
    } catch (err) {
      showToast(err?.message || 'تعذر حذف المركز من السيرفر', 'error');
    } finally {
      setDeletingIdx(null);
    }
  };

  const handleRefreshZones = async () => {
    setIsRefreshingZones(true);
    try {
      const zones = await refreshDeliveryZones();
      if (zones) {
        showToast('تم تحديث قائمة المراكز من السيرفر');
      } else {
        showToast('تعذر الاتصال بالسيرفر لتحديث المراكز', 'error');
      }
    } finally {
      setIsRefreshingZones(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px' }}>
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
          مناطق وأسعار التوصيل
        </h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleRefreshZones}
          disabled={isRefreshingZones}
        >
          <RefreshCw size={14} />
          <span>{isRefreshingZones ? 'جاري التحديث...' : 'تحديث من السيرفر'}</span>
        </button>
      </div>

      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        أضف أو عدّل أسعار التوصيل لكل مركز ومنطقة. يتم الحفظ والمزامنة مباشرة عبر السيرفر لجميع العملاء.
      </p>

      {/* 1. Add New Zone */}
      <form onSubmit={handleAddZone} className="order-card" style={{ marginBottom: '22px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
          إضافة مركز أو منطقة توصيل جديدة
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0, flex: '1 1 200px' }}>
            <label htmlFor="new-zone-name">اسم المركز / المنطقة</label>
            <input
              id="new-zone-name"
              type="text"
              placeholder="مثال: الكوامل، جزيرة شندويل..."
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0, width: '130px' }}>
            <label htmlFor="new-zone-fee">السعر (ج.م)</label>
            <input
              id="new-zone-fee"
              type="number"
              min="0"
              step="1"
              placeholder="35"
              value={newZoneFee}
              onChange={(e) => setNewZoneFee(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: '42px' }} disabled={isAddingZone}>
            <Plus size={16} />
            {isAddingZone ? 'جاري الإضافة...' : 'إضافة'}
          </button>
        </div>
      </form>

      {/* 2. Edit Existing Zone Prices */}
      <form onSubmit={handleSaveZones} className="order-card">
        <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800 }}>
            أسعار التوصيل حسب المركز ({zoneDrafts.length})
          </h3>
          <button type="submit" className="btn btn-primary btn-sm" disabled={isSavingZones || zoneDrafts.length === 0}>
            <Check size={15} />
            <span>{isSavingZones ? 'جاري الحفظ...' : 'حفظ أسعار المراكز'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {zoneDrafts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--ink-muted)', fontSize: '14px' }}>
              لا توجد مراكز توصيل مسجلة على السيرفر حالياً. أضف مركزاً جديداً من النموذج بالأعلى.
            </div>
          ) : zoneDrafts.map((zone, idx) => (
            <div
              key={zone.id || `${zone.name}-${idx}`}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-main)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <MapPin size={16} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                aria-label={`اسم المركز ${zone.name}`}
                value={zone.name}
                onChange={(e) => handleZoneChange(idx, 'name', e.target.value)}
                style={{ flex: '1 1 180px', minWidth: '140px' }}
                required
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  aria-label={`سعر التوصيل لـ ${zone.name}`}
                  value={zone.fee}
                  onChange={(e) => handleZoneChange(idx, 'fee', e.target.value)}
                  style={{ width: '92px', textAlign: 'center', fontWeight: 700 }}
                  required
                />
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  ج.م
                </span>
              </div>

              {confirmDeleteIdx === idx ? (
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: '#dc2626', color: '#fff' }}
                    onClick={() => handleDeleteZone(idx)}
                    disabled={deletingIdx === idx}
                  >
                    {deletingIdx === idx ? '...' : 'حذف'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmDeleteIdx(null)}
                    disabled={deletingIdx === idx}
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-icon"
                  style={{ width: '34px', height: '34px', color: '#dc2626' }}
                  onClick={() => setConfirmDeleteIdx(idx)}
                  title="حذف المركز"
                  aria-label={`حذف ${zone.name}`}
                  disabled={zoneDrafts.length <= 1}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: '16px' }}>
          <button type="submit" className="btn btn-primary" disabled={isSavingZones || zoneDrafts.length === 0}>
            <Check size={16} />
            <span>{isSavingZones ? 'جاري الحفظ...' : 'حفظ أسعار المراكز'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
