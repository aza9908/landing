#!/usr/bin/env node
/*
  Smoke check for the airl.kz site: `npm run check`.

    1. Syntax: `node --check` on the server, api/, functions/, scripts/ and the
       browser scripts in the repo root.
    2. Server: starts server.js on a free port with a temporary AIRL_DATA_DIR and
       no secrets, then checks a few pages, /api/health, the API store, security
       headers, and that private paths (isPrivatePath in server.js) answer 404.
    3. Blog: copies the blog files into a temp folder and runs
       scripts/blog/blog.js there: `render`, then `write` with BLOG_FAKE (a
       generated article, no network, no API key), then `render` again to make
       sure the output is stable.
    4. Links: every local href/src in tracked *.html files and url(...) in
       tracked *.css files must point to a file.

  Nothing in the repo is changed: the check fails if `git status` differs
  before and after.
*/
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const net = require('net');
const cp = require('child_process');

const ROOT = path.join(__dirname, '..');
const failures = [];
const fail = (msg) => { failures.push(msg); console.log(`  FAIL ${msg}`); };
const ok = (msg) => console.log(`  ok   ${msg}`);
const section = (name) => console.log(`\n${name}`);

function gitFiles(...patterns) {
  try {
    return cp.execFileSync('git', ['-C', ROOT, 'ls-files', ...patterns], { encoding: 'utf8' })
      .split('\n').filter(Boolean);
  } catch (e) { return null; }
}

function gitStatus() {
  try { return cp.execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], { encoding: 'utf8' }); }
  catch (e) { return null; }
}

// ------------------------------------------------------------------ 1. syntax

function walk(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) walk(rel, out);
    else if (e.name.endsWith('.js')) out.push(rel);
  }
  return out;
}

function checkSyntax() {
  section('Syntax (node --check)');
  const files = [
    ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.js')),
    ...walk('api'), ...walk('functions'), ...walk('scripts'),
  ];
  let bad = 0;
  for (const f of files) {
    const r = cp.spawnSync(process.execPath, ['--check', path.join(ROOT, f)], { encoding: 'utf8' });
    if (r.status !== 0) { bad++; fail(`${f}\n${(r.stderr || '').trim()}`); }
  }
  if (!bad) ok(`${files.length} files`);
}

// ------------------------------------------------------------------ 2. server

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}

function request(port, urlPath, method = 'GET', headers = {}) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port, path: urlPath, method, headers, timeout: 10000 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { if (body.length < 200000) body += c; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (e) => resolve({ status: 0, headers: {}, body: String(e.message) }));
    req.end();
  });
}

// Paths that must never be served (see PRIVATE_DIRS / PRIVATE_FILES / PRIVATE_EXT in server.js).
const PRIVATE = [
  '/server.js', '/package.json', '/package-lock.json', '/firebase.json', '/firestore.rules',
  '/AGENTS.md', '/SECURITY.md', '/.git/config', '/.github/workflows/blog-daily.yml', '/.gitignore',
  '/scripts/blog/blog.js', '/scripts/check.js', '/deploy/vps/update.sh', '/functions/index.js',
  '/i18n/bundle.en.json', '/hub-app/index.html', '/hub-server/sync.py', '/express-diagnostics/',
  '/node_modules/compression/package.json', '/data/airl.sqlite', '/%2e%2e/server.js',
  '/blog/..%2f..%2fserver.js', '/SERVER.JS',
];

// Public files the site and its workflows rely on.
const PUBLIC = [
  ['/', /<html/i], ['/blog/', /<html/i], ['/kk/', /<html/i], ['/en/', /<html/i],
  ['/landing.css', /lp-hero-bg/], ['/lp-hero-bg.webp', /./], ['/robots.txt', /./], ['/sitemap.xml', /<urlset/], ['/llms.txt', /./],
  // IndexNow key file: .github/workflows/indexnow.yml waits for it on airl.kz.
  ['/23dd6fdba3b2fc2795580228b6ffc85a.txt', /^23dd6fdba3b2fc2795580228b6ffc85a/],
];

