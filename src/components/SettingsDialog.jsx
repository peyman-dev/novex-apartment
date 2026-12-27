import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserRound, ShieldCheck, ZoomIn, Languages, Info, X, Camera,
  ChevronRight, ChevronLeft, LogOut, Check, Building2, MessageCircle,
  BellRing, Wifi, RefreshCw, Smartphone, Globe, Send,
} from 'lucide-react';
import { Modal, useConfirm } from '../design-system/overlays.jsx';
import { Avatar, Button, IconButton, Badge } from '../design-system/primitives.jsx';
import { SmartForm } from './SmartForm.jsx';
import ServerBaseUrlField from './ServerBaseUrlField.jsx';
import { useToast } from '../design-system/toast.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useData, useQuery } from '../contexts/DataContext.jsx';
import { fileToDataUrl, toPersianDigits } from '../utils/format.js';
import { getUiScale, setUiScale, resetUiScale } from '../utils/uiScale.js';
import { PREFERENCE_ITEMS, roleLabel } from '../utils/labels.js';

const TABS = [
  { id: 'account', label: 'حساب کاربری', sub: 'نام، تصویر و شماره همراه', icon: UserRound, tone: '#4e63f5' },
  { id: 'security', label: 'امنیت و ورود', sub: 'تغییر رمز عبور و خروج از حساب', icon: ShieldCheck, tone: '#14a986' },
  { id: 'display', label: 'نمایش و مقیاس', sub: 'اندازهٔ رابط کاربری', icon: ZoomIn, tone: '#8b5cf6' },
  { id: 'notifications', label: 'اعلان‌ها و صداها', sub: 'روش دریافت و صدای اعلان‌ها', icon: BellRing, tone: '#ec4899' },
  { id: 'connection', label: 'ارتباط و سرور', sub: 'وضعیت اتصال و حساب فعال', icon: Wifi, tone: '#0ea5e9' },
  { id: 'language', label: 'زبان', sub: 'فارسی', icon: Languages, tone: '#f59e0b' },
  { id: 'about', label: 'درباره و پشتیبانی', sub: 'نسخهٔ ۲.۰.۰', icon: Info, tone: '#64748b' },
];

const TAB_TITLES = {
  account: 'حساب کاربری',
  security: 'امنیت و ورود',
  display: 'نمایش و مقیاس',
  notifications: 'اعلان‌ها و صداها',
  connection: 'ارتباط و سرور',
  language: 'زبان',
  about: 'درباره و پشتیبانی',
};

export default function SettingsDialog({ open, onClose, initialTab = null }) {
  const [tab, setTab] = useState(initialTab || 'account');
  const [pane, setPane] = useState(initialTab ? 'content' : 'list'); // mobile: list | content

  const pick = (id) => {
    setTab(id);
    setPane('content');
  };

  useEffect(() => {
    if (!open) return;
    setTab(initialTab || 'account');
    setPane(initialTab ? 'content' : 'list');
  }, [open, initialTab]);

  return (
    <Modal open={open} onClose={onClose} size="lg" className="settings-dialog" hideClose>
      <div className={`setdlg ${pane === 'content' ? 'pane-content' : 'pane-list'}`}>
        {/* ستون فهرست (راست در RTL) */}
        <aside className="setdlg-side" aria-label="فهرست تنظیمات">
          <header className="setdlg-side-head">
            <h3>تنظیمات</h3>
            <IconButton icon={X} size="sm" variant="soft" label="بستن تنظیمات" onClick={onClose} />
          </header>
          <SettingsList active={tab} onPick={pick} />
        </aside>

        {/* پنل محتوای تب فعال (چپ در RTL) */}
        <section className="setdlg-main" aria-label={TAB_TITLES[tab]}>
          <header className="setdlg-main-head">
            <button type="button" className="setdlg-back" onClick={() => setPane('list')} aria-label="بازگشت به فهرست تنظیمات">
              <ChevronRight size={20} />
            </button>
            <h3>{TAB_TITLES[tab]}</h3>
            <IconButton icon={X} size="sm" variant="soft" label="بستن تنظیمات" onClick={onClose} className="setdlg-close-mobile" />
          </header>
          <div className="setdlg-body" key={tab}>
            {tab === 'account' && <AccountTab />}
            {tab === 'security' && <SecurityTab onClose={onClose} />}
            {tab === 'display' && <DisplayTab />}
            {tab === 'notifications' && <NotificationsTab />}
            {tab === 'connection' && <ConnectionTab />}
            {tab === 'language' && <LanguageTab />}
            {tab === 'about' && <AboutTab onClose={onClose} />}
          </div>
        </section>
      </div>
    </Modal>
  );
}

