#!/usr/bin/env node
/*
  Блог airl.kz: статья дня.

    node scripts/blog/blog.js write    — написать новую статью (ru, kk, en) и пересобрать блог
    node scripts/blog/blog.js render   — пересобрать страницы, обложки, списки, sitemap и llms.txt
                                         из сохранённых статей (после правки шаблона или текста)

  Статья хранится как данные в scripts/blog/articles/<slug>.json, HTML собирается из них.
  Поэтому статью можно поправить руками в JSON и пересобрать, а модель никогда не пишет
  HTML напрямую: никаких ссылок и разметки от модели на сайт не попадает.

  Переменные окружения:
    ANTHROPIC_API_KEY  ключ Claude API (нужен только для write)
    BLOG_MODEL         модель, по умолчанию claude-opus-5-5
    BLOG_TOPIC         тема вместо очередной из плана (необязательно)
    BLOG_FORCE=1       писать, даже если статья за сегодня уже есть
    SDK_DIR            где установлен @anthropic-ai/sdk (в GitHub Actions — отдельная папка)
    BLOG_FAKE          путь к JSON с готовыми ответами модели — только для проверки без ключа

  Запускается каждый день из .github/workflows/blog-daily.yml.
*/
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const DIR = __dirname;
const ARTICLES = path.join(DIR, 'articles');
// Черновик: русский текст уже оплачен, но переводы не успели. Следующий запуск допишет его, а не начнёт заново.
const DRAFT = path.join(DIR, 'draft.json');
const SITE = 'https://airl.kz';
const MODEL = (process.env.BLOG_MODEL || '').trim() || 'claude-opus-5-5';
const CSS_VERSION = 24;
const LANGS = ['ru', 'kk', 'en'];
const PREFIX = { ru: '', kk: '/kk', en: '/en' };
const TEMPLATE = { ru: 'blog/ai-90-days.html', kk: 'kk/blog/ai-90-days.html', en: 'en/blog/ai-90-days.html' };
const INDEX = { ru: 'blog/index.html', kk: 'kk/blog/index.html', en: 'en/blog/index.html' };

const T = {
  ru: {
    rubrics: { 'Простыми словами': 'Простыми словами', 'Гайд': 'Гайд', 'Разбор': 'Разбор', 'Мнение': 'Мнение' },
    home: 'Главная', blog: 'Блог', min: 'мин чтения', minShort: 'мин', tldr: 'Коротко', takeaway: 'Главное',
    months: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
    date: (d, m, y, M) => `${d} ${M[m]} ${y}`,
    cta: 'Хотите разобрать, что ИИ может сделать в вашей компании?',
    ctaBtn: 'Пройти экспресс-диагностику ↗', ctaHref: '/diagnostics', locale: 'ru_RU',
  },
  kk: {
    rubrics: { 'Простыми словами': 'Қарапайым тілмен', 'Гайд': 'Нұсқаулық', 'Разбор': 'Талдау', 'Мнение': 'Пікір' },
    home: 'Басты бет', blog: 'Блог', min: 'мин оқу', minShort: 'мин', tldr: 'Қысқаша', takeaway: 'Ең бастысы',
    months: ['қаң.', 'ақп.', 'нау.', 'сәу.', 'мам.', 'мау.', 'шілде', 'там.', 'қыр.', 'қаз.', 'қар.', 'жел.'],
    date: (d, m, y, M) => `${y} ж. ${d} ${M[m]}`,
    cta: 'Компанияңызда ЖИ не істей алатынын талқылағыңыз келе ме?',
    ctaBtn: 'Бізбен байланысу ↗', ctaHref: '/kk/#contacts', locale: 'kk_KZ',
  },
  en: {
    rubrics: { 'Простыми словами': 'Explained', 'Гайд': 'Guide', 'Разбор': 'Deep dive', 'Мнение': 'Opinion' },
    home: 'Home', blog: 'Blog', min: 'min read', minShort: 'min', tldr: 'In short', takeaway: 'The takeaway',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    date: (d, m, y, M) => `${M[m]} ${d}, ${y}`,
    cta: 'Want to see what AI could do in your company?',
    ctaBtn: 'Get in touch ↗', ctaHref: '/en/#contacts', locale: 'en_US',
  },
};

