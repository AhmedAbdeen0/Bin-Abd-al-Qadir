import React from 'react';
import { Phone, MapPin, ExternalLink, Heart } from 'lucide-react';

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
              gap: '6px',
              fontSize: '14px',
              marginBottom: '20px',
            }}
          >
            <p>
              <MapPin size={16} style={{ verticalAlign: 'middle', marginLeft: '6px', color: 'var(--gold-primary)' }} />
              <strong>الفرع الأول:</strong> سوهاج، ميدان الشهيد عبدالمنعم رياض
            </p>
            <p>
              <MapPin size={16} style={{ verticalAlign: 'middle', marginLeft: '6px', color: 'var(--gold-primary)' }} />
              <strong>الفرع الثاني:</strong> سوهاج، أول القيسارية، حلقة السمك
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

      {/* Floating Messenger Icon */}
      <a
        href="https://www.facebook.com/share/1dNwAu177k/"
        target="_blank"
        rel="noopener noreferrer"
        className="floating-messenger"
        aria-label="تواصل معنا عبر ماسنجر وفيسبوك"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
          <path d="M12 2C6.5 2 2 6.2 2 11.5c0 3 1.4 5.6 3.7 7.3V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.2 10-9.5S17.5 2 12 2zm1 12.7-2.5-2.7-4.9 2.7 5.4-5.7 2.6 2.7 4.8-2.7z" />
        </svg>
      </a>
    </>
  );
};
