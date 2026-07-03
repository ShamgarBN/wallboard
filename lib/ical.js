// Shared iCal helpers for the calendar widgets: fetch + parse feeds, and
// expand recurring events into concrete occurrences within a window.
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

// Normalize config into [{name, url}]. Newer configs carry a list under
// widgets.calendar.calendars (one per family member); older ones a single
// widgets.calendar.icsUrl.
function getCalendars(config) {
  const c = (config.widgets && config.widgets.calendar) || {};
  if (Array.isArray(c.calendars) && c.calendars.length) {
    return c.calendars.filter(x => x && isHttpUrl(x.url));
  }
  return isHttpUrl(c.icsUrl) ? [{ name: '', url: c.icsUrl }] : [];
}

// Fetch every configured calendar, tagging events with their calendar index
// so renderers can color-code. One broken calendar doesn't take out the rest;
// only if ALL of them fail do we throw (letting cache.wrap serve stale data).
async function fetchAllEvents(config) {
  const cals = getCalendars(config);
  if (!cals.length) return [];
  const results = await Promise.allSettled(cals.map(c => fetchEvents(c.url)));
  const out = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      for (const e of r.value) { e._cal = i; e._calName = cals[i].name || ''; }
      out.push(...r.value);
    } else {
      console.warn('[ical] ' + (cals[i].name || cals[i].url) + ' failed: ' + (r.reason && r.reason.message || r.reason));
    }
  });
  if (!out.length && results.every(r => r.status === 'rejected')) {
    throw results[0].reason;
  }
  return out;
}

// node-ical keys exdate/recurrences by the occurrence's YYYY-MM-DD.
function dateKey(d) { return d.toISOString().slice(0, 10); }

// Expands events into [{start, end, summary, location, allDay, cal, calName}]
// with from <= start < to. Honors EXDATE (cancelled occurrences) and
// RECURRENCE-ID overrides (occurrences that were moved or edited individually)
// — without these, a deleted instance of a repeating event would still show
// on the board.
function expandRecurrences(events, from, to) {
  const out = [];
  const push = (e, start, end, src) => out.push({
    start,
    end,
    summary: (src && src.summary) || e.summary,
    location: (src && src.location) || e.location,
    allDay: e.datetype === 'date',
    cal: e._cal || 0,
    calName: e._calName || '',
  });
  for (const e of events) {
    if (!(e.start instanceof Date)) continue;
    const dur = e.end instanceof Date ? (e.end - e.start) : 0;
    if (e.rrule) {
      for (const r of Object.values(e.recurrences || {})) {
        if (r.start instanceof Date && r.start >= from && r.start < to) {
          push(e, r.start, r.end instanceof Date ? r.end : new Date(r.start.getTime() + dur), r);
        }
      }
      for (const dt of e.rrule.between(from, to, true)) {
        if (dt < from || dt >= to) continue;
        const key = dateKey(dt);
        if (e.exdate && e.exdate[key]) continue;           // cancelled
        if (e.recurrences && e.recurrences[key]) continue; // replaced above
        push(e, dt, new Date(dt.getTime() + dur));
      }
    } else if (e.start >= from && e.start < to) {
      push(e, e.start, e.end instanceof Date ? e.end : e.start);
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

module.exports = { fetchEvents, fetchAllEvents, getCalendars, expandRecurrences };