async function checkServer() {
  section('Server (node server.js)');
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'airl-check-data-'));
  const port = await freePort();
  // A clean environment: no tokens or keys reach the server, and nothing points at live hosts.
  const env = {
    PATH: process.env.PATH, HOME: os.tmpdir(), NODE_ENV: 'test',
    PORT: String(port), AIRL_DATA_DIR: dataDir, AIRL_LEGACY_FIREBASE: '0',
    AIRL_PUBLIC_ORIGIN: `http://127.0.0.1:${port}`,
    HUB_UPSTREAM: 'http://127.0.0.1:9', LMS_UPSTREAM: 'http://127.0.0.1:9',
  };
  const child = cp.spawn(process.execPath, ['server.js'], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  child.stdout.on('data', (c) => { log += c; });
  child.stderr.on('data', (c) => { log += c; });
  const exited = new Promise((resolve) => child.on('exit', resolve));

  try {
    let up = false;
    for (let i = 0; i < 100 && child.exitCode === null; i++) {
      const r = await request(port, '/api/health');
      if (r.status) { up = true; break; }
      await new Promise((r2) => setTimeout(r2, 100));
    }
    if (!up) { fail(`server did not start\n${log.trim()}`); return; }

    const health = await request(port, '/api/health');
    let hj = {};
    try { hj = JSON.parse(health.body); } catch (e) { /* checked below */ }
    if (health.status === 200 && hj.ok === true && hj.store === true) ok('/api/health -> ok, store');
    else fail(`/api/health -> ${health.status} ${health.body.slice(0, 200)}`);

    // Opens the SQLite store and loads functions/lib (no network: legacy import is off).
    const api = await request(port, '/api/groups-public/x');
    if (api.status === 404 && /not_found/.test(api.body)) ok('/api/groups-public/x -> 404 (store opened)');
    else fail(`/api/groups-public/x -> ${api.status} ${api.body.slice(0, 200)}`);

    const unknown = await request(port, '/api/nope');
    if (unknown.status === 404) ok('/api/nope -> 404'); else fail(`/api/nope -> ${unknown.status}`);

    for (const [p, re] of PUBLIC) {
      const r = await request(port, p);
      if (r.status === 200 && re.test(r.body)) ok(`${p} -> 200`);
      else fail(`${p} -> ${r.status} (expected 200${re.source === '.' ? '' : ' matching ' + re})`);
    }

    const home = await request(port, '/');
    if (home.headers['x-content-type-options'] === 'nosniff' && home.headers['strict-transport-security']) ok('security headers on /');
    else fail('security headers missing on /');

    // The old address must send every page to the same page on airl.kz.
    for (const h of ['host', 'x-forwarded-host']) {
      const old = await request(port, '/kk/blog/?a=1', 'GET', { [h]: 'airl.magauin.kz' });
      if (old.status === 301 && old.headers.location === 'https://airl.kz/kk/blog/?a=1') ok(`airl.magauin.kz (${h}) -> 301 airl.kz`);
      else fail(`airl.magauin.kz (${h}) -> ${old.status} ${old.headers.location}`);
    }

    const admin = await request(port, '/admin');
    if (admin.status === 200 && /default-src 'none'/.test(admin.headers['content-security-policy'] || '')) ok('/admin -> strict CSP');
    else fail(`/admin -> ${admin.status}, CSP: ${admin.headers['content-security-policy']}`);

    let priv = 0;
    for (const p of PRIVATE) {
      const r = await request(port, p);
      if (r.status !== 404) { priv++; fail(`private path ${p} -> ${r.status} (expected 404)`); }
    }
    if (!priv) ok(`${PRIVATE.length} private paths -> 404`);
  } finally {
    child.kill('SIGTERM');
    await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
    if (child.exitCode === null) child.kill('SIGKILL');
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
}

// ------------------------------------------------------------------ 3. blog

// An article that passes the checks in blog.js (length, lists, tip, no links or prices).
function fakeArticle(lang) {
  const w = { ru: 'проверка', kk: 'тексеру', en: 'check' }[lang];
  const para = (n) => Array.from({ length: n }, (_, i) => `${w}${i % 7 ? '' : '.'}`).join(' ').replace(/\.$/, '') + '.';
  const sections = Array.from({ length: 5 }, (_, i) => ({
    heading: `${w} ${i + 1}`,
    blocks: [
      { type: 'p', text: para(120), items: [] },
      i === 1 ? { type: 'ul', text: '', items: [para(5), para(5), para(5)] }
        : i === 2 ? { type: 'tip', text: `**${w}** ${para(20)}`, items: [] }
          : { type: 'p', text: para(20), items: [] },
    ],
  }));
  return {
    slug: 'harness-smoke-article', title: `${w} smoke`, rubric: 'Гайд', tags: [w],
    description: (para(30)).slice(0, 150),
    lead: para(30), takeaway: para(20),
    tldr: [1, 2, 3].map((n) => ({ value: `${n}x`, label: w })),
    sections,
  };
}

function runBlog(dir, args, extraEnv) {
  const env = { PATH: process.env.PATH, HOME: os.tmpdir(), ...extraEnv };   // no ANTHROPIC_API_KEY, no GITHUB_OUTPUT
  return cp.spawnSync(process.execPath, [path.join(dir, 'scripts/blog/blog.js'), ...args], { cwd: dir, env, encoding: 'utf8' });
}

function snapshot(dir, rels) {
  const out = {};
  const add = (rel) => {
    const abs = path.join(dir, rel);
    if (!fs.existsSync(abs)) return;
    if (fs.statSync(abs).isDirectory()) for (const f of fs.readdirSync(abs)) add(path.join(rel, f));
    else out[rel] = fs.readFileSync(abs, 'utf8');
  };
  rels.forEach(add);
  return out;
}

function checkBlog() {
  section('Blog generator (scripts/blog/blog.js in a temp copy)');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airl-check-blog-'));
  const OUT = ['blog', 'kk/blog', 'en/blog', 'scripts/blog/articles', 'sitemap.xml', 'llms.txt'];
  try {
    for (const rel of ['blog', 'kk/blog', 'en/blog', 'scripts/blog', 'sitemap.xml', 'llms.txt']) {
      fs.cpSync(path.join(ROOT, rel), path.join(dir, rel), { recursive: true });
    }
    fs.rmSync(path.join(dir, 'scripts/blog/draft.json'), { force: true });   // a saved paid draft would be "finished" instead

    let r = runBlog(dir, ['render']);
    if (r.status === 0) ok('render'); else { fail(`render exited ${r.status}\n${r.stdout}${r.stderr}`); return; }

    const fake = path.join(dir, 'fake.json');
    fs.writeFileSync(fake, JSON.stringify([fakeArticle('ru'), fakeArticle('kk'), fakeArticle('en')]));
    r = runBlog(dir, ['write'], { BLOG_FAKE: fake, BLOG_FORCE: '1', BLOG_TOPIC: 'harness smoke' });
    if (r.status !== 0) { fail(`write (BLOG_FAKE) exited ${r.status}\n${r.stdout}${r.stderr}`); return; }
    const articles = fs.readdirSync(path.join(dir, 'scripts/blog/articles'));
    const json = articles.find((f) => f.startsWith('harness-smoke-article'));
    if (!json) { fail(`write did not save the article (found: ${articles.join(', ')})`); return; }
    const slug = json.replace(/\.json$/, '');
    const pages = [`blog/${slug}.html`, `kk/blog/${slug}.html`, `en/blog/${slug}.html`, `blog/cover-${slug}.svg`];
    const missing = pages.filter((p) => !fs.existsSync(path.join(dir, p)));
    if (missing.length) fail(`write did not render: ${missing.join(', ')}`); else ok(`write (BLOG_FAKE) -> ${slug} in ru, kk, en`);
    const url = `https://airl.kz/blog/${slug}`;
    for (const f of ['sitemap.xml', 'llms.txt']) {
      if (fs.readFileSync(path.join(dir, f), 'utf8').includes(url)) ok(`${f} lists the article`); else fail(`${f} does not list ${url}`);
    }
    if (fs.readFileSync(path.join(dir, 'blog/index.html'), 'utf8').includes(slug)) ok('blog/index.html links the article');
    else fail('blog/index.html does not link the article');

    const before = snapshot(dir, OUT);
    r = runBlog(dir, ['render']);
    const after = snapshot(dir, OUT);
    const changed = Object.keys({ ...before, ...after }).filter((k) => before[k] !== after[k]);
    if (r.status !== 0) fail(`second render exited ${r.status}\n${r.stderr}`);
    else if (changed.length) fail(`render is not stable, changed: ${changed.join(', ')}`);
    else ok('second render changes nothing');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ------------------------------------------------------------------ 4. links

// Local URLs that pages reference but the repo does not have. Remove an entry
// once the file is added or the reference is dropped. Do not add new ones to
// silence a real broken link.
const KNOWN_MISSING = new Set([
  '/internal-tasks.js',   // <script> in index.html, kk/, en/ and some blog pages; the file was never committed
]);
// Served by server.js itself, not from files.
const PROXIED = /^\/(api|lms|airl-hub|airl-1[cс]-hub)(\/|$)/i;

function checkLinks() {
  section('Internal links in *.html');
  const files = gitFiles('*.html');
  if (!files) { ok('skipped (no git)'); return; }
  let count = 0, bad = 0;
  for (const f of files) {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const seen = new Set();
    for (const m of html.matchAll(/\s(?:href|src)\s*=\s*["']([^"'<>\s]*)["']/gi)) {
      const raw = m[1];
      // skip external links, anchors and URLs built in scripts
      if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw) || /[{}$+]/.test(raw)) continue;
      const u = raw.split('#')[0].split('?')[0];
      if (!u || seen.has(u)) continue;
      seen.add(u);
      let p = u.startsWith('/') ? u : path.posix.join('/', path.posix.dirname(f), u);
      try { p = decodeURIComponent(p); } catch (e) { /* keep as is */ }
      if (PROXIED.test(p) || KNOWN_MISSING.has(p)) continue;
      count++;
      const abs = path.join(ROOT, p);
      // serve-handler: /x -> x, x.html or x/index.html; /x/ -> x/index.html
      const cands = p.endsWith('/') ? [path.join(abs, 'index.html')] : [abs, abs + '.html', path.join(abs, 'index.html')];
      if (!cands.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) { bad++; fail(`${f}: ${raw}`); }
    }
  }
  if (!bad) ok(`${count} links in ${files.length} pages`);

  section('url(...) in *.css');
  const css = gitFiles('*.css') || [];
  let cssCount = 0, cssBad = 0;
  for (const f of css) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      const raw = m[1].trim();
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw)) continue;
      const u = raw.split('#')[0].split('?')[0];
      const p = u.startsWith('/') ? u : path.posix.join('/', path.posix.dirname(f), u);
      cssCount++;
      const abs = path.join(ROOT, decodeURIComponent(p));
      if (!(fs.existsSync(abs) && fs.statSync(abs).isFile())) { cssBad++; fail(`${f}: url(${raw})`); }
    }
  }
  if (!cssBad) ok(`${cssCount} urls in ${css.length} stylesheets`);
}

