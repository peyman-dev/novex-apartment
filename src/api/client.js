import contractData from './contractData.js';
import { ApiError, normalizeApiError } from './errors.js';
import { moneyToApiNumber } from '../utils/format.js';

export const contract = contractData;
export const allOperations = Object.values(contractData.operations);
export const operationMap = contractData.operations;

export function findOperationId(method, pathTemplate) {
  const upper = String(method).toUpperCase();
  const found = allOperations.find((o) => o.method === upper && o.path === pathTemplate);
  if (!found) throw new Error(`Endpoint ${upper} ${pathTemplate} در contracts/openapi.yml ثبت نشده است.`);
  return found.id;
}

const STORAGE_KEYS = {
  tokens: 'parteman.tokens.v1',
  apiBaseUrl: 'parteman.apiBaseUrl',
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

// Resolve storage on every access. This keeps the token store synchronized in
// browser tabs and also avoids capturing a null storage object during SSR.
const ls = {
  getItem: (...args) => safeStorage('localStorage')?.getItem(...args) ?? null,
  setItem: (...args) => safeStorage('localStorage')?.setItem(...args),
  removeItem: (...args) => safeStorage('localStorage')?.removeItem(...args),
};
const session = {
  getItem: (...args) => safeStorage('sessionStorage')?.getItem(...args) ?? null,
  setItem: (...args) => safeStorage('sessionStorage')?.setItem(...args),
  removeItem: (...args) => safeStorage('sessionStorage')?.removeItem(...args),
};

function readStoredTokens() {
  try {
    const raw = ls.getItem(STORAGE_KEYS.tokens) || session.getItem(STORAGE_KEYS.tokens);
    return raw ? JSON.parse(raw) : { access: '', refresh: '' };
  } catch {
    return { access: '', refresh: '' };
  }
}

let memoryTokens = readStoredTokens();
const tokenListeners = new Set();
function notifyTokensChange() { tokenListeners.forEach((fn) => { try { fn(memoryTokens); } catch { /* listener error */ } }); }

export function getStoredTokens() {
  if (!safeStorage('localStorage') && !safeStorage('sessionStorage')) return memoryTokens;
  const stored = readStoredTokens();
  // A storage event can arrive between requests; prefer the persisted pair
  // when it differs, while retaining memory tokens when storage is unavailable.
  if ((stored.access || stored.refresh) && (stored.access !== memoryTokens.access || stored.refresh !== memoryTokens.refresh)) {
    memoryTokens = { access: stored.access || '', refresh: stored.refresh || '' };
  } else if (!stored.access && !stored.refresh && (memoryTokens.access || memoryTokens.refresh) && !ls.getItem(STORAGE_KEYS.tokens) && !session.getItem(STORAGE_KEYS.tokens)) {
    memoryTokens = { access: '', refresh: '' };
  }
  return memoryTokens;
}

export function setTokenStore({ access, refresh }) {
  const prevRefresh = memoryTokens.refresh;
  memoryTokens = { access: access || '', refresh: refresh !== undefined ? refresh || '' : prevRefresh || '' };
  try {
    ls.setItem(STORAGE_KEYS.tokens, JSON.stringify(memoryTokens));
    session.removeItem(STORAGE_KEYS.tokens);
  } catch { /* storage unavailable */ }
  notifyTokensChange();
}

export function clearTokens() {
  memoryTokens = { access: '', refresh: '' };
  try {
    ls.removeItem(STORAGE_KEYS.tokens);
    session.removeItem(STORAGE_KEYS.tokens);
  } catch { /* noop */ }
  notifyTokensChange();
}

export function onTokensChange(fn) {
  tokenListeners.add(fn);
  return () => tokenListeners.delete(fn);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEYS.tokens) return;
    try {
      const next = event.newValue ? JSON.parse(event.newValue) : { access: '', refresh: '' };
      memoryTokens = { access: next.access || '', refresh: next.refresh || '' };
      notifyTokensChange();
    } catch { /* ignore malformed storage */ }
  });
}

export function getAccessToken() {
  return getStoredTokens().access || '';
}

export function getApiBaseUrl() {
  const custom = ls?.getItem(STORAGE_KEYS.apiBaseUrl) || import.meta.env?.VITE_API_BASE_URL || contract.basePath;
  return String(custom || contract.basePath).replace(/\/+$/, '');
}

export function setApiBaseUrl(url) {
  if (url && String(url).trim()) ls?.setItem(STORAGE_KEYS.apiBaseUrl, String(url).trim().replace(/\/+$/, ''));
  else ls?.removeItem(STORAGE_KEYS.apiBaseUrl);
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
  let base = getApiBaseUrl();
  // Health & gateway probes are served at gateway root in openapi.yml (servers: http://localhost, ports 8081/8080), not under /api/v1.
  if (['/healthz', '/readyz', '/go-healthz', '/gateway-stage'].includes(op.path)) {
    base = base.replace(/\/api\/v1$/, '');
  }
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
    try { return moneyToApiNumber(value); } catch (error) {
      throw new ApiError(error.message || 'مقدار عددی معتبر نیست.', { status: 400, cause: error });
    }
  }
  if (schema.type === 'array') {
    const arr = Array.isArray(value) ? value : String(value).split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
    if (['number', 'integer', 'boolean'].includes(schema.itemsType)) {
      return arr.map((item) => coerceValue(item, { type: schema.itemsType === 'integer' ? 'number' : schema.itemsType }));
    }
    return arr.map((x) => String(x));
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
    const preserveNullScope = op.path === '/accounts/context/switch/' && (key === 'apartment_id' || key === 'unit_id');
    if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined && (body[key] !== null || preserveNullScope)) {
      const coerced = body[key] === null && preserveNullScope ? null : coerceValue(body[key], schema);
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
    const url = `${getApiBaseUrl()}${op.path}`;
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
    xhr.onerror = () => reject(new ApiError('ارتباط با سرور برقرار نشد. لطفاً شبکه را بررسی کنید.', { status: 0, isNetwork: true }));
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
    throw new ApiError('ارتباط با سرور برقرار نشد. لطفاً اتصال شبکه و نشانی سرور را بررسی کنید.', { status: 0, isNetwork: true, cause: err });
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

export function getWebSocketUrl(pathWithRoom, extraQuery = {}) {
  const explicit = import.meta.env?.VITE_WS_BASE_URL;
  let base = explicit || '';
  if (!base) {
    const apiBase = getApiBaseUrl();
    if (/^https?:\/\//i.test(apiBase)) {
      const u = new URL(apiBase);
      u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
      u.pathname = '';
      u.search = '';
      base = u.toString().replace(/\/$/, '');
    } else {
      const proto = globalThis.location?.protocol === 'https:' ? 'wss:' : 'ws:';
      base = `${proto}//${globalThis.location?.host || 'localhost'}`;
    }
  }
  base = base.replace(/\/+$/, '');
  const cleanPath = pathWithRoom.startsWith('/') ? pathWithRoom : `/${pathWithRoom}`;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(extraQuery)) if (v) params.set(k, v);
  const qs = params.toString();
  return `${base}${cleanPath}${qs ? `?${qs}` : ''}`;
}
