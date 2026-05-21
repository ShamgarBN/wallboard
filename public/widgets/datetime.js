(function () {
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.datetime = {
    meta: { title: 'Time' },
    render(body, data, state) {
      const householdLabel = (state && state.config && state.config.household) || (data && data.household) || '';
      body.innerHTML =
        '<div class="time-content">' +
          '<div class="time-big" id="dt-time"></div>' +
          '<div class="date-stack">' +
            '<div class="d" id="dt-day"></div>' +
            '<div class="s" id="dt-date"></div>' +
            '<div class="s" style="opacity:0.5;font-size:0.85em;">' + householdLabel + '</div>' +
          '</div>' +
        '</div>';
      this.tick(body, state);
    },
    tick(body, state) {
      const now = new Date();
      const fmt12 = !state || !state.config || !state.config.widgets || (state.config.widgets.datetime && state.config.widgets.datetime.format) !== '24h';
      let h = now.getHours(), m = String(now.getMinutes()).padStart(2, '0');
      let ampm = '';
      if (fmt12) { ampm = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; }
      const timeEl = body.querySelector('#dt-time');
      const dayEl  = body.querySelector('#dt-day');
      const dateEl = body.querySelector('#dt-date');
      if (timeEl) timeEl.innerHTML = h + ':' + m + (ampm ? '<span class="ampm">' + ampm + '</span>' : '');
      if (dayEl)  dayEl.textContent = now.toLocaleDateString(undefined, { weekday: 'long' });
      if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
    },
  };
})();
