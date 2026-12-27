import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X, Check, Plus } from 'lucide-react';
import { cx } from './primitives.jsx';
import { toEnglishDigits, toPersianDigits } from '../utils/format.js';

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

export function ComboBox({
  label, options = [], value, onChange, placeholder = 'انتخاب کنید...', required, hint, error,
  className, disabled = false, multiple = true, loading = false, clearable = true, maxTags = 8, name,
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const opts = useMemo(() => normalizeOptions(options), [options]);

  const selectedValues = useMemo(() => {
    if (multiple) return Array.isArray(value) ? value : (value !== undefined && value !== null && value !== '' ? [value] : []);
    return value !== undefined && value !== null && value !== '' ? [value] : [];
  }, [value, multiple]);
  const selectedSet = useMemo(() => new Set(selectedValues.map(String)), [selectedValues]);

  const singleLabel = useMemo(() => {
    if (multiple || !selectedValues.length) return '';
    return opts.find((o) => String(o.value) === String(selectedValues[0]))?.label || String(selectedValues[0]);
  }, [multiple, selectedValues, opts]);

  const visible = useMemo(() => {
    const q = toEnglishDigits(query.trim().toLowerCase());
    if (!q) return opts;
    return opts
      .filter((o) => {
        const kw = Array.isArray(o.keywords) ? o.keywords.join(' ') : (o.keywords || '');
        const hay = toEnglishDigits(`${o.label} ${o.description || ''} ${kw}`.toLowerCase());
        return hay.includes(q);
      })
      .sort((a, b) => Number(toEnglishDigits(String(b.label)).toLowerCase().includes(q)) - Number(toEnglishDigits(String(a.label)).toLowerCase().includes(q)));
  }, [opts, query]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    setOpen(true);
  }, [disabled]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDocDown = (e) => {
      if (boxRef.current?.contains(e.target)) return;
      closeMenu();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        closeMenu();
      }
    };
    document.addEventListener('mousedown', onDocDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onDocDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector('.combo-option.active');
    if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const choose = (opt) => {
    if (!opt || opt.disabled) return;
    if (multiple) {
      const exists = selectedSet.has(String(opt.value));
      const next = exists ? selectedValues.filter((v) => String(v) !== String(opt.value)) : [...selectedValues, opt.value];
      onChange?.(next);
      setQuery('');
      setActiveIndex(0);
    } else {
      onChange?.(opt.value);
      closeMenu();
    }
  };

  const removeValue = (val) => {
    if (disabled) return;
    if (multiple) onChange?.(selectedValues.filter((v) => String(v) !== String(val)));
    else onChange?.('');
  };

  const labelFor = (val) => opts.find((o) => String(o.value) === String(val))?.label || toPersianDigits(String(val));

  const handleInputKeyDown = (e) => {
    if (e.key === 'Tab') {
      if (open) closeMenu();
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || (e.key === 'Enter' && open))) {
      e.preventDefault();
      openMenu();
      return;
    }
    if (!open) {
      if (e.key === 'Enter') { e.preventDefault(); openMenu(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(visible.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (visible[activeIndex]) choose(visible[activeIndex]); }
    else if (e.key === 'Backspace' && !query && multiple && selectedValues.length) {
      e.preventDefault();
      removeValue(selectedValues[selectedValues.length - 1]);
    }
  };

  const selectAllVisible = () => {
    const enabledVals = visible.filter((o) => !o.disabled).map((o) => o.value);
    const merged = [...selectedValues];
    for (const v of enabledVals) if (!merged.some((m) => String(m) === String(v))) merged.push(v);
    onChange?.(merged);
  };

  const shownTags = selectedValues.slice(0, maxTags);
  const restCount = Math.max(0, selectedValues.length - shownTags.length);

  return (
    <FormField label={label} required={required} hint={hint} error={error} className={className} htmlFor={id}>
      <div className="combo-select" ref={boxRef}>
        <div
          className={cx('combo-control', error && 'invalid', open && 'open', disabled && 'disabled')}
          onClick={() => { if (!disabled) { if (!open) openMenu(); inputRef.current?.focus(); } }}
        >
          {multiple && selectedValues.length > 0 && (
            <div className="combo-inline-chips">
              {shownTags.map((v) => (
                <span className="combo-chip" key={String(v)}>
                  <span>{toPersianDigits(labelFor(v))}</span>
                  {!disabled && (
                    <button type="button" aria-label={`حذف ${labelFor(v)}`} onClick={(e) => { e.stopPropagation(); removeValue(v); }}>
                      <X size={12} />
                    </button>
                  )}
                </span>
              ))}
              {restCount > 0 && <span className="combo-chip combo-chip-more">+{toPersianDigits(restCount)}</span>}
            </div>
          )}
          <input
            ref={inputRef}
            id={id}
            name={name || id}
            type="text"
            className="combo-input"
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-invalid={Boolean(error)}
            disabled={disabled}
            value={multiple ? query : (open ? query : singleLabel)}
            placeholder={multiple ? (selectedValues.length ? '' : placeholder) : (singleLabel || placeholder)}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!open) openMenu();
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
          />
          <div className="combo-end-icons" onClick={(e) => e.stopPropagation()}>
            {clearable && selectedValues.length > 0 && !disabled && (
              <button type="button" className="combo-clear-btn" aria-label="پاک کردن انتخاب‌ها" onClick={() => { if (multiple) onChange?.([]); else onChange?.(''); setQuery(''); }}>
                <X size={14} />
              </button>
            )}
            <button type="button" className="combo-chevron-btn" tabIndex={-1} aria-label="باز کردن فهرست" onClick={() => { if (open) closeMenu(); else { openMenu(); inputRef.current?.focus(); } }}>
              <ChevronDown size={17} className={cx('combo-chevron', open && 'flip-vertical')} />
            </button>
          </div>
        </div>

        {open && (
          <div className="combo-menu" role="listbox" aria-label={label || placeholder}>
            <div className="combo-menu-list" ref={listRef}>
              {loading ? (
                <div className="combo-empty">در حال بارگذاری فهرست...</div>
              ) : visible.length === 0 ? (
                <div className="combo-empty">{opts.length === 0 ? 'موردی در فهرست ثبت نشده است' : 'موردی با این عبارت یافت نشد'}</div>
              ) : visible.map((o, idx) => {
                const isSel = selectedSet.has(String(o.value));
                return (
                  <button
                    type="button"
                    key={String(o.value)}
                    className={cx('combo-option', isSel && 'selected', idx === activeIndex && 'active')}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => choose(o)}
                    disabled={o.disabled}
                  >
                    {multiple && <span className="combo-option-check">{isSel && <Check size={13} />}</span>}
                    <span className="combo-option-text">
                      <span className="combo-option-title">{toPersianDigits(String(o.label))}</span>
                      {o.description && <small className="combo-option-desc">{toPersianDigits(String(o.description))}</small>}
                    </span>
                    {!multiple && isSel && <Check size={15} className="primary-text" />}
                  </button>
                );
              })}
            </div>
            {multiple && opts.length > 0 && (
              <div className="combo-menu-footer">
                <span className="combo-selected-count">{toPersianDigits(selectedValues.length)} مورد انتخاب‌شده</span>
                <div className="row gap-8 align-center">
                  {selectedValues.length > 0 && (
                    <button type="button" className="link-btn danger-text" onClick={() => onChange?.([])}>پاک‌کردن</button>
                  )}
                  <button type="button" className="link-btn" onClick={selectAllVisible} disabled={!visible.length}>انتخاب همه</button>
                  <button type="button" className="btn btn-sm btn-soft" onClick={closeMenu}>تأیید</button>
                </div>
              </div>
            )}
          </div>
        )}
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

export function TagsInput({ label, value = [], onChange, placeholder = 'مورد را بنویسید و کلید اینتر را بزنید', hint, required, error, suggestions = [], className, max = 50 }) {
  const [text, setText] = useState('');
  const items = Array.isArray(value) ? value : [];
  const suggestionValue = (s) => (s && typeof s === 'object' ? s.value : s);
  const suggestionLabel = (s) => (s && typeof s === 'object' ? s.label : s);
  const labelForValue = (v) => {
    const match = suggestions.find((s) => suggestionValue(s) === v);
    return match ? suggestionLabel(match) : v;
  };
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
    <FormField label={label} required={required} hint={hint || 'برای افزودن چند مورد، با ویرگول یا کلید اینتر از هم جدا کنید.'} error={error} className={className}>
      <div className="tags-input-box">
        <div className="tags-chips">
          {items.map((t) => <span className="tag-pill" key={t}>{labelForValue(t)}<button type="button" aria-label={`حذف ${labelForValue(t)}`} onClick={() => onChange?.(items.filter((x) => x !== t))}><X size={12} /></button></span>)}
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keyDown} onBlur={() => { if (text.trim()) addToken(text); }} placeholder={items.length ? '' : placeholder} />
        </div>
        {suggestions.length > 0 && (
          <div className="tag-suggestions">
            {suggestions.filter((s) => !items.includes(suggestionValue(s))).slice(0, 8).map((s) => <button type="button" key={suggestionValue(s)} onClick={() => onChange?.([...items, suggestionValue(s)])}><Plus size={11} /> {suggestionLabel(s)}</button>)}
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
