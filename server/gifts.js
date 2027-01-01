'use strict';
const { transaction, getDb } = require('./db');
const { grant } = require('./economy');

// New Year 2027 gift — the First Sunrise icon, nameplate and title plus 2027
// coins, once per account, for anyone who logs in (or signs up) by the end of
// 3 January. Ends when 3 January is over everywhere in the world (UTC-12), so
// nobody misses it because of their time zone. The client keeps its own copy
// of the date (NEW_YEAR_GIFT_UNTIL in public/script.js) for the log in card.
const NEW_YEAR_UNTIL = Date.parse('2027-01-04T12:00:00Z');
const NEW_YEAR_COINS = 2027;
// See GIFTS in cosmetics.js.
const NEW_YEAR_ITEMS = ['hinode', 'hatsuhi', 'title:first-sunrise'];
// Kept beside the items once the player has seen the pop-up; not an item.
const NEW_YEAR_SEEN = 'seen:new-year-2027';

// Returns {balance, coins} when the gift was just given, null otherwise
// (guest, too late, already has it). The items' own ownership rows are the
// "already given" marker, and land together with the coins or not at all.
function claimNewYear(profileId, now = Date.now()) {
  if (!profileId || now >= NEW_YEAR_UNTIL) return null;
  return transaction(db => {
    const add = db.prepare('INSERT OR IGNORE INTO cosmetic_purchases (profile_id, item_id, purchased_at) VALUES (?,?,?)');
    const added = NEW_YEAR_ITEMS.map(item => add.run(profileId, item, now).changes);
    if (!added[0]) return null;
    return { balance: grant(profileId, NEW_YEAR_COINS), coins: NEW_YEAR_COINS };
  });
}

// The gift is often given when nobody is looking: a page left open logs in again
// by itself after a server restart, maybe still running the previous version, or
// is refreshed before the lobby opens. So every login mentions it again until the
// client says the pop-up was shown. Returns {coins} while it still has to be.
function unseenNewYear(profileId) {
  if (!profileId) return null;
  const has = getDb().prepare('SELECT 1 FROM cosmetic_purchases WHERE profile_id = ? AND item_id = ?');
  return has.get(profileId, NEW_YEAR_ITEMS[0]) && !has.get(profileId, NEW_YEAR_SEEN) ? { coins: NEW_YEAR_COINS } : null;
}

function markNewYearSeen(profileId) {
  if (!unseenNewYear(profileId)) return;
  getDb().prepare('INSERT OR IGNORE INTO cosmetic_purchases (profile_id, item_id, purchased_at) VALUES (?,?,?)')
    .run(profileId, NEW_YEAR_SEEN, Date.now());
}

module.exports = { claimNewYear, unseenNewYear, markNewYearSeen, NEW_YEAR_UNTIL, NEW_YEAR_COINS, NEW_YEAR_ITEMS };
