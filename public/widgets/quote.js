(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.quote = {
    meta: { title: 'Quote' },
    render(body, data) {
      if (!data || !data.quotes || !data.quotes.length) { body.innerHTML = '<div class="empty">Add quotes in data/quotes.csv</div>'; return; }
      body.innerHTML =
        '<div class="q">' +
          '<span class="icon">' + window.ICONS.quote + '</span>' +
          '<div class="body">' +
            '<div class="text" data-text></div>' +
            '<div class="cite" data-cite></div>' +
          '</div>' +
        '</div>';
      const txt = body.querySelector('[data-text]');
      const cit = body.querySelector('[data-cite]');
      let i = Math.floor(Math.random() * data.quotes.length);
      const show = () => {
        const q = data.quotes[i % data.quotes.length];
        txt.textContent = '\u201C' + q.text + '\u201D';
        cit.textContent = '\u2014 ' + (q.author || 'Unknown');
      };
      show();
      // rotate visually; server still returns the full list so we don't re-fetch on rotation
      const rotateMs = ((data.rotateSec || 60)) * 1000;
      if (body._quoteTimer) clearInterval(body._quoteTimer);
      body._quoteTimer = setInterval(() => { i++; txt.style.opacity = 0; setTimeout(() => { show(); txt.style.opacity = 1; }, 500); }, rotateMs);
      txt.style.transition = 'opacity 0.5s';
    },
  };
})();
