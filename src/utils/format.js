const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toEnglishDigits(value = '') {
  return String(value)
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[٬,]/g, '')
    .replace(/٫/g, '.');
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

/**
 * Normalize a money input without converting it to a floating-point number.
 * The returned value remains a decimal string until the API boundary.
 */
export function cleanMoneyString(value, precision = 2) {
  if (value === undefined || value === null || value === '') return '';
  const maxPrecision = Number.isFinite(Number(precision)) ? Math.max(0, Math.floor(Number(precision))) : 2;
  const raw = toEnglishDigits(String(value)).trim();
  const sign = raw.startsWith('-') ? '-' : '';
  const clean = raw.replace(/[^\d.]/g, '');
  const dot = clean.indexOf('.');
  if (dot < 0) return clean ? `${sign}${clean}` : '';
  const whole = clean.slice(0, dot) || '0';
  const fraction = clean.slice(dot + 1).replace(/\./g, '').slice(0, maxPrecision);
  if (!maxPrecision) return `${sign}${whole}`;
  return `${sign}${whole}.${fraction}`;
}

// Parse decimal/scientific notation into an integer and a decimal scale.
// This is deliberately independent of Number for the authoritative value.
function parseDecimal(value) {
  if (value === undefined || value === null || value === '') return null;
  const text = toEnglishDigits(String(value)).trim().replace(/[\s_]/g, '');
  if (!text) return null;
  const match = text.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if (!match || (!match[2] && !match[3])) return null;
  const exponent = match[4] ? Number(match[4]) : 0;
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 1000) return null;
  let digits = `${match[2] || '0'}${match[3] || ''}` || '0';
  let scale = (match[3] || '').length - exponent;
  if (scale < 0) {
    digits += '0'.repeat(-scale);
    scale = 0;
  }
  digits = digits.replace(/^0+(?=\d)/, '');
  try {
    const sign = match[1] === '-' ? -1n : 1n;
    return { units: sign * BigInt(digits), scale };
  } catch {
    return null;
  }
}

function decimalToString({ units, scale }) {
  const negative = units < 0n;
  let digits = (negative ? -units : units).toString();
  if (scale > 0) {
    digits = digits.padStart(scale + 1, '0');
    const split = digits.length - scale;
    const whole = digits.slice(0, split) || '0';
    const fraction = digits.slice(split);
    return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
  }
  return `${negative ? '-' : ''}${digits}`;
}

function decimalEquals(a, b) {
  const scale = Math.max(a.scale, b.scale);
  const left = a.units * (10n ** BigInt(scale - a.scale));
  const right = b.units * (10n ** BigInt(scale - b.scale));
  return left === right;
}

/** Multiply two exact decimals while retaining their combined scale. */
export function multiplyMoney(a, b) {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right) throw new TypeError('ضرب مبالغ فقط با مقادیر اعشاری معتبر انجام می‌شود.');
  return decimalToString({ units: left.units * right.units, scale: left.scale + right.scale });
}

/** Negate an exact decimal without changing its scale. */
export function negateMoney(value) {
  const parsed = parseDecimal(value);
  if (!parsed) throw new TypeError(`مبلغ «${value}» برای منفی‌سازی معتبر نیست.`);
  return decimalToString({ units: -parsed.units, scale: parsed.scale });
}

/** Compare two exact decimal amounts without converting them to Number. */
export function compareMoney(a, b) {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right) throw new TypeError('مقایسهٔ مبالغ فقط با مقادیر اعشاری معتبر انجام می‌شود.');
  const scale = Math.max(left.scale, right.scale);
  const leftUnits = left.units * (10n ** BigInt(scale - left.scale));
  const rightUnits = right.units * (10n ** BigInt(scale - right.scale));
  return leftUnits < rightUnits ? -1 : leftUnits > rightUnits ? 1 : 0;
}

