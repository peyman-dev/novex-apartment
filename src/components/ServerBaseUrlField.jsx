import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Server, RefreshCw, RotateCcw, Save, PlugZap, Info } from 'lucide-react';
import { Button, Badge, Alert } from '../design-system/primitives.jsx';
import { Input } from '../design-system/form.jsx';
import { useToast } from '../design-system/toast.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getBaseUrl, getConfiguredBaseUrl, normalizeBaseUrl, isValidBaseUrl, describeBaseUrl } from '../api/client.js';

/**
 * کنترل یکپارچهٔ BASE_URL.
 * در صفحهٔ ورود و در «تنظیمات ← ارتباط و سرور» استفاده می‌شود تا آدرس سرور
 * از همان اولین درخواست (ورود/ثبت‌نام) قابل تغییر باشد.
 */
export default function ServerBaseUrlField({ compact = false, onApplied }) {
  const { applyBaseUrl, connection, checkConnectionNow } = useAuth();
  const toast = useToast();
  const [value, setValue] = useState(() => getBaseUrl());
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => { setValue(getBaseUrl()); }, []);

  const configuredBaseUrl = getConfiguredBaseUrl();
  const preview = useMemo(() => describeBaseUrl(isValidBaseUrl(value) ? value : ''), [value]);
  const valid = isValidBaseUrl(value);
  const dirty = normalizeBaseUrl(value) !== getBaseUrl();

  const source = preview.source;
  const sourceLabel = source === 'runtime'
    ? 'ذخیره‌شده در این دستگاه'
    : source === 'runtime-config'
      ? 'از runtime-config.js'
      : source === 'env'
        ? 'از فایل محیطی'
        : 'پیش‌فرض (همین دامنه)';

  const check = useCallback(async () => {
    setChecking(true);
    try {
      const ok = await checkConnectionNow?.();
      toast[ok ? 'success' : 'error'](ok ? 'ارتباط با سرور برقرار است.' : 'ارتباط با سرور برقرار نشد.');
    } finally {
      setChecking(false);
    }
  }, [checkConnectionNow, toast]);

  const save = async () => {
    setTouched(true);
    if (!isValidBaseUrl(value)) {
      setError('آدرس معتبر نیست. نمونه: https://api.example.com یا /api/v1');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const cfg = await applyBaseUrl(normalizeBaseUrl(value));
      toast.success('آدرس سرور ذخیره شد. لطفاً دوباره وارد شوید.');
      onApplied?.(cfg);
    } catch (err) {
      setError(err?.message || 'ذخیرهٔ آدرس سرور انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: compact ? 10 : 12 }}>
      <div className="between wrap gap-8">
        <div className="row gap-8" style={{ alignItems: 'center' }}>
          <span className="setdlg-item-icon" style={{ background: '#4e63f514', color: '#4e63f5' }}>
            <Server size={18} />
          </span>
          <div className="stack" style={{ gap: 2 }}>
            <strong className="fs-14">آدرس سرور (BASE_URL)</strong>
            <span className="muted small">تمام درخواست‌ها از ورود و ثبت‌نام تا آخرین سرویس از این آدرس عبور می‌کنند.</span>
          </div>
        </div>
        <Badge tone={source === 'default' ? 'gray' : 'blue'}>{sourceLabel}</Badge>
      </div>

      <Input
        label="BASE_URL"
        ltr
        placeholder="https://api.example.com  —  خالی یعنی همین دامنه (/api/v1)"
        value={value}
        onChange={(e) => { setValue(e.target.value); setError(''); setTouched(false); }}
        error={touched && !valid ? error || 'آدرس معتبر نیست.' : error}
        hint="اگر فقط دامنه وارد کنید، پیشوند /api/v1 به‌طور خودکار اضافه می‌شود."
      />

      <div className="stack" style={{ gap: 4 }}>
        <span className="muted small">سرویس‌ها: <b className="ltr">{preview.apiBaseUrl}</b></span>
        <span className="muted small">وب‌سوکت: <b className="ltr">{preview.wsBaseUrl}</b></span>
        {preview.devProxied && (
          <span className="muted small">
            در حال استفاده از پراکسی توسعه به <b className="ltr">{preview.devProxyTarget}</b> (بدون نیاز به CORS)
          </span>
        )}
        {configuredBaseUrl && !preview.devProxied && (
          <span className="muted small">مقدار پیش‌فرض استقرار: <b className="ltr">{configuredBaseUrl}</b></span>
        )}
        {preview.crossOrigin && (
          <span className="muted small">هشدار: این آدرس با دامنهٔ برنامه یکی نیست و به CORS نیاز دارد.</span>
        )}
      </div>

      <div className="row wrap gap-8">
        <Button variant="primary" size="sm" icon={Save} loading={busy} onClick={save} disabled={!valid && touched}>
          {dirty ? 'ذخیره و اتصال' : 'ذخیره و ورود مجدد'}
        </Button>
        <Button variant="soft" size="sm" icon={PlugZap} loading={checking || connection?.checking} onClick={check}>
          بررسی ارتباط
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={RotateCcw}
          onClick={() => { setValue(configuredBaseUrl); setError(''); setTouched(false); }}
          disabled={!value}
        >
          بازگردانی به پیش‌فرض
        </Button>
      </div>

      {connection?.reachable === false && (
        <Alert tone="warning">ارتباط با سرور برقرار نیست. آدرس را بررسی کنید یا از دکمهٔ «بررسی ارتباط» استفاده کنید.</Alert>
      )}
      {compact && (
        <p className="muted small row gap-4" style={{ alignItems: 'center' }}>
          <Info size={13} /> تغییر آدرس سرور، نشست فعلی را می‌بندد و شما را به صفحهٔ ورود برمی‌گرداند.
        </p>
      )}
    </div>
  );
}
