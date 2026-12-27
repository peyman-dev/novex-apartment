import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Smartphone, Lock, KeyRound, UserCheck, Sparkles, Users, ShieldCheck, Home, PhoneCall, Wifi, LogIn } from 'lucide-react';
import { Button, Alert, Badge } from '../../design-system/primitives.jsx';
import { Input, Switch } from '../../design-system/form.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { exec, send, operationMap } from '../../api/client.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { BuildingArt } from '../../assets/BuildingArt.jsx';
import { isValidIranMobile, normalizePhone, toEnglishDigits } from '../../utils/format.js';
import { roleLabel } from '../../utils/labels.js';
import CaptchaWidget from './CaptchaWidget.jsx';

export default function LoginPage() {
  const { loginWithPassword, completeSession, isMock, isAuthenticated, loginAsDemoRole, activateMock, switchToLive, checkConnectionNow, connection } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState('password'); // password | otp | register | forgot
  const [phone, setPhone] = useState('09120000000');
  const [password, setPassword] = useState('Demo@1234');
  const [password2, setPassword2] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // otp flow step: 1 phone -> 2 code
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [useSessionCaptcha, setUseSessionCaptcha] = useState(false);
  const [captchaOk, setCaptchaOk] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [mobileSessionType, setMobileSessionType] = useState('mobile'); // mobile | web
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPassword2, setRegPassword2] = useState('');
  const [regMethod, setRegMethod] = useState('captcha'); // captcha | direct
  const [otpLoginMode, setOtpLoginMode] = useState('login'); // login | register
  const [otpKind, setOtpKind] = useState('session'); // session | generic (for forgot)
  const [roleDemoBusy, setRoleDemoBusy] = useState('');

  const clearMsgs = () => { setFieldErrors({}); setBanner(null); };

  const switchTab = (t) => {
    setTab(t); clearMsgs(); setStep(1); setOtp(''); setCaptchaOk(false); setCaptchaToken(null);
    setRegPassword(''); setRegPassword2('');
  };

  const guardPhone = () => {
    const p = normalizePhone(phone);
    if (!isValidIranMobile(p)) { setFieldErrors({ phone_number: 'شماره همراه ۱۱ رقمی معتبر با پیش‌شماره ۰۹ وارد کنید.' }); return null; }
    setPhone(p);
    return p;
  };

  const run = async (fn) => {
    setBusy(true); clearMsgs();
    try { await fn(); }
    catch (err) {
      const fe = err?.fieldErrors || {};
      const mapped = {};
      for (const [k, v] of Object.entries(fe)) mapped[k] = Array.isArray(v) ? v.join(' ') : String(v);
      setFieldErrors(mapped);
      setBanner(err?.message || 'عملیات انجام نشد. لطفاً دوباره تلاش کنید.');
    } finally { setBusy(false); }
  };

  const handlePasswordLogin = (e) => {
    e.preventDefault();
    if (!guardPhone()) return;
    if (!password) { setFieldErrors({ password: 'رمز عبور را وارد کنید.' }); return; }
    run(async () => {
      if (useSessionCaptcha) {
        if (!captchaOk || !captchaToken) { setFieldErrors({ captcha: 'ابتدا کد امنیتی را تأیید کنید.' }); setBusy(false); return; }
        const res = await exec('postauth_sessions_password', { body: { phone_number: phone, password, captcha_token: captchaToken } });
        await completeSession(res, '/dashboard');
      } else {
        await loginWithPassword({ phone_number: phone, password, redirectTo: '/dashboard' });
      }
    });
  };

  const startOtpFlow = (kind = 'login') => {
    const p = guardPhone();
    if (!p) return;
    run(async () => {
      if (mobileSessionType === 'web') {
        if (!captchaOk || !captchaToken) throw Object.assign(new Error('ابتدا کد امنیتی کپچا را تأیید کنید.'), { silent: true });
        await send('postauth_sessions_web', { phone_number: p, captcha_token: captchaToken });
      } else {
        await send('postauth_sessions_mobile', { phone_number: p });
      }
      setStep(2); setOtp('');
      toast.info('کد تأیید ۶ رقمی ارسال شد.');
    });
  };

  const verifyOtpLogin = (e) => {
    e.preventDefault();
    if (!otp.trim()) { setFieldErrors({ otp_code: 'کد تأیید را وارد کنید.' }); return; }
    run(async () => {
      const code = toEnglishDigits(otp);
      let res;
      if (otpLoginMode === 'register' || otpKind === 'mobile_reg') {
        if (otpKind === 'mobile_reg') {
          res = await send('postauth_sessions_mobile_registration', { phone_number: phone, otp_code: code, first_name: firstName, last_name: lastName });
        } else if (mobileSessionType === 'web') {
          res = await send('postauth_sessions_web_verification', { phone_number: phone, otp_code: code });
        } else if (otpLoginMode === 'register') {
          res = await send('postauth_sessions_mobile_registration', { phone_number: phone, otp_code: code, first_name: firstName || 'کاربر', last_name: lastName || 'پارتمان' });
        } else {
          res = await send('postauth_sessions_mobile_verification', { phone_number: phone, otp_code: code });
        }
      } else {
        res = mobileSessionType === 'web'
          ? await send('postauth_sessions_web_verification', { phone_number: phone, otp_code: code })
          : await send('postauth_sessions_mobile_verification', { phone_number: phone, otp_code: code });
      }
      await completeSession(res, '/dashboard');
    });
  };

  const startRegister = () => {
    const p = guardPhone();
    if (!p) return;
    if (regMethod === 'direct') {
      if (!firstName.trim() || !lastName.trim()) { setFieldErrors({ first_name: !firstName.trim() ? 'نام را وارد کنید.' : undefined, last_name: !lastName.trim() ? 'نام خانوادگی را وارد کنید.' : undefined }); return; }
      if (regPassword.length < 6) { setFieldErrors({ password: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' }); return; }
      if (regPassword !== regPassword2) { setFieldErrors({ password2: 'تکرار رمز عبور یکسان نیست.' }); return; }
    }
    run(async () => {
      if (regMethod === 'captcha') {
        if (!captchaOk || !captchaToken) throw new Error('لطفاً ابتدا کد امنیتی کپچا را تأیید کنید.');
        await send('postauth_registrations', { phone_number: p, captcha_token: captchaToken });
      } else {
        await send('postauth_registrations_mobile', { phone_number: p, first_name: firstName, last_name: lastName, password: regPassword });
      }
      setStep(2); setOtp('');
      toast.success('کد ثبت‌نام برای شماره شما ارسال شد.');
    });
  };

  const verifyRegister = (e) => {
    e.preventDefault();
    if (!otp.trim()) { setFieldErrors({ otp_code: 'کد ثبت‌نام را وارد کنید.' }); return; }
    run(async () => {
      const body = { phone_number: phone, otp_code: toEnglishDigits(otp) };
      if (firstName) body.first_name = firstName;
      if (lastName) body.last_name = lastName;
      if (regPassword && regMethod === 'direct') body.password = regPassword;
      const res = await send('postauth_registrations_verification', body);
      await completeSession(res, '/dashboard');
    });
  };

  const sendForgotOtp = () => {
    const p = guardPhone();
    if (!p) return;
    run(async () => {
      await send('postauth_otp', { phone_number: p });
      setOtpKind('generic'); setStep(2); setOtp('');
      toast.info('کد بازیابی رمز عبور ارسال شد.');
    });
  };

  const verifyForgotCode = () => {
    run(async () => {
      const res = await send('postauth_otp_verification', { phone_number: phone, otp_code: toEnglishDigits(otp) });
      if (res.data?.verified === false) throw new Error('کد واردشده تأیید نشد.');
      setStep(3);
      toast.success('کد تأیید معتبر است. رمز جدید خود را وارد کنید.');
    });
  };

  const resetPassword = (e) => {
    e.preventDefault();
    if (password.length < 6) { setFieldErrors({ password: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' }); return; }
    if (password !== password2) { setFieldErrors({ password2: 'تکرار رمز عبور با رمز جدید یکسان نیست.' }); return; }
    run(async () => {
      await send('postauth_password', { phone_number: phone, otp_code: toEnglishDigits(otp), password });
      toast.success('رمز عبور جدید با موفقیت ثبت شد. اکنون وارد شوید.');
      switchTab('password');
    });
  };

  const quickDemo = async (role) => {
    setRoleDemoBusy(role);
    try { await loginAsDemoRole(role); }
    catch (e) { toast.error(e?.message || 'ورود نمایشی ناموفق بود.'); }
    finally { setRoleDemoBusy(''); }
  };

  return (
    <div className="login-shell">
      <div className="login-form-side">
        <div className="login-logo-row">
          <div className="login-logo-brand">
            <span className="brand-mark login-brand-mark"><Building2 size={25} /></span>
            <span>پارتمان</span>
          </div>
          <Badge tone={isMock ? 'amber' : 'mint'} dot>{isMock ? 'محیط آزمایشی موقت' : 'متصل به بک‌اند اصلی'}</Badge>
        </div>

        {isAuthenticated && (
          <Alert tone="info" className="mb-16" title="شما وارد حساب هستید" action={<Button size="xs" variant="primary" onClick={() => navigate('/dashboard')}>رفتن به داشبورد</Button>}>
            برای ورود با حساب دیگر، اطلاعات جدید را ثبت کنید.
          </Alert>
        )}

        <div className="login-welcome">
          <h1>{tab === 'password' ? 'خوش آمدید به پارتمان' : tab === 'otp' ? 'ورود با کد تأیید (OTP)' : tab === 'register' ? 'ساخت حساب کاربری جدید' : 'بازیابی رمز عبور'}</h1>
          <p>{tab === 'password' ? 'با شماره همراه و رمز عبور وارد ساختمان، واحد و حساب کاربری خود شوید.' : tab === 'otp' ? 'ورود سریع و امن با کد یکبارمصرف پیامکی (سرویس رسمی Auth).' : tab === 'register' ? 'ثبت‌نام و تأیید هویت مطابق قرارداد سرور Hamsadeh.' : 'دریافت کد یکبارمصرف و تعیین رمز عبور جدید.'}</p>
        </div>

        <div className="auth-methods">
          <button type="button" className={tab === 'password' ? 'active' : ''} onClick={() => switchTab('password')}>رمز عبور</button>
          <button type="button" className={tab === 'otp' ? 'active' : ''} onClick={() => switchTab('otp')}>کد یکبارمصرف</button>
          <button type="button" className={tab === 'register' || tab === 'forgot' ? 'active' : ''} onClick={() => switchTab('register')}>ثبت‌نام</button>
        </div>

        {banner && <div className="mb-16"><Alert tone="danger">{banner}</Alert></div>}

        {/* PASSWORD TAB */}
        {tab === 'password' && (
          <form onSubmit={handlePasswordLogin} noValidate>
            <div className="stack">
              <Input label="شماره همراه" icon={Smartphone} required ltr inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone_number} placeholder="09120000000" />
              <Input label="رمز عبور" icon={Lock} type="password" required ltr value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} placeholder="••••••••" autoComplete="current-password" />
              <div className="row between wrap">
                <Switch label="نشست وب با کپچا" checked={useSessionCaptcha} onChange={setUseSessionCaptcha} />
                <button type="button" className="link-btn" onClick={() => switchTab('forgot')}>فراموشی رمز عبور؟</button>
              </div>
              {useSessionCaptcha && (
                <div>
                  <CaptchaWidget onVerifiedChange={(ok, token) => { setCaptchaOk(ok); setCaptchaToken(token); }} />
                  {fieldErrors.captcha && <p className="field-error">{fieldErrors.captcha}</p>}
                </div>
              )}
              <Button type="submit" variant="primary" size="lg" fullWidth loading={busy} icon={LogIn}>ورود به حساب کاربری</Button>
            </div>
            <div className="login-foot-links">
              <button type="button" className="link-btn" onClick={() => { setTab('otp'); clearMsgs(); setStep(1); }}>ورود با کد پیامکی</button>
              <button type="button" className="link-btn" onClick={() => switchTab('register')}>ایجاد حساب جدید</button>
            </div>
          </form>
        )}

        {/* OTP TAB */}
        {tab === 'otp' && (
          <div>
            {step === 1 ? (
              <div className="stack">
                <div className="segmented w-full">
                  <button type="button" className={mobileSessionType === 'mobile' ? 'active flex-1' : 'flex-1'} onClick={() => setMobileSessionType('mobile')}>جلسه موبایل (/mobile/)</button>
                  <button type="button" className={mobileSessionType === 'web' ? 'active flex-1' : 'flex-1'} onClick={() => setMobileSessionType('web')}>جلسه وب (/web/)</button>
                </div>
                <Input label="شماره همراه" icon={Smartphone} required ltr inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone_number} placeholder="0912..." />
                {mobileSessionType === 'web' && <CaptchaWidget onVerifiedChange={(ok, token) => { setCaptchaOk(ok); setCaptchaToken(token); }} />}
                <Button variant="primary" size="lg" fullWidth loading={busy} icon={PhoneCall} onClick={() => startOtpFlow()}>ارسال کد تأیید</Button>
              </div>
            ) : (
              <form onSubmit={verifyOtpLogin} className="stack" noValidate>
                <Alert tone="info">کد ۶ رقمی به شماره <b className="ltr">{phone}</b> ارسال شد.{isMock && ' در محیط آزمایشی کد ۱۲۳۴۵۶ است.'}</Alert>
                <Input label="کد یکبارمصرف" required ltr inputMode="numeric" placeholder="۱۲۳۴۵۶" value={otp} onChange={(e) => setOtp(e.target.value)} error={fieldErrors.otp_code} maxLength={6} inputClassName="otp-input" />
                <div className="segmented w-full">
                  <button type="button" className={otpLoginMode === 'login' ? 'active flex-1' : 'flex-1'} onClick={() => setOtpLoginMode('login')}>تأیید و ورود</button>
                  {mobileSessionType === 'mobile' && <button type="button" className={otpLoginMode === 'register' ? 'active flex-1' : 'flex-1'} onClick={() => setOtpLoginMode('register')}>تکمیل ثبت‌نام همراه</button>}
                </div>
                {otpLoginMode === 'register' && mobileSessionType === 'mobile' && (
                  <div className="grid-2 gap-10">
                    <Input label="نام" value={firstName} onChange={(e) => setFirstName(e.target.value)} required error={fieldErrors.first_name} />
                    <Input label="نام خانوادگی" value={lastName} onChange={(e) => setLastName(e.target.value)} required error={fieldErrors.last_name} />
                  </div>
                )}
                <Button type="submit" variant="primary" size="lg" fullWidth loading={busy} icon={ShieldCheck}>
                  {otpLoginMode === 'register' && mobileSessionType === 'mobile' ? 'تکمیل ثبت‌نام و ورود' : 'تأیید کد و ورود'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setStep(1)}>ویرایش شماره همراه</Button>
              </form>
            )}
          </div>
        )}

        {/* REGISTER TAB */}
        {tab === 'register' && (
          <div>
            {step === 1 ? (
              <div className="stack">
                <div className="segmented w-full">
                  <button type="button" className={regMethod === 'captcha' ? 'active flex-1' : 'flex-1'} onClick={() => setRegMethod('captcha')}>ثبت‌نام با کپچا</button>
                  <button type="button" className={regMethod === 'direct' ? 'active flex-1' : 'flex-1'} onClick={() => setRegMethod('direct')}>فرم اطلاعات فردی</button>
                </div>
                <Input label="شماره همراه" required ltr inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone_number} placeholder="09xxxxxxxxx" icon={Smartphone} />
                {regMethod === 'direct' && (
                  <>
                    <div className="grid-2 gap-10">
                      <Input label="نام" required value={firstName} onChange={(e) => setFirstName(e.target.value)} error={fieldErrors.first_name} />
                      <Input label="نام خانوادگی" required value={lastName} onChange={(e) => setLastName(e.target.value)} error={fieldErrors.last_name} />
                    </div>
                    <Input label="رمز عبور (حداقل ۶ کاراکتر)" type="password" required ltr value={regPassword} onChange={(e) => setRegPassword(e.target.value)} error={fieldErrors.password} placeholder="رمز جدید" autoComplete="new-password" />
                    <Input label="تکرار رمز عبور" type="password" required ltr value={regPassword2} onChange={(e) => setRegPassword2(e.target.value)} error={fieldErrors.password2} placeholder="تکرار رمز جدید" autoComplete="new-password" />
                  </>
                )}
                {regMethod === 'captcha' && <CaptchaWidget purpose="signup" onVerifiedChange={(ok, token) => { setCaptchaOk(ok); setCaptchaToken(token); }} />}
                <Button variant="dark" size="lg" fullWidth loading={busy} icon={UserCheck} onClick={startRegister}>ارسال کد ثبت‌نام</Button>
              </div>
            ) : (
              <form onSubmit={verifyRegister} className="stack" noValidate>
                <Alert tone="info">کد ثبت‌نام به <b className="ltr">{phone}</b> ارسال شد.{isMock && ' کد: ۱۲۳۴۵۶'}</Alert>
                <Input label="کد تأیید ثبت‌نام" required ltr value={otp} onChange={(e) => setOtp(e.target.value)} error={fieldErrors.otp_code} inputClassName="otp-input" />
                <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>تأیید و ایجاد حساب</Button>
                <Button variant="ghost" size="sm" onClick={() => setStep(1)}>بازگشت به مرحله قبل</Button>
              </form>
            )}
          </div>
        )}

        {/* FORGOT PASSWORD */}
        {tab === 'forgot' && (
          <div>
            {step === 1 && (
              <div className="stack">
                <Input label="شماره همراه حساب کاربری" required ltr value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone_number} icon={Smartphone} />
                <Button variant="primary" size="lg" fullWidth loading={busy} onClick={sendForgotOtp}>دریافت کد بازیابی</Button>
              </div>
            )}
            {step === 2 && (
              <div className="stack">
                <Alert tone="info">کد بازیابی به شماره <b className="ltr">{phone}</b> ارسال شد.</Alert>
                <Input label="کد تأیید" required ltr value={otp} onChange={(e) => setOtp(e.target.value)} inputClassName="otp-input" error={fieldErrors.otp_code} />
                <Button variant="primary" size="lg" fullWidth loading={busy} onClick={verifyForgotCode}>بررسی و تأیید کد</Button>
              </div>
            )}
            {step === 3 && (
              <form className="stack" onSubmit={resetPassword} noValidate>
                <Input label="رمز عبور جدید" type="password" required ltr value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} />
                <Input label="تکرار رمز عبور جدید" type="password" required ltr value={password2} onChange={(e) => setPassword2(e.target.value)} error={fieldErrors.password2} />
                <Button type="submit" variant="primary" size="lg" fullWidth loading={busy} icon={KeyRound}>ثبت رمز عبور جدید</Button>
              </form>
            )}
            <div className="mt-12 text-center"><button type="button" className="link-btn" onClick={() => switchTab('password')}>بازگشت به ورود با رمز عبور</button></div>
          </div>
        )}

        {/* Temporary swappable Mock / Demo entry box */}
        <div className="demo-credentials">
          <div className="between wrap gap-8">
            <strong>{isMock ? 'اطلاعات ورود در محیط آزمایشی موقت' : 'بک‌اند در دسترس نیست؟ محیط آزمایشی موقت'}</strong>
            <Button variant="ghost" size="xs" icon={Wifi} loading={connection.checking} onClick={async () => {
              const ok = await checkConnectionNow();
              toast[ok ? 'success' : 'error'](ok ? 'ارتباط با سرور اصلی برقرار است.' : 'سرور اصلی هنوز در دسترس نیست؛ می‌توانید از حالت موقت آزمایشی استفاده کنید.');
            }}>بررسی سرور اصلی</Button>
          </div>
          {isMock ? (
            <>
              <p className="mt-8">شماره همراه: <b className="ltr">09120000000</b> • رمز عبور: <b className="ltr">Demo@1234</b> • کد پیامک: <b className="ltr">123456</b></p>
              <div className="demo-role-pills">
                {['manager', 'owner', 'resident', 'super_admin'].map((r) => (
                  <Button key={r} size="xs" variant="white" loading={roleDemoBusy === r} onClick={() => quickDemo(r)}>{roleLabel(r)}</Button>
                ))}
                {!isAuthenticated && null}
              </div>
              {!isMock && <Button className="mt-8" size="sm" variant="dark" onClick={() => switchToLive()}>رفتن به حالت سرور اصلی</Button>}
            </>
          ) : (
            <div className="mt-8 row wrap gap-8">
              <Button size="sm" variant="dark" icon={Sparkles} onClick={() => activateMock(true)}>فعال‌سازی موقت حالت آزمایشی</Button>
            </div>
          )}
        </div>
      </div>

      <div className="login-brand-side">
        <div className="login-brand-copy">
          <span className="login-brand-badge"><Sparkles size={14} /> سامانه یکپارچه مدیریت ساختمان</span>
          <h2>خانه‌ای آرام‌تر،<br />ساختمان همسایه‌های شاد.</h2>
          <p>شارژ ماهانه، قبض‌ها و کیف پول، نظرسنجی‌های شفاف، پیام‌رسان همسایگان، رزرو امکانات و مدیریت واحدها — همه در یک تجربهٔ یکپارچه.</p>
        </div>
        <div className="login-art-wrap">
          <BuildingArt monochrome />
        </div>
        <div className="login-features">
          <div className="login-feature"><WalletIcon /><strong>شارژ و کیف پول</strong><span>شفاف و آنلاین</span></div>
          <div className="login-feature"><Home size={21} /><strong>مدیریت واحدها</strong><span>نقش‌های هوشمند</span></div>
          <div className="login-feature"><Users size={21} /><strong>جامعه همسایگان</strong><span>رأی و گفتگوی زنده</span></div>
        </div>
      </div>
    </div>
  );
}

function WalletIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>
  );
}
