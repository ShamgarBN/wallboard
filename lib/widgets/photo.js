// Photo slideshow widget. Lists images from the configured local folder so the
// client can rotate through them. iCloud Shared Album integration is documented
// as a Phase 2.5 option in the README.
const fs = require('fs');
const path = require('path');

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

function photosDir(config) {
  const folder = ((config.widgets || {}).photos || {}).folder || 'photos';
  return path.resolve(__dirname, '..', '..', 'data', folder);
}

module.exports = {
  meta: {
    name: 'Photo Slideshow',
    description: 'Rotating photos from a local folder.',
    category: 'Media',
    defaultSize: { colspan: 2, rowspan: 2 },
    defaultAccent: 'purple',
    settings: [
      { key: 'folder', type: 'text', label: 'Folder under data/', default: 'photos', placeholder: 'photos' },
      { key: 'rotateSec', type: 'number', label: 'Rotate every (seconds)', default: 30 },
    ],
  },
  async fetch(config) {
    const dir = photosDir(config);
    let files = [];
    try {
      files = fs.readdirSync(dir)
        .filter(f => ALLOWED.has(path.extname(f).toLowerCase()))
        .map(f => '/photos/' + f);
    } catch (_) { /* folder missing — that's OK */ }
    return {
      photos: files,
      empty: files.length === 0,
      placeholderGradient: 'linear-gradient(135deg,#1e3a5f 0%,#4a90c2 50%,#f4a261 100%)',
      rotateSec: ((config.widgets || {}).photos || {}).rotateSec || 30,
    };
  },
  photosDir,
};
