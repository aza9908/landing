#!/usr/bin/env node
/*
  Собирает страницы мероприятий из scripts/events/data.js:
    events/index.html, events/<slug>.html и то же самое в kk/ и en/.
  Ещё обновляет свои блоки между метками events:auto в sitemap.xml, llms.txt
  и в текстовой версии главной (index.html, kk/, en/).

    node scripts/events/build.js

  Запускать сколько угодно раз. Ссылки с карточек галереи на главной —
  EVENT_PAGES в site-updates.js: скрипт проверяет, что там есть все фото.
*/
const fs = require('fs');
const path = require('path');
const EVENTS = require('./data.js');

const ROOT = path.join(__dirname, '..', '..');
const SITE = 'https://airl.kz';
const LANGS = ['ru', 'kk', 'en'];
const PREFIX = { ru: '', kk: '/kk', en: '/en' };
const CSS_VERSION = 3;
const revised = (e) => [pub(e), e.modified || '2026-12-23'].sort().pop();


const T = {
  ru: {
    locale: 'ru_RU', home: 'Главная', events: 'Мероприятия', team: 'Команда', blog: 'Блог', contacts: 'Контакты',
    title: 'Новости и мероприятия AI Research Labs',
    desc: 'Здесь мы собрали фотографии и рассказы о встречах в Астане, Алматы, Павлодаре и Ташкенте. Загляните на занятия и посмотрите, что создали участники.',
    all: '← Все мероприятия', other: 'Читайте также', photos: 'Как прошла встреча', nav: 'Навигация', open: 'Открыть фото', close: 'Закрыть', prev: 'Предыдущее фото', next: 'Следующее фото',
    about: 'В AI Research Labs мы учим команды компаний, специалистов и студентов в Казахстане пользоваться ИИ в работе и учёбе.',
    cta: 'Хотите такое обучение для своей команды?', btn: 'Оставить заявку', back: '← На главную',
  },
  kk: {
    locale: 'kk_KZ', home: 'Басты бет', events: 'Іс-шаралар', team: 'Команда', blog: 'Блог', contacts: 'Байланыс',
    title: 'AI Research Labs жаңалықтары мен іс-шаралары',
    desc: 'AI Research Labs-тің Астана, Алматы, Павлодар және Ташкенттегі воркшоптары, ЖИ бойынша корпоративтік оқытуы және серіктестіктері: әр іс-шарадан фото мен қысқаша әңгіме.',
    all: '← Барлық іс-шаралар', other: 'Тағы оқыңыз', photos: 'Кездесуден көріністер', nav: 'Навигация', open: 'Фотоны ашу', close: 'Жабу', prev: 'Алдыңғы фото', next: 'Келесі фото',
    about: 'AI Research Labs орталығында компания қызметкерлеріне, мамандар мен студенттерге жасанды интеллектіні жұмыста және оқуда қолдануды үйретеміз.',
    cta: 'Командаңызға осындай оқыту керек пе?', btn: 'Өтінім қалдыру', back: '← Басты бетке',
  },
  en: {
    locale: 'en_US', home: 'Home', events: 'Events', team: 'Team', blog: 'Blog', contacts: 'Contact',
    title: 'AI Research Labs news and events',
    desc: 'AI Research Labs workshops, corporate AI training and partnerships in Astana, Almaty, Pavlodar and Tashkent: photos and a short story from every event.',
    all: '← All events', other: 'Read next', photos: 'Inside the session', nav: 'Navigation', open: 'Open photo', close: 'Close', prev: 'Previous photo', next: 'Next photo',
    about: 'AI Research Labs (AIRL) is an applied AI center in Kazakhstan. We train company teams, professionals and students to work with artificial intelligence hands-on.',
    cta: 'Want training like this for your team?', btn: 'Submit a request', back: '← Back to home',
  },
};

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

// Внутренняя ссылка на языке страницы; если перевода нет — русская версия.
function link(href, lang) {
  if (!href.startsWith('/') || lang === 'ru') return href;
  const rel = href.replace(/^\//, '').replace(/\/$/, '/index');
  const isEvent = href.startsWith('/events/');
  return isEvent || fs.existsSync(path.join(ROOT, lang, `${rel}.html`)) ? PREFIX[lang] + href : href;
}
const inline = (s, lang) => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, h) => `<a href="${link(h, lang)}">${t}</a>`);

