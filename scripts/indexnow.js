#!/usr/bin/env node
/*
  IndexNow: сообщает Bing (через него — ChatGPT и Copilot), Яндексу и другим
  поисковикам, что страницы airl.kz обновились. Аккаунт не нужен: владение
  сайтом подтверждает файл-ключ https://airl.kz/23dd6fdba3b2fc2795580228b6ffc85a.txt в корне сайта.

    node scripts/indexnow.js            — отправить все адреса из sitemap.xml
    node scripts/indexnow.js URL [URL…] — отправить только эти адреса

  Запускается сам после каждого пуша в main (.github/workflows/indexnow.yml).
*/
const fs = require('fs');
const path = require('path');

const HOST = 'airl.kz';
const KEY = '23dd6fdba3b2fc2795580228b6ffc85a';

let urls = process.argv.slice(2);
if (!urls.length) {
  const xml = fs.readFileSync(path.join(__dirname, '..', 'sitemap.xml'), 'utf8');
  urls = [...new Set([...xml.matchAll(/(?:<loc>|hreflang="[^"]+" href=")(https:\/\/airl\.kz\/[^<"]*)/g)].map((m) => m[1]))];
  urls.push('https://airl.kz/llms.txt');
}
urls = urls.filter((u) => u.startsWith('https://' + HOST + '/'));

(async () => {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  });
  // 200 и 202 — приняли; 403 — ключ на сайте не найден (сайт ещё не обновился)
  console.log(`IndexNow: HTTP ${r.status}, адресов: ${urls.length}`);
  if (r.status !== 200 && r.status !== 202) {
    console.log(await r.text().catch(() => ''));
    process.exit(1);
  }
})();
