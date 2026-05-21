(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.news = {
    meta: { title: 'Headlines' },
    render(body, data) {
      if (!data || !data.items || !data.items.length) { body.innerHTML = '<div class="empty">No headlines</div>'; return; }
      let html = '<div class="news-list">';
      for (const it of data.items) {
        html += '<div class="item">' +
                  '<span class="src">' + esc(it.source || '') + '</span>' +
                  '<span class="title">' + esc(it.title) + '</span>' +
                  '<span class="age">' + esc(it.age || '') + '</span>' +
                '</div>';
      }
      html += '</div>';
      body.innerHTML = html;
    },
  };
})();
