import React, { useId, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
} from 'recharts';
import { Modal, Drawer, useConfirm } from '../design-system/overlays.jsx';
import { Button, StatusBadge, Badge, ProgressBar, Skeleton, EmptyState, ErrorState } from '../design-system/primitives.jsx';
import { useToast } from '../design-system/toast.jsx';
import { SmartForm } from './SmartForm.jsx';
import { useData } from '../contexts/DataContext.jsx';
import { formatMoney, formatDate, formatDateTime, formatNumber, toPersianDigits, cleanDisplayText, isUuid, displayPhone } from '../utils/format.js';
import { fieldLabel, statusLabel } from '../utils/labels.js';
import { valueLabel } from '../utils/options.js';

export function FormModal({
  open, onClose, title, description, size = 'md', fields = [], operation, pathParams = {},
  initialValues = {}, onSuccess, valuesBodyBuilder, onSubmit, submitText = 'ثبت و ذخیره',
  columns = 2, successMessage, invalidate = [], headerExtra, children, formId, hideCancel = false, onSubmitCustom,
}) {
  const initObj = typeof initialValues === 'function' ? initialValues() : initialValues;
  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size={size}>
      {open && (
        <SmartForm
          key={`${operation || 'custom'}-${initObj ? Object.keys(initObj).map((k) => `${k}:${typeof initObj[k] === 'object' ? 'obj' : String(initObj[k]).slice(0, 24)}`).join('|') : ''}`}
          id={formId}
          fields={fields}
          operation={operation}
          pathParams={pathParams}
          initialValues={initObj}
          onSuccess={(res, vals) => { onSuccess?.(res, vals); onClose?.(); }}
          onCancel={hideCancel ? undefined : onClose}
          valuesBodyBuilder={valuesBodyBuilder}
          onSubmit={onSubmit || onSubmitCustom}
          submitText={submitText}
          columns={columns}
          successMessage={successMessage}
          invalidate={invalidate}
          headerExtra={headerExtra}
        >
          {children}
        </SmartForm>
      )}
    </Modal>
  );
}

export function ActionButton({
  op, body, pathParams, query, confirm: confirmOpts, confirmMessage, confirmTitle,
  label, icon, variant = 'soft', size = 'sm', fullWidth = false, onSuccess, successMessage, invalidate = [], disabled,
}) {
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const run = async (e) => {
    e?.stopPropagation?.();
    if (confirmOpts || confirmMessage) {
      const opts = typeof confirmOpts === 'object' ? confirmOpts : { message: confirmMessage };
      const ok = await confirm({ title: confirmTitle || 'تأیید عملیات', tone: opts.tone || 'danger', ...opts });
      if (!ok) return;
    }
    setBusy(true);
    try {
      const args = { pathParams, query };
      if (body !== undefined) args.body = body;
      const res = await data.mutate(op, args, { invalidate, successMessage, toast: successMessage !== null });
      onSuccess?.(res);
    } catch (err) {
      toast.error(err?.message || 'انجام عملیات ناموفق بود.');
    } finally {
      setBusy(false);
    }
  };
  return <Button variant={variant} size={size} icon={icon} loading={busy} disabled={disabled} fullWidth={fullWidth} onClick={run}>{label}</Button>;
}

