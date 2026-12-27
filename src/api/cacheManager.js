const cache = new Map();
const inflight = new Map();
const listeners = new Set();
const keyMeta = new Map();
let cacheGeneration = 0;

export function readCache(key, ttl = 30000) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (ttl === Infinity || Date.now() - entry.at <= ttl) return entry.value;
  return null;
}

export function writeCache(key, value, tags = []) {
  cache.set(key, { value, at: Date.now() });
  keyMeta.set(key, tags);
}

export function fetchCached(key, fetcher, { ttl = 30000, force = false, tags = [] } = {}) {
  if (!force) {
    const cached = readCache(key, ttl);
    if (cached !== null) return Promise.resolve(cached);
    if (inflight.has(key)) return inflight.get(key);
  }
  const generation = cacheGeneration;
  const p = fetcher().then((value) => {
    // A token/context invalidation may happen while this request is in flight.
    // Do not let its old result repopulate the cache after that invalidation.
    if (generation === cacheGeneration) writeCache(key, value, tags);
    return value;
  }).finally(() => {
    if (inflight.get(key) === p) inflight.delete(key);
  });
  inflight.set(key, p);
  return p;
}

export function invalidateCache(tags = []) {
  cacheGeneration += 1;
  inflight.clear();
  const list = Array.isArray(tags) ? tags : [tags];
  if (!list.length) {
    for (const key of cache.keys()) keyMeta.set(key, []);
    cache.clear();
  } else {
    for (const key of [...cache.keys()]) {
      const meta = keyMeta.get(key) || [];
      const keyMatch = list.includes('*') || list.some((t) => typeof t === 'string' && (key.includes(t) || meta.includes(t)));
      if (keyMatch) { cache.delete(key); keyMeta.delete(key); }
    }
  }
  listeners.forEach((fn) => { try { fn(list); } catch { /* noop */ } });
}

export function clearAllCache() {
  cacheGeneration += 1;
  cache.clear(); keyMeta.clear(); inflight.clear();
  listeners.forEach((fn) => fn(['*']));
}

export function subscribeCache(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
