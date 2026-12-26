import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Server, Database, Globe2, HeartPulse, RefreshCw } from 'lucide-react';
import { exec } from '../../api/client.js';
import { PageHeader, Button, Badge } from '../../design-system/primitives.jsx';
import { toPersianDigits } from '../../utils/format.js';

const PROBES = [
  { id: 'healthz', title: 'وضعیت برنامه اصلی', desc: 'بررسی در دسترس بودن برنامه', icon: HeartPulse },
  { id: 'readyz', title: 'وضعیت پیام‌رسان', desc: 'بررسی ارتباط پیام‌رسان', icon: Database },
  { id: 'go_healthz', title: 'وضعیت برنامه از مسیر اصلی', desc: 'بررسی پاسخ‌گویی برنامه', icon: Server },
  { id: 'gateway_stage', title: 'وضعیت انتشار', desc: 'بررسی نسخهٔ فعلی برنامه', icon: Globe2 },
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

  return (
    <div className="stack-lg">
      <PageHeader
        title="وضعیت بخش‌های برنامه"
        subtitle="بررسی وضعیت و پاسخ‌گویی بخش‌های برنامه"
        icon={Activity}
        actions={<Button variant="primary" icon={RefreshCw} loading={runningAll} onClick={runAll}>بررسی مجدد همه بخش‌ها</Button>}
      />

      <div className="health-grid">
        {PROBES.map((p) => {
          const r = results[p.id] || {};
          const Icon = p.icon;
          return (
            <div className="health-card stack" key={p.id} style={{ alignItems: 'center' }}>
              <div className={`health-dot ${r.loading || !r.status && r.ok !== false ? '' : r.ok ? 'ok' : 'fail'}`} style={{ margin: 0 }} />
              <Icon size={24} color="#4e63f5" />
              <div className="fw-800 fs-14">{p.title}</div>
              <p className="muted small" style={{ fontSize: 11 }}>{p.desc}</p>
              {r.loading ? <Badge tone="gray">در حال بررسی...</Badge> : (
                <Badge tone={r.ok ? 'mint' : 'red'}>{r.ok ? 'در دسترس' : 'در دسترس نیست'}</Badge>
              )}
              <div className="small muted">مدت بررسی: <b>{toPersianDigits(r.ms || 0)} میلی‌ثانیه</b></div>
              <Button size="sm" variant="soft" loading={r.loading} onClick={() => runOne(p.id)}>بررسی مجدد</Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
