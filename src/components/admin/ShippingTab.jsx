import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatMoney } from '../../services/api';
import { Truck, RotateCcw, Check, Info } from 'lucide-react';

const PRESET_THRESHOLDS = [250, 500, 750, 1000];

export const ShippingTab = () => {
  const {
    shippingSettings,
    deliveryZones,
    saveShippingSettings,
    resetShippingSettings,
    showToast,
  } = useStore();

  const [enabled, setEnabled] = useState(shippingSettings?.freeShippingEnabled !== false);
  const [thresholdInput, setThresholdInput] = useState(
    String(shippingSettings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEnabled(shippingSettings?.freeShippingEnabled !== false);
    setThresholdInput(String(shippingSettings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD));
  }, [shippingSettings]);

  const parsedThreshold = Number(thresholdInput);
  const isValidThreshold = thresholdInput !== '' && Number.isFinite(parsedThreshold) && parsedThreshold >= 0;

  const handleSave = async (e) => {
    e.preventDefault();
    if (enabled && !isValidThreshold) {
      showToast('اكتب مبلغ صحيح (0 أو أكبر) للحد الأدنى للتوصيل المجاني', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await saveShippingSettings({
        freeShippingEnabled: enabled,
        freeShippingThreshold: isValidThreshold ? parsedThreshold : FREE_SHIPPING_THRESHOLD,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    await resetShippingSettings();
  };

  const previewText = !enabled
    ? 'التوصيل المجاني متوقف حالياً (تُطبّق رسوم توصيل كل منطقة، والاستلام من الفرع يظل مجانياً).'
    : isValidThreshold && parsedThreshold === 0
      ? 'التوصيل مجاني لجميع الطلبات بدون حد أدنى.'
      : isValidThreshold
        ? `الطلبات بقيمة ${formatMoney(parsedThreshold)} ج.م فأكثر تحصل على توصيل مجاني تلقائياً.`
        : 'أدخل رقماً صحيحاً لمعاينة رسالة التوصيل المجاني.';

  return (
    <div style={{ maxWidth: '680px' }}>
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
          إعدادات التوصيل المجاني
        </h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleReset}
        >
          <RotateCcw size={14} />
          <span>استعادة الافتراضي ({FREE_SHIPPING_THRESHOLD} ج.م)</span>
        </button>
      </div>

      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
        حدّد قيمة الطلب التي يحصل عندها العميل على توصيل مجاني في السلة وإتمام الطلب، أو أوقف التوصيل المجاني بالكامل.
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
          ملاحظة: يتم حفظ هذا الإعداد حالياً في المتصفح (localStorage) على هذا الجهاز لعدم وجود Endpoint للإعدادات في السيرفر بعد. لتعميم التعديل على أجهزة كل العملاء، يلزم ربطه بـ Endpoint في الباك إند.
        </span>
      </div>

      <form onSubmit={handleSave} className="order-card" style={{ marginBottom: '22px' }}>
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

        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          <Check size={16} />
          <span>{isSaving ? 'جاري الحفظ...' : 'حفظ إعدادات التوصيل'}</span>
        </button>
      </form>

      <div className="order-card">
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
          رسوم التوصيل الحالية حسب المنطقة
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '8px' }}>
          {deliveryZones.map((zone) => (
            <div
              key={zone.name}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-main)',
                border: '1px solid var(--border-subtle)',
                fontSize: '13px',
              }}
            >
              <span style={{ fontWeight: 700 }}>{zone.name}</span>
              <span style={{ color: zone.fee === 0 ? '#166534' : 'var(--gold-primary)', fontWeight: 800 }}>
                {zone.fee === 0 ? 'مجاناً' : `${zone.fee} ج.م`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
