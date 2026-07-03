// Tiny in-memory cache with TTL. Used by widget data fetchers to avoid
// hammering upstream APIs and to keep the wallboard responsive.
// Expired entries are kept around as a stale fallback: when a refresh fails,
// wrap() serves the last good value instead of erroring the tile.
const store = new Map();

function get(key) {
  const e = store.get(key);
  if (!e || Date.now() > e.expires) return null;
  return e.value;
}

function set(key, value, ttlSeconds) {
  store.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
}

async function wrap(key, ttlSeconds, fetcher) {
  const e = store.get(key);
  if (e && Date.now() <= e.expires) return e.value;
  try {
    const value = await fetcher();
    set(key, value, ttlSeconds);
    return value;
  } catch (err) {
    if (e) return e.value; // stale beats blank on a wallboard
    throw err;
  }
}

function invalidate(prefix) {
  for (const k of store.keys()) if (k.startsWith(prefix)) store.delete(k);
}

module.exports = { get, set, wrap, invalidate };
