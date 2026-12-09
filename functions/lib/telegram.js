"use strict";

/*
  Два канала, строго раздельно:
  - LEADS — «AIRL-diagnostics» (t.me/airldiagnostics9089086): всё, что
    касается клиентов с airl.kz (заявка → код группы, анкета сотрудника
    заполнена). Тот же бот и канал,
    что и в firebase-bridge.js (AIRL_TELEGRAM_AGENT).
  Токены ботов в коде не хранятся (репозиторий публичный, а раньше сайт
  отдавал и этот файл): их берём из /etc/airl-landing.env —
  AIRL_TG_LEADS_TOKEN=... и AIRL_TG_TASKS_TOKEN=...
  - TASKS — внутренний «Задачи AIRL» (@AIRLtasks): сейчас сайт и функции
    сюда ничего не пишут. Заявки и диагностика сюда не отправляются.
  Если Telegram недоступен — молча пропускаем, сотруднику это никак не
  должно помешать закончить анкету.
*/

const CHANNELS = {
  leads: {
    botToken: process.env.AIRL_TG_LEADS_TOKEN || "",   // @airl9499_bot
    chatId: "-1004358402425"                                     // «AIRL-diagnostics»
  },
  tasks: {
    botToken: process.env.AIRL_TG_TASKS_TOKEN || "",
    // Числовой номер канала «Задачи AIRL»: работает и после перевода канала
    // в частный, когда имя @AIRLtasks пропадёт.
    chatId: "-1004450740658"
  }
};

// channel — "leads" или "tasks", без значения по умолчанию: каждый вызов
// обязан явно сказать, куда идёт сообщение.
// opts.html — текст размечен HTML (ссылки); всё, что пришло от посетителя,
// вызывающий обязан пропустить через escapeHtml.
async function notifyTelegram(channel, text, opts = {}) {
  const ch = CHANNELS[channel];
  if (!ch) throw new Error(`unknown telegram channel: ${channel}`);
  if (!ch.botToken) { console.error(`telegram: no token for channel ${channel} (set AIRL_TG_${channel.toUpperCase()}_TOKEN)`); return; }
  const body = { chat_id: ch.chatId, text };
  if (opts.html) {
    body.parse_mode = "HTML";
    body.disable_web_page_preview = true;
  }
  try {
    await fetch(`https://api.telegram.org/bot${ch.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch (e) {
    console.error("telegram notify failed:", e.message);
  }
}

// Файл (PDF диагностики) в тот же канал. data — Buffer.
async function sendTelegramDocument(channel, data, filename, caption) {
  const ch = CHANNELS[channel];
  if (!ch) throw new Error(`unknown telegram channel: ${channel}`);
  if (!ch.botToken) { console.error(`telegram: no token for channel ${channel}`); return false; }
  const fd = new FormData();
  fd.append("chat_id", ch.chatId);
  fd.append("caption", String(caption || "").slice(0, 1000));
  fd.append("document", new Blob([data]), filename);
  try {
    const r = await fetch(`https://api.telegram.org/bot${ch.botToken}/sendDocument`, { method: "POST", body: fd });
    return r.ok;
  } catch (e) {
    console.error("telegram document failed:", e.message);
    return false;
  }
}

function escapeHtml(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

module.exports = { notifyTelegram, sendTelegramDocument, escapeHtml };
