// Сервер лендинга airl.kz.
// Раздаёт статические файлы так же, как раньше это делал `serve .`,
// и дополнительно проксирует внутренний хаб /airl-hub/ на сервер AIRL.
// Данные хаба в этом репозитории не хранятся: они лежат на сервере и
// отдаются только после ввода логина и пароля (проверяет сам сервер).
// Форма входа — hub-login.html.
// Исходящие запросы сайта (Telegram, Anthropic, хаб, LMS). По умолчанию Node
// перебирает адреса хоста (IPv6 и IPv4) и даёт каждому всего 250 мс на соединение.
// С сервера в Казахстане IPv4 до зарубежных API иногда не укладывается, а IPv6 там
// нет — запрос падал с ETIMEDOUT. Берём IPv4 первым и даём на соединение 5 секунд.
require('dns').setDefaultResultOrder('ipv4first');
require('net').setDefaultAutoSelectFamilyAttemptTimeout(5000);
const http = require('http');
const https = require('https');
const { promisify } = require('util');
const handler = require('serve-handler');
const compress = promisify(require('compression')());

const PORT = process.env.PORT || 8080;
const HUB_UPSTREAM = new URL(process.env.HUB_UPSTREAM || 'https://server.airl.kz');
const HUB_PATH = '/airl-hub/';
const UP_PATH = '/airl-1c-hub/';   // путь хаба на сервере AIRL (исторический)
// латинская c/C и кириллическая с/С в адресе — все варианты ведут в хаб
const HUB_RE = /^\/airl-(1[cCсС]-)?hub(\/.*)?$/i;   // и прежний адрес /airl-1c-hub/ — он перенаправляется
const PASS_HEADERS = ['content-type', 'content-length', 'last-modified', 'etag', 'content-disposition'];

function hubPath(url) {
  let path;
  try { path = decodeURIComponent(url.split('?')[0]); } catch (e) { return null; }
  return HUB_RE.test(path) ? path : null;
}

const fs = require('fs');
const path_ = require('path');
const LOGIN_HTML = fs.readFileSync(path_.join(__dirname, 'hub-login.html'), 'utf8');
// Интерфейс хаба (без данных) лежит в hub-app/ и отдаётся только после входа;
// сами данные (data.json) каждый раз берутся с сервера AIRL.
const HUB_APP = {
  '': ['text/html; charset=utf-8', fs.readFileSync(path_.join(__dirname, 'hub-app', 'index.html'))],
  'chart.umd.js': ['text/javascript; charset=utf-8', fs.readFileSync(path_.join(__dirname, 'hub-app', 'chart.umd.js'))],
};
const NO_STORE = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
// Сессия хаба: в cookie лежат введённые логин и пароль (как при обычной
// HTTP-авторизации браузер шлёт их с каждым запросом). Cookie недоступна
// скриптам (HttpOnly), передаётся только по HTTPS и только на адреса хаба.
// Имя __session — единственное, которое гарантированно пропускает хостинг Firebase.
const COOKIE = '__session';
const COOKIE_ATTRS = `Path=${HUB_PATH}; HttpOnly; Secure; SameSite=Strict`;
const SESSION_SECONDS = 90 * 24 * 3600;   // вход помнится 90 дней и продлевается при каждом открытии хаба

