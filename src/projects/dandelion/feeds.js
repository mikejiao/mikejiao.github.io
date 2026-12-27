// Where the data comes from. Both position feeds cover the same sky; each is the other's spare.
//   adsb.lol  ODbL. 500 requests a day per address, or 1,000 with a free key (secret ADSBLOL_KEY).
//             Cloudflare's addresses are shared, so without the key it answers 429 there.
//   adsb.fi   personal, non-commercial use, must be cited with a link, 1 request a second.
//             It blocks Cloudflare's addresses (403), so it only helps when run elsewhere.
//   routes    github.com/vradarserver/standing-data, CC0
const AT = [40.71, -73.93, 25];
const FEEDS = [
  { name: 'adsb.fi', url: `https://opendata.adsb.fi/api/v3/lat/${AT[0]}/lon/${AT[1]}/dist/${AT[2]}` },
  { name: 'adsb.lol', url: `https://api.adsb.lol/v2/point/${AT.join('/')}`, every: 180 },
];

// `rest` remembers, per feed, when it may be asked again.
export async function positions(rest, now, key) {
  const errors = [];
  for (const f of key ? [...FEEDS].reverse() : FEEDS) {
    if (now < (rest[f.name] || 0)) continue;
    try {
      const headers = { 'User-Agent': 'dandelion-clocks/1.0', Accept: 'application/json', ...(f.name === 'adsb.lol' && key ? { 'x-api-key': key } : {}) };
      const r = await fetch(f.url, { headers, signal: AbortSignal.timeout(12000) });
      if (!r.ok) {
        // a block is not worth asking about more than a few times a day
        rest[f.name] = now + (r.status === 403 ? 6 * 3600 : Math.min(3600, Math.max(120, +r.headers.get('retry-after') || 0)));
        const why = (await r.text()).replace(/<(style|script)[\s\S]*?<\/\1>|<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
        throw new Error(`status ${r.status}, retry after ${r.headers.get('retry-after')}, ${why}`);
      }
      const j = await r.json();
      if (!Array.isArray(j.ac)) throw new Error('no aircraft list');
      if (f.every) rest[f.name] = now + (key ? f.every / 2 : f.every);
      return { source: f.name, aircraft: j.ac, errors };
    } catch (e) { errors.push(`${f.name}: ${e.message}`) }
  }
  return { errors };
}

// Every New York route of one airline: { callsign: 'KSRQ-KEWR-KSDF' }
export async function routesOf(airline) {
  const r = await fetch(`https://raw.githubusercontent.com/vradarserver/standing-data/main/routes/schema-01/${airline[0]}/${airline}-all.csv`, { signal: AbortSignal.timeout(12000) });
  if (r.status === 404) return {};
  if (!r.ok) throw new Error(`routes ${airline}: status ${r.status}`);
  const out = {};
  for (const line of (await r.text()).split(/\r?\n/)) {
    const [cs, , , , stops] = line.split(',');
    if (stops && /\bK(JFK|LGA|EWR)\b/.test(stops)) out[cs] = stops;
  }
  return out;
}
