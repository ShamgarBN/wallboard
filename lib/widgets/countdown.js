// Countdown widget — days until the family's next big things (vacation, last
// day of school, birthdays worth a marquee). Configure up to three events as
// "YYYY-MM-DD Label"; past events drop off automatically.

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

// "2026-12-25 Christmas" -> { date, label } (null if the slot doesn't parse)
function parseEvent(slot) {
  const m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s+(.+?)\s*$/.exec(slot || '');
  if (!m) return null;
  const date = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
  if (isNaN(date)) return null;
  return { date, label: m[4] };
}

function daysUntil(date, now) {
  return Math.round((startOfDay(date) - startOfDay(now)) / 86400000);
}

function nextChristmas(now) {
  let d = new Date(now.getFullYear(), 11, 25);
  if (daysUntil(d, now) < 0) d = new Date(now.getFullYear() + 1, 11, 25);
  return d;
}

module.exports = {
  meta: {
    name: 'Countdown',
    description: 'Days until the next big family event.',
    category: 'Family',
    defaultSize: { colspan: 2, rowspan: 1 },
    defaultAccent: 'orange',
    settings: [
      { key: 'event1', type: 'text', label: 'Event 1 (YYYY-MM-DD Label)', placeholder: '2026-12-25 Christmas' },
      { key: 'event2', type: 'text', label: 'Event 2 (YYYY-MM-DD Label)', placeholder: '2027-05-26 Last day of school' },
      { key: 'event3', type: 'text', label: 'Event 3 (YYYY-MM-DD Label)', placeholder: '' },
    ],
  },
  async fetch(config) {
    const c = (config.widgets && config.widgets.countdown) || {};
    const now = new Date();
    const events = [c.event1, c.event2, c.event3]
      .map(parseEvent)
      .filter(Boolean)
      .map(e => ({ label: e.label, days: daysUntil(e.date, now) }))
      .filter(e => e.days >= 0)
      .sort((a, b) => a.days - b.days);
    if (!events.length) {
      return { configured: false, events: [{ label: 'Christmas', days: daysUntil(nextChristmas(now), now) }] };
    }
    return { configured: true, events };
  },
  parseEvent,
  daysUntil,
};
