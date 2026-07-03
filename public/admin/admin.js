// Wallboard Admin — main page controller. Loads config + layout + catalog,
// wires up the tabs, renders the editor, and persists changes back to the API.

(function () {
  const api = {
    get:  (p) => fetch(p).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))),
    put:  (p, body) => fetch(p, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))),
    post: (p, body) => fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : null }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))),
  };

  let config, layout, catalog;
  let layoutDirty = false;

  async function boot() {
    [config, layout, catalog] = await Promise.all([
      api.get('/api/admin/config'),
      api.get('/api/admin/layout'),
      api.get('/api/admin/widgets'),
    ]);
    document.getElementById('household-badge').textContent = config.household || '';
    initTabs();
    initEditor();
    initGeneral();
    initSources();
    initWidgetSettings();
    initQuotes();
  }

  // ----- Tabs -----
  function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const panes = document.querySelectorAll('.pane');
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.toggle('active', x === t));
      panes.forEach(p => p.classList.toggle('active', p.dataset.pane === t.dataset.tab));
      // On phones the tab strip scrolls; keep the active tab visible.
      t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }));
  }

  // ----- Editor -----
  function initEditor() {
    window.LayoutEditor.mount({
      layout, catalog, orient: config.orientation || 'portrait',
      onDirty:  () => { layoutDirty = true; document.getElementById('save-hint').textContent = 'Unsaved changes'; document.getElementById('save-hint').style.color = 'var(--warn)'; },
      onChange: (newL) => { layout = newL; },
    });
    document.getElementById('save-layout').addEventListener('click', async () => {
      const btn = document.getElementById('save-layout');
      btn.disabled = true; btn.textContent = 'Saving\u2026';
      try {
        await api.put('/api/admin/layout', layout);
        layoutDirty = false;
        const h = document.getElementById('save-hint');
        h.textContent = 'Saved \u2713'; h.style.color = 'var(--success)';
      } catch (e) {
        const h = document.getElementById('save-hint');
        h.textContent = 'Save failed: ' + e.message; h.style.color = 'var(--danger)';
      }
      btn.disabled = false; btn.textContent = 'Save layout';
    });
    document.getElementById('reset-layout').addEventListener('click', async () => {
      if (!confirm('Reset the layout to defaults? This wipes your custom arrangement for BOTH portrait and landscape.')) return;
      const fresh = await api.post('/api/admin/layout/reset');
      layout = fresh;
      window.LayoutEditor.layout = layout;
      window.LayoutEditor.render();
      layoutDirty = false;
      const h = document.getElementById('save-hint');
      h.textContent = 'Reset to defaults'; h.style.color = 'var(--ink-dim)';
    });
  }

  // ----- General -----
  function initGeneral() {
    document.getElementById('cfg-household').value = config.household || '';
    document.getElementById('cfg-orientation').value = config.orientation || 'portrait';
    document.getElementById('cfg-loc-label').value = (config.location || {}).label || '';
    document.getElementById('cfg-lat').value = (config.location || {}).lat || '';
    document.getElementById('cfg-lon').value = (config.location || {}).lon || '';
    document.getElementById('cfg-admin-pw').value = '';
    document.getElementById('save-general').addEventListener('click', async () => {
      const patch = {
        household: document.getElementById('cfg-household').value.trim() || 'Family',
        orientation: document.getElementById('cfg-orientation').value,
        location: {
          label: document.getElementById('cfg-loc-label').value.trim(),
          lat: parseFloat(document.getElementById('cfg-lat').value),
          lon: parseFloat(document.getElementById('cfg-lon').value),
        },
      };
      const pw = document.getElementById('cfg-admin-pw').value;
      if (pw !== '') patch.admin = Object.assign({}, config.admin || {}, { enabled: true, password: pw });
      await saveAndFlash(patch, 'save-general-msg', () => {
        document.getElementById('household-badge').textContent = patch.household;
      });
    });
  }

  // ----- Sources tab -----
  function initSources() {
    // Calendars: list of {name, url}. Older configs had a single icsUrl —
    // migrate it into the list on first render.
    config.widgets = config.widgets || {};
    config.widgets.calendar = config.widgets.calendar || {};
    if (!Array.isArray(config.widgets.calendar.calendars)) {
      config.widgets.calendar.calendars =
        config.widgets.calendar.icsUrl ? [{ name: 'Family', url: config.widgets.calendar.icsUrl }] : [];
    }
    const calList = document.getElementById('cal-list');
    function renderCals() {
      const cals = config.widgets.calendar.calendars;
      calList.innerHTML = '';
      cals.forEach((c, i) => {
        const row = document.createElement('div');
        row.className = 'feed-row';
        row.innerHTML = '<input value="' + esc(c.name) + '" placeholder="Name (e.g. Avery)" data-i="' + i + '" data-k="name"/>' +
                        '<input value="' + esc(c.url) + '" placeholder="webcal://p01-caldav.icloud.com/published/..." data-i="' + i + '" data-k="url"/>' +
                        '<button class="remove-btn" data-rm="' + i + '">Remove</button>';
        calList.appendChild(row);
      });
      calList.querySelectorAll('input').forEach(inp => inp.addEventListener('change', e => {
        const i = +e.target.dataset.i, k = e.target.dataset.k;
        config.widgets.calendar.calendars[i][k] = e.target.value.trim();
      }));
      calList.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', e => {
        const i = +e.target.dataset.rm;
        config.widgets.calendar.calendars.splice(i, 1);
        renderCals();
      }));
    }
    renderCals();
    document.getElementById('add-cal').addEventListener('click', () => {
      config.widgets.calendar.calendars.push({ name: '', url: '' });
      renderCals();
    });

    const newsList = document.getElementById('news-feeds-list');
    function renderFeeds() {
      const feeds = ((config.widgets || {}).news || {}).feeds || [];
      newsList.innerHTML = '';
      feeds.forEach((f, i) => {
        const row = document.createElement('div');
        row.className = 'feed-row';
        row.innerHTML = '<input value="' + esc(f.name) + '" data-i="' + i + '" data-k="name"/>' +
                        '<input value="' + esc(f.url)  + '" data-i="' + i + '" data-k="url"/>' +
                        '<button class="remove-btn" data-rm="' + i + '">Remove</button>';
        newsList.appendChild(row);
      });
      newsList.querySelectorAll('input').forEach(inp => inp.addEventListener('change', e => {
        const i = +e.target.dataset.i, k = e.target.dataset.k;
        config.widgets.news.feeds[i][k] = e.target.value.trim();
      }));
      newsList.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', e => {
        const i = +e.target.dataset.rm;
        config.widgets.news.feeds.splice(i, 1);
        renderFeeds();
      }));
    }
    renderFeeds();
    document.getElementById('add-feed').addEventListener('click', () => {
      config.widgets.news = config.widgets.news || { feeds: [] };
      config.widgets.news.feeds = config.widgets.news.feeds || [];
      config.widgets.news.feeds.push({ name: 'New', url: '' });
      renderFeeds();
    });

    // Sports teams
    const teamsList = document.getElementById('sports-teams-list');
    const LEAGUES = [
      ['mlb', 'MLB'],
      ['nfl', 'NFL'],
      ['nba', 'NBA'],
      ['nhl', 'NHL'],
      ['college-football', 'College Football'],
      ['college-basketball-mens', 'College Basketball (M)'],
      ['mls', 'MLS'],
      ['wnba', 'WNBA'],
    ];
    function renderTeams() {
      const teams = ((config.widgets || {}).sports || {}).teams || [];
      teamsList.innerHTML = '';
      teams.forEach((t, i) => {
        const row = document.createElement('div');
        row.className = 'team-row';
        row.innerHTML = '<input value="' + esc(t.name) + '" placeholder="Team name" data-i="' + i + '" data-k="name"/>' +
                        '<input value="' + esc(t.abbr) + '" placeholder="Abbr (e.g. ATL)" data-i="' + i + '" data-k="abbr"/>' +
                        '<select data-i="' + i + '" data-k="league">' + LEAGUES.map(([k, l]) => '<option value="' + k + '"' + (k === t.league ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
                        '<button class="remove-btn" data-rm="' + i + '">Remove</button>';
        teamsList.appendChild(row);
      });
      teamsList.querySelectorAll('input,select').forEach(inp => inp.addEventListener('change', e => {
        const i = +e.target.dataset.i, k = e.target.dataset.k;
        config.widgets.sports.teams[i][k] = e.target.value;
      }));
      teamsList.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', e => {
        const i = +e.target.dataset.rm;
        config.widgets.sports.teams.splice(i, 1);
        renderTeams();
      }));
    }
    renderTeams();
    document.getElementById('add-team').addEventListener('click', () => {
      config.widgets.sports = config.widgets.sports || { teams: [] };
      config.widgets.sports.teams = config.widgets.sports.teams || [];
      config.widgets.sports.teams.push({ league: 'mlb', name: 'New Team', abbr: '' });
      renderTeams();
    });

    // Birthdays
    const bdList = document.getElementById('birthdays-list');
    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    function renderBdays() {
      const bds = (config.widgets || {}).birthdays || [];
      bdList.innerHTML = '';
      bds.forEach((b, i) => {
        const row = document.createElement('div');
        row.className = 'bday-row';
        row.innerHTML = '<input value="' + esc(b.who) + '" placeholder="Name" data-i="' + i + '" data-k="who"/>' +
                        '<select data-i="' + i + '" data-k="month">' + MONTHS.map((m, mi) => '<option value="' + (mi + 1) + '"' + (mi + 1 === b.month ? ' selected' : '') + '>' + m + '</option>').join('') + '</select>' +
                        '<input type="number" min="1" max="31" value="' + b.day + '" data-i="' + i + '" data-k="day"/>' +
                        '<button class="remove-btn" data-rm="' + i + '">Remove</button>';
        bdList.appendChild(row);
      });
      bdList.querySelectorAll('input,select').forEach(inp => inp.addEventListener('change', e => {
        const i = +e.target.dataset.i, k = e.target.dataset.k;
        let v = e.target.value;
        if (k === 'month' || k === 'day') v = parseInt(v, 10);
        config.widgets.birthdays[i][k] = v;
      }));
      bdList.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', e => {
        const i = +e.target.dataset.rm;
        config.widgets.birthdays.splice(i, 1);
        renderBdays();
      }));
    }
    renderBdays();
    document.getElementById('add-birthday').addEventListener('click', () => {
      config.widgets.birthdays = config.widgets.birthdays || [];
      config.widgets.birthdays.push({ who: 'New', month: 1, day: 1 });
      renderBdays();
    });

    // Trash
    const trash = (config.widgets || {}).trash || { type: '', weekday: 5, note: '' };
    document.getElementById('trash-type').value = trash.type;
    document.getElementById('trash-weekday').value = trash.weekday;
    document.getElementById('trash-note').value = trash.note;

    // Dinner questions
    const dq = (config.widgets || {}).dinnerQuestions || [];
    document.getElementById('dinner-questions').value = dq.join('\n');

    document.getElementById('save-sources').addEventListener('click', async () => {
      config.widgets = config.widgets || {};
      const cals = (config.widgets.calendar.calendars || []).filter(c => c.url);
      // Keep the legacy single-URL field mirrored to the first calendar so
      // an older server build still works after a config round-trip.
      config.widgets.calendar = Object.assign({}, config.widgets.calendar, {
        calendars: cals,
        icsUrl: cals.length ? cals[0].url : '',
      });
      config.widgets.trash = {
        type: document.getElementById('trash-type').value.trim(),
        weekday: parseInt(document.getElementById('trash-weekday').value, 10),
        note: document.getElementById('trash-note').value.trim(),
      };
      config.widgets.dinnerQuestions = document.getElementById('dinner-questions').value.split('\n').map(s => s.trim()).filter(Boolean);
      await saveAndFlash({ widgets: config.widgets }, 'save-sources-msg');
    });
  }

  // ----- Widget settings (per-widget options as declared by each widget's meta) -----
  function initWidgetSettings() {
    const host = document.getElementById('widget-settings-list');
    host.innerHTML = '';
    catalog.forEach(w => {
      if (!w.settings || !w.settings.length) return;
      // Skip widgets whose settings UI is on the Sources tab to avoid duplicating.
      if (['news','sports','quotes','agenda-today','agenda-week','dinner-question'].includes(w.id)) return;
      const section = document.createElement('div');
      section.className = 'widget-section';
      section.innerHTML = '<h4>' + esc(w.name) + '</h4><p class="desc">' + esc(w.description || '') + '</p>';
      const wkey = camelKey(w.id);
      const wcfg = (config.widgets || {})[wkey] || {};
      w.settings.forEach(s => {
        const id = 'ws-' + w.id + '-' + s.key;
        const field = document.createElement('label');
        field.className = 'field';
        let input = '';
        const val = wcfg[s.key] != null ? wcfg[s.key] : s.default;
        if (s.type === 'select') {
          input = '<select id="' + id + '">' + s.options.map(o => '<option value="' + o + '"' + (o == val ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>';
        } else if (s.type === 'boolean') {
          input = '<select id="' + id + '"><option value="false"' + (!val ? ' selected' : '') + '>off</option><option value="true"' + (val ? ' selected' : '') + '>on</option></select>';
        } else if (s.type === 'number') {
          input = '<input type="number" id="' + id + '" value="' + (val == null ? '' : val) + '"/>';
        } else {
          input = '<input type="text" id="' + id + '" value="' + esc(val || '') + '" placeholder="' + esc(s.placeholder || '') + '"/>';
        }
        field.innerHTML = '<span>' + esc(s.label) + '</span>' + input;
        section.appendChild(field);
      });
      host.appendChild(section);
    });
    document.getElementById('save-widget-settings').addEventListener('click', async () => {
      catalog.forEach(w => {
        if (!w.settings || !w.settings.length) return;
        if (['news','sports','quotes','agenda-today','agenda-week','dinner-question'].includes(w.id)) return;
        const wkey = camelKey(w.id);
        config.widgets[wkey] = config.widgets[wkey] || {};
        w.settings.forEach(s => {
          const el = document.getElementById('ws-' + w.id + '-' + s.key);
          if (!el) return;
          let v = el.value;
          if (s.type === 'number') v = v === '' ? null : parseFloat(v);
          if (s.type === 'boolean') v = v === 'true';
          config.widgets[wkey][s.key] = v;
        });
      });
      await saveAndFlash({ widgets: config.widgets }, 'save-widgets-msg');
    });
  }

  // ----- Quotes (load+save the CSV file directly) -----
  function initQuotes() {
    fetch('/api/admin/quotes').then(r => r.ok ? r.text() : '').then(t => { document.getElementById('quotes-csv').value = t || ''; });
    document.getElementById('save-quotes').addEventListener('click', async () => {
      const msg = document.getElementById('save-quotes-msg');
      try {
        const r = await fetch('/api/admin/quotes', { method: 'PUT', headers: { 'Content-Type': 'text/csv' }, body: document.getElementById('quotes-csv').value });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        msg.textContent = 'Saved \u2713'; msg.className = 'save-msg ok';
      } catch (e) {
        msg.textContent = 'Save failed: ' + e.message; msg.className = 'save-msg err';
      }
    });
  }

  async function saveAndFlash(patch, msgId, onOk) {
    const msg = document.getElementById(msgId);
    try {
      config = await api.put('/api/admin/config', patch);
      msg.textContent = 'Saved \u2713'; msg.className = 'save-msg ok';
      onOk && onOk();
    } catch (e) {
      msg.textContent = 'Save failed: ' + e.message; msg.className = 'save-msg err';
    }
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function camelKey(id) {
    // The config uses a widget id prefix (e.g. 'weather') not the kebab id.
    // Map widget id -> config key.
    if (id.startsWith('weather')) return 'weather';
    if (id.startsWith('agenda')) return 'calendar';
    if (id === 'on-this-day') return 'photos';
    if (id === 'photo') return 'photos';
    if (id === 'word-of-day') return 'wordOfDay';
    if (id === 'dinner-question') return 'dinnerQuestions';
    if (id === 'air-quality') return 'weather';
    return id;
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