// ---------------------------------------------------------------- утилиты

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// В тексте статьи разрешён только **жирный**: всё остальное экранируется.
const inline = (s) => esc(s).replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
const plain = (s) => String(s || '').replace(/\*\*/g, '');
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Almaty' });
const url = (lang, slug) => `${SITE}${PREFIX[lang]}/blog/${slug}`;

function fmtDate(lang, iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return T[lang].date(d, m - 1, y, T[lang].months);
}

function words(a) {
  const parts = [a.lead, a.takeaway, ...a.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => [b.text || '', ...(b.items || [])])])];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

function loadArticles() {
  if (!fs.existsSync(ARTICLES)) return [];
  return fs.readdirSync(ARTICLES).filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(ARTICLES, f), 'utf8')))
    .sort((a, b) => (b.date + b.slug).localeCompare(a.date + a.slug));
}

// ---------------------------------------------------------------- модель

const ARTICLE_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['slug', 'title', 'description', 'rubric', 'tags', 'lead', 'tldr', 'sections', 'takeaway'],
  properties: {
    slug: { type: 'string', description: 'Адрес статьи латиницей: 3–6 слов через дефис, без года' },
    title: { type: 'string' },
    description: { type: 'string', description: 'Описание для поисковиков, 120–160 знаков' },
    rubric: { type: 'string', enum: ['Простыми словами', 'Гайд', 'Разбор', 'Мнение'] },
    tags: { type: 'array', items: { type: 'string' } },
    lead: { type: 'string' },
    tldr: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['value', 'label'], properties: { value: { type: 'string' }, label: { type: 'string' } } } },
    sections: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['heading', 'blocks'],
        properties: {
          heading: { type: 'string' },
          blocks: {
            type: 'array',
            items: {
              type: 'object', additionalProperties: false, required: ['type', 'text', 'items'],
              properties: {
                type: { type: 'string', enum: ['p', 'ul', 'ol', 'tip', 'warn', 'quote'] },
                text: { type: 'string', description: 'Текст для p, tip, warn, quote; для ul и ol — пустая строка' },
                items: { type: 'array', items: { type: 'string' }, description: 'Пункты для ul и ol; для остальных — пустой массив' },
              },
            },
          },
        },
      },
    },
    takeaway: { type: 'string' },
  },
};

const SYSTEM = `Ты пишешь статьи для блога AI Research Labs (AIRL, airl.kz) — центра прикладного искусственного интеллекта из Астаны. AIRL обучает ИИ команды компаний, руководителей и специалистов и помогает внедрять ИИ в работу.

Читатели — предприниматели, руководители и специалисты из Казахстана и Центральной Азии. Большинство не технари. Они хотят понять, как ИИ поможет в их работе, и что можно сделать уже сегодня.

Задача статьи — объяснить тему простыми словами и дать пользу: читатель должен понять суть и унести одну-две вещи, которые можно применить. Статья познавательная, а не рекламная.

Что не раскрывать. Это внутренняя кухня компании, её в статьях нет:
- устройство программ и курсов AIRL: план занятий, упражнения, задания, материалы, формат проведения;
- методику диагностики и оценки компаний, внутренние чек-листы, шаблоны и критерии;
- внутренние инструменты, сервисы, агентов и их настройку;
- цены, ставки, сроки и условия работы AIRL;
- клиентов, партнёров и сотрудников по именам, их проекты и цифры.
Делись общими принципами и знаниями, которые и так открыты. Если для ответа нужна наша методика — объясни принцип и остановись. Рекламу и призыв обратиться в AIRL не пиши: блок с приглашением добавится сам.

Точность:
- не выдумывай исследования, статистику, цитаты, кейсы и названия компаний; если цифра нужна для примера, явно покажи, что это пример («допустим», «например»);
- не называй конкретные версии моделей, их цены и даты выхода: они быстро устаревают; говори о классах инструментов («чат-ассистенты вроде ChatGPT или Claude»);
- общеизвестные сервисы и системы, которыми пользуются в Казахстане (Kaspi, 2ГИС, WhatsApp, Telegram, 1С, Bitrix24, amoCRM, Excel, Google Таблицы), упоминать можно;
- если в теме есть риск (персональные данные, юридические вопросы, медицина, деньги) — скажи о нём честно.

Стиль:
- пишите на «вы» так, как объяснили бы знакомому коллеге. Начните с конкретной ситуации, которую читатель узнает по своей работе. Не приписывайте вымышленные слова и действия реальным людям;
- покажите один пример в деталях. Что человек хотел сделать, где возникла трудность, как проверить результат? Чередуйте длину фраз, убирайте очевидные выводы, общие обещания и риторические вопросы без ответа;
- не используйте тире в заголовках, абзацах, подписях или списках. Перестраивайте сами фразы, сохраняйте дефисы внутри слов. Для диапазонов используйте «от» и «до»;
- без штампов вроде «в современном мире», «ни для кого не секрет», «давайте разберёмся», «в заключение»;
- примеры из жизни бизнеса в Казахстане: отдел продаж, бухгалтерия, склад, общепит, образование, госсектор;
- объём основной части — 900–1300 слов.

Структура ответа:
- title: заголовок до 70 знаков, конкретный, без кликбейта и без двоеточия в начале;
- description: 120–160 знаков, о чём статья и что читатель получит;
- slug: адрес латиницей, 3–6 слов через дефис;
- rubric: рубрика из списка;
- tags: 2 коротких тега (1–2 слова), без повторения рубрики;
- lead: вводный абзац, 2–3 предложения: о чём статья и почему это важно читателю;
- tldr: ровно 3 карточки «Коротко». value — короткая метка до 14 знаков (например «3 шага», «15 минут», «0 строк кода», «Правило 1»), label — пояснение до 60 знаков. Это не статистика из исследований;
- sections: 4–6 разделов. heading — заголовок раздела без номера (номера проставятся сами). blocks — 1–5 блоков: p (абзац до 5 предложений), ul или ol (3–6 пунктов), tip (полезный совет), warn (предупреждение), quote (одна запоминающаяся мысль, не цитата реального человека). В каждой статье хотя бы один список и хотя бы один tip или warn;
- takeaway: последний абзац, 2–4 предложения: главный вывод и что сделать читателю дальше своими силами.
Разметка: только **жирный** для 1–2 ключевых слов в абзаце. Никаких ссылок, HTML, заголовков с решётками, эмодзи.`;

