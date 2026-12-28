import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, RefreshCw, PlugZap, Settings2, Server, TriangleAlert, Cable, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../design-system/primitives.jsx';
import { useToast } from '../design-system/toast.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getApiBaseUrl, getBaseUrl, getEnvBaseUrl, isCrossOrigin, isDevProxyActive, getDevProxyTarget, probeBackend } from '../api/client.js';

/**
 * نشانگر حالت نمایشی + عیب‌یابی اتصال.
 * تا وقتی داده‌های واقعی از سرور نیامده باشد در همهٔ صفحات دیده می‌شود
 * و دقیقاً می‌گوید کدام آدرس صدا زده شد و چرا پاسخ نداد.
 */
export default function DemoModeBanner() {
  const { isMock, switchToLive, connection, baseUrl, lastApiError } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [open, setOpen] = useState(false);
  const [report, setReport] = useState(null);

  if (!isMock) return null;

  const apiBaseUrl = getApiBaseUrl();
  const envBaseUrl = getEnvBaseUrl();
  const crossOrigin = isCrossOrigin(apiBaseUrl);
  const proxied = isDevProxyActive();
  const suggestedProxyTarget = (() => {
    const source = envBaseUrl || apiBaseUrl;
    try { return /^https?:\/\//i.test(source) ? new URL(source).origin : ''; } catch { return ''; }
  })();

  const diagnose = async () => {
    setChecking(true);
    try {
      const probe = await probeBackend({ timeoutMs: 5000 });
      const info = {
        url: probe.url,
        ok: probe.ok,
        status: probe.status,
        errorName: probe.error?.name || '',
        at: new Date().toLocaleTimeString('fa-IR'),
      };
      setReport(info);
      setOpen(true);
      if (probe.ok) {
        toast.success('سرور پاسخ داد. اکنون وارد حساب واقعی خود شوید.');
        await switchToLive(baseUrl || '');
      } else {
        toast.error('سرور پاسخ نداد. جزئیات را در نوار زرد ببینید.');
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="demo-banner" role="status">
      <div className="demo-banner-main">
        <span className="demo-banner-icon"><FlaskConical size={18} /></span>
        <div className="demo-banner-copy">
          <strong>حالت نمایشی — این اعداد دادهٔ نمونه است، نه اطلاعات واقعی ساختمان شما</strong>
          <span className="small">
            سرور داده‌های واقعی پاسخ نداد؛ برای دیدن اطلاعات خودتان، اتصال را بررسی یا آدرس سرور را تنظیم کنید.
          </span>
        </div>
        <div className="demo-banner-actions">
          <Button size="xs" variant="primary" icon={PlugZap} loading={checking} onClick={diagnose}>اتصال به سرور واقعی</Button>
          <Button size="xs" variant="soft" icon={Settings2} onClick={() => navigate('/settings?tab=connection')}>آدرس سرور</Button>
          <Button size="xs" variant="ghost" icon={open ? ChevronUp : ChevronDown} onClick={() => setOpen((v) => !v)}>
            {open ? 'بستن جزئیات' : 'جزئیات اتصال'}
          </Button>
        </div>
      </div>

      {open && (
        <div className="demo-banner-details small">
          <div className="row wrap gap-8">
            <Server size={13} />
            <span>آدرس سرویس‌ها: <b className="ltr">{apiBaseUrl}</b></span>
            {envBaseUrl && <span className="muted">• تنظیم‌شده در .env: <b className="ltr">{envBaseUrl}</b></span>}
            {proxied && <span>• از طریق پراکسی توسعه به <b className="ltr">{getDevProxyTarget()}</b></span>}
          </div>

          {report && (
            <div className="row wrap gap-8">
              <Cable size={13} />
              <span>آخرین بررسی ({report.at}): <b className="ltr">{report.url}</b></span>
              {report.ok
                ? <span>• پاسخ {report.status}</span>
                : <span>• بدون پاسخ{report.status ? ` (کد ${report.status})` : ''}{report.errorName ? ` — ${report.errorName}` : ''}</span>}
            </div>
          )}

          <div className="demo-banner-hint">
            <TriangleAlert size={13} />
            {crossOrigin && !proxied ? (
              <span>
                این آدرس با دامنهٔ برنامه یکی نیست، پس مرورگر برای هر درخواست CORS لازم دارد.
                ساده‌ترین راه: در <b>.env</b> مقدار <b className="ltr">VITE_BASE_URL</b> را خالی بگذارید و
                {suggestedProxyTarget
                  ? <span> <b className="ltr">VITE_BACKEND_PROXY_TARGET={suggestedProxyTarget}</b> را تنظیم کنید؛</span>
                  : <span> <b className="ltr">VITE_BACKEND_PROXY_TARGET</b> را روی آدرس بک‌اند تنظیم کنید؛</span>}
                سپس سرور توسعه را <b>ری‌استارت</b> کنید.
              </span>
            ) : (
              <span>
                سرور در دسترس نیست. مطمئن شوید بک‌اند اجراست و روی همان آدرس گوش می‌دهد
                (اگر بک‌اند فقط روی 127.0.0.1 باشد، از آی‌پی شبکه پاسخ نمی‌دهد).
                بعد از تغییر <b>.env</b> حتماً <b className="ltr">npm run dev</b> را دوباره اجرا کنید.
              </span>
            )}
          </div>

          <div className="row wrap gap-8">
            <Button size="xs" variant="soft" icon={RefreshCw} loading={checking} onClick={diagnose}>بررسی مجدد حالا</Button>
            <span className="muted">• {connection?.message || 'بدون پیام'}</span>
          </div>

          {lastApiError && (
            <div className="row wrap gap-8">
              <TriangleAlert size={13} />
              <span>آخرین خطای سرویس: <b>{lastApiError.message}</b></span>
              {lastApiError.status ? <span>• کد {lastApiError.status}</span> : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
