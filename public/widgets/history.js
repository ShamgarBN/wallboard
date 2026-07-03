(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.history = {
    meta: { title: 'This Day in History' },
    render(body, data) {
      if (!data || !data.events || !data.events.length) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      let html = '<div class="hist">';
      for (const e of data.events) {
        html += '<div class="row"><span class="yr">' + esc(e.year) + '</span><span class="tx">' + esc(e.text) + '</span></div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