const TRANSLATE = {
  kk: `Мәтінді табиғи тілмен жаз. Сөйлемде сызықша қолданба, сөз ішіндегі дефистерді сақта. Сен AI Research Labs блогының мақаласын орыс тілінен қазақ тіліне аударасың. Аудармаң сауатты, табиғи әдеби қазақ тілінде болсын, кәсіпкерлер мен басшыларға арналған іскерлік стильде. «Искусственный интеллект» — «жасанды интеллект», қысқартылған түрі — «ЖИ». Өнім мен сервис атауларын (ChatGPT, Claude, Kaspi, 1С, Bitrix24, WhatsApp) өзгертпе. Мағынаны, құрылымды, блоктардың санын, тәртібін және түрін дәл сақта. **жуан** белгісін сол сөздерге қалдыр. slug пен rubric өрістерін өзгертпе.`,
  en: `You translate an AI Research Labs blog article from Russian into English. Do not use en or em dashes. Keep necessary hyphens within words. Write natural, plain business English for business owners and managers. Keep product and service names (ChatGPT, Claude, Kaspi, 1C, Bitrix24, WhatsApp) as they are; write 1С as 1C. Keep the meaning, the structure and the exact number, order and type of blocks. Keep **bold** markers on the same words. Do not change the slug and rubric fields.`,
};

let client = null;
function claude() {
  if (client) return client;
  const sdkPath = require.resolve('@anthropic-ai/sdk', { paths: [process.env.SDK_DIR || ROOT, ROOT] });
  const Anthropic = require(sdkPath).default;
  client = new Anthropic();   // ключ берётся из ANTHROPIC_API_KEY
  return client;
}

const usage = { input: 0, output: 0 };
let fakeQueue = null;

async function ask(system, user, effort = 'high') {
  if (process.env.BLOG_FAKE) {   // проверка без ключа: ответы по очереди из файла
    fakeQueue = fakeQueue || JSON.parse(fs.readFileSync(process.env.BLOG_FAKE, 'utf8'));
    return JSON.parse(JSON.stringify(fakeQueue.shift()));
  }
  const c = claude();
  const req = {
    model: MODEL, max_tokens: 16000, system,
    thinking: { type: 'adaptive' },
    output_config: { effort, format: { type: 'json_schema', schema: ARTICLE_SCHEMA } },
    messages: [{ role: 'user', content: user }],
  };
  let msg;
  try {   // если модель откажется отвечать, API само повторит запрос на запасной модели
    msg = await c.beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
  } catch (e) {
    if (!(e instanceof c.constructor.BadRequestError)) throw e;
    msg = await c.messages.create(req);
  }
  usage.input += msg.usage.input_tokens || 0;
  usage.output += msg.usage.output_tokens || 0;
  if (msg.stop_reason === 'refusal') throw new Error('Модель отказалась отвечать');
  if (msg.stop_reason === 'max_tokens') throw new Error('Ответ модели обрезан по длине');
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text);
}

