const { test } = require('node:test');
const assert = require('node:assert');
const { expandRecurrences } = require('../lib/ical');

// Window: one full local day.
const FROM = new Date(2026, 6, 1, 0, 0, 0, 0);
const TO = new Date(2026, 6, 2, 0, 0, 0, 0);

function at(h, m = 0) { return new Date(2026, 6, 1, h, m, 0, 0); }

// Minimal stand-in for a node-ical VEVENT with an rrule.
function recurring(occurrences, extra = {}) {
  return {
    type: 'VEVENT',
    summary: 'Practice',
    start: occurrences[0] || at(9),
    end: new Date((occurrences[0] || at(9)).getTime() + 3600000),
    rrule: { between: (from, to) => occurrences.filter(d => d >= from && d <= to) },
    ...extra,
  };
}

test('plain event inside the window is included', () => {
  const e = { type: 'VEVENT', summary: 'Dentist', start: at(14), end: at(15) };
  const out = expandRecurrences([e], FROM, TO);
  assert.equal(out.length, 1);
  assert.equal(out[0].summary, 'Dentist');
});

test('plain event outside the window is excluded', () => {
  const e = { type: 'VEVENT', summary: 'Later', start: new Date(2026, 6, 3, 9), end: new Date(2026, 6, 3, 10) };
  assert.equal(expandRecurrences([e], FROM, TO).length, 0);
});

test('recurring event expands with the base duration', () => {
  const out = expandRecurrences([recurring([at(9)])], FROM, TO);
  assert.equal(out.length, 1);
  assert.equal(out[0].end - out[0].start, 3600000);
});

test('EXDATE cancels an occurrence', () => {
  const occ = at(9);
  const key = occ.toISOString().slice(0, 10);
  const out = expandRecurrences([recurring([occ], { exdate: { [key]: occ } })], FROM, TO);
  assert.equal(out.length, 0);
});

test('RECURRENCE-ID override replaces the base occurrence', () => {
  const occ = at(9);
  const key = occ.toISOString().slice(0, 10);
  const override = { start: at(11), end: at(12), summary: 'Practice (moved)' };
  const out = expandRecurrences([recurring([occ], { recurrences: { [key]: override } })], FROM, TO);
  assert.equal(out.length, 1);
  assert.equal(out[0].summary, 'Practice (moved)');
  assert.equal(out[0].start.getHours(), 11);
});

test('event with no DTEND does not produce NaN dates', () => {
  const out = expandRecurrences([{ type: 'VEVENT', summary: 'All day-ish', start: at(8) }], FROM, TO);
  assert.equal(out.length, 1);
  assert.ok(!Number.isNaN(out[0].end.getTime()));
});

test('results are sorted by start time', () => {
  const events = [
    { type: 'VEVENT', summary: 'B', start: at(15), end: at(16) },
    { type: 'VEVENT', summary: 'A', start: at(8), end: at(9) },
  ];
  const out = expandRecurrences(events, FROM, TO);
  assert.deepEqual(out.map(e => e.summary), ['A', 'B']);
});