// Search engines must see one organization and one site across the three homepages.
function checkHomeIdentity() {
  section('Homepage identity and language links');
  const origin = 'https://airl.kz/';
  const homes = { ru: '', kk: 'kk/', en: 'en/' };
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const [lang, prefix] of Object.entries(homes)) {
    const file = prefix + 'index.html';
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const url = origin + prefix;
    const graphs = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(match => JSON.parse(match[1])['@graph'] || []);
    const org = graphs.find(node => node['@id'] === origin + '#organization');
    const site = graphs.find(node => node['@id'] === origin + '#website');
    const pages = graphs.filter(node => node['@type'] === 'WebPage');
    const page = pages[0];
    if (!org || !site || site.name !== org.name || site.alternateName !== 'AIRL' ||
        site.url !== origin || site.publisher?.['@id'] !== org['@id'] ||
        org.sameAs?.includes(org.location?.hasMap)) {
      fail(file + ': check AIRL identity, publisher and venue');
    }
    if (pages.length !== 1 || page.url !== url || page.inLanguage !== lang ||
        page.mainEntity?.['@id'] !== org?.['@id'] || page.isPartOf?.['@id'] !== site?.['@id'] ||
        !html.includes('<title>' + page.name + '</title>') ||
        !html.includes('<link rel="canonical" href="' + url + '"') ||
        !sitemap.includes('<loc>' + url + '</loc>')) {
      fail(file + ': homepage metadata does not match the page URL, title or language');
    }
    for (const [code, target] of Object.entries(homes)) {
      if (!html.includes('hreflang="' + code + '" href="' + origin + target + '"'))
        fail(file + ': missing language link to ' + code);
    }
  }
}

// ------------------------------------------------------------------ main

(async () => {
  const statusBefore = gitStatus();
  checkSyntax();
  checkHomeIdentity();
  await checkServer();
  checkBlog();
  checkLinks();
  const statusAfter = gitStatus();
  if (statusBefore !== null && statusBefore !== statusAfter) {
    fail(`the check changed files in the repo:\n${statusAfter}`);
  }
  if (failures.length) {
    console.log(`\ncheck failed: ${failures.length} problem(s)`);
    process.exit(1);
  }
  console.log('\ncheck passed');
})().catch((e) => { console.error(e); process.exit(1); });
