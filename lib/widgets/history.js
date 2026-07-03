// This day in history — curated notable events from Wikipedia's free
// "On this day" feed (no API key; they ask for a descriptive User-Agent).
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');

const UA = 'Wallboard/0.2 (https://github.com/ShamgarBN/wallboard)';

module.exports = {
  meta: {
    name: 'This Day in History',
    description: 'Notable events that happened on today’s date.',
    category: 'News & Info',
    defaultSize: { colspan: 3, rowspan: 1 },
    defaultAccent: 'blue',
    settings: [],
  },
  async fetch() {
    const now = new Date();
    const mm = now.getMonth() + 1, dd = now.getDate();
    return cache.wrap(`history:${mm}-${dd}`, 24 * 3600, async () => {
      const url = `https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${dd}`;
      const r = await fetchWithTimeout(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) throw new Error('history fetch failed: ' + r.status);
      const d = await r.json();
      const events = (d.selected || [])
        .filter(e => e.year && e.text)
        .slice(0, 8)
        .map(e => ({ year: e.year, text: String(e.text) }));
      if (!events.length) throw new Error('history feed returned no events');
      return { events };
    });
  },
};
