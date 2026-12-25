'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const context = {};
context.window = context;
for (let i = 1; i <= 9; i++) {
  vm.runInNewContext(fs.readFileSync(path.join(root, `app/core-${String(i).padStart(2, '0')}.js`), 'utf8'), context);
}
const reconstructed = Buffer.from(context.GUITAR_CRYPT_APP_CODE.join(''), 'base64').toString('utf8');
assert.equal(reconstructed, fs.readFileSync(path.join(root, 'app.js'), 'utf8'));
new vm.Script(reconstructed);
new vm.Script(fs.readFileSync(path.join(root, 'app/run-core.js'), 'utf8'));
console.log('app bootstrap: all 9 source pieces reconstruct and compile exactly');
