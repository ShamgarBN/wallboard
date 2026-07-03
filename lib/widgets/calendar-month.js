// Month calendar widget — a full month grid of the family's calendars
// (multiple iCloud/iCal URLs merged, color-coded per calendar).
const cache = require('../cache');
const { fetchAllEvents, getCalendars, expandRecurrences } = require('../ical');

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function localKey(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function fmtTime(d) {
  const h = d.getHours(); const m = d.getMinutes();
  const ap = h >= 12 ? 'p' : 'a';
  const h12 = h % 12 || 12;
  return h12 + (m ? ':' + String(m).padStart(2, '0') : '') + ap;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Lay a month out as 6 weeks of 7 days (Sunday first), bucketing events into
// the days they touch. Multi-day all-day events (trips, reunions) appear on
// every day they span.
function buildMonthGrid(events, now) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const gridStart = new Date(monthStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());
  const gridEnd = new Date(gridStart);
  gridEnd.setDate(gridEnd.getDate() + 42);

  const buckets = new Map();
  for (const e of expandRecurrences(events, gridStart, gridEnd)) {
    const item = {
      title: (e.summary || 'Event').toString(),
      time: e.allDay ? '' : fmtTime(e.start),
      allDay: !!e.allDay,
      cal: e.cal || 0,
    };
    // Days this event touches (all-day DTEND is exclusive per RFC 5545).
    let d = startOfDay(e.start);
    const last = e.allDay && e.end > e.start ? new Date(e.end.getTime() - 1) : e.start;
    const lastDay = startOfDay(last);
    while (d <= lastDay) {
      const key = localKey(d);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(item);
      d = new Date(d); d.setDate(d.getDate() + 1);
    }
  }
  for (const arr of buckets.values()) {
    arr.sort((a, b) => (a.allDay === b.allDay ? 0 : a.allDay ? -1 : 1));
  }

  const todayKey = localKey(now);
  const weeks = [];
  let cursor = new Date(gridStart);
  for (let w = 0; w < 6; w++) {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const key = localKey(cursor);
      days.push({
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === now.getMonth(),
        today: key === todayKey,
        events: buckets.get(key) || [],
      });
      cursor = new Date(cursor); cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(days);
  }
  return { label: MONTHS[now.getMonth()] + ' ' + now.getFullYear(), weeks };
}

// Believable demo month so the tile isn't empty before calendars are set up.
function demoEvents(now) {
  const y = now.getFullYear(), m = now.getMonth();
  const out = [];
  const add = (day, h, min, title, cal) => {
    const start = new Date(y, m, day, h, min);
    out.push({ type: 'VEVENT', summary: title, start, end: new Date(start.getTime() + 3600000), _cal: cal });
  };
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = new Date(y, m, d).getDay();
    if (dow === 0) add(d, 10, 0, 'Church', 0);
    if (dow === 2) add(d, 17, 0, 'Soccer — Avery', 1);
    if (dow === 4) add(d, 15, 30, 'Piano — Jude', 2);
  }
  add(Math.min(15, daysInMonth), 18, 30, 'Date night', 0);
  add(Math.min(21, daysInMonth), 12, 0, 'Grandma’s birthday lunch', 0);
  return out;
}

module.exports = {
  meta: {
    name: 'Month Calendar',
    description: 'Full month view of your family calendars.',
    category: 'Calendar',
    defaultSize: { colspan: 4, rowspan: 4 },
    defaultAccent: 'blue',
    settings: [],
  },
  async fetch(config) {
    const c = (config.widgets && config.widgets.calendar) || {};
    const cals = getCalendars(config);
    const now = new Date();
    if (!cals.length) {
      return { configured: false, demo: true, calendars: ['Family', 'Avery', 'Jude'], ...buildMonthGrid(demoEvents(now), now) };
    }
    try {
      const ttl = c.refreshSec || 900;
      const key = `cal:month:${cals.map(x => x.url).join('|')}`;
      const grid = await cache.wrap(key, ttl, async () => {
        const events = await fetchAllEvents(config);
        return buildMonthGrid(events, new Date());
      });
      return { configured: true, demo: false, calendars: cals.map(x => x.name || ''), ...grid };
    } catch (err) {
      return { configured: true, demo: true, error: err.message, calendars: [], ...buildMonthGrid(demoEvents(now), now) };
    }
  },
  buildMonthGrid,
};
