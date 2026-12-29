/* The way back, shared by every page beside the flip book.

   On a page of Mike's own (playground, writing), put a normal link inside <way-back>:
     <way-back><a href="/#play">Mike Jiao's home page</a></way-back>
     <script src="/play/home.js" defer></script>
   On a project page, the script line is enough. It adds a link to the playground by itself.
   The little man runs off to the left with the link in tow. It sits in the top left corner.

   Set the line color with data-color="#fff" on the script tag, or color on <way-back> in CSS.
   data-in="#ui" on the script tag puts it inside that element, so it can move and fade with it.
   A link such as /#play opens the book on that page for people who came from the book. Everyone else gets the cover. */
(() => {
  const me = document.currentScript, red = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!document.querySelector('link[href*="Gochi+Hand"]')) {
    const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Gochi+Hand&display=swap'; document.head.append(f);
  }
  // the flip book's little man, running left. Angles: 0 = down, 90 = right, 180 = up. The last two of each are the arm on the rope
  const RUN = [[-32, -88, 66, -8, 48, 128], [8, -60, 30, -30, 10, 95], [66, -8, -32, -88, -62, 25], [30, -30, 8, -60, -20, 60]];
  const s = 58, D = (a, r) => [-Math.sin(a * Math.PI / 180) * r * s, Math.cos(a * Math.PI / 180) * r * s], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const path = (pts) => 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
  const frame = (p, i) => {
    const hip = [27, 32 + (i % 2) * 1.5], nk = add(hip, D(169, .31)), sh = add(hip, D(169, .27)), hd = add(nk, D(172, .135)), r = .085 * s;
    const limb = (o, a, b, l) => { const e = add(o, D(a, l)); return path([o, e, add(e, D(b, l))]); };
    const cap = [[-1.06, -.22], [-.95, -.85], [-.4, -1.22], [.35, -1.2], [.9, -.8], [1.05, -.3], [1.95, -.12], [1.9, .06], [1, -.06]].map(([u, v]) => [hd[0] - u * r, hd[1] + v * r]);
    // his back arm holds the rope, which ends at the flag
    const hand = add(sh, [11, 5 + (i % 2)]);
    return `<g><path d="${path([hip, nk])}${limb(sh, p[4], p[5], .16)}${limb(hip, p[0], p[1], .21)}${limb(hip, p[2], p[3], .21)}${path([sh, hand])}M${hand}Q48 ${27 - i % 2 * 2} 58 24"/><circle cx="${hd[0]}" cy="${hd[1]}" r="${r}"/><path d="${path(cap)}Z" fill="currentColor"/></g>`;
  };
  const CSS = `:host{display:block;position:absolute;z-index:2147483000;top:14px;left:14px}
    a{display:flex;align-items:center;width:max-content;max-width:calc(100vw - 28px);color:inherit;text-decoration:none;font:clamp(18px,5.9vw,25px)/1 "Gochi Hand",cursive;white-space:nowrap;-webkit-tap-highlight-color:transparent}
    .man{flex:none;width:58px;height:62px;overflow:visible;margin-right:-1px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
    .man g{display:none}.man g.on{display:block}
    .flag{position:relative;padding:12px 30px 13px 15px;color:#2b1fd1}
    .flag svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .flag path{fill:#fff;stroke:var(--line);stroke-width:2.6;stroke-linejoin:round;vector-effect:non-scaling-stroke}
    .flag span{position:relative}
    a:hover span,a:focus-visible span{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
    a:focus-visible{outline:4px solid #ff4fa0;outline-offset:4px}
    @media print{:host{display:none}}`;
  const FLAG = ['M0 3Q25 -3 50 2T100 1L95 20L100 38Q75 43 50 38T0 39Z', 'M0 1Q25 5 50 1T100 3L95 21L100 40Q75 36 50 40T0 37Z'];

  // people who came here from the book go back to the page they left
  const home = (a) => {
    const u = new URL(a.href);
    if (!u.hash) return u.href;
    let from = false;
    try {
      const r = document.referrer && new URL(document.referrer), same = r && r.origin === location.origin && r.pathname.replace('index.html', '') === u.pathname.replace('index.html', '');
      if (same) sessionStorage.fromBook = 1;
      from = same || sessionStorage.fromBook;
    } catch {}
    if (!from) u.hash = '';
    return u.href.replace(/#$/, '');
  };

  customElements.define('way-back', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const link = this.querySelector('a'), root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style><a><svg class="man" viewBox="0 0 58 62" aria-hidden="true">${RUN.map(frame).join('')}</svg><span class="flag"><svg viewBox="0 0 100 41" preserveAspectRatio="none" aria-hidden="true"><path/></svg><span></span></span></a>`;
      const a = root.querySelector('a'), men = [...root.querySelectorAll('g')], flag = root.querySelector('.flag path');
      a.href = home(link); a.querySelector('.flag>span').textContent = `\u2190 ${link.textContent}`; a.setAttribute('aria-label', `Back to ${link.textContent}`);
      a.style.setProperty('--line', getComputedStyle(this).color);
      let n = 0, on = false, timer = 0;
      const draw = () => { men.forEach((m, i) => m.classList.toggle('on', i === n % 4)); flag.setAttribute('d', FLAG[(n >> 1) % 2]); };
      const run = () => { n++; draw(); timer = on || n % 4 ? setTimeout(run, 85) : 0; };
      draw();
      if (red) return;
      ['mouseenter', 'focus'].forEach((e) => a.addEventListener(e, () => { on = true; timer ||= setTimeout(run, 0); }));
      ['mouseleave', 'blur'].forEach((e) => a.addEventListener(e, () => { on = false; }));
      // he runs in once, so the eye finds him
      // only as far as there is room, so a phone page never gets wider
      const far = Math.max(0, Math.min(16, (document.documentElement.clientWidth - a.getBoundingClientRect().right - 8) / 9));
      let x = 9; const come = () => { x--; n++; draw(); a.style.translate = x ? `${x * far}px` : ''; if (x) setTimeout(come, 70); };
      come();
    }
  });

  if (!document.querySelector('way-back')) {
    const w = document.createElement('way-back'), a = document.createElement('a');
    a.href = new URL('./', me.src).href; a.textContent = 'more by Mike Jiao'; w.append(a);
    w.style.color = me.dataset.color || '#2b1fd1';
    (me.dataset.in && document.querySelector(me.dataset.in) || document.body).append(w);
  }
})();
