import test from 'node:test';
import assert from 'node:assert/strict';
import { watch, describe, otherEnd, add } from './tracker.js';
const at = (alt, more = {}) => ({ hex: 'a', flight: 'UAL1 ', t: 'B738', lat: 40.70, lon: -74.17, alt_baro: alt, baro_rate: 0, seen_pos: 0, ...more });
const run = steps => { const seen = {}; return steps.flatMap(([t, ...ac]) => watch(seen, ac, t)) };
test('a plane that touches down lands once', () => {
  const m = run([[0, at(900, { baro_rate: -700 })], [30, at('ground')], [60, at('ground')]]);
  assert.deepEqual(m.map(x => [x.dir, x.home]), [[0, 'KEWR']]);
});
test('a plane that leaves the ground takes off once', () => {
  const m = run([[0, at('ground')], [30, at(600, { baro_rate: 2000 })], [60, at(2000, { baro_rate: 2000 })]]);
  assert.deepEqual(m.map(x => x.dir), [1]);
});
test('a landing keeps its callsign when the gate changes it', () => assert.equal(run([[0, at(300, { baro_rate: -700 })], [40, at('ground', { flight: 'UAL2' })]])[0].cs, 'UAL1'));
test('a plane lost on short final counts as landed, once', () => assert.equal(run([[0, at(300, { baro_rate: -700 })], [100], [200], [300]]).length, 1));
test('a go-around and a plane passing overhead are neither', () => {
  assert.equal(run([[0, at(300, { baro_rate: -700 })], [30, at(900, { baro_rate: 2000 })], [60, at(3000, { baro_rate: 2000 })]]).length, 0);
  assert.equal(run([[0, at(35000)], [300], [600]]).length, 0);
});
test('a field nobody asked about is ignored', () => assert.equal(run([[0, at(300, { lat: 40.85, lon: -74.06, baro_rate: -700 })], [30, at('ground', { lat: 40.85, lon: -74.06 })]]).length, 0));
test('routes read in the right direction', () => {
  assert.equal(otherEnd('KSRQ-KEWR-KSDF', 'KEWR', 0), 'KSRQ');
  assert.equal(otherEnd('KSRQ-KEWR-KSDF', 'KEWR', 1), 'KSDF');
  assert.equal(otherEnd('KLGA-KTPA-KLGA', 'KLGA', 0), 'KTPA');
  assert.equal(otherEnd('KEWR-KCVG', 'KEWR', 0), undefined);
});
test('unknown routes are left out and repeats are dropped', () => {
  const m = { cs: 'UAL1', ty: '', home: 'KEWR', dir: 0, t: 0 };
  assert.equal(describe(m, ''), null);
  const f = describe(m, 'KORD-KEWR'), l = [];
  assert.equal(f.city, 'Chicago'); assert.ok(Math.abs(f.mi - 717) < 5);
  assert.ok(add(l, f)); assert.ok(!add(l, { ...f, t: 60 }));
});
