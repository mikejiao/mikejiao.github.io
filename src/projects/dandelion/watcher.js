// One tick: read the sky, work out who landed or took off, remember it. Storage is anything with async get and put.
import { watch, describe, add, fresh, DAY } from './tracker.js';
import { positions, routesOf } from './feeds.js';

const ROUTES_FOR = DAY; // routes are fetched again once a day, so new flight numbers turn up by themselves

async function route(store, cs, now) {
  const airline = cs.slice(0, 3), key = `routes:${airline}`;
  let kept = await store.get(key);
  if (!kept || now - kept.at > ROUTES_FOR) {
    try { kept = { at: now, map: await routesOf(airline) }; await store.put(key, kept) }
    catch (e) { console.log(e.message); if (!kept) return undefined }
  }
  return kept.map[cs] ?? '';
}

export async function tick(store, now, key) {
  const s = (await store.get('state')) || { since: Math.round(now), updated: 0, seen: {}, rest: {}, waiting: [], unknown: 0 };
  const got = await positions(s.rest, now, key);
  if (!got.aircraft) {
    if (got.errors?.length) { s.trouble = { at: Math.round(now), errors: got.errors }; console.log(got.errors.join('; ')) }
    await store.put('state', s);
    return;
  }
  // after a long silence the past day is no longer complete
  if (s.updated && now - s.updated > 1800) s.since = Math.round(now);
  const moves = [...s.waiting, ...watch(s.seen, got.aircraft, now)];
  s.waiting = [];
  if (moves.length) {
    const flights = fresh((await store.get('flights')) || [], now);
    for (const m of moves) {
      const r = await route(store, m.cs, now);
      if (r === undefined) { if (now - m.t < 1800) s.waiting.push(m); continue } // route list unreachable: try again
      const f = describe(m, r);
      if (!f) { s.unknown++; continue }
      if (add(flights, f)) f.id = s.next = (s.next || 0) + 1;
    }
    await store.put('flights', flights);
  }
  s.updated = Math.round(now);
  s.source = got.source;
  s.trouble = got.errors?.length ? { at: Math.round(now), errors: got.errors } : undefined;
  await store.put('state', s);
}

// What the page asks for. `after` is the last id it already has.
export async function report(store, now, after = 0) {
  const s = await store.get('state');
  if (!s?.updated) return { ok: false, started: s?.since, trouble: s?.trouble };
  const flights = fresh((await store.get('flights')) || [], now).filter(f => f.id > after);
  return { ok: true, now: Math.round(now), since: s.since, updated: s.updated, source: s.source, last: s.next || 0, trouble: s.trouble, flights };
}
