import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDisplayedPresenceCount } from '../src/lib/presenceCount.ts';

const alphabet = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
const now = 1_800_000_000_000;
const active = {online:true, lastSeen:now};
const key = (suffix: string) => '-0123456789abcdefgh' + suffix;

test('half of the equally likely push-key suffixes count as two', () => {
  const weights = [...alphabet].map(suffix => getDisplayedPresenceCount({[key(suffix)]:active}, now));
  assert.equal(weights.filter(weight => weight === 2).length, 32);
  assert.equal(weights.filter(weight => weight === 1).length, 32);
  const records = Object.fromEntries([...alphabet].map(suffix => [key(suffix), active]));
  assert.equal(getDisplayedPresenceCount(records, now), 96);
});

test('weights stay stable across heartbeats and entry order', () => {
  const records = {[key('-')]:active, [key('z')]:active};
  assert.equal(getDisplayedPresenceCount(records, now), 3);
  const refreshed = Object.fromEntries(Object.entries(records).reverse().map(([id]) => [id, {...active,lastSeen:now+25000}]));
  assert.equal(getDisplayedPresenceCount(refreshed, now+25000), 3);
});

test('excludes stale, offline and site configuration entries', () => {
  assert.equal(getDisplayedPresenceCount({
    site_schedule:active,
    [key('-')]:{...active,lastSeen:now-120000},
    [key('0')]:{...active,online:false},
    [key('1')]:{online:true},
  },now),0);
  assert.equal(getDisplayedPresenceCount(null,now),0);
});

test('legacy presence identifiers still count once', () => {
  assert.equal(getDisplayedPresenceCount({'legacy-session':active},now),1);
});
