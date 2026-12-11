# AGENTS.md

airl.kz, the site of AI Research Labs (AIRL). Static HTML pages in ru (root), kk/ and en/,
served by a small Node server (`server.js`) that also runs the site API (`api/`, SQLite) and
proxies the internal hub (`/airl-hub/`) and the LMS (`/lms/`). Comments in the code are mostly Russian.

## Stack and layout

- Node 22 (`engines` in package.json), CommonJS, no build step for the site itself. Deps: serve-handler, compression, exceljs.
- `server.js`: static files from the repo root, security headers, hub and LMS proxies, private-path filter.
- `api/`: `/api/*` (leads, diagnostics, panel). Stores data in `AIRL_DATA_DIR` (node:sqlite + files); without it the API answers 501 and stores nothing.
- `functions/`: legacy Firebase Cloud Functions. `api/` still requires `functions/lib/*` and `functions/agents/*`, so do not delete them.
- `index.html` + `assets/index-*.js`: home page, a prebuilt Vue bundle (no sources in the repo). Patch with `scripts/patch-bundle.js`.
- `kk/`, `en/`: hand-maintained translations of the ru pages. Rules: `i18n/README.md`, terms: `i18n/GLOSSARY.md`.
- `blog/`, `kk/blog/`, `en/blog/`: blog pages. `scripts/blog/blog.js` writes daily articles from `scripts/blog/articles/*.json`.
- `admin.html`, `stats.html`: password panel (strict CSP is added in server.js).
- `deploy/vps/`: scripts that run on the production server. `hub-server/`, `express-diagnostics/`: separate tools, not served.

## Commands

```sh
npm ci                  # install (uses package-lock.json)
npm run check           # run before every commit (see below)
AIRL_DATA_DIR=$(mktemp -d) AIRL_LEGACY_FIREBASE=0 PORT=8080 npm start   # local server on :8080
node scripts/blog/blog.js render   # rebuild blog pages, blog index, sitemap.xml and llms.txt blog parts
node scripts/build-i18n.js         # after changing the home bundle: rebuild assets/index-*.kk.js / .en.js
```

There is no lint, typecheck or unit test suite. `npm run check` (`scripts/check.js`) is the gate:
- `node --check` on server.js, api/, functions/, scripts/ and root *.js;
- starts server.js on a free port with a temp `AIRL_DATA_DIR` and no secrets, checks pages, `/api/health`,
  the SQLite store, security headers, and that private paths return 404;
- runs the blog generator in a temp copy (render, `write` with `BLOG_FAKE`, render again);
- checks every local href/src in tracked HTML and url(...) in tracked CSS;
- fails if it changed any file in the repo.
CI runs it on every PR and push to main (`.github/workflows/checks.yml`).

## Deploy (read this before pushing)

- **A push to `main` is a production deploy.** The VPS pulls `main` every minute (`deploy/vps/update.sh`)
  and the change is live in about a minute. Changes to server.js, api/, functions/, hub-app/, hub-login.html
  or package*.json also restart the container; package*.json changes run `npm ci --omit=dev` there.
- Work on a branch and open a PR. Never push to `main` directly.
- **Rebase before you push**: `.github/workflows/blog-daily.yml` pushes a new article to `main` every day
  at 02:47 UTC (and `mirror-airl-tasks.yml` pushes when run). `git fetch origin && git rebase origin/main`.
- `indexnow.yml` pings search engines on pushes to main that touch *.html, sitemap.xml or llms.txt.

## Private paths

Everything in the repo root is served unless `isPrivatePath()` in server.js blocks it: top dirs
`node_modules deploy functions scripts i18n api express-diagnostics hub-server hub-app data`,
files `server.js package.json package-lock.json firestore.rules firebase.json`, any dotfile or dot dir
(except `.well-known`), and extensions `md py sh sqlite db bak log env key pem map lock yml yaml rules ini conf`.
- A new server-only file must live in one of those dirs or use one of those extensions. Otherwise it is public.
- If you add a private dir or file, add it to `PRIVATE` in scripts/check.js too.
- `23dd6fdba3b2fc2795580228b6ffc85a.txt` is the public IndexNow key. Keep it served.

## Generated files: do not hand-edit

- `assets/index-*.kk.js`, `assets/index-*.en.js`: from `scripts/build-i18n.js` and `i18n/bundle.*.json`.
- Blog articles that have a `scripts/blog/articles/<slug>.json`: their `blog/<slug>.html`, `kk/blog/<slug>.html`,
  `en/blog/<slug>.html` and `cover-<slug>.svg`. Edit the JSON, then `node scripts/blog/blog.js render`.
- The `blog:auto` blocks in `blog/index.html` (and kk/en), the blog block of `sitemap.xml`, the blog list in
  `llms.txt`: rewritten by blog.js on every render. The rest of these files is edited by hand.
- `airl-tasks/`: mirrored from airl-tasks.web.app by `scripts/mirror-airl-tasks.py` (workflow `mirror-airl-tasks.yml`).
- `scripts/blog/draft.json`: a paid draft the blog bot saves when a run fails. Leave it for the next run.

## Conventions

- Cache busting: pages load CSS/JS with `?v=N`. Bump N when a change must reach browsers at once.
- A text change on a ru page needs the same change in `kk/` and `en/` (see i18n/README.md).
- Images: prefer WebP/JPEG; check the size before committing large media.

## Do not

- Push to `main`, force-push, or trigger workflows (blog-daily, mirror-airl-tasks, indexnow) without the owner.
- Run `firebase deploy`, anything in `deploy/vps/`, or ssh to the server.
- Commit secrets. Keys live in `/etc/airl-landing.env` on the VPS and in GitHub Actions secrets
  (`ANTHROPIC_API_KEY` for the blog). Never put tokens in HTML or JS.
- Run the server locally with production env vars, or without `AIRL_LEGACY_FIREBASE=0`: the API may read the old
  Firebase backend, and the hub/LMS proxies talk to live hosts by default.
- Run `node scripts/blog/blog.js write` in the repo without `BLOG_FAKE`: it calls the paid Claude API.
- Run `scripts/indexnow.js` or `api/backup.js` against production.
