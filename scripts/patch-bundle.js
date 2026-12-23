#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, '../assets/index-C9VrdjED.js');
let js = fs.readFileSync(bundlePath, 'utf8');

// Обновить актуальную программу и фотогалерею, не применяя исторические патчи.
// После обновления данных запустить также node scripts/build-i18n.js.
if (process.argv.includes('--refresh')) {
  js = js.replace('name:`AI for work`,city:`г. Астана`,date:``,tag:`Скоро`',
    'name:`AI for Business`,city:`6 недель`,date:``,tag:`По запросу`');
  js = require('./events/cards')(js, 'ru')
    .replace('src:e.img,alt:``,class:`past-img`', 'src:e.img,alt:e.alt,loading:`lazy`,decoding:`async`,class:`past-img`')
    .replace('null,8,wc),Z(`div`,Tc,', 'null,8,wc),Z(`span`,{class:`past-count`},j(e.count),1),Z(`div`,Tc,')
    .replace('прошедшие мероприятия', 'Проекты и встречи AIRL')
    .replace('Анонс и история мероприятий центра, на которых можно познакомиться ближе с тем, что мы делаем', 'Выберите программу для команды или посмотрите, что уже создали участники')
    .replace('Открыт набор</span><h3 class="pcard-name" data-v-e197a197>AI for work', 'Старт по согласованию</span><h3 class="pcard-name" data-v-e197a197>AI for Business')
    .replace('Практический интенсив по вайб-кодингу с Claude. Два дня — от идеи до опубликованного продукта, без единой строчки кода вручную.', 'Вместе с тренерами AIRL ваша команда соберёт ИИ-инструмент для своей работы. Например, помощника, который готовит еженедельный отчёт.')
    .replace('>2</b><span data-v-e197a197>дня интенсива', '>6</b><span data-v-e197a197>недель')
    .replace('>70%</b><span data-v-e197a197>практика', '>4</b><span data-v-e197a197>встречи в Zoom')
    .replace('>2</b><span data-v-e197a197>готовых продукта', '>1</b><span data-v-e197a197>проект команды');
  // Кнопка давно открывает отдельную страницу. Убираем неиспользуемый
  // диалог со старым двухдневным планом и имитацией отправки заявки.
  const modal = js.indexOf(',(Y(),Xi(Gn,{to:`body`},[Q(Ja,{name:`modal`}', js.indexOf('__name:`ProgramSection`'));
  if (modal !== -1) {
    const end = js.indexOf(']))}}),[[`__scopeId`,`data-v-e197a197`', modal);
    const begin = js.indexOf('__name:`ProgramSection`,setup(e){') + '__name:`ProgramSection`,setup(e){'.length;
    const render = js.indexOf('(e,d)=>(Y(),X(`section`,Ac,', begin);
    if (render < begin || modal < render || end < modal) throw new Error('Изменился компонент программ');
    js = js.slice(0, begin) + 'function c(){window.open(`/ai-for-work/`,`_blank`)}return ' + js.slice(render, modal) + js.slice(end);
  }
  if (!js.includes('class:`past-count`') || !js.includes('>AI for Business</h3>')) throw new Error('Проверьте разметку главной');
  fs.writeFileSync(bundlePath, js);
  process.exit(0);
}

