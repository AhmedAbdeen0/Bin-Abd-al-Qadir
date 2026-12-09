import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export const PWAInstallButton = ({ variant = 'menu', onActionDone }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;
  if (variant === 'header' && !isInstallable && !isIOS) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        onActionDone?.();
        return;
      }
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          className="btn btn-outline btn-sm header-account-btn"
          onClick={handleClick}
          title="تثبيت تطبيق بن عبدالقادر على جهازك"
        >
          <Download size={14} />
          <span>تثبيت التطبيق</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 8px',
            borderBottom: '1px solid var(--border-subtle)',
            color: 'var(--gold-primary)',
            fontWeight: 800,
            fontSize: '15px',
            width: '100%',
            textAlign: 'right',
          }}
        >
          <Smartphone size={16} color="#db8b3a" />
          <span>{isIOS ? 'تثبيت التطبيق على الآيفون' : 'تثبيت التطبيق على الموبايل'}</span>
        </button>
      )}

      {showGuide && (
        <>
          <div className="modal-overlay" onClick={() => setShowGuide(false)} />
          <div className="modal-sheet" role="dialog" aria-modal="true" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>تثبيت تطبيق بن عبدالقادر</h3>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>
            {isIOS ? (
              <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.75, marginBottom: '16px' }}>
                لتثبيت المتجر على شاشة الآيفون الرئيسية مثل التطبيق تماماً:<br />
                1. اضغط على زر <strong>المشاركة (Share)</strong> أسفل متصفح Safari.<br />
                2. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم اضغط <strong>إضافة</strong>.
              </p>
            ) : (
              <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.75, marginBottom: '16px' }}>
                لتثبيت متجر بن عبدالقادر كتطبيق على جهازك:<br />
                • <strong>على الموبايل (Chrome):</strong> افتح رابط الموقع مباشرة في المتصفح ثم اضغط قائمة <strong>(⋮)</strong> واختر <strong>تثبيت التطبيق</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.<br />
                • <strong>على الكمبيوتر:</strong> اضغط على أيقونة التثبيت في شريط العنوان بالأعلى.
              </p>
            )}
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px' }}
              onClick={() => setShowGuide(false)}
            >
              تم، فهمت
            </button>
          </div>
        </>
      )}
    </>
  );
};

export const OfflineIndicator = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        bottom: '76px',
        left: '16px',
        zIndex: 90,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: '#92400e',
        color: '#ffffff',
        padding: '8px 14px',
        borderRadius: '10px',
        fontSize: '12.5px',
        fontWeight: 700,
        boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
      }}
    >
      <WifiOff size={15} />
      <span>أنت غير متصل بالإنترنت — يتم عرض البيانات المحفوظة</span>
    </div>
  );
};
