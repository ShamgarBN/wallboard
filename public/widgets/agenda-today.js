(function () {
  window.WIDGETS = window.WIDGETS || {};

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  function nowHourFloat() {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  }

  window.WIDGETS['agenda-today'] = {
    meta: { title: 'Today' },
    render(body, data) {
      if (!data || !data.events) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      if (!data.events.length) { body.innerHTML = '<div class="empty">No events today \u2014 enjoy the calm.</div>'; return; }
      const nowH = nowHourFloat();
      let nextIdx = data.events.findIndex(e => (e.startHour ? e.startHour : 99) >= nowH);
      if (nextIdx === -1) nextIdx = data.events.length - 1;
      let html = '<div class="agenda">';
      data.events.forEach((e, i) => {
        const cls = (i === nextIdx) ? 'item now' : 'item';
        html += '<div class="' + cls + '"><div class="t">' + esc(e.time) + '</div><div class="bar"></div>' +
                '<div><div class="title">' + esc(e.title) + '</div>' +
                (e.who ? '<div class="who">' + esc(e.who) + '</div>' : '') +
                '</div></div>';
      });
      html += '</div>';
      if (data.demo) html += '<div style="position:absolute;bottom:6px;right:10px;font-size:10px;color:#6a7185;opacity:0.6;">demo data</div>';
      body.innerHTML = html;
    },
  };
})();
