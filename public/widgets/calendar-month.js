(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS['calendar-month'] = {
    meta: { title: 'Calendar' },
    render(body, data) {
      if (!data || !data.weeks) { body.innerHTML = '<div class="loading">No data</div>'; return; }
      let html = '<div class="calm">';
      html += '<div class="calm-head"><span class="calm-month">' + esc(data.label) + '</span>';
      if (data.demo) html += '<span class="calm-demo">demo data</span>';
      html += '</div>';
      html += '<div class="calm-dow">' + DOW.map(d => '<span>' + d + '</span>').join('') + '</div>';
      html += '<div class="calm-grid">';
      for (const week of data.weeks) {
        for (const day of week) {
          html += '<div class="calm-day' + (day.inMonth ? '' : ' out') + (day.today ? ' today' : '') + '">';
          html += '<span class="num">' + day.day + '</span>';
          for (const e of day.events.slice(0, 3)) {
            html += '<span class="ev c' + (e.cal % 6) + (e.allDay ? ' allday' : '') + '" title="' + esc(e.title) + '">' +
                    (e.time ? '<i>' + esc(e.time) + '</i>' : '') + esc(e.title) + '</span>';
          }
          if (day.events.length > 3) html += '<span class="more">+' + (day.events.length - 3) + ' more</span>';
          html += '</div>';
        }
      }
      html += '</div></div>';
      body.innerHTML = html;
    },
  };
})();