export function InfoFields({ items = [], data = {}, columns }) {
  const safe = data && typeof data === 'object' ? data : {};
  return (
    <div className="info-grid-box" style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` } : undefined}>
      {items.map((it) => {
        const label = it.label || fieldLabel(it.key);
        let val = it.render ? it.render(safe[it.key], safe) : (it.value !== undefined ? it.value : safe[it.key]);
        if (typeof val === 'string') {
          const cleaned = cleanDisplayText(val, '');
          if (!cleaned || isUuid(cleaned) || /(^|_)status_code$/.test(it.key || '')) val = undefined;
          else if (/(^|_)(phone|mobile|phone_number)$/.test(it.key || '')) val = displayPhone(cleaned) || undefined;
          else if (it.badge !== 'status' && it.badge !== 'value' && /(^|_)(status|state|role|priority|type|kind|direction|method|channel|audience|payer|shift|frequency|entry)$/.test(it.key || '')) val = valueLabel(cleaned);
          else val = cleaned;
        }
        if (val === undefined || val === null || val === '') val = <span className="muted fs-12">ثبت نشده</span>;
        else if (typeof val === 'boolean') val = val ? <Badge tone="mint">بله</Badge> : <Badge tone="gray">خیر</Badge>;
        else if (typeof val === 'string' && !it.raw && it.badge === 'status') val = <StatusBadge status={val} label={valueLabel(val)} />;
        else if (it.badge === 'value') val = valueLabel(val);
        return (
          <div className="info-field-card" key={it.key || label}>
            <div className="info-field-label">{label}</div>
            <div className="info-field-value">{val}</div>
          </div>
        );
      })}
    </div>
  );
}

const CHART_FONT = 'Vazirmatn, Tahoma, sans-serif';
const DONUT_COLORS = ['#4e63f5', '#14a986', '#f5b544', '#8463e8', '#e15364', '#3b82f6', '#94a3b8'];

function cleanNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

// Real Recharts BarChart (SVG, animated, interactive Persian tooltips, RTL axes).
// Supports both single-value bars and multi-series comparisons via `series`.
export function BarsChart({
  data = [], labelKey = 'label', valueKey = 'value', max,
  suffix = '٪', height = 272, color = '#4e63f5', series = null,
  axisFormatter, valueFormatter, showTrack = true, valueName = 'مقدار',
}) {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradId = `barGrad${reactId}`;
  const [isNarrow, setIsNarrow] = React.useState(() => (typeof window !== 'undefined' ? window.innerWidth < 480 : false));
  React.useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 480);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const isPercent = suffix === '٪';
  const rows = (Array.isArray(data) ? data : []).slice(0, 14).map((item) => {
    const r = { ...item, [labelKey]: item[labelKey] ?? '' };
    if (Array.isArray(series) && series.length) {
      series.forEach((sr) => { r[sr.key] = cleanNum(item[sr.key]); });
    } else {
      r[valueKey] = cleanNum(item[valueKey]);
    }
    return r;
  });

  if (!rows.length) return <EmptyState compact title="داده نموداری در دسترس نیست" />;

  const seriesList = Array.isArray(series) && series.length
    ? series
    : [{ key: valueKey, label: valueName, color, useGradient: true }];

  const multi = seriesList.length > 1;
  const allVals = rows.flatMap((r) => seriesList.map((sr) => cleanNum(r[sr.key])));
  const domainMax = max !== undefined && max !== null ? Number(max) : (isPercent ? 100 : 'auto');
  const ticks = isPercent && domainMax === 100 ? [0, 25, 50, 75, 100] : undefined;

  const fmtVal = (v, entry) => {
    if (valueFormatter) return valueFormatter(v, entry);
    return `${toPersianDigits(formatNumber(cleanNum(v)))}${suffix === '٪' ? '٪' : suffix ? ` ${suffix}` : ''}`.trim();
  };
  const fmtAxis = (v) => {
    if (axisFormatter) return axisFormatter(v);
    if (isPercent) return `${toPersianDigits(v)}٪`;
    if (Math.abs(v) >= 1000000) return `${toPersianDigits(Number((v / 1000000).toFixed(1)))} م`;
    return toPersianDigits(v);
  };

  const renderTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div dir="rtl" style={{
        background: 'rgba(255,255,255,0.98)', border: '1px solid #eceefb', borderRadius: 16,
        boxShadow: '0 14px 34px rgba(35,41,70,0.14)', padding: '11px 14px', minWidth: 150,
        fontFamily: CHART_FONT, direction: 'rtl', textAlign: 'right',
      }}>
        <div dir="rtl" style={{ fontWeight: 800, fontSize: 12.5, color: '#232946', marginBottom: 8, textAlign: 'right', direction: 'rtl' }}>{label}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {payload.map((p, idx) => (
            <div key={p.dataKey || idx} dir="rtl" style={{ display: 'flex', flexDirection: 'row', direction: 'rtl', alignItems: 'center', justifyContent: 'space-between', gap: 20, fontSize: 12, textAlign: 'right' }}>
              <span style={{ display: 'inline-flex', flexDirection: 'row', direction: 'rtl', alignItems: 'center', gap: 7, color: '#616b8d', whiteSpace: 'nowrap', order: 1 }}>
                <i style={{ width: 9, height: 9, borderRadius: 3, background: p.color || color, display: 'inline-block', flexShrink: 0 }} />
                {seriesList.find((sr) => sr.key === p.dataKey)?.label || valueName}
              </span>
              <strong dir="rtl" style={{ color: '#232946', fontWeight: 800, whiteSpace: 'nowrap', direction: 'rtl', order: 2 }}>{fmtVal(p.value, p.payload)}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div dir="rtl" className="real-bars-chart" style={{ width: '100%', minWidth: 0, fontFamily: CHART_FONT }}>
      {multi && (
        <div className="row justify-center wrap gap-16" style={{ marginBottom: 6, fontSize: 12 }}>
          {seriesList.map((sr) => (
            <span key={sr.key} className="row gap-6 align-center" style={{ color: '#495370', fontWeight: 600 }}>
              <i style={{ width: 11, height: 11, borderRadius: 4, background: sr.color || color, display: 'inline-block' }} />
              {sr.label}
            </span>
          ))}
        </div>
      )}
      <div style={{ width: '100%', height, direction: 'ltr', position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 10, right: 6, left: 2, bottom: 4 }} barCategoryGap={multi ? '24%' : '32%'} barGap={4}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.72} />
                <stop offset="100%" stopColor={color} stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#eef0fa" strokeDasharray="4 4" />
            <XAxis
              dataKey={labelKey}
              reversed
              axisLine={{ stroke: '#eceef8' }}
              tickLine={false}
              tick={{ fontSize: isNarrow ? 10.5 : 12, fill: '#737d9e', fontFamily: CHART_FONT }}
              tickMargin={isNarrow ? 7 : 10}
              interval={isNarrow ? 'preserveStartEnd' : 0}
              minTickGap={5}
            />
            <YAxis
              orientation="right"
              domain={[0, domainMax]}
              ticks={ticks}
              tickFormatter={fmtAxis}
              width={isPercent ? (isNarrow ? 34 : 42) : (isNarrow ? 40 : 48)}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: isNarrow ? 10 : 11, fill: '#9aa3c0', fontFamily: CHART_FONT }}
              allowDecimals={!isPercent}
            />
            <ReTooltip content={renderTooltip} cursor={{ fill: 'rgba(78,99,245,0.06)' }} />
            {seriesList.map((sr) => (
              <Bar
                key={sr.key}
                dataKey={sr.key}
                name={sr.label}
                fill={sr.useGradient || !multi ? `url(#${gradId})` : (sr.color || color)}
                radius={[11, 11, 11, 11]}
                maxBarSize={multi ? 26 : 34}
                animationDuration={850}
                background={!multi && showTrack ? { fill: '#f2f4fd', radius: 11 } : false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Real Recharts PieChart (donut) with SVG sectors, hover tooltip and Persian legend.
export function DonutChart({ items = [], height = 206, centerValue, centerLabel = 'سهم کل' }) {
  const list = (Array.isArray(items) ? items : []).map((it, idx) => ({
    ...it,
    label: it.label || it.name || `بخش ${toPersianDigits(idx + 1)}`,
    value: cleanNum(it.value),
    color: it.color || DONUT_COLORS[idx % DONUT_COLORS.length],
  })).filter((x) => x.value > 0);
  const total = list.reduce((s, x) => s + x.value, 0);

  if (!list.length || total <= 0) return <EmptyState compact title="داده‌ای برای نمایش نمودار ثبت نشده" />;

  const withPct = list.map((it) => ({
    ...it,
    pct: it.percent !== undefined && it.percent !== null ? Number(it.percent) : Math.round((it.value / total) * 100),
  }));
  const isShareOnly = total > 99 && total < 101;
  const defaultCenter = isShareOnly ? `${toPersianDigits(Math.round(total))}٪` : `${toPersianDigits(Math.round(total))}`;

  const renderTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const p = payload[0];
    const d = p.payload || {};
    return (
      <div dir="rtl" style={{
        background: 'rgba(255,255,255,0.98)', border: '1px solid #eceefb', borderRadius: 14,
        boxShadow: '0 14px 34px rgba(35,41,70,0.14)', padding: '9px 13px',
        fontFamily: CHART_FONT, direction: 'rtl', textAlign: 'right',
      }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#232946', display: 'flex', alignItems: 'center', gap: 7 }}>
          <i style={{ width: 10, height: 10, borderRadius: 4, background: p.color || d.color, display: 'inline-block' }} />
          {d.label}
        </div>
        <div style={{ fontSize: 12, color: '#616b8d', marginTop: 4 }}>
          {toPersianDigits(d.pct)}٪ { !isShareOnly ? `(${toPersianDigits(d.value)} واحد)` : '' }
        </div>
      </div>
    );
  };

  return (
    <div className="donut-wrap" dir="rtl" style={{ padding: '4px 0' }}>
      <div style={{ width: 196, height, flexShrink: 0, position: 'relative', direction: 'ltr' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
            <Pie
              data={withPct}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="90%"
              paddingAngle={4}
              cornerRadius={12}
              stroke="none"
              animationDuration={900}
            >
              {withPct.map((entry) => <Cell key={entry.label} fill={entry.color} />)}
            </Pie>
            <ReTooltip content={renderTooltip} />
          </PieChart>
        </ResponsiveContainer>
        {(centerValue !== null) && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', direction: 'rtl', textAlign: 'center',
          }}>
            <strong style={{ fontSize: 23, fontWeight: 900, color: '#232946', lineHeight: 1.2 }}>{centerValue !== undefined ? centerValue : defaultCenter}</strong>
            <span style={{ fontSize: 11, color: '#8790b0', marginTop: 4, fontFamily: CHART_FONT }}>{centerLabel}</span>
          </div>
        )}
      </div>

      <div className="legend-list" style={{ gap: 12 }}>
        {withPct.map((it) => (
          <div className="legend-item" key={it.label} style={{ fontSize: 12.5 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', fontWeight: 600, color: '#3d4666', whiteSpace: 'nowrap' }}>
              <i className="legend-dot" style={{ background: it.color, flexShrink: 0 }} />{it.label}
            </span>
            <strong style={{ color: '#232946', fontWeight: 800, fontFamily: CHART_FONT, whiteSpace: 'nowrap' }}>{toPersianDigits(it.pct)}٪</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QueryState({ query, children, fallback }) {
  if (query.loading && query.data === undefined) return fallback || <div className="stack">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} height={72} radius={18} />)}</div>;
  if (query.error && query.data === undefined) return <ErrorState error={query.error} onRetry={query.refetch} />;
  return children(query.data, query);
}

export function moneyCell(val, currency = 'IRR') {
  if (val === undefined || val === null || val === '') return '—';
  return <span className="fw-700 nowrap">{formatMoney(val, currency)}</span>;
}
export function dateCell(val, withTime = false) {
  if (!val) return '—';
  return <span className="small muted nowrap">{withTime ? formatDateTime(val) : formatDate(val)}</span>;
}

export { ProgressBar, Drawer };
