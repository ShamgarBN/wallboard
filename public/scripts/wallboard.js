// Wallboard frontend — loads layout + state, then for each tile fetches data
// from /api/widget/<id> and asks the matching renderer to paint it.
// Re-renders the layout every minute (for time updates) and re-fetches data on
// each widget's own interval.

(function () {
  const REFRESH_LAYOUT_MS = 60_000;        // re-pull state every 60s
  const DEFAULT_DATA_REFRESH_MS = 300_000; // 5 min if widget doesn't say

  // Per-widget refresh hints (seconds). Overridable via config; this is the floor.
  const WIDGET_INTERVAL = {
    datetime: 1,            // animated locally, no fetch needed
    weather: 600,
    'agenda-today': 600,
    'agenda-week': 900,
    news: 1800,
    quote: 3600,
    sports: 600,
    photo: 60,
    reminders: 3600,
    moon: 3600,
    apod: 6 * 3600,
    'on-this-day': 3600,
    'word-of-day': 3600,
    'dinner-question': 3600,
    verse: 6 * 3600,
    'air-quality': 3600,
    countdown: 3600,
    message: 60,          // notes should show up fast after being set
    'calendar-month': 900,
    history: 6 * 3600,
  };

  let state = null;
  const renderers = window.WIDGETS = window.WIDGETS || {};

  async function pullState() {
    const r = await fetch('/api/state');
    if (!r.ok) throw new Error('state fetch failed: ' + r.status);
    return r.json();
  }

  function whichLayout(layout) {
    const w = window.innerWidth, h = window.innerHeight;
    const isLandscape = w >= h;
    return isLandscape ? layout.landscape : layout.portrait;
  }

  function buildGrid(layout) {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = 'repeat(' + layout.cols + ', 1fr)';
    grid.style.gridTemplateRows    = 'repeat(' + layout.rows + ', 1fr)';
    const tiles = {};
    for (const t of layout.tiles) {
      const el = document.createElement('div');
      el.className = 'tile accent-' + (t.accent || 'blue');
      el.dataset.tileId = t.id;
      el.dataset.widget = t.widget;
      el.style.gridColumn = t.col + ' / span ' + t.colspan;
      el.style.gridRow    = t.row + ' / span ' + t.rowspan;
      const meta = (window.WIDGETS[t.widget] && window.WIDGETS[t.widget].meta) || { title: t.widget };
      el.innerHTML = '<div class="tile-header"><span class="badge"></span><span class="title">' + (meta.title || t.widget) + '</span></div>' +
                     '<div class="tile-body"><div class="loading">Loading\u2026</div></div>';
      grid.appendChild(el);
      tiles[t.id] = el;
    }
    return tiles;
  }

  async function fetchAndRender(tile) {
    const widgetId = tile.dataset.widget;
    const body = tile.querySelector('.tile-body');
    try {
      const r = await fetch('/api/widget/' + widgetId, { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const env = await r.json();
      const renderer = renderers[widgetId];
      if (!renderer) { body.innerHTML = '<div class="error">No renderer for ' + widgetId + '</div>'; return; }
      renderer.render(body, env.data, state);
    } catch (err) {
      body.innerHTML = '<div class="error">' + (err.message || 'Error') + '</div>';
    }
  }

  function scheduleRefreshes(tileMap) {
    Object.values(tileMap).forEach(tile => {
      const w = tile.dataset.widget;
      const interval = (WIDGET_INTERVAL[w] || DEFAULT_DATA_REFRESH_MS / 1000) * 1000;
      fetchAndRender(tile);
      // re-fetch on an offset jitter so all widgets don't pile up at the same instant
      const jitter = Math.random() * 5000;
      setInterval(() => fetchAndRender(tile), Math.max(interval, 30_000) + jitter);
    });
  }

  // Local tick for the datetime widget (so it ticks every second without polling)
  function tickLocal() {
    const dtTiles = document.querySelectorAll('.tile[data-widget="datetime"] .tile-body');
    dtTiles.forEach(b => {
      const r = renderers.datetime;
      if (r) r.tick(b, state);
    });
  }

  async function boot() {
    try {
      state = await pullState();
    } catch (err) {
      showStatus('Cannot reach server: ' + err.message);
      setTimeout(boot, 5000);
      return;
    }
    hideStatus();
    const orient = whichLayout(state.layout);
    const tileMap = buildGrid(orient);
    scheduleRefreshes(tileMap);

    setInterval(tickLocal, 1000);
    // re-pull state periodically in case admin made changes
    setInterval(async () => {
      try {
        const fresh = await pullState();
        if (JSON.stringify(fresh.layout) !== JSON.stringify(state.layout) ||
            fresh.config.orientation !== state.config.orientation) {
          state = fresh;
          const o = whichLayout(state.layout);
          const tiles = buildGrid(o);
          scheduleRefreshes(tiles);
        } else {
          state = fresh;
        }
      } catch (_) { /* ignore */ }
    }, REFRESH_LAYOUT_MS);

    // Adapt layout on actual screen rotation
    window.addEventListener('resize', () => {
      const o = whichLayout(state.layout);
      const tiles = buildGrid(o);
      scheduleRefreshes(tiles);
    }, { passive: true });
  }

  function showStatus(msg) { const s = document.getElementById('status'); s.textContent = msg; s.hidden = false; }
  function hideStatus() { document.getElementById('status').hidden = true; }

  document.addEventListener('DOMContentLoaded', boot);
})();
