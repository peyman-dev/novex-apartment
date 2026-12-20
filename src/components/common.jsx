import React, { useState } from 'react';
import { Modal, Drawer, useConfirm } from '../design-system/overlays.jsx';
import { Button, StatusBadge, Badge, ProgressBar, Skeleton, EmptyState, ErrorState } from '../design-system/primitives.jsx';
import { useToast } from '../design-system/toast.jsx';
import { SmartForm } from './SmartForm.jsx';
import { useData } from '../contexts/DataContext.jsx';
import { formatMoney, formatDate, formatDateTime, formatNumber, toPersianDigits } from '../utils/format.js';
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

export function BarsChart({ data = [], labelKey = 'label', valueKey = 'value', max, suffix = '٪' }) {
  const list = Array.isArray(data) ? data : [];
  const top = max || Math.max(100, ...list.map((x) => Number(x[valueKey] || 0)));
  if (!list.length) return <EmptyState compact title="داده نموداری در دسترس نیست" />;
  return (
    <div className="reference-bars">
      <div className="bar-y-axis"><span>{toPersianDigits(top)}{suffix}</span><span>{toPersianDigits(Math.round(top * 0.75))}{suffix}</span><span>{toPersianDigits(Math.round(top * 0.5))}{suffix}</span><span>{toPersianDigits(Math.round(top * 0.25))}{suffix}</span><span>{toPersianDigits(0)}</span></div>
      <div className="bars-area" style={{ '--bars-count': Math.min(list.length, 10) }}>
        {list.slice(0, 10).map((item, i) => {
          const val = Number(item[valueKey] || 0);
          const h = Math.max(4, Math.min(100, (val / (top || 1)) * 100));
          return (
            <div className="bar-col" key={`${item[labelKey]}-${i}`} title={`${item[labelKey]}: ${formatNumber(val)}`}>
              <div className="bar-track"><div className="bar-fill" style={{ height: `${h}%` }} /></div>
              <span className="bar-label">{item[labelKey]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const DONUT_COLORS = ['#4e63f5', '#14a986', '#f5b544', '#8463e8', '#e15364', '#94a3b8'];
export function DonutChart({ items = [] }) {
  const total = items.reduce((s, x) => s + Number(x.value || 0), 0) || 100;
  const r = 62; const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg className="donut-svg" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#eef0fb" strokeWidth="18" />
        {items.map((it, idx) => {
          const frac = Number(it.value || 0) / total;
          const dash = `${frac * c} ${c}`;
          const el = <circle key={it.label || idx} cx="80" cy="80" r={r} fill="none" stroke={it.color || DONUT_COLORS[idx % DONUT_COLORS.length]} strokeWidth="18" strokeDasharray={dash} strokeDashoffset={-offset} strokeLinecap="butt" />;
          offset += frac * c;
          return el;
        })}
      </svg>
      <div className="legend-list">
        {items.map((it, idx) => (
          <div className="legend-item" key={it.label || idx}>
            <span><i className="legend-dot" style={{ background: it.color || DONUT_COLORS[idx % DONUT_COLORS.length] }} />{it.label}</span>
            <strong>{toPersianDigits(it.percent !== undefined ? it.percent : Math.round((Number(it.value || 0) / total) * 100))}٪</strong>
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
