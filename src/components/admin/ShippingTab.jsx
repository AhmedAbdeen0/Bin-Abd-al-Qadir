import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { DELIVERY_ZONES, FREE_SHIPPING_THRESHOLD, formatMoney } from '../../services/api';
import { Truck, RotateCcw, Check, Info, Plus, Trash2, MapPin, RefreshCw } from 'lucide-react';

const PRESET_THRESHOLDS = [250, 500, 750, 1000];

export const ShippingTab = () => {
  const {
    shippingSettings,
    deliveryZones,
    saveShippingSettings,
    resetShippingSettings,
    refreshDeliveryZones,
    addDeliveryZone,
    saveDeliveryZones,
    deleteDeliveryZone,
    seedDefaultDeliveryZones,
    showToast,
  } = useStore();

  const [enabled, setEnabled] = useState(shippingSettings?.freeShippingEnabled !== false);
  const [thresholdInput, setThresholdInput] = useState(
    String(shippingSettings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)
  );
  const [zoneDrafts, setZoneDrafts] = useState(() =>
    (deliveryZones || []).map((z) => ({ id: z.id || '', name: z.name, fee: String(z.fee) }))
  );
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('');
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState(null);
  const [isSavingThreshold, setIsSavingThreshold] = useState(false);
  const [isAddingZone, setIsAddingZone] = useState(false);
  const [isSavingZones, setIsSavingZones] = useState(false);
  const [deletingIdx, setDeletingIdx] = useState(null);
  const [isRefreshingZones, setIsRefreshingZones] = useState(false);
  const [isSeedingDefaults, setIsSeedingDefaults] = useState(false);

  const refreshRef = useRef(refreshDeliveryZones);
  refreshRef.current = refreshDeliveryZones;

  useEffect(() => {
    refreshRef.current?.().catch(() => {});
  }, []);

  useEffect(() => {
    setEnabled(shippingSettings?.freeShippingEnabled !== false);
    setThresholdInput(String(shippingSettings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD));
    setZoneDrafts((deliveryZones || []).map((z) => ({ id: z.id || '', name: z.name, fee: String(z.fee) })));
    setConfirmDeleteIdx(null);
  }, [shippingSettings, deliveryZones]);

  const parsedThreshold = Number(thresholdInput);
  const isValidThreshold = thresholdInput !== '' && Number.isFinite(parsedThreshold) && parsedThreshold >= 0;

  const handleSaveThreshold = async (e) => {
    e.preventDefault();
    if (enabled && !isValidThreshold) {
      showToast('اكتب مبلغ صحيح (0 أو أكبر) للحد الأدنى للتوصيل المجاني', 'error');
      return;
    }

    setIsSavingThreshold(true);
    try {
      await saveShippingSettings({
        freeShippingEnabled: enabled,
        freeShippingThreshold: isValidThreshold ? parsedThreshold : FREE_SHIPPING_THRESHOLD,
      });
    } finally {
      setIsSavingThreshold(false);
    }
  };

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

  const handleSeedDefaults = async () => {
    setIsSeedingDefaults(true);
    try {
      await seedDefaultDeliveryZones();
    } catch (err) {
      showToast(err?.message || 'تعذر إضافة بعض المراكز الافتراضية', 'error');
    } finally {
      setIsSeedingDefaults(false);
    }
  };

  const handleReset = async () => {
    await resetShippingSettings();
  };

  const hasMissingDefaults = DELIVERY_ZONES.some(
    (def) => !zoneDrafts.some((z) => z.name.trim().toLowerCase() === def.name.trim().toLowerCase())
  );

  const previewText = !enabled
    ? 'التوصيل المجاني متوقف حالياً (تُطبّق رسوم توصيل كل مركز، والاستلام من الفرع يظل مجانياً).'
    : isValidThreshold && parsedThreshold === 0
      ? 'التوصيل مجاني لجميع الطلبات بدون حد أدنى.'
      : isValidThreshold
        ? `الطلبات بقيمة ${formatMoney(parsedThreshold)} ج.م فأكثر تحصل على توصيل مجاني تلقائياً.`
        : 'أدخل رقماً صحيحاً لمعاينة رسالة التوصيل المجاني.';

  return (
    <div style={{ maxWidth: '720px' }}>
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
          إعدادات التوصيل وأسعار المراكز
        </h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleReset}
        >
          <RotateCcw size={14} />
          <span>استعادة الافتراضي</span>
        </button>
      </div>

      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        حدّد قيمة التوصيل المجاني، وعدّل سعر التوصيل لكل مركز أو أضف مراكز جديدة بسهولة.
      </p>

      <div
        className="kpi-card"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          marginBottom: '18px',
          background: 'var(--bg-accent)',
          fontSize: '13px',
          color: 'var(--ink-secondary)',
          lineHeight: 1.6,
        }}
      >
        <Info size={18} color="var(--gold-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          أسعار المراكز والمناطق مربوطة الآن بالسيرفر (<code>/api/Delivery</code>) وتظهر فوراً على أجهزة جميع العملاء. أما إعدادات حد التوصيل المجاني فلا تزال تُحفظ محلياً في المتصفح لعدم وجود Endpoint لها في الباك إند بعد.
        </span>
      </div>

      {/* 1. Free Shipping Threshold */}
      <form onSubmit={handleSaveThreshold} className="order-card" style={{ marginBottom: '22px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
          أولاً: حد التوصيل المجاني
        </h3>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '15px',
            fontWeight: 800,
            cursor: 'pointer',
            marginBottom: '16px',
          }}
        >
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--gold-primary)' }}
          />
          <span>تفعيل التوصيل المجاني للطلبات</span>
        </label>

        {enabled && (
          <div className="form-group">
            <label htmlFor="free-shipping-threshold">
              الحد الأدنى للطلب للحصول على توصيل مجاني (ج.م)
            </label>
            <input
              id="free-shipping-threshold"
              type="number"
              min="0"
              step="1"
              placeholder={String(FREE_SHIPPING_THRESHOLD)}
              value={thresholdInput}
              onChange={(e) => setThresholdInput(e.target.value)}
              required
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {PRESET_THRESHOLDS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`btn btn-sm ${Number(thresholdInput) === preset ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setThresholdInput(String(preset))}
                >
                  {preset} ج.م
                </button>
              ))}
              <button
                type="button"
                className={`btn btn-sm ${thresholdInput === '0' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setThresholdInput('0')}
              >
                مجاني دائماً (0)
              </button>
            </div>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-main)',
            border: '1px solid var(--border-subtle)',
            fontSize: '13.5px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            marginBottom: '16px',
          }}
        >
          <Truck size={18} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
          <span>{previewText}</span>
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSavingThreshold}>
          <Check size={16} />
          <span>{isSavingThreshold ? 'جاري الحفظ...' : 'حفظ حد التوصيل المجاني'}</span>
        </button>
      </form>

      {/* 2. Add New Zone */}
      <form onSubmit={handleAddZone} className="order-card" style={{ marginBottom: '22px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
          ثانياً: إضافة مركز أو منطقة توصيل جديدة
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

      {/* 3. Edit Existing Zone Prices */}
      <form onSubmit={handleSaveZones} className="order-card">
        <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800 }}>
            ثالثاً: أسعار التوصيل حسب المركز ({zoneDrafts.length})
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleRefreshZones}
              disabled={isRefreshingZones}
            >
              <RefreshCw size={14} />
              <span>{isRefreshingZones ? 'جاري التحديث...' : 'تحديث'}</span>
            </button>
            {hasMissingDefaults && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleSeedDefaults}
                disabled={isSeedingDefaults}
              >
                <Plus size={14} />
                <span>{isSeedingDefaults ? 'جاري الإضافة...' : 'إضافة مراكز سوهاج الافتراضية'}</span>
              </button>
            )}
            <button type="submit" className="btn btn-primary btn-sm" disabled={isSavingZones || zoneDrafts.length === 0}>
              <Check size={15} />
              <span>{isSavingZones ? 'جاري الحفظ...' : 'حفظ أسعار المراكز'}</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {zoneDrafts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--ink-muted)', fontSize: '14px' }}>
              لا توجد مراكز توصيل مسجلة على السيرفر حالياً. أضف مركزاً جديداً أو اضغط "إضافة مراكز سوهاج الافتراضية".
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