const replacements = [
  // Rebrand: AI Research Lab -> AI Research Labs
  ['Z(`br`),ia(`Lab`)', 'Z(`br`),ia(`Labs`)'],
  ['AI Research Lab', 'AI Research Labs'],
  // Ценности: текст заканчивается на «...открытость»
  ['Практическая польза, научная обоснованность, этичность и безопасность, партнерство и открытость — в основе всего, чему мы учим',
   'Практическая польза, научная обоснованность, этичность и безопасность, партнерство и открытость'],
  // Hero star mark (slim gradient glyph instead of glass square)
  ['xs=`/star.png`', 'xs=`/star-mark.svg`'],
  // Footer phone number
  ['+7 777 345 34 56', '+77072314955'],
  // Footer address: Alem.ai in Astana, linked to 2GIS
  [
    'Z(`p`,null,`г. Алматы, Казахстан`)',
    'Z(`p`,null,[Z(`a`,{href:`https://2gis.kz/astana/firm/70000001098956499`,target:`_blank`,rel:`noopener`},`Alem.ai, пр. Мангилик Ел, 55/1, г. Астана`)])',
  ],
  // Footer address: three lines, as in the Meta business profile
  [
    'Z(`a`,{href:`https://2gis.kz/astana/firm/70000001098956499`,target:`_blank`,rel:`noopener`},`Alem.ai, пр. Мангилик Ел, 55/1, г. Астана`)',
    'Z(`a`,{href:`https://2gis.kz/astana/firm/70000001098956499`,target:`_blank`,rel:`noopener`},[ia(`Alem.ai, пр. Мангилик Ел, 55/1, г. Астана`),Z(`br`),ia(`Астана, Астана 010000`),Z(`br`),ia(`Казахстан`)])',
  ],
  // Footer: link to the privacy policy page (/privacy) under the copyright
  [
    'Z(`p`,{class:`footer-copy`},`Все права защищены (с) 2026`)',
    'Z(`p`,{class:`footer-copy`},`Все права защищены (с) 2026`),Z(`p`,{class:`footer-privacy`},[Z(`a`,{href:`/privacy`},`Политика конфиденциальности`)])',
  ],
  // Hero subtitle
  [
    'Центр прикладного ИИ. Мы готовим кадры для цифровой экономики Казахстана: обучаем команды и специалистов практическим навыкам работы с искусственным интеллектом',
    'Центр прикладного ИИ. Обучение ИИ для бизнеса и специалистов в Казахстане',
  ],
  // Hero CTA
  ['text:`Узнать подробнее`,onClick:a[0]||=e=>t(`#about`)', 'text:`Оставить заявку`,onClick:a[0]||=e=>t(`#contacts`)'],
  // Remove partners block from hero
  [
    'aa(`<div class="img-gradient" data-v-46599b1c></div><div class="partners-container" data-v-46599b1c><span class="partners-label" data-v-46599b1c>При поддержке:</span><div class="partners-list" data-v-46599b1c><div class="partner-badge partner-freedom" data-v-46599b1c><span data-v-46599b1c>AI &amp; Digital Ministry</span></div><div class="partner-badge partner-choco" data-v-46599b1c><span data-v-46599b1c>MSU.kz</span></div><div class="partner-badge partner-airc" data-v-46599b1c><span data-v-46599b1c>AI Research Lab</span></div></div></div>`,2)',
    'aa(`<div class="img-gradient" data-v-46599b1c></div>`,2)',
  ],
  // Mission — remove last two lines
  [
    '[`Мы обучаем команды и специалистов`,`практическим навыкам работы`,`с искусственным интеллектом.`,`Даем навыки, которые работают с первого`,`дня и приносят реальный результат.`]',
    '[`Мы обучаем команды и специалистов`,`практическим навыкам работы`,`с искусственным интеллектом.`]',
  ],
  // About — remove subtitle
  [
    'n[0]||=[Z(`div`,{class:`reveal-wrap reveal-title`},[Z(`h2`,{class:`about-title`},`О нас`)],-1),Z(`div`,{class:`reveal-wrap reveal-sub`},[Z(`p`,{class:`about-sub`},[ia(` Узнай больше о тех, кто проведёт вас`),Z(`br`),ia(` к успеху с помощью AI `)])],-1)]',
    'n[0]||=[Z(`div`,{class:`reveal-wrap reveal-title`},[Z(`h2`,{class:`about-title`},`О нас`)],-1)]',
  ],
  // About — 3 cards: mission, values, для кого мы
  [
    't=[{id:`mission`,title:`Миссия`,desc:`Мы готовим кадры для цифровой экономики Казахстана, соединяя университеты и индустрии`,img:`/1.jpg`,video:`/1.mp4`},{id:`values`,title:`Ценности`,desc:`Практическая польза, научная обоснованность, этичность и безопасность, партнерство и открытость — в основе всего, чему мы учим`,img:`/2.jpg`,video:`/2.mp4`},{id:`goal`,title:`Чем мы занимаемся`,desc:`Создаем прикладные лаборатории при вузах, обучаем сотрудников компаний на реальных бизнес-кейсах и проводим открытые программы для всех, кто хочет освоить ИИ`,img:`/3.jpg`,video:`/3.mp4`}],n=R([null,null,null])',
    't=[{id:`mission`,title:`Миссия`,desc:`Мы готовим кадры для цифровой экономики Казахстана, соединяя университеты и индустрии`,img:`/1.jpg`,video:`/1.mp4`},{id:`values`,title:`Ценности`,desc:`Практическая польза, научная обоснованность, этичность и безопасность, партнерство и открытость — в основе всего, чему мы учим`,img:`/2.jpg`,video:`/2.mp4`},{id:`audience`,title:`Для кого мы`,desc:`Для бизнеса, частных лиц и университетов — разрабатываем программы обучения ИИ под каждую аудиторию и реальные задачи`,img:`/3.jpg`,video:`/3.mp4`}],n=R([null,null,null])',
  ],
  // Team title → Кто мы
  [
    'r[0]||=[Z(`h2`,{class:`team-title`},[ia(` Команда`),Z(`br`),ia(`AI Research Lab `)],-1),Z(`p`,{class:`team-subtitle`},` Наши тренеры — практики из индустрии, которые сами каждый день работают с ИИ в реальных проектах `,-1)]',
    'r[0]||=[Z(`h2`,{class:`team-title`},`Кто мы`,-1),Z(`p`,{class:`team-subtitle`},` Создаем прикладные лаборатории при вузах, обучаем сотрудников компаний на реальных бизнес-кейсах и проводим открытые программы для всех, кто хочет освоить ИИ. Наши тренеры — практики из индустрии, которые каждый день работают с ИИ в реальных проектах `,-1)]',
  ],
  // Nav: Команда → Кто we, add Блог
  ['text:`Команда`,href:`#team`', 'text:`Кто мы`,href:`#team`'],
  [
    'Q(rs,{text:`О нас`,href:`#about`}),Q(rs,{text:`Корп обучение`,href:`#training`})',
    'Q(rs,{text:`О нас`,href:`#about`}),Q(rs,{text:`Блог`,href:`/blog/`}),Q(rs,{text:`Корп обучение`,href:`#training`})',
  ],
  // App order: Team after Hero, remove ResearchCycle
  [
    'Q(cl,{"scroll-y":t.value},null,8,[`scroll-y`]),Q(Es),Q(Ns,{"scroll-y":t.value},null,8,[`scroll-y`]),Q(Ks),Q(ec),Q(oc),Q(fc),Q(kc),Q(Yc),Q(il)',
    'Q(cl,{"scroll-y":t.value},null,8,[`scroll-y`]),Q(Es),Q(fc),Q(Ns,{"scroll-y":t.value},null,8,[`scroll-y`]),Q(Ks),Q(oc),Q(kc),Q(Yc),Q(il)',
  ],
  // Events landing links
  [
    'function f(){document.getElementById(`program`)?.scrollIntoView({behavior:`smooth`})}',
    'function f(e){if(e===0)window.open(`/ai-for-work/`,`_blank`);else if(e===1)window.open(`/ai-for-leaders/`,`_blank`);else document.getElementById(`program`)?.scrollIntoView({behavior:`smooth`})}',
  ],
  ['onClick:f,style:{cursor:`pointer`}', 'onClick:()=>f(t),style:{cursor:`pointer`}'],
  // Programs
  ['function c(){r.value=!0}', 'function c(){window.open(`/ai-for-work/`,`_blank`)}'],
  ['ia(` Узнать подробнее `,-1)', 'ia(` Подробнее о программе `,-1)'],
  ['Q(rs,{text:`Команда`})', 'Q(rs,{text:`Кто мы`})'],
  [
    'Q(rs,{text:`О нас`}),Q(rs,{text:`Корп обучение`})',
    'Q(rs,{text:`О нас`}),Q(rs,{text:`Блог`,href:`/blog/`}),Q(rs,{text:`Корп обучение`})',
  ],
  ['Q(ds,{text:`Узнать подробнее`,onClick:a})', 'Q(ds,{text:`Оставить заявку`,onClick:()=>document.getElementById(`contacts`)?.scrollIntoView({behavior:`smooth`})})'],
];

