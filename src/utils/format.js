const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toEnglishDigits(value = '') {
  return String(value)
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[٬,]/g, '');
}

export function toPersianDigits(value = '') {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function normalizePhone(value = '') {
  let v = toEnglishDigits(value).replace(/[\s\-()]/g, '');
  if (v.startsWith('+98')) v = '0' + v.slice(3);
  else if (v.startsWith('0098')) v = '0' + v.slice(4);
  else if (/^9\d{9}$/.test(v)) v = '0' + v;
  return v;
}

export function isValidIranMobile(value) {
  return /^09\d{9}$/.test(normalizePhone(value));
}

export function formatNumber(value, options = {}) {
  if (value === null || value === undefined || value === '') return '—';
  const n = typeof value === 'string' ? Number(toEnglishDigits(value)) : Number(value);
  if (!Number.isFinite(n)) return String(value);
  const formatted = new Intl.NumberFormat('fa-IR', {
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
  }).format(n);
  return formatted;
}

export function formatMoney(value, currency = 'IRR', withUnit = true) {
  if (value === null || value === undefined || value === '') return '—';
  const clean = toEnglishDigits(value);
  const n = Number(clean);
  const body = Number.isFinite(n) ? formatNumber(n) : toPersianDigits(clean);
  if (!withUnit) return body;
  const unit = currency === 'IRR' ? 'ریال' : currency === 'IRT' || currency === 'TOMAN' ? 'تومان' : currency;
  return `${body} ${unit}`;
}

// Gregorian ↔ Jalali (pure algorithm; API payloads always use ISO Gregorian dates).
const div = (a, b) => ~~(a / b);
function jalCal(jy) {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  let gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(jump % 33, 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div((n % 33) + 3, 4);
  if (jump % 33 === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = (((n + 1) % 33) - 1) % 4;
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * ((gm + 9) % 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}
function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(j % 1461, 4) * 5 + 308;
  const gd = div(i % 153, 5) + 1;
  const gm = (div(i, 153) % 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}
function j2d(jy, jm, jd) {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}
function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: (k % 31) + 1 };
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: (k % 30) + 1 };
}

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const JALALI_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

export function toJalali(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return d2j(g2d(d.getFullYear(), d.getMonth() + 1, d.getDate()));
}

export function fromJalali(jy, jm, jd) {
  const g = d2g(j2d(Number(jy), Number(jm), Number(jd)));
  return new Date(g.gy, g.gm - 1, g.gd);
}

export function jalaliMonthLength(jy, jm) {
  return jm <= 6 ? 31 : jm === 12 ? (jalCal(jy).leap === 0 ? 30 : 29) : 30;
}

export function formatJalali(dateInput, fallback = '—') {
  const j = toJalali(dateInput);
  if (!j) return fallback;
  return `${toPersianDigits(j.jy)}/${toPersianDigits(String(j.jm).padStart(2, '0'))}/${toPersianDigits(String(j.jd).padStart(2, '0'))}`;
}

export function formatDate(value, fallback = '—') {
  if (!value) return fallback;
  return formatJalali(value, fallback);
}

export function formatDateTime(value, fallback = '—') {
  if (!value) return fallback;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  const time = `${toPersianDigits(String(d.getHours()).padStart(2, '0'))}:${toPersianDigits(String(d.getMinutes()).padStart(2, '0'))}`;
  return `${formatJalali(d)} - ${time}`;
}

export function timeAgo(value) {
  if (!value) return '';
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return '';
  const diff = Math.round((t - Date.now()) / 1000);
  const abs = Math.abs(diff);
  const fmt = (n, unit) => (diff < 0 ? `${toPersianDigits(n)} ${unit} پیش` : `${toPersianDigits(n)} ${unit} دیگر`);
  if (abs < 60) return diff < 0 ? 'همین الان' : 'اکنون';
  if (abs < 3600) return fmt(Math.floor(abs / 60), 'دقیقه');
  if (abs < 86400) return fmt(Math.floor(abs / 3600), 'ساعت');
  if (abs < 86400 * 30) return fmt(Math.floor(abs / 86400), 'روز');
  return formatDate(value);
}

export function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isoToLocalDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 16);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function toArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.data)) return data.data;
  for (const key of ['units', 'users', 'contexts', 'messages', 'rooms', 'records', 'list', 'rows', 'points', 'chart']) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
}

