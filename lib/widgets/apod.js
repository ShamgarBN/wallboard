// NASA Astronomy Picture of the Day.
// Uses the DEMO_KEY which is rate-limited but works for low-traffic personal use.
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');
const API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';

module.exports = {
  meta: {
    name: 'NASA Picture of the Day',
    description: 'Today\u2019s APOD image with title and caption.',
    category: 'Ambient',
    defaultSize: { colspan: 3, rowspan: 2 },
    defaultAccent: 'blue',
    settings: [],
  },
  async fetch() {
    return cache.wrap('apod:' + new Date().toISOString().slice(0,10), 6 * 3600, async () => {
      const r = await fetchWithTimeout('https://api.nasa.gov/planetary/apod?api_key=' + API_KEY);
      if (!r.ok) throw new Error('APOD fetch failed');
      const d = await r.json();
      return {
        title: d.title, date: d.date, explanation: d.explanation,
        url: d.media_type === 'image' ? (d.hdurl || d.url) : null,
        copyright: d.copyright || 'NASA / ESA / STScI',
      };
    });
  },
};
