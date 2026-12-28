'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const context = {};
context.window = context;
for (let i = 1; i <= 17; i++) {
  const part = path.join(root, `app/catalog-rows-${String(i).padStart(2, '0')}.js`);
  assert.ok(fs.existsSync(part), `missing catalogue part ${i}`);
  vm.runInNewContext(fs.readFileSync(part, 'utf8'), context, { filename: part });
}
vm.runInNewContext(fs.readFileSync(path.join(root, 'app/catalog-update-2026-12-24.js'), 'utf8'), context);
const update = context.GUITAR_CRYPT_CATALOG_UPDATE;
assert.equal(update.id, 'spotify-public-playlists-2026-12-24-v1');
assert.equal(update.songs.length, 1693);
assert.equal(context.GUITAR_CRYPT_CATALOG_ROWS.length, 1693);
assert.equal(update.metadata.scope, 'Public playlist snapshot; incomplete, with one source shown per song.');
for (const song of update.songs) {
  assert.ok(song.title && song.artist);
  assert.match(song.spotifyTrackUrl, /^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]+$/);
  assert.equal(song.sources.length, 1);
  assert.match(song.sources[0].playlist_url, /^https:\/\/open\.spotify\.com\/playlist\/[A-Za-z0-9]+$/);
  assert.equal(song.sources[0].track_url, undefined);
  assert.ok(Number.isInteger(song.sources[0].position) && song.sources[0].position > 0);
}
console.log('catalogue chunks: all 17 loaded; 1,693 grouped rows and source links validated');
