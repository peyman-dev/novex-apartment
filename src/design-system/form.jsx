import React, { useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X, Check, Plus } from 'lucide-react';
import { cx } from './primitives.jsx';
import { toEnglishDigits } from '../utils/format.js';

export function FormField({ label, required, hint, error, children, className, htmlFor, actions }) {
  return (
    <div className={cx('form-field', error && 'has-error', className)}>
      {(label || actions) && (
        <div className="field-label-row">
          {label && <label className="field-label" htmlFor={htmlFor}>{label}{required && <span className="required-star"> *</span>}</label>}
          {actions}
        </div>
      )}
      {children}
      {error && <div className="field-error" role="alert">{error}</div>}
      {!error && hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

export function Input({ label, required, hint, error, prefix, suffix, icon: Icon, className, inputClassName, ltr = false, ...props }) {
  const id = useId();
  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className} htmlFor={id}>
      <div className={cx('input-shell', (Icon || prefix) && 'has-start', (suffix) && 'has-end', error && 'invalid')}>
        {Icon && <span className="input-adornment icon-adornment"><Icon size={17} /></span>}
        {prefix && !Icon && <span className="input-adornment text-adornment">{prefix}</span>}
        <input id={id} className={cx('input-control', ltr && 'ltr-input', inputClassName)} dir={ltr ? 'ltr' : undefined} aria-invalid={Boolean(error)} {...props} />
        {suffix && <span className="input-end">{suffix}</span>}
      </div>
    </FormField>
  );
}

export function Textarea({ label, required, hint, error, rows = 4, className, ...props }) {
  const id = useId();
  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className} htmlFor={id}>
      <textarea id={id} rows={rows} className={cx('textarea-control', error && 'invalid')} aria-invalid={Boolean(error)} {...props} />
    </FormField>
  );
}

function normalizeOptions(options = []) {
  return options.map((o) => (typeof o === 'object' && o !== null ? { value: o.value ?? o.id ?? o.key, label: o.label ?? o.title ?? o.name ?? String(o.value), description: o.description, disabled: o.disabled, keywords: o.keywords } : { value: o, label: String(o) }));
}

export function Select({ label, required, hint, error, options = [], placeholder = 'انتخاب کنید...', className, value, onChange, disabled, allowEmpty = true, ltr = false, ...props }) {
  const id = useId();
  const opts = useMemo(() => normalizeOptions(options), [options]);
  const handle = (e) => {
    const raw = e.target.value;
    if (raw === '' && allowEmpty) { onChange?.(''); return; }
    const found = opts.find((o) => String(o.value) === raw);
    onChange?.(found ? found.value : raw);
  };
  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className} htmlFor={id}>
      <div className={cx('select-shell', error && 'invalid', disabled && 'disabled')}>
        <select id={id} value={value === undefined || value === null ? '' : String(value)} onChange={handle} disabled={disabled} className={cx(ltr && 'ltr-input')} {...props}>
          {allowEmpty && <option value="">{placeholder}</option>}
          {opts.map((o) => <option key={String(o.value)} value={String(o.value)} disabled={o.disabled}>{o.label}</option>)}
        </select>
        <ChevronDown size={17} className="select-chevron" />
      </div>
    </FormField>
  );
}

export function Checkbox({ label, description, checked, onChange, value, disabled, className }) {
  return (
    <label className={cx('check-row', disabled && 'disabled', className)}>
      <input type="checkbox" checked={Boolean(checked)} value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.checked, e)} />
      <span className="custom-check"><Check size={13} /></span>
      <span className="check-text"><strong>{label}</strong>{description && <small>{description}</small>}</span>
    </label>
  );
}

export function Switch({ label, description, checked, onChange, disabled, className }) {
  return (
    <div className={cx('switch-row', disabled && 'disabled', className)}>
      <div className="switch-copy">{(label || description) && <><strong>{label}</strong>{description && <small>{description}</small>}</>}</div>
      <button type="button" role="switch" aria-checked={Boolean(checked)} aria-label={typeof label === 'string' ? label : 'تغییر وضعیت'} disabled={disabled} className={cx('switch-track', checked && 'on')} onClick={() => onChange?.(!checked)}><span /></button>
    </div>
  );
}