// ---------------------------------------------------------------- проверка текста

// Слова и шаблоны, которых не должно быть в статьях: внутренняя кухня AIRL.
const BANNED = [
  /airl[ -]?hub/i, /1С[ -]?hub/i, /server\.airl/i, /airl-1c/i, /агент[а-я]* КП/i,
  /\d[\d\s]*(?:₸|тенге|теңге|тг(?![а-яё]))/i, /(?:https?:|www\.)/i, /[<>]/,
];

function check(a, lang) {
  const p = [];
  const all = JSON.stringify(a);
  for (const re of BANNED) if (re.test(all)) p.push(`Запрещённое содержимое (${re}): ссылки, разметка, цены в тенге и внутренние названия убери.`);
  if (!a.title || a.title.length > 90) p.push('Заголовок пустой или длиннее 90 знаков.');
  if (!a.description || a.description.length < 80 || a.description.length > 200) p.push('description должно быть 120–160 знаков.');
  if (!Array.isArray(a.tldr) || a.tldr.length !== 3) p.push('tldr — ровно 3 карточки.');
  else if (a.tldr.some((t) => !t.value || t.value.length > 18)) p.push('В tldr value должно быть до 14 знаков.');
  if (!Array.isArray(a.sections) || a.sections.length < 3 || a.sections.length > 8) p.push('Разделов должно быть 4–6.');
  else {
    for (const s of a.sections) {
      if (!s.heading || !Array.isArray(s.blocks) || !s.blocks.length) p.push('У каждого раздела нужен заголовок и хотя бы один блок.');
      for (const b of s.blocks || []) {
        if ((b.type === 'ul' || b.type === 'ol') && (!b.items || b.items.length < 2)) p.push('В списке должно быть хотя бы 2 пункта.');
        if (!['ul', 'ol'].includes(b.type) && !String(b.text || '').trim()) p.push(`Пустой блок ${b.type}.`);
      }
    }
    if (lang === 'ru') {
      const n = words(a);
      if (n < 650) p.push(`Статья слишком короткая: ${n} слов, нужно 900–1300.`);
      if (n > 2000) p.push(`Статья слишком длинная: ${n} слов, нужно 900–1300.`);
      const types = a.sections.flatMap((s) => s.blocks.map((b) => b.type));
      if (!types.some((t) => t === 'ul' || t === 'ol')) p.push('Добавь хотя бы один список.');
      if (!types.some((t) => t === 'tip' || t === 'warn')) p.push('Добавь хотя бы один tip или warn.');
    }
  }
  if (!a.lead || !a.takeaway) p.push('Нужны lead и takeaway.');
  return p;
}

// Перевод должен совпадать с оригиналом по структуре.
function sameShape(ru, tr) {
  if (!tr || tr.sections.length !== ru.sections.length || tr.tldr.length !== ru.tldr.length) return false;
  return ru.sections.every((s, i) => tr.sections[i].blocks.length === s.blocks.length
    && s.blocks.every((b, j) => tr.sections[i].blocks[j].type === b.type
      && (tr.sections[i].blocks[j].items || []).length === (b.items || []).length));
}

const saveDraft = (art) => fs.writeFileSync(DRAFT, JSON.stringify(art, null, 2) + '\n');

const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

// ---------------------------------------------------------------- написать статью

