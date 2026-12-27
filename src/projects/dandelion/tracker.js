// Watches the sky over New York and turns raw aircraft positions into landings and takeoffs.
// Pure logic: no network and no storage, so it runs the same in Cloudflare and in Node.
import AIRPORTS from './airports.js';

export const DAY = 86400;
export const HOMES = { KJFK: 'JFK', KLGA: 'LGA', KEWR: 'EWR' };
const RAD = Math.PI / 180;

// Miles and compass bearing from one airport to another.
export function leg(from, to) {
  const [, a, b] = AIRPORTS[from], [, c, d] = AIRPORTS[to], dl = (d - b) * RAD;
  const h = Math.sin((c - a) * RAD / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(dl / 2) ** 2;
  const br = Math.atan2(Math.sin(dl) * Math.cos(c * RAD), Math.cos(a * RAD) * Math.sin(c * RAD) - Math.sin(a * RAD) * Math.cos(c * RAD) * Math.cos(dl));
  return { mi: Math.round(7917.5 * Math.asin(Math.sqrt(h))), br: (Math.round(br / RAD) + 360) % 360 };
}

// The home airport a position belongs to, if it is within `nm` nautical miles.
function near(lat, lon, nm) {
  for (const icao in HOMES) {
    const [, a, b] = AIRPORTS[icao];
    if (Math.hypot(lat - a, (lon - b) * Math.cos(a * RAD)) * 60 < nm) return icao;
  }
}

// A route is a chain of stops, such as KLGA-KTPA-KLGA. A landing came from the stop before this airport.
export function otherEnd(route, home, dir) {
  const stops = (route || '').split('-');
  for (let i = 0; i < stops.length; i++) if (stops[i] === home) {
    const o = stops[i + (dir ? 1 : -1)];
    if (o && o !== home && AIRPORTS[o]) return o;
  }
}

// Compare a new snapshot with what was seen before. `seen` is updated in place.
// Returns movements: { cs, ty, home, dir (0 landing, 1 takeoff), t }
export function watch(seen, aircraft, now) {
  const moves = [];
  for (const a of aircraft) {
    const cs = (a.flight || '').trim(), t = Math.round(now - (a.seen_pos ?? 0));
    if (!/^[A-Z]{3}\d/.test(cs) || a.lat === undefined || a.alt_baro === undefined) continue;
    const old = seen[a.hex], ground = a.alt_baro === 'ground', alt = ground ? 0 : a.alt_baro;
    if (old && t < old.t) continue;
    const vr = a.baro_rate ?? a.geom_rate ?? 0, home = near(a.lat, a.lon, ground ? 2.5 : 4.5), gap = old ? t - old.t : Infinity;
    const move = (cs, dir, at) => moves.push({ cs, ty: a.t || '', home, dir, t: Math.round(at) });
    if (home) {
      // the callsign can switch to the next flight at the gate, so a landing keeps the one it flew in with
      if (ground && old?.air && gap < 1200 && old.alt < 4000) move(old.cs, 0, old.t + Math.min(gap / 2, 45));
      else if (!ground && old && !old.air && gap < 1200) move(cs, 1, t - Math.min(gap / 2, 30));
      else if (!ground && gap > 1200 && alt < 2500 && vr > 300) move(cs, 1, t - 40);
    }
    seen[a.hex] = { cs, ty: a.t || '', air: !ground, alt, vr, home, t };
  }
  for (const hex in seen) {
    const o = seen[hex];
    // lost from view on short final: it landed
    if (o.air && !o.done && o.home && o.alt < 700 && o.vr < 0 && now - o.t > 180) { o.done = 1; moves.push({ cs: o.cs, ty: o.ty, home: o.home, dir: 0, t: o.t + 25 }) }
    if (now - o.t > 1800) delete seen[hex];
  }
  return moves;
}

// Turn a movement into the flight the page draws, or null when its route is unknown.
export function describe(m, route) {
  const o = otherEnd(route, m.home, m.dir);
  return o ? { cs: m.cs, ty: m.ty, ap: HOMES[m.home], dir: m.dir, t: m.t, city: AIRPORTS[o][0], ...leg(m.home, o) } : null;
}

// Add a flight unless the same one is already there, and let go of anything older than its use.
export function add(flights, f) {
  if (flights.some(q => q.cs === f.cs && q.ap === f.ap && q.dir === f.dir && Math.abs(q.t - f.t) < 4 * 3600)) return false;
  flights.push(f);
  return true;
}
export const fresh = (flights, now) => flights.filter(f => now - f.t < DAY + 900);
