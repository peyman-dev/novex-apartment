import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { exec, get, send, operationMap, setTransportMode, getTransportMode, getAccessToken, getStoredTokens, setTokenStore, clearTokens, getApiBaseUrl, setApiBaseUrl, getSavedContext, setSavedContext, onTokensChange, getBaseUrl, isValidBaseUrl, describeBaseUrl, probeBackend } from '../api/client.js';
import { decodeJwt, isValidIranMobile } from '../utils/format.js';
import { clearAllCache, invalidateCache } from '../api/cacheManager.js';
import { useToast } from '../design-system/toast.jsx';

const AuthContext = createContext(null);
const PREF_KEY = 'parteman.modePreference';

const sessionStore = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* noop */ } },
  del(k) { try { sessionStorage.removeItem(k); } catch { /* noop */ } },
};
const localStore = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* noop */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* noop */ } },
};

function initialSetup() {
  const params = new URLSearchParams(window.location.search);
  let pref = localStore.get(PREF_KEY) || import.meta.env?.VITE_API_MODE || 'auto';
  if (params.get('demo') === '1') pref = 'mock';
  if (params.get('mode') === 'live') pref = 'live';
  // حالت نمایشی هرگز «چسبناک» نمی‌شود: در حالت auto هر بار بارگذاری، سرور واقعی دوباره بررسی می‌شود.
  const initialMode = pref === 'mock' ? 'mock' : pref === 'live' ? 'live' : 'checking';
  if (initialMode === 'mock') setTransportMode('mock');
  else setTransportMode('live');
  return { pref, initialMode };
}

function matchContext(contexts = [], claims = {}, preferred) {
  if (preferred) {
    const exact = contexts.find((c) => c.role === preferred.role && (c.apartment_id || null) === (preferred.apartment_id || null) && (c.unit_id || null) === (preferred.unit_id || null));
    if (exact) return exact;
  }
  let best = null;
  let bestScore = -1;
  for (const c of contexts) {
    if (claims.role && c.role !== claims.role && !(claims.role === 'super_admin' && c.is_platform_admin)) continue;
    let score = c.role === claims.role ? 8 : 0;
    if (claims.apartment_id && c.apartment_id === claims.apartment_id) score += 4;
    else if (claims.apartment_id) continue;
    if (claims.unit_id) { if (c.unit_id === claims.unit_id) score += 4; else continue; }
    else if (!c.unit_id) score += 2;
    if (score > bestScore) { bestScore = score; best = c; }
  }
  return best || contexts[0] || null;
}

function extractTokens(res) {
  const candidates = [res?.data, res?.raw, res?.data?.tokens, res?.data?.data, res?.raw?.data];
  for (const c of candidates) {
    if (!c || typeof c !== 'object') continue;
    const access = c.access || c.access_token || c.accessToken;
    if (access) return { access, refresh: c.refresh || c.refresh_token || '' };
  }
  return null;
}

