const { test } = require('node:test');
const assert = require('node:assert');
const { parseEvent, daysUntil } = require('../lib/widgets/countdown');

test('parseEvent accepts "YYYY-MM-DD Label"', () => {
  const e = parseEvent('2026-12-25 Christmas');
  assert.equal(e.label, 'Christmas');
  assert.equal(e.date.getFullYear(), 2026);
  assert.equal(e.date.getMonth(), 11);
  assert.equal(e.date.getDate(), 25);
});

test('parseEvent tolerates single-digit month/day and extra whitespace', () => {
  const e = parseEvent('  2027-5-8   Last day of school ');
  assert.equal(e.label, 'Last day of school');
  assert.equal(e.date.getMonth(), 4);
});

test('parseEvent rejects garbage and empty slots', () => {
  assert.equal(parseEvent(''), null);
  assert.equal(parseEvent(undefined), null);
  assert.equal(parseEvent('Christmas 2026-12-25'), null);
  assert.equal(parseEvent('2026-12-25'), null);
});

test('daysUntil counts calendar days, not 24h periods', () => {
  const now = new Date(2026, 6, 3, 23, 30); // late evening July 3
  assert.equal(daysUntil(new Date(2026, 6, 4), now), 1);  // tomorrow is 1 day away even at 11:30pm
  assert.equal(daysUntil(new Date(2026, 6, 3), now), 0);  // today
  assert.equal(daysUntil(new Date(2026, 6, 1), now), -2); // past
});
