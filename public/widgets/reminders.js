(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.reminders = {
    meta: { title: 'Reminders' },
    render(body, data) {
      if (!data || !data.items || !data.items.length) { body.innerHTML = '<div class="empty">No reminders</div>'; return; }
      let html = '<div class="reminders">';
      for (const r of data.items) {
        const ic = r.kind === 'birthday' ? window.ICONS.cake : window.ICONS.trash;
        html += '<div class="item">' +
                  '<span class="ic">' + ic + '</span>' +
                  '<div>' +
                    '<div class="lab">' + esc(r.label) + '</div>' +
                    '<div class="det">' + esc(r.detail) + '</div>' +
                  '</div>' +
                  '<div class="days">' + (r.days === 0 ? 'Today' : r.days + 'd') + '</div>' +
                '</div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
