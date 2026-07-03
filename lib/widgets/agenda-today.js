// Today's calendar events, fetched from an iCloud (or any) public iCal URL.
const cache = require('../cache');
const { fetchAllEvents, getCalendars, expandRecurrences } = require('../ical');

function startOfDay(d) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function startOfNextDay(d) { const x = startOfDay(d); x.setDate(x.getDate() + 1); return x; }

function fmtTime(d) {
  const h = d.getHours(); const m = d.getMinutes();
  const ap = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 || 12;
  return h12 + (m ? ':' + String(m).padStart(2, '0') : '') + ap;
}

// Demo events used when no calendar is configured, so the wallboard isn't empty
// on first boot.
function demoEvents() {
  const now = new Date();
  function at(h, m=0) { const d = new Date(now); d.setHours(h, m, 0, 0); return d; }
  return [
    { time: '7:30am',  title: 'School drop-off',  who: 'Avery & Jude' },
    { time: '9:30am',  title: 'Engineering standup', who: 'Work' },
    { time: '12:00pm', title: 'Lunch w/ David', who: 'Henrietta’s' },
    { time: '3:45pm',  title: 'Soccer pickup', who: 'Avery — Field 3' },
    { time: '6:30pm',  title: 'Family dinner', who: 'Tacos!' },
    { time: '8:00pm',  title: 'Bible study', who: 'Zoom' },
  ];
}

module.exports = {
  meta: {
    name: 'Today’s Agenda',
    description: 'Today’s events from your iCloud (or any iCal) calendar.',
    category: 'Calendar',
    defaultSize: { colspan: 4, rowspan: 3 },
    defaultAccent: 'blue',
    settings: [
      { key: 'icsUrl', type: 'text', label: 'iCal/Webcal URL (from iCloud public share)', placeholder: 'webcal://p01-caldav.icloud.com/published/...' },
    ],
  },
  async fetch(config) {
    const c = (config.widgets && config.widgets.calendar) || {};
    const cals = getCalendars(config);
    if (!cals.length) return { configured: false, demo: true, events: demoEvents() };
    try {
      const ttl = c.refreshSec || 900;
      const key = `cal:today:${cals.map(x => x.url).join('|')}`;
      const events = await cache.wrap(key, ttl, async () => {
        const all = await fetchAllEvents(config);
        const today = new Date();
        const expanded = expandRecurrences(all, startOfDay(today), startOfNextDay(today));
        return expanded.map(e => ({
          time: fmtTime(e.start),
          title: (e.summary || 'Event').toString(),
          who: (e.location || '').toString(),
          startHour: e.start.getHours() + e.start.getMinutes() / 60,
        }));
      });
      return { configured: true, demo: false, events };
    } catch (err) {
      return { configured: true, demo: true, error: err.message, events: demoEvents() };
    }
  },
};
