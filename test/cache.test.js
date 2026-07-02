const { test } = require('node:test');
const assert = require('node:assert');
const cache = require('../lib/cache');

test('wrap caches the fetcher result while fresh', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return 'value'; };
  assert.equal(await cache.wrap('t:fresh', 60, fetcher), 'value');
  assert.equal(await cache.wrap('t:fresh', 60, fetcher), 'value');
  assert.equal(calls, 1);
});

test('wrap refetches after expiry', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return calls; };
  assert.equal(await cache.wrap('t:expired', -1, fetcher), 1); // ttl -1 = already expired
  assert.equal(await cache.wrap('t:expired', -1, fetcher), 2);
});

test('wrap serves the stale value when a refresh fails', async () => {
  await cache.wrap('t:stale', -1, async () => 'old');
  const got = await cache.wrap('t:stale', -1, async () => { throw new Error('upstream down'); });
  assert.equal(got, 'old');
});

test('wrap throws when there is no stale value to fall back on', async () => {
  await assert.rejects(
    () => cache.wrap('t:nostale', 60, async () => { throw new Error('upstream down'); }),
    /upstream down/
  );
});

test('get returns null for missing or expired keys', () => {
  assert.equal(cache.get('t:missing'), null);
  cache.set('t:dead', 'x', -1);
  assert.equal(cache.get('t:dead'), null);
});

test('invalidate removes keys by prefix', async () => {
  cache.set('inv:a', 1, 60);
  cache.set('inv:b', 2, 60);
  cache.set('other', 3, 60);
  cache.invalidate('inv:');
  assert.equal(cache.get('inv:a'), null);
  assert.equal(cache.get('inv:b'), null);
  assert.equal(cache.get('other'), 3);
});