const programsOld =
  'd[4]||=aa(`<div class="pcard pcard-soon" data-v-e197a197><span class="pcard-badge pcard-badge--soon" data-v-e197a197>Корпоративное обучение</span><h3 class="pcard-name" data-v-e197a197>Для бизнеса</h3><p class="pcard-desc" data-v-e197a197>Мы разрабатываем и проводим специализированные программы обучения искусственному интеллекту для организаций, управленческих команд и ключевых функций бизнеса. Обучение построено на логике полного цикла: от понимания технологий и мировых практик до применения ИИ в рабочих процессах.</p><p class="pcard-desc" data-v-e197a197>Кому подходят: топ-менеджмент и собственники бизнеса · руководители направлений HR, Finance, Marketing, Sales, Operations · проектные и продуктовые команды.</p></div><div class="pcard pcard-soon" data-v-e197a197><span class="pcard-badge pcard-badge--soon" data-v-e197a197>Прикладные лаборатории</span><h3 class="pcard-name" data-v-e197a197>Для университетов</h3><p class="pcard-desc" data-v-e197a197>Мы создаем прикладные лаборатории при вузах и разрабатываем программы, которые готовят студентов к реальной работе с ИИ. Обучение построено на практических кейсах и работе с реальными данными индустрии.</p><p class="pcard-desc" data-v-e197a197>Кому подходят: студенты и магистранты ИТ-специальностей · преподаватели и ППС. Университет получает тренеров-практиков, программу в кредитной системе как элективный курс, руководителей дипломных проектов, зачет производственной и преддипломной практики и выпускников с навыками, которые нужны работодателям прямо сейчас.</p></div><div class="pcard pcard-soon" data-v-e197a197><span class="pcard-badge pcard-badge--soon" data-v-e197a197>Открытые программы</span><h3 class="pcard-name" data-v-e197a197>Для частных лиц</h3><p class="pcard-desc" data-v-e197a197>Мы проводим открытые программы для тех, кто хочет применять ИИ в своей работе уже сейчас. Обучаем на реальных задачах, даем датасеты и open-source инструменты, с которыми работают практики индустрии.</p><p class="pcard-desc" data-v-e197a197>Кому подходят: предприниматели и владельцы бизнеса · фрилансеры и специалисты · все, кто хочет освоить ИИ. Что получают: практические навыки, которые применяются сразу после программы, опыт работы с реальными датасетами и доступ к open-source инструментам без затрат на лицензии.</p></div>`,3)';

