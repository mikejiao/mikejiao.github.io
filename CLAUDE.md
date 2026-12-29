# mikejiao.com

One Cloudflare Worker serves the flip book and every project. Pushing to `main` publishes. Other branches get a preview link if preview builds are on.

## Layout

- `public/` is served as is. `public/index.html` is the flip book. `public/<project>/index.html` is a project at `/<project>/`.
- `src/projects/<project>/index.js` is that project's backend, only if it needs one. It answers `/<project>/api/*` and must be listed in `src/projects/index.js`.
- `wrangler.jsonc` holds all settings. Its `name` must stay `mikejiao-github-io`, the name of the Cloudflare project. Databases, schedules and similar go there, not in the Cloudflare dashboard.

## Add a piece of writing

Each `writing/*.md` file becomes a page at `/writing/<file name>/`, built by `src/writing/build.mjs` on deploy. The format is in `writing/README.md`. When Mike gives you a piece (pasted, a document, a voice note), keep the words as they are, fix only clear typos and say which, show the finished page before it goes live, and never commit a draft, because the repo is public. The look is in `public/writing/style.css` and `man.js`; the other files there are generated.

## Add a project

1. Put the page in `public/<project>/`, with relative paths for its files.
2. If it needs a backend, add `src/projects/<project>/index.js` with `export default { async fetch(request, env, ctx) {} }`, list it in `src/projects/index.js`, and call it from the page as `api/...`.
3. For stored data or real-time multiplayer, use a SQLite-backed Durable Object: export its class from `src/index.js` and add its binding and migration to `wrangler.jsonc`.
4. For scheduled work, add `triggers.crons` to `wrangler.jsonc` and a `scheduled` handler in `src/index.js`.
5. List it in the playground at `/play/`: add a block to `public/play/projects.js` and a poster in the project's own style to `public/play/posters/`. Put `<script src="/play/home.js" defer></script>` at the end of the project's page for the little man who links back (options are at the top of that file).
6. Run `npm run dev` and check the page before pushing.

## Rules

- This repo is public. Never commit keys or private data. Secrets go in with `npx wrangler secret put NAME`, or under the Worker's Settings in the dashboard.
- Stay within the free plan: 100,000 backend requests a day and 10 ms of CPU per request. Plain files are free and unlimited.
- Changes to the flip book's design are shown to Mike before they go live.
