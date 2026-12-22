/* Просмотр фото на страницах мероприятий: клик открывает снимок на весь экран. */
(function () {
  'use strict';
  var zooms = [].slice.call(document.querySelectorAll('.ev-zoom'));
  if (!zooms.length || !window.HTMLDialogElement) return;
  var L = { ru: ['Закрыть', 'Предыдущее фото', 'Следующее фото'], kk: ['Жабу', 'Алдыңғы фото', 'Келесі фото'], en: ['Close', 'Previous photo', 'Next photo'] }[document.documentElement.lang] || ['Close', 'Previous', 'Next'];
  var box = document.createElement('dialog');
  box.className = 'ev-box';
  var img = document.createElement('img');
  var cap = document.createElement('p');
  box.append(img, cap);
  var at = 0;
  function show(i) {
    at = (i + zooms.length) % zooms.length;
    img.src = zooms[at].dataset.full;
    img.alt = cap.textContent = zooms[at].querySelector('img').alt;
  }
  function button(cls, text, label, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text; b.setAttribute('aria-label', label);
    b.addEventListener('click', fn);
    box.appendChild(b);
  }
  button('x', '×', L[0], function () { box.close(); });
  if (zooms.length > 1) {
    button('p', '‹', L[1], function () { show(at - 1); });
    button('n', '›', L[2], function () { show(at + 1); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
  }
  box.addEventListener('click', function (e) { if (e.target === box || e.target === cap) box.close(); });
  document.body.appendChild(box);
  zooms.forEach(function (z, i) { z.addEventListener('click', function () { show(i); box.showModal(); }); });
})();
