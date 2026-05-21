// Quote of the day. Loads from data/quotes.csv; rotates per request (server side
// is stable per day; the client carousel handles the rotation visually).
const fs = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, '..', '..', 'data', 'quotes.csv');

// Minimal CSV parser that handles quoted fields with commas. No external dep.
function parseCsv(text) {
  const rows = [];
  let row = []; let cur = ''; let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i+1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c === '\r') { /* skip */ }
      else cur += c;
    }
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.length && r.some(x => x.length));
}

function loadQuotes() {
  if (!fs.existsSync(CSV_PATH)) return [];
  const rows = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
  if (!rows.length) return [];
  const header = rows[0].map(h => h.trim().toLowerCase());
  const ti = header.indexOf('text');
  const ai = header.indexOf('author');
  const tagi = header.indexOf('tags');
  return rows.slice(1).map(r => ({
    text: (r[ti] || '').trim(),
    author: (r[ai] || '').trim(),
    tags: (r[tagi] || '').trim(),
  })).filter(q => q.text);
}

module.exports = {
  meta: {
    name: 'Quote',
    description: 'Rotating quote carousel from your CSV.',
    category: 'Inspiration',
    defaultSize: { colspan: 4, rowspan: 1 },
    defaultAccent: 'yellow',
    settings: [
      { key: 'rotateSec', type: 'number', label: 'Rotate every (seconds)', default: 60 },
    ],
  },
  async fetch(config) {
    const quotes = loadQuotes();
    if (!quotes.length) return { quotes: [{ text: 'Add quotes by editing data/quotes.csv.', author: 'Wallboard' }] };
    return { quotes, rotateSec: ((config.widgets || {}).quotes || {}).rotateSec || 60 };
  },
};