function jpegSize(rel) {
  const b = fs.readFileSync(path.join(ROOT, rel));
  for (let i = 2; i < b.length;) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`${rel}: не JPEG`);
}
function photo(name) {
  const file = `events/img/${name}.jpg`;
  const [w, h] = jpegSize(file);
  return { src: '/' + file, w, h };
}
const url = (lang, slug = '') => `${SITE}${PREFIX[lang]}/events/${slug}`;
const where = (x) => [x.date, x.city].filter(Boolean).join(' · ');
const pub = (e) => e.published || '2026-12-22';

const org = { '@type': 'EducationalOrganization', '@id': `${SITE}/#organization`, name: 'AI Research Labs', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/logo-airl.png` } };

function page({ lang, slug, title, desc, image, type, ld, main, fullPhotos }) {
  const t = T[lang];
  const P = PREFIX[lang];
  return `<!doctype html>
<html lang="${lang}" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}${title.includes('AI Research Labs') ? '' : ' | AI Research Labs'}</title>
    <link rel="canonical" href="${url(lang, slug)}" />
    <!-- i18n:start -->
${LANGS.map((l) => `    <link rel="alternate" hreflang="${l}" href="${url(l, slug)}" />`).join('\n')}
    <link rel="alternate" hreflang="x-default" href="${url('ru', slug)}" />
    <script src="/lang-switch.js?v=1"></script>
    <!-- i18n:end -->
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="AI Research Labs" />
    <meta property="og:locale" content="${t.locale}" />
    <meta property="og:url" content="${url(lang, slug)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta property="og:image:alt" content="${esc(ld[0].image?.[0]?.caption || EVENTS[0][lang].caps[0])}" />\n    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }, null, 2).replace(/</g, '\\u003c')}
    </script>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/events/events.css?v=${CSS_VERSION}" />${['msu-seminar', 'aitu-sunday-open-faculty'].includes(slug) ? `
    <style>
      .ev-article { max-width: 820px; }
      .ev-text { max-width: none; }
      .ev-lead, .ev-text p { text-wrap: pretty; }
      @media (min-width: 561px) {
        .ev-lead, .ev-text p { text-align: justify; -webkit-hyphens: auto; hyphens: auto; hyphenate-limit-chars: 7 3 3; }
      }
    </style>` : ''}${fullPhotos ? `
    <style>
      .ev-article .ev-gallery .ev-shot img { aspect-ratio: auto; object-fit: contain; }
      .ev-article .ev-zoom:hover img { transform: none; }
      .ev-box img { object-fit: scale-down; }
      @media (min-width: 721px) { .ev-gallery--2 { grid-template-columns: var(--photo-columns); } }
      @media (max-width: 720px) { .ev-gallery { grid-template-columns: minmax(0, 1fr); } }
    </style>` : ''}
    <script src="/airl-attr.js?v=1"></script>
  </head>
  <body>
    <header class="blog-topbar ev-topbar">
      <a href="${P}/" class="ev-logo"><img src="/logo-airl.png" alt="AI Research Labs" /></a>
      <nav class="ev-nav" aria-label="${t.nav}">
        <a href="${P}/">${t.home}</a>
        <a href="${P}/events/" aria-current="${slug ? 'true' : 'page'}">${t.events}</a>
        <a href="${P}/blog/">${t.blog}</a>
        <a href="${P}/team/">${t.team}</a>
        <a href="${P}/#contacts">${t.contacts}</a>
      </nav>
    </header>

    <main class="ev-main">
${main}
    </main>

    <footer class="ev-footer">
      <p>${t.about}</p>
      <div><a href="${P}/">${t.back}</a><span>© 2026 AI Research Labs</span></div>
    </footer>
    <script src="/events/events.js?v=${CSS_VERSION}" defer></script>
    <script src="/firebase-bridge.js?v=28"></script>
    <script src="/airl-lead.js?v=30" defer
            data-project="landing-page-8e314"
            data-key="AIzaSyDNSjN6mF5R5tVqrVtXeuOu3q6UtUdS39o"
            data-whatsapp="77072314955"
            data-diagnostics="/diagnostics"></script>
  </body>
</html>
`;
}

const crumbs = (lang, last) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[T[lang].home, `${SITE}${PREFIX[lang]}/`], [T[lang].events, url(lang)], ...(last ? [last] : [])]
    .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

