import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Alert } from '../design-system/primitives.jsx';
import { Input, Textarea, Select, Checkbox, Switch, RadioGroup, MultiSelect, ComboBox, TagsInput, FormGrid, spanClass } from '../design-system/form.jsx';
import { DatePicker } from '../design-system/DatePicker.jsx';
import { useToast } from '../design-system/toast.jsx';
import { operationMap } from '../api/client.js';
import { useData } from '../contexts/DataContext.jsx';
import { EntitySelect } from './EntitySelect.jsx';
import { isValidIranMobile, normalizePhone, toEnglishDigits, displayPhone } from '../utils/format.js';
import { fieldLabel } from '../utils/labels.js';

function defaultValue(field, initial) {
  if (initial[field.name] !== undefined && initial[field.name] !== null) return initial[field.name];
  if (field.defaultValue !== undefined) return typeof field.defaultValue === 'function' ? field.defaultValue() : field.defaultValue;
  if (field.type === 'switch' || field.type === 'checkbox') return false;
  if (field.type === 'entityCombo') return field.multiple === false ? '' : [];
  if (field.type === 'tags' || field.type === 'multi' || field.type === 'entityMulti' || field.type === 'files') return [];
  return '';
}

export function cleanMoneyString(value) {
  if (value === undefined || value === null || value === '') return '';
  return toEnglishDigits(String(value)).replace(/[^\d.]/g, '');
}

export function prepareValuesForOp(operation, values) {
  if (!operation) return { ...values };
  const op = operationMap[operation];
  const spec = op?.body?.json;
  if (!spec) return { ...values };
  const body = {};
  for (const [k, schema] of Object.entries(spec.properties || {})) {
    if (!(k in values) || values[k] === undefined || values[k] === null) continue;
    let v = values[k];
    if (v === '' && !(schema.type === 'string' && !schema.format && ['description', 'note', 'body'].includes(k))) continue;
    if (schema.type === 'number') {
      const n = Number(toEnglishDigits(v));
      if (!Number.isFinite(n)) continue;
      v = n;
    } else if (schema.type === 'string') {
      if (schema.format === 'date' && typeof v === 'string' && v.includes('T')) v = v.slice(0, 10);
      else if (schema.format === 'date-time' && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) v = `${v}T09:00:00.000Z`;
      v = typeof v === 'string' ? v : String(v);
    } else if (schema.type === 'array') {
      v = Array.isArray(v) ? v.map((x) => String(x)) : String(v).split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
    } else if (schema.type === 'object') {
      if (typeof v === 'string') {
        try { const parsed = JSON.parse(v); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue; v = parsed; } catch { continue; }
      }
      if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    } else if (schema.type === 'boolean') {
      v = typeof v === 'string' ? v === 'true' : Boolean(v);
    }
    body[k] = v;
  }
  return body;
}

