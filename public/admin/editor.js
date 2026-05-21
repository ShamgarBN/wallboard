// Wallboard layout editor. Squarespace-style drag, resize, and add tiles on a
// snapping grid. No external libraries — vanilla JS.
//
// API expected from window.WallboardAdmin:
//   getLayout()         -> { portrait: {...}, landscape: {...} }
//   setLayout(layout)   -> stores in memory (caller persists to server)
//   widgetCatalog       -> [{ id, name, description, defaultSize, defaultAccent }]
//   currentOrient       -> 'portrait' | 'landscape'

(function () {
  const ACCENTS = ['blue', 'orange', 'green', 'pink', 'yellow', 'purple'];

  const Editor = {
    layout: null,
    orient: 'portrait',
    catalog: [],
    onChange: null,
    onDirty: null,

    mount(opts) {
      this.layout = opts.layout;
      this.orient = opts.orient || 'portrait';
      this.catalog = opts.catalog || [];
      this.onChange = opts.onChange || function () {};
      this.onDirty  = opts.onDirty  || function () {};

      this.gridEl = document.getElementById('canvas-grid');
      this.frameEl = document.getElementById('canvas-frame');
      this.orientLabel = document.getElementById('orient-label');
      this.colsInput = document.getElementById('grid-cols');
      this.rowsInput = document.getElementById('grid-rows');
      this.libEl = document.getElementById('lib-list');

      document.querySelectorAll('.orient-btn').forEach(b => b.addEventListener('click', () => this.switchOrient(b.dataset.orient)));
      this.colsInput.addEventListener('change', () => this.setDims(parseInt(this.colsInput.value, 10), parseInt(this.rowsInput.value, 10)));
      this.rowsInput.addEventListener('change', () => this.setDims(parseInt(this.colsInput.value, 10), parseInt(this.rowsInput.value, 10)));

      this.renderCatalog();
      this.render();
    },

    switchOrient(o) {
      this.orient = o;
      this.orientLabel.textContent = o;
      document.querySelectorAll('.orient-btn').forEach(b => b.classList.toggle('active', b.dataset.orient === o));
      this.render();
    },

    current() { return this.layout[this.orient]; },

    setDims(cols, rows) {
      const lay = this.current();
      lay.cols = Math.max(2, Math.min(12, cols || lay.cols));
      lay.rows = Math.max(2, Math.min(14, rows || lay.rows));
      // Clamp existing tiles to fit
      for (const t of lay.tiles) {
        t.col = Math.min(t.col, lay.cols);
        t.row = Math.min(t.row, lay.rows);
        t.colspan = Math.min(t.colspan, lay.cols - t.col + 1);
        t.rowspan = Math.min(t.rowspan, lay.rows - t.row + 1);
      }
      this.markDirty();
      this.render();
    },

    renderCatalog() {
      this.libEl.innerHTML = '';
      this.catalog.forEach(w => {
        const el = document.createElement('div');
        el.className = 'lib-item';
        el.draggable = true;
        el.dataset.widgetId = w.id;
        el.innerHTML = '<div class="lib-name">' + esc(w.name) + '</div>' +
                       '<div class="lib-cat">' + esc(w.category || 'General') + '</div>' +
                       '<div class="lib-desc">' + esc(w.description || '') + '</div>';
        el.addEventListener('dragstart', e => {
          e.dataTransfer.setData('text/widget-id', w.id);
          e.dataTransfer.effectAllowed = 'copy';
        });
        // Click to add at first empty spot (touch-friendly fallback)
        el.addEventListener('click', () => this.addWidget(w.id));
        this.libEl.appendChild(el);
      });
    },

    render() {
      const lay = this.current();
      this.frameEl.dataset.orient = this.orient;
      this.colsInput.value = lay.cols;
      this.rowsInput.value = lay.rows;
      const grid = this.gridEl;
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = 'repeat(' + lay.cols + ', 1fr)';
      grid.style.gridTemplateRows    = 'repeat(' + lay.rows + ', 1fr)';
      grid.style.backgroundSize = (100 / lay.cols) + '% ' + (100 / lay.rows) + '%';

      lay.tiles.forEach(t => grid.appendChild(this.makeTileEl(t)));

      // Drop target for library dragenter
      grid.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/widget-id')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
      grid.addEventListener('drop', e => {
        const id = e.dataTransfer.getData('text/widget-id');
        if (!id) return;
        e.preventDefault();
        const cell = this.cellFromPoint(e.clientX, e.clientY);
        this.addWidget(id, cell.col, cell.row);
      });
    },

    makeTileEl(tile) {
      const el = document.createElement('div');
      el.className = 'canvas-tile accent-' + (tile.accent || 'blue');
      el.dataset.tileId = tile.id;
      this.applyTilePos(el, tile);
      const widgetMeta = this.catalog.find(w => w.id === tile.widget) || { name: tile.widget };
      el.innerHTML = '<div class="ct-name">' + esc(widgetMeta.name) + '</div>' +
                     '<div class="ct-size">' + tile.colspan + ' \u00D7 ' + tile.rowspan + '</div>' +
                     '<div class="ct-x" title="Remove">\u00D7</div>' +
                     '<div class="ct-accent">' + ACCENTS.map(a => '<div class="dot ' + a + (a === tile.accent ? ' active' : '') + '" data-accent="' + a + '" title="' + a + '"></div>').join('') + '</div>' +
                     '<div class="ct-resize"></div>';
      // Accent change
      el.querySelectorAll('.ct-accent .dot').forEach(d => d.addEventListener('click', e => {
        e.stopPropagation();
        tile.accent = d.dataset.accent;
        el.className = 'canvas-tile accent-' + tile.accent;
        el.querySelectorAll('.ct-accent .dot').forEach(x => x.classList.toggle('active', x.dataset.accent === tile.accent));
        this.markDirty();
      }));
      // Remove
      el.querySelector('.ct-x').addEventListener('click', e => {
        e.stopPropagation();
        const i = this.current().tiles.findIndex(t => t.id === tile.id);
        if (i >= 0) { this.current().tiles.splice(i, 1); this.render(); this.markDirty(); }
      });
      // Drag move
      this.attachDrag(el, tile);
      // Resize
      this.attachResize(el.querySelector('.ct-resize'), el, tile);
      return el;
    },

    applyTilePos(el, t) {
      el.style.gridColumn = t.col + ' / span ' + t.colspan;
      el.style.gridRow    = t.row + ' / span ' + t.rowspan;
    },

    cellFromPoint(clientX, clientY) {
      const r = this.gridEl.getBoundingClientRect();
      const lay = this.current();
      const cw = r.width / lay.cols;
      const ch = r.height / lay.rows;
      const col = Math.max(1, Math.min(lay.cols, Math.floor((clientX - r.left) / cw) + 1));
      const row = Math.max(1, Math.min(lay.rows, Math.floor((clientY - r.top)  / ch) + 1));
      return { col, row };
    },

    attachDrag(el, tile) {
      let dragging = false;
      let startX = 0, startY = 0, startCol = 0, startRow = 0;
      const onDown = (e) => {
        if (e.target.closest('.ct-x') || e.target.closest('.ct-resize') || e.target.closest('.ct-accent')) return;
        e.preventDefault();
        dragging = true;
        const r = this.gridEl.getBoundingClientRect();
        startX = e.clientX; startY = e.clientY;
        startCol = tile.col; startRow = tile.row;
        el.classList.add('dragging');
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup',   onUp);
      };
      const onMove = (e) => {
        if (!dragging) return;
        const lay = this.current();
        const r = this.gridEl.getBoundingClientRect();
        const cw = r.width / lay.cols;
        const ch = r.height / lay.rows;
        const dCol = Math.round((e.clientX - startX) / cw);
        const dRow = Math.round((e.clientY - startY) / ch);
        let newCol = clamp(startCol + dCol, 1, lay.cols - tile.colspan + 1);
        let newRow = clamp(startRow + dRow, 1, lay.rows - tile.rowspan + 1);
        if (newCol !== tile.col || newRow !== tile.row) {
          tile.col = newCol; tile.row = newRow;
          this.applyTilePos(el, tile);
        }
      };
      const onUp = () => {
        dragging = false;
        el.classList.remove('dragging');
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        this.markDirty();
      };
      el.addEventListener('pointerdown', onDown);
    },

    attachResize(handle, el, tile) {
      let resizing = false;
      let startX = 0, startY = 0, startCS = 0, startRS = 0;
      const onDown = (e) => {
        e.preventDefault(); e.stopPropagation();
        resizing = true;
        startX = e.clientX; startY = e.clientY;
        startCS = tile.colspan; startRS = tile.rowspan;
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup',   onUp);
      };
      const onMove = (e) => {
        if (!resizing) return;
        const lay = this.current();
        const r = this.gridEl.getBoundingClientRect();
        const cw = r.width / lay.cols;
        const ch = r.height / lay.rows;
        const dCol = Math.round((e.clientX - startX) / cw);
        const dRow = Math.round((e.clientY - startY) / ch);
        const newCS = clamp(startCS + dCol, 1, lay.cols - tile.col + 1);
        const newRS = clamp(startRS + dRow, 1, lay.rows - tile.row + 1);
        if (newCS !== tile.colspan || newRS !== tile.rowspan) {
          tile.colspan = newCS; tile.rowspan = newRS;
          this.applyTilePos(el, tile);
          el.querySelector('.ct-size').textContent = tile.colspan + ' \u00D7 ' + tile.rowspan;
        }
      };
      const onUp = () => {
        resizing = false;
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        this.markDirty();
      };
      handle.addEventListener('pointerdown', onDown);
    },

    addWidget(widgetId, col, row) {
      const meta = this.catalog.find(w => w.id === widgetId);
      if (!meta) return;
      const lay = this.current();
      let cs = (meta.defaultSize && meta.defaultSize.colspan) || 2;
      let rs = (meta.defaultSize && meta.defaultSize.rowspan) || 2;
      cs = Math.min(cs, lay.cols);
      rs = Math.min(rs, lay.rows);
      let c, r;
      if (col && row) {
        c = clamp(col, 1, lay.cols - cs + 1);
        r = clamp(row, 1, lay.rows - rs + 1);
      } else {
        // First empty spot scanning row-major
        outer: for (let rr = 1; rr <= lay.rows - rs + 1; rr++) {
          for (let cc = 1; cc <= lay.cols - cs + 1; cc++) {
            if (this.areaIsClear(cc, rr, cs, rs)) { c = cc; r = rr; break outer; }
          }
        }
        if (!c) { c = 1; r = 1; } // overlap is allowed; user can fix
      }
      const id = 't-' + widgetId + '-' + Math.random().toString(36).slice(2, 7);
      lay.tiles.push({ id, widget: widgetId, col: c, row: r, colspan: cs, rowspan: rs, accent: meta.defaultAccent || 'blue' });
      this.render();
      this.markDirty();
    },

    areaIsClear(col, row, cs, rs) {
      for (const t of this.current().tiles) {
        const overlap = !(col + cs <= t.col || t.col + t.colspan <= col || row + rs <= t.row || t.row + t.rowspan <= row);
        if (overlap) return false;
      }
      return true;
    },

    markDirty() {
      this.onDirty();
      this.onChange(this.layout);
    },
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  window.LayoutEditor = Editor;
})();
