import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Lock, Unlock, Phone, User as UserIcon, UserPlus, Mail, CheckCircle } from 'lucide-react';
import { PASSWORD_PATTERN, PASSWORD_HINT } from '../services/api';

const lockToggleStyle = (shown) => ({
  position: 'absolute',
  left: '8px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '28px',
  height: '28px',
  display: 'grid',
  placeItems: 'center',
  borderRadius: '50%',
  color: shown ? 'var(--gold-primary)' : 'var(--ink-muted)',
});

export const AuthModal = () => {
  const {
    isAuthOpen,
    setIsAuthOpen,
    authDefaultMode,
    authNotice,
    loginCustomer,
    registerCustomer,
  } = useStore();

  const [mode, setMode] = useState(authDefaultMode || 'register'); // 'login' | 'register'

  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPw, setRegPw] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  if (!isAuthOpen) return null;

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setRegisterSuccess(false);
    setShowLoginPw(false);
    setShowRegPw(false);
  };

  /* ---- تسجيل الدخول (إيميل + باسورد) ---- */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const email = loginEmail.trim();
    if (!email || !email.includes('@') || loginPw.length < 6) {
      setError('اكتب بريد إلكتروني صحيح وكلمة سر 6 حروف على الأقل.');
      return;
    }
    setIsBusy(true);
    try {
      await loginCustomer(email, loginPw);
      setIsAuthOpen(false);
    } catch (err) {
      setError(err.message || 'البريد الإلكتروني أو كلمة السر غير صحيحة.');
    } finally {
      setIsBusy(false);
    }
  };

  /* ---- إنشاء حساب جديد ---- */
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    const name = regName.trim();
    const email = regEmail.trim();
    const phone = regPhone.trim();
    if (!name || !email || !email.includes('@')) {
      setError('اكتب الاسم والبريد الإلكتروني الصحيح.');
      return;
    }
    if (!PASSWORD_PATTERN.test(regPw)) {
      setError(PASSWORD_HINT);
      return;
    }
    setIsBusy(true);
    try {
      const result = await registerCustomer(name, email, phone, regPw);
      if (result?.message) {
        setRegisterSuccess(true);
      } else {
        setIsAuthOpen(false);
      }
    } catch (err) {
      setError(err.message || 'تعذر إنشاء الحساب.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={() => setIsAuthOpen(false)} />
      <div className="modal-sheet" role="dialog" aria-modal="true" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <h3>أهلاً بك في بن عبدالقادر</h3>
          <button className="drawer-close" onClick={() => setIsAuthOpen(false)} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        {authNotice && (
          <div
            style={{
              background: 'var(--bg-accent)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 14px',
              fontSize: '13px',
              color: 'var(--ink-secondary)',
              marginBottom: '16px',
              textAlign: 'center',
              fontWeight: 600,
            }}
          >
            {authNotice}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
            style={{ flex: 1, padding: '10px' }}
            onClick={() => switchMode('login')}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
            style={{ flex: 1, padding: '10px' }}
            onClick={() => switchMode('register')}
          >
            حساب جديد
          </button>
        </div>

        {error && (
          <div className="form-error" style={{ marginBottom: '14px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {/* ===== تسجيل الدخول ===== */}
        {mode === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="le">البريد الإلكتروني</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="le"
                  type="email"
                  placeholder="example@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="email"
                  required
                />
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="lpw">كلمة السر</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="lpw"
                  type={showLoginPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPw((v) => !v)}
                  style={lockToggleStyle(showLoginPw)}
                  aria-label={showLoginPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  title={showLoginPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showLoginPw ? <Unlock size={18} /> : <Lock size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px', padding: '12px' }}
              disabled={isBusy}
            >
              {isBusy ? 'جاري التحقق...' : 'دخول'}
            </button>
          </form>
        )}

        {/* ===== إنشاء حساب جديد ===== */}
        {mode === 'register' && !registerSuccess && (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="rn">الاسم بالكامل</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="rn"
                  type="text"
                  placeholder="اكتب اسمك الكريم"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="name"
                  required
                />
                <UserIcon size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="re">البريد الإلكتروني</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="re"
                  type="email"
                  placeholder="example@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="email"
                  required
                />
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="rp">رقم الموبايل</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="rp"
                  type="tel"
                  inputMode="numeric"
                  placeholder="01xxxxxxxxx"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="tel"
                  required
                />
                <Phone size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="rw">كلمة السر</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="rw"
                  type={showRegPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={regPw}
                  onChange={(e) => setRegPw(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowRegPw((v) => !v)}
                  style={lockToggleStyle(showRegPw)}
                  aria-label={showRegPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  title={showRegPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showRegPw ? <Unlock size={18} /> : <Lock size={18} />}
                </button>
              </div>
              <small style={{ color: 'var(--ink-muted)', fontSize: '11px', marginTop: '4px', display: 'block' }}>
                8 حروف على الأقل، حرف كبير وصغير ورقم ورمز خاص
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px', padding: '12px' }}
              disabled={isBusy}
            >
              <UserPlus size={16} />
              {isBusy ? 'جاري إنشاء الحساب...' : 'إنشاء حساب جديد'}
            </button>
          </form>
        )}

        {/* رسالة نجاح التسجيل */}
        {mode === 'register' && registerSuccess && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CheckCircle size={48} style={{ color: '#16a34a', marginBottom: '12px' }} />
            <h4 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>تم إنشاء الحساب بنجاح!</h4>
            <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              تم إرسال رسالة تأكيد على بريدك الإلكتروني.<br />
              <strong>افتح الإيميل واضغط على رابط التأكيد</strong> ثم ارجع سجّل دخول.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '10px 24px' }}
              onClick={() => { switchMode('login'); setLoginEmail(regEmail); }}
            >
              الذهاب لتسجيل الدخول
            </button>
          </div>
        )}
      </div>
    </>
  );
};