export function SmartForm({
  fields = [], initialValues = {}, operation, pathParams = {}, valuesBodyBuilder,
  onSubmit, onSuccess, onCancel, submitText = 'ثبت و ذخیره', cancelText = 'انصراف',
  columns = 2, children, headerExtra, successMessage, invalidate = [],
  compact = false, id, submitVariant = 'primary', hideActions = false, autoDirtyReset = true,
}) {
  const data = useData();
  const toast = useToast();
  const initialRef = useRef(initialValues);
  const makeInit = () => {
    const base = typeof initialValues === 'function' ? initialValues() : initialValues;
    const out = {};
    for (const f of fields) out[f.name] = defaultValue(f, { ...out, ...base });
    return out;
  };
  const [values, setValues] = useState(makeInit);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focusedPhone, setFocusedPhone] = useState(null);
  const serializedInitial = JSON.stringify(initialValues || {});

  useEffect(() => {
    setValues(makeInit()); setErrors({}); setServerError(''); setFocusedPhone(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedInitial]);

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => { const n = { ...e }; delete n[name]; return n; });
    if (serverError) setServerError('');
  };

  const visibleFields = useMemo(() => fields.filter((f) => !f.visible || f.visible(values)), [fields, values]);

  const validate = () => {
    const next = {};
    for (const f of visibleFields) {
      const v = values[f.name];
      const label = f.label || fieldLabel(f.name);
      const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
      if ((f.required || fieldRequiredBySchema(f.name)) && empty) next[f.name] = f.requiredMessage || `${label} الزامی است.`;
      else if (!empty && (f.type === 'phone' || f.phone)) {
        const val = normalizePhone(v);
        if (f.phone === 'any' ? val.replace(/\D/g, '').length < 8 : !isValidIranMobile(val)) next[f.name] = 'شماره همراه معتبر ۱۱ رقمی (با ۰۹) وارد کنید.';
        else values[f.name] = val;
      } else if (!empty && f.minLength && String(v).length < f.minLength) next[f.name] = `${label} باید حداقل ${f.minLength} کاراکتر باشد.`;
      else if (!empty && (f.type === 'number' || f.type === 'money')) {
        const n = Number(cleanMoneyString(v));
        if (Number.isNaN(n)) next[f.name] = `${label} باید عدد معتبر باشد.`;
        else if (f.min !== undefined && n < Number(f.min)) next[f.name] = `${label} نمی‌تواند کمتر از ${f.min} باشد.`;
        else if (f.max !== undefined && n > Number(f.max)) next[f.name] = `${label} نمی‌تواند بیشتر از ${f.max} باشد.`;
      }
      if (!next[f.name] && f.validate) {
        const msg = f.validate(v, values);
        if (msg) next[f.name] = msg;
      }
    }
    setErrors(next);
    if (Object.keys(next).length) {
      const firstKey = Object.keys(next)[0];
      setTimeout(() => document.querySelector(`[name="${CSS.escape(firstKey)}"]`)?.focus?.(), 50);
      return false;
    }
    return true;
  };

  function fieldRequiredBySchema(name) { return false; }

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const prepared = prepareValuesForOp(operation, values);
      const body = valuesBodyBuilder ? valuesBodyBuilder(values, prepared) : prepared;
      let result;
      if (onSubmit) {
        result = await onSubmit(values, { body, prepared, pathParams });
      } else if (operation) {
        result = await data.mutate(operation, { body, pathParams }, { invalidate, successMessage, toast: false });
      } else {
        throw new Error('فرم در دسترس نیست. لطفاً دوباره تلاش کنید.');
      }
      const tags = new Set(invalidate);
      if (operation && operationMap[operation]) tags.add(operationMap[operation].tag);
      if (tags.size) data.invalidate([...tags]);
      if (successMessage !== null) {
        toast.success(successMessage || result?.message || 'عملیات با موفقیت انجام شد.');
      }
      if (autoDirtyReset && !operation) { /* keep values after custom onSuccess unless closed */ }
      onSuccess?.(result, values);
      return result;
    } catch (err) {
      const fe = err?.fieldErrors || {};
      if (Object.keys(fe).length) setErrors((prev) => ({ ...prev, ...fe }));
      setServerError(err?.message || 'ثبت اطلاعات انجام نشد. لطفاً دوباره تلاش کنید.');
      toast.error(err?.message || 'عملیات ناموفق بود.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderControl = (f) => {
    const common = {
      name: f.name,
      value: values[f.name],
      label: f.label,
      required: f.required,
      hint: f.hint,
      error: errors[f.name],
      disabled: f.disabled || (typeof f.readOnly === 'function' ? f.readOnly(values) : f.readOnly) || submitting,
      className: spanClass(f),
      placeholder: f.placeholder,
    };
    const onChange = (v) => setField(f.name, v);
    if (f.type === 'textarea') return <Textarea {...common} rows={f.rows || 4} onChange={(e) => onChange(e.target.value)} maxLength={f.maxLength} />;
    if (f.type === 'select') return <Select {...common} options={f.options || []} onChange={onChange} allowEmpty={f.allowEmpty !== false} ltr={f.ltr} />;
    if (f.type === 'radio') return <div className={spanClass(f)} key={f.name}><RadioGroup label={f.label} options={f.options || []} value={values[f.name]} onChange={onChange} error={errors[f.name]} /></div>;
    if (f.type === 'switch') return <div className={`${spanClass(f)} field-switch-wrap`} key={f.name}><Switch label={f.label} description={f.hint || f.description} checked={Boolean(values[f.name])} onChange={onChange} disabled={common.disabled} />{errors[f.name] && <div className="field-error">{errors[f.name]}</div>}</div>;
    if (f.type === 'checkbox') return <div className={spanClass(f)} key={f.name}><Checkbox label={f.label} description={f.description || f.hint} checked={Boolean(values[f.name])} onChange={onChange} disabled={common.disabled} />{errors[f.name] && <div className="field-error">{errors[f.name]}</div>}</div>;
    if (f.type === 'date') return <DatePicker {...common} onChange={onChange} />;
    if (f.type === 'datetime') return <DatePicker {...common} withTime onChange={onChange} />;
    if (f.type === 'tags') return <TagsInput {...common} onChange={onChange} suggestions={f.suggestions} placeholder={f.placeholder || 'گزینه را بنویسید و کلید اینتر را بزنید'} />;
    if (f.type === 'multi') return <MultiSelect {...common} options={f.options || []} onChange={onChange} />;
    if (f.type === 'entity' || f.type === 'entityMulti' || f.type === 'entityCombo') {
      const isMulti = f.type === 'entityMulti' || (f.type === 'entityCombo' ? f.multiple !== false : Boolean(f.multiple));
      return <EntitySelect entity={f.entity || 'units'} multiple={isMulti} combo={Boolean(f.combo || f.type === 'entityCombo')} extraOptions={f.extraOptions || []} label={f.label} required={f.required} value={values[f.name]} onChange={onChange} placeholder={f.placeholder} hint={f.hint} error={errors[f.name]} className={spanClass(f)} disabled={common.disabled} />;
    }
    if (f.type === 'combo' || f.type === 'combobox') {
      const m = f.multiple !== false;
      return <ComboBox label={f.label} required={f.required} hint={f.hint} error={errors[f.name]} options={f.options || []} multiple={m} value={values[f.name] ?? (m ? [] : '')} onChange={onChange} placeholder={f.placeholder} className={spanClass(f)} disabled={common.disabled} />;
    }
    if (f.type === 'money') {
      const raw = String(values[f.name] ?? '');
      const preview = raw && Number(toEnglishDigits(raw)) ? new Intl.NumberFormat('fa-IR').format(Number(toEnglishDigits(raw))) : '';
      return <Input {...common} type="text" inputMode="numeric" suffix={f.suffix || 'ریال'} value={raw} onChange={(e) => onChange(cleanMoneyString(e.target.value))} hint={f.hint || (preview ? `مبلغ: ${preview} ریال` : undefined)} ltr />;
    }
    if (f.type === 'number') {
      return <Input {...common} type="number" step={f.step || 'any'} min={f.min} max={f.max} value={values[f.name]} onChange={(e) => onChange(e.target.value === '' ? '' : e.target.value)} suffix={f.suffix} />;
    }
    if (f.type === 'password') return <Input {...common} type="password" autoComplete={f.autoComplete || 'new-password'} onChange={(e) => onChange(e.target.value)} ltr={f.ltr !== false} icon={f.icon} />;
    const isPhone = f.type === 'phone' || Boolean(f.phone);
    return (
      <Input {...common} type={f.type === 'phone' ? 'tel' : f.type || 'text'} inputMode={f.inputMode || (f.type === 'phone' ? 'tel' : undefined)} dir={f.ltr ? 'ltr' : undefined} ltr={f.ltr} min={f.min} max={f.max} step={f.step} maxLength={f.maxLength} value={isPhone && focusedPhone !== f.name ? displayPhone(values[f.name]) : values[f.name]} onChange={(e) => onChange(e.target.value)} onFocus={isPhone ? () => setFocusedPhone(f.name) : undefined} onBlur={isPhone ? () => setFocusedPhone(null) : undefined} icon={f.icon} suffix={f.suffix} autoComplete={f.autoComplete} />
    );
  };

  return (
    <form id={id} className={`smart-form ${compact ? 'smart-form-compact' : ''}`} onSubmit={handleSubmit} noValidate>
      {headerExtra}
      {serverError && <Alert tone="danger" className="mb-16">{serverError}</Alert>}
      <FormGrid cols={columns}>
        {visibleFields.map((f) => <React.Fragment key={f.name}>{renderControl(f)}</React.Fragment>)}
        {children}
      </FormGrid>
      {!hideActions && (
        <div className="form-actions mt-20">
          <Button type="submit" variant={submitVariant} loading={submitting}>{submitText}</Button>
          {onCancel && <Button variant="soft" onClick={onCancel} disabled={submitting}>{cancelText}</Button>}
        </div>
      )}
    </form>
  );
}
