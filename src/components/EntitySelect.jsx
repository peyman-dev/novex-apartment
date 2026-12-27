import React, { useMemo, useState } from 'react';
import { MultiSelect, Select, SearchInput, ComboBox } from '../design-system/form.jsx';
import { useList, useQuery } from '../contexts/DataContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toArray, itemTitle } from '../utils/format.js';

const ENTITY_META = {
  units: { label: 'انتخاب واحد...', getId: (x) => x.id || x.unit_id },
  members: { label: 'انتخاب کاربر / عضو ساختمان...', getId: (x) => x.id || x.user_id },
  tickets: { label: 'انتخاب درخواست تعمیر...', getId: (x) => x.id },
  categories: { label: 'انتخاب دسته‌بندی تعمیر...', getId: (x) => x.id },
  pollCategories: { label: 'انتخاب دسته نظرسنجی...', getId: (x) => x.id },
  amenities: { label: 'انتخاب امکان رفاهی...', getId: (x) => x.id },
  funds: { label: 'انتخاب صندوق...', getId: (x) => x.id },
  charges: { label: 'انتخاب شارژ...', getId: (x) => x.id },
  apartments: { label: 'انتخاب ساختمان...', getId: (x) => x.apartment_id || x.id },
  accessPoints: { label: 'انتخاب نقطه تردد...', getId: (x) => x.id },
  roles: { label: 'انتخاب نقش...', getId: (x) => x.id },
  parking: { label: 'انتخاب جایگاه پارکینگ...', getId: (x) => x.id },
  storage: { label: 'انتخاب انباری...', getId: (x) => x.id },
};

function optionLabel(kind, x) {
  if (kind === 'members') {
    const name = x.full_name || [x.first_name, x.last_name].filter(Boolean).join(' ') || x.name || x.phone_number || x.phone;
    return `${name || 'کاربر'}${x.phone_number || x.phone ? ` • ${x.phone_number || x.phone}` : ''}`;
  }
  if (kind === 'units') {
    const t = x.title || x.unit_title || x.name || (x.code ? `واحد ${x.code}` : itemTitle(x, 'واحد'));
    return x.resident_name && !String(t).includes(x.resident_name) ? `${t} • ${x.resident_name}` : t;
  }
  if (kind === 'tickets') return `${x.title || 'درخواست تعمیر'}${x.unit_title ? ` (${x.unit_title})` : ''}`;
  if (kind === 'charges') return x.title || x.description || 'شارژ';
  if (kind === 'funds') return x.title || x.bank_name || 'صندوق';
  if (kind === 'parking' || kind === 'storage') return `${kind === 'parking' ? 'جایگاه' : 'انباری'} ${x.code || x.id?.slice(0, 6)}${x.floor !== undefined ? ` • طبقه ${x.floor}` : ''}`;
  return itemTitle(x, String(x?.name || x?.title || 'مورد'));
}

