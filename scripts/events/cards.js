// Карточки прошедших мероприятий в галерее главной: [дата | город, подпись].
// Карточки без ссылок: только фото и подпись.
const CARDS = [
  {
    img: "/event-pingwin-premium.jpg",
    ru: ["Июль 2026 | Астана","Воркшоп для сотрудников PINGWIN Premium Астана"],
    kk: ["2026 ж. шілде | Астана","PINGWIN Premium Астана қызметкерлеріне арналған воркшоп"],
    en: ["July 2026 | Astana","Workshop for the PINGWIN Premium Astana team"],
  },
  {
    img: "/event-pingwin-premium-2.jpg",
    ru: ["Июль 2026 | Астана","Воркшоп для сотрудников PINGWIN Premium Астана"],
    kk: ["2026 ж. шілде | Астана","PINGWIN Premium Астана қызметкерлеріне арналған воркшоп"],
    en: ["July 2026 | Astana","Workshop for the PINGWIN Premium Astana team"],
  },
  {
    img: "/event-almaty-women-business.jpg",
    ru: ["2026 | Алматы","Воркшоп для женского бизнес сообщества Алматы"],
    kk: ["2026 | Алматы","Алматыдағы әйелдер бизнес-қауымдастығына арналған воркшоп"],
    en: ["2026 | Almaty","Workshop for Almaty's women's business community"],
  },
  {
    img: "/event-almaty-kaizen-vibecoding.jpg",
    ru: ["Август 2026 | Алматы","AI воркшоп по вайбкодингу для Кайзен центра в Алматы"],
    kk: ["2026 ж. тамыз | Алматы","Алматыдағы Кайзен орталығына арналған вайб-кодинг бойынша ЖИ-воркшоп"],
    en: ["August 2026 | Almaty","AI vibe coding workshop for Kaizen Center in Almaty"],
  },
  {
    img: "/event-astana-aitu-sunday-open.jpg",
    ru: ["Октябрь 2026 | Астана","Sunday Open AITU, воркшоп для учителей"],
    kk: ["2026 ж. қазан | Астана","Sunday Open AITU, мұғалімдерге арналған воркшоп"],
    en: ["October 2026 | Astana","Sunday Open AITU, workshop for teachers"],
  },
  {
    img: "/event-astana-msu-seminar.jpg",
    ru: ["Октябрь 2026 | Астана","Семинар в МГУ"],
    kk: ["2026 ж. қазан | Астана","ММУ-дағы семинар"],
    en: ["October 2026 | Astana","Seminar at MSU"],
  },
  {
    img: "/event-yassa-ai-transformation.jpg",
    ru: ["Октябрь 2026 | Астана","2-дневное обучение по ИИ-трансформации в рамках меморандума с Yassa Education"],
    kk: ["2026 ж. қазан | Астана","Yassa Education-пен меморандум аясындағы ЖИ-трансформация бойынша 2 күндік оқыту"],
    en: ["October 2026 | Astana","2-day AI transformation training under the memorandum with Yassa Education"],
  },
  {
    img: "/event-almaty-yassa-workshop.jpg",
    ru: ["Октябрь 2026 | Алматы","2-дневное обучение по ИИ-трансформации в рамках меморандума с Yassa Education"],
    kk: ["2026 ж. қазан | Алматы","Yassa Education-пен меморандум аясындағы ЖИ-трансформация бойынша 2 күндік оқыту"],
    en: ["October 2026 | Almaty","2-day AI transformation training under the memorandum with Yassa Education"],
  },
  {
    img: "/event-tashkent-orzu-medical.jpg",
    ru: ["Ноябрь 2026 | Ташкент, Узбекистан","2-дневное обучение сотрудников в Orzu Medical"],
    kk: ["2026 ж. қараша | Ташкент, Өзбекстан","Orzu Medical қызметкерлеріне арналған 2 күндік оқыту"],
    en: ["November 2026 | Tashkent, Uzbekistan","2-day staff training at Orzu Medical"],
  },
  {
    img: "/event-astana-aitu-sunday-open-nov.jpg",
    ru: ["15 ноября, 2026 | Астана","AITU Sunday Open воркшоп"],
    kk: ["2026 ж. 15 қараша | Астана","AITU Sunday Open воркшопы"],
    en: ["November 15, 2026 | Astana","AITU Sunday Open workshop"],
  },
  {
    img: "/event-master-coffee.jpg",
    ru: ["Ноябрь 2026 | Астана","Обучение Мастер Кофе"],
    kk: ["2026 ж. қараша | Астана","Мастер Кофе компаниясында оқыту"],
    en: ["November 2026 | Astana","Master Coffee training"],
  },
  {
    img: "/event-almaty-dirui-kazakhstan.jpg",
    ru: ["Декабрь 2026 | Алматы","Обучение AI for work для ТОП менеджеров медицинской компании Dirui Kazakhstan"],
    kk: ["2026 ж. желтоқсан | Алматы","Dirui Kazakhstan медициналық компаниясының топ-менеджерлеріне арналған AI for work оқытуы"],
    en: ["December 2026 | Almaty","AI for work training for top managers of the medical company Dirui Kazakhstan"],
  },
  {
    img: "/events/img/pavlodar-1.jpg",
    ru: ["Декабрь 2026 | Павлодар","Меморандумы с Торайгыров университетом и Высшим колледжем информационных технологий"],
    kk: ["2026 ж. желтоқсан | Павлодар","Торайғыров университетімен және Ақпараттық технологиялар жоғары колледжімен меморандумдар"],
    en: ["December 2026 | Pavlodar","Memorandums with Toraighyrov University and the Higher College of Information Technologies"],
  },
];
module.exports = function cards(js, lang) {
  const items = CARDS.map((c) => ({ img: c.img, alt: c[lang][1], meta: c[lang][0], title: c[lang][1] }));
  const start = js.indexOf('let p=[', js.indexOf('name:`AI for Business`'));
  const end = js.indexOf(';return(e,r)=>(Y(),X(`section`,{id:`events`', start);
  if (start < 0 || end < start || end - start > 50000) throw new Error('Не найден блок карточек мероприятий');
  return js.slice(0, start) + 'let p=' + JSON.stringify(items) + js.slice(end);
};
