import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  X,
  Lock,
  Unlock,
  Phone,
  User as UserIcon,
  UserPlus,
  Mail,
  CheckCircle,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { PASSWORD_PATTERN, PASSWORD_HINT, normalizeDigits } from '../services/api';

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
    setAuthNotice,
    resetPrefill,
    loginCustomer,
    registerCustomer,
    forgotPassword,
    resetPassword,
    continueAsGuest,
  } = useStore();

  const [mode, setMode] = useState(authDefaultMode || 'register'); // 'login' | 'register' | 'forgot' | 'reset'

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

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  // Reset password
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetNewPw, setResetNewPw] = useState('');
  const [resetConfirmPw, setResetConfirmPw] = useState('');
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (isAuthOpen) {
      setMode(authDefaultMode || 'register');
      setError('');
      setForgotSent(false);
      setRegisterSuccess(false);
      setResetSuccess(false);
      setResetNewPw('');
      setResetConfirmPw('');
      setShowResetPw(false);
      if (resetPrefill?.email) setResetEmail(resetPrefill.email);
      if (resetPrefill?.token) setResetToken(resetPrefill.token);
    }
  }, [isAuthOpen, authDefaultMode]);

  if (!isAuthOpen) return null;

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setRegisterSuccess(false);
    setForgotSent(false);
    setForgotMessage('');
    setResetSuccess(false);
    setShowLoginPw(false);
    setShowRegPw(false);
    setShowResetPw(false);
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
    const phone = normalizeDigits(regPhone).replace(/\D/g, '');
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

  /* ---- نسيت كلمة المرور ---- */
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    const email = forgotEmail.trim();
    if (!email || !email.includes('@')) {
      setError('اكتب البريد الإلكتروني المسجل بحسابك.');
      return;
    }
    setIsBusy(true);
    try {
      const result = await forgotPassword(email);
      setResetEmail(email);
      if (result?.token) {
        setResetToken(result.token);
        switchMode('reset');
        return;
      }
      setForgotMessage(result?.message || '');
      setForgotSent(true);
    } catch (err) {
      setError(err.message || 'تعذر إرسال رابط استعادة كلمة المرور.');
    } finally {
      setIsBusy(false);
    }
  };

  /* ---- تعيين كلمة مرور جديدة ---- */
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    const email = resetEmail.trim();
    const token = resetToken.trim();
    if (!email || !email.includes('@')) {
      setError('اكتب البريد الإلكتروني المسجل بحسابك.');
      return;
    }
    if (!token) {
      setError('أدخل رمز التحقق المرسل في رسالة البريد الإلكتروني.');
      return;
    }
    if (!PASSWORD_PATTERN.test(resetNewPw)) {
      setError(PASSWORD_HINT);
      return;
    }
    if (resetNewPw !== resetConfirmPw) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setIsBusy(true);
    try {
      await resetPassword(email, token, resetNewPw);
      setAuthNotice('');
      setResetSuccess(true);
    } catch (err) {
      setError(err.message || 'تعذر تعيين كلمة المرور الجديدة.');
    } finally {
      setIsBusy(false);
    }
  };

  const modalTitle =
    mode === 'reset'
      ? 'تعيين كلمة مرور جديدة'
      : mode === 'forgot'
        ? 'استعادة كلمة المرور'
        : mode === 'guest'
          ? 'الدخول والطلب كضيف'
          : 'أهلاً بك في بن عبدالقادر';

  return (
    <>
      <div className="modal-overlay" onClick={() => setIsAuthOpen(false)} />
      <div className="modal-sheet" role="dialog" aria-modal="true" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <h3>{modalTitle}</h3>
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

        {(mode === 'login' || mode === 'register') && !registerSuccess && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(219, 139, 58, 0.12)',
              border: '1.5px dashed var(--gold-primary)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--ink-primary)', marginBottom: '8px' }}>
              مش حابب تعمل حساب؟ اطلب فوراً في خطوة واحدة
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px', fontSize: '14px', fontWeight: 800 }}
              onClick={continueAsGuest}
              disabled={isBusy}
            >
              <UserIcon size={17} />
              <span>الدخول والطلب كضيف (بدون حساب)</span>
            </button>
          </div>
        )}

        {/* Tabs */}
        {(mode === 'login' || mode === 'register' || mode === 'guest') && (
          <div style={{ display: 'flex', gap: '6px', marginBottom: '18px' }}>
            <button
              type="button"
              className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, padding: '10px 6px', fontSize: '13px' }}
              onClick={() => switchMode('login')}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, padding: '10px 6px', fontSize: '13px' }}
              onClick={() => switchMode('register')}
            >
              حساب جديد
            </button>
            <button
              type="button"
              className={`btn ${mode === 'guest' ? 'btn-primary' : 'btn-outline'}`}
              style={{
                flex: 1,
                padding: '10px 6px',
                fontSize: '13px',
                ...(mode !== 'guest'
                  ? { borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)', fontWeight: 800 }
                  : {}),
              }}
              onClick={() => switchMode('guest')}
            >
              دخول كضيف
            </button>
          </div>
        )}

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
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label htmlFor="lpw" style={{ marginBottom: 0 }}>كلمة السر</label>
                <button
                  type="button"
                  onClick={() => {
                    if (loginEmail.trim()) setForgotEmail(loginEmail.trim());
                    switchMode('forgot');
                  }}
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: 'var(--gold-primary)',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                  }}
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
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

        {/* ===== نسيت كلمة المرور ===== */}
        {mode === 'forgot' && !forgotSent && (
          <form onSubmit={handleForgotPassword}>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '14px', lineHeight: 1.6 }}>
              اكتب البريد الإلكتروني المسجل بحسابك وهنبعتلك عليه رابط لاستعادة كلمة المرور.
            </p>
            <div className="form-group">
              <label htmlFor="fe">البريد الإلكتروني</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="fe"
                  type="email"
                  placeholder="example@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="email"
                  required
                />
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px', padding: '12px' }}
              disabled={isBusy}
            >
              <KeyRound size={16} />
              {isBusy ? 'جاري الإرسال...' : 'إرسال رابط الاستعادة'}
            </button>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '8px', padding: '10px' }}
              onClick={() => switchMode('login')}
            >
              <ArrowRight size={15} />
              العودة لتسجيل الدخول
            </button>
          </form>
        )}

        {mode === 'forgot' && forgotSent && (
          <div style={{ textAlign: 'center', padding: '14px 0' }}>
            <CheckCircle size={46} style={{ color: '#16a34a', marginBottom: '12px', marginInline: 'auto' }} />
            <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px' }}>راجع بريدك الإلكتروني</h4>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              {forgotMessage || (
                <>
                  تم إرسال تعليمات إعادة تعيين كلمة المرور إلى <strong>{forgotEmail}</strong>. افتح الرسالة واتبع الرابط الموجود بها لتعيين كلمة مرور جديدة.
                </>
              )}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%', padding: '10px' }}
                onClick={() => switchMode('login')}
              >
                العودة لتسجيل الدخول
              </button>
            </div>
          </div>
        )}

        {/* ===== تعيين كلمة مرور جديدة ===== */}
        {mode === 'reset' && !resetSuccess && (
          <form onSubmit={handleResetPassword}>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '14px', lineHeight: 1.6 }}>
              أدخل بريدك الإلكتروني والرمز المرسل إليك، ثم اختر كلمة المرور الجديدة.
            </p>

            <div className="form-group">
              <label htmlFor="rse">البريد الإلكتروني</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="rse"
                  type="email"
                  placeholder="example@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="email"
                  required
                />
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="rst">رمز التحقق (Token)</label>
              <input
                id="rst"
                type="text"
                placeholder="انسخ الرمز من رسالة البريد الإلكتروني"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                dir="ltr"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="rsp">كلمة المرور الجديدة</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="rsp"
                  type={showResetPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={resetNewPw}
                  onChange={(e) => setResetNewPw(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowResetPw((v) => !v)}
                  style={lockToggleStyle(showResetPw)}
                  aria-label={showResetPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showResetPw ? <Unlock size={18} /> : <Lock size={18} />}
                </button>
              </div>
              <small style={{ color: 'var(--ink-muted)', fontSize: '11px', marginTop: '4px', display: 'block' }}>
                8 خانات على الأقل من حروف وأرقام
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="rsc">تأكيد كلمة المرور الجديدة</label>
              <input
                id="rsc"
                type={showResetPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={resetConfirmPw}
                onChange={(e) => setResetConfirmPw(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '8px', padding: '12px' }}
              disabled={isBusy}
            >
              <KeyRound size={16} />
              {isBusy ? 'جاري التحديث...' : 'حفظ كلمة المرور الجديدة'}
            </button>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '8px', padding: '10px' }}
              onClick={() => switchMode('login')}
            >
              <ArrowRight size={15} />
              العودة لتسجيل الدخول
            </button>
          </form>
        )}

        {mode === 'reset' && resetSuccess && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <CheckCircle size={46} style={{ color: '#16a34a', marginBottom: '12px', marginInline: 'auto' }} />
            <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px' }}>تم تغيير كلمة المرور!</h4>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              تم تحديث كلمة المرور لحساب <strong>{resetEmail}</strong> بنجاح. يمكنك تسجيل الدخول الآن.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px' }}
              onClick={() => {
                setLoginEmail(resetEmail);
                setLoginPw('');
                switchMode('login');
              }}
            >
              تسجيل الدخول الآن
            </button>
          </div>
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
                8 خانات على الأقل من حروف وأرقام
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

        {/* ===== صفحة الدخول كضيف (منفصلة) ===== */}
        {mode === 'guest' && (
          <div style={{ textAlign: 'center', padding: '14px 4px 6px' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'rgba(219, 139, 58, 0.14)',
                border: '2px solid var(--gold-primary)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 14px',
                color: 'var(--gold-primary)',
              }}
            >
              <UserIcon size={32} />
            </div>
            <h4 style={{ fontSize: '19px', fontWeight: 900, marginBottom: '8px', color: 'var(--ink-primary)' }}>
              اطلب قهوتك كضيف في ثوانٍ
            </h4>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', lineHeight: 1.7, marginBottom: '20px' }}>
              لا تحتاج لإنشاء حساب أو تذكر كلمة مرور. يمكنك إتمام طلبك مباشرة وإدخال بيانات التوصيل، ومتابعة حالة الطلب لاحقاً من قسم <strong>«طلباتي»</strong>.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: '15px', fontWeight: 800 }}
              onClick={continueAsGuest}
              disabled={isBusy}
            >
              <UserIcon size={18} />
              <span>المتابعة والطلب كضيف الآن</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
};
