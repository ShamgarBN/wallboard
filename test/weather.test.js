const { test } = require('node:test');
const assert = require('node:assert');
const { fmtClock } = require('../lib/widgets/weather');

test('fmtClock formats Open-Meteo local ISO times as 12h clock', () => {
  assert.equal(fmtClock('2026-07-03T05:42'), '5:42am');
  assert.equal(fmtClock('2026-07-03T20:03'), '8:03pm');
  assert.equal(fmtClock('2026-07-03T12:00'), '12:00pm');
  assert.equal(fmtClock('2026-07-03T00:15'), '12:15am');
});

test('fmtClock returns null for missing or malformed input', () => {
  assert.equal(fmtClock(undefined), null);
  assert.equal(fmtClock(''), null);
  assert.equal(fmtClock('garbage'), null);
});
