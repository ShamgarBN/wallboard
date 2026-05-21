(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['dinner-question'] = {
    meta: { title: 'Dinner Question' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      body.innerHTML =
        '<div class="dinner-q">' +
          '<div class="lab">Q.</div>' +
          '<div class="q">' + esc(data.question || '') + '</div>' +
        '</div>';
    },
  };
})();
