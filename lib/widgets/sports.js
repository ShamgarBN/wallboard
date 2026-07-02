// Sports widget. Uses ESPN's public scoreboard JSON, which is undocumented but
// widely used. We pull the last 1 day and the next 7 days for each configured team.
const cache = require('../cache');
const { fetchWithTimeout } = require('../http');

// Maps our short league key -> ESPN URL segment.
const LEAGUE_URL = {
  mlb:               'baseball/mlb',
  nfl:               'football/nfl',
  nba:               'basketball/nba',
  nhl:               'hockey/nhl',
  'college-football':'football/college-football',
  'college-basketball-mens':'basketball/mens-college-basketball',
  mls:               'soccer/usa.1',
  wnba:              'basketball/wnba',
};

function endpoint(league, date) {
  const seg = LEAGUE_URL[league];
  if (!seg) return null;
  return `https://site.api.espn.com/apis/site/v2/sports/${seg}/scoreboard${date ? '?dates=' + date : ''}`;
}

function ymd(d) {
  return d.getFullYear().toString() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
}

async function fetchTeam(team) {
  const today = new Date();
  const lookbackDays = 3;   // recent results
  const lookaheadDays = 8;  // next game
  const datesToCheck = [];
  for (let i = -lookbackDays; i <= lookaheadDays; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i);
    datesToCheck.push(ymd(d));
  }
  const results = [];
  const next = [];
  for (const date of datesToCheck) {
    const url = endpoint(team.league, date);
    if (!url) continue;
    try {
      const r = await fetchWithTimeout(url);
      if (!r.ok) continue;
      const data = await r.json();
      for (const game of (data.events || [])) {
        const c = game.competitions && game.competitions[0];
        if (!c) continue;
        const competitors = c.competitors || [];
        const isMine = competitors.some(x => (x.team && (x.team.abbreviation === team.abbr || (x.team.displayName||'').toLowerCase().includes(team.name.toLowerCase()))));
        if (!isMine) continue;
        const us = competitors.find(x => x.team && (x.team.abbreviation === team.abbr || (x.team.displayName||'').toLowerCase().includes(team.name.toLowerCase())));
        const them = competitors.find(x => x !== us);
        const status = c.status && c.status.type ? c.status.type.state : 'pre';
        const summary = {
          start: new Date(game.date),
          status,
          completed: c.status && c.status.type && c.status.type.completed,
          live: status === 'in',
          us: { abbr: us && us.team && us.team.abbreviation, name: us && us.team && us.team.shortDisplayName, score: us ? us.score : null, home: us && us.homeAway === 'home' },
          them: { abbr: them && them.team && them.team.abbreviation, name: them && them.team && them.team.shortDisplayName, score: them ? them.score : null, home: them && them.homeAway === 'home' },
          summary: c.status && c.status.type && (c.status.type.shortDetail || c.status.type.description),
          venue: c.venue && c.venue.fullName,
        };
        if (summary.completed) results.push(summary);
        else next.push(summary);
      }
    } catch (_) { /* swallow per-day errors */ }
  }
  results.sort((a,b) => b.start - a.start);
  next.sort((a,b) => a.start - b.start);
  return { team, last: results[0] || null, next: next[0] || null, live: next.find(g => g.live) || null };
}

module.exports = {
  meta: {
    name: 'Sports',
    description: 'Last and next game for your favorite teams.',
    category: 'Hobbies',
    defaultSize: { colspan: 2, rowspan: 2 },
    defaultAccent: 'pink',
    settings: [
      { key: 'teams', type: 'teams', label: 'Teams' },
    ],
  },
  async fetch(config) {
    const s = (config.widgets && config.widgets.sports) || {};
    const teams = s.teams || [];
    const ttl = s.refreshSec || 600;
    const all = await cache.wrap(`sports:${JSON.stringify(teams)}`, ttl, async () => {
      const results = await Promise.allSettled(teams.map(fetchTeam));
      return results.map(r => r.status === 'fulfilled' ? r.value : null).filter(Boolean);
    });
    return { teams: all };
  },
};
