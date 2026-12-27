import test from 'node:test';
import assert from 'node:assert/strict';
import { positions } from './feeds.js';
const run = async (key, answers) => {
  const asked = [], real = globalThis.fetch;
  globalThis.fetch = async (url, o) => { const n = url.includes('adsb.lol') ? 'adsb.lol' : 'adsb.fi'; asked.push([n, o.headers['x-api-key']]); return new Response(answers[n] === 200 ? '{"ac":[]}' : 'no', { status: answers[n] }) };
  const rest = {};
  try { return { got: await positions(rest, 1000, key), asked, rest } } finally { globalThis.fetch = real }
};
test('with a key, adsb.lol is asked first, with the key, within 1,000 requests a day', async () => {
  const { got, asked, rest } = await run('k', { 'adsb.lol': 200, 'adsb.fi': 200 });
  assert.equal(got.source, 'adsb.lol'); assert.deepEqual(asked, [['adsb.lol', 'k']]);
  assert.ok(86400 / (rest['adsb.lol'] - 1000) <= 1000);
});
test('the key is never sent to adsb.fi, and a block rests for hours', async () => {
  const { got, asked, rest } = await run('k', { 'adsb.lol': 429, 'adsb.fi': 403 });
  assert.equal(got.aircraft, undefined); assert.deepEqual(asked[1], ['adsb.fi', undefined]);
  assert.equal(rest['adsb.fi'], 1000 + 6 * 3600); assert.equal(rest['adsb.lol'], 1120);
});
