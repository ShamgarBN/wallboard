(function () {
  window.WIDGETS = window.WIDGETS || {};
  // Render the moon as a CSS clip showing approximate illumination based on idx.
  function moonStyle(idx) {
    // idx: 0..7. We render lit portion via radial-gradient clipping.
    const gradients = [
      'radial-gradient(circle, transparent 60%, #e8e8ef 60%)',                   // new
      'linear-gradient(90deg, #0a0a0e 60%, #e8e8ef 60%)',                        // waxing crescent
      'linear-gradient(90deg, #0a0a0e 50%, #e8e8ef 50%)',                        // first quarter
      'linear-gradient(90deg, #0a0a0e 35%, #e8e8ef 35%)',                        // waxing gibbous
      'radial-gradient(circle, #e8e8ef 60%, #e8e8ef 60%)',                       // full
      'linear-gradient(90deg, #e8e8ef 65%, #0a0a0e 65%)',                        // waning gibbous
      'linear-gradient(90deg, #e8e8ef 50%, #0a0a0e 50%)',                        // last quarter
      'linear-gradient(90deg, #e8e8ef 40%, #0a0a0e 40%)',                        // waning crescent
    ];
    return gradients[idx % 8];
  }
  window.WIDGETS.moon = {
    meta: { title: 'Moon' },
    render(body, data) {
      if (!data) { body.innerHTML = '<div class="loading">…</div>'; return; }
      body.innerHTML =
        '<div class="moon-tile">' +
          '<div class="vis" style="background:' + moonStyle(data.idx || 0) + ';"></div>' +
          '<div><div class="n">' + (data.name || '') + '</div>' +
                '<div class="i">' + (data.illumination || 0) + '% illuminated</div></div>' +
        '</div>';
    },
  };
})();