async function writeArticle() {
  const published = loadArticles();
  const date = today();
  if (!process.env.BLOG_FORCE && published.some((a) => a.date === date)) {
    console.log(`Статья за ${date} уже есть — пропускаю (BLOG_FORCE=1, чтобы написать ещё одну).`);
    return null;
  }
  const plan = JSON.parse(fs.readFileSync(path.join(DIR, 'topics.json'), 'utf8')).queue || [];
  const used = new Set(published.map((a) => a.topic));
  const forced = (process.env.BLOG_TOPIC || '').trim();
  const next = forced ? { topic: forced, rubric: '' } : plan.find((t) => !used.has(t.topic));
  const existing = [...published.map((a) => a.ru.title), 'Как настроить Claude Code в VS Code: пошаговый гайд для новичков',
    '90 дней до первого ИИ-результата в компании', 'Как вузам строить прикладные ИИ-лаборатории', 'ИИ в общепите: от заказов до аналитики с ORDA Platform'];
  let brief = next
    ? `Тема статьи: ${next.topic}.${next.rubric ? ` Рубрика: ${next.rubric}.` : ''}`
    : 'Темы из плана закончились. Выбери сам новую полезную тему про ИИ для бизнеса, которая не повторяет уже опубликованные статьи.';
  brief += `\n\nУже опубликованы статьи (не повторяй их и не пересказывай):\n${existing.map((t) => `- ${t}`).join('\n')}\n\nСегодня ${date}.`;

  let art = null;
  if (!forced && fs.existsSync(DRAFT)) {
    art = JSON.parse(fs.readFileSync(DRAFT, 'utf8'));
    art.date = date;
    console.log(`Дописываю черновик прошлого запуска: «${art.ru.title}» — русский текст уже готов, заново не пишу.`);
  }
  if (!art) {
    let ru = null;
    let problems = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      const prompt = problems.length ? `${brief}\n\nПрошлый вариант не прошёл проверку. Исправь:\n${problems.map((x) => `- ${x}`).join('\n')}` : brief;
      ru = await ask(SYSTEM, prompt);
      problems = check(ru, 'ru');
      if (!problems.length) break;
      console.log('Проверка не пройдена:', problems.join(' | '));
    }
    if (problems.length) throw new Error('Статья не прошла проверку: ' + problems.join(' | '));

    let slug = slugify(ru.slug) || `ai-${date}`;
    const taken = new Set([...published.map((a) => a.slug), ...fs.readdirSync(path.join(ROOT, 'blog')).map((f) => f.replace(/\.html$/, ''))]);
    if (taken.has(slug)) slug = `${slug}-${date.replace(/-/g, '')}`;
    ru.slug = slug;

    art = { slug, date, topic: next ? next.topic : ru.title, minutes: Math.max(3, Math.round(words(ru) / 180)), model: MODEL, ru };
    saveDraft(art);
  }
  const ru = art.ru;
  for (const lang of ['kk', 'en']) {
    if (art[lang]) continue;
    let tr = null;
    for (let attempt = 0; attempt < 2 && !sameShape(ru, tr); attempt++) {
      tr = await ask(TRANSLATE[lang], `Переведи эту статью. Верни тот же JSON.\n\n${JSON.stringify(ru)}`, 'low');
      if (tr) { tr.slug = art.slug; tr.rubric = ru.rubric; }
    }
    if (!sameShape(ru, tr)) throw new Error(`Перевод на ${lang} не совпал с оригиналом по структуре`);
    const bad = check(tr, lang).filter((x) => !x.startsWith('description'));
    if (bad.length) throw new Error(`Перевод на ${lang} не прошёл проверку: ${bad.join(' | ')}`);
    art[lang] = tr;
    saveDraft(art);
  }
  fs.mkdirSync(ARTICLES, { recursive: true });
  fs.writeFileSync(path.join(ARTICLES, art.slug + '.json'), JSON.stringify(art, null, 2) + '\n');
  fs.rmSync(DRAFT, { force: true });
  const price = { 'claude-opus-5-5': [4, 20], 'claude-sonnet-5-5': [2, 10] }[MODEL];
  console.log(`Статья: «${ru.title}» → ${url('ru', art.slug)}`);
  if (price) console.log(`Расход: ≈ $${(usage.input / 1e6 * price[0] + usage.output / 1e6 * price[1]).toFixed(3)} (${usage.input} + ${usage.output} токенов)`);
  return art;
}

// ---------------------------------------------------------------- HTML статьи

