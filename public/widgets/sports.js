(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function fmtDate(d) { try { return new Date(d).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }); } catch (_) { return ''; } }
  function gameLine(g, teamName) {
    if (!g) return '';
    const usWon = g.us && g.them && g.us.score != null && g.them.score != null && Number(g.us.score) > Number(g.them.score);
    const tie   = g.us && g.them && Number(g.us.score) === Number(g.them.score);
    return '<div class="row"><div class="team-block"><div class="team-name us">' + esc(teamName) + '</div>' +
           '<div class="result">' + (g.live ? '<span class="live">LIVE</span> ' : '') +
              (g.us && g.us.score != null ? (usWon ? 'W ' : (tie ? 'T ' : 'L ')) + esc(g.us.score) + '–' + esc(g.them.score) + ' vs ' + esc(g.them.name || '') :
               'vs ' + esc(g.them && g.them.name || '') + ' \u00B7 ' + esc(fmtDate(g.start))) +
           '</div></div></div>';
  }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.sports = {
    meta: { title: 'Sports' },
    render(body, data) {
      if (!data || !data.teams || !data.teams.length) { body.innerHTML = '<div class="empty">Add teams in admin</div>'; return; }
      let html = '<div class="sports">';
      for (const t of data.teams) {
        const game = t.live || t.next || t.last;
        html += gameLine(game, t.team.name);
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
