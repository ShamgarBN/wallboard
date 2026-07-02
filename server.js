// Wallboard server — Express app that serves the dashboard, the admin panel,
// and the data API the dashboard polls.
// Run with `npm start` (or `npm run dev` for auto-reload during development).
const express = require('express');
const path = require('path');
const fs = require('fs');
const cfgStore = require('./lib/config');
const widgets = require('./lib/widgets/registry');
const photoWidget = require('./lib/widgets/photo');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

app.disable('x-powered-by');
// Security headers — Content-Security-Policy below allows the few external
// requests we need (Google Fonts, NASA images, ESPN logos). Tighten further
// if you self-host fonts later.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self';"
  );
  next();
});
app.use(express.json({ limit: '256kb' }));

// ----- Admin password protection (optional) -----
// If config.admin.password is non-empty, the /admin pages and /api/admin/*
// endpoints require Basic auth. Stored as a salted bcrypt-compatible scheme is
// overkill for a home-LAN tool, so we use a stable HMAC-SHA256 comparison.
const crypto = require('crypto');
function adminAuth(req, res, next) {
  const cfg = cfgStore.getConfig();
  const pw = cfg.admin && cfg.admin.password;
  if (!pw) return next(); // disabled
  const hdr = req.headers.authorization || '';
  if (!hdr.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Wallboard Admin"');
    return res.status(401).send('Authentication required.');
  }
  const decoded = Buffer.from(hdr.slice(6), 'base64').toString('utf8');
  // Everything after the first colon is the password (passwords may contain ':').
  const sep = decoded.indexOf(':');
  const given = sep >= 0 ? decoded.slice(sep + 1) : '';
  const a = crypto.createHash('sha256').update(pw).digest();
  const b = crypto.createHash('sha256').update(given || '').digest();
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Wallboard Admin"');
    return res.status(401).send('Invalid credentials.');
  }
  next();
}

// ----- Public API used by the wallboard frontend -----

app.get('/api/state', async (_req, res) => {
  const config = cfgStore.getConfig();
  const layout = cfgStore.getLayout();
  res.json({
    config: {
      household: config.household,
      orientation: config.orientation,
      theme: config.theme,
      location: config.location,
      schedule: config.schedule,
    },
    layout,
    widgetCatalog: widgets.list(),
  });
});

// Per-widget data endpoint. The frontend hits this whenever it wants fresh data
// for a single tile, with rate-limiting handled by each widget's internal cache.
app.get('/api/widget/:id', async (req, res) => {
  const w = widgets.get(req.params.id);
  if (!w) return res.status(404).json({ error: 'unknown widget' });
  try {
    const data = await w.fetch(cfgStore.getConfig());
    res.json({ id: req.params.id, data, fetchedAt: Date.now() });
  } catch (err) {
    res.status(500).json({ id: req.params.id, error: err.message });
  }
});

// Photos served from the user's photo folder.
app.use('/photos', (req, res, next) => {
  const dir = photoWidget.photosDir(cfgStore.getConfig());
  if (!fs.existsSync(dir)) return res.status(404).end();
  // Defend against directory traversal: only allow simple filenames.
  const safe = path.basename(req.path);
  if (safe !== req.path.replace(/^\//, '')) return res.status(400).end();
  res.sendFile(path.join(dir, safe), (err) => err && next());
});

// ----- Admin (protected) -----

app.use('/admin', adminAuth, express.static(path.join(__dirname, 'public', 'admin')));

app.get('/api/admin/config', adminAuth, (_req, res) => {
  res.json(cfgStore.getConfig());
});
app.put('/api/admin/config', adminAuth, (req, res) => {
  try { res.json(cfgStore.setConfig(req.body || {})); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
app.get('/api/admin/layout', adminAuth, (_req, res) => res.json(cfgStore.getLayout()));
app.put('/api/admin/layout', adminAuth, (req, res) => {
  try { res.json(cfgStore.setLayout(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
app.post('/api/admin/layout/reset', adminAuth, (_req, res) => res.json(cfgStore.resetLayout()));
app.get('/api/admin/widgets', adminAuth, (_req, res) => res.json(widgets.list()));

// Quotes file (CSV) admin endpoints.
const QUOTES_PATH = path.join(__dirname, 'data', 'quotes.csv');
app.get('/api/admin/quotes', adminAuth, (_req, res) => {
  res.type('text/csv').send(fs.existsSync(QUOTES_PATH) ? fs.readFileSync(QUOTES_PATH, 'utf8') : '');
});
app.put('/api/admin/quotes', adminAuth, express.text({ type: ['text/csv','text/plain'], limit: '1mb' }), (req, res) => {
  if (typeof req.body !== 'string') return res.status(400).json({ error: 'expected text body' });
  fs.writeFileSync(QUOTES_PATH + '.tmp', req.body);
  fs.renameSync(QUOTES_PATH + '.tmp', QUOTES_PATH);
  res.json({ ok: true, bytes: req.body.length });
});

// ----- Wallboard (the dashboard the screen actually shows) -----
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for direct GETs that aren't static files.
app.get(['/', '/wallboard'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start
app.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`\u2713  Wallboard running at http://localhost:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`\u2713  Admin at        http://localhost:${PORT}/admin`);
});
