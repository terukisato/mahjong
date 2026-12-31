'use strict';
// Username length: new names stop at 10 characters; accounts from when the
// limit was 20 still log in. Run with: node --test server/profiles.test.js
const os = require('os');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { test } = require('node:test');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-profiles-test-'));
const P = require('./profiles');
const { getDb } = require('./db');

test('sign-up takes 10 characters and refuses 11, without cutting', () => {
  assert.ok(P.createProfile(' TileMaster ', 'code1234').ok);
  assert.ok(P.getId('TileMaster'));
  const r = P.createProfile('TileMaster8', 'code1234');
  assert.deepStrictEqual([r.ok, r.error], [false, 'Name can be up to 10 characters']);
  assert.ok(P.createProfile('東南西北白發中雀心鬼', 'code1234').ok);
});

test('an older 20-character account still logs in, and can only rename to 10', () => {
  const old = 'MountainTileMaster88';
  P.createProfile('Old', 'code1234');
  getDb().prepare('UPDATE profiles SET name = ? WHERE name = ?').run(old, 'Old');
  const id = P.getId(old);
  assert.ok(P.verifyProfile(old, 'code1234'));
  assert.strictEqual(P.renameProfile(old, 'MountainTile').ok, false);
  assert.strictEqual(P.getId(old), id);
  assert.ok(P.renameProfile(old, 'Mountain88').ok);
  assert.strictEqual(P.getId('Mountain88'), id);
  assert.ok(P.verifyProfile('Mountain88', 'code1234'));
});
