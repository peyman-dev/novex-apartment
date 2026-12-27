import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Server, Database, Globe2, HeartPulse, RefreshCw, CheckCircle2, XCircle, Gauge } from 'lucide-react';
import { exec, getTransportMode, operationMap } from '../../api/client.js';
import { PageHeader, SectionCard, Button, Badge, DetailGrid, JsonPreview } from '../../design-system/primitives.jsx';
import { toPersianDigits } from '../../utils/format.js';

const PROBES = [
  { id: 'healthz', title: 'liveness سرویس اصلی (healthz)', desc: 'مسیر /healthz — وضعیت زنده بودن سرویس', icon: HeartPulse },
  { id: 'readyz', title: 'آمادگی messenger-go (readyz)', desc: 'مسیر /readyz — اتصال پایگاه داده و Redis', icon: Database },
  { id: 'go_healthz', title: 'سلامت go-api از gateway', desc: 'مسیر /go-healthz — دروازه اصلی به سرویس Go', icon: Server },
  { id: 'gateway_stage', title: 'مرحله Gateway (Canary)', desc: 'مسیر /gateway-stage — درصد تغییر مسیر ترافیک', icon: Globe2 },
];

export default function HealthPage() {
  const [results, setResults] = useState({});
  const [runningAll, setRunningAll] = useState(false);

  const runOne = useCallback(async (opId) => {
    const t0 = performance.now();
    setResults((prev) => ({ ...prev, [opId]: { ...(prev[opId] || {}), loading: true } }));
    try {
      const res = await exec(opId, { timeout: 5000 });
      const ms = Math.round(performance.now() - t0);
      setResults((prev) => ({ ...prev, [opId]: { ok: true, status: res.status || 200, ms, data: res.data, raw: res.raw, loading: false } }));
    } catch (e) {
      const ms = Math.round(performance.now() - t0);
      setResults((prev) => ({ ...prev, [opId]: { ok: false, status: e?.status || 0, ms, error: e?.message || 'عدم پاسخگویی', loading: false } }));
    }
  }, []);

  const runAll = useCallback(async () => {
    setRunningAll(true);
    await Promise.all(PROBES.map((p) => runOne(p.id)));
    setRunningAll(false);
  }, [runOne]);

  useEffect(() => { runAll(); }, [runAll]);

  const isMock = getTransportMode() === 'mock';

  return (
    <div className="stack-lg">
      <PageHeader
        title="سلامت زیرساخت و سرویس‌ها (Health)"
        subtitle="بررسی زنده سرویس‌های liveness، readiness و مرحله Gateway بر اساس مسیرهای سلامت سند OpenAPI"
        icon={Activity}
        actions={<Button variant="primary" icon={RefreshCw} loading={runningAll} onClick={runAll}>اجرای مجدد همه تست‌های سلامت</Button>}
      />

      <div className="health-grid">
        {PROBES.map((p) => {
          const r = results[p.id] || {};
          const Icon = p.icon;
          return (
            <div className="health-card stack" key={p.id} style={{ alignItems: 'center' }}>
              <div className={`health-dot ${r.loading || !r.status && r.ok !== false ? '' : r.ok ? 'ok' : 'fail'}`} style={{ margin: 0 }} />
              <Icon size={24} color="var(--primary)" />
              <div className="fw-800 fs-14">{p.title}</div>
              <p className="muted small" style={{ fontSize: 11 }}>{p.desc}</p>
              {r.loading ? <Badge tone="gray">در حال ارسال درخواست...</Badge> : (
                <Badge tone={r.ok ? 'mint' : 'red'}>{r.ok ? `سالم (HTTP ${toPersianDigits(r.status || 200)})` : `خطا / عدم دسترسی`}</Badge>
              )}
              <div className="small muted">زمان پاسخ: <b>{toPersianDigits(r.ms || 0)} میلی‌ثانیه</b></div>
              <Button size="sm" variant="soft" loading={r.loading} onClick={() => runOne(p.id)}>تست جداگانه این مسیر</Button>
            </div>
          );
        })}
      </div>

      <SectionCard
        title="خروجی خام پاسخ مسیرهای سلامت"
        subtitle={isMock ? 'در حالت آزمایشی پاسخ‌های نمونه طبق قرارداد OpenAPI از شبیه‌ساز محلی دریافت می‌شوند.' : 'پاسخ مستقیم دریافت‌شده از گیت‌وی سرور اصلی (مسیرهای ریشه /healthz و /go-healthz بدون پیشوند /api/v1 در ارتباط مستقیم)'}
        icon={Gauge}
      >
        <div className="grid-2">
          {PROBES.map((p) => {
            const r = results[p.id];
            return (
              <div className="card card-padded" key={p.id} style={{ background: 'var(--surface-soft)' }}>
                <div className="between mb-8">
                  <span className="fw-700 small ltr">{operationMap[p.id]?.path}</span>
                  <Badge tone={r?.ok ? 'mint' : r?.ok === false ? 'red' : 'gray'}>{operationMap[p.id]?.method} {r?.status || '—'}</Badge>
                </div>
                {r?.error ? <p className="small" style={{ color: 'var(--red)' }}>{r.error}</p> : (
                  <code className="small" dir="ltr" style={{ display: 'block', wordBreak: 'break-all' }}>
                    {JSON.stringify(r?.data !== undefined ? r.data : (r?.raw ?? '...'))}
                  </code>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