function SettingsList({ active, onPick }) {
  const { user } = useAuth();
  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.phone_number || 'کاربر پارتمان';
  return (
    <>
      <button type="button" className={`setdlg-user ${active === 'account' ? 'active' : ''}`} onClick={() => onPick('account')}>
        <Avatar name={fullName} src={user?.avatar} size="lg" />
        <span className="setdlg-user-copy">
          <strong>{fullName}</strong>
          <span className="ltr">{user?.phone_number || ''}</span>
        </span>
        <ChevronLeft size={16} className="setdlg-user-chevron" />
      </button>
      <nav className="setdlg-nav">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              type="button"
              key={t.id}
              className={`setdlg-item ${active === t.id ? 'active' : ''}`}
              onClick={() => onPick(t.id)}
            >
              <span className="setdlg-item-icon" style={{ background: `${t.tone}14`, color: t.tone }}><Icon size={19} /></span>
              <span className="setdlg-item-copy">
                <span className="setdlg-item-label">{t.label}</span>
                <span className="setdlg-item-sub">{t.sub}</span>
              </span>
              <ChevronLeft size={15} className="setdlg-item-chevron" />
            </button>
          );
        })}
      </nav>
    </>
  );
}

/* ---------------- تب حساب کاربری ---------------- */
function AccountTab() {
  const { user } = useAuth();
  const data = useData();
  const toast = useToast();
  const profileQ = useQuery('getusers_me_profile');
  const meQ = useQuery('getusers_me');
  const fileRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);

  const p = useMemo(() => ({ ...(user || {}), ...(meQ.data || {}), ...(profileQ.data || {}) }), [user, meQ.data, profileQ.data]);

  const onPickAvatar = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast.error('حجم تصویر پروفایل باید کمتر از ۲ مگابایت باشد.'); return; }
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToDataUrl(f);
      setAvatarPreview(dataUrl);
      await data.mutate('putusers_me_profile', {
        body: { first_name: p.first_name || 'کاربر', last_name: p.last_name || 'پارتمان', phone_number: p.phone_number || undefined, avatar: dataUrl },
      }, { successMessage: 'عکس پروفایل ذخیره شد.', invalidate: ['Users'] });
      profileQ.refetch(); meQ.refetch();
    } catch (err) {
      toast.error(err?.message || 'ذخیره تصویر انجام نشد.');
    } finally {
      setAvatarBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="stack">
      <div className="setdlg-avatar-row">
        <div className="setdlg-avatar-wrap">
          <Avatar name={`${p.first_name || ''} ${p.last_name || ''}`} size="xl" src={avatarPreview || p.avatar} />
          <button type="button" className="setdlg-avatar-btn" onClick={() => fileRef.current?.click()} title="تغییر عکس پروفایل" aria-label="تغییر عکس پروفایل">
            <Camera size={15} />
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickAvatar} disabled={avatarBusy} />
        </div>
        <div className="setdlg-avatar-copy">
          <strong>{[p.first_name, p.last_name].filter(Boolean).join(' ') || 'کاربر پارتمان'}</strong>
          <span className="ltr">{p.phone_number || '—'}</span>
          {avatarBusy && <Badge tone="amber">در حال آپلود تصویر...</Badge>}
        </div>
      </div>

      <SmartForm
        key={JSON.stringify({ fn: p.first_name, ln: p.last_name, ph: p.phone_number })}
        initialValues={{ first_name: p.first_name || '', last_name: p.last_name || '', phone_number: p.phone_number || '' }}
        fields={[
          { name: 'first_name', label: 'نام', required: true },
          { name: 'last_name', label: 'نام خانوادگی', required: true },
          { name: 'phone_number', type: 'phone', label: 'شماره همراه', required: true, full: true },
        ]}
        onSubmit={async (vals) => {
          const body = { first_name: vals.first_name, last_name: vals.last_name, phone_number: vals.phone_number };
          if (avatarPreview) body.avatar = avatarPreview;
          return await data.mutate('putusers_me_profile', { body }, { toast: false, successMessage: 'اطلاعات پروفایل شما با موفقیت به‌روزرسانی شد.' });
        }}
        onSuccess={() => { profileQ.refetch(); meQ.refetch(); }}
        submitText="ذخیره تغییرات"
      />
    </div>
  );
}

