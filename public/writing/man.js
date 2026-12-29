// The flip book's little man. On the list he rules the lines; on a piece he runs along the bottom as you read.
{
const red = matchMedia('(prefers-reduced-motion:reduce)').matches, INK = '#2b1fd1';
// angles: 0 = down, 90 = right, 180 = up. [torso, head, armL x2, armR x2, legL x2, legR x2]
const L = { t: .31, n: .05, h: .085, a: .17, l: .225 };
const STAND = [180, 180, -18, -10, 18, 10, -9, -6, 9, 6], PEN = [176, 172, -18, -10, 58, 96, -9, -6, 9, 6], CHEER = [180, 180, -140, -165, 140, 165, -9, -6, 9, 6];
const RUN = [[168, 172, -62, 25, 48, 128, -32, -88, 66, -8], [170, 172, -20, 60, 10, 95, 8, -60, 30, -30], [168, 172, 48, 128, -62, 25, 66, -8, -32, -88], [170, 172, 10, 95, -20, 60, 30, -30, 8, -60]];
let sd = 1, x;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, D = (a, r) => [Math.sin(a * Math.PI / 180) * r, Math.cos(a * Math.PI / 180) * r], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
function ln(pts, w, wob) { const j = () => (rnd() - .5) * wob; for (let q = 0; q < 2; q++) { x.lineWidth = (q ? .55 : 1) * (.8 + rnd() * .45) * w; x.beginPath(); pts.forEach((t, i) => x[i ? 'lineTo' : 'moveTo'](t[0] + j(), t[1] + j())); x.stroke(); } }
function man(p, X, floor, s) {
  const w = Math.max(2.2, s * .027), l2 = (pts) => ln(pts, w, s * .014), hip = [X, floor - .45 * s], nk = add(hip, D(p[0], L.t * s)), sh = add(hip, D(p[0], L.t * s * .86)), hd = add(nk, D(p[1], (L.n + L.h) * s)), h = L.h * s;
  const limb = (o, a, b, l) => { const e = add(o, D(a, l * s)), f = add(e, D(b, l * s)); l2([o, e, f]); return f; };
  l2([hip, nk, add(nk, D(p[1], L.n * s))]); l2([...Array(17)].map((_, i) => [hd[0] + Math.cos(i / 16 * 6.6) * h, hd[1] + Math.sin(i / 16 * 6.6) * h]));
  x.beginPath(); [[-1.06, -.22], [-.95, -.85], [-.4, -1.22], [.35, -1.2], [.9, -.8], [1.05, -.3], [1.95, -.12], [1.9, .06], [1, -.06]].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](hd[0] + q[0] * h, hd[1] + q[1] * h)); x.closePath(); x.fill();
  limb(sh, p[2], p[3], L.a); const hand = limb(sh, p[4], p[5], L.a);
  [limb(hip, p[6], p[7], L.l), limb(hip, p[8], p[9], L.l)].forEach((f) => l2([f, add(f, [.05 * s, 0])]));
  return hand;
}
function pencil([a, b], tip) { // held at the hand, tip on the paper, taller than he is
  const u = Math.atan2(b - tip[1], a - tip[0]), n = Math.hypot(a - tip[0], b - tip[1]) * 2.1, w = n * .055, P = (d, o) => [tip[0] + Math.cos(u) * d - Math.sin(u) * o, tip[1] + Math.sin(u) * d + Math.cos(u) * o];
  x.beginPath(); [P(n * .14, -w), P(n, -w), P(n, w), P(n * .14, w)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.fillStyle = INK;
  ln([tip, P(n * .14, -w), P(n, -w), P(n, w), P(n * .14, w), tip], 2.4, .8); ln([P(n * .14, -w), P(n * .14, w)], 2, .6);
}
const paper = (host, id) => { const c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true'); host.append(c); x = c.getContext('2d'); return c; };
const fit = (c) => { const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = INK; return [W, H]; };

const list = document.getElementById('list');
if (list) {
  const rows = [...list.children], c = paper(list, 'rules'), END = 17; let n = red ? END : 0, row = 0;
  const draw = () => {
    const [W] = fit(c), s = W < 700 ? 88 : 104, stop = W - (W < 700 ? 62 : 96), k = Math.min(1, n / END), X = -20 + (stop + 20) * k, tip = X + s * .5;
    x.translate(0, 60); // room above the first line for the pencil
    rows.forEach((r, i) => { sd = i * 991 + 17; const y = r.offsetTop + r.offsetHeight - 4, to = k < 1 ? tip : W; ln([...Array(25)].map((_, q) => [to * q / 24, y + Math.sin(q * 1.7 + i) * 1.6]), 3, 1.4); });
    if (!rows.length) return;
    const r = rows[row], y = r.offsetTop + r.offsetHeight - 6; sd = n * 797 + 7;
    pencil(man(k < 1 ? [...RUN[n % 4].slice(0, 4), 58, 96, ...RUN[n % 4].slice(6)] : PEN, X, y, s), [tip, y + 1]);
  };
  rows.forEach((r, i) => ['mouseenter', 'focusin'].forEach((e) => r.addEventListener(e, () => { row = i; if (red) draw(); })));
  new ResizeObserver(draw).observe(list);
  if (!red) { const t = () => { n++; if (!document.hidden) draw(); setTimeout(t, n < END ? 70 : 150); }; t(); }
} else {
  const c = paper(document.body, 'run'); let at = 0, n = 0;
  const goal = () => { const m = document.documentElement.scrollHeight - innerHeight; return m > 4 ? Math.min(1, scrollY / m) : 1; };
  const draw = () => {
    const [W, H] = fit(c), s = H * .86, g = H - 8, fin = W - s * 1.05, X = s * .5 + (fin - s * .5) * at;
    sd = 41; ln([...Array(25)].map((_, q) => [W * q / 24, g + Math.sin(q * 1.7) * 1.5]), 3, 1.2);
    sd = 97; const p = W - s * .42; ln([[p, g], [p, g - s * .95]], 2.6, 1); ln([[p, g - s * .95], [p + s * .32, g - s * .8], [p, g - s * .64]], 2.6, 1);
    sd = n * 797 + 7; man(at > .985 ? CHEER : moving ? RUN[n % 4] : STAND, X, g, s);
  };
  let moving = false, timer = 0;
  // he catches up with the reader, a frame at a time, then stops
  const step = () => { const d = goal() - at; moving = Math.abs(d) > .004; at = moving && !red ? at + Math.sign(d) * Math.min(Math.abs(d), .012 + Math.abs(d) * .3) : goal(); if (red) moving = false; n++; draw(); timer = moving ? setTimeout(step, 70) : 0; };
  const go = () => { timer ||= setTimeout(step, 30); };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { draw(); go(); }); step();
}
}