function card(e, lang, big) {
  const x = e[lang];
  const im = photo(e.img[0]);
  return `        <article class="ev-card${big ? ' ev-card--big' : ''}">
          <div class="ev-cover"><img src="${im.src}" alt="${esc(x.caps[0])}" width="${im.w}" height="${im.h}"${big ? '' : ' loading="lazy"'} /></div>
          <div class="ev-card-body">
            <p class="ev-meta"><b>${esc(x.tag)}</b> ${esc(where(x))}</p>
            <h2><a href="${PREFIX[lang]}/events/${e.slug}">${esc(x.title)}</a></h2>
${big ? `            <p class="ev-card-lead">${esc(x.lead)}</p>\n` : ''}          </div>
        </article>`;
}

function eventPage(e, i, lang) {
  const t = T[lang];
  const x = e[lang];
  const pics = e.img.map(photo);
  if (!pics.length || x.caps.length !== pics.length || x.caps.some(c => !c.trim()) || new Set(e.img).size !== pics.length) {
    throw new Error(`${lang}/${e.slug}: проверьте фотографии и подписи`);
  }
  // full связывает имя превью с именем оригинала. Просмотрщик берёт оригинал из href.
  for (const name of Object.keys(e.full || {})) {
    if (!e.img.includes(name) || !e.full[name]) throw new Error(`${e.slug}: проверьте full для ${name}`);
  }
  const originals = e.img.map((name, k) => e.full?.[name] ? photo(e.full[name]) : pics[k]);
  const figureSize = im => e.full && im.w < 920 ? ` style="max-width: ${im.w}px; margin-inline: auto; width: 100%"` : '';
  const fig = (im, k, cls) => `<figure class="${cls}"${figureSize(im)}>
          <a class="ev-zoom" href="${originals[k].src}" aria-label="${t.open}: ${esc(x.caps[k])}"><img src="${im.src}" alt="${esc(x.caps[k])}" width="${im.w}" height="${im.h}"${k ? ' loading="lazy"' : ' fetchpriority="high"'} /><span aria-hidden="true" class="ev-expand">⤢</span></a>
          <figcaption>${esc(x.caps[k])}</figcaption>
        </figure>`;
  const rest = pics.slice(1);
  // Сохраняем полные кадры одной высоты, даже если рядом с портретом стоит панорама.
  const columns = e.full && rest.length === 2
    ? ` style="--photo-columns: ${rest.map(im => `minmax(0, ${(im.w / im.h).toFixed(4)}fr)`).join(' ')}"` : '';
  // Ширину альбома с одним небольшим снимком ограничиваем размером оригинала.
  const albumSize = rest.length === 1 && rest[0].w < 920
    ? ` style="max-width: ${rest[0].w}px; margin-inline: auto"` : '';
  const others = [1, 2, 3].map((d) => EVENTS[(i + d) % EVENTS.length]);
  const main = `      <article class="ev-article">
        <a class="ev-back" href="${PREFIX[lang]}/events/">${t.all}</a>
        <p class="ev-meta"><b>${esc(x.tag)}</b> ${esc(where(x))}</p>
        <h1>${esc(x.title)}</h1>
        <p class="ev-lead">${esc(x.lead)}</p>
        ${fig(pics[0], 0, 'ev-hero')}
        <div class="ev-text">
${x.p.map((p) => `          <p>${inline(p, lang)}</p>`).join('\n')}
        </div>
${rest.length ? `        <section aria-labelledby="album"${albumSize}>\n          <h2 class="ev-album" id="album">${t.photos}</h2>\n          <div class="ev-gallery ev-gallery--${rest.length}"${columns}>
        ${rest.map((im, k) => fig(im, k + 1, im.h > im.w ? 'ev-shot ev-shot--tall' : 'ev-shot')).join('\n        ')}
          </div>\n        </section>\n` : ''}        <aside class="ev-cta">
          <p>${t.cta}</p>
          <a href="${PREFIX[lang]}/#contacts">${t.btn}</a>
        </aside>
      </article>
      <section class="ev-more">
        <p class="ev-more-title">${t.other}</p>
        <div class="ev-grid">
${others.map((o) => card(o, lang)).join('\n')}
        </div>
      </section>`;
  const u = url(lang, e.slug);
  const words = [x.lead, ...x.p].map(plain).join(' ').split(/\s+/).length;
  return page({
    lang, slug: e.slug, title: x.title, desc: x.lead, image: originals[0].src, type: 'article', main, fullPhotos: e.full,
    ld: [{
      '@type': 'NewsArticle', '@id': `${u}#article`, mainEntityOfPage: u, url: u, headline: x.title, description: x.lead,
      image: originals.map((p, k) => ({
        '@type': 'ImageObject', url: SITE + p.src, contentUrl: SITE + p.src,
        ...(p !== pics[k] ? { thumbnailUrl: SITE + pics[k].src } : {}),
        width: p.w, height: p.h, caption: x.caps[k], inLanguage: lang,
      })),
      articleBody: [x.lead, ...x.p].map(plain).join('\n\n'),
      inLanguage: lang, datePublished: pub(e), dateModified: revised(e),
      articleSection: x.tag, wordCount: words, author: org, publisher: org, about: { '@id': `${SITE}/#organization` },
      ...(x.city ? { contentLocation: { '@type': 'Place', name: x.city } } : {}),
    }, crumbs(lang, [x.title, u])],
  });
}

