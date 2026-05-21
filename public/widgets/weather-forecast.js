(function () {
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['weather-forecast'] = {
    meta: { title: 'Forecast' },
    render(body, data) {
      if (!data || !data.days) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      let html = '<div class="fc">';
      for (const d of data.days) {
        html += '<div class="d">' +
                  '<div class="dn">' + d.day + '</div>' +
                  window.icon(d.icon || 'sun') +
                  '<div class="hi">' + d.hi + '\u00B0</div>' +
                  '<div class="lo">' + d.lo + '\u00B0</div>' +
                '</div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
