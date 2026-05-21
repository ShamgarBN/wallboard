(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.verse = {
    meta: { title: 'Weekly Verse' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      body.innerHTML =
        '<div class="verse">' +
          '<div class="text">\u201C' + esc(data.text || '') + '\u201D</div>' +
          '<div class="ref">' + esc(data.reference || '') + ' \u00B7 ' + esc(data.translation || '') + '</div>' +
        '</div>';
    },
  };
})();
