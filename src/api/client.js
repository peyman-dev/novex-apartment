import contractData from './contractData.js';
import { ApiError, normalizeApiError } from './errors.js';
import { toEnglishDigits } from '../utils/format.js';
import {
  getApiBaseUrl,
  setApiBaseUrl,
  getBaseUrl,
  setBaseUrl,
  resetBaseUrl,
  getApiPrefix,
  getGatewayBaseUrl,
  getWsBaseUrl,
  apiUrl,
  gatewayUrl,
  resolveApiPath,
  resolveMediaUrl,
  describeBaseUrl,
  isValidBaseUrl,
  isGatewayPath,
  normalizeBaseUrl,
  getEnvBaseUrl,
  getConfiguredBaseUrl,
  getRuntimeBaseUrl,
  isDevProxyActive,
  getDevProxyTarget,
  isCrossOrigin,
  computeEffectiveBaseUrl,
  getBaseUrlSource,
  BASE_URL_CHANGE_EVENT,
  GATEWAY_PATHS,
} from './config.js';

// همهٔ اجزای برنامه می‌توانند BASE_URL را از همین جا (یا مستقیم از config.js) بگیرند.
export {
  getApiBaseUrl,
  setApiBaseUrl,
  getBaseUrl,
  setBaseUrl,
  resetBaseUrl,
  getApiPrefix,
  getGatewayBaseUrl,
  getWsBaseUrl,
  apiUrl,
  gatewayUrl,
  resolveApiPath,
  resolveMediaUrl,
  describeBaseUrl,
  isValidBaseUrl,
  isGatewayPath,
  normalizeBaseUrl,
  getEnvBaseUrl,
  getConfiguredBaseUrl,
  getRuntimeBaseUrl,
  isDevProxyActive,
  getDevProxyTarget,
  isCrossOrigin,
  computeEffectiveBaseUrl,
  getBaseUrlSource,
  BASE_URL_CHANGE_EVENT,
  GATEWAY_PATHS,
};

export const contract = contractData;
export const allOperations = Object.values(contractData.operations);
export const operationMap = contractData.operations;

export function findOperationId(method, pathTemplate) {
  const upper = String(method).toUpperCase();
  const found = allOperations.find((o) => o.method === upper && o.path === pathTemplate);
  if (!found) throw new Error(`عملیات موردنظر در دسترس نیست.`);
  return found.id;
}

const STORAGE_KEYS = {
  tokens: 'parteman.tokens.v1',
  context: 'parteman.context.v1',
};

function safeStorage(type = 'localStorage') {
  try {
    const s = globalThis[type];
    if (!s) return null;
    return s;
  } catch {
    return null;
  }
}

const ls = safeStorage('localStorage');

export function getStoredTokens() {
  try {
    const raw = ls?.getItem(STORAGE_KEYS.tokens) || sessionStorage.getItem(STORAGE_KEYS.tokens);
    return raw ? JSON.parse(raw) : { access: '', refresh: '' };
  } catch {
    return { access: '', refresh: '' };
  }
}

let memoryTokens = getStoredTokens();
let tokenListener = null;

export function setTokenStore({ access, refresh }) {
  const prevRefresh = memoryTokens.refresh;
  memoryTokens = { access: access || '', refresh: refresh !== undefined ? refresh || '' : prevRefresh || '' };
  try {
    ls?.setItem(STORAGE_KEYS.tokens, JSON.stringify(memoryTokens));
    sessionStorage.removeItem(STORAGE_KEYS.tokens);
  } catch { /* storage unavailable */ }
  tokenListener?.(memoryTokens);
}

export function clearTokens() {
  memoryTokens = { access: '', refresh: '' };
  try {
    ls?.removeItem(STORAGE_KEYS.tokens);
    sessionStorage.removeItem(STORAGE_KEYS.tokens);
  } catch { /* noop */ }
  tokenListener?.(memoryTokens);
}

export function onTokensChange(fn) {
  tokenListener = fn;
  return () => { if (tokenListener === fn) tokenListener = null; };
}

export function getAccessToken() {
  return memoryTokens.access || '';
}