const programsNew =
  'd[4]||=aa(`<div class="pcard pcard-main pcard-leaders" data-v-e197a197><div class="pcard-top" data-v-e197a197><span class="pcard-badge" data-v-e197a197>Скоро</span><h3 class="pcard-name" data-v-e197a197>AI for leaders</h3><p class="pcard-desc" data-v-e197a197> Программа для руководителей и собственников бизнеса: стратегия внедрения ИИ, управление командами и принятие решений на основе данных. </p></div><div class="pcard-stats" data-v-e197a197><div class="pstat" data-v-e197a197><b data-v-e197a197>1</b><span data-v-e197a197>день интенсива</span></div><div class="pstat" data-v-e197a197><b data-v-e197a197>100%</b><span data-v-e197a197>практика</span></div><div class="pstat" data-v-e197a197><b data-v-e197a197>5+</b><span data-v-e197a197>кейсов</span></div></div><button class="pcard-btn" data-leaders-btn data-v-e197a197> Узнать подробнее <svg width="18" height="18" viewBox="0 0 20 20" fill="none" data-v-e197a197><path d="M4 16L16 4M16 4V16M16 4H4" stroke="currentColor" stroke-width="1.8" data-v-e197a197></path></svg></button></div>`,1)';

const filtered = replacements.filter(([old]) => !old.includes('pcard-soon'));
filtered.push([programsOld, programsNew]);

let changed = 0;
const failed = [];
for (const [oldStr, newStr] of filtered) {
  // Already applied: the new text contains the old one (e.g. Lab → Labs),
  // so a second run would turn «Labs» into «Labss». Skip it.
  if (newStr.includes(oldStr) && js.includes(newStr)) {
    failed.push(oldStr.slice(0, 80) + '...');
  } else if (js.includes(oldStr)) {
    js = js.replace(oldStr, newStr);
    changed++;
  } else {
    failed.push(oldStr.slice(0, 80) + '...');
  }
}

fs.writeFileSync(bundlePath, js);
console.log(`Applied ${changed}/${filtered.length} patches`);
if (failed.length) {
  console.log('Failed patches (may already be applied):');
  failed.forEach((f) => console.log(' -', f));
}
