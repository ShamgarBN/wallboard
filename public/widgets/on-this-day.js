(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['on-this-day'] = {
    meta: { title: 'On This Day' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      if (data.configured && data.url) {
        body.innerHTML = '<div class="on-this-day-tile">' +
          '<div class="img" style="background-image:url(' + JSON.stringify(data.url) + ');"></div>' +
          '<div class="cap"><b>' + data.yearsAgo + ' years ago</b> · ' + esc(data.date) + '</div>' +
        '</div>';
      } else {
        body.innerHTML = '<div class="on-this-day-tile">' +
          '<div class="img" style="background:' + (data.placeholderGradient || 'linear-gradient(135deg,#7e2d3d,#e87a5d)') + ';"></div>' +
          '<div class="cap">' + esc(data.caption || '') + '</div>' +
        '</div>';
      }
    },
  };
})();