export function getSavedContext() {
  try {
    const raw = ls?.getItem(STORAGE_KEYS.context);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSavedContext(ctx) {
  try {
    if (ctx) ls?.setItem(STORAGE_KEYS.context, JSON.stringify(ctx));
    else ls?.removeItem(STORAGE_KEYS.context);
  } catch { /* noop */ }
}

// Active transport: 'live' always uses real HTTP. Mock is only used by explicit mode or auto fallback when server is unreachable.
let transportMode = 'live';
let mockHandler = null;
let mockLoader = null;

export function setTransportMode(mode) {
  transportMode = mode;
}
export function getTransportMode() {
  return transportMode;
}

export function registerMockHandler(fn) {
  mockHandler = fn;
}

export async function runMock(op, args) {
  if (!mockHandler) {
    if (!mockLoader) mockLoader = import('./mockServer.js').then((m) => { mockHandler = m.handleMockRequest; return m.handleMockRequest; });
    await mockLoader;
  }
  return mockHandler(op, args, { getAccessToken, setTokenStore, clearTokens, getApiBaseUrl });
}

function buildUrl(op, pathParams = {}, query = {}) {
  const path = op.pathParams.reduce((acc, p) => {
    const value = pathParams[p.name] ?? pathParams[p.name.replace(/^.*_/, '')];
    if (value === undefined || value === null || value === '') {
      throw new ApiError(`شناسه «${p.name}» برای اجرای این سرویس لازم است.`, { status: 400 });
    }
    return acc.replace(`{${p.name}}`, encodeURIComponent(value));
  }, op.path);
  // مسیرهای healthz/readyz و ... در ریشهٔ درگاه سرو می‌شوند، بقیه زیر BASE_URL/api/v1.
  // توجه: اینجا فقط «پایه» لازم است؛ مسیر همان `path` بالا است و نباید تکرار شود.
  const base = (isGatewayPath(op.path) ? getGatewayBaseUrl() : getApiBaseUrl()).replace(/\/+$/, '');
  const params = new URLSearchParams();
  const allowed = new Set(op.queryParams.map((p) => p.name));
  for (const [key, value] of Object.entries(query || {})) {
    if (!allowed.has(key)) continue;
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return `${base}${path}${qs ? `?${qs}` : ''}`;
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function coerceValue(value, schema = {}) {
  if (value === undefined || value === null) return undefined;
  if (schema.type === 'boolean') {
    if (typeof value === 'string') return value === 'true' || value === '1';
    return Boolean(value);
  }
  if (schema.type === 'number') {
    if (value === '') return undefined;
    const n = Number(toEnglishDigits(value));
    return Number.isFinite(n) ? n : value;
  }
  if (schema.type === 'array') {
    const arr = Array.isArray(value) ? value : String(value).split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
    return schema.itemsType && schema.itemsType !== 'string' ? arr.map(Number) : arr.map((x) => String(x));
  }
  if (schema.type === 'object') return typeof value === 'object' ? value : undefined;
  const s = typeof value === 'string' ? cleanString(value) : String(value);
  if (!s && (schema.format === 'uuid' || schema.format === 'date' || schema.format === 'date-time')) return undefined;
  return s;
}

export function sanitizeBody(op, body) {
  if (body === undefined || body === null) return undefined;
  const spec = op.body?.json;
  if (!spec) return body;
  if (spec.mapValueProps) {
    const out = {};
    const keys = spec.mapKeys || Object.keys(body);
    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(body, key) || !body[key] || typeof body[key] !== 'object') continue;
      const v = {};
      for (const pk of Object.keys(spec.mapValueProps)) {
        if (body[key][pk] !== undefined) v[pk] = coerceValue(body[key][pk], spec.mapValueProps[pk]);
      }
      out[key] = v;
    }
    return out;
  }
  const allowed = spec.properties || {};
  const out = {};
  for (const [key, schema] of Object.entries(allowed)) {
    if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined && body[key] !== null) {
      const coerced = coerceValue(body[key], schema);
      if (coerced !== undefined) out[key] = coerced;
    }
  }
  return out;
}

function buildFormData(op, input) {
  if (input instanceof FormData) {
    const fd = new FormData();
    const allowed = new Set(Object.keys(op.body?.multipart?.properties || {}));
    for (const [k, v] of input.entries()) if (allowed.has(k)) fd.append(k, v);
    return fd;
  }
  const fd = new FormData();
  const props = op.body?.multipart?.properties || {};
  for (const [key, value] of Object.entries(input || {})) {
    if (!(key in props) || value === undefined || value === null) continue;
    fd.append(key, value);
  }
  return fd;
}

function isEnvelope(parsed) {
  return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed) && ('status_code' in parsed || ('message' in parsed && 'data' in parsed && 'success' in parsed)));
}

