(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['word-of-day'] = {
    meta: { title: 'Word of the Day' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      body.innerHTML =
        '<div class="wod">' +
          '<div class="w">' + esc(data.word) + ' <span class="p">' + esc(data.pos) + '</span></div>' +
          '<div class="d">' + esc(data.def) + '</div>' +
        '</div>';
    },
  };
})();
