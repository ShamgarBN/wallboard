// Loads/saves config and layout JSON to disk. The config file lives outside
// the repo so the user's settings (URLs, household name, etc.) are theirs and
// never committed.
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const LAYOUT_PATH = path.join(DATA_DIR, 'layout.json');
const DEFAULTS_DIR = path.join(__dirname, '..', 'data', 'defaults');

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function readJsonSafe(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (_) { return fallback; }
}

function writeJsonAtomic(p, obj) {
  ensureDir(path.dirname(p));
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
  fs.renameSync(tmp, p);
}

// Default config: ships with the repo so first-run "just works" with demo data.
function loadDefaultConfig() {
  return readJsonSafe(path.join(DEFAULTS_DIR, 'config.json'), {});
}
function loadDefaultLayout() {
  return readJsonSafe(path.join(DEFAULTS_DIR, 'layout.json'), {});
}

function getConfig() {
  ensureDir(DATA_DIR);
  if (!fs.existsSync(CONFIG_PATH)) {
    const def = loadDefaultConfig();
    writeJsonAtomic(CONFIG_PATH, def);
    return def;
  }
  // Merge user config on top of defaults so new fields appear after upgrades.
  return Object.assign({}, loadDefaultConfig(), readJsonSafe(CONFIG_PATH, {}));
}

function setConfig(patch) {
  const merged = Object.assign({}, getConfig(), patch);
  writeJsonAtomic(CONFIG_PATH, merged);
  return merged;
}

function getLayout() {
  ensureDir(DATA_DIR);
  if (!fs.existsSync(LAYOUT_PATH)) {
    const def = loadDefaultLayout();
    writeJsonAtomic(LAYOUT_PATH, def);
    return def;
  }
  return readJsonSafe(LAYOUT_PATH, loadDefaultLayout());
}

function setLayout(layout) {
  // Light validation: must have both orientations and tiles arrays.
  if (!layout || typeof layout !== 'object') throw new Error('layout must be an object');
  for (const o of ['portrait', 'landscape']) {
    if (!layout[o] || !Array.isArray(layout[o].tiles)) throw new Error('layout.' + o + '.tiles must be an array');
    for (const t of layout[o].tiles) {
      if (!t.id || !t.widget) throw new Error('tile missing id or widget');
      for (const k of ['col', 'row', 'colspan', 'rowspan']) if (typeof t[k] !== 'number') throw new Error('tile ' + t.id + ' missing ' + k);
    }
  }
  writeJsonAtomic(LAYOUT_PATH, layout);
  return layout;
}

function resetLayout() {
  const def = loadDefaultLayout();
  writeJsonAtomic(LAYOUT_PATH, def);
  return def;
}

module.exports = {
  getConfig, setConfig, getLayout, setLayout, resetLayout,
  DATA_DIR, CONFIG_PATH, LAYOUT_PATH,
};