function coverSvg(a, lang) {
  // Обложка 1200×630 в стиле сайта: тёмный фон, звезда AIRL, рубрика и заголовок.
  const title = plain(a.title);
  const lines = [];
  let cur = '';
  for (const w of title.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > 24 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  const shown = lines.slice(0, 4);
  if (lines.length > 4) shown[3] = shown[3].replace(/\s*\S*$/, '') + '…';
  const size = shown.length > 3 ? 56 : 64;
  const y0 = 330 - ((shown.length - 1) * size * 1.12) / 2;
  const text = shown.map((l, i) => `<text x="80" y="${Math.round(y0 + i * size * 1.12)}" font-size="${size}" font-weight="600" fill="#ffffff" letter-spacing="-1.5">${esc(l)}</text>`).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${esc(title)}">
  <defs>
    <radialGradient id="glow" cx="85%" cy="10%" r="70%"><stop offset="0" stop-color="#6c5ce0" stop-opacity=".55"/><stop offset="1" stop-color="#6c5ce0" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx="0%" cy="100%" r="60%"><stop offset="0" stop-color="#e08bd4" stop-opacity=".22"/><stop offset="1" stop-color="#e08bd4" stop-opacity="0"/></radialGradient>
    <linearGradient id="star" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e087"/><stop offset=".35" stop-color="#8fd0c9"/><stop offset=".68" stop-color="#8f7bf0"/><stop offset="1" stop-color="#e08bd4"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#0a0a0e"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <path transform="translate(930 60) scale(1.9)" d="M60 6 C63 34 66 42 74 50 C82 58 90 61 114 60 C90 63 82 66 74 74 C66 82 63 90 60 114 C57 90 54 82 46 74 C38 66 30 63 6 60 C30 57 38 54 46 46 C54 38 57 30 60 6 Z" fill="none" stroke="url(#star)" stroke-width="2.4" stroke-linejoin="round" opacity=".9"/>
  <g font-family="'Inter Tight', 'Helvetica Neue', Arial, sans-serif">
  <text x="80" y="110" font-size="24" font-weight="600" fill="#b9a4ff" letter-spacing="3">${esc(T[lang].rubrics[a.rubric] || a.rubric).toUpperCase()}</text>
  ${text}
  <text x="80" y="560" font-size="24" font-weight="500" fill="#c7c7d2">AI Research Labs · airl.kz</text>
  </g>
</svg>
`;
}

function block(b) {
  if (b.type === 'ul' || b.type === 'ol') return `<${b.type}>\n${(b.items || []).map((i) => `  <li>${inline(i)}</li>`).join('\n')}\n</${b.type}>`;
  if (b.type === 'tip' || b.type === 'warn') return `<div class="guide-note ${b.type}">\n  <span class="guide-note-icon">${b.type === 'tip' ? '💡' : '⚠️'}</span>\n  <p>${inline(b.text)}</p>\n</div>`;
  if (b.type === 'quote') return `<blockquote>${inline(b.text)}</blockquote>`;
  return `<p>${inline(b.text)}</p>`;
}

function articlePage(art, lang) {
  const a = art[lang];
  const t = T[lang];
  const u = url(lang, art.slug);
  const cover = `${PREFIX[lang]}/blog/cover-${art.slug}.svg`;
  const title = plain(a.title);
  const tpl = read(TEMPLATE[lang]);
  const bodyStart = tpl.indexOf('<body');
  const mainStart = tpl.indexOf('<main class="blog-main article-main">');
  const mainEnd = tpl.indexOf('</main>');
  if (bodyStart < 0 || mainStart < 0 || mainEnd < 0) throw new Error(`Шаблон ${TEMPLATE[lang]} не похож на статью блога`);
  const header = tpl.slice(bodyStart, mainStart);
  const footer = tpl.slice(mainEnd);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${u}#article`, mainEntityOfPage: u, url: u,
        headline: title, description: a.description, image: SITE + cover, inLanguage: lang,
        datePublished: art.date, dateModified: art.date, articleSection: t.rubrics[a.rubric] || a.rubric,
        keywords: [t.rubrics[a.rubric] || a.rubric, ...a.tags].join(', '), wordCount: words(a),
        author: { '@type': 'EducationalOrganization', '@id': `${SITE}/#organization`, name: 'AI Research Labs', url: `${SITE}/`, logo: `${SITE}/logo-airl.png` },
        publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#organization`, name: 'AI Research Labs', url: `${SITE}/`, logo: `${SITE}/logo-airl.png` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: `${SITE}${PREFIX[lang]}/` },
          { '@type': 'ListItem', position: 2, name: t.blog, item: `${SITE}${PREFIX[lang]}/blog/` },
          { '@type': 'ListItem', position: 3, name: title, item: u },
        ],
      },
    ],
  };
  const tags = [t.rubrics[a.rubric] || a.rubric, ...a.tags.slice(0, 2)];
  const sections = a.sections.map((s, i) => `<h2>${i + 1}. ${inline(s.heading)}</h2>\n${s.blocks.map(block).join('\n')}`).join('\n\n');
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)} | AI Research Labs</title>
    <link rel="canonical" href="${u}" />
    <!-- i18n:start -->
