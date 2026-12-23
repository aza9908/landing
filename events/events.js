// Ссылки работают и без JS. При поддержке dialog открываем их в одном просмотрщике.
(function () {
  'use strict';
  const photos = Array.from(document.querySelectorAll('.ev-zoom'));
  if (!photos.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const labels = {
    ru: ['Закрыть', 'Предыдущее фото', 'Следующее фото', 'Фотографии мероприятия'],
    kk: ['Жабу', 'Алдыңғы фото', 'Келесі фото', 'Іс-шара фотосуреттері'],
    en: ['Close', 'Previous photo', 'Next photo', 'Event photos'],
  }[document.documentElement.lang];
  const box = document.createElement('dialog');
  box.className = 'ev-box';
  box.setAttribute('aria-label', labels[3]);
  const image = new Image();
  const text = document.createElement('p');
  const counter = document.createElement('span');
  counter.className = 'ev-position';
  text.setAttribute('aria-live', 'polite');
  text.id = 'ev-caption';
  box.setAttribute('aria-describedby', text.id);
  box.append(image, text);
  if (photos.length > 1) box.append(counter);
  let at = 0;
  function show(index) {
    at = (index + photos.length) % photos.length;
    const photo = photos[at];
    image.src = photo.href;
    image.alt = photo.querySelector('img').alt;
    text.textContent = photo.closest('figure').querySelector('figcaption').textContent;
    counter.textContent = (at + 1) + ' / ' + photos.length;
  }
  function button(cls, icon, label, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = icon;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', action);
    box.appendChild(b);
  }
  button('x', '×', labels[0], () => box.close());
  if (photos.length > 1) {
    button('p', '‹', labels[1], () => show(at - 1));
    button('n', '›', labels[2], () => show(at + 1));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    let start;
    image.addEventListener('touchstart', (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, { passive: true });
    image.addEventListener('touchcancel', () => { start = null; });
    image.addEventListener('touchend', (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  document.body.appendChild(box);
  photos.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    show(i);
    box.showModal();
  }));
})();
