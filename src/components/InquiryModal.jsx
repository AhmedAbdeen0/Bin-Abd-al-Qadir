import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { api, normalizeDigits, toEgyptWhatsAppUrl, STORE_WHATSAPP_NUMBER } from '../services/api';
import { X, Send, MessageCircle, CheckCircle2 } from 'lucide-react';

export const InquiryModal = () => {
  const { isInquiryOpen, setIsInquiryOpen, customer, showToast } = useStore();

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  if (!isInquiryOpen) return null;

  const waLink = toEgyptWhatsAppUrl(
    STORE_WHATSAPP_NUMBER,
    `استفسار من موقع بن عبدالقادر:\nالاسم: ${name.trim() || 'عميل'}\nالموبايل: ${normalizeDigits(phone).trim() || ''}\nالرسالة: ${msg.trim()}`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedPhone = normalizeDigits(phone).replace(/\D/g, '');
    const trimmedMsg = msg.trim();

    if (!trimmedName || !trimmedPhone || !trimmedMsg) {
      setError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setIsSending(true);
    try {
      await api.sendInquiry({ name: trimmedName, phone: trimmedPhone, msg: trimmedMsg });
      setIsSent(true);
      showToast('تم تجهيز رسالتك لإرسالها عبر واتساب');
    } catch {
      setError('تعذر تجهيز الرسالة، يمكنك إرسالها مباشرة عبر واتساب.');
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setIsInquiryOpen(false);
    setIsSent(false);
  };

  return (
    <>
      <div className="modal-overlay" onClick={handleClose} />
      <div className="modal-sheet" role="dialog" aria-modal="true" style={{ maxWidth: '460px' }}>
        <div className="modal-header">
          <h3>استفسار أو تواصل معنا</h3>
          <button className="drawer-close" onClick={handleClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        {isSent ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CheckCircle2 size={50} color="#166534" style={{ margin: '0 auto 12px' }} />
            <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold-primary)', marginBottom: '8px' }}>
              رسالتك جاهزة للإرسال!
            </h4>
            <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px', lineHeight: 1.6 }}>
              اضغط الزر بالأسفل لإرسال استفسارك مباشرة إلى فريق بن عبدالقادر على واتساب والرد عليك فوراً.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%', textDecoration: 'none' }}
              >
                <MessageCircle size={16} />
                إرسال الاستفسار الآن عبر واتساب
              </a>
              <button className="btn btn-outline" onClick={handleClose} style={{ width: '100%' }}>
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="qn">الاسم الكريم *</label>
              <input
                id="qn"
                type="text"
                placeholder="اكتب اسمك"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="qp">رقم الموبايل *</label>
              <input
                id="qp"
                type="tel"
                inputMode="numeric"
                placeholder="01xxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="qm">رسالتك أو استفسارك *</label>
              <textarea
                id="qm"
                rows="4"
                placeholder="اكتب استفسارك عن التوليفات، الأسعار، أو عروض الجملة..."
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                required
              />
            </div>

            {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px' }}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={isSending}
              >
                <Send size={16} />
                {isSending ? 'جاري التجهيز...' : 'متابعة وإرسال عبر واتساب'}
              </button>

              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ width: '100%', textDecoration: 'none' }}
              >
                <MessageCircle size={16} color="#166534" />
                فتح محادثة واتساب مباشرة
              </a>
            </div>
          </form>
        )}
      </div>
    </>
  );
};
