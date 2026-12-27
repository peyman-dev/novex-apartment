/**
 * پیکربندی مرکزی برنامه — تنها منبع حقیقت برای BASE_URL
 * ---------------------------------------------------------------------------
 * همهٔ درخواست‌ها از اولین قدم ورود/ثبت‌نام تا آخرین سرویس REST،
 * کانال‌های WebSocket، تصویر کپچا، آواتار و فایل‌های پیوست از همین جا
 * آدرس می‌گیرند. هیچ آدرس ثابتی در جای دیگری از پروژه نوشته نمی‌شود.
 *
 * اولویت تعیین BASE_URL:
 *   1) مقدار ذخیره‌شده در زمان اجرا (تنظیمات برنامه / صفحهٔ ورود)
 *   2) متغیر محیطی VITE_BASE_URL  (یا VITE_API_BASE_URL برای سازگاری)
 *   3) حالت پیش‌فرض: همان مبدأ برنامه + پیشوند VITE_API_PREFIX
 *
 * قواعد نرمال‌سازی:
 *   - خالی                  →  «/api/v1» (همان دامنهٔ برنامه، از طریق پراکسی)
 *   - فقط دامنه             →  https://api.example.com/api/v1
 *   - دامنه + مسیر          →  https://api.example.com/backend  (مسیر شما دست‌نخورده)
 *   - مسیر نسبی             →  /api/v1  یا  /backend/api/v1
 *   - دامنهٔ محلی/آی‌پی     →  http://localhost:8081/api/v1
 */

export const DEFAULT_API_PREFIX = '/api/v1';
export const BASE_URL_STORAGE_KEY = 'parteman.baseUrl.v1';
export const LEGACY_BASE_URL_STORAGE_KEY = 'parteman.apiBaseUrl';
export const BASE_URL_CHANGE_EVENT = 'parteman:base-url-changed';

/** مسیرهایی که در ریشهٔ درگاه سرو می‌شوند (نه زیر /api/v1). */
export const GATEWAY_PATHS = ['/healthz', '/readyz', '/go-healthz', '/gateway-stage'];

function readEnv() {
  try {
    return (import.meta && import.meta.env) || {};
  } catch {
    return {};
  }
}

const ENV = readEnv();

/** آیا در حالت توسعه، درخواست‌های مطلق از پراکسی Vite عبور می‌کنند؟ */
function devProxyEnabled() {
  return Boolean(ENV.DEV) && String(ENV.VITE_DEV_DIRECT || '') !== 'true';
}

/**
 * تعیین BASE_URL مؤثر — قاعدهٔ مشترک با vite.config.js:
 * در توسعه، BASE_URL مطلق به‌جای درخواست مستقیم (که CORS لازم دارد) نسبی می‌شود
 * تا از پراکسی همان سرور توسعه عبور کند. با VITE_DEV_DIRECT=true غیرفعال می‌شود.
 */
export function computeEffectiveBaseUrl({ stored = '', runtime = '', env = '', isDev = false, devDirect = false } = {}) {
  if (stored) return normalizeBaseUrl(stored);
  if (runtime) return normalizeBaseUrl(runtime);
  const envBase = normalizeBaseUrl(env);
  if (isDev && !devDirect && /^https?:\/\//i.test(envBase)) return '';
  return envBase;
}

/** BASE_URL دوردستی که پراکسی توسعه به آن وصل است (فقط وقتی پراکسی فعال باشد). */
function devProxyBase() {
  if (!devProxyEnabled()) return '';
  const envBase = getEnvBaseUrl();
  return /^https?:\/\//i.test(envBase) ? envBase : '';
}

/**
 * پیکربندی زمان اجرا (بدون نیاز به بیلد مجدد):
 * فایل public/runtime-config.js می‌تواند window.__PARTEMAN_CONFIG__ را مقداردهی کند.
 *   window.__PARTEMAN_CONFIG__ = { baseUrl: 'https://api.example.com' };
 */
function readRuntimeConfig() {
  try {
    const cfg = globalThis.__PARTEMAN_CONFIG__;
    return cfg && typeof cfg === 'object' ? cfg : {};
  } catch {
    return {};
  }
}

export function getRuntimeBaseUrl() {
  const cfg = readRuntimeConfig();
  return normalizeBaseUrl(cfg.baseUrl || cfg.BASE_URL || cfg.apiBaseUrl || '');
}

function safeLocalStorage() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

const ls = safeLocalStorage();

/**
 * پیشوند API — از VITE_API_PREFIX (پیش‌فرض /api/v1).
 * اگر سرویس‌های بک‌اند شما بدون پیشوند (در ریشه) هستند: VITE_API_PREFIX=/
 */
export function getApiPrefix() {
  const raw = String(ENV.VITE_API_PREFIX ?? DEFAULT_API_PREFIX).trim();
  if (!raw) return DEFAULT_API_PREFIX;
  if (raw === '/' || raw === '.' || raw.toLowerCase() === 'none') return '';
  const withSlash = raw.startsWith('/') ? raw : `/${raw}`;
  return withSlash.replace(/\/+$/, '');
}

function isLocalHost(value = '') {
  return (
    /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(value) ||
    /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(value) ||
    /^([a-z0-9-]+\.)*local(:\d+)?$/i.test(value)
  );
}

/**
 * ورودی کاربر را به یک آدرس پایهٔ تمیز تبدیل می‌کند.
 * آدرس‌های محلی به http و دامنه‌های عمومی به https ارتقا پیدا می‌کنند.
 */
export function normalizeBaseUrl(raw) {
  let value = String(raw ?? '').trim().replace(/\s+/g, '');
  if (!value) return '';
  value = value.replace(/\/+$/, '');
  if (!value || value === '/') return '';
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value) && !value.startsWith('/')) {
    const scheme = isLocalHost(value) ? 'http' : 'https';
    value = `${scheme}://${value}`;
  }
  return value.replace(/\/+$/, '');
}

