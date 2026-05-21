(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['agenda-week'] = {
    meta: { title: 'This Week' },
    render(body, data) {
      if (!data || !data.days) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      let html = '<div class="week">';
      for (const d of data.days) {
        const items = d.items && d.items.length ? d.items.join(' \u00B7 ') : '—';
        html += '<div class="row' + (d.today ? ' today' : '') + '">' +
                  '<div class="day">' + esc(d.day) + '</div>' +
                  '<div class="it">' + esc(items) + '</div>' +
                '</div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