function formatResult(op, parsed, status, response, isMock = false) {
  if (op.response.kind === 'text' || typeof parsed === 'string') {
    return { data: parsed ?? '', raw: parsed, message: '', status, success: true, mock: isMock, headers: response?.headers || null };
  }
  if (isEnvelope(parsed) || op.response.kind === 'envelope') {
    if (parsed?.success === false) throw normalizeApiError(parsed, status || parsed.status_code || 400);
    return {
      data: parsed?.data ?? null,
      raw: parsed,
      message: parsed?.message || '',
      status: status || parsed.status_code || 200,
      success: parsed?.success !== false,
      mock: isMock || Boolean(parsed?.__mock),
      headers: response?.headers || null,
    };
  }
  return { data: parsed, raw: parsed, message: '', status: status || 200, success: status < 400, mock: isMock, headers: response?.headers || null };
}

let refreshPromise = null;
async function refreshSession() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const refresh = getStoredTokens().refresh || memoryTokens.refresh;
    if (!refresh) throw new ApiError('نشست کاربری منقضی شده است. لطفاً دوباره وارد شوید.', { status: 401 });
    const op = operationMap.postauth_token_refresh;
    const url = apiUrl(op.path);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh }),
      credentials: 'include',
    });
    const parsed = await res.json().catch(() => null);
    if (!res.ok || !parsed?.access && !parsed?.data?.access) throw normalizeApiError(parsed, res.status);
    const access = parsed.access || parsed.data.access;
    const nextRefresh = parsed.refresh || parsed.data?.refresh || refresh;
    setTokenStore({ access, refresh: nextRefresh });
    return access;
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

function requestViaXhr(url, options, body, token, onUploadProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(options.method, url);
    xhr.responseType = 'text';
    xhr.withCredentials = true;
    xhr.setRequestHeader('Accept', 'application/json');
    if (token && options.security) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    if (options.jsonBody) xhr.setRequestHeader('Content-Type', 'application/json');
    if (options.headers) Object.entries(options.headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    if (options.signal) options.signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onUploadProgress?.(Math.round((event.loaded * 100) / event.total));
    };
    xhr.onload = () => {
      let parsed = xhr.responseText;
      const ct = xhr.getResponseHeader('content-type') || '';
      if (ct.includes('json') || (parsed && parsed.startsWith('{'))) {
        try { parsed = JSON.parse(parsed); } catch { /* keep text */ }
      }
      resolve({ status: xhr.status, parsed, headers: { get: (k) => xhr.getResponseHeader(k) } });
    };
    xhr.onerror = () => reject(new ApiError('ارتباط برقرار نشد. لطفاً شبکه را بررسی کنید.', { status: 0, isNetwork: true }));
    xhr.ontimeout = () => reject(new ApiError('مهلت درخواست به پایان رسید.', { status: 504 }));
    xhr.timeout = options.timeout || 60000;
    xhr.send(body);
  });
}

