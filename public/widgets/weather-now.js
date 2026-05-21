(function () {
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['weather-now'] = {
    meta: { title: 'Weather' },
    render(body, data, state) {
      if (!data) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      const loc = data.location || (state && state.config.location && state.config.location.label) || '';
      body.innerHTML =
        '<div class="wx-now">' +
          '<div class="wxicon">' + window.icon(data.icon || 'sun') + '</div>' +
          '<div class="meta">' +
            '<div class="t">' + data.tempF + '\u00B0</div>' +
            '<div class="c">' + (data.condition || '') + (loc ? ' \u00B7 ' + loc : '') + '</div>' +
            '<div class="hl">H ' + data.high + '\u00B0 \u00B7 L ' + data.low + '\u00B0 \u00B7 feels ' + data.feelsLikeF + '\u00B0</div>' +
          '</div>' +
        '</div>';
    },
  };
})();