/* ---------------- تب امنیت و ورود ---------------- */
function SecurityTab({ onClose }) {
  const { logout } = useAuth();
  const confirm = useConfirm();

  const handleLogout = async () => {
    const ok = await confirm({ title: 'خروج از حساب کاربری', message: 'مطمئن هستید که می‌خواهید از حساب خود خارج شوید؟', tone: 'danger' });
    if (!ok) return;
    onClose?.();
    logout();
  };

  return (
    <div className="stack">
      <div className="setdlg-block">
        <h4 className="setdlg-block-title">تغییر رمز عبور</h4>
        <SmartForm
          operation="putusers_me_password"
          initialValues={{ password: '' }}
          fields={[{ name: 'password', label: 'رمز عبور جدید', type: 'password', minLength: 6, required: true, full: true, placeholder: 'حداقل ۶ کاراکتر' }]}
          submitText="ذخیره رمز عبور جدید"
          successMessage="رمز عبور حساب شما با موفقیت تغییر کرد. از این پس با رمز جدید وارد شوید."
        />
      </div>

      <div className="setdlg-block">
        <h4 className="setdlg-block-title">نشست فعلی</h4>
        <div className="between wrap gap-10">
          <p className="muted small">با خروج از حساب، نشست فعلی شما در این مرورگر پایان می‌یابد.</p>
          <Button variant="danger-soft" icon={LogOut} onClick={handleLogout}>خروج از حساب کاربری</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- تب نمایش و مقیاس ---------------- */
function DisplayTab() {
  const [scale, setScale] = useState(() => getUiScale());

  const change = (v) => setScale(setUiScale(Number(v)));
  const reset = () => setScale(resetUiScale());

  return (
    <div className="stack">
      <div className="setdlg-block">
        <h4 className="setdlg-block-title">مقیاس رابط کاربری</h4>
        <p className="muted small">اندازهٔ نوشته‌ها و اجزای برنامه را در این مرورگر تنظیم کنید.</p>
        <div className="setdlg-scale-row">
          <input
            type="range"
            min={90}
            max={150}
            step={5}
            value={scale}
            onChange={(e) => change(e.target.value)}
            className="setdlg-scale-slider"
            style={{ '--fill': `${(((scale - 90) / 60) * 100).toFixed(1)}%` }}
            aria-label="مقیاس رابط کاربری"
          />
          <span className="setdlg-scale-value">{toPersianDigits(scale)}٪</span>
        </div>
        <div className="row justify-end mt-12">
          <Button variant="soft" size="sm" onClick={reset}>بازگشت به اندازهٔ پیش‌فرض ({toPersianDigits(100)}٪)</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- تب اعلان‌ها و صداها ---------------- */
const SOUND_PREFERENCE_KEY = 'parteman.notificationSound.v1';

function readSoundPreference() {
  try { return localStorage.getItem(SOUND_PREFERENCE_KEY) !== 'off'; } catch { return true; }
}

function NotificationsTab() {
  const q = useQuery('getnotifications_preferences');
  const data = useData();
  const toast = useToast();
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);

  const source = q.data || {};
  const current = draft || Object.fromEntries(PREFERENCE_ITEMS.map((item) => {
    const value = source[item.key] || {};
    return [item.key, { in_app: Boolean(value.in_app), sms: Boolean(value.sms) }];
  }));

  const update = (key, field, value) => {
    setDraft({ ...current, [key]: { ...(current[key] || {}), [field]: value } });
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try { localStorage.setItem(SOUND_PREFERENCE_KEY, next ? 'on' : 'off'); } catch { /* private browsing */ }
    toast.info(next ? 'صدای اعلان‌ها فعال شد.' : 'صدای اعلان‌ها غیرفعال شد.');
  };

  const save = async () => {
    setBusy(true);
    try {
      const payload = Object.fromEntries(PREFERENCE_ITEMS.map((item) => [item.key, {
        in_app: Boolean(current[item.key]?.in_app),
        sms: Boolean(current[item.key]?.sms),
      }]));
      await data.mutate('putnotifications_preferences', { body: payload }, {
        invalidate: ['Notifications'],
        successMessage: 'تنظیمات اعلان ذخیره شد.',
      });
      setDraft(null);
      q.refetch();
    } catch (error) {
      toast.error(error?.message || 'ذخیره تنظیمات انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="setdlg-block">
        <div className="between wrap gap-10">
          <div>
            <h4 className="setdlg-block-title">صدای اعلان‌ها</h4>
            <p className="muted small">این تنظیم در همین مرورگر ذخیره می‌شود.</p>
          </div>
          <label className="switch-inline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={soundEnabled} onChange={toggleSound} aria-label="فعال بودن صدای اعلان‌ها" />
            <span className="small">{soundEnabled ? 'فعال' : 'غیرفعال'}</span>
          </label>
        </div>
      </div>

      <div className="setdlg-block">
        <h4 className="setdlg-block-title">روش دریافت اعلان‌ها</h4>
        <p className="muted small">برای هر رویداد، دریافت اعلان داخل برنامه یا پیامک را انتخاب کنید.</p>
        {q.loading ? <p className="muted small">در حال دریافت تنظیمات...</p> : (
          <div className="stack mt-12">
            {PREFERENCE_ITEMS.map((item) => (
              <div key={item.key} className="between wrap gap-10 card card-padded" style={{ background: '#fafbff' }}>
                <div>
                  <div className="fw-700 fs-13">{item.label}</div>
                  <div className="muted small mt-4">{item.description}</div>
                </div>
                <div className="row gap-16">
                  <label className="switch-inline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(current[item.key]?.sms)}
                      onChange={(event) => update(item.key, 'sms', event.target.checked)}
                      aria-label={`${item.label} با پیامک`}
                    />
                    <span className="small"><Smartphone size={13} /> پیامک</span>
                  </label>
                  <label className="switch-inline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(current[item.key]?.in_app)}
                      onChange={(event) => update(item.key, 'in_app', event.target.checked)}
                      aria-label={`${item.label} داخل برنامه`}
                    />
                    <span className="small"><Globe size={13} /> داخل برنامه</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="row justify-end mt-12">
          <Button variant="primary" icon={Send} loading={busy} onClick={save}>ذخیره تنظیمات اعلان</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- تب ارتباط و سرور ---------------- */
function ConnectionTab() {
  const { connection, checkConnectionNow, activeContext, effectiveRole } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const checking = busy || connection?.checking;
  const status = checking
    ? { label: 'در حال بررسی...', tone: 'gray' }
    : connection?.reachable
      ? { label: 'برقرار', tone: 'mint' }
      : connection?.reachable === false
        ? { label: 'برقرار نیست', tone: 'red' }
        : { label: 'در حال بررسی', tone: 'gray' };

  const check = async () => {
    setBusy(true);
    try {
      const ok = await checkConnectionNow?.();
      toast[ok ? 'success' : 'error'](ok ? 'ارتباط برقرار است.' : 'ارتباط برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="setdlg-block">
        <ServerBaseUrlField />
      </div>

      <div className="setdlg-block">
        <div className="between wrap gap-10">
          <h4 className="setdlg-block-title">وضعیت اتصال</h4>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="muted small">برای اطمینان از باز شدن برنامه، وضعیت ارتباط را بررسی کنید.</p>
        <Button variant="soft" icon={RefreshCw} loading={checking} onClick={check}>بررسی مجدد ارتباط</Button>
      </div>

      <div className="setdlg-block">
        <h4 className="setdlg-block-title">حساب و ساختمان فعال</h4>
        <div className="stack" style={{ gap: 5 }}>
          <strong>{activeContext?.title || 'حساب و ساختمان من'}</strong>
          <span className="muted small">{roleLabel(effectiveRole)}</span>
        </div>
        <p className="muted small mt-12">برای تغییر حساب یا ساختمان، از منوی بالای صفحه اقدام کنید.</p>
      </div>
    </div>
  );
}

/* ---------------- تب زبان ---------------- */
function LanguageTab() {
  const toast = useToast();
  return (
    <div className="stack">
      <div className="setdlg-block">
        <h4 className="setdlg-block-title">زبان برنامه</h4>
        <div className="setdlg-lang">
          <button type="button" className="setdlg-lang-item active" onClick={() => {}}>
            <span className="setdlg-lang-flag">🇮🇷</span>
            <span className="setdlg-item-copy">
              <span className="setdlg-item-label">فارسی</span>
              <span className="setdlg-item-sub">زبان پیش‌فرض برنامه</span>
            </span>
            <Check size={18} className="setdlg-lang-check" />
          </button>
          <button
            type="button"
            className="setdlg-lang-item"
            onClick={() => toast.info('زبان انگلیسی به‌زودی به برنامه اضافه می‌شود.')}
          >
            <span className="setdlg-lang-flag">🇬🇧</span>
            <span className="setdlg-item-copy">
              <span className="setdlg-item-label">English</span>
              <span className="setdlg-item-sub">قابل استفاده نیست</span>
            </span>
            <Badge tone="gray">به‌زودی</Badge>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- تب درباره و پشتیبانی ---------------- */
function AboutTab({ onClose }) {
  const navigate = useNavigate();
  return (
    <div className="stack">
      <div className="setdlg-about-hero">
        <div className="brand-mark" style={{ width: 56, height: 56, borderRadius: 18 }}><Building2 size={30} strokeWidth={2.2} /></div>
        <div>
          <h3 className="fw-800">پارتمان</h3>
          <p className="muted small">مدیریت هوشمند ساختمان و مجتمع</p>
        </div>
        <Badge tone="blue">نسخهٔ {toPersianDigits('2.0.0')}</Badge>
      </div>

      <div className="setdlg-block">
        <h4 className="setdlg-block-title">دربارهٔ برنامه</h4>
        <p className="muted" style={{ lineHeight: 2 }}>
          پارتمان سامانهٔ یکپارچهٔ مدیریت ساختمان است: شارژ ماهانه و تسهیم شفاف، قبوض و کیف پول،
          نظرسنجی‌ها، پیام‌رسان همسایگان، رزرو امکانات، تعمیرات و مدیریت واحدها — همه در یک تجربهٔ ساده و امن.
        </p>
      </div>

      <div className="setdlg-block">
        <h4 className="setdlg-block-title">پشتیبانی</h4>
        <div className="between wrap gap-10">
          <p className="muted small">برای پیگیری مشکلات و دریافت راهنمایی، با مدیر ساختمان خود در پیام‌رسان گفتگو کنید.</p>
          <Button variant="primary" icon={MessageCircle} onClick={() => { onClose?.(); navigate('/messenger'); }}>گفتگو با پشتیبانی</Button>
        </div>
      </div>
    </div>
  );
}
