import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { X, CheckCircle2, MessageCircle, Phone, Truck } from 'lucide-react';

export const CheckoutModal = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartTotal,
    customer,
    savedAddress,
    placeOrder,
  } = useStore();

  const initialCustomerName = savedAddress?.name || (customer?.name && customer.name !== 'عميل' ? customer.name : '');
  const [name, setName] = useState(initialCustomerName);
  const [phone, setPhone] = useState(savedAddress?.phone || customer?.phone || '');
  const [gov, setGov] = useState(savedAddress?.gov || 'سوهاج');
  const [addr, setAddr] = useState(savedAddress?.addr || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [usedSavedAddress, setUsedSavedAddress] = useState(false);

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
    if (savedAddress?.gov && gov === 'سوهاج') {
      setGov(savedAddress.gov);
    }
    if (filledFromSaved || (savedAddress?.addr && addr === savedAddress.addr)) {
      setUsedSavedAddress(true);
    }
  }, [isCheckoutOpen, customer?.name, customer?.phone, savedAddress]);

  if (!isCheckoutOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedGov = gov.trim();
    const trimmedAddr = addr.trim();

    if (!trimmedName) {
      setError('يرجى كتابة الاسم بالكامل');
      return;
    }
    if (!/^01\d{9}$/.test(trimmedPhone)) {
      setError('يرجى كتابة رقم موبايل مصري صحيح مكون من 11 رقم (01xxxxxxxxx)');
      return;
    }
    if (!trimmedGov) {
      setError('يرجى إدخال المحافظة أو المركز');
      return;
    }
    if (!trimmedAddr) {
      setError('يرجى كتابة العنوان بالتفصيل لضمان سرعة التوصيل');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await placeOrder({
        name: trimmedName,
        phone: trimmedPhone,
        gov: trimmedGov,
        addr: trimmedAddr,
        note: note.trim(),
      });
      setConfirmedOrder(order);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء إتمام الطلب، يرجى المحاولة ثانية');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setConfirmedOrder(null);
  };

  // WhatsApp link generator
  const getWhatsAppLink = (order) => {
    const itemsText = order.items
      .map((i) => `• ${i.name} ${i.variant ? `(${i.variant})` : ''} ${i.roast ? `(تحميص ${i.roast})` : ''} [${i.weight}] × ${i.qty}`)
      .join('\n');
    const msg = `طلب جديد من موقع بن عبدالقادر:
رقم الطلب: ${order.id}
الاسم: ${order.name}
الموبايل: ${order.phone}
العنوان: ${order.gov} - ${order.addr}
${order.note ? `ملاحظات: ${order.note}\n` : ''}
الأصناف:
${itemsText}

الإجمالي المطلوب: ${order.total} ج.م (الدفع عند الاستلام)`;

    return `https://wa.me/201043494556?text=${encodeURIComponent(msg)}`;
  };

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
              رقم طلبك هو: <strong style={{ color: 'var(--ink-primary)' }}>{confirmedOrder.id}</strong>
              <br />
              الإجمالي: <strong>{confirmedOrder.total} ج.م</strong> (الدفع عند الاستلام).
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
              سيتم التواصل معك على الرقم <strong>{confirmedOrder.phone}</strong> لتأكيد الطلب وتحديد موعد التسليم بدقة.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a
                href={getWhatsAppLink(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%', textDecoration: 'none' }}
              >
                <MessageCircle size={18} />
                تأكيد ومتابعة الطلب على واتساب
              </a>

              <button className="btn btn-outline" onClick={handleClose}>
                العودة للتسوق
              </button>
            </div>
          </div>
        ) : (
          /* Order Form */
          <form onSubmit={handleSubmit}>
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
                <div key={i.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span>
                    {i.name} {i.variant ? `(${i.variant})` : ''} {i.roast ? `• تحميص ${i.roast}` : ''} - {i.weight} × {i.qty}
                  </span>
                  <strong>{i.price * i.qty} ج</strong>
                </div>
              ))}
              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  marginTop: '8px',
                  paddingTop: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 900,
                  fontSize: '15px',
                  color: 'var(--gold-primary)',
                }}
              >
                <span>الإجمالي:</span>
                <span>{cartTotal} ج.م</span>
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
              <label htmlFor="fg">المحافظة / المركز *</label>
              <input
                id="fg"
                type="text"
                value={gov}
                onChange={(e) => setGov(e.target.value)}
                placeholder="سوهاج، طما، طهطا، أخميم، إلخ"
                required
              />
            </div>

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

            <div className="form-group">
              <label htmlFor="fo">ملاحظات التحميص أو الطحن (اختياري)</label>
              <input
                id="fo"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثال: حبوب غير مطحونة، طحن إسبريسو خشن، حبهان زيادة"
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: 'var(--ink-secondary)',
                margin: '12px 0 16px',
              }}
            >
              <Truck size={18} color="#db8b3a" />
              <span>الدفع عند الاستلام. مصاريف الشحن يتم تأكيدها تليفونياً.</span>
            </div>

            {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: '16px' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'جاري إرسال الطلب...' : 'تأكيد وإرسال الطلب'}
            </button>
          </form>
        )}
      </div>
    </>
  );
};
