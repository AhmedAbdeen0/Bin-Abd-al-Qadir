import React from 'react';
import { useStore } from '../context/StoreContext';
import { LOGO } from '../assets/logo';
import { toCategoryId } from '../services/api';
import {
  X,
  Phone,
  User,
  Package,
  ShieldCheck,
  MessageSquare,
  Coffee,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const MenuDrawer = () => {
  const {
    isMenuOpen,
    setIsMenuOpen,
    categories,
    products,
    customer,
    isGuest,
    isAdmin,
    setIsAuthOpen,
    setIsMyOrdersOpen,
    setIsInquiryOpen,
    setIsAdminOpen,
    logoutCustomer,
  } = useStore();

  if (!isMenuOpen) return null;

  const menuCategories = [
    ...categories.map((c) => c.title || c.name),
    ...new Set(
      products
        .map((p) => p.cat)
        .filter((cat) => cat && !categories.some((c) => (c.title || c.name) === cat))
    ),
  ].filter(Boolean);

  const handleNavClick = (title) => {
    setIsMenuOpen(false);
    const element = document.getElementById(toCategoryId(title));
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={() => setIsMenuOpen(false)} />
      <aside className={`drawer drawer-right ${isMenuOpen ? 'open' : ''}`} aria-label="القائمة الرئيسية">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img src={LOGO} alt="" style={{ height: '36px' }} />
            <span style={{ fontWeight: 800, fontSize: '18px', color: 'var(--gold-primary)' }}>القائمة</span>
          </div>
          <button className="drawer-close" onClick={() => setIsMenuOpen(false)} aria-label="إغلاق القائمة">
            <X size={20} />
          </button>
        </div>

        {/* Customer Account Strip */}
        <div
          style={{
            background: 'var(--bg-accent)',
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {customer ? (
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>{customer.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{customer.phone || customer.email}</div>
            </div>
          ) : isGuest ? (
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>متسوق كضيف</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>يمكنك الطلب مباشرة بدون حساب</div>
            </div>
          ) : (
            <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', fontWeight: 600 }}>
              مرحباً بك! سجل دخولك أو تابع كضيف
            </div>
          )}

          {customer ? (
            <button
              className="btn btn-outline btn-sm"
              onClick={logoutCustomer}
              style={{ fontSize: '11px', padding: '4px 8px' }}
            >
              تسجيل خروج
            </button>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setIsMenuOpen(false);
                setIsAuthOpen(true);
              }}
            >
              <User size={14} />
              دخول
            </button>
          )}
        </div>

        {/* Menu Navigation Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', margin: '6px 0 2px' }}>
            أقسام البن والقهوة
          </div>

          {menuCategories.map((catTitle) => (
            <button
              key={catTitle}
              onClick={() => handleNavClick(catTitle)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 8px',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--ink-primary)',
                fontWeight: 700,
                fontSize: '15px',
                textAlign: 'right',
              }}
            >
              <Coffee size={16} color="#db8b3a" />
              <span>{catTitle}</span>
            </button>
          ))}

          {/* User actions */}
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', margin: '14px 0 2px' }}>
            الخدمات والتواصل
          </div>

          {(customer || isGuest) && (
            <button
              onClick={() => {
                setIsMenuOpen(false);
                setIsMyOrdersOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 8px',
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--ink-primary)',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              <Package size={16} color="#db8b3a" />
              <span>طلباتي السابقة</span>
            </button>
          )}

          <button
            onClick={() => {
              setIsMenuOpen(false);
              setIsInquiryOpen(true);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 8px',
              borderBottom: '1px solid var(--border-subtle)',
              color: 'var(--ink-primary)',
              fontWeight: 700,
              fontSize: '15px',
            }}
          >
            <HelpCircle size={16} color="#db8b3a" />
            <span>استفسار أو رسالة</span>
          </button>

          <a
            href="tel:01043494556"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 8px',
              borderBottom: '1px solid var(--border-subtle)',
              color: 'var(--ink-primary)',
              fontWeight: 700,
              fontSize: '15px',
              textDecoration: 'none',
            }}
          >
            <Phone size={16} color="#db8b3a" />
            <span>اتصل بنا: 01043494556</span>
          </a>

          <a
            href="https://wa.me/201043494556"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 8px',
              borderBottom: '1px solid var(--border-subtle)',
              color: 'var(--ink-primary)',
              fontWeight: 700,
              fontSize: '15px',
              textDecoration: 'none',
            }}
          >
            <MessageSquare size={16} color="#166534" />
            <span>محادثة واتساب مباشرة</span>
            <ExternalLink size={14} style={{ marginRight: 'auto', opacity: 0.6 }} />
          </a>

          <PWAInstallButton variant="menu" onActionDone={() => setIsMenuOpen(false)} />

          {/* Admin link (visible only to authenticated Admin accounts) */}
          {isAdmin && (
            <button
              onClick={() => {
                setIsMenuOpen(false);
                setIsAdminOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 10px',
                marginTop: '16px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-hero)',
                color: 'var(--gold-primary)',
                fontWeight: 800,
                fontSize: '15px',
              }}
            >
              <ShieldCheck size={18} />
              <span>لوحة تحكم الإدارة</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
