const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { photosDir } = require('../lib/widgets/photo');

const DATA = path.resolve(__dirname, '..', 'data');

function cfg(folder) { return { widgets: { photos: { folder } } }; }

test('defaults to data/photos', () => {
  assert.equal(photosDir({}), path.join(DATA, 'photos'));
});

test('nested folder under data/ is allowed', () => {
  assert.equal(photosDir(cfg('albums/2026')), path.join(DATA, 'albums', '2026'));
});

test('traversal outside data/ falls back to data/photos', () => {
  assert.equal(photosDir(cfg('../../etc')), path.join(DATA, 'photos'));
  assert.equal(photosDir(cfg('..')), path.join(DATA, 'photos'));
  assert.equal(photosDir(cfg('/etc')), path.join(DATA, 'photos'));
});