// ── Сессия хаба зашифрована ─────────────────────────────────────────────────
// Раньше в cookie лежали логин и пароль в base64: кто увидел cookie, тот узнал
// пароль. Теперь в cookie — шифротекст AES-256-GCM: без ключа сервера из неё
// нельзя ни прочитать пароль, ни подделать сессию, ни продлить её срок.
// Ключ: AIRL_SESSION_SECRET из env-файла, иначе файл session.key в папке данных
// (создаётся сам), иначе случайный на время жизни процесса.
const crypto = require('crypto');
const SESSION_KEY = (() => {
  if (process.env.AIRL_SESSION_SECRET && process.env.AIRL_SESSION_SECRET.length >= 32) {
    return crypto.createHash('sha256').update(process.env.AIRL_SESSION_SECRET).digest();
  }
  const dir = process.env.AIRL_DATA_DIR;
  if (dir) {
    const file = path_.join(dir, 'session.key');
    try {
      const k = fs.readFileSync(file);
      if (k.length === 32) return k;
    } catch (e) { /* ключа ещё нет */ }
    try {
      const k = crypto.randomBytes(32);
      fs.writeFileSync(file, k, { mode: 0o600, flag: 'wx' });
      return k;
    } catch (e) {
      try { const k = fs.readFileSync(file); if (k.length === 32) return k; } catch (e2) { /* ниже */ }
    }
  }
  return crypto.randomBytes(32);
})();

function sealSession(basic) {   // basic — «Basic xxx»
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', SESSION_KEY, iv);
  const body = JSON.stringify({ a: basic.slice(6), e: Date.now() + SESSION_SECONDS * 1000 });
  const enc = Buffer.concat([c.update(body, 'utf8'), c.final()]);
  return 'v2.' + Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
}

function openSession(v) {
  try {
    const raw = Buffer.from(v.slice(3), 'base64url');
    if (raw.length < 29) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', SESSION_KEY, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    const s = JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
    if (!s || typeof s.a !== 'string' || !(s.e > Date.now())) return null;
    return 'Basic ' + s.a;
  } catch (e) { return null; }
}

function sessionCookie(basic) {
  return `${COOKIE}=${sealSession(basic)}; Max-Age=${SESSION_SECONDS}; ${COOKIE_ATTRS}`;
}

function hubAuth(req) {
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)__session=([A-Za-z0-9+/=_.-]+)/);
  if (!m) return null;
  if (m[1].startsWith('v2.')) return openSession(m[1]);
  // Старая cookie (логин:пароль в base64) ещё принимается, чтобы никого не
  // разлогинить; при следующем открытии хаба она заменяется зашифрованной.
  // Выключить приём старых cookie: AIRL_HUB_LEGACY_COOKIE=off.
  if (process.env.AIRL_HUB_LEGACY_COOKIE === 'off') return null;
  return /^[A-Za-z0-9+/=]+$/.test(m[1]) ? 'Basic ' + m[1] : null;
}

// ── Защита входа в хаб от перебора паролей ─────────────────────────────────
// Считаются только неудачные попытки: с одного IP — 10 за 15 минут,
// на один логин — 30 за час (с любых IP), на весь хаб — 300 за час.
const loginFails = new Map();
function failsIn(key, windowMs) {
  const now = Date.now();
  const arr = (loginFails.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length) loginFails.set(key, arr); else loginFails.delete(key);
  return arr;
}
const LOGIN_LIMITS = [['ip', 10, 15 * 60000], ['user', 30, 3600000], ['all', 300, 3600000]];
function loginKeys(req, user) {
  return { ip: 'ip:' + clientIp(req), user: 'user:' + user, all: 'all' };
}
function loginBlocked(req, user) {
  const k = loginKeys(req, user);
  return LOGIN_LIMITS.some(([n, max, win]) => failsIn(k[n], win).length >= max);
}
function loginFailed(req, user) {
  const k = loginKeys(req, user);
  for (const [n, , win] of LOGIN_LIMITS) {
    const arr = failsIn(k[n], win);
    arr.push(Date.now());
    loginFails.set(k[n], arr);
  }
}
setInterval(() => { for (const k of [...loginFails.keys()]) failsIn(k, 3600000); }, 600000).unref();

