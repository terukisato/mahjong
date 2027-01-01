'use strict';
// Regression tests for gifts.js — the New Year 2027 gift: given once, in full,
// only before the deadline, never to guests, and never for sale.
// Run with: node --test server/gifts.test.js
//
// DATA_DIR is read once, at module load — set it to a fresh temp directory
// BEFORE requiring anything that opens the database.
const os = require('os');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { test } = require('node:test');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-gifts-test-'));
const { getDb } = require('./db');
const P = require('./profiles');
const C = require('./cosmetics');
const E = require('./economy');
const S = require('./stats');
const G = require('./gifts');

const IN_TIME = G.NEW_YEAR_UNTIL - 1;
let n = 0;
function freshProfile() {
  const name = `Gift${n++}`;
  assert.ok(P.createProfile(name, 'code1234').ok);
  return { id: P.getId(name), name };
}

test('the gift is the icon, nameplate, title and 2027 coins, on top of what was there', () => {
  const { id } = freshProfile();
  E.claimDailyBonus(id);
  const r = G.claimNewYear(id, IN_TIME);
  assert.deepStrictEqual(r, { balance: 2027 + E.DAILY_BONUS, coins: 2027 });
  assert.strictEqual(E.getBalance(id), 2027 + E.DAILY_BONUS);
  const owned = C.getOwned(id);
  assert.ok(owned.icons.includes('hinode'));
  assert.ok(owned.nameplates.includes('hatsuhi'));
  assert.deepStrictEqual(owned.titles, ['First Sunrise']);
});

test('it is given only once, even after the coins are spent', () => {
  const { id } = freshProfile();
  assert.ok(G.claimNewYear(id, IN_TIME));
  E.spend(id, 2000);
  assert.strictEqual(G.claimNewYear(id, IN_TIME), null);
  assert.strictEqual(E.getBalance(id), 27);
});

test('the pop-up stays due until it has been seen, even after the deadline', () => {
  const { id } = freshProfile();
  assert.strictEqual(G.unseenNewYear(null), null);
  G.markNewYearSeen(id); // nothing given yet, so nothing to mark
  assert.strictEqual(G.unseenNewYear(id), null);
  G.claimNewYear(id, IN_TIME);
  assert.deepStrictEqual(G.unseenNewYear(id), { coins: 2027 });
  assert.strictEqual(G.claimNewYear(id, IN_TIME), null, 'mentioned again, never given again');
  assert.deepStrictEqual(G.unseenNewYear(id), { coins: 2027 });
  const before = C.getOwned(id);
  G.markNewYearSeen(id);
  G.markNewYearSeen(id);
  assert.strictEqual(G.unseenNewYear(id), null);
  assert.strictEqual(E.getBalance(id), 2027);
  assert.deepStrictEqual(C.getOwned(id), before, 'the marker is not an item');
});

test('nothing is given to guests or after the deadline, and gifts are kept after it', () => {
  assert.strictEqual(G.claimNewYear(null, IN_TIME), null);
  const late = freshProfile(), early = freshProfile();
  assert.strictEqual(G.claimNewYear(late.id, G.NEW_YEAR_UNTIL), null);
  assert.strictEqual(E.getBalance(late.id), 0);
  assert.deepStrictEqual(C.getOwned(late.id).titles, []);
  G.claimNewYear(early.id, IN_TIME);
  assert.strictEqual(G.claimNewYear(early.id, G.NEW_YEAR_UNTIL + 1e9), null);
  assert.ok(C.getOwned(early.id).icons.includes('hinode'));
});

test('the deadline is the end of 3 January in the last time zone on Earth', () => {
  assert.strictEqual(new Date(G.NEW_YEAR_UNTIL - 12 * 3600e3 - 1).toISOString().slice(0, 10), '2027-01-03');
  assert.strictEqual(new Date(G.NEW_YEAR_UNTIL - 12 * 3600e3).toISOString(), '2027-01-04T00:00:00.000Z');
});

test('gift items cannot be bought, and can only be equipped once given', () => {
  const { id, name } = freshProfile();
  E.grant(id, 99999);
  for (const item of G.NEW_YEAR_ITEMS) assert.strictEqual(C.purchase(id, item).error, 'Unknown item');
  assert.strictEqual(C.setEquippedIcon(id, name, 'hinode').ok, false);
  assert.strictEqual(C.setEquippedNameplate(id, name, 'hatsuhi').ok, false);
  G.claimNewYear(id, IN_TIME);
  assert.ok(C.setEquippedIcon(id, name, 'hinode').ok);
  assert.ok(C.setEquippedNameplate(id, name, 'hatsuhi').ok);
  assert.deepStrictEqual([P.getIcon(name), P.getNameplateSkin(name)], ['hinode', 'hatsuhi']);
  P.setTitle(name, 'First Sunrise');
  assert.strictEqual(P.getTitle(name), 'First Sunrise');
});

test('if the coins cannot be added, the items are not given either', () => {
  const { id } = freshProfile();
  const db = getDb();
  db.exec("CREATE TEMP TRIGGER no_coins BEFORE INSERT ON coins BEGIN SELECT RAISE(ABORT, 'no'); END");
  assert.throws(() => G.claimNewYear(id, IN_TIME));
  db.exec('DROP TRIGGER no_coins');
  assert.deepStrictEqual(C.getOwned(id).titles, []);
  assert.ok(G.claimNewYear(id, IN_TIME), 'the next login tries again');
});

test('getting the gift does not put someone who never played in the Rankings', () => {
  const { id } = freshProfile();
  G.claimNewYear(id, IN_TIME);
  assert.ok(!S.getLeaderboard().some(r => r.id === id || r.profileId === id));
  assert.strictEqual(getDb().prepare('SELECT COUNT(*) AS c FROM stats WHERE profile_id = ?').get(id).c, 0);
});

test('the client has the same items and the same deadline', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'script.js'), 'utf8');
  assert.strictEqual(Date.parse(src.match(/NEW_YEAR_GIFT_UNTIL=Date\.parse\('([^']+)'\)/)[1]), G.NEW_YEAR_UNTIL);
  for (const id of [...C.GIFTS.icon, ...C.GIFTS.nameplate]) assert.match(src, new RegExp(`\\{id:'${id}',[^\\n]*gift:true`));
});
