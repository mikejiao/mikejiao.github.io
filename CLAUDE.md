# mikejiao.com

One Cloudflare Worker serves the flip book and every project. Pushing to `main` publishes. Other branches get a preview link if preview builds are on.

## Layout

- `public/` is served as is. `public/index.html` is the flip book. `public/<project>/index.html` is a project at `/<project>/`.
- `src/projects/<project>/index.js` is that project's backend, only if it needs one. It answers `/<project>/api/*` and must be listed in `src/projects/index.js`.
- `wrangler.jsonc` holds all settings. Its `name` must stay `mikejiao-github-io`, the name of the Cloudflare project. Databases, schedules and similar go there, not in the Cloudflare dashboard.

## The flip book

Everything is drawn in colored pencil by code, in time with the music. `film.js` holds the pages, `people.js` the characters, `land.js` the map, `pencil.js` the strokes and paper, `art/` Mike's photos redrawn by code (`art.js` lists them), `book.js` the page turns and buttons, `band.js` the music player, `music/` one recording per page, and `side.js` the way back on side pages. `TIME` in `film.js` ties each page's drawing to beats of its music, so change them together.

The earlier stick figure version is commit `a2d8e37`. To bring it back, restore that commit's `public/` folder and push: `git rm -rq public && git checkout a2d8e37 -- public`. Its files are deliberately not on the site.

## Add a project

1. Put the page in `public/<project>/`, with relative paths for its files.
2. If it needs a backend, add `src/projects/<project>/index.js` with `export default { async fetch(request, env, ctx) {} }`, list it in `src/projects/index.js`, and call it from the page as `api/...`.
3. For stored data or real-time multiplayer, use a SQLite-backed Durable Object: export its class from `src/index.js` and add its binding and migration to `wrangler.jsonc`.
4. For scheduled work, add `triggers.crons` to `wrangler.jsonc` and a `scheduled` handler in `src/index.js`.
5. List it in the playground at `/play/`: add a block to `public/play/projects.js` (notes at its top), a picture in `public/play/art/` and its name in `public/play/art.js`. The page has places for two projects; a third needs a new spot in `lay()` in `public/play/play.js`. For the way back and the music button on a project's page, load `pencil.js`, `people.js`, `band.js` and `side.js` and call `Side.over(...)`, as `public/dandelion/index.html` does.
6. Run `npm run dev` and check the page before pushing.

## Rules

- This repo is public. Never commit keys or private data. Secrets go in with `npx wrangler secret put NAME`, or under the Worker's Settings in the dashboard.
- Stay within the free plan: 100,000 backend requests a day and 10 ms of CPU per request. Plain files are free and unlimited.
- Changes to the flip book's design are shown to Mike before they go live.