// nginx перед контейнером всегда ставит X-Real-IP; без nginx — адрес сокета.
function clientIp(req) {
  return String(req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown');
}

function loginPage(res, status, error, extra, user) {
  // введённый логин возвращаем в поле, чтобы после ошибки не набирать его заново
  const safe = String(user || '').replace(/[^a-z0-9._-]/g, '').slice(0, 31);
  const html = LOGIN_HTML.replace('<!--ERROR-->', error ? `<p class="err" role="alert">${error}</p>` : '')
    .replace('name="username"', `name="username" value="${safe}"`);
  res.writeHead(status, { ...NO_STORE, 'Content-Type': 'text/html; charset=utf-8', ...extra });
  res.end(html);
}

function upstream(method, path, auth, cb, body) {
  const headers = { host: HUB_UPSTREAM.host, accept: '*/*', 'x-airl-hub': 'landing-proxy' };
  if (auth) headers.authorization = auth;
  if (body) { headers['content-type'] = 'application/json'; headers['content-length'] = Buffer.byteLength(body); }
  const lib = HUB_UPSTREAM.protocol === 'http:' ? http : https;
  const up = lib.request({
    protocol: HUB_UPSTREAM.protocol, hostname: HUB_UPSTREAM.hostname, port: HUB_UPSTREAM.port || undefined,
    method, path: encodeURI(path), headers, timeout: body ? 290000 : 20000,   // ответ агента в чате идёт дольше
  }, (r) => cb(null, r));
  up.on('timeout', () => up.destroy(new Error('timeout')));
  up.on('error', (e) => cb(e));
  up.end(body || undefined);
}

// Чат с агентами: единственное место, где хаб принимает данные от пользователя.
// Только JSON и только с этой страницы (cookie SameSite=Strict + проверка типа содержимого).
let kpUploads = 0;
function hubApiPost(req, res, path, auth) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) { res.writeHead(415, NO_STORE); return res.end(); }
  // обычные сообщения — до 20 КБ; файл ТЗ для агента КП — до 10 МБ (в JSON он занимает на треть больше)
  const isKp = path === HUB_PATH + 'api/kp';
  const limit = isKp ? 15 * 1024 * 1024 : 20000;
  // Не больше трёх загрузок ТЗ одновременно: каждая держит в памяти до 15 МБ.
  if (isKp) {
    if (kpUploads >= 3) { res.writeHead(503, { ...NO_STORE, 'Retry-After': '30' }); return res.end(); }
    kpUploads++;
    res.on('close', () => { kpUploads--; });
  }
  const chunks = [];
  let size = 0, big = false;
  req.on('data', (c) => {
    size += c.length;
    if (size > limit) { if (!big) { big = true; res.writeHead(413, NO_STORE); res.end(); req.destroy(); } return; }
    chunks.push(c);
  });
  req.on('end', () => {
    if (big) return;
    upstream('POST', UP_PATH + path.slice(HUB_PATH.length), auth, (err, r) => {
      if (err) return unavailable(res);
      const out = { ...NO_STORE };
      for (const h of PASS_HEADERS) if (r.headers[h]) out[h] = r.headers[h];
      res.writeHead(r.statusCode === 401 ? 403 : r.statusCode, out);
      r.pipe(res);
    }, size ? Buffer.concat(chunks) : '{}');
  });
}

