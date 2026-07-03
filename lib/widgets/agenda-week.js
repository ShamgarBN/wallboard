// Week-at-a-glance agenda — events grouped by day for the next 7 days.
const cache = require('../cache');
const { fetchAllEvents, getCalendars, expandRecurrences } = require('../ical');

function startOfDay(d) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function fmtTime(d) {
  const h = d.getHours(); const m = d.getMinutes();
  const ap = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 || 12;
  return h12 + (m ? ':' + String(m).padStart(2, '0') : '') + ap;
}

function demoWeek() {
  const out = [];
  const now = new Date();
  const week = [
    ['Soccer practice 5pm', 'Jude — Piano'],
    ['PTA meeting 7pm', 'Recycling night'],
    ['Avery — Dentist 2pm'],
    ['Today (above)'],
    ['Date night 7pm'],
    ['Niemann Reunion — All day'],
    ['Church 10am', 'Lunch @ grandparents'],
  ];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    out.push({
      day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()],
      date: d.getDate(),
      items: week[i] || [],
      today: i === 0,
    });
  }
  return out;
}

module.exports = {
  meta: {
    name: 'This Week',
    description: 'Next 7 days of calendar events.',
    category: 'Calendar',
    defaultSize: { colspan: 2, rowspan: 3 },
    defaultAccent: 'green',
    settings: [],
  },
  async fetch(config) {
    const c = (config.widgets && config.widgets.calendar) || {};
    const cals = getCalendars(config);
    if (!cals.length) return { configured: false, demo: true, days: demoWeek() };
    try {
      const ttl = c.refreshSec || 900;
      const key = `cal:week:${cals.map(x => x.url).join('|')}`;
      const days = await cache.wrap(key, ttl, async () => {
        const events = await fetchAllEvents(config);
        const now = new Date();
        const result = [];
        for (let i = 0; i < 7; i++) {
          const d = new Date(now); d.setDate(d.getDate() + i);
          const start = startOfDay(d);
          const end = new Date(start); end.setDate(end.getDate() + 1);
          const items = expandRecurrences(events, start, end)
            .map(e => ({ time: fmtTime(e.start), title: (e.summary || 'Event').toString() }));
          result.push({
            day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()],
            date: d.getDate(),
            items: items.map(x => x.title),
            today: i === 0,
          });
        }
        return result;
      });
      return { configured: true, demo: false, days };
    } catch (err) {
      return { configured: true, demo: true, error: err.message, days: demoWeek() };
    }
  },
};
