(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.countdown = {
    meta: { title: 'Countdown' },
    render(body, data) {
      if (!data || !data.events || !data.events.length) {
        body.innerHTML = '<div class="loading">Add events in Admin → Widget Settings</div>';
        return;
      }
      const [first, ...rest] = data.events;
      let html = '<div class="countdown">';
      html += '<div class="cd-main">' +
                '<div class="cd-num">' + (first.days === 0 ? '🎉' : first.days) + '</div>' +
                '<div class="cd-meta">' +
                  '<div class="cd-lab">' + esc(first.label) + '</div>' +
                  '<div class="cd-sub">' + (first.days === 0 ? 'is today!' : first.days === 1 ? 'day to go' : 'days to go') + '</div>' +
                '</div>' +
              '</div>';
      for (const e of rest) {
        html += '<div class="cd-row"><span class="lab">' + esc(e.label) + '</span><span class="d">' +
                (e.days === 0 ? 'today!' : e.days + 'd') + '</span></div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