function unavailable(res) {
  if (res.headersSent) return res.end();
  res.writeHead(502, { ...NO_STORE, 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Хаб временно недоступен');
}

// Набор в русской или казахской раскладке → те же клавиши в латинской (ЙЦУКЕН → QWERTY).
// Казахская раскладка ставит буквы на цифровой ряд: ә і ң ғ ү ұ қ ө һ → 2 3 4 5 8 9 0 - =.
const LAYOUT = (() => {
  const ru = 'йцукенгшщзхъфывапролджэячсмитьбюёЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮЁ';
  const en = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`QWERTYUIOP{}ASDFGHJKL:\"ZXCVBNM<>~";
  const m = {};
  [...ru].forEach((c, i) => { m[c] = en[i]; });
  Object.assign(m, { 'ә': '2', 'і': '3', 'ң': '4', 'ғ': '5', 'ү': '8', 'ұ': '9', 'қ': '0', 'ө': '-', 'һ': '=' });
  return m;
})();
const CYR = /[\u0400-\u04FF]/;
const fixLayout = (t) => [...t].map((c) => LAYOUT[c] || c).join('');
const invertCase = (t) => [...t].map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('');

function loginVariants(user, pass) {
  const users = [user.trim().toLowerCase()];
  if (CYR.test(user)) users.push(fixLayout(user.trim()).toLowerCase());
  const p = pass.trim() || pass, base = [pass, p];
  if (CYR.test(p)) base.push(fixLayout(p));
  const out = [];
  for (const u of users) for (const b of base) for (const v of [b, invertCase(b)]) {   // invertCase — нажатый Caps Lock
    const k = u + '\n' + v;
    if (u && v && !u.includes(':') && !out.some((o) => o.k === k)) out.push({ k, u, v });
  }
  return out.slice(0, 8);
}

function hubLogin(req, res) {
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => {
    const f = new URLSearchParams(body);
    const rawUser = f.get('username') || '', pass = f.get('password') || '';
    const shown = rawUser.trim().toLowerCase();
    if (!rawUser.trim() || !pass) return loginPage(res, 401, 'Введите логин и пароль.', null, shown);
    if (rawUser.length > 64 || pass.length > 256) return loginPage(res, 401, 'Неверный логин или пароль.', null, '');
    const who = shown.slice(0, 64);
    if (loginBlocked(req, who)) {
      return setTimeout(() => loginPage(res, 429, 'Слишком много неудачных попыток входа. Подождите 15 минут и попробуйте снова.',
        { 'Retry-After': '900' }, shown), 1200);
    }
    // Пароль проверяет сервер AIRL. Здесь только пробуем частые опечатки ввода по очереди:
    // заглавная буква в логине, пробел по краям, русская или казахская раскладка, нажатый Caps Lock.
    const tries = loginVariants(rawUser, pass);
    const attempt = (i) => {
      if (i >= tries.length) {
        loginFailed(req, who);
        // небольшая пауза затрудняет перебор паролей
        return setTimeout(() => loginPage(res, 401, 'Неверный логин или пароль. Если браузер сам подставил пароль, сотрите его и введите заново: он мог запомнить старый.', null, tries[0] ? tries[0].u : shown), 1200);
      }
      const token = Buffer.from(`${tries[i].u}:${tries[i].v}`).toString('base64');
      upstream('HEAD', UP_PATH, 'Basic ' + token, (err, r) => {
        if (err) return unavailable(res);
        r.resume();
        if (r.statusCode === 200) {
          res.writeHead(303, { ...NO_STORE, Location: HUB_PATH,
            'Set-Cookie': sessionCookie('Basic ' + token) });
          return res.end();
        }
        if (r.statusCode !== 401) return unavailable(res);
        attempt(i + 1);
      });
    };
    attempt(0);
  });
}

function hubMe(req, res, auth) {
  let user = '';
  try { user = Buffer.from(auth.slice(6), 'base64').toString('utf8').split(':')[0]; } catch (e) { /* пусто */ }
  const send = (code, body) => { res.writeHead(code, { ...NO_STORE, 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); };
  upstream('GET', UP_PATH + 'private/roles.json', auth, (err, r) => {
    if (err) return unavailable(res);
    let body = '';
    r.setEncoding('utf8');
    r.on('data', (c) => { if (body.length < 65536) body += c; });
    r.on('end', () => {
      if (r.statusCode === 200) {
        let roles = {};
        try { roles = JSON.parse(body); } catch (e) { /* пусто */ }
        return send(200, { user, role: roles[user] === 'superadmin' ? 'superadmin' : 'admin' });
      }
      if (r.statusCode === 404) return send(200, { user, role: 'admin', legacy: true });   // сервер ещё без ролей
      // 401/403: в списке руководителей его нет. Проверяем, что пароль вообще верный.
      upstream('HEAD', UP_PATH, auth, (e2, r2) => {
        if (e2) return unavailable(res);
        r2.resume();
        if (r2.statusCode === 401) return send(401, {});
        return send(200, { user, role: 'user' });
      });
    });
  });
}

function proxyHub(req, res, path) {
  const clear = { 'Set-Cookie': `${COOKIE}=; Max-Age=0; ${COOKIE_ATTRS}` };
  if (!path.startsWith(HUB_PATH)) {
    res.writeHead(302, { ...NO_STORE, Location: HUB_PATH });
    return res.end();
  }
  if (path.includes('..')) { res.writeHead(400, NO_STORE); return res.end(); }
  if (path === HUB_PATH + 'login' && req.method === 'POST') return hubLogin(req, res);
  if (path === HUB_PATH + 'logout') { res.writeHead(303, { ...NO_STORE, ...clear, Location: HUB_PATH }); return res.end(); }
  if (req.method === 'POST' && path.startsWith(HUB_PATH + 'api/')) {
    // Данные хаб принимает только по зашифрованной сессии: её нельзя подделать,
    // поэтому большой файл от неавторизованного запроса даже не читается.
    const m = (req.headers.cookie || '').match(/(?:^|;\s*)__session=(v2\.[A-Za-z0-9_-]+)/);
    const a = m && openSession(m[1]);
    if (!a) { res.writeHead(401, NO_STORE); return res.end(); }
    return hubApiPost(req, res, path, a);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, NO_STORE); return res.end(); }
  const isPage = path === HUB_PATH || path === HUB_PATH + 'login';
  const auth = hubAuth(req);
  if (!auth) {
    if (isPage) return loginPage(res, 200);
    res.writeHead(401, NO_STORE);
    return res.end();
  }
  if (path === HUB_PATH + 'login') { res.writeHead(303, { ...NO_STORE, Location: HUB_PATH }); return res.end(); }
  if (path === HUB_PATH + 'me') return hubMe(req, res, auth);
  const local = HUB_APP[path.slice(HUB_PATH.length)];
  // страницу хаба отдаём сами, но сначала сервер AIRL подтверждает логин и пароль
  const rest = path.slice(HUB_PATH.length);
  upstream(local ? 'HEAD' : req.method, UP_PATH + (local ? '' : rest), auth, (err, r) => {
    if (err) return unavailable(res);
    if (r.statusCode === 401 && rest.startsWith('private/')) {   // вошёл, но это раздел руководителей
      r.resume();
      res.writeHead(403, NO_STORE);
      return res.end();
    }
    if (r.statusCode === 401) {   // пароль сменили или cookie испорчена
      r.resume();
      if (isPage) return loginPage(res, 200, 'Пароль был изменён. Войдите с новым паролем.', clear, Buffer.from(auth.slice(6), 'base64').toString('utf8').split(':')[0]);
      res.writeHead(401, { ...NO_STORE, ...clear });
      return res.end();
    }
    if (r.statusCode >= 300 && r.statusCode < 400) { r.resume(); return unavailable(res); } // хаб на сервере не подключён
    if (local) {
      r.resume();
      if (r.statusCode !== 200) return unavailable(res);
      const renew = path === HUB_PATH ? { 'Set-Cookie': sessionCookie(auth) } : {};
      res.writeHead(200, { ...NO_STORE, ...renew, 'Content-Type': local[0], 'Content-Length': local[1].length });
      return res.end(req.method === 'HEAD' ? undefined : local[1]);
    }
    const out = { ...NO_STORE };
    for (const h of PASS_HEADERS) if (r.headers[h]) out[h] = r.headers[h];
    res.writeHead(r.statusCode, out);
    r.pipe(res);
  });
}

// ── LMS: https://airl.kz/lms/… ───────────────────────────────────────────────
// The LMS (Next.js, built with NEXT_PUBLIC_BASE_PATH=/lms) runs on the AIRL
// VPS. We stream /lms and /lms/* to it unchanged, so the platform lives at
// airl.kz/lms/{ru,uz,kk,en} instead of a separate domain.
const LMS_UPSTREAM = new URL(process.env.LMS_UPSTREAM || 'https://lms.magauin.kz');
const LMS_RE = /^\/lms(\/|$)/;
// Hop-by-hop headers are per-connection and must not be forwarded.
const HOP = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade', 'host']);

function proxyLms(req, res) {
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!HOP.has(k)) headers[k] = v;
  headers.host = LMS_UPSTREAM.host;
  headers['x-forwarded-host'] = req.headers.host || 'airl.kz';
  headers['x-forwarded-proto'] = 'https';
  // Marks requests from this proxy: the VPS redirects every other visitor of
  // the old host (lms.magauin.kz) to https://airl.kz/lms.
  headers['x-airl-lms-proxy'] = '1';
  const lib = LMS_UPSTREAM.protocol === 'http:' ? http : https;
  const up = lib.request({
    protocol: LMS_UPSTREAM.protocol, hostname: LMS_UPSTREAM.hostname,
    port: LMS_UPSTREAM.port || undefined, method: req.method, path: req.url, headers,
    timeout: 30000,
  }, (r) => {
    const out = {};
    for (const [k, v] of Object.entries(r.headers)) if (!HOP.has(k)) out[k] = v;
    // Redirects that name the upstream origin must stay on airl.kz.
    if (typeof out.location === 'string' && out.location.startsWith(LMS_UPSTREAM.origin)) {
      out.location = out.location.slice(LMS_UPSTREAM.origin.length) || '/lms';
    }
    // Pages and data must never sit in the CDN in front of airl.kz: a cached
    // page keeps showing an old LMS after a deploy. Only content-addressed
    // build files and lesson media (their URLs change when they change) may be
    // cached; everything else is sent with no-store.
    const p = (req.url || '').split('?')[0];
    if (!/^\/lms\/(_next\/static|workbook)\//.test(p)) {
      out['cache-control'] = 'private, no-cache, no-store, max-age=0, must-revalidate';
      delete out['expires'];
    }
    // Cookies scoped to the upstream domain would be rejected by the browser.
    if (out['set-cookie']) {
      out['set-cookie'] = [].concat(out['set-cookie']).map((c) => c.replace(/;\s*domain=[^;]*/i, ''));
    }
    res.writeHead(r.statusCode || 502, out);
    r.pipe(res);
  });
  up.on('timeout', () => up.destroy(new Error('timeout')));
  up.on('error', () => {
    if (res.headersSent) return res.end();
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('LMS временно недоступна');
  });
  req.pipe(up);
}

// ── Онлайн-урок: https://online.airl.kz/ ────────────────────────────────────
// Поддомен смотрит на этот же сервер. Его страницы лежат в папке online/:
// online.airl.kz/ → online/index.html, /thankpage/ → online/thankpage/.
// Остальные адреса (стили, видео кейсов, /online/online.js) — общие с airl.kz.
const ONLINE_HOST_RE = /^online\.airl\.kz(:\d+)?$/i;
const ONLINE_PAGE_RE = /^\/(thankpage\/?)?(\?|$)/;

function isOnlineHost(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return ONLINE_HOST_RE.test(host);
}

// ── AI for Business: https://bizedu.airl.kz/ ───────────────────────────────
// Отдельный сайт на поддомене. Все его файлы лежат в папке bizedu/:
// bizedu.airl.kz/ → bizedu/index.html, /img/… → bizedu/img/….
// Страницы airl.kz, /lms и хаб с этого адреса не открываются.
const BIZEDU_HOST_RE = /^bizedu\.airl\.kz(:\d+)?$/i;

function isBizeduHost(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return BIZEDU_HOST_RE.test(host);
}

// ── Прежний адрес: https://airl.magauin.kz/ ────────────────────────────────
// Сайт переехал на airl.kz. Старый адрес отдавал полную копию и попадал в Google.
// 301 ведёт каждую страницу на ту же страницу airl.kz. API и ACME не трогаем.
const OLD_HOST_RE = /^airl\.magauin\.kz(:\d+)?$/i;

function isOldHost(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return OLD_HOST_RE.test(host);
}

// Картинки, видео и шрифты кэширует CDN Firebase. Без Cache-Control каждый
// кусок видео шёл с контейнера заново (~0,4 с на запрос), и ролики кейсов
// подвисали. Чтобы заменить файл сразу, меняйте ?v= в ссылке на него.
const STATIC_CACHE = [{
  source: '**/*.@(mp4|webm|jpg|jpeg|png|webp|avif|gif|svg|woff|woff2)',
  headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=604800' }],
}];

// ── API: заявки, диагностика, панель (раньше — Firestore и Cloud Functions) ──
const api = require('./api');

// ── Переезд на VPS: сертификат заранее ──────────────────────────────────────
// Пока домен указывает на прежний хостинг, проверочные запросы Let's Encrypt
// (/.well-known/acme-challenge/…) пересылаются на VPS. Так сертификат airl.kz
// выпускается там ДО переключения DNS, и сайт переезжает без ошибок HTTPS.
// На самом VPS (задан AIRL_DATA_DIR) этот адрес отдаёт nginx, сюда он не доходит.
const ACME_RE = /^\/\.well-known\/acme-challenge\/[A-Za-z0-9_-]{1,200}$/;
const ACME_HOST = process.env.AIRL_DATA_DIR ? '' : (process.env.ACME_HOST || 'server.airl.kz');

function proxyAcme(res, pathname) {
  const done = (status) => { if (!res.headersSent) res.writeHead(status, { 'Cache-Control': 'no-store' }); res.end(); };
  const up = http.request({ host: ACME_HOST, port: 80, path: pathname, method: 'GET',
    headers: { host: 'airl.kz' }, timeout: 8000 }, (r) => {
    if (r.statusCode !== 200) { r.resume(); return done(404); }
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
    r.pipe(res);
  });
  up.on('timeout', () => up.destroy(new Error('timeout')));
  up.on('error', () => done(404));
  up.end();
}

// ── Что сайт не отдаёт ─────────────────────────────────────────────────────
// Статика раздаётся из корня репозитория, а в нём лежат и служебные файлы:
// .git, node_modules, скрипты деплоя, исходники функций и сервера. Наружу
// отдаём только то, что нужно страницам; остальное — 404, будто его нет.
const PRIVATE_DIRS = new Set(['node_modules', 'deploy', 'functions', 'scripts', 'i18n', 'api',
  'express-diagnostics', 'hub-server', 'hub-app', 'data']);
const PRIVATE_FILES = new Set(['server.js', 'package.json', 'package-lock.json', 'firestore.rules',
  'firebase.json']);
const PRIVATE_EXT = /\.(md|py|sh|sqlite|db|bak|log|env|key|pem|map|lock|ya?ml|rules|ini|conf)$/i;

function isPrivatePath(rawUrl) {
  let p;
  try { p = decodeURIComponent((rawUrl || '/').split('?')[0]); } catch (e) { return true; }
  if (p.includes('\0') || p.includes('\\')) return true;
  const parts = p.split('/').filter(Boolean);
  if (parts.some((s) => s === '..' || (s.startsWith('.') && !(parts[0] === '.well-known')))) return true;
  if (parts.length && PRIVATE_DIRS.has(parts[0].toLowerCase())) return true;
  if (parts.length === 1 && PRIVATE_FILES.has(parts[0].toLowerCase())) return true;
  return PRIVATE_EXT.test(p);
}

// ── Защитные заголовки на каждый ответ ─────────────────────────────────────
// HSTS — только HTTPS; nosniff — браузер не исполняет файл не того типа;
// frame-ancestors/X-Frame-Options — сайт нельзя встроить в чужую страницу
// (кликджекинг); base-uri/object-src — закрывают частые приёмы XSS;
// Permissions-Policy — камера, микрофон и геолокация страницам не нужны.
const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
};

// ── Строгий CSP для панели (admin, stats) ─────────────────────────────────
// На этих страницах вводится пароль и видны телефоны клиентов. Разрешаем
// только их собственные встроенные скрипты (по хэшу, считается при старте),
// Chart.js с cdnjs и запросы к своему API. Даже если в данные попадёт
// <script> или onerror=…, браузер его не выполнит и никуда ничего не отправит.
function inlineScriptHashes(file) {
  try {
    const html = fs.readFileSync(path_.join(__dirname, file), 'utf8');
    return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
      .map((m) => `'sha256-${crypto.createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);
  } catch (e) { return []; }
}
function panelCsp(file) {
  return [
    "default-src 'none'",
    `script-src ${inlineScriptHashes(file).join(' ')} https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self' https://europe-west1-landing-page-8e314.cloudfunctions.net",
    "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'",
  ].join('; ');
}
// Страницы панели меняются без перезапуска сервера (автодеплой перезапускает
// его только при правке server.js), поэтому CSP пересчитывается, как только
// у файла сменилось время изменения.
const panelCache = {};
function panelCspFor(name) {
  const file = name + '.html';
  let mtime = 0;
  try { mtime = fs.statSync(path_.join(__dirname, file)).mtimeMs; } catch (e) { /* нет файла */ }
  const c = panelCache[name];
  if (c && c.mtime === mtime) return c.csp;
  const csp = panelCsp(file);
  panelCache[name] = { mtime, csp };
  return csp;
}
const PANEL_RE = /^\/(admin|stats)(\.html)?\/?$/i;

http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST' && req.method !== 'OPTIONS' &&
      !LMS_RE.test((req.url || '/').split('?')[0])) {
    res.writeHead(405); return res.end();
  }
  const apiPath = (req.url || '/').split('?')[0];
  if (ACME_HOST && ACME_RE.test(apiPath)) return proxyAcme(res, apiPath);
  if (apiPath === '/api' || apiPath.startsWith('/api/')) return api.handle(req, res, apiPath);
  if (isOldHost(req) && (req.method === 'GET' || req.method === 'HEAD')) {
    // Location всегда начинается с https://airl.kz/, поэтому увести на чужой сайт нельзя.
    const to = 'https://airl.kz/' + (req.url || '/').replace(/^https?:\/\/[^/?#]*/i, '').replace(/^\/+/, '');
    res.writeHead(301, { Location: to, 'Cache-Control': 'public, max-age=3600' });
    return res.end();
  }
  if (isOnlineHost(req) && ONLINE_PAGE_RE.test(req.url || '/')) req.url = '/online' + (req.url || '/');
  // /index.html → / : иначе serve-handler уводит на /bizedu/index, которого с поддомена нет
  if (isBizeduHost(req)) req.url = '/bizedu' + (req.url || '/').replace(/^\/index(\.html)?(?=\?|$)/i, '/');
  if (LMS_RE.test((req.url || '/').split('?')[0])) return proxyLms(req, res);
  const path = hubPath(req.url || '/');
  if (path) return proxyHub(req, res, path);
  if (/^\/hub-(app|server)(\/|$)/i.test((req.url || '').split('?')[0])) { res.writeHead(404); return res.end(); }
  if (isPrivatePath(req.url)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  const panel = (req.url || '').split('?')[0].match(PANEL_RE);
  if (panel) {
    res.setHeader('Content-Security-Policy', panelCspFor(panel[1].toLowerCase()));
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  await compress(req, res);
  return handler(req, res, { etag: true, headers: STATIC_CACHE, directoryListing: false });
}).listen(PORT, () => console.log(`airl.kz landing on :${PORT}`));