/** آیا ورودی یک BASE_URL قابل استفاده است؟ */
export function isValidBaseUrl(raw) {
  const value = normalizeBaseUrl(raw);
  if (!value) return true; // خالی = پیش‌فرض (همان دامنه)
  if (value.startsWith('/')) return true;
  try {
    const u = new URL(value);
    return Boolean(u.host && /^https?:$/i.test(u.protocol));
  } catch {
    return false;
  }
}

/** حذف بخش /api/vX از انتهای مسیر برای رسیدن به ریشهٔ درگاه. */
function stripApiSuffix(pathname = '') {
  return pathname.replace(/\/api(\/v\d+)?$/i, '').replace(/\/+$/, '');
}

function splitBase(raw) {
  const prefix = getApiPrefix();
  const normalized = normalizeBaseUrl(raw);

  if (!normalized) {
    return { raw: '', origin: '', apiPath: prefix, apiBase: prefix, gatewayBase: '' };
  }

  if (/^https?:\/\//i.test(normalized)) {
    const u = new URL(normalized);
    const origin = `${u.protocol}//${u.host}`;
    const path = u.pathname.replace(/\/+$/, '');
    const apiPath = !path || path === '/' ? prefix : path;
    return { raw: normalized, origin, apiPath, apiBase: `${origin}${apiPath}`, gatewayBase: `${origin}${stripApiSuffix(apiPath)}` };
  }

  const apiPath = normalized;
  return { raw: normalized, origin: '', apiPath, apiBase: apiPath, gatewayBase: stripApiSuffix(apiPath) };
}

function readStoredBaseUrl() {
  try {
    if (!ls) return '';
    const current = ls.getItem(BASE_URL_STORAGE_KEY);
    if (current !== null && current !== undefined) return current;
    // مهاجرت از کلید قدیمی
    const legacy = ls.getItem(LEGACY_BASE_URL_STORAGE_KEY);
    if (legacy) {
      ls.setItem(BASE_URL_STORAGE_KEY, legacy);
      ls.removeItem(LEGACY_BASE_URL_STORAGE_KEY);
      return legacy;
    }
    return '';
  } catch {
    return '';
  }
}

/** مقدار BASE_URL تعیین‌شده در محیط (بدون ذخیرهٔ زمان اجرا). */
export function getEnvBaseUrl() {
  const raw = ENV.VITE_BASE_URL || ENV.VITE_API_BASE_URL || '';
  return normalizeBaseUrl(raw);
}

/**
 * BASE_URL مؤثر برنامه (رشتهٔ خام مانند «https://api.example.com» یا «/api/v1»).
 * خالی بودن یعنی همان مبدأ برنامه.
 */
export function getBaseUrl() {
  return computeEffectiveBaseUrl({
    stored: readStoredBaseUrl(),
    runtime: getRuntimeBaseUrl(),
    env: getEnvBaseUrl(),
    isDev: Boolean(ENV.DEV),
    devDirect: String(ENV.VITE_DEV_DIRECT || '') === 'true',
  });
}

/** آیا درخواست‌ها در توسعه از طریق پراکسی Vite به سرور دوردست می‌روند؟ */
export function isDevProxyActive() {
  return !readStoredBaseUrl() && !getRuntimeBaseUrl() && Boolean(devProxyBase());
}

/** BASE_URL دوردستی که پراکسی توسعه به آن وصل است. */
export function getDevProxyTarget() {
  return devProxyBase();
}

