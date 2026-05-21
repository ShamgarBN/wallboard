// News widget — aggregates configured RSS feeds.
const Parser = require('rss-parser');
const cache = require('../cache');
// Most RSS endpoints accept Mozilla-style UAs and reject minimal/identifying ones.
const parser = new Parser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Wallboard/0.2; +https://github.com/ShamgarBN/wallboard)' },
});

function timeAgo(date) {
  if (!date) return '';
  const sec = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (sec < 60) return sec + 's';
  if (sec < 3600) return Math.floor(sec / 60) + 'm';
  if (sec < 86400) return Math.floor(sec / 3600) + 'h';
  return Math.floor(sec / 86400) + 'd';
}

module.exports = {
  meta: {
    name: 'News Headlines',
    description: 'Top headlines from your chosen RSS feeds.',
    category: 'News & Info',
    defaultSize: { colspan: 6, rowspan: 1 },
    defaultAccent: 'pink',
    settings: [
      { key: 'feeds', type: 'feeds', label: 'RSS feeds' },
      { key: 'maxItems', type: 'number', label: 'Max headlines', default: 6 },
    ],
  },
  async fetch(config) {
    const n = (config.widgets && config.widgets.news) || {};
    const feeds = n.feeds || [];
    const max = n.maxItems || 6;
    const ttl = n.refreshSec || 1800;
    const items = await cache.wrap(`news:${feeds.map(f=>f.url).join('|')}`, ttl, async () => {
      const results = await Promise.allSettled(feeds.map(async f => {
        const r = await parser.parseURL(f.url);
        return (r.items || []).map(it => ({
          source: f.name,
          title: (it.title || '').toString().slice(0, 200),
          age: timeAgo(it.isoDate || it.pubDate),
          ts: new Date(it.isoDate || it.pubDate || Date.now()).getTime(),
        }));
      }));
      // Surface fetch failures in logs so missing sources are diagnosable.
      results.forEach((r, i) => {
        if (r.status === 'rejected') console.warn('[news] ' + feeds[i].name + ' failed: ' + (r.reason && r.reason.message || r.reason));
      });
      // Group items by source, then round-robin across sources so a single
      // high-volume feed (e.g. ESPN, HN) doesn\u2019t crowd everyone else out.
      const bySource = results.map(r => r.status === 'fulfilled' ? r.value : []);
      for (const arr of bySource) arr.sort((a, b) => b.ts - a.ts);
      const seen = new Set();
      const out = [];
      const target = Math.max(max, 12);
      let cursor = 0;
      let added = 1;
      while (added > 0 && out.length < target) {
        added = 0;
        for (const arr of bySource) {
          if (cursor < arr.length) {
            const it = arr[cursor];
            if (!seen.has(it.title)) { seen.add(it.title); out.push(it); added++; }
            if (out.length >= target) break;
          }
        }
        cursor++;
      }
      return out;
    });
    return { items: items.slice(0, max) };
  },
};
