import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  getDeliveryFee,
  formatMoney,
  normalizeDigits,
  buildOrderWhatsAppText,
  toEgyptWhatsAppUrl,
  STORE_WHATSAPP_NUMBER,
} from '../services/api';
import { X, CheckCircle2, MessageCircle, Truck } from 'lucide-react';

export const CheckoutModal = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartTotal,
    deliveryZones,
    customer,
    savedAddress,
    placeOrder,
    setIsMyOrdersOpen,
    setIsAuthOpen,
    setAuthDefaultMode,
    setPendingCheckoutAfterAuth,
  } = useStore();

  const zones = Array.isArray(deliveryZones) ? deliveryZones : [];
  const defaultZoneName = zones[0]?.name || '';

  const normalizeSavedGov = (savedGov) => {
    if (!savedGov) return defaultZoneName;
    if (zones.some((z) => z.name === savedGov)) return savedGov;
    if (savedGov === 'سوهاج') {
      const sohagMatch = zones.find((z) => /سوهاج|sohag/i.test(z.name));
      return sohagMatch ? sohagMatch.name : defaultZoneName;
    }
    return defaultZoneName;
  };

  const initialCustomerName = savedAddress?.name || (customer?.name && customer.name !== 'عميل' ? customer.name : '');
  const [name, setName] = useState(initialCustomerName);
  const [phone, setPhone] = useState(savedAddress?.phone || customer?.phone || '');
  const [gov, setGov] = useState(() => normalizeSavedGov(savedAddress?.gov));
  const [addr, setAddr] = useState(savedAddress?.addr || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [fallbackOrder, setFallbackOrder] = useState(null);
  const [usedSavedAddress, setUsedSavedAddress] = useState(false);

  const selectedZone = zones.find((z) => z.name === gov) || null;
  const isPickup = selectedZone?.fee === 0 || gov.includes('استلام من الفرع');
  const shippingFee = getDeliveryFee(gov, zones);
  const finalTotal = cartTotal + shippingFee;
  const hasCustomSavedGov = gov && zones.length > 0 && !zones.some((z) => z.name === gov);

  useEffect(() => {
    if (zones.length === 0) return;
    if (!zones.some((z) => z.name === gov)) {
      setGov(normalizeSavedGov(savedAddress?.gov));
    }
  }, [zones, gov, savedAddress?.gov]);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    let filledFromSaved = false;
    if (!name) {
      const nextName = savedAddress?.name || (customer?.name && customer.name !== 'عميل' ? customer.name : '');
      if (nextName) setName(nextName);
    }
    if (!phone) {
      const nextPhone = savedAddress?.phone || customer?.phone || '';
      if (nextPhone) {
        setPhone(nextPhone);
        if (savedAddress?.phone) filledFromSaved = true;
      }
    }
    if (!addr && savedAddress?.addr) {
      setAddr(savedAddress.addr);
      filledFromSaved = true;
    }
    if (savedAddress?.gov && gov === defaultZoneName) {
      setGov(normalizeSavedGov(savedAddress.gov));
    }
    if (filledFromSaved || (savedAddress?.addr && addr === savedAddress.addr)) {
      setUsedSavedAddress(true);
    }
  }, [isCheckoutOpen, customer?.name, customer?.phone, savedAddress]);

  if (!isCheckoutOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFallbackOrder(null);

    const trimmedName = name.trim();
    const trimmedPhone = normalizeDigits(phone).replace(/\D/g, '');
    const trimmedGov = gov.trim();
    const trimmedAddr = isPickup && !addr.trim() ? 'استلام من الفرع' : addr.trim();

    if (!trimmedName) {
      setError('يرجى كتابة الاسم بالكامل');
      return;
    }
    if (!/^01\d{9}$/.test(trimmedPhone)) {
      setError('يرجى كتابة رقم موبايل مصري صحيح مكون من 11 رقم (01xxxxxxxxx)');
      return;
    }
    if (!trimmedGov) {
      setError('يرجى اختيار المركز أو طريقة الاستلام');
      return;
    }
    if (!trimmedAddr) {
      setError('يرجى كتابة العنوان بالتفصيل لضمان سرعة التوصيل');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedZone = zones.find((z) => z.name === trimmedGov);
      const order = await placeOrder({
        name: trimmedName,
        phone: trimmedPhone,
        gov: trimmedGov,
        deliveryId: selectedZone?.id || '',
        addr: trimmedAddr,
        note: note.trim(),
        shippingFee,
      });
      setConfirmedOrder(order);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء إتمام الطلب، يمكنك إعادة المحاولة أو إرسال الطلب عبر واتساب');
      setFallbackOrder({
        name: trimmedName,
        phone: trimmedPhone,
        gov: trimmedGov,
        addr: trimmedAddr,
        note: note.trim(),
        items: cart,
        subtotal: cartTotal,
        shippingFee,
        hasShippingInfo: true,
        total: finalTotal,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setConfirmedOrder(null);
    setFallbackOrder(null);
  };

  const getWhatsAppLink = (order) =>
    toEgyptWhatsAppUrl(STORE_WHATSAPP_NUMBER, buildOrderWhatsAppText(order));

  return (
    <>
      <div className="modal-overlay" onClick={handleClose} />
      <div className="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        {/* Header */}
        <div className="modal-header">
          <h3 id="checkout-title">
            {confirmedOrder ? 'تم استلام طلبك بنجاح!' : 'إتمام الطلب والتوصيل'}
          </h3>
          <button className="drawer-close" onClick={handleClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        {confirmedOrder ? (
          /* Confirmation Success Screen */
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <CheckCircle2 size={58} color="#166534" style={{ margin: '0 auto 14px' }} />
            <h4 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--gold-primary)', marginBottom: '8px' }}>
              شكراً لك يا {confirmedOrder.name}!
            </h4>
            <p style={{ fontSize: '15px', color: 'var(--ink-secondary)', marginBottom: '16px' }}>
              رقم طلبك هو: <strong style={{ color: 'var(--ink-primary)' }}>{confirmedOrder.displayId || confirmedOrder.id}</strong>
              <br />
              الإجمالي: <strong>{confirmedOrder.total} ج.م</strong>{' '}
              ({Number(confirmedOrder.shippingFee) > 0 ? `شامل ${confirmedOrder.shippingFee} ج.م توصيل • ` : 'توصيل مجاني • '}
              الدفع عند الاستلام).
            </p>

            <div
              style={{
                background: 'var(--bg-accent)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px',
                fontSize: '13px',
                color: 'var(--ink-secondary)',
                lineHeight: '1.6',
              }}
            >
              سيتم التواصل معك على الرقم <strong>{confirmedOrder.phone}</strong> لتأكيد الطلب وتحديد موعد التسليم بدقة. تقدر تتابع حالة طلبك من قسم «طلباتي» في الموقع.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  handleClose();
                  setIsMyOrdersOpen(true);
                }}
              >
                متابعة طلبي
              </button>

              <button className="btn btn-outline" onClick={handleClose}>
                العودة للتسوق
              </button>
            </div>
          </div>
        ) : (
          /* Order Form */
          <form onSubmit={handleSubmit}>
            {!customer && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  background: 'rgba(219, 139, 58, 0.1)',
                  border: '1px solid rgba(219, 139, 58, 0.35)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '9px 12px',
                  marginBottom: '12px',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                  تطلب الآن كضيف (بدون حساب)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setPendingCheckoutAfterAuth(true);
                    setAuthDefaultMode('login');
                    setIsAuthOpen(true);
                  }}
                  style={{
                    color: 'var(--gold-primary)',
                    fontWeight: 800,
                    textDecoration: 'underline',
                    whiteSpace: 'nowrap',
                  }}
                >
                  عندك حساب؟ دخول
                </button>
              </div>
            )}

            {/* Items Summary preview */}
            <div
              style={{
                background: 'var(--bg-accent)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '16px',
                fontSize: '13px',
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: '6px' }}>ملخص الأصناف في السلة:</div>
              {cart.map((i) => (
                <div key={i.key} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '3px' }}>
                  <span>
                    {i.name} {i.variant ? `(${i.variant})` : ''} {i.roast ? `• تحميص ${i.roast}` : ''}{' '}
                    {i.grind ? `• ${i.grind}` : ''} - {i.weight} × {i.qty}
                  </span>
                  <strong style={{ whiteSpace: 'nowrap' }}>{i.price * i.qty} ج</strong>
                </div>
              ))}
              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  marginTop: '8px',
                  paddingTop: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span>مجموع الأصناف:</span>
                <span>{cartTotal} ج.م</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: shippingFee === 0 ? '#166534' : 'var(--ink-secondary)',
                  fontWeight: shippingFee === 0 ? 700 : 500,
                  marginTop: '3px',
                }}
              >
                <span>التوصيل ({gov}):</span>
                <span>{shippingFee === 0 ? 'مجاني' : `${shippingFee} ج.م`}</span>
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  marginTop: '6px',
                  paddingTop: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 900,
                  fontSize: '15px',
                  color: 'var(--gold-primary)',
                }}
              >
                <span>الإجمالي المستحق:</span>
                <span>{finalTotal} ج.م</span>
              </div>
            </div>

            {usedSavedAddress && (
              <div
                style={{
                  background: 'rgba(22, 101, 52, 0.08)',
                  color: '#166534',
                  border: '1px solid rgba(22, 101, 52, 0.18)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  marginBottom: '14px',
                }}
              >
                تم تعبئة بيانات التوصيل المحفوظة من طلبك السابق (يمكنك تعديلها لو حابب).
              </div>
            )}

            <div className="form-group">
              <label htmlFor="fn">الاسم ثلاثي *</label>
              <input
                id="fn"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اكتب اسمك الكريم"
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="fp">رقم الموبايل *</label>
              <input
                id="fp"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                autoComplete="tel"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="fg">المركز / منطقة التوصيل *</label>
              <select
                id="fg"
                value={gov}
                onChange={(e) => setGov(e.target.value)}
                required
                disabled={zones.length === 0}
              >
                {zones.length === 0 && (
                  <option value="">لا توجد مناطق توصيل متاحة من السيرفر</option>
                )}
                {hasCustomSavedGov && (
                  <option value={gov}>{gov}</option>
                )}
                {zones.map((z) => (
                  <option key={z.id || z.name} value={z.name}>
                    {z.fee === 0
                      ? `${z.name} (مجاناً)`
                      : `${z.name} (+${z.fee} ج.م توصيل)`}
                  </option>
                ))}
              </select>
            </div>

            {!isPickup && (
              <div className="form-group">
                <label htmlFor="fa">العنوان بالتفصيل *</label>
                <textarea
                  id="fa"
                  rows="2"
                  value={addr}
                  onChange={(e) => setAddr(e.target.value)}
                  placeholder="اسم الشارع، رقم العمارة أو علامة مميزة"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="fo">ملاحظات التحميص أو الطلب (اختياري)</label>
              <input
                id="fo"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثال: حبهان زيادة، توصيل بعد الساعة 5"
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: isPickup || shippingFee === 0 ? '#166534' : 'var(--ink-secondary)',
                fontWeight: isPickup || shippingFee === 0 ? 700 : 500,
                margin: '12px 0 16px',
              }}
            >
              <Truck size={18} color="#db8b3a" style={{ flexShrink: 0 }} />
              <span>
                {zones.length === 0
                  ? 'تعذر تحميل مناطق التوصيل من السيرفر حالياً.'
                  : isPickup || shippingFee === 0
                    ? 'الاستلام مجاناً — الدفع عند الاستلام.'
                    : 'الدفع عند الاستلام • تُحتسب رسوم التوصيل حسب المنطقة المختارة.'}
              </span>
            </div>

            {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

            {fallbackOrder && (
              <a
                href={getWhatsAppLink(fallbackOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ width: '100%', textDecoration: 'none', marginBottom: '10px' }}
              >
                <MessageCircle size={17} color="#166534" />
                <span>إرسال هذا الطلب عبر واتساب كبديل</span>
              </a>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: '16px' }}
              disabled={isSubmitting || zones.length === 0}
            >
              {isSubmitting ? 'جاري إرسال الطلب...' : `تأكيد وإرسال الطلب (${finalTotal} ج.م)`}
            </button>
          </form>
        )}
      </div>
    </>
  );
};