/** آیا آدرس فعلی سرویس‌ها با مبدأ صفحه یکی نیست؟ (نیازمند CORS) */
export function isCrossOrigin(base = getApiBaseUrl()) {
  if (!/^https?:\/\//i.test(String(base || ''))) return false;
  const loc = globalThis.location;
  if (!loc?.origin) return true;
  try {
    return new URL(base).origin !== loc.origin;
  } catch {
    return false;
  }
}

/** مقدار پیش‌فرض استقرار: runtime-config یا متغیر محیطی (بدون تنظیم کاربر). */
export function getConfiguredBaseUrl() {
  return getRuntimeBaseUrl() || getEnvBaseUrl();
}

export function getBaseUrlSource() {
  const stored = readStoredBaseUrl();
  if (stored) return 'runtime';
  if (isDevProxyActive()) return 'proxy-dev';
  if (getRuntimeBaseUrl()) return 'runtime-config';
  if (getEnvBaseUrl()) return 'env';
  return 'default';
}

/** تنظیم BASE_URL در زمان اجرا (مثلاً از صفحهٔ ورود یا تنظیمات). */
export function setBaseUrl(url) {
  const normalized = normalizeBaseUrl(url);
  try {
    if (!ls) return normalized;
    if (normalized) ls.setItem(BASE_URL_STORAGE_KEY, normalized);
    else ls.removeItem(BASE_URL_STORAGE_KEY);
    ls.removeItem(LEGACY_BASE_URL_STORAGE_KEY);
  } catch { /* storage unavailable */ }
  try {
    globalThis.dispatchEvent?.(new CustomEvent(BASE_URL_CHANGE_EVENT, { detail: { baseUrl: normalized } }));
  } catch { /* noop */ }
  return normalized;
}

/**
 * پاک کردن مقدار زمان اجرا و بازگشت به مقدار محیطی/پیش‌فرض.
 * مقدار خالی ('' = همان دامنه) را می‌توان با resetBaseUrl(true) اجبار کرد.
 */
export function resetBaseUrl() {
  try {
    ls?.removeItem(BASE_URL_STORAGE_KEY);
    ls?.removeItem(LEGACY_BASE_URL_STORAGE_KEY);
  } catch { /* noop */ }
  const fallback = getConfiguredBaseUrl();
  try {
    globalThis.dispatchEvent?.(new CustomEvent(BASE_URL_CHANGE_EVENT, { detail: { baseUrl: fallback } }));
  } catch { /* noop */ }
  return fallback;
}

/** سازگاری با نام قدیمی API در نسخه‌های پیشین. */
export const setApiBaseUrl = setBaseUrl;

/** BASE_URL کامل برای سرویس‌های REST — شامل پیشوند API. */
export function getApiBaseUrl() {
  return splitBase(getBaseUrl()).apiBase.replace(/\/+$/, '');
}

/** ریشهٔ درگاه (بدون /api/v1) برای healthz/readyz و وب‌سوکت. */
export function getGatewayBaseUrl() {
  return splitBase(getBaseUrl()).gatewayBase.replace(/\/+$/, '');
}

/** آیا این مسیر در ریشهٔ درگاه سرو می‌شود؟ */
export function isGatewayPath(path = '') {
  return GATEWAY_PATHS.includes(String(path));
}

/** ساخت آدرس کامل یک سرویس REST از مسیر قرارداد. */
export function apiUrl(path = '') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${clean}`;
}

/** ساخت آدرس کامل در ریشهٔ درگاه. */
export function gatewayUrl(path = '') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getGatewayBaseUrl()}${clean}`;
}

/** آدرس کامل برای هر مسیر، با توجه به اینکه زیر API است یا ریشهٔ درگاه. */
export function resolveApiPath(path = '') {
  return isGatewayPath(path) ? gatewayUrl(path) : apiUrl(path);
}

/**
 * آدرس‌های برگشتی سرور (آواتار، تصویر کپچا، پیوست‌ها، media) را مطلق می‌کند.
 * مقادیر data:، blob: و آدرس‌های کامل بدون تغییر برمی‌گردند.
 */
export function resolveMediaUrl(value) {
  if (!value || typeof value !== 'string') return value || '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^(data:|blob:|https?:|wss?:|file:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  const gateway = getGatewayBaseUrl();
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${gateway}${path}`;
}

function wsBaseFor(rawBase) {
  const explicit = normalizeBaseUrl(ENV.VITE_WS_BASE_URL || '');
  if (explicit) return explicit.replace(/^http/i, 'ws');

  const gateway = splitBase(rawBase).gatewayBase.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(gateway)) return gateway.replace(/^http/i, 'ws');

  const loc = globalThis.location;
  const host = loc?.host || 'localhost';
  const proto = loc?.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${host}${gateway || ''}`;
}

/** BASE_URL وب‌سوکت (ws:// یا wss://) بدون مسیر کانال. */
export function getWsBaseUrl() {
  return wsBaseFor(getBaseUrl());
}

/** گزارش خوانا از پیکربندی برای نمایش در رابط کاربری. */
export function describeBaseUrl(raw) {
  const input = raw === undefined ? getBaseUrl() : raw;
  const parts = splitBase(input);
  return {
    baseUrl: parts.raw,
    apiBaseUrl: parts.apiBase,
    gatewayBaseUrl: parts.gatewayBase,
    wsBaseUrl: wsBaseFor(input),
    apiPrefix: parts.apiPath,
    source: getBaseUrlSource(),
    isDefault: !parts.raw,
    envBaseUrl: getEnvBaseUrl(),
    runtimeConfigBaseUrl: getRuntimeBaseUrl(),
    configuredBaseUrl: getConfiguredBaseUrl(),
    devProxied: isDevProxyActive(),
    devProxyTarget: getDevProxyTarget(),
    crossOrigin: isCrossOrigin(parts.apiBase),
  };
}
