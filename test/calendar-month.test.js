const { test } = require('node:test');
const assert = require('node:assert');
const { buildMonthGrid } = require('../lib/widgets/calendar-month');
const { getCalendars } = require('../lib/ical');

const NOW = new Date(2026, 6, 3, 12, 0); // Friday, July 3 2026

function ev(day, h, title, extra = {}) {
  const start = new Date(2026, 6, day, h, 0);
  return { type: 'VEVENT', summary: title, start, end: new Date(start.getTime() + 3600000), ...extra };
}

test('grid is 6 weeks of 7 days labeled with the month', () => {
  const g = buildMonthGrid([], NOW);
  assert.equal(g.label, 'July 2026');
  assert.equal(g.weeks.length, 6);
  g.weeks.forEach(w => assert.equal(w.length, 7));
});

test('today is flagged and out-of-month days marked', () => {
  const g = buildMonthGrid([], NOW);
  const days = g.weeks.flat();
  const today = days.filter(d => d.today);
  assert.equal(today.length, 1);
  assert.equal(today[0].day, 3);
  assert.ok(today[0].inMonth);
  // July 2026 starts on a Wednesday: the grid leads with June days.
  assert.equal(days[0].inMonth, false);
});

test('events land on their day with a formatted time', () => {
  const g = buildMonthGrid([ev(10, 17, 'Soccer')], NOW);
  const day10 = g.weeks.flat().find(d => d.inMonth && d.day === 10);
  assert.equal(day10.events.length, 1);
  assert.equal(day10.events[0].title, 'Soccer');
  assert.equal(day10.events[0].time, '5p');
});

test('multi-day all-day events appear on every day they span', () => {
  // 3-day reunion July 14-16; all-day DTEND is exclusive (RFC 5545)
  const e = {
    type: 'VEVENT', summary: 'Reunion', datetype: 'date',
    start: new Date(2026, 6, 14), end: new Date(2026, 6, 17),
  };
  const g = buildMonthGrid([e], NOW);
  const days = g.weeks.flat().filter(d => d.inMonth && d.events.some(x => x.title === 'Reunion'));
  assert.deepEqual(days.map(d => d.day), [14, 15, 16]);
  assert.ok(days[0].events[0].allDay);
});

test('all-day events sort before timed events within a day', () => {
  const allday = { type: 'VEVENT', summary: 'Holiday', datetype: 'date', start: new Date(2026, 6, 20), end: new Date(2026, 6, 21) };
  const g = buildMonthGrid([ev(20, 9, 'Dentist'), allday], NOW);
  const day = g.weeks.flat().find(d => d.inMonth && d.day === 20);
  assert.deepEqual(day.events.map(e => e.title), ['Holiday', 'Dentist']);
});

test('getCalendars prefers the calendars list and falls back to legacy icsUrl', () => {
  assert.deepEqual(getCalendars({}), []);
  assert.deepEqual(
    getCalendars({ widgets: { calendar: { icsUrl: 'webcal://x/legacy' } } }),
    [{ name: '', url: 'webcal://x/legacy' }]
  );
  const cfg = { widgets: { calendar: {
    icsUrl: 'webcal://x/legacy',
    calendars: [{ name: 'Family', url: 'https://x/a' }, { name: '', url: '' }, { name: 'Avery', url: 'webcal://x/b' }],
  } } };
  assert.deepEqual(getCalendars(cfg).map(c => c.name), ['Family', 'Avery']);
});