${LANGS.map((l) => `    <link rel="alternate" hreflang="${l}" href="${url(l, art.slug)}" />`).join('\n')}
    <link rel="alternate" hreflang="x-default" href="${url('ru', art.slug)}" />
    <script src="/lang-switch.js?v=1"></script>
    <!-- i18n:end -->
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="AI Research Labs" />
    <meta property="og:locale" content="${t.locale}" />
    <meta property="og:url" content="${u}" />
    <meta property="og:title" content="${esc(title)} | AI Research Labs" />
    <meta property="og:description" content="${esc(a.description)}" />
    <meta property="og:image" content="${SITE}${cover}" />
    <meta property="article:published_time" content="${art.date}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/</g, '\\u003c')}
    </script>
    <meta name="description" content="${esc(a.description)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Victor+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/blog/blog.css?v=${CSS_VERSION}" />
    <script src="/airl-attr.js?v=1"></script>
  </head>
  ${header}<main class="blog-main article-main">
        <a href="${PREFIX[lang]}/blog/" class="back-link">${esc(tpl.match(/class="back-link">([^<]*)</)[1])}</a>

        <div class="blog-post-tags article-tags">
${tags.map((x) => `          <span class="tag">${esc(x)}</span>`).join('\n')}
        </div>

        <h1 class="article-title">${esc(title)}</h1>

        <div class="article-meta">
          <div class="blog-post-author">
            <span class="author-badge">AI</span>
            <div>
              <strong>AI Research Labs</strong>
              <span>${esc(tpl.match(/<strong>AI Research Labs<\/strong>\s*<span>([^<]*)</)[1])}</span>
            </div>
          </div>
          <span><time datetime="${art.date}">${fmtDate(lang, art.date)}</time> · ${art.minutes} ${t.min}</span>
        </div>

        <figure class="article-hero">
          <img src="${cover}" alt="${esc(title)}" width="1200" height="630" />
        </figure>

        <article class="article-body">
<p class="lead">${inline(a.lead)}</p>

<div class="article-tldr" aria-label="${esc(t.tldr)}">
${a.tldr.map((x) => `  <div><b>${esc(plain(x.value))}</b><span>${inline(x.label)}</span></div>`).join('\n')}
</div>

${sections}

<h2>${esc(t.takeaway)}</h2>
<p>${inline(a.takeaway)}</p>

<div class="article-cta">
  <p>${esc(t.cta)}</p>
  <a href="${t.ctaHref}" class="article-cta-btn">${esc(t.ctaBtn)}</a>
</div>
        </article>
      ${footer}`;
}

// ---------------------------------------------------------------- списки, sitemap, llms.txt

const AUTO_START = '<!-- blog:auto:start -->';
const AUTO_END = '<!-- blog:auto:end -->';

function between(text, start, end, inner, where) {
  // Заменяет текст между метками; если меток нет — ставит их в нужное место.
  const re = new RegExp(`${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  const block = `${start}\n${inner}${inner ? '\n' : ''}${end}`;
  if (re.test(text)) return text.replace(re, () => block);
  const i = text.indexOf(where.anchor);
  if (i < 0) throw new Error(`Не нашёл место для автоматического блока: ${where.anchor}`);
  const at = where.after ? i + where.anchor.length : i;
  return text.slice(0, at) + '\n' + block + '\n' + text.slice(at);
}

function card(art, lang) {
  const a = art[lang];
  const t = T[lang];
  const tags = [t.rubrics[a.rubric] || a.rubric, ...a.tags.slice(0, 1)];
  return `          <article class="blog-post-card">
            <a href="${PREFIX[lang]}/blog/${art.slug}" class="blog-post-link">
              <div class="blog-post-cover blog-post-cover--card">
                <img src="${PREFIX[lang]}/blog/cover-${art.slug}.svg" alt="${esc(plain(a.title))}" loading="lazy" width="1200" height="630" />
              </div>
              <div class="blog-post-body">
                <div class="blog-post-tags">
${tags.map((x) => `                  <span class="tag">${esc(x)}</span>`).join('\n')}
                </div>
                <h2>${esc(plain(a.title))}</h2>
                <p>${esc(a.description)}</p>
                <div class="blog-post-footer">
                  <div class="blog-post-author"><span>AI Research Labs</span></div>
                  <span class="blog-post-meta">${fmtDate(lang, art.date)} · ${art.minutes} ${t.minShort}</span>
                </div>
              </div>
            </a>
          </article>`;
}