export async function exec(operationId, args = {}, _retried = false) {
  const op = operationMap[operationId];
  if (!op) throw new ApiError(`عملیات ناشناخته: ${operationId}`, { status: 404 });
  const normalizedArgs = {
    ...args,
    pathParams: args.pathParams || args.path || {},
    query: args.query || {},
  };
  if (op.body?.json) {
    if (normalizedArgs.body !== undefined && !(normalizedArgs.body instanceof FormData)) {
      normalizedArgs.body = sanitizeBody(op, normalizedArgs.body);
    } else if (normalizedArgs.body === undefined && op.body.required) {
      normalizedArgs.body = {};
    }
  }
  if (transportMode === 'mock') return runMock(op, normalizedArgs);
  if (op.ws) throw new ApiError('برای اتصال به کانال چت از وب‌سوکت استفاده کنید.', { status: 400 });

  const url = buildUrl(op, normalizedArgs.pathParams, normalizedArgs.query);
  const method = op.method;
  const isMultipart = Boolean(op.body?.multipart) && (args.multipart || args.body instanceof FormData || !op.body?.json);
  const hasBody = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && Boolean(op.body);
  let body = null;
  let jsonBody = false;

  if (hasBody && isMultipart) {
    body = buildFormData(op, args.body || {});
  } else if (hasBody && op.body?.json) {
    const rawBody = args.body ?? (op.body.required ? {} : undefined);
    if (rawBody !== undefined || op.body.required) {
      const cleanBody = sanitizeBody(op, rawBody || {});
      body = JSON.stringify(cleanBody && typeof cleanBody === 'object' ? cleanBody : {});
      jsonBody = true;
    }
  }

  const controller = new AbortController();
  const timeoutMs = args.timeout || 20000;
  const timeout = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);
  if (args.signal) {
    if (args.signal.aborted) controller.abort();
    else args.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const token = getAccessToken();
  try {
    let status;
    let parsed;
    let headers = null;
    if (body instanceof FormData && args.onUploadProgress) {
      const xhrRes = await requestViaXhr(url, { ...op, jsonBody, headers: args.headers }, body, token, args.onUploadProgress);
      ({ status, parsed, headers } = xhrRes);
    } else {
      const response = await fetch(url, {
        method,
        headers: {
          Accept: op.response.kind === 'text' ? 'text/plain, */*' : 'application/json',
          ...(jsonBody ? { 'Content-Type': 'application/json' } : {}),
          ...(token && op.security ? { Authorization: `Bearer ${token}` } : {}),
          ...(args.headers || {}),
        },
        body,
        signal: controller.signal,
        credentials: 'include',
      });
      status = response.status;
      headers = response.headers;
      const contentType = response.headers.get('content-type') || '';
      if (status === 204 || op.response.kind === 'empty') parsed = null;
      else if (op.response.kind === 'text' || contentType.includes('text/plain')) parsed = await response.text();
      else parsed = await response.json().catch(async () => {
        const t = await response.text().catch(() => '');
        return t ? { message: t } : null;
      });
    }
    if (status === 401 && op.security && !_retried && !op.path.startsWith('/auth/')) {
      try {
        await refreshSession();
        clearTimeout(timeout);
        return exec(operationId, args, true);
      } catch (refreshErr) {
        clearTokens();
        globalThis.dispatchEvent?.(new CustomEvent('parteman:session-expired', { detail: refreshErr }));
        throw refreshErr;
      }
    }
    if (status < 200 || status >= 300) {
      throw normalizeApiError(parsed, status, { retryAfter: headers?.get?.('retry-after') });
    }
    return formatResult(op, parsed, status, { headers });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') throw new ApiError('درخواست لغو شد.', { status: 0, cause: err });
    throw new ApiError('ارتباط برقرار نشد. لطفاً اتصال شبکه را بررسی کنید.', { status: 0, isNetwork: true, cause: err });
  } finally {
    clearTimeout(timeout);
  }
}

export function get(operationId, params = {}, options = {}) {
  const op = operationMap[operationId];
  if (!op) throw new ApiError(`عملیات ناشناخته: ${operationId}`);
  const pathParams = { ...(options.pathParams || options.path || {}) };
  const query = { ...(options.query || {}) };
  for (const [key, value] of Object.entries(params || {})) {
    if (op.pathParams.some((p) => p.name === key)) pathParams[key] = value;
    else if (op.queryParams.some((p) => p.name === key)) query[key] = value;
  }
  return exec(operationId, { ...options, pathParams, query });
}

export function send(operationId, body = {}, pathParams = {}, options = {}) {
  return exec(operationId, { ...options, body, pathParams, query: options.query || {} });
}

export function upload(operationId, formData, pathParams = {}, options = {}) {
  return exec(operationId, { ...options, body: formData, multipart: true, pathParams, query: options.query || {} });
}

/**
 * بررسی در دسترس بودن بک‌اند بدون وابستگی به قرارداد.
 * هر پاسخی (حتی 404 یا 401) یعنی سرور در دسترس است؛ فقط خطای شبکه/تایم‌اوت یعنی «در دسترس نیست».
 */
export async function probeBackend({ timeoutMs = 2500, path = '/healthz' } = {}) {
  const url = gatewayUrl(path);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: '*/*' },
      signal: controller.signal,
      credentials: 'include',
      cache: 'no-store',
    });
    return { ok: res.status < 500, status: res.status, url };
  } catch (err) {
    return { ok: false, status: 0, url, error: err };
  } finally {
    clearTimeout(timer);
  }
}

export function getWebSocketUrl(pathWithRoom, extraQuery = {}) {
  // BASE_URL وب‌سوکت از پیکربندی مرکزی می‌آید (VITE_WS_BASE_URL یا مشتق از BASE_URL).
  const base = getWsBaseUrl().replace(/\/+$/, '');
  const cleanPath = pathWithRoom.startsWith('/') ? pathWithRoom : `/${pathWithRoom}`;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(extraQuery)) if (v) params.set(k, v);
  const qs = params.toString();
  return `${base}${cleanPath}${qs ? `?${qs}` : ''}`;
}
