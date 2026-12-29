// Turns every writing/*.md file into a page at /writing/<file name>/, plus the list at /writing/.
// wrangler runs this before each deploy and in `npm run dev`. Nothing it makes is committed.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { marked } from 'marked';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MONTHS = 'January February March April May June July August September October November December'.split(' ');

export function parse(file, text) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const slug = file.replace(/\.md$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const meta = {}, top = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  let body = top ? text.slice(top[0].length) : text;
  for (const l of top?.[1].split('\n') ?? []) {
    const m = l.match(/^(\w+)\s*:\s*(.*)$/);
    if (m) meta[m[1].toLowerCase()] = m[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  // no title given: use a "# Heading" on the first line, then the file name
  const h = body.match(/^\s*#\s+(.+)\n?/);
  if (h && (!meta.title || meta.title === h[1].trim())) { meta.title ||= h[1].trim(); body = body.slice(h[0].length); }
  meta.title ||= slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const d = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(meta.date ?? ''), ok = d && d[2] >= 1 && d[2] <= 12;
  return { slug, title: meta.title, body: body.trim(), sort: ok ? `${d[1]}-${d[2].padStart(2, 0)}-${(d[3] ?? '0').padStart(2, 0)}` : '', when: ok ? `${MONTHS[d[2] - 1]} ${d[1]}` : '' };
}

export function render(p) {
  // pictures sit next to the text in writing/, and one folder up from the finished page
  const html = marked.parse(p.body, { gfm: true }).replace(/(<img[^>]*? src=")(?!https?:|\/|data:)(?:\.\/)?/g, '$1../');
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return { html, blurb: plain.length > 155 ? plain.slice(0, 155).replace(/\s+\S*$/, '') + '...' : plain };
}

const shell = ({ title, blurb, path, up, cls, body }) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Mike Jiao</title>
<meta name="description" content="${esc(blurb)}">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/images/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<link rel="canonical" href="https://www.mikejiao.com${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(blurb)}"><meta property="og:url" content="https://www.mikejiao.com${path}"><meta property="og:image" content="https://www.mikejiao.com/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Reenie+Beanie&family=Gochi+Hand&family=Andika:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="${up}style.css">
</head><body class="${cls}">
${body}
<script src="/play/home.js" defer></script>
<script src="${up}man.js"></script>
</body></html>
`;

export function build(from, to) {
  const files = existsSync(from) ? readdirSync(from, { withFileTypes: true }).filter((f) => f.isFile()).map((f) => f.name) : [];
  const posts = files.filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => parse(f, readFileSync(`${from}/${f}`, 'utf8')))
    .sort((a, b) => b.sort.localeCompare(a.sort) || a.title.localeCompare(b.title));
  mkdirSync(to, { recursive: true });
  // clear what the last run made, so a deleted piece really goes away. style.css and man.js are kept
  for (const f of readdirSync(to)) if (!['style.css', 'man.js'].includes(f)) rmSync(`${to}/${f}`, { recursive: true });
  for (const f of files) if (/\.(jpe?g|png|webp|gif)$/i.test(f)) copyFileSync(`${from}/${f}`, `${to}/${f}`);
  posts.forEach((p, i) => {
    const { html, blurb } = render(p), next = posts[i + 1];
    mkdirSync(`${to}/${p.slug}`);
    writeFileSync(`${to}/${p.slug}/index.html`, shell({ title: p.title, blurb, path: `/writing/${p.slug}/`, up: '../', cls: 'piece', body: `<way-back><a href="../">more by Mike Jiao</a></way-back>
<main><h1>${esc(p.title)}</h1>
<article>${p.when ? `<p class="when">${p.when}</p>\n` : ''}${html}</article>
<p class="next">${next ? `Next: <a href="../${next.slug}/">${esc(next.title)}</a>` : '<a href="../">More by Mike Jiao</a>'}</p></main>` }));
  });
  writeFileSync(`${to}/index.html`, shell({ title: 'Writing', blurb: 'Things I wrote down.', path: '/writing/', up: './', cls: 'list', body: `<way-back><a href="/#write">Mike Jiao's home page</a></way-back>
<header><h1>Writing</h1><p>Things I wrote down.</p></header>
<ul id="list">${posts.map((p) => `<li><a href="${p.slug}/">${esc(p.title)}</a>${p.when ? `<span>${p.when}</span>` : ''}</li>`).join('\n')}</ul>` }));
  return posts;
}

if (process.argv[1] === import.meta.filename) {
  const root = `${import.meta.dirname}/../..`;
  console.log(`writing: ${build(`${root}/writing`, `${root}/public/writing`).length} published`);
}
