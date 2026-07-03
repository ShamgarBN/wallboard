(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.message = {
    meta: { title: 'Message' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      body.innerHTML =
        '<div class="msgboard' + (data.configured ? '' : ' placeholder') + '">' +
          '<div class="mb-text">' + esc(data.text) + '</div>' +
          (data.from ? '<div class="mb-from">— ' + esc(data.from) + '</div>' : '') +
        '</div>';
    },
  };
})();
