/* AI Research Labs — Firebase bridge.
   ВАЖНО: вставьте сюда конфиг вашего проекта из Firebase Console:
   Project settings → General → Your apps → SDK setup and configuration.
   Пока конфиг не вставлен, сайт работает в fallback-режиме:
   заявки уходят только в WhatsApp, задачи хранятся локально в браузере. */

window.AIRL_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDNSjN6mF5R5tVqrVtXeuOu3q6UtUdS39o",
  authDomain: "landing-page-8e314.firebaseapp.com",
  projectId: "landing-page-8e314",
  storageBucket: "landing-page-8e314.firebasestorage.app",
  messagingSenderId: "796647636375",
  appId: "1:796647636375:web:22cf9949b2e8f8bbdd58d2",
  measurementId: "G-V0VD438TFZ"
};

/* Уведомления менеджеру в Telegram («AIRL-diagnostics») отправляет сервер
   (POST /api/notify): токен бота хранится только на сервере и посетителям
   сайта больше не виден. */
window.AIRL_TELEGRAM_AGENT = { relay: '/api/notify' };

(function () {
  'use strict';

  var app = null;
  var db = null;
  var ready = null;

  function hasConfig() {
    var c = window.AIRL_FIREBASE_CONFIG || {};
    return !!(c.apiKey && c.projectId);
  }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function init() {
    if (ready) return ready;
    if (!hasConfig()) {
      ready = Promise.resolve(false);
      return ready;
    }
    ready = loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
      .then(function () {
        return loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js');
      })
      .then(function () {
        app = firebase.initializeApp(window.AIRL_FIREBASE_CONFIG);
        db = firebase.firestore();
        return true;
      })
      .catch(function (e) {
        console.warn('[AIRL] Firebase init failed:', e);
        return false;
      });
    return ready;
  }

  /* Заявка с формы → Firestore, коллекция "requests" */
  window.AIRL_saveRequest = function (data) {
    return init().then(function (ok) {
      if (!ok || !db) return false;
      return db
        .collection('requests')
        .add(Object.assign({}, data, { createdAt: new Date().toISOString() }))
        .then(function () { return true; })
        .catch(function (e) {
          console.warn('[AIRL] request save failed:', e);
          return false;
        });
    });
  };

  /* Внутренние задачи → Firestore, коллекция "tasks" (fallback: localStorage) */
  window.AIRL_tasks = {
    isCloud: function () { return init().then(function (ok) { return ok; }); },
    list: function () {
      return init().then(function (ok) {
        if (ok && db) {
          return db.collection('tasks').orderBy('createdAt', 'desc').get()
            .then(function (snap) {
              var out = [];
              snap.forEach(function (d) { out.push(Object.assign({ id: d.id }, d.data())); });
              return out;
            });
        }
        try { return JSON.parse(localStorage.getItem('airl-tasks') || '[]'); }
        catch (e) { return []; }
      });
    },
    save: function (task) {
      return init().then(function (ok) {
        if (ok && db) {
          if (task.id) {
            var id = task.id;
            var copy = Object.assign({}, task);
            delete copy.id;
            return db.collection('tasks').doc(id).set(copy).then(function () { return id; });
          }
          return db.collection('tasks').add(task).then(function (ref) { return ref.id; });
        }
        var all = [];
        try { all = JSON.parse(localStorage.getItem('airl-tasks') || '[]'); } catch (e) {}
        if (task.id) {
          all = all.map(function (t) { return t.id === task.id ? task : t; });
        } else {
          task.id = 't' + Date.now();
          all.unshift(task);
        }
        localStorage.setItem('airl-tasks', JSON.stringify(all));
        return task.id;
      });
    },
    remove: function (id) {
      return init().then(function (ok) {
        if (ok && db) return db.collection('tasks').doc(id).delete();
        var all = [];
        try { all = JSON.parse(localStorage.getItem('airl-tasks') || '[]'); } catch (e) {}
        localStorage.setItem('airl-tasks', JSON.stringify(all.filter(function (t) { return t.id !== id; })));
      });
    },
  };

  /* Уведомление о заявке — в канал AIRL-diagnostics (AIRL_TELEGRAM_AGENT).
     opts.html — текст размечен HTML (ссылки, жирный); всё, что ввёл
     посетитель, вызывающий обязан экранировать сам. */
  window.AIRL_notifyTelegram = function (text, opts) {
    return fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(text), html: !!(opts && opts.html) }),
    })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  };
})();
