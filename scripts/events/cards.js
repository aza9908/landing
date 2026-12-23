// Одна карточка на событие. Порядок и подписи совпадают с архивом /events/.
const events = require('./data');
module.exports = function cards(js, lang) {
  const items = events.map(e => {
    const x = e[lang];
    const n = e.img.length;
    return {
      img: e.home[0], alt: x.caps[0],
      meta: [x.date, x.city].filter(Boolean).join(' · '),
      title: x.title,
      count: lang === 'en' ? n + (n === 1 ? ' photo' : ' photos') : n + ' фото',
    };
  });
  const start = js.indexOf('let p=[', js.indexOf('name:`AI for Business`'));
  const end = js.indexOf(';return(e,r)=>(Y(),X(`section`,{id:`events`', start);
  if (start < 0 || end < start || end - start > 50000) throw new Error('Не найден блок карточек мероприятий');
  return js.slice(0, start) + 'let p=' + JSON.stringify(items) + js.slice(end);
};