function indexPage(lang) {
  const t = T[lang];
  return page({
    lang, slug: '', title: t.title, desc: t.desc, image: photo(EVENTS[0].img[0]).src, type: 'website',
    main: `      <div class="ev-head"><h1>${t.title}</h1><p>${t.desc}</p></div>
      <div class="ev-grid ev-grid--index">
${EVENTS.map((e, i) => card(e, lang, i === 0)).join('\n')}
      </div>`,
    ld: [{
      '@type': 'CollectionPage', '@id': `${url(lang)}#page`, url: url(lang), name: t.title, description: t.desc, inLanguage: lang, publisher: org,
      mainEntity: { '@type': 'ItemList', itemListElement: EVENTS.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e[lang].title, url: url(lang, e.slug) })) },
    }, crumbs(lang)],
  });
}

function auto(file, inner, start, end) {
  const s = read(file);
  const i = s.indexOf(start);
  const j = s.indexOf(end);
  if (i < 0 || j < i) throw new Error(`${file}: нет меток ${start} … ${end}`);
  write(file, s.slice(0, i + start.length) + '\n' + inner + '\n' + s.slice(s.lastIndexOf('\n', j) + 1));
}

const HTML_MARKS = ['<!-- events:auto:start -->', '<!-- events:auto:end -->'];
for (const lang of LANGS) {
  const dir = PREFIX[lang].slice(1);
  write(path.join(dir, 'events/index.html'), indexPage(lang));
  EVENTS.forEach((e, i) => write(path.join(dir, `events/${e.slug}.html`), eventPage(e, i, lang)));
  auto(path.join(dir, 'index.html'), EVENTS.map((e) => `            <li><a href="${PREFIX[lang]}/events/${e.slug}">${esc(e[lang].title)}</a> · ${esc(where(e[lang]))}. ${esc(e[lang].lead)}</li>`).join('\n'), ...HTML_MARKS);
}

const pages = ['', ...EVENTS.map((e) => e.slug)];
// scripts/build-i18n.js пересобирает sitemap.xml целиком (наши страницы он тоже
// добавляет, но без меток). Тогда убираем его записи и ставим свой блок заново.
if (!read('sitemap.xml').includes(HTML_MARKS[0])) {
  const rest = read('sitemap.xml').replace(/  <url>\s*<loc>[^<]*\/events\/[^<]*<\/loc>[\s\S]*?<\/url>\n/g, '');
  write('sitemap.xml', rest.replace('</urlset>', `  ${HTML_MARKS[0]}\n  ${HTML_MARKS[1]}\n</urlset>`));
}
auto('sitemap.xml', pages.flatMap((slug) => LANGS.map((lang) => `  <url>
    <loc>${url(lang, slug)}</loc>
    <lastmod>${slug ? revised(EVENTS.find(e => e.slug === slug)) : EVENTS.map(revised).sort().pop()}</lastmod>
    <priority>0.7</priority>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(l, slug)}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url('ru', slug)}" />
  </url>`)).join('\n'), ...HTML_MARKS);
auto('llms.txt', `- [Все мероприятия](${url('ru')})\n` + EVENTS.map((e) => `- [${e.ru.title}](${url('ru', e.slug)}): ${where(e.ru)}. ${e.ru.lead}`).join('\n'), ...HTML_MARKS);

const updates = read('site-updates.js');
for (const e of EVENTS) for (const h of e.home) {
  if (!updates.includes(`'${h}': '${e.slug}'`)) throw new Error(`site-updates.js, EVENT_PAGES: нет '${h}': '${e.slug}'`);
}
console.log(`Мероприятий: ${EVENTS.length}, страниц: ${pages.length * 3}`);
