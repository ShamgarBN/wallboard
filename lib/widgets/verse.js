// Weekly Bible verse. Uses bible-api.com (free, no key) with a small curated
// rotation seeded from common reading plans. Stable per ISO week.
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');

const VERSES = [
  'John 3:16', 'Psalm 23:1-4', 'Romans 8:28', 'Philippians 4:13', 'Proverbs 3:5-6',
  'Isaiah 40:31', 'Jeremiah 29:11', 'Joshua 1:9', 'Matthew 6:33', 'Psalm 46:10',
  '1 Corinthians 13:4-7', 'Galatians 5:22-23', 'Ephesians 2:8-9', '2 Timothy 1:7',
  'Hebrews 11:1', 'James 1:5', '1 Peter 5:7', 'Revelation 21:4', 'Genesis 1:1',
  'Exodus 14:14', 'Deuteronomy 31:6', 'Psalm 119:105', 'Matthew 11:28-30',
  'Mark 12:30-31', 'Luke 6:31', 'John 14:6', 'Acts 1:8', 'Romans 12:2',
  'Romans 5:8', '1 Corinthians 10:13', '2 Corinthians 5:17', 'Hebrews 12:1-2',
];

function isoWeek(d) {
  const date = new Date(d);
  date.setHours(0,0,0,0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
}

module.exports = {
  meta: {
    name: 'Weekly Verse',
    description: 'A rotating Bible verse, one per week.',
    category: 'Faith',
    defaultSize: { colspan: 4, rowspan: 1 },
    defaultAccent: 'green',
    settings: [
      { key: 'translation', type: 'select', label: 'Translation', options: ['WEB','KJV','ASV','BBE'], default: 'WEB' },
    ],
  },
  async fetch(config) {
    const week = isoWeek(new Date());
    const ref = VERSES[week % VERSES.length];
    const translation = (((config.widgets || {}).verse) || {}).translation || 'WEB';
    const key = `verse:${ref}:${translation}`;
    return cache.wrap(key, 7 * 24 * 3600, async () => {
      try {
        const r = await fetchWithTimeout('https://bible-api.com/' + encodeURIComponent(ref) + '?translation=' + translation.toLowerCase());
        if (!r.ok) throw new Error('verse fetch failed');
        const d = await r.json();
        return { reference: d.reference, text: d.text.trim(), translation: d.translation_name || translation };
      } catch (_) {
        return { reference: ref, text: '(Verse unavailable. Check internet connection.)', translation };
      }
    });
  },
};
