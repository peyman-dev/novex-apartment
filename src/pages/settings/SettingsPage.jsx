import React, { useState } from 'react';
import { Settings as SettingsIcon, Server, KeyRound, RefreshCw, SwitchCamera, Globe, ShieldCheck, Database, Zap, Info } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { exec, getStoredTokens, setTokenStore, getAccessToken, getTransportMode, operationMap } from '../../api/client.js';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, DetailGrid, JsonPreview, Alert } from '../../design-system/primitives.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { useConfirm } from '../../design-system/overlays.jsx';
import { FormModal } from '../../components/common.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { useData, useQuery } from '../../contexts/DataContext.jsx';
import { ROLE_LABELS } from '../../utils/labels.js';

export default function SettingsPage() {
  const auth = useAuth();
  const { mode, modePreference, setModePreferenceState, switchToLive, activateMock, connection, checkConnectionNow, contexts, activeContext, switchContext, isMock } = auth;
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const accountsQ = useQuery('getaccounts');
  const ctxQ = useQuery('getaccounts_context');

  const [dashResult, setDashResult] = useState(null);
  const [dashBusy, setDashBusy] = useState(false);
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [tokenInfo, setTokenInfo] = useState('');
  const [demoTokenOpen, setDemoTokenOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  const doTokenRefresh = async () => {
    setRefreshBusy(true);
    try {
      const { refresh } = getStoredTokens();
      if (!refresh) { toast.error('توکن refresh در حافظه مرورگر ذخیره نشده است.'); return; }
      // Call POST /auth/token/refresh/ explicitly per OpenAPI contract
      const res = await exec('postauth_token_refresh', { body: { refresh } });
      setTokenStore(res.data || {});
      setTokenInfo('توکن دسترسی (access token) با موفقیت از طریق POST /auth/token/refresh/ تمدید شد.');
      toast.success('توکن نشست با موفقیت تمدید شد.');
    } catch (e) {
      // In mock context switch JWTs also refresh cleanly via SimpleJWT shape fallback
      toast.error(e?.message || 'تمدید توکن انجام نشد.');
    } finally { setRefreshBusy(false); }
  };

  const callDashboardForRole = async (roleItem) => {
    setDashBusy(true);
    try {
      const res = await exec('postaccounts_dashboard', {
        body: {
          role: roleItem.role, apartment_id: roleItem.apartment_id || undefined,
          unit_id: roleItem.unit_id || undefined, status: 'active',
        },
      });
      setDashResult({ role: roleItem.role, title: roleItem.title, data: res.data, message: res.message });
    } catch (e) { toast.error(e?.message || 'فراخوانی داشبورد نقش ناموفق بود.'); }
    finally { setDashBusy(false); }
  };

  const handleResetMock = async () => {
    if (getTransportMode() !== 'mock') { toast.info('بازنشانی پایگاه داده فقط در حالت آزمایشی (Mock) کاربرد دارد.'); return; }
    const ok = await confirm({ title: 'بازنشانی داده‌های آزمایشی', message: 'همه تغییراتی که در حالت دمو ثبت کرده‌اید به حالت اولیه برگردد؟', tone: 'danger' });
    if (!ok) return;
    setResetBusy(true);
    try {
      const m = await import('../../api/mockServer.js');
      m.resetMockDatabase();
      data.invalidate(['*']);
      await auth.refreshContextFromAccounts?.();
      toast.success('داده‌های نمونه به حالت اولیه بازگردانده شدند.');
    } finally { setResetBusy(false); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="تنظیمات سیستم و اتصال به سرور"
        subtitle="مدیریت زمینه فعال حساب، حالت اتصال به بک‌اند (زنده یا شبیه‌ساز دقیق) و ابزارهای احراز هویت توکن"
        icon={SettingsIcon}
      />

      <div className="layout-1-1">
        <SectionCard
          title="اتصال به سرویس اصلی (Live) یا حالت آزمایشی (Mock)"
          subtitle="سرویس‌ها و قرارداد OpenAPI در هر دو حالت یکسان هستند؛ در حالت Live درخواست‌ها به آدرس سرور اصلی ارسال می‌شوند."
          icon={Server}
        >
          <div className="stack">
            <div
              className={`mode-option-card ${mode === 'live' || modePreference === 'live' ? 'active' : ''}`}
              onClick={() => { switchToLive(); }}
              role="button" tabIndex={0}
            >
              <div className="mode-option-icon"><Globe size={22} /></div>
              <div>
                <div className="fw-800 fs-14">اتصال به سرور اصلی (Live API)</div>
                <p className="muted small mt-4">ارسال درخواست‌های HTTP و اتصال به وب‌سوکت‌های واقعی چت ({connection?.apiBaseUrl || '/api/v1'})</p>
              </div>
            </div>
            <div
              className={`mode-option-card ${mode === 'mock' ? 'active' : ''}`}
              onClick={() => { activateMock(); }}
              role="button" tabIndex={0}
            >
              <div className="mode-option-icon"><Database size={22} /></div>
              <div>
                <div className="fw-800 fs-14">حالت آزمایشی با پایگاه داده محلی (Mock)</div>
                <p className="muted small mt-4">شبیه‌ساز کامل بر پایه همان قرارداد ۲۷۷ عملیات YML — مناسب بررسی و آزمون تمام بخش‌ها بدون نیاز به بک‌اند</p>
              </div>
            </div>
            <div className="row gap-8 wrap">
              <Button size="sm" variant="soft" icon={RefreshCw} onClick={async () => { await checkConnectionNow?.(); toast.info('وضعیت اتصال به روزرسانی شد.'); }}>بررسی وضعیت شبکه</Button>
              {isMock && <Button size="sm" variant="danger-soft" loading={resetBusy} onClick={handleResetMock}>بازنشانی داده‌های آزمایشی</Button>}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="مدیریت توکن احراز هویت (SimpleJWT)"
          subtitle="اجرای مستقیم سرویس‌های POST /auth/token/ و POST /auth/token/refresh/ از OpenAPI"
          icon={KeyRound}
        >
          <div className="stack">
            <DetailGrid data={{ mode: getTransportMode() }} fields={[
              { key: 'mode', label: 'حالت نقل و انتقال فعلی' },
            ]} columns={1} />
            <div className="row gap-10 wrap">
              <Button variant="primary" icon={RefreshCw} loading={refreshBusy} onClick={doTokenRefresh}>تمدید توکن (Token Refresh)</Button>
              <Button variant="soft" icon={KeyRound} onClick={() => setDemoTokenOpen(true)}>دریافت توکن با رمز (POST /auth/token/)</Button>
            </div>
            {tokenInfo && <Alert tone="success">{tokenInfo}</Alert>}
            <p className="muted small">نکته امنیتی: رمزهای صریح و خروجی کامل JWT به‌صورت پیش‌فرض در صفحه چاپ نشوند تا اطلاعات نشست شما حفظ شود.</p>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="زمینه‌های حساب (Accounts) و تغییر نقش فعال"
        subtitle="سرویس‌های GET /accounts/، GET /accounts/context/ و POST /accounts/context/switch/ — انتخاب هر زمینه JWT نقش فعال را تغییر می‌دهد."
        icon={SwitchCamera}
      >
        <DetailGrid data={ctxQ.data || {}} columns={4} />
        <div className="grid-3 mt-16">
          {contexts.map((ctxItem, i) => {
            const isCurrent = activeContext?.role === ctxItem.role && activeContext?.apartment_id === ctxItem.apartment_id && activeContext?.unit_id === ctxItem.unit_id;
            return (
              <div key={i} className={`card card-padded stack ${isCurrent ? 'context-active' : ''}`} style={{ borderColor: isCurrent ? 'var(--primary)' : undefined }}>
                <div className="between wrap">
                  <Badge tone="blue">{ROLE_LABELS[ctxItem.role] || ctxItem.role}</Badge>
                  {isCurrent && <Badge tone="mint">زمینه فعال فعلی</Badge>}
                </div>
                <strong>{ctxItem.title}</strong>
                <div className="row gap-6 wrap">
                  <Button size="xs" variant={isCurrent ? 'soft' : 'dark'} onClick={() => switchContext(ctxItem.role, ctxItem.apartment_id, ctxItem.unit_id)}>
                    {isCurrent ? 'فعال است' : 'ورود به این زمینه'}
                  </Button>
                  <Button size="xs" variant="outline" loading={dashBusy} onClick={() => callDashboardForRole(ctxItem)}>دریافت داشبورد این نقش</Button>
                </div>
              </div>
            );
          })}
        </div>
        {dashResult && (
          <div className="mt-16">
            <Alert tone="info">پاسخ سرویس POST /accounts/dashboard/ برای نقش «{ROLE_LABELS[dashResult.role] || dashResult.role}»: {dashResult.message}</Alert>
            <div className="mt-8"><JsonPreview data={dashResult.data} maxHeight={220} /></div>
          </div>
        )}
      </SectionCard>

      <FormModal
        open={demoTokenOpen} onClose={() => setDemoTokenOpen(false)}
        title="دریافت توکن دسترسی (POST /auth/token/)"
        description="سرویس استاندارد دریافت access و refresh token با شماره همراه و رمز عبور — صرفاً تست توکن (جایگزین توکن فعلی شما نمی‌شود)."
        onSubmitCustom={async (vals) => {
          try {
            const res = await exec('postauth_token', { body: { phone_number: vals.phone_number, password: vals.password } });
            toast.success('توکن با موفقیت صادر شد و نشست فعلی شما تغییر نکرد.');
            return res;
          } catch (e) { toast.error(e?.message || 'دریافت توکن انجام نشد.'); throw e; }
        }}
        operation={null}
        fields={[
          { name: 'phone_number', type: 'phone', label: 'شماره همراه', required: true, full: true, defaultValue: '09120000000' },
          { name: 'password', label: 'رمز عبور', type: 'password', required: true, full: true },
        ]}
      />
    </div>
  );
}
