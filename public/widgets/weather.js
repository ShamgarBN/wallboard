(function () {
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['weather'] = {
    meta: { title: 'Weather' },
    render(body, data, state) {
      if (!data) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      const loc = data.location || (state && state.config.location && state.config.location.label) || '';
      let html = '<div class="wx-combo">';
      html +=   '<div class="wx-now">' +
                  '<div class="wxicon">' + window.icon(data.icon || 'sun') + '</div>' +
                  '<div class="meta">' +
                    '<div class="t">' + data.tempF + '\u00B0</div>' +
                    '<div class="c">' + (data.condition || '') + (loc ? ' \u00B7 ' + loc : '') + '</div>' +
                    '<div class="hl">H ' + data.high + '\u00B0 \u00B7 L ' + data.low + '\u00B0 \u00B7 feels ' + data.feelsLikeF + '\u00B0</div>' +
                    (data.sunrise && data.sunset
                      ? '<div class="sun">\u2191 ' + data.sunrise + ' \u00B7 \u2193 ' + data.sunset + '</div>'
                      : '') +
                  '</div>' +
                '</div>';
      if (data.days && data.days.length) {
        const cols = data.days.length;
        html += '<div class="fc" style="grid-template-columns: repeat(' + cols + ', 1fr);">';
        for (const d of data.days) {
          html += '<div class="d">' +
                    '<div class="dn">' + d.day + '</div>' +
                    window.icon(d.icon || 'sun') +
                    '<div class="hi">' + d.hi + '\u00B0</div>' +
                    '<div class="lo">' + d.lo + '\u00B0</div>' +
                  '</div>';
        }
        html += '</div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
