(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.apod = {
    meta: { title: 'NASA Picture of the Day' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">Loading\u2026</div>'; return; }
      body.innerHTML =
        '<div class="apod">' +
          '<div class="img" style="background-image:url(' + JSON.stringify(data.url || '') + ');"></div>' +
          '<div class="meta">' +
            '<div class="t">' + esc(data.title || '') + '</div>' +
            '<div class="c">' + esc((data.explanation || '').slice(0, 240)) + '\u2026</div>' +
          '</div>' +
        '</div>';
    },
  };
})();
