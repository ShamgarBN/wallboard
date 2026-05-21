(function () {
  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.photo = {
    meta: { title: 'Photos' },
    render(body, data) {
      const tile = body.closest('.tile');
      if (tile) tile.classList.add('photo-tile');
      if (!data || data.empty) {
        body.innerHTML = '<div style="position:absolute;inset:0;background:' + (data && data.placeholderGradient || 'linear-gradient(135deg,#1e3a5f,#4a90c2,#f4a261)') + ';"></div>' +
                         '<div class="caption">Drop photos into data/photos/ to see them here.</div>';
        return;
      }
      body.innerHTML =
        '<div class="ph-img show" id="ph-a"></div>' +
        '<div class="ph-img"      id="ph-b"></div>' +
        '<div class="caption" id="ph-cap"></div>';
      const a = body.querySelector('#ph-a'), b = body.querySelector('#ph-b'), cap = body.querySelector('#ph-cap');
      let idx = 0; let active = a; let standby = b;
      const photos = data.photos.slice();
      function show(i) {
        const url = photos[i % photos.length];
        standby.style.backgroundImage = 'url("' + url + '")';
        standby.classList.add('show');
        active.classList.remove('show');
        const tmp = active; active = standby; standby = tmp;
        cap.textContent = url.split('/').pop();
      }
      show(idx);
      if (body._photoTimer) clearInterval(body._photoTimer);
      if (photos.length > 1) body._photoTimer = setInterval(() => { idx++; show(idx); }, (data.rotateSec || 30) * 1000);
    },
  };
})();
