// cautare, adaugare, voce, fisiere, backup
const fs = require('fs');
const { open, check, end, SPEECH } = require('./lib');
const file = (name, text) => ({ name, mimeType:'text/plain', buffer:Buffer.from(text) });
(async () => {
  let p = await open({ init:SPEECH });
  await p.click('[data-tab=cuvinte]');
  const first = async (q) => { await p.fill('#search', q); return p.evaluate(() => { const b = document.querySelector('#results .ph b'); return b && b.textContent; }); };
  for(const [q, a] of [['casa', 'το σπίτι'], ['casă', 'το σπίτι'], ['σπιτι', 'το σπίτι'], ['ΣΠΙΤΙ', 'το σπίτι'], ['το σπίτι', 'το σπίτι'], ['o casa', 'το σπίτι'], ['ανθρωπος', 'ο άνθρωπος'], ['σπίτια', 'το σπίτι']]) { const f = await first(q); check(`cautare „${q}”`, f === a, f); }
  await p.fill('#search', '<img src=x onerror=alert(1)>');
  check('textul cautat nu devine HTML', !(await p.$('#tab-cuvinte img')) && !p.dialogs.length);
  await p.click('#voiceRow [data-lang=el]'); await p.evaluate(() => __recs[0].say('το νερό.'));
  check('cautare cu vocea', await p.inputValue('#search') === 'το νερό' && /νερό/.test(await p.textContent('#results')));
  await p.click('#results [data-say]');
  check('se citeste cu articol', (await p.evaluate(() => __utt.pop())) === 'το νερό');
  await p.fill('#search', 'γατούλα'); await p.click('#addWordBtn');
  check('cuvantul cautat e deja scris', await p.inputValue('#addEl') === 'γατούλα');
  await p.fill('#addEl', 'η γατούλα'); await p.fill('#addRo', '<b>pisicuță</b>'); await p.click('#addSave');
  check('adaugat, cu articolul desprins', (await p.ls('myWords'))[0].artikel === 'η' && (await p.ls('myWords'))[0].de === 'γατούλα' && /<b>pisicuță<\/b>/.test(await p.textContent('#results')) && !(await p.$('#results b b')));
  check('dublu clic nu il adauga de doua ori', (await p.ls('myWords')).length === 1);
  // fisiere
  await p.setInputFiles('#fileInput', file('lista.csv', '\ufeffid;greaca;romana;artikel;nivel\n1;γάτα;pisică;η;A1\n2;σκύλος;câine;ο;A1\n3;το ψάρι;pește;;A1\n4;τρέχω;a alerga;;A1\n'));
  await p.waitForFunction(() => /Gata/.test(uploadStatus.textContent));
  const cl = await p.ls('customList');
  check('lista CSV cu „;” e pastrata', cl.words.length === 4 && cl.words[2].artikel === 'το' && cl.words[2].de === 'ψάρι', cl);
  await p.setInputFiles('#fileInput', file('rau.csv', 'x,y\n1,2\n')); await p.waitForFunction(() => /Nu s-a putut/.test(uploadStatus.textContent));
  check('fisierul gresit nu strica lista', (await p.ls('customList')).words.length === 4);
  const xb = await p.evaluate(async () => { const X = await loadXlsx(), wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['greaca','romana','artikel'],['α','unu',''],['β','doi',''],['γ','trei',''],['δ','patru',''],['ε','cinci','']]), 'a'); return X.write(wb, { type:'base64' }); });
  await p.setInputFiles('#fileInput', { name:'l.xlsx', mimeType:'application/octet-stream', buffer:Buffer.from(xb, 'base64') }); await p.waitForFunction(() => /l\.xlsx/.test(uploadStatus.textContent));
  check('lista Excel', (await p.ls('customList')).words.length === 5);
  await p.reload(); await p.waitForTimeout(200);
  check('lista ramane dupa reincarcare', await p.evaluate(() => customWords().length) === 5);
  // backup
  await p.evaluate(() => { localStorage.setItem('evanghelismos_claudeApiKey', 'sk-ant-secret'); recordAnswer('A1-0002', true); });
  const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => backupExportBtn.click())]);
  const text = fs.readFileSync(await d.path(), 'utf8'), bk = JSON.parse(text);
  check('backup fara cheia Claude', bk._app === 'Evanghelismos' && !/sk-ant/.test(text) && /A1-0002/.test(text));
  await p.done();
  p = await open({ ls:{ prefs:{ levels:['A2'] }, wordStats:{ 'A2-0001':{ attempts:1, correct:1, streak:1, mistakeFlag:false, lastSeenAt:Date.now() } } } });
  await p.setInputFiles('#backupFileInput', file('b.json', text)); await p.waitForTimeout(1500);
  const w = await p.ls('wordStats');
  check('importul uneste, nu inlocuieste', w['A2-0001'] && w['A1-0002'] && (await p.ls('myWords')).length === 1 && (await p.ls('prefs')).levels[0] === 'A2', w);
  // backup facut cu v12
  const v12 = { _app:'Evanghelismos', _version:1, data:{ evanghelismos_wordStats:JSON.stringify({ 'A1-0009':{ attempts:2, correct:1, streak:1, mistakeFlag:false, lastSeenAt:1.7e12 } }), evanghelismos_streak:JSON.stringify({ count:3, lastDate:'2025-01-01' }) } };
  await p.setInputFiles('#backupFileInput', file('v12.json', JSON.stringify(v12))); await p.waitForTimeout(1500);
  check('backupul din v12 se importa', (await p.ls('wordStats'))['A1-0009'].attempts === 2);
  for(const [n, t] of [['alt', '{"_app":"Karteikarten","data":{}}'], ['stricat', 'abc'], ['foarte vechi', '{"_app":"Evanghelismos","data":{"wordStats":"{}"}}']]){ await p.evaluate(() => { backupStatus.textContent = ''; }); await p.setInputFiles('#backupFileInput', file('x.json', t)); await p.waitForFunction(() => backupStatus.textContent); check(`backup ${n}: refuzat`, /nu este|nu se poate|incompatibil/i.test(await p.textContent('#backupStatus'))); }
  check('fara erori', !p.errs.length, p.errs);
  await p.done(); end();
})();
