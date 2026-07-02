// Shared iCal helpers for the agenda widgets: fetch + parse a feed, and expand
// recurring events into concrete occurrences within a window.
const ical = require('node-ical');
const { fetchWithTimeout } = require('./http');

function isHttpUrl(s) { return typeof s === 'string' && /^(https?|webcal):\/\//i.test(s); }

async function fetchEvents(icsUrl) {
  if (!isHttpUrl(icsUrl)) return [];
  const url = icsUrl.replace(/^webcal:/i, 'https:');
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error('calendar fetch failed: ' + res.status);
  const parsed = ical.sync.parseICS(await res.text());
  return Object.values(parsed).filter(e => e.type === 'VEVENT');
}

// node-ical keys exdate/recurrences by the occurrence's YYYY-MM-DD.
function dateKey(d) { return d.toISOString().slice(0, 10); }

// Expands events into [{start, end, summary, location}] with from <= start < to.
// Honors EXDATE (cancelled occurrences) and RECURRENCE-ID overrides (occurrences
// that were moved or edited individually) — without these, a deleted instance of
// a repeating event would still show on the board.
function expandRecurrences(events, from, to) {
  const out = [];
  for (const e of events) {
    if (!(e.start instanceof Date)) continue;
    const dur = e.end instanceof Date ? (e.end - e.start) : 0;
    if (e.rrule) {
      for (const r of Object.values(e.recurrences || {})) {
        if (r.start instanceof Date && r.start >= from && r.start < to) {
          out.push({
            start: r.start,
            end: r.end instanceof Date ? r.end : new Date(r.start.getTime() + dur),
            summary: r.summary || e.summary,
            location: r.location || e.location,
          });
        }
      }
      for (const dt of e.rrule.between(from, to, true)) {
        if (dt < from || dt >= to) continue;
        const key = dateKey(dt);
        if (e.exdate && e.exdate[key]) continue;           // cancelled
        if (e.recurrences && e.recurrences[key]) continue; // replaced above
        out.push({ start: dt, end: new Date(dt.getTime() + dur), summary: e.summary, location: e.location });
      }
    } else if (e.start >= from && e.start < to) {
      out.push({ start: e.start, end: e.end instanceof Date ? e.end : e.start, summary: e.summary, location: e.location });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

module.exports = { fetchEvents, expandRecurrences };
