// Tiny in-memory cache with TTL. Used by widget data fetchers to avoid
// hammering upstream APIs and to keep the wallboard responsive.
const store = new Map();

function get(key) {
  const e = store.get(key);
  if (!e) return null;
  if (Date.now() > e.expires) { store.delete(key); return null; }
  return e.value;
}

function set(key, value, ttlSeconds) {
  store.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
}

async function wrap(key, ttlSeconds, fetcher) {
  const cached = get(key);
  if (cached !== null) return cached;
  const value = await fetcher();
  set(key, value, ttlSeconds);
  return value;
}

function invalidate(prefix) {
  for (const k of store.keys()) if (k.startsWith(prefix)) store.delete(k);
}

module.exports = { get, set, wrap, invalidate };
