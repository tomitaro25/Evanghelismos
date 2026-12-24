// offline, trecerea de la o versiune veche, cache-urile aplicatiilor-surori
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { check, end, BASE } = require('./lib');
(async () => {
  const root = path.join(__dirname, '..'), sw = fs.readFileSync(root + '/sw.js', 'utf8'), app = fs.readFileSync(root + '/app.js', 'utf8'), html = fs.readFileSync(root + '/index.html', 'utf8');
  check('aceeasi versiune in sw.js si app.js', sw.match(/CACHE_PREFIX \+ '(v\d+)'/)[1] === app.match(/APP_VERSION = '(v\d+)'/)[1]);
  const files = [...sw.matchAll(/'\.\/([^']+\.\w+)'/g)].map(m => m[1]);
  check('fisierele din sw.js exista', files.every(f => fs.existsSync(path.join(root, f))));
  check('scripturile paginii sunt salvate offline', [...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|json))"/g)].every(m => files.includes(m[1])));
  const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(new URL('README.md', BASE).href);
  await p.evaluate(async () => { for(const n of ['evanghelismos-v12', 'karteikarten-v151', 'boite-de-fiches-v54']) await (await caches.open(n)).put('/x', new Response('x')); });
  await p.goto(BASE); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller); await p.waitForTimeout(1200);
  const k = await p.evaluate(() => caches.keys());
  check('sterge numai cache-ul propriu', !k.includes('evanghelismos-v12') && k.includes('karteikarten-v151') && k.includes('boite-de-fiches-v54'), k);
  check('fara anunt de versiune la prima vizita', !(await p.isVisible('#updateBanner')));
  await c.setOffline(true); await p.reload(); await p.waitForTimeout(400);
  check('merge offline', await p.isVisible('#firstPick') && await p.evaluate(() => BUILTIN.length) === 2025);
  check('fonturile si cititorul Excel, offline', await p.evaluate(async () => { await document.fonts.load('700 20px Alegreya', 'Ευ'); return document.fonts.check('700 20px Alegreya', 'Ευ') && !!(await loadXlsx()); }));
  check('fara erori', !errs.length, errs);
  await b.close(); end();
})();