export function RadioGroup({ label, options = [], value, onChange, hint, error, className, name }) {
  const opts = useMemo(() => normalizeOptions(options), [options]);
  return (
    <FormField label={label} hint={hint} error={error} className={className}>
      <div className="radio-group" role="radiogroup" aria-label={typeof label === 'string' ? label : undefined}>
        {opts.map((o) => {
          const active = String(o.value) === String(value);
          return (
            <button type="button" key={String(o.value)} role="radio" aria-checked={active} className={cx('radio-card', active && 'active')} onClick={() => onChange?.(o.value)} disabled={o.disabled}>
              <span className="radio-dot"><i /></span>
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </FormField>
  );
}

export function MultiSelect({ label, options = [], value = [], onChange, placeholder = 'انتخاب از فهرست...', required, hint, error, searchable = true, className, maxHeight = 230 }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const opts = useMemo(() => normalizeOptions(options), [options]);
  const selectedSet = useMemo(() => new Set((value || []).map(String)), [value]);
  const visible = opts.filter((o) => !q.trim() || `${o.label} ${o.description || ''}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (v) => {
    const cur = (value || []).slice();
    const exists = cur.some((x) => String(x) === String(v));
    const next = exists ? cur.filter((x) => String(x) !== String(v)) : [...cur, v];
    onChange?.(next);
  };
  const labelByValue = (v) => opts.find((o) => String(o.value) === String(v))?.label || String(v);
  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className}>
      <div className="multiselect-box">
        <button type="button" className={cx('multiselect-trigger', error && 'invalid', open && 'open')} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <span className="multiselect-summary">
            {value?.length ? <><strong>{new Intl.NumberFormat('fa-IR').format(value.length)}</strong> انتخاب‌شده</> : <span className="placeholder-text">{placeholder}</span>}
          </span>
          <ChevronDown size={17} className={cx(open && 'flip-vertical')} />
        </button>
        {value?.length > 0 && (
          <div className="selected-chips">
            {value.slice(0, 8).map((v) => <span className="selected-chip" key={String(v)}>{labelByValue(v)}<button type="button" aria-label="حذف" onClick={() => toggle(v)}><X size={12} /></button></span>)}
            {value.length > 8 && <span className="selected-chip more">+{value.length - 8}</span>}
          </div>
        )}
        {open && (
          <div className="multiselect-panel">
            {searchable && opts.length > 6 && <div className="ms-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جست‌وجو در فهرست..." autoFocus /></div>}
            <div className="ms-options" style={{ maxHeight }}>
              {visible.length === 0 && <div className="ms-empty">موردی یافت نشد</div>}
              {visible.map((o) => {
                const active = selectedSet.has(String(o.value));
                return (
                  <button type="button" key={String(o.value)} className={cx('ms-option', active && 'selected')} onClick={() => toggle(o.value)} disabled={o.disabled}>
                    <span className="ms-check">{active && <Check size={13} />}</span>
                    <span className="min-w-0"><span className="ms-opt-title">{o.label}</span>{o.description && <small className="ms-opt-desc">{o.description}</small>}</span>
                  </button>
                );
              })}
            </div>
            <div className="ms-footer">
              {value?.length > 0 && <button type="button" className="link-btn danger-text" onClick={() => onChange?.([])}>پاک‌کردن</button>}
              <button type="button" className="btn btn-sm btn-soft" onClick={() => setOpen(false)}>تأیید انتخاب</button>
            </div>
          </div>
        )}
      </div>
    </FormField>
  );
}

export function TagsInput({ label, value = [], onChange, placeholder = 'مورد را بنویسید و Enter بزنید', hint, required, error, suggestions = [], className, max = 50 }) {
  const [text, setText] = useState('');
  const items = Array.isArray(value) ? value : [];
  const addToken = (raw) => {
    const parts = String(raw).split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...items];
    for (const p of parts) if (!next.includes(p) && next.length < max) next.push(p);
    onChange?.(next);
    setText('');
  };
  const keyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addToken(text); }
    else if (e.key === 'Backspace' && !text && items.length) onChange?.(items.slice(0, -1));
  };
  return (
    <FormField label={label} required={required} hint={hint || 'برای افزودن چند مورد، با ویرگول یا Enter از هم جدا کنید.'} error={error} className={className}>
      <div className="tags-input-box">
        <div className="tags-chips">
          {items.map((t) => <span className="tag-pill" key={t}>{t}<button type="button" aria-label={`حذف ${t}`} onClick={() => onChange?.(items.filter((x) => x !== t))}><X size={12} /></button></span>)}
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keyDown} onBlur={() => { if (text.trim()) addToken(text); }} placeholder={items.length ? '' : placeholder} />
        </div>
        {suggestions.length > 0 && (
          <div className="tag-suggestions">
            {suggestions.filter((s) => !items.includes(s)).slice(0, 8).map((s) => <button type="button" key={s} onClick={() => onChange?.([...items, s])}><Plus size={11} /> {s}</button>)}
          </div>
        )}
      </div>
    </FormField>
  );
}

export function SearchInput({ value = '', onChange, placeholder = 'جست‌وجو...', className, onClear, autoFocus, compact = false }) {
  return (
    <div className={cx('search-input', compact && 'search-compact', className)}>
      <Search size={18} className="search-leading" />
      <input value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} aria-label={placeholder} />
      {value && <button type="button" className="search-clear" aria-label="پاک کردن جست‌وجو" onClick={() => { onChange?.(''); onClear?.(); }}><X size={15} /></button>}
    </div>
  );
}

export function FormGrid({ children, cols = 2, className }) {
  return <div className={cx('form-grid', `form-cols-${cols}`, className)}>{children}</div>;
}

export function spanClass(field = {}) {
  return field.full || field.col === 'full' || field.span === 2 ? 'col-span-full' : field.col === 'third' ? 'col-span-third' : '';
}
