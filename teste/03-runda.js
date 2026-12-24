// runda, planul, greselile, seria, progresul vechi
const { open, check, end } = require('./lib');
const raspunde = (p, ok) => p.evaluate(ok => { const q = round.questions[round.idx]; document.querySelectorAll('#card [data-i]')[q.opts.findIndex(o => o.ok === ok)].click(); }, ok);
(async () => {
  let p = await open({ gol:true });
  check('prima deschidere intreaba de unde incepi', await p.isVisible('#firstPick') && !(await p.isVisible('#todayMain')));
  check('deschiderea nu porneste seria', await p.evaluate(() => streakNow()) === 0);
  await p.click('[data-start="A1"]');
  const prim = await p.evaluate(() => round.questions.map(q => q.word.el));
  check('incepatorul primeste cuvintele de pornire', await p.evaluate(l => l.every(x => STARTER.includes(x)), prim) && prim.length === 10, prim);
  await raspunde(p, false);
  const q0 = await p.evaluate(() => round.questions[0].id);
  check('greseala intra la greseli si revine in runda', (await p.ls('mistakeIds'))[0] === q0 && await p.evaluate(() => round.questions.length) === 11);
  await p.click('#nextBtnBottom');
  for(let i = 0; i < 30 && !(await p.$('.end-screen')); i++){ await raspunde(p, true); await p.click('#nextBtnBottom'); }
  check('ecranul de final', /9 din 10/.test(await p.textContent('.score-big')), await p.textContent('#card'));
  const st = await p.ls('wordStats');
  check('numai primul raspuns conteaza', Object.values(st).every(s => s.attempts === 1) && st[q0].correct === 0, st[q0]);
  check('seria creste la raspuns', (await p.ls('streak')).count === 1);
  await p.click('#homeBtn');
  check('planul de azi e gata', /gata/.test(await p.textContent('#planNote')), await p.textContent('#planNote'));
  await p.click('#goBtn');
  await raspunde(p, true); await p.click('#exCloseBtn');
  check('runda se poate continua', /Continuă/.test(await p.textContent('#goBtn')));
  check('fara erori si fara cereri in afara', !p.errs.length && !p.out.length, [p.errs, p.out]);
  await p.done();
  // progres din v12
  const now = Date.now();
  p = await open({ ls:{ prefs:{ levels:['A1', 'B2', 'ANTSYN'], direction:'el-ro', mode:'random' }, wordStats:{ 'A1-0005':{ attempts:4, correct:4, streak:4, mistakeFlag:false, lastSeenAt:now - 40 * 864e5 }, 'ANTSYN-1':{ attempts:3, correct:2, streak:1, mistakeFlag:false, lastSeenAt:now } }, mistakeIds:['A1-0007'], myWords:[{ id:'MYWORDS-1', de:'γάτος', ro:'motan', artikel:'ο', level:'MYWORDS', category:'' }], streak:{ count:5, lastDate:null } } });
  const v = await p.evaluate(() => ({ l:prefs.levels, d:prefs.direction, due:planToday().due.length, ant:skills['ant:ANTSYN-1'], m:mistakeIds, my:myList().map(full) }));
  check('nivelurile disparute cad, restul ramane', v.l.join() === 'A1' && v.d === 'el-ro', v);
  check('cuvintele vechi intra in plan', v.due === 1, v);
  check('istoricul antonimelor trece la antrenor', v.ant && v.ant.a === 3 && v.ant.c === 2, v.ant);
  check('greselile si cuvintele mele raman', v.m[0] === 'A1-0007' && v.my[0] === 'ο γάτος', v);
  check('fara prima deschidere pentru cine are progres', !(await p.isVisible('#firstPick')));
  await p.done();
  p = await open({ ls:{ prefs:{ levels:['B2'] } } });
  check('doar niveluri disparute: ramane A1', await p.evaluate(() => prefs.levels.join()) === 'A1');
  await p.done();
  p = await open({ ls:{ wordStats:'{stricat' } });
  check('date stricate: copie pastrata si avertisment', await p.evaluate(() => localStorage.getItem('evanghelismos_wordStats_corupt')) === '{stricat' && await p.isVisible('#storageWarnBanner'));
  await p.done(); end();
})();
