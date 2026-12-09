import React from 'react';
import { Phone, MapPin, ExternalLink, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <>
      <footer className="app-footer">
        <div className="container">
          <h3 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--gold-primary)', marginBottom: '8px' }}>
            بن عبدالقادر - Coffee
          </h3>
          <p style={{ fontSize: '14px', maxWidth: '500px', margin: '0 auto 18px', opacity: 0.85 }}>
            أصل القهوة والتوليفات العريقة في صعيد مصر. نحمص بحب ونطحن بدقة لتقديم أرقى فنجان قهوة.
          </p>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '14px',
              marginBottom: '20px',
            }}
          >
            <p>
              <MapPin size={16} style={{ verticalAlign: 'middle', marginLeft: '6px', color: 'var(--gold-primary)' }} />
              <strong>الفرع الأول:</strong>{' '}
              <a
                href="https://www.google.com/maps/search/?api=1&query=%D9%85%D9%8A%D8%AF%D8%A7%D9%86+%D8%A7%D9%84%D8%B4%D9%87%D9%8A%D8%AF+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D9%85%D9%86%D8%B9%D9%85+%D8%B1%D9%8A%D8%A7%D8%B6+%D8%B3%D9%88%D9%87%D8%A7%D8%AC"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}
              >
                سوهاج، ميدان الشهيد عبدالمنعم رياض
                <ExternalLink size={12} style={{ verticalAlign: 'middle', marginRight: '5px', opacity: 0.8 }} />
              </a>
            </p>
            <p>
              <MapPin size={16} style={{ verticalAlign: 'middle', marginLeft: '6px', color: 'var(--gold-primary)' }} />
              <strong>الفرع الثاني:</strong>{' '}
              <a
                href="https://www.google.com/maps/search/?api=1&query=%D8%A3%D9%88%D9%84+%D8%A7%D9%84%D9%82%D9%8A%D8%B3%D8%A7%D8%B1%D9%8A%D8%A9+%D8%AD%D9%84%D9%82%D8%A9+%D8%A7%D9%84%D8%B3%D9%85%D9%83+%D8%B3%D9%88%D9%87%D8%A7%D8%AC"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}
              >
                سوهاج، أول القيسارية، حلقة السمك
                <ExternalLink size={12} style={{ verticalAlign: 'middle', marginRight: '5px', opacity: 0.8 }} />
              </a>
            </p>
            <p style={{ opacity: 0.9 }}>
              <Clock size={15} style={{ verticalAlign: 'middle', marginLeft: '6px', color: 'var(--gold-primary)' }} />
              <strong>مواعيد العمل:</strong> يومياً من 9 صباحاً حتى 12 منتصف الليل
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '14px',
              marginBottom: '20px',
              fontSize: '15px',
              fontWeight: 700,
            }}
          >
            <a href="tel:01043494556">
              <Phone size={14} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />
              01043494556
            </a>
            <span style={{ opacity: 0.4 }}>•</span>
            <a href="tel:01150521699">01150521699</a>
            <span style={{ opacity: 0.4 }}>•</span>
            <a href="tel:01118130011">01118130011</a>
          </div>

          <p style={{ marginBottom: '14px' }}>
            <a
              href="https://www.facebook.com/share/1dNwAu177k/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
            >
              <span>صفحتنا الرسمية على فيسبوك</span>
              <ExternalLink size={15} />
            </a>
          </p>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', fontSize: '13px', opacity: 0.7 }}>
            <p>الأسعار محدّثة ومطابقة لقائمة المحل الرسمية</p>
            <p style={{ marginTop: '4px' }}>
              جميع الحقوق محفوظة © {new Date().getFullYear()} بن عبدالقادر Coffee
            </p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Contact Button */}
      <a
        href="https://wa.me/201043494556"
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp"
        aria-label="تواصل معنا مباشرة عبر واتساب"
        title="تواصل معنا عبر واتساب"
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.93c0 2.1.55 4.15 1.59 5.96L0 24l6.28-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.93 0-3.18-1.24-6.17-3.46-8.41zm-8.46 18.32h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.73.98 1-3.64-.24-.37a9.89 9.89 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.86-9.91 9.86zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
        </svg>
      </a>
    </>
  );
};