export function paginationInfo(data, fallbackCount = 0) {
  const p = data?.pagination || data?.meta || {};
  const count = Number(p.count ?? data?.count ?? p.total ?? (Array.isArray(data) ? data.length : fallbackCount));
  const page = Number(p.page ?? data?.page ?? 1);
  const limit = Number(p.limit ?? p.per_page ?? data?.limit ?? data?.page_size ?? (toArray(data).length || 20));
  const pages = Number(p.pages ?? p.total_pages ?? (limit > 0 ? Math.ceil((Number.isFinite(count) ? count : fallbackCount) / limit) : 1));
  return { count: Number.isFinite(count) ? count : fallbackCount, page: page || 1, limit: limit || 20, pages: Math.max(1, pages || 1) };
}

export function pick(obj, keys, fallback = undefined) {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const key of keys) {
    const value = obj[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}

export function cleanDisplayText(value, fallback = '') {
  if (value === null || value === undefined) return fallback;
  const text = String(value).trim();
  return /^(?:null|undefined)(?:\s+(?:null|undefined))*$/i.test(text) ? fallback : text;
}

export function displayPhone(value, fallback = '') {
  const text = cleanDisplayText(value, fallback);
  return text.replace(/09120000000|۰۹۱۲۰۰۰۰۰۰۰/g, '۰۹•••••••••');
}

export function personName(item, fallback = 'کاربر') {
  if (!item || typeof item !== 'object') return cleanDisplayText(item, fallback);
  const explicit = cleanDisplayText(item.full_name, '') || cleanDisplayText(item.name, '');
  const parts = [item.first_name, item.last_name].map((part) => cleanDisplayText(part, '')).filter(Boolean);
  return explicit || parts.join(' ') || displayPhone(item.phone_number || item.phone, '') || fallback;
}

export function itemTitle(item, fallback = 'بدون عنوان') {
  if (!item) return fallback;
  if (typeof item === 'string') return cleanDisplayText(item, fallback);
  const title = cleanDisplayText(pick(item, ['title', 'name', 'full_name', 'resident_name', 'unit_title', 'option', 'label', 'code'], null), '');
  return title || personName(item, '') || fallback;
}

export function itemId(item) {
  if (!item || typeof item !== 'object') return String(item || '');
  return String(item.id ?? item.unit_id ?? item.uid ?? item.uuid ?? '');
}

export function matchesQuery(item, query) {
  const q = toEnglishDigits(String(query || '').trim().toLowerCase());
  if (!q) return true;
  const texts = [];
  const visit = (v, depth) => {
    if (depth > 2 || v === null || v === undefined) return;
    if (typeof v === 'string' || typeof v === 'number') texts.push(String(v).toLowerCase());
    else if (Array.isArray(v)) v.slice(0, 20).forEach((x) => visit(x, depth + 1));
    else if (typeof v === 'object') Object.values(v).slice(0, 40).forEach((x) => visit(x, depth + 1));
  };
  visit(item, 0);
  const hay = toEnglishDigits(texts.join(' ')).toLowerCase();
  return hay.includes(q);
}

export function initials(name = '') {
  const parts = cleanDisplayText(name, '').split(/\s+/).filter(Boolean);
  if (!parts.length) return 'پ';
  return (parts[0][0] || '') + (parts[1] ? parts[1][0] : '');
}

export function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));
}

export function uuidFromInt(n) {
  const hex = Number(n).toString(16).padStart(12, '0');
  return `10000000-0000-4000-8000-${hex}`;
}

export function decodeJwt(token) {
  try {
    if (!token || token.split('.').length < 2) return null;
    const base = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base + '='.repeat((4 - (base.length % 4)) % 4);
    const json = decodeURIComponent(Array.from(atob(padded), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function fileToDataUrl(file, maxBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('فایل انتخاب نشده است.'));
    if (file.size > maxBytes) return reject(new Error('حجم فایل بیش از حد مجاز است.'));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('خواندن فایل ناموفق بود.'));
    reader.readAsDataURL(file);
  });
}

export function downloadCsv(filename, columns, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const body = [columns.map((c) => esc(c.label)).join(','), ...rows.map((row) => columns.map((c) => esc(c.value(row))).join(','))].join('\r\n');
  const blob = new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stableKey(value) {
  try {
    return JSON.stringify(value, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, k) => ({ ...o, [k]: v[k] }), {}) : v));
  } catch {
    return String(value);
  }
}