export function AuthProvider({ children }) {
  const initial = useMemo(initialSetup, []);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [mode, setModeState] = useState(initial.initialMode);
  const [modePreference, setModePreferenceState] = useState(initial.pref);
  const [user, setUser] = useState(null);
  const [contexts, setContexts] = useState([]);
  const [activeContext, setActiveContextState] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [booting, setBooting] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [connection, setConnection] = useState({ reachable: null, checking: false, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), message: '' });
  const [lastApiError, setLastApiError] = useState(null);
  const hydratingRef = useRef(null);

  const isMock = mode === 'mock';
  const effectiveRole = activeContext?.role || user?.role || decodeJwt(getAccessToken())?.role || 'resident';

  const applyMode = useCallback((nextMode, reason = '') => {
    setTransportMode(nextMode === 'mock' ? 'mock' : 'live');
    setModeState(nextMode);
    sessionStore.set('parteman.lastMode', nextMode);
    setConnection((c) => ({ ...c, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), config: describeBaseUrl(), reason }));
  }, []);

  const hydrateSession = useCallback(async () => {
    if (hydratingRef.current) return hydratingRef.current;
    const run = (async () => {
      let me = null;
      let contextsList = [];
      try {
        const acc = await get('getaccounts', {}, { ttl: 0 });
        me = acc.data?.user || null;
        contextsList = Array.isArray(acc.data?.contexts) ? acc.data.contexts : [];
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) throw err;
        // خطاهای غیرِ احراز هویت (مثل 404 مسیر یا خطای شبکه) پنهان نمی‌شوند و برای عیب‌یابی نگه داشته می‌شوند.
        setLastApiError({ message: err?.message || 'خطای نامشخص', status: err?.status || 0, at: Date.now() });
      }
      if (!me) {
        const meRes = await get('getusers_me', {}, { ttl: 0 });
        me = meRes.data || null;
      }
      if (!contextsList.length) {
        try {
          const cur = await get('getaccounts_context', {}, { ttl: 0 });
          if (cur.data && (cur.data.role || cur.data.apartment_id)) contextsList = [cur.data];
        } catch { /* context endpoint may not be required */ }
      }
      const claims = decodeJwt(getAccessToken()) || {};
      const chosen = matchContext(contextsList, claims) || (claims.role ? { role: claims.role, apartment_id: claims.apartment_id || null, unit_id: claims.unit_id || null, title: claims.unit_id ? 'واحد من' : null } : null);
      setUser(me);
      setContexts(contextsList);
      setActiveContextState(chosen);
      if (chosen) setSavedContext(chosen);
      setIsAuthenticated(true);
      setSessionReady(true);
      clearAllCache();
      return { user: me, contexts: contextsList, activeContext: chosen };
    })().finally(() => { hydratingRef.current = null; });
    hydratingRef.current = run;
    return run;
  }, []);

  const startDemoSession = useCallback(async (targetRole = 'manager', options = {}) => {
    if (!options.keepPreference) localStore.del(PREF_KEY);
    sessionStore.del('parteman.userLoggedOut');
    applyMode('mock', options.reason || 'temporary-demo');
    clearTokens();
    const tokensRes = await exec('postauth_token', { body: { phone_number: '09120000000', password: 'Demo@1234' } });
    setTokenStore({ access: tokensRes.data?.access || tokensRes.raw?.access, refresh: tokensRes.data?.refresh || tokensRes.raw?.refresh });
    if (targetRole !== 'manager') {
      try {
        await send('postaccounts_context_switch', { role: targetRole }, {});
      } catch { /* fallback to account list below */ }
    }
    const hydrated = await hydrateSession();
    sessionStore.set('parteman.sessionKind', 'mock');
    setIsAuthenticated(true);
    setBooting(false);
    if (options.navigate !== false) navigate(options.redirectTo || '/dashboard', { replace: options.replace ?? true });
    return hydrated;
  }, [applyMode, hydrateSession, navigate]);

  // Initial bootstrap: try real backend first in 'auto' mode; fall back to clearly marked temporary mock if unavailable.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      try {
        if (mode === 'mock' || modePreference === 'mock') {
          applyMode('mock', 'demo-mode');
          if (getAccessToken() && sessionStore.get('parteman.userLoggedOut') !== '1') {
            try { await hydrateSession(); sessionStore.set('parteman.sessionKind', 'mock'); } catch { await startDemoSession('manager', { navigate: false, reason: 'demo-restore' }); }
          } else if (modePreference === 'mock') {
            await startDemoSession('manager', { navigate: false, reason: 'explicit-mock' });
          }
          if (!cancelled) setBooting(false);
          return;
        }

        if (modePreference === 'live' || params.get('mode') === 'live') {
          localStore.set(PREF_KEY, 'live');
          applyMode('live', 'live-selected');
          sessionStore.del('parteman.sessionKind');
          if (getAccessToken() && sessionStore.get('parteman.userLoggedOut') !== '1') {
            try { await hydrateSession(); } catch (e) { if (e?.status !== 401) { /* stay on login with connection error state */ } }
          }
          if (!cancelled) { setBooting(false); }
          return;
        }

        // 'auto': سرور واقعی همیشه بررسی می‌شود؛ حالت نمایشی فقط وقتی سرور در دسترس نباشد.
        const wasDemo = sessionStore.get('parteman.sessionKind') === 'mock';
        applyMode('live', 'probing-live');
        setConnection((c) => ({ ...c, checking: true }));
        const probe = await probeBackend({ timeoutMs: 2500 });
        if (cancelled) return;
        if (!probe.ok) throw new Error('backend-unreachable');
        applyMode('live', 'live-healthy');
        setConnection({ reachable: true, checking: false, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), message: 'ارتباط برقرار است' });
        sessionStore.del('parteman.sessionKind');
        sessionStore.del('parteman.demoReason');
        if (wasDemo) {
          // نشست نمایشی با سرور واقعی معتبر نیست: خروج و ورود دوباره با حساب واقعی.
          clearTokens(); clearAllCache();
          setIsAuthenticated(false); setUser(null); setContexts([]); setActiveContextState(null);
          setSessionReady(false);
          sessionStore.set('parteman.userLoggedOut', '1');
          if (!cancelled) setBooting(false);
          return;
        }
        if (getAccessToken() && sessionStore.get('parteman.userLoggedOut') !== '1') {
          try { await hydrateSession(); } catch (e) {
            if (e?.status === 401) { clearTokens(); setIsAuthenticated(false); }
          }
        }
        if (!cancelled) setBooting(false);
      } catch {
        if (cancelled) return;
        // Backend unreachable in auto mode -> temporary replaceable mock adapter as allowed by specification.
        localStore.del(PREF_KEY);
        setModePreferenceState('auto');
        setConnection({ reachable: false, checking: false, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), message: 'ارتباط با سرور برقرار نشد' });
        sessionStore.set('parteman.demoReason', 'backend-unreachable');
        try {
          await startDemoSession('manager', { navigate: false, reason: 'backend-unreachable' });
        } catch {
          applyMode('mock', 'backend-unreachable');
          setIsAuthenticated(false);
        }
        if (!cancelled) setBooting(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => onTokensChange(() => {}), []);

  useEffect(() => {
    const onExpired = () => {
      setIsAuthenticated(false); setUser(null); setContexts([]); setActiveContextState(null);
      sessionStore.set('parteman.userLoggedOut', '1');
      toast.error('نشست کاربری شما منقضی شد. لطفاً دوباره وارد شوید.');
      navigate('/login', { replace: true });
    };
    window.addEventListener('parteman:session-expired', onExpired);
    return () => window.removeEventListener('parteman:session-expired', onExpired);
  }, [navigate, toast]);

  const loginWithPassword = useCallback(async ({ phone_number, password, redirectTo }) => {
    clearTokens();
    const cleanBody = { phone_number: phone_number?.trim(), password };
    let tokens = null;
    // Canonical SimpleJWT contract returns TokenPair directly and is guaranteed by OpenAPI schema.
    const res = await exec('postauth_token', { body: cleanBody });
    tokens = extractTokens(res);
    if (!tokens?.access) throw new Error('ورود انجام نشد. لطفاً دوباره تلاش کنید.');
    setTokenStore(tokens);
    await hydrateSession();
    sessionStore.del('parteman.userLoggedOut');
    sessionStore.set('parteman.sessionKind', isMock ? 'mock' : 'live');
    if (!isMock) sessionStore.del('parteman.sessionKind');
    clearAllCache();
    navigate(redirectTo || '/dashboard', { replace: true });
    return res;
  }, [hydrateSession, isMock, navigate]);

  const completeSession = useCallback(async (res, redirectTo) => {
    const tokens = extractTokens(res);
    if (tokens?.access) setTokenStore(tokens);
    if (!getAccessToken()) throw new Error('ورود انجام نشد. لطفاً دوباره تلاش کنید.');
    await hydrateSession();
    sessionStore.del('parteman.userLoggedOut');
    sessionStore.set('parteman.sessionKind', getTransportMode() === 'mock' ? 'mock' : 'live');
    clearAllCache();
    navigate(redirectTo || '/dashboard', { replace: true });
  }, [hydrateSession, navigate]);

  const logout = useCallback(() => {
    clearTokens();
    clearAllCache();
    setUser(null); setContexts([]); setActiveContextState(null); setIsAuthenticated(false); setSessionReady(false);
    sessionStore.del('parteman.sessionKind');
    sessionStore.set('parteman.userLoggedOut', '1');
    navigate('/login', { replace: true });
  }, [navigate]);

  const switchContext = useCallback(async (ctx) => {
    const role = typeof ctx === 'string' ? ctx : ctx?.role;
    const preferred = (typeof ctx === 'object' && ctx) ? ctx : contexts.find((c) => c.role === role) || {};
    const body = { role };
    if (preferred.apartment_id) body.apartment_id = preferred.apartment_id;
    if (preferred.unit_id) body.unit_id = preferred.unit_id;
    const res = await send('postaccounts_context_switch', body, {});
    const tokens = extractTokens(res);
    if (tokens?.access) setTokenStore(tokens);
    clearAllCache();
    try {
      await hydrateSession();
    } catch {
      const fallbackCtx = (typeof ctx === 'object' && ctx) || contexts.find((c) => c.role === role) || { role };
      setActiveContextState(fallbackCtx);
      setSavedContext(fallbackCtx);
    }
    return res;
  }, [contexts, hydrateSession]);

  const switchToLive = useCallback(async (newBaseUrl) => {
    if (newBaseUrl !== undefined) setApiBaseUrl(newBaseUrl);
    localStore.set(PREF_KEY, 'live');
    setModePreferenceState('live');
    sessionStore.del('parteman.sessionKind');
    sessionStore.del('parteman.userLoggedOut');
    clearTokens(); clearAllCache();
    applyMode('live', 'manual-live');
    setUser(null); setContexts([]); setActiveContextState(null); setIsAuthenticated(false);
    setConnection((c) => ({ ...c, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), reachable: null }));
    navigate('/login', { replace: true });
  }, [applyMode, navigate]);

  // تغییر BASE_URL در زمان اجرا: اعتبارسنجی، ذخیره و شروع مجدد نشست با سرور جدید.
  const applyBaseUrl = useCallback(async (url) => {
    if (!isValidBaseUrl(url)) {
      throw new Error('آدرس سرور معتبر نیست. نمونهٔ درست: https://api.example.com یا /api/v1');
    }
    await switchToLive(url === undefined ? getBaseUrl() : url);
    return describeBaseUrl();
  }, [switchToLive]);

  const activateMock = useCallback(async (withDemoUser = true) => {
    localStore.set(PREF_KEY, 'mock');
    setModePreferenceState('mock');
    setConnection((c) => ({ ...c, reachable: null, message: 'برنامه در حالت موقت فعال است' }));
    if (withDemoUser) {
      sessionStore.set('parteman.userLoggedOut', '0');
      return startDemoSession('manager', { navigate: true, reason: 'manual-mock' });
    }
    applyMode('mock', 'manual-mock');
    clearTokens(); clearAllCache();
    setIsAuthenticated(false); setUser(null);
    navigate('/login', { replace: true });
  }, [applyMode, navigate, startDemoSession]);

  const loginAsDemoRole = useCallback(async (role = 'manager') => {
    localStore.set(PREF_KEY, 'mock');
    setModePreferenceState('mock');
    sessionStore.del('parteman.userLoggedOut');
    return startDemoSession(role, { navigate: true, reason: 'role-demo', replace: true, keepPreference: true });
  }, [startDemoSession]);

  const checkConnectionNow = useCallback(async () => {
    setConnection((c) => ({ ...c, checking: true }));
    try {
      const probe = await probeBackend({ timeoutMs: 4000 });
      setConnection({
        reachable: probe.ok,
        checking: false,
        baseUrl: getBaseUrl(),
        apiBaseUrl: getApiBaseUrl(),
        message: probe.ok ? 'ارتباط با سرور برقرار است.' : 'ارتباط با سرور برقرار نشد.',
      });
      return probe.ok;
    } catch (e) {
      setConnection({ reachable: false, checking: false, baseUrl: getBaseUrl(), apiBaseUrl: getApiBaseUrl(), message: e?.message || 'ارتباط برقرار نشد.' });
      return false;
    }
  }, []);

  // خروج از حالت نمایشی: فقط اگر سرور واقعی پاسخ دهد، به حالت زنده می‌رود.
  const tryActivateLive = useCallback(async () => {
    const ok = await checkConnectionNow();
    if (ok) {
      await switchToLive(getBaseUrl());
      return true;
    }
    return false;
  }, [checkConnectionNow, switchToLive]);

  const refreshContextFromAccounts = useCallback(async () => {
    try {
      const res = await get('getaccounts', {}, { ttl: 0 });
      setContexts(res.data?.contexts || []);
      if (res.data?.user) setUser(res.data.user);
    } catch { /* silent background sync */ }
  }, []);

  const value = useMemo(() => ({
    mode, isMock, modePreference, setModePreferenceState, booting, user, setUser, contexts, activeContext, effectiveRole,
    isAuthenticated, sessionReady, connection, isLoadingSession: booting,
    loginWithPassword, completeSession, logout, switchContext, switchToLive, applyBaseUrl, activateMock, startDemoSession, loginAsDemoRole,
    checkConnectionNow, tryActivateLive, hydrateSession, refreshContextFromAccounts, lastApiError,
    demoReason: sessionStore.get('parteman.demoReason') || '',
    baseUrl: connection.baseUrl, apiBaseUrl: connection.apiBaseUrl, baseUrlConfig: describeBaseUrl(),
  }), [mode, isMock, modePreference, booting, user, contexts, activeContext, effectiveRole, isAuthenticated, sessionReady, connection,
    loginWithPassword, completeSession, logout, switchContext, switchToLive, applyBaseUrl, activateMock, startDemoSession, loginAsDemoRole, checkConnectionNow, tryActivateLive, hydrateSession, refreshContextFromAccounts, lastApiError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
