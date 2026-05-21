(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['air-quality'] = {
    meta: { title: 'Air' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      body.innerHTML =
        '<div class="aqi">' +
          '<div class="box"><div class="v">' + (data.aqi || 0) + '</div><div class="l">AQI \u00B7 ' + esc(data.label) + '</div></div>' +
          '<div class="box"><div class="v">' + (data.uv || 0) + '</div><div class="l">UV</div></div>' +
        '</div>';
    },
  };
})();
