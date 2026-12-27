import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { exec, operationMap, getTransportMode, getAccessToken, getSavedContext } from '../api/client.js';
import { decodeJwt, stableKey, toArray, paginationInfo } from '../utils/format.js';
import { fetchCached, invalidateCache, subscribeCache } from '../api/cacheManager.js';
import { useToast } from '../design-system/toast.jsx';

const DataContext = createContext(null);

export function scopeStamp() {
  const claims = decodeJwt(getAccessToken()) || {};
  const saved = getSavedContext() || {};
  // Prefer JWT claims whenever they are present, including explicit nulls.
  // Falling back with `||` would merge a missing-unit token into the previous
  // unit's cache entry and could render another resident's data.
  const claimValue = (key) => Object.prototype.hasOwnProperty.call(claims, key) ? (claims[key] || '') : (saved[key] || '');
  return `${getTransportMode()}:${claimValue('role')}:${claimValue('apartment_id')}:${claimValue('unit_id')}:${claimValue('user_id')}`;
}

export function paramsForOperation(opId, params = {}) {
  const op = operationMap[opId];
  if (!op) return { pathParams: {}, query: {} };
  const pathParams = {};
  const query = {};
  const pathNames = new Set(op.pathParams.map((p) => p.name));
  const queryNames = new Set(op.queryParams.map((p) => p.name));
  for (const [k, v] of Object.entries(params || {})) {
    if (pathNames.has(k)) pathParams[k] = v;
    else if (queryNames.has(k)) query[k] = v;
  }
  return { pathParams, query };
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}

export function DataProvider({ children }) {
  const toast = useToast();
  const [version, setVersion] = useState(0);

  useEffect(() => subscribeCache(() => setVersion((v) => v + 1)), []);

  const invalidate = useCallback((tags = []) => invalidateCache(tags), []);

  const mutate = useCallback(async (opId, args = {}, options = {}) => {
    const op = operationMap[opId];
    if (!op) throw new Error(`عملیات ${opId} در قرارداد وجود ندارد.`);
    const normalized = {
      ...args,
      pathParams: args.pathParams || args.path || {},
      query: args.query || {},
    };
    if (args.body === undefined && options.includeBodyKeys) normalized.body = options.includeBodyKeys;
    const res = await exec(opId, normalized);
    const related = new Set([op.tag, ...(options.invalidate || [])]);
    // Common cross-module updates when money, building or people data changes.
    const map = {
      Charges: ['Bills', 'Reports', 'Wallet', 'Finance'], Bills: ['Charges', 'Reports', 'Wallet'], Expenses: ['Reports', 'Funds'],
      Funds: ['Reports'], Incomes: ['Reports', 'Funds'], Settlements: ['Reports', 'Bills', 'Wallet', 'Units'],
      Maintenance: ['Vendors', 'Reports'], Units: ['Manager dashboard', 'Reports'], Manager: ['Apartments', 'Units', 'Reports'],
      'Owner dashboard': ['Owner dashboard', 'Bills'], Messenger: ['Messenger'], Notifications: ['Notifications'], Polls: ['Polls'],
    };
    (map[op.tag] || []).forEach((t) => related.add(t));
    if (options.invalidate !== false) invalidateCache([...related]);
    if (options.toast !== false) {
      const msg = options.successMessage || res.message || 'عملیات با موفقیت انجام شد.';
      toast.success(msg);
    }
    return res;
  }, [invalidate, toast]);

  const value = useMemo(() => ({ mutate, invalidate, cacheVersion: version }), [mutate, invalidate, version]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useQuery(opId, options = {}) {
  const { params = {}, pathParams, query, body, enabled = true, ttl = 30000, transform } = options;
  const op = operationMap[opId];
  const computed = params ? paramsForOperation(opId, params) : { pathParams: {}, query: {} };
  const pPath = pathParams || computed.pathParams || {};
  const pQuery = query || computed.query || {};
  const key = `${opId}:${stableKey({ pPath, pQuery, body, scope: scopeStamp() })}`;
  const [state, setState] = useState({ data: undefined, result: null, loading: enabled, refreshing: false, error: null });
  const stateRef = useRef(state);
  stateRef.current = state;
  const seqRef = useRef(0);
  const transformRef = useRef(transform);
  transformRef.current = transform;
  const [refreshTick, setRefreshTick] = useState(0);

  const load = useCallback(async (force = false) => {
    if (!op || !enabled) return undefined;
    const seq = ++seqRef.current;
    const hasData = stateRef.current.data !== undefined;
    setState((s) => ({ ...s, loading: !hasData || !force ? !hasData : s.loading, refreshing: hasData, error: force ? null : s.error }));
    try {
      const tags = [op.tag];
      const res = await fetchCached(key, () => exec(opId, { pathParams: pPath, query: pQuery, body }), { ttl, force, tags });
      if (seq !== seqRef.current) return res;
      const data = transformRef.current ? transformRef.current(res.data) : res.data;
      setState({ data, result: res, loading: false, refreshing: false, error: null });
      return res;
    } catch (err) {
      if (seq !== seqRef.current) return undefined;
      setState((s) => ({ ...s, data: s.data, loading: false, refreshing: false, error: err }));
      throw err;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, ttl]);

  useEffect(() => {
    if (!enabled) { setState((s) => ({ ...s, loading: false, refreshing: false })); return undefined; }
    let active = true;
    load(false).catch(() => {});
    const unsub = subscribeCache((tags) => {
      if (!Array.isArray(tags) || !tags.length) return;
      if (tags.includes('*') || tags.includes(op?.tag)) {
        setTimeout(() => { if (active) load(true).catch(() => {}); }, 60);
      }
    });
    return () => { active = false; unsub(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  const setLocalData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  return { ...state, refetch: () => load(true).catch(() => {}), refetchOrThrow: () => load(true), setLocalData };
}

export function useList(opId, options = {}) {
  const q = useQuery(opId, options);
  const items = useMemo(() => toArray(q.data), [q.data]);
  const info = useMemo(() => paginationInfo(q.data, items.length), [q.data, items.length]);
  return { ...q, items, count: info.count, pages: info.pages, page: info.page, limit: info.limit };
}