function updateIndex(arts, lang) {
  let html = read(INDEX[lang]);
  html = between(html, AUTO_START, AUTO_END, arts.map((a) => card(a, lang)).join('\n'), { anchor: '<div class="blog-grid">', after: true });
  // Список статей для поисковиков в JSON-LD блога
  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, open, json, close) => {
    let data;
    try { data = JSON.parse(json); } catch (e) { return m; }
    const blog = (data['@graph'] || []).find((x) => x['@type'] === 'Blog');
    if (!blog) return m;
    const auto = new Set(arts.map((a) => url(lang, a.slug)));
    blog.blogPost = [
      ...arts.map((a) => ({ '@type': 'BlogPosting', headline: plain(a[lang].title), url: url(lang, a.slug), datePublished: a.date })),
      ...(blog.blogPost || []).filter((p) => !auto.has(p.url)),
    ];
    return `${open}\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n    ${close}`;
  });
  write(INDEX[lang], html);
}

function updateSitemap(arts) {
  const entry = (art, lang) => `  <url>
    <loc>${url(lang, art.slug)}</loc>
    <lastmod>${art.date}</lastmod>
    <priority>0.7</priority>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(l, art.slug)}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url('ru', art.slug)}" />
  </url>`;
  const inner = arts.flatMap((a) => LANGS.map((l) => entry(a, l))).join('\n');
  write('sitemap.xml', between(read('sitemap.xml'), `  ${AUTO_START}`, `  ${AUTO_END}`, inner, { anchor: '</urlset>' }));
}

function updateLlms(arts) {
  let text = read('llms.txt');
  const auto = new Set(arts.map((a) => url('ru', a.slug)));
  const lines = text.split('\n').filter((l) => ![...auto].some((u) => l.includes(`(${u})`)));
  const i = lines.findIndex((l) => /^## Блог/.test(l));
  if (i < 0) { console.log('В llms.txt нет раздела «## Блог» — пропускаю'); return; }
  let j = i + 1;
  while (j < lines.length && lines[j].trim() === '') j++;
  lines.splice(j, 0, ...arts.map((a) => `- [${plain(a.ru.title)}](${url('ru', a.slug)})`));
  write('llms.txt', lines.join('\n'));
}

function render() {
  const arts = loadArticles();
  for (const art of arts) {
    for (const lang of LANGS) {
      if (!art[lang]) continue;
      write(`${PREFIX[lang].slice(1)}${PREFIX[lang] ? '/' : ''}blog/${art.slug}.html`, articlePage(art, lang));
      write(`${PREFIX[lang].slice(1)}${PREFIX[lang] ? '/' : ''}blog/cover-${art.slug}.svg`, coverSvg(art[lang], lang));
    }
  }
  for (const lang of LANGS) updateIndex(arts.filter((a) => a[lang]), lang);
  updateSitemap(arts);
  updateLlms(arts);
  console.log(`Собрано статей: ${arts.length}`);
  return arts;
}

// ---------------------------------------------------------------- запуск

(async () => {
  const cmd = process.argv[2] || 'render';
  if (cmd === 'write') {
    const art = await writeArticle();
    render();
    if (art && process.env.GITHUB_OUTPUT) {
      fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${art.slug}\ntitle=${plain(art.ru.title).replace(/\n/g, ' ')}\nurls=${LANGS.map((l) => url(l, art.slug)).join(' ')}\n`);
    }
  } else if (cmd === 'render') {
    render();
  } else {
    console.log('node scripts/blog/blog.js write | render');
    process.exit(1);
  }
})().catch((e) => {
  if (e && e.status === 400 && /credit balance/i.test(e.message || '')) {
    console.log('::error::На счёте Anthropic закончились деньги. Пополните баланс: console.anthropic.com → Settings → Billing, потом запустите workflow ещё раз.'
      + (fs.existsSync(DRAFT) ? ' Уже написанный текст сохранён в черновике и платить за него второй раз не придётся.' : ''));
  }
  console.error('Ошибка:', e.message);
  process.exit(1);
});