export function useEntityOptions(kind, options = {}) {
  const { effectiveRole, activeContext } = useAuth();
  const [extra, setExtra] = useState(false);
  const enabled = options.enabled !== false;
  let opId = null;
  let params = {};

  switch (kind) {
    case 'units':
      if (effectiveRole === 'manager' || effectiveRole === 'super_admin') { opId = 'getmanager_units'; params = { page: 1, page_size: 100 }; }
      else if (effectiveRole === 'owner') { opId = 'getowner_units'; params = { page: 1, page_size: 100 }; }
      else { opId = 'getresident_bills'; params = { page: 1, page_size: 100 }; }
      break;
    case 'members': opId = 'getchat_members'; break;
    case 'tickets': opId = 'getmaintenance_tickets'; params = { page: 1, limit: 100 }; break;
    case 'categories': opId = 'getmaintenance_categories'; params = { page: 1, limit: 100 }; break;
    case 'pollCategories': opId = 'getpolls_categories'; params = { page: 1, page_size: 50 }; break;
    case 'amenities': opId = 'getamenities'; params = { page: 1, limit: 100 }; break;
    case 'funds': opId = 'getfunds'; params = { page: 1, limit: 100 }; break;
    case 'charges': opId = 'getcharges'; break;
    case 'apartments': opId = 'getaccounts'; break;
    case 'accessPoints': opId = 'getaccess_points'; params = { page: 1, limit: 100 }; break;
    case 'roles': opId = 'getroles'; break;
    case 'parking': opId = 'getparking_spots'; params = { page: 1, limit: 100 }; break;
    case 'storage': opId = 'getstorage_units'; params = { page: 1, limit: 100 }; break;
    default: opId = null;
  }

  const q = useQuery(opId, { enabled: enabled && Boolean(opId), ttl: 60000 });

  return useMemo(() => {
    let raw = q.data;
    let list = [];
    if (kind === 'apartments') {
      const contexts = raw?.contexts || (Array.isArray(raw) ? raw : []);
      const map = new Map();
      for (const c of contexts) if (c.apartment_id && !map.has(c.apartment_id)) map.set(c.apartment_id, { ...c, id: c.apartment_id, title: c.title });
      list = [...map.values()];
    } else if (kind === 'units' && effectiveRole === 'resident') {
      const ctxUnit = activeContext?.unit_id;
      list = ctxUnit ? [{ id: ctxUnit, unit_id: ctxUnit, title: activeContext.unit_title || activeContext.title || 'واحد من' }] : [];
    } else {
      list = toArray(raw);
    }
    const getId = (ENTITY_META[kind] || ENTITY_META.units).getId;
    const opts = list.map((x) => ({ value: String(getId(x) || ''), label: optionLabel(kind, x), raw: x })).filter((o) => o.value);
    return { options: opts, loading: q.loading, error: q.error, refetch: q.refetch };
  }, [q.data, q.loading, q.error, q.refetch, kind, effectiveRole, activeContext]);
}

export function EntitySelect({ entity, multiple = false, value, onChange, label, required, placeholder, hint, error, enabled = true, extraOptions = [], className, disabled, combo = false, name }) {
  const { options: loaded, loading, error: loadErr } = useEntityOptions(entity, { enabled: enabled && !extraOptions?.length });
  const all = useMemo(() => [...extraOptions.map((x) => ({ value: String(x.value ?? x.id), label: x.label || x.name || x.title || String(x.value), description: x.description, keywords: x.keywords, disabled: x.disabled })), ...loaded], [extraOptions, loaded]);
  const [filterText, setFilterText] = useState('');
  const meta = ENTITY_META[entity] || ENTITY_META.units;

  if (combo) {
    return (
      <ComboBox
        label={label} required={required}
        hint={hint || (loadErr ? 'برخی گزینه‌ها از سرور دریافت نشدند.' : undefined)}
        error={error} options={all} multiple={multiple}
        value={multiple ? (Array.isArray(value) ? value : []) : (value ?? '')}
        onChange={onChange} placeholder={placeholder || meta.label}
        className={className} loading={loading} disabled={disabled} name={name}
      />
    );
  }
  if (multiple) {
    return <MultiSelect label={label} required={required} hint={hint || (loadErr ? 'برخی گزینه‌ها از سرور دریافت نشدند.' : undefined)} error={error} options={all} value={Array.isArray(value) ? value : []} onChange={onChange} placeholder={placeholder || meta.label} className={className} disabled={disabled} name={name} />;
  }

  const filtered = filterText.trim() ? all.filter((o) => o.label.toLowerCase().includes(filterText.trim().toLowerCase())) : all;
  const currentMissing = value && !all.some((o) => String(o.value) === String(value));
  const fieldHint = hint || (loadErr ? 'فهرست آماده نشد؛ برای بارگذاری دوباره تلاش کنید.' : loading ? 'در حال دریافت فهرست از سرور...' : undefined);
  return (
    <>
      {all.length > 12 && <div className="entity-filter"><SearchInput compact value={filterText} onChange={setFilterText} placeholder="فیلتر سریع فهرست..." /></div>}
      <Select
        label={label}
        required={required}
        name={name}
        hint={fieldHint}
        className={className}
        value={value || ''}
        onChange={onChange}
        options={currentMissing ? [...filtered, { value, label: String(value) }] : filtered}
        placeholder={loading ? 'در حال بارگذاری...' : (placeholder || meta.label)}
        disabled={disabled || loading}
        error={error}
      />
    </>
  );
}
