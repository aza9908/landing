/*
  Страницы прошедших мероприятий: airl.kz/events/<slug> (ru), /kk/…, /en/….
  Порядок — от новых к старым. После правки: node scripts/events/build.js

  img     — картинки из events/img/, первая — главное фото страницы и карточки
  home    — фото карточки этого мероприятия в галерее главной
  p       — абзацы; можно **жирный** и [текст](ссылка)
  caps    — подписи к фото, по порядку img
  Факты берём только подтверждённые: программа, партнёр, то, что видно на фото.
*/
module.exports = [
  {
    slug: 'pavlodar-memorandum', sort: '2026-12', published: '2026-12-22',
    home: ['/events/img/pavlodar-1.jpg'],
    img: ['pavlodar-1', 'pavlodar-2', 'pavlodar-4', 'pavlodar-3'],
    ru: {
      date: 'Декабрь 2026', city: 'Павлодар', tag: 'Партнёрство',
      title: 'AI Research Labs подписал два меморандума в Павлодаре: с Торайгыров университетом и Высшим колледжем информационных технологий',
      short: 'Меморандумы с Торайгыров университетом и Высшим колледжем информационных технологий',
      lead: 'CEO AI Research Labs Жанибек Серкулов и коммерческий директор Айбек Тугелбаев приехали в Павлодар и договорились о сотрудничестве в сфере искусственного интеллекта сразу с двумя учебными заведениями.',
      p: [
        'В **Торайгыров университете** гостям показали AI Lab: возможности лаборатории, её инфраструктуру и направления работы. После экскурсии стороны подписали меморандум о сотрудничестве. В планах обмен экспертизой, совместные инициативы по развитию ИИ-компетенций и использование современных ИИ-инструментов в образовании.',
        'С **Высшим колледжем информационных технологий** знакомство началось с онлайн-встречи, а через две недели продолжилось очно. Команда AIRL увидела IT-хаб, современные лаборатории и проекты студентов. Меморандум с колледжем предусматривает обмен опытом, совместные образовательные и технологические проекты и **стажировку студентов в AI Research Labs**.',
        'Для нас это важный шаг за пределы Астаны и Алматы: прикладной ИИ нужен студентам и преподавателям в каждом регионе. О том, как мы видим такую работу, читайте в статье [«Как вузам строить прикладные ИИ-лаборатории»](/blog/ai-university-labs).',
      ],
      caps: ['Подписание меморандума с Высшим колледжем информационных технологий. Фото: @atc_pavlodar', 'Встреча в Торайгыров университете. Фото: Торайгыров университет / bilimdinews.kz', 'Знакомство с AI Lab Торайгыров университета. Фото: Торайгыров университет / bilimdinews.kz', 'Жанибек Серкулов и Айбек Тугелбаев на встрече в Павлодаре'],
    },
    kk: {
      date: '2026 ж. желтоқсан', city: 'Павлодар', tag: 'Серіктестік',
      title: 'AI Research Labs Павлодарда екі меморандумға қол қойды: Торайғыров университетімен және Ақпараттық технологиялар жоғары колледжімен',
      short: 'Торайғыров университетімен және Ақпараттық технологиялар жоғары колледжімен меморандумдар',
      lead: 'AI Research Labs CEO-сы Жанибек Серкулов пен коммерциялық директоры Айбек Тугелбаев Павлодарға келіп, жасанды интеллект саласындағы ынтымақтастық туралы бірден екі оқу орнымен келісті.',
      p: [
        '**Торайғыров университетінде** қонақтарға AI Lab таныстырылды: зертхананың мүмкіндіктері, инфрақұрылымы және жұмыс бағыттары көрсетілді. Одан кейін тараптар ынтымақтастық туралы меморандумға қол қойды. Жоспарда тәжірибе алмасу, ЖИ-құзыреттерді дамытуға арналған бірлескен бастамалар және білім беруде заманауи ЖИ-құралдарды қолдану бар.',
        '**Ақпараттық технологиялар жоғары колледжімен** танысу онлайн кездесуден басталып, екі аптадан кейін колледждің өзінде жалғасты. AIRL командасы IT-хабты, заманауи зертханаларды және студенттердің жобаларын көрді. Меморандум тәжірибе алмасуды, бірлескен білім беру және технологиялық жобаларды, сондай-ақ **студенттердің AI Research Labs-те тағылымдамадан өтуін** қарастырады.',
        'Біз үшін бұл — Астана мен Алматыдан тыс жасалған маңызды қадам: қолданбалы ЖИ әр өңірдегі студенттер мен оқытушыларға қажет. Мұндай жұмысты қалай көретініміз туралы [«ЖОО жанында қолданбалы ЖИ зертханасын қалай құру керек»](/blog/ai-university-labs) мақаласынан оқыңыз.',
      ],
      caps: ['Ақпараттық технологиялар жоғары колледжімен меморандумға қол қою. Фото: @atc_pavlodar', 'Торайғыров университетіндегі кездесу. Фото: Торайғыров университеті / bilimdinews.kz', 'Торайғыров университетінің AI Lab зертханасымен танысу. Фото: Торайғыров университеті / bilimdinews.kz', 'Жанибек Серкулов пен Айбек Тугелбаев Павлодардағы кездесуде'],
    },
    en: {
      date: 'December 2026', city: 'Pavlodar', tag: 'Partnership',
      title: 'AI Research Labs signs two memorandums in Pavlodar: with Toraighyrov University and the Higher College of Information Technologies',
      short: 'Memorandums with Toraighyrov University and the Higher College of Information Technologies',
      lead: 'AI Research Labs CEO Zhanibek Serkulov and Commercial Director Aibek Tugelbayev traveled to Pavlodar and agreed to work together on artificial intelligence with two educational institutions at once.',
      p: [
        'At **Toraighyrov University**, the guests toured the AI Lab and learned about its capabilities, infrastructure and areas of work. The two sides then signed a memorandum of cooperation. The plans include exchanging expertise, joint initiatives to build AI skills, and using modern AI tools in education.',
        'With the **Higher College of Information Technologies**, the conversation started online and continued in person two weeks later. The AIRL team saw the IT hub, modern labs and student projects. The memorandum covers sharing experience, joint educational and technology projects, and **student internships at AI Research Labs**.',
        'For us this is an important step beyond Astana and Almaty: students and faculty in every region need applied AI. Read how we approach this work in [our article on building applied AI labs at universities](/blog/ai-university-labs).',
      ],
      caps: ['Signing the memorandum with the Higher College of Information Technologies. Photo: @atc_pavlodar', 'Meeting at Toraighyrov University. Photo: Toraighyrov University / bilimdinews.kz', 'Touring the AI Lab at Toraighyrov University. Photo: Toraighyrov University / bilimdinews.kz', 'Zhanibek Serkulov and Aibek Tugelbayev at a meeting in Pavlodar'],
    },
  },
  {
    slug: 'dirui-kazakhstan', sort: '2026-12', home: ['/event-almaty-dirui-kazakhstan.jpg'], img: ['dirui-1'],
    ru: {
      date: 'Декабрь 2026', city: 'Алматы', tag: 'Корпоративное обучение',
      title: 'AI for Work для топ-менеджеров медицинской компании Dirui Kazakhstan',
      lead: 'В декабре команда AI Research Labs провела в Алматы обучение AI for Work для топ-менеджеров медицинской компании Dirui Kazakhstan.',
      p: [
        'AI for Work учит не разговорам об искусственном интеллекте, а работе с ним. Участник берёт задачу из своей практики, описывает её обычным языком и вместе с ИИ собирает рабочий инструмент. Опыт программирования для этого не нужен.',
        'Когда такое обучение проходит руководство, компания выигрывает вдвойне. Топ-менеджеры сами видят, что ИИ уже умеет, где он ошибается и какие процессы стоит поручить ему первыми. После этого ставить задачи команде становится заметно проще.',
        'Подробнее о программе — на странице [AI for Work](/ai-for-work/), а готовые решения участников собраны в разделе [«Кейсы»](/ai-for-work/cases/).',
      ],
      caps: ['Топ-менеджеры Dirui Kazakhstan и команда AI Research Labs, Алматы'],
    },
    kk: {
      date: '2026 ж. желтоқсан', city: 'Алматы', tag: 'Корпоративтік оқыту',
      title: 'Dirui Kazakhstan медициналық компаниясының топ-менеджерлеріне арналған AI for Work',
      lead: 'Желтоқсанда AI Research Labs командасы Алматыда Dirui Kazakhstan медициналық компаниясының топ-менеджерлеріне арналған AI for Work оқытуын өткізді.',
      p: [
        'AI for Work жасанды интеллект туралы айтып қана қоймай, онымен жұмыс істеуге үйретеді. Қатысушы өз тәжірибесінен міндет алып, оны қарапайым тілмен сипаттайды да, ЖИ-мен бірге жұмыс құралын жасап шығады. Ол үшін бағдарламалау тәжірибесі қажет емес.',
        'Мұндай оқытудан басшылардың өзі өткенде, компания екі есе ұтады. Топ-менеджерлер ЖИ-дің қазір не істей алатынын, қай жерде қателесетінін және оған алдымен қай процестерді тапсыру керегін өз көзімен көреді. Осыдан кейін командаға міндет қою әлдеқайда жеңілдейді.',
        'Бағдарлама туралы толығырақ — [AI for Work](/ai-for-work/) бетінде.',
      ],
      caps: ['Dirui Kazakhstan топ-менеджерлері мен AI Research Labs командасы, Алматы'],
    },
    en: {
      date: 'December 2026', city: 'Almaty', tag: 'Corporate training',
      title: 'AI for Work training for top managers of the medical company Dirui Kazakhstan',
      lead: 'In December, the AI Research Labs team ran an AI for Work training in Almaty for top managers of the medical company Dirui Kazakhstan.',
      p: [
        'AI for Work teaches people to use artificial intelligence rather than just talk about it. Each participant takes a task from their own job, describes it in plain language and builds a working tool together with AI. No programming experience is needed.',
        'When leadership goes through this training, the company wins twice. Top managers see for themselves what AI can already do, where it makes mistakes and which processes to hand over first. After that, setting tasks for the team gets much easier.',
        'Learn more on the [AI for Work](/ai-for-work/) page.',
      ],
      caps: ['Dirui Kazakhstan top managers and the AI Research Labs team, Almaty'],
    },
  },
  {
    slug: 'master-coffee', sort: '2026-11-20', home: ['/event-master-coffee.jpg'],
    img: ['master-coffee-1', 'master-coffee-2', 'master-coffee-3', 'master-coffee-4', 'master-coffee-5'],
    ru: {
      date: 'Ноябрь 2026', city: 'Астана', tag: 'Корпоративное обучение',
      title: 'Команда «Мастер Кофе» собирает свои продукты вместе с ИИ',
      lead: 'В ноябре AI Research Labs провёл в Астане обучение для команды «Мастер Кофе». Главная мысль дня: доменная экспертиза плюс ИИ равно суперсила.',
      p: [
        'Никто не знает кофейный бизнес лучше тех, кто в нём работает. Они видят, где теряются время и деньги, и понимают правила дела. ИИ добавляет то, чего раньше не хватало: умеет писать код, тексты и интерфейсы. На пересечении появляется продукт, который раньше пришлось бы заказывать разработчикам.',
        'Как устроено приложение, объясняли на примере ресторана: официант — это API, кухня — бэкенд, кладовая — база данных. А дальше была практика: участники работали за своими ноутбуками, а тренеры подходили к каждому и помогали пройти сложные места.',
        'Похожее обучение можно провести и для вашей компании: программу мы собираем под задачи конкретной команды. О том, что ИИ даёт кофейням и ресторанам, читайте в статье [«ИИ в общепите»](/blog/ai-food-service).',
      ],
      caps: ['Команда «Мастер Кофе» и тренеры AI Research Labs', 'Жанибек Серкулов объясняет устройство приложения на примере ресторана', 'Участники работают над своими проектами', 'Тренер помогает разобраться в задаче', 'Доменная экспертиза + ИИ = суперсила'],
    },
    kk: {
      date: '2026 ж. қараша', city: 'Астана', tag: 'Корпоративтік оқыту',
      title: '«Мастер Кофе» командасы ЖИ көмегімен өз өнімдерін жасап жатыр',
      lead: 'Қарашада AI Research Labs Астанада «Мастер Кофе» командасын оқытты. Күннің басты ойы: салалық тәжірибе мен ЖИ қосылса, үлкен күшке айналады.',
      p: [
        'Кофе бизнесін сол салада жұмыс істейтін адамдардан артық ешкім білмейді. Олар уақыт пен ақшаның қай жерде жоғалатынын көреді, істің қыр-сырын түсінеді. ЖИ бұрын жетіспеген нәрсені қосады: код, мәтін және интерфейс жаза алады. Осы екеуінің тоғысында бұрын әзірлеушілерге тапсырыс беруге тура келетін өнім пайда болады.',
        'Қосымшаның қалай құрылғанын мейрамхана мысалымен түсіндірдік: даяшы — API, ас үй — бэкенд, қойма — дерекқор. Одан әрі практика басталды: қатысушылар өз ноутбуктерінде жұмыс істеді, ал тренерлер әрқайсысына жеке көмектесті.',
        'Мұндай оқытуды сіздің компанияңызда да өткізуге болады: бағдарламаны нақты команданың міндеттеріне бейімдейміз. ЖИ-дің кофеханалар мен мейрамханаларға беретін пайдасы туралы [блогымыздағы мақаладан](/blog/ai-food-service) оқыңыз.',
      ],
      caps: ['«Мастер Кофе» командасы мен AI Research Labs тренерлері', 'Жанибек Серкулов қосымшаның құрылымын мейрамхана мысалымен түсіндіруде', 'Қатысушылар өз жобаларымен жұмыс істеуде', 'Тренер міндетті шешуге көмектесуде', 'Салалық тәжірибе + ЖИ = үлкен күш'],
    },
    en: {
      date: 'November 2026', city: 'Astana', tag: 'Corporate training',
      title: 'The Master Coffee team builds its own products with AI',
      lead: 'In November, AI Research Labs trained the Master Coffee team in Astana. The main idea of the day: domain expertise plus AI equals a superpower.',
      p: [
        'Nobody knows the coffee business better than the people who work in it. They see where time and money slip away and they know the rules of the trade. AI adds what used to be missing: it can write code, copy and interfaces. Where the two meet, you get a product that once had to be ordered from developers.',
        'We explained how an app works using a restaurant: the waiter is the API, the kitchen is the back end, the pantry is the database. Then came practice. Participants worked on their own laptops while trainers helped each person through the hard parts.',
        'We can run similar training for your company and shape the program around your team\'s tasks. To see what AI can do for coffee shops and restaurants, read [our article on AI in food service](/blog/ai-food-service).',
      ],
      caps: ['The Master Coffee team with AI Research Labs trainers', 'Zhanibek Serkulov explains how an app works using a restaurant as the example', 'Participants working on their projects', 'A trainer helps work through a task', 'Domain expertise + AI = superpower'],
    },
  },
  {
    slug: 'aitu-sunday-open-november', sort: '2026-11-15', home: ['/event-astana-aitu-sunday-open-nov.jpg'],
    img: ['aitu-nov-1', 'aitu-nov-3', 'aitu-nov-2'],
    ru: {
      date: '15 ноября 2026', city: 'Астана', tag: 'Открытый воркшоп',
      title: 'AITU Sunday Open: открытый воркшоп AI for Work в Астане',
      lead: '15 ноября в Astana IT University прошёл воркшоп AI for Work. Воскресенье в аудитории провели люди разного возраста, которые хотят применять ИИ в своей работе.',
      p: [
        'Воркшоп был посвящён применению инструментов искусственного интеллекта в работе. Никакой обязательной технической подготовки: достаточно ноутбука, задачи из собственной практики и желания попробовать.',
        'В конце дня участники получили именные сертификаты AI Research Labs, Astana IT University и Sunday Open из рук Жанибека Серкулова. Вместе с ним с участниками работала команда AIRL.',
        'Astana IT University — партнёр AI Research Labs, и ноябрьская встреча продолжила октябрьский [воркшоп для преподавателей университета](/events/aitu-sunday-open-faculty). Если вы хотите освоить ИИ с нуля, посмотрите программу [AI for Work](/ai-for-work/).',
      ],
      caps: ['Участники воркшопа AI for Work в Astana IT University', 'Вручение сертификатов', 'Команда AI Research Labs'],
    },
    kk: {
      date: '2026 ж. 15 қараша', city: 'Астана', tag: 'Ашық воркшоп',
      title: 'AITU Sunday Open: Астанадағы ашық AI for Work воркшопы',
      lead: '15 қарашада Astana IT University-де AI for Work воркшопы өтті. Жексенбі күнін аудиторияда ЖИ-ді өз жұмысында қолданғысы келетін әртүрлі жастағы адамдар өткізді.',
      p: [
        'Воркшоп жасанды интеллект құралдарын жұмыста қолдануға арналды. Арнайы техникалық дайындық талап етілмейді: ноутбук, өз тәжірибеңізден алынған міндет және байқап көруге деген ниет жеткілікті.',
        'Күн соңында қатысушылар AI Research Labs, Astana IT University және Sunday Open атынан берілген атаулы сертификаттарды Жанибек Серкуловтың қолынан алды. Онымен бірге қатысушылармен AIRL командасы жұмыс істеді.',
        'Astana IT University — AI Research Labs серіктесі, ал қарашадағы кездесу қазанда өткен [университет оқытушыларына арналған воркшоптың](/events/aitu-sunday-open-faculty) жалғасы болды. ЖИ-ді нөлден меңгергіңіз келсе, [AI for Work](/ai-for-work/) бағдарламасымен танысыңыз.',
      ],
      caps: ['Astana IT University-дегі AI for Work воркшопының қатысушылары', 'Сертификаттарды табыстау', 'AI Research Labs командасы'],
    },
    en: {
      date: 'November 15, 2026', city: 'Astana', tag: 'Open workshop',
      title: 'AITU Sunday Open: an open AI for Work workshop in Astana',
      lead: 'On November 15, Astana IT University hosted the AI for Work workshop. People of different ages spent their Sunday in the classroom to learn how to use AI in their jobs.',
      p: [
        'The workshop focused on using artificial intelligence tools at work. No technical background was required: a laptop, a task from your own practice and the willingness to try were enough.',
        'At the end of the day, Zhanibek Serkulov handed participants personalized certificates from AI Research Labs, Astana IT University and Sunday Open. The AIRL team worked with the group alongside him.',
        'Astana IT University is an AI Research Labs partner, and the November session followed October\'s [workshop for the university\'s faculty](/events/aitu-sunday-open-faculty). If you want to learn AI from scratch, take a look at [AI for Work](/ai-for-work/).',
      ],
      caps: ['Participants of the AI for Work workshop at Astana IT University', 'Handing out certificates', 'The AI Research Labs team'],
    },
  },
  {
    slug: 'orzu-medical-tashkent', sort: '2026-11', home: ['/event-tashkent-orzu-medical.jpg'], img: ['orzu-1'],
    ru: {
      date: 'Ноябрь 2026', city: 'Ташкент, Узбекистан', tag: 'Корпоративное обучение',
      title: 'Два дня с ИИ в Ташкенте: обучение сотрудников Orzu Medical',
      lead: 'В ноябре AI Research Labs провёл двухдневное обучение для сотрудников Orzu Medical в Ташкенте. Для нашей команды это выход за пределы Казахстана.',
      p: [
        'В медицине много работы, которую не видит пациент: документы, отчёты, расписания, переписка. Именно с таких задач удобно начинать знакомство с ИИ. Они понятны сотрудникам, повторяются каждый день, а результат легко проверить.',
        'Двух дней хватает, чтобы пройти путь от первых запросов к ИИ до собственных идей для своего отдела. При этом решения о здоровье пациента остаются за врачом: ИИ помогает с рутиной и экономит время, но не заменяет специалиста.',
        'AI Research Labs проводит корпоративное обучение в Казахстане и Центральной Азии. Мы приезжаем к вам и работаем с задачами вашей команды.',
      ],
      caps: ['Сотрудники Orzu Medical и команда AI Research Labs, Ташкент'],
    },
    kk: {
      date: '2026 ж. қараша', city: 'Ташкент, Өзбекстан', tag: 'Корпоративтік оқыту',
      title: 'Ташкентте ЖИ-мен өткен екі күн: Orzu Medical қызметкерлерін оқыту',
      lead: 'Қарашада AI Research Labs Ташкентте Orzu Medical қызметкерлеріне арналған екі күндік оқыту өткізді. Командамыз үшін бұл — Қазақстаннан тыс жердегі жұмыс.',
      p: [
        'Медицинада пациентке көрінбейтін жұмыс көп: құжаттар, есептер, кестелер, хат алмасу. ЖИ-мен танысуды дәл осындай міндеттерден бастаған ыңғайлы. Олар қызметкерлерге түсінікті, күн сайын қайталанады, ал нәтижесін тексеру оңай.',
        'Екі күн ЖИ-ге қойылған алғашқы сұраулардан өз бөліміңізге арналған идеяларға дейінгі жолды өтуге жетеді. Бұл ретте пациенттің денсаулығына қатысты шешімді дәрігер қабылдайды: ЖИ күнделікті жұмысты жеңілдетіп, уақыт үнемдейді, бірақ маманды алмастырмайды.',
        'AI Research Labs Қазақстан мен Орталық Азияда корпоративтік оқыту өткізеді. Біз сізге келіп, командаңыздың нақты міндеттерімен жұмыс істейміз.',
      ],
      caps: ['Orzu Medical қызметкерлері мен AI Research Labs командасы, Ташкент'],
    },
    en: {
      date: 'November 2026', city: 'Tashkent, Uzbekistan', tag: 'Corporate training',
      title: 'Two days of AI in Tashkent: staff training at Orzu Medical',
      lead: 'In November, AI Research Labs ran a two-day training for Orzu Medical staff in Tashkent, taking our team\'s work beyond Kazakhstan.',
      p: [
        'Healthcare involves a lot of work that patients never see: documents, reports, schedules, correspondence. These tasks are a good place to start with AI. Staff know them well, they repeat every day, and the result is easy to check.',
        'Two days are enough to go from first prompts to ideas for your own department. Decisions about a patient\'s health stay with the doctor: AI helps with routine and saves time, but it does not replace a specialist.',
        'AI Research Labs runs corporate training across Kazakhstan and Central Asia. We come to you and work on your team\'s tasks.',
      ],
      caps: ['Orzu Medical staff and the AI Research Labs team, Tashkent'],
    },
  },
  {
    slug: 'yassa-education-almaty', sort: '2026-10-4', home: ['/event-almaty-yassa-workshop.jpg'], img: ['yassa-almaty-1'],
    ru: {
      date: 'Октябрь 2026', city: 'Алматы', tag: 'ИИ-трансформация',
      title: 'ИИ-трансформация с Yassa Education: двухдневное обучение в Алматы',
      lead: 'В октябре AI Research Labs и Yassa Education провели в Алматы двухдневное обучение по ИИ-трансформации. Оно прошло в рамках меморандума между организациями.',
      p: [
        'ИИ-трансформация начинается не с покупки сервисов, а с вопроса, какие процессы в организации пора менять. На обучении разбирали примеры из мировой практики, в том числе FlyZoo Hotel от Alibaba, где цифровые технологии встроены в работу отеля.',
        'Чужой опыт полезен, когда его примеряют на себя. Поэтому после примеров разговор переходит к собственным процессам участников: что можно поручить ИИ уже сейчас, что потребует подготовки данных, а что пока лучше оставить людям.',
        'Такое же обучение прошло [в Астане](/events/yassa-education-astana). Руководителям, которые хотят составить план для своей компании, подойдёт программа [AI for Leaders](/ai-for-leaders/).',
      ],
      caps: ['Участники обучения по ИИ-трансформации, Алматы'],
    },
    kk: {
      date: '2026 ж. қазан', city: 'Алматы', tag: 'ЖИ-трансформация',
      title: 'Yassa Education-пен ЖИ-трансформация: Алматыдағы екі күндік оқыту',
      lead: 'Қазанда AI Research Labs пен Yassa Education Алматыда ЖИ-трансформация бойынша екі күндік оқыту өткізді. Ол екі ұйым арасындағы меморандум аясында өтті.',
      p: [
        'ЖИ-трансформация сервис сатып алудан емес, ұйымдағы қай процестерді өзгерту керек деген сұрақтан басталады. Оқыту барысында әлемдік тәжірибеден мысалдар талданды, соның ішінде цифрлық технологиялар қонақүй жұмысына енгізілген Alibaba компаниясының FlyZoo Hotel жобасы бар.',
        'Өзгенің тәжірибесі оны өз жағдайыңызға салыстырғанда ғана пайдалы. Сондықтан мысалдардан кейін әңгіме қатысушылардың өз процестеріне ауысады: ЖИ-ге қазірдің өзінде нені тапсыруға болады, не үшін алдымен деректерді дайындау керек, ал нені әзірге адамдарға қалдырған жөн.',
        'Дәл осындай оқыту [Астанада](/events/yassa-education-astana) да өтті. Өз компаниясына жоспар құрғысы келетін басшыларға [AI for Leaders](/ai-for-leaders/) бағдарламасы сай келеді.',
      ],
      caps: ['ЖИ-трансформация бойынша оқытуға қатысушылар, Алматы'],
    },
    en: {
      date: 'October 2026', city: 'Almaty', tag: 'AI transformation',
      title: 'AI transformation with Yassa Education: a two-day training in Almaty',
      lead: 'In October, AI Research Labs and Yassa Education ran a two-day AI transformation training in Almaty under the memorandum between the two organizations.',
      p: [
        'AI transformation does not begin with buying software. It begins with asking which processes in the organization need to change. The training looked at examples from around the world, including Alibaba\'s FlyZoo Hotel, where digital technology is built into how the hotel runs.',
        'Other people\'s experience is useful once you apply it to yourself. So after the examples, the conversation turns to participants\' own processes: what AI can take on today, what needs data preparation first, and what is better left to people for now.',
        'The same training also took place [in Astana](/events/yassa-education-astana). Leaders who want a plan for their own company can look at [AI for Leaders](/ai-for-leaders/).',
      ],
      caps: ['Participants of the AI transformation training, Almaty'],
    },
  },
  {
    slug: 'yassa-education-astana', sort: '2026-10-3', home: ['/event-yassa-ai-transformation.jpg'], img: ['yassa-astana-1'],
    ru: {
      date: 'Октябрь 2026', city: 'Астана', tag: 'ИИ-трансформация',
      title: 'Yassa Education и AI Research Labs: два дня ИИ-трансформации в Астане',
      lead: 'В октябре в Астане прошло двухдневное обучение по ИИ-трансформации. AI Research Labs провёл его в рамках меморандума с Yassa Education.',
      p: [
        'Небольшая группа и два полных дня позволяют говорить предметно. Вместо общей лекции о будущем технологий участники разбираются, как ИИ меняет ежедневную работу и с чего начать изменения в своей организации.',
        'Наш подход простой: сначала процесс, потом инструмент. Если понятно, кто выполняет задачу, сколько времени она занимает и как проверить результат, выбрать подходящее ИИ-решение намного легче.',
        'Партнёрство с Yassa Education продолжилось [обучением в Алматы](/events/yassa-education-almaty). А практический план внедрения мы описали в статье [«90 дней до первого ИИ-результата в компании»](/blog/ai-90-days).',
      ],
      caps: ['Участники двухдневного обучения, Астана'],
    },
    kk: {
      date: '2026 ж. қазан', city: 'Астана', tag: 'ЖИ-трансформация',
      title: 'Yassa Education және AI Research Labs: Астанадағы ЖИ-трансформацияның екі күні',
      lead: 'Қазанда Астанада ЖИ-трансформация бойынша екі күндік оқыту өтті. AI Research Labs оны Yassa Education-пен жасалған меморандум аясында өткізді.',
      p: [
        'Шағын топ пен толық екі күн тақырыпты нақты талқылауға мүмкіндік береді. Технологиялардың болашағы туралы жалпы дәрістің орнына қатысушылар ЖИ күнделікті жұмысты қалай өзгертетінін және өз ұйымындағы өзгерісті неден бастау керегін талдайды.',
        'Біздің ұстаным қарапайым: алдымен процесс, содан кейін құрал. Міндетті кім орындайтыны, оған қанша уақыт кететіні және нәтижені қалай тексеруге болатыны белгілі болса, қолайлы ЖИ-шешімді таңдау әлдеқайда оңай.',
        'Yassa Education-пен серіктестік [Алматыдағы оқытумен](/events/yassa-education-almaty) жалғасты. Ал ЖИ енгізудің практикалық жоспарын [блогымыздағы мақалада](/blog/ai-90-days) сипаттадық.',
      ],
      caps: ['Екі күндік оқытуға қатысушылар, Астана'],
    },
    en: {
      date: 'October 2026', city: 'Astana', tag: 'AI transformation',
      title: 'Yassa Education and AI Research Labs: two days of AI transformation in Astana',
      lead: 'In October, Astana hosted a two-day AI transformation training run by AI Research Labs under its memorandum with Yassa Education.',
      p: [
        'A small group and two full days leave room for specifics. Instead of a general lecture on the future of technology, participants work out how AI changes everyday work and where to start in their own organization.',
        'Our approach is simple: process first, tool second. Once you know who does a task, how long it takes and how to check the result, choosing the right AI solution becomes much easier.',
        'The partnership with Yassa Education continued with [training in Almaty](/events/yassa-education-almaty). We describe a practical rollout plan in [our article on the first 90 days of AI in a company](/blog/ai-90-days).',
      ],
      caps: ['Participants of the two-day training, Astana'],
    },
  },
  {
    slug: 'msu-seminar', sort: '2026-10-2', home: ['/event-astana-msu-seminar.jpg'], img: ['msu-1', 'msu-2'],
    ru: {
      date: 'Октябрь 2026', city: 'Астана', tag: 'Университеты',
      title: 'Семинар в МГУ: готов ли выпускник к работе в эпоху ИИ',
      lead: 'В октябре CEO AI Research Labs Жанибек Серкулов провёл в Астане семинар в Казахстанском филиале МГУ имени М. В. Ломоносова.',
      p: [
        'Семинар начался с контекста: Казахстан делает ставку на кадры по ИИ. На слайде — 95 вузов с ИИ-дисциплинами, 42 программы по ИИ в 30 вузах и 703 тысячи сертификатов AI-Sana. Количество растёт, и главный вопрос теперь другой: **готов ли выпускник к реальной работе**?',
        'Наш ответ: теории мало, нужны прикладные задачи. Когда студент работает с настоящими данными и видит, как его решением пользуются люди, он приходит на первую работу уже с опытом.',
        'Казахстанский филиал МГУ входит в число партнёров AI Research Labs. Как мы предлагаем строить такую практику, рассказали в статье [«Как вузам строить прикладные ИИ-лаборатории»](/blog/ai-university-labs).',
      ],
      caps: ['Жанибек Серкулов на семинаре в МГУ, Астана', 'Слайд семинара: Казахстан делает ставку на кадры по ИИ. На слайде указаны источники: МНВО РК и пресс-служба Правительства РК'],
    },
    kk: {
      date: '2026 ж. қазан', city: 'Астана', tag: 'Университеттер',
      title: 'ММУ-дағы семинар: түлек ЖИ дәуіріндегі жұмысқа дайын ба',
      lead: 'Қазанда AI Research Labs CEO-сы Жанибек Серкулов Астанада М. В. Ломоносов атындағы ММУ-дың Қазақстан филиалында семинар өткізді.',
      p: [
        'Семинар жалпы жағдайды шолудан басталды: Қазақстан ЖИ саласындағы кадрларға басымдық беріп отыр. Слайдта ЖИ пәндері бар 95 ЖОО, 30 ЖОО-дағы ЖИ бойынша 42 бағдарлама және 703 мың AI-Sana сертификаты көрсетілген. Сан өсіп келеді, енді басты сұрақ басқа: **түлек нақты жұмысқа дайын ба**?',
        'Біздің жауабымыз: теория аз, қолданбалы міндеттер керек. Студент шынайы деректермен жұмыс істеп, өз шешімін адамдардың қалай пайдаланатынын көрсе, алғашқы жұмысына тәжірибемен келеді.',
        'ММУ-дың Қазақстан филиалы — AI Research Labs серіктестерінің бірі. Мұндай тәжірибені қалай құруды ұсынатынымыз туралы [блогымыздағы мақалада](/blog/ai-university-labs) айттық.',
      ],
      caps: ['Жанибек Серкулов ММУ-дағы семинарда, Астана', 'Семинар слайды: Қазақстан ЖИ саласындағы кадрларға басымдық беріп отыр. Слайдта дереккөздер көрсетілген: ҚР ҒЖБМ және ҚР Үкіметінің баспасөз қызметі'],
    },
    en: {
      date: 'October 2026', city: 'Astana', tag: 'Universities',
      title: 'Seminar at MSU: are graduates ready to work in the age of AI?',
      lead: 'In October, AI Research Labs CEO Zhanibek Serkulov gave a seminar in Astana at the Kazakhstan Branch of Lomonosov Moscow State University.',
      p: [
        'The seminar opened with context: Kazakhstan is betting on AI talent. The slide lists 95 universities with AI courses, 42 AI programs at 30 universities and 703,000 AI-Sana certificates. The numbers are growing, so the main question has changed: **is a graduate ready for real work**?',
        'Our answer is that theory is not enough and students need applied problems. When they work with real data and see people use what they built, they arrive at their first job with experience.',
        'MSU\'s Kazakhstan Branch is an AI Research Labs partner. We explain how to set up this kind of practice in [our article on applied AI labs at universities](/blog/ai-university-labs).',
      ],
      caps: ['Zhanibek Serkulov at the MSU seminar, Astana', 'Seminar slide: Kazakhstan is betting on AI talent. Sources named on the slide: the Ministry of Science and Higher Education and the Government press service of Kazakhstan'],
    },
  },
  {
    slug: 'aitu-sunday-open-faculty', sort: '2026-10-1', home: ['/event-astana-aitu-sunday-open.jpg'], img: ['aitu-faculty-1', 'aitu-faculty-2'],
    ru: {
      date: 'Октябрь 2026', city: 'Астана', tag: 'Университеты',
      title: 'Sunday Open AITU: преподаватели университета осваивают ИИ',
      lead: 'В октябре AI Research Labs провёл воркшоп для профессорско-преподавательского состава Astana IT University в рамках Sunday Open AITU.',
      p: [
        'Студенты уже пользуются ИИ, и запретами это не изменить. Преподавателю полезнее самому разобраться в инструментах: понять, что они умеют, где ошибаются и как построить задания, в которых ИИ помогает думать, а не думает за студента.',
        'Есть и практическая сторона: подготовка материалов, проверка идей, рутинные документы. Если часть этой работы берёт на себя ИИ, у преподавателя остаётся больше времени на студентов и исследования.',
        'Astana IT University и AI Research Labs — партнёры. В ноябре сотрудничество продолжилось [открытым воркшопом AI for Work](/events/aitu-sunday-open-november).',
      ],
      caps: ['Участники воркшопа в Astana IT University', 'Партнёрство AI Research Labs и Astana IT University'],
    },
    kk: {
      date: '2026 ж. қазан', city: 'Астана', tag: 'Университеттер',
      title: 'Sunday Open AITU: университет оқытушылары ЖИ-ді меңгеруде',
      lead: 'Қазанда AI Research Labs Sunday Open AITU аясында Astana IT University-дің профессор-оқытушылар құрамына арналған воркшоп өткізді.',
      p: [
        'Студенттер ЖИ-ді қазірдің өзінде қолданып жүр, оны тыйыммен өзгерту мүмкін емес. Оқытушыға құралдарды өзі түсінгені пайдалырақ: олардың не істей алатынын, қай жерде қателесетінін біліп, ЖИ студенттің орнына ойламай, ойлануға көмектесетін тапсырмалар құруға болады.',
        'Практикалық жағы да бар: материал дайындау, идеяларды тексеру, күнделікті құжаттар. Осы жұмыстың бір бөлігін ЖИ атқарса, оқытушының студенттер мен зерттеуге арналған уақыты көбейеді.',
        'Astana IT University мен AI Research Labs — серіктестер. Қарашада ынтымақтастық [ашық AI for Work воркшопымен](/events/aitu-sunday-open-november) жалғасты.',
      ],
      caps: ['Astana IT University-дегі воркшопқа қатысушылар', 'AI Research Labs пен Astana IT University серіктестігі'],
    },
    en: {
      date: 'October 2026', city: 'Astana', tag: 'Universities',
      title: 'Sunday Open AITU: university faculty learn to work with AI',
      lead: 'In October, AI Research Labs held a workshop for Astana IT University faculty as part of Sunday Open AITU.',
      p: [
        'Students already use AI, and bans will not change that. It helps more when teachers understand the tools themselves: what they can do, where they fail, and how to design assignments in which AI helps students think instead of thinking for them.',
        'There is a practical side too: preparing materials, testing ideas, routine paperwork. When AI takes on part of that work, faculty have more time for students and research.',
        'Astana IT University and AI Research Labs are partners. The cooperation continued in November with an [open AI for Work workshop](/events/aitu-sunday-open-november).',
      ],
      caps: ['Workshop participants at Astana IT University', 'The partnership between AI Research Labs and Astana IT University'],
    },
  },
  {
    slug: 'kaizen-center-almaty', sort: '2026-08', home: ['/event-almaty-kaizen-vibecoding.jpg'], img: ['kaizen-1'],
    ru: {
      date: 'Август 2026', city: 'Алматы', tag: 'Вайб-кодинг',
      title: 'Кайдзен и вайб-кодинг: воркшоп для Кайзен центра в Алматы',
      lead: 'В августе AI Research Labs провёл в Алматы воркшоп по вайб-кодингу для Кайзен центра. Философия постоянных улучшений встретилась с инструментом, который позволяет улучшать быстро.',
      p: [
        'Кайдзен учит замечать потери и каждый день делать процесс немного лучше. Часто идея улучшения есть, а программиста под рукой нет. Вайб-кодинг закрывает этот разрыв: человек описывает нужный инструмент обычными словами, а код пишет ИИ.',
        'Так сотрудник, который лучше всех знает процесс, может сам собрать для него прототип: чек-лист, форму учёта или простую панель с показателями. Проверил на практике, увидел недочёт, попросил ИИ исправить. По сути, это тот же цикл улучшений.',
        'Kaizen Center — партнёр AI Research Labs. Попробовать вайб-кодинг самостоятельно поможет наш [пошаговый гайд по настройке Claude Code](/blog/setup-vibe-coding).',
      ],
      caps: ['Команды Кайзен центра и AI Research Labs, Алматы'],
    },
    kk: {
      date: '2026 ж. тамыз', city: 'Алматы', tag: 'Вайб-кодинг',
      title: 'Кайдзен және вайб-кодинг: Алматыдағы Кайзен орталығына арналған воркшоп',
      lead: 'Тамызда AI Research Labs Алматыда Кайзен орталығы үшін вайб-кодинг бойынша воркшоп өткізді. Үздіксіз жақсарту философиясы тез жақсартуға мүмкіндік беретін құралмен тоғысты.',
      p: [
        'Кайдзен ысырапты байқауға және процесті күн сайын аздап жақсартуға үйретеді. Көбіне жақсарту идеясы бар, бірақ қасыңызда бағдарламашы жоқ. Вайб-кодинг осы олқылықты толтырады: адам қажет құралды қарапайым сөзбен сипаттайды, ал кодты ЖИ жазады.',
        'Осылайша процесті бәрінен жақсы білетін қызметкер оның прототипін өзі жасай алады: чек-парақ, есеп формасы немесе көрсеткіштері бар қарапайым панель. Іс жүзінде тексерді, кемшілігін көрді, ЖИ-ден түзетуді сұрады. Негізінде бұл да сол жақсарту циклі.',
        'Kaizen Center — AI Research Labs серіктесі. Вайб-кодингті өз бетіңізше байқап көруге [Claude Code құралын баптау нұсқаулығы](/blog/setup-vibe-coding) көмектеседі.',
      ],
      caps: ['Кайзен орталығы мен AI Research Labs командалары, Алматы'],
    },
    en: {
      date: 'August 2026', city: 'Almaty', tag: 'Vibe coding',
      title: 'Kaizen meets vibe coding: a workshop for Kaizen Center in Almaty',
      lead: 'In August, AI Research Labs held a vibe coding workshop for Kaizen Center in Almaty. A philosophy of continuous improvement met a tool that makes improvement fast.',
      p: [
        'Kaizen teaches you to notice waste and make a process slightly better every day. Often the idea for an improvement is there but a programmer is not. Vibe coding closes that gap: a person describes the tool they need in plain words, and AI writes the code.',
        'The employee who knows the process best can then build a prototype for it: a checklist, a tracking form or a simple metrics dashboard. Try it in practice, spot a flaw, ask AI to fix it. In essence, it is the same improvement cycle.',
        'Kaizen Center is an AI Research Labs partner. To try vibe coding yourself, start with our [step-by-step Claude Code setup guide](/blog/setup-vibe-coding).',
      ],
      caps: ['The Kaizen Center and AI Research Labs teams, Almaty'],
    },
  },
  {
    slug: 'pingwin-premium', sort: '2026-07', home: ['/event-pingwin-premium.jpg', '/event-pingwin-premium-2.jpg'], img: ['pingwin-1', 'pingwin-2'],
    ru: {
      date: 'Июль 2026', city: 'Астана', tag: 'Вайб-кодинг',
      title: 'Вайб-кодинг с Claude: воркшоп для команды PINGWIN Premium в Астане',
      lead: 'В июле AI Research Labs провёл воркшоп для сотрудников PINGWIN Premium. Тема: вайб-кодинг с Claude, от слов к прототипу.',
      p: [
        'Участники собрались за одним большим столом с ноутбуками. Вместо презентации на несколько часов — практика: описать задачу обычным языком, получить от ИИ первую версию, проверить её и доработать.',
        'PINGWIN — хороший пример того, что бывает, когда команда не останавливается на обучении. За 100 дней сотрудники PINGWIN Entertainment Group **сами собрали 14 рабочих систем** для своей компании. Это результат одной конкретной команды, но он показывает, насколько ближе стала разработка к тем, кто знает бизнес изнутри.',
        'Начать можно с одной задачи. Посмотрите программу [AI for Work](/ai-for-work/) или оставьте заявку на корпоративное обучение.',
      ],
      caps: ['Команда PINGWIN Premium после воркшопа, Астана', 'Практика: участники работают с Claude'],
    },
    kk: {
      date: '2026 ж. шілде', city: 'Астана', tag: 'Вайб-кодинг',
      title: 'Claude-пен вайб-кодинг: Астанадағы PINGWIN Premium командасына арналған воркшоп',
      lead: 'Шілдеде AI Research Labs PINGWIN Premium қызметкерлеріне арналған воркшоп өткізді. Тақырыбы: Claude-пен вайб-кодинг, сөзден прототипке дейін.',
      p: [
        'Қатысушылар ноутбуктерімен бір үлкен үстел басына жиналды. Бірнеше сағаттық презентацияның орнына — практика: міндетті қарапайым тілмен сипаттау, ЖИ-ден алғашқы нұсқасын алу, оны тексеру және жетілдіру.',
        'PINGWIN — команда оқумен шектелмегенде не болатынының жақсы мысалы. PINGWIN Entertainment Group қызметкерлері 100 күнде өз компаниясы үшін **14 жұмыс жүйесін өздері жасап шықты**. Бұл — нақты бір команданың нәтижесі, бірақ ол әзірлеу ісінің бизнесті іштен білетін адамдарға қаншалықты жақындағанын көрсетеді.',
        'Бір міндеттен бастауға болады. [AI for Work](/ai-for-work/) бағдарламасымен танысыңыз немесе корпоративтік оқытуға өтінім қалдырыңыз.',
      ],
      caps: ['PINGWIN Premium командасы воркшоптан кейін, Астана', 'Практика: қатысушылар Claude-пен жұмыс істеуде'],
    },
    en: {
      date: 'July 2026', city: 'Astana', tag: 'Vibe coding',
      title: 'Vibe coding with Claude: a workshop for the PINGWIN Premium team in Astana',
      lead: 'In July, AI Research Labs held a workshop for PINGWIN Premium staff. The topic: vibe coding with Claude, from words to prototype.',
      p: [
        'Participants gathered around one large table with their laptops. Instead of hours of slides there was practice: describe a task in plain language, get a first version from AI, check it and improve it.',
        'PINGWIN is a good example of what happens when a team does not stop at training. In 100 days, PINGWIN Entertainment Group employees **built 14 working systems themselves** for their company. This is the result of one specific team, but it shows how much closer software development has moved to the people who know the business from the inside.',
        'You can start with a single task. Take a look at [AI for Work](/ai-for-work/) or send a request for corporate training.',
      ],
      caps: ['The PINGWIN Premium team after the workshop, Astana', 'Practice: participants working with Claude'],
    },
  },
  {
    slug: 'almaty-women-business', sort: '2026-03', home: ['/event-almaty-women-business.jpg'], img: ['almaty-women-1'],
    ru: {
      date: '2026', city: 'Алматы', tag: 'Для бизнеса',
      title: 'ИИ для предпринимательниц: воркшоп для женского бизнес-сообщества Алматы',
      lead: 'AI Research Labs провёл в Алматы воркшоп для женского бизнес-сообщества. Вёл встречу CEO центра Жанибек Серкулов.',
      p: [
        'У владелицы небольшого бизнеса обычно несколько ролей сразу: стратегия, продажи, маркетинг, документы. ИИ полезен именно здесь. Он готовит черновики писем и постов, помогает разобрать таблицу с продажами, собирает план и подсказывает, что упущено.',
        'Главное — относиться к нему как к помощнику, которому нужна ясная задача и проверка. Чем точнее вы описали клиента, продукт и цель, тем меньше придётся переделывать.',
        'Среди участников наших программ есть руководительницы и эксперты, которые собрали свои инструменты без опыта в программировании. Их истории — в разделе [«Кейсы участников»](/ai-for-work/cases/).',
      ],
      caps: ['Жанибек Серкулов ведёт воркшоп, Алматы'],
    },
    kk: {
      date: '2026', city: 'Алматы', tag: 'Бизнеске',
      title: 'Кәсіпкер әйелдерге арналған ЖИ: Алматы әйелдер бизнес-қауымдастығының воркшопы',
      lead: 'AI Research Labs Алматыда әйелдер бизнес-қауымдастығына арналған воркшоп өткізді. Кездесуді орталықтың CEO-сы Жанибек Серкулов жүргізді.',
      p: [
        'Шағын бизнес иесі әдетте бірнеше рөлді қатар атқарады: стратегия, сату, маркетинг, құжаттар. ЖИ дәл осы жерде пайдалы. Ол хаттар мен жазбалардың нобайын дайындайды, сату кестесін талдауға көмектеседі, жоспар құрады және ненің назардан тыс қалғанын айтады.',
        'Ең бастысы — оған анық міндет пен тексеруді қажет ететін көмекші ретінде қарау. Клиентті, өнімді және мақсатты неғұрлым дәл сипаттасаңыз, соғұрлым аз түзетуге тура келеді.',
        'Бағдарламаларымыздың қатысушылары арасында бағдарламалау тәжірибесі болмаса да, өз құралдарын жасап шыққан басшы әйелдер мен сарапшылар бар. Бағдарлама туралы [AI for Work](/ai-for-work/) бетінен оқыңыз.',
      ],
      caps: ['Воркшопты Жанибек Серкулов жүргізуде, Алматы'],
    },
    en: {
      date: '2026', city: 'Almaty', tag: 'For business',
      title: 'AI for women in business: a workshop for Almaty\'s women\'s business community',
      lead: 'AI Research Labs held a workshop in Almaty for the city\'s women\'s business community, led by CEO Zhanibek Serkulov.',
      p: [
        'The owner of a small business usually plays several roles at once: strategy, sales, marketing, paperwork. This is where AI helps. It drafts emails and posts, helps make sense of a sales spreadsheet, puts together a plan and points out what is missing.',
        'The key is to treat it as an assistant that needs a clear task and a check. The more precisely you describe the customer, the product and the goal, the less you will have to redo.',
        'Our program participants include women executives and experts who built their own tools with no programming experience. Read about the program on the [AI for Work](/ai-for-work/) page.',
      ],
      caps: ['Zhanibek Serkulov leading the workshop, Almaty'],
    },
  },
  {
    slug: 'almaty-entrepreneurs', sort: '2026-02', home: ['/event-almaty-ai-levels.jpg'], img: ['almaty-entrepreneurs-1'],
    ru: {
      date: '2026', city: 'Алматы', tag: 'Для бизнеса',
      title: 'Уровни внедрения ИИ в бизнес: воркшоп для предпринимателей Алматы',
      lead: 'AI Research Labs провёл воркшоп для предпринимателей Алматы. В центре разговора — уровни внедрения ИИ в бизнес: где компания находится сейчас и какой шаг сделать следующим.',
      p: [
        'Одни компании только пробуют чат-ассистентов, другие уже встроили ИИ в процессы. Схема с пятью уровнями помогает честно оценить себя и не перепрыгивать через ступени. Если сотрудники ещё не умеют ставить задачи ИИ, сложная автоматизация вряд ли приживётся.',
        'Для предпринимателя это прежде всего экономия: деньги идут не в модный проект, а в следующий понятный шаг. Начинать стоит с повторяющейся задачи, у которой легко измерить результат.',
        'Эта же логика лежит в основе программы [AI for Leaders](/ai-for-leaders/), где руководители составляют план внедрения на 90 дней. Оценить свою компанию можно уже сейчас с помощью [экспресс-диагностики](/diagnostics).',
      ],
      caps: ['Жанибек Серкулов рассказывает об уровнях внедрения ИИ в бизнес, Алматы'],
    },
    kk: {
      date: '2026', city: 'Алматы', tag: 'Бизнеске',
      title: 'Бизнеске ЖИ енгізу деңгейлері: Алматы кәсіпкерлеріне арналған воркшоп',
      lead: 'AI Research Labs Алматы кәсіпкерлеріне арналған воркшоп өткізді. Басты тақырып — бизнеске ЖИ енгізу деңгейлері: компания қазір қай сатыда тұр және келесі қадам қандай болуы керек.',
      p: [
        'Кейбір компаниялар чат-ассистенттерді енді ғана байқап көріп жатса, басқалары ЖИ-ді процестеріне енгізіп үлгерген. Бес деңгейлі сызба өзіңізді шынайы бағалауға және сатыдан аттап өтпеуге көмектеседі. Қызметкерлер ЖИ-ге міндет қоюды әлі білмесе, күрделі автоматтандырудың орнығуы екіталай.',
        'Кәсіпкер үшін бұл — ең алдымен үнем: ақша сәнге айналған жобаға емес, келесі түсінікті қадамға жұмсалады. Нәтижесін өлшеу оңай, қайталанатын міндеттен бастаған дұрыс.',
        'Осы қисын басшылар 90 күнге енгізу жоспарын жасайтын [AI for Leaders](/ai-for-leaders/) бағдарламасының негізінде жатыр. Компанияңызды қазірдің өзінде [экспресс-диагностика](/diagnostics) арқылы бағалай аласыз.',
      ],
      caps: ['Жанибек Серкулов бизнеске ЖИ енгізу деңгейлері туралы айтуда, Алматы'],
    },
    en: {
      date: '2026', city: 'Almaty', tag: 'For business',
      title: 'Levels of AI adoption in business: a workshop for Almaty entrepreneurs',
      lead: 'AI Research Labs held a workshop for Almaty entrepreneurs. It centered on the levels of AI adoption in business: where a company stands now and what step to take next.',
      p: [
        'Some companies are just trying chat assistants, while others have already built AI into their processes. A five-level framework helps you assess yourself honestly and avoid skipping steps. If employees cannot yet give AI a clear task, complex automation is unlikely to stick.',
        'For an entrepreneur this is above all a way to save: money goes into the next clear step instead of a fashionable project. Start with a repetitive task whose result is easy to measure.',
        'The same logic underlies [AI for Leaders](/ai-for-leaders/), where executives build a 90-day rollout plan. You can assess your company right now with our [express assessment](/diagnostics).',
      ],
      caps: ['Zhanibek Serkulov talks about the levels of AI adoption in business, Almaty'],
    },
  },
  {
    slug: 'astana-business-club', sort: '2026-01', home: ['/event-astana-agi.jpg'], img: ['astana-business-club-1'],
    ru: {
      date: '2026', city: 'Астана', tag: 'Для бизнеса',
      title: 'Будущее с ИИ: воркшоп для членов бизнес-клуба Астаны',
      lead: 'AI Research Labs провёл воркшоп для членов бизнес-клуба Астаны. Темой встречи стало то, как искусственный интеллект меняет правила для бизнеса.',
      p: [
        'Разговор о будущем полезен, только если он приводит к решениям сегодня. ИИ развивается быстро, и угадать, каким он будет через несколько лет, трудно. Зато можно подготовить компанию: навести порядок в данных, обучить людей и научиться быстро проверять идеи.',
        'Для руководителя важнее всего собственный опыт. Пока вы сами не решили с ИИ хотя бы одну рабочую задачу, сложно отличить реальную пользу от красивой презентации. Поэтому на наших встречах участники открывают ноутбуки и пробуют.',
        'Продолжить можно на программе [AI for Leaders](/ai-for-leaders/): это однодневный воркшоп для собственников и руководителей в Астане.',
      ],
      caps: ['Воркшоп для членов бизнес-клуба, Астана'],
    },
    kk: {
      date: '2026', city: 'Астана', tag: 'Бизнеске',
      title: 'ЖИ-мен бірге болашаққа: Астана бизнес-клубының мүшелеріне арналған воркшоп',
      lead: 'AI Research Labs Астана бизнес-клубының мүшелеріне арналған воркшоп өткізді. Кездесудің тақырыбы — жасанды интеллект бизнес ережелерін қалай өзгертіп жатқаны.',
      p: [
        'Болашақ туралы әңгіме бүгінгі шешімдерге жетелесе ғана пайдалы. ЖИ тез дамып келеді, оның бірнеше жылдан кейін қандай болатынын болжау қиын. Есесіне компанияны дайындауға болады: деректерді ретке келтіру, адамдарды оқыту және идеяларды тез тексеруді үйрену.',
        'Басшы үшін ең маңыздысы — жеке тәжірибе. ЖИ-мен кемінде бір жұмыс міндетін өзіңіз шешпейінше, нақты пайданы әдемі презентациядан ажырату қиын. Сондықтан біздің кездесулерде қатысушылар ноутбуктерін ашып, өздері байқап көреді.',
        'Әрі қарай [AI for Leaders](/ai-for-leaders/) бағдарламасында жалғастыруға болады: бұл — Астанадағы бизнес иелері мен басшыларға арналған бір күндік воркшоп.',
      ],
      caps: ['Бизнес-клуб мүшелеріне арналған воркшоп, Астана'],
    },
    en: {
      date: '2026', city: 'Astana', tag: 'For business',
      title: 'A future with AI: a workshop for members of an Astana business club',
      lead: 'AI Research Labs held a workshop for members of an Astana business club. The topic was how artificial intelligence is changing the rules for business.',
      p: [
        'Talking about the future is useful only when it leads to decisions today. AI moves fast, and it is hard to guess what it will look like in a few years. What you can do is prepare the company: put data in order, train people and learn to test ideas quickly.',
        'For a leader, first-hand experience matters most. Until you have solved at least one work task with AI yourself, it is hard to tell real value from a polished presentation. That is why participants at our sessions open their laptops and try it.',
        'To continue, join [AI for Leaders](/ai-for-leaders/), a one-day workshop in Astana for business owners and executives.',
      ],
      caps: ['Workshop for business club members, Astana'],
    },
  },
];