/** Divide two exact decimals and round half away from zero at the requested scale. */
export function divideMoney(value, divisor, precision = 0) {
  const parsed = parseDecimal(value);
  const parsedDivisor = parseDecimal(divisor);
  if (!parsed || !parsedDivisor) throw new TypeError('تقسیم مبلغ نیاز به دو مقدار اعشاری معتبر دارد.');
  if (parsedDivisor.units === 0n) throw new RangeError('مقسوم‌علیه نمی‌تواند صفر باشد.');
  const places = Number.isFinite(Number(precision)) ? Math.max(0, Math.floor(Number(precision))) : 0;
  const negative = (parsed.units < 0n) !== (parsedDivisor.units < 0n);
  let numerator = parsed.units < 0n ? -parsed.units : parsed.units;
  let denominator = parsedDivisor.units < 0n ? -parsedDivisor.units : parsedDivisor.units;
  // value / divisor = (value.units / divisor.units) * 10^(divisor.scale-value.scale).
  // Move the requested output scale into the same integer ratio.
  const exponent = parsedDivisor.scale - parsed.scale + places;
  if (exponent >= 0) numerator *= 10n ** BigInt(exponent);
  else denominator *= 10n ** BigInt(-exponent);
  let quotient = numerator / denominator;
  const remainder = numerator % denominator;
  if (remainder * 2n >= denominator) quotient += 1n;
  return decimalToString({ units: negative ? -quotient : quotient, scale: places });
}

/**
 * Serialize an exact decimal to a contract-required JSON number only when the
 * round-trip is lossless. Unsafe values are rejected instead of being rounded.
 */
export function moneyToApiNumber(value) {
  if (value === undefined || value === null || value === '') return 0;
  const parsed = parseDecimal(value);
  if (!parsed) throw new TypeError(`مبلغ «${value}» برای ارسال معتبر نیست.`);
  const numeric = Number(decimalToString(parsed));
  if (!Number.isFinite(numeric) || Math.abs(numeric) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('مبلغ برای ارسال در قرارداد API بیش از حد بزرگ است.');
  }
  const roundTrip = parseDecimal(String(numeric));
  if (!roundTrip || !decimalEquals(parsed, roundTrip)) {
    throw new RangeError('دقت این مبلغ در نوع عددی قرارداد API قابل حفظ نیست؛ مقدار را اصلاح کنید.');
  }
  return numeric;
}

/** Add financial amounts exactly, retaining the greatest input precision. */
export function sumMoney(values = []) {
  const list = Array.isArray(values) ? values : [values];
  let total = { units: 0n, scale: 0 };
  for (const value of list) {
    if (value === undefined || value === null || value === '') continue;
    const parsed = parseDecimal(value);
    if (!parsed) throw new TypeError(`مبلغ «${value}» برای محاسبه معتبر نیست.`);
    const scale = Math.max(total.scale, parsed.scale);
    total = {
      units: total.units * (10n ** BigInt(scale - total.scale))
        + parsed.units * (10n ** BigInt(scale - parsed.scale)),
      scale,
    };
  }
  return decimalToString(total);
}

/** Average with explicit rounding instead of floating-point division. */
export function averageMoney(values = [], precision = 0) {
  const list = (Array.isArray(values) ? values : [values]).filter((v) => v !== undefined && v !== null && v !== '');
  if (!list.length) return '0';
  return divideMoney(sumMoney(list), BigInt(list.length), precision);
}

export function formatMoney(value, currency = 'IRR', withUnit = true) {
  if (value === null || value === undefined || value === '') return '—';
  const parsed = parseDecimal(value);
  let body;
  if (parsed) {
    const [whole, fraction] = decimalToString(parsed).split('.');
    const sign = whole.startsWith('-') ? '-' : '';
    const digits = whole.replace('-', '');
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    body = toPersianDigits(`${sign}${grouped}${fraction !== undefined ? `.${fraction}` : ''}`).replace('.', '٫');
  } else {
    body = toPersianDigits(toEnglishDigits(value));
  }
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

export function itemTitle(item, fallback = 'بدون عنوان') {
  if (!item) return fallback;
  if (typeof item === 'string') return item;
  return pick(item, ['title', 'name', 'full_name', 'resident_name', 'unit_title', 'option', 'label', 'code'], null)
    || [item.first_name, item.last_name].filter(Boolean).join(' ')
    || fallback;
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
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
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
