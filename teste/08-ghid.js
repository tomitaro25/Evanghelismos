// ghidul si explicatiile de la prima intalnire
const { open, check, end } = require('./lib');
(async () => {
  let p = await open({ gol:true });
  const wait = () => p.waitForTimeout(450);
  await p.click('#guideBtn');
  check('ghidul se deschide din „?”', await p.isVisible('#guideSheet summary'));
  for(const [k, t] of [['voce', '#voiceSelect'], ['date', '#backupExportBtn'], ['exersezi', '#levelChips'], ['cuvinte', '#search'], ['citire', '#card .fisa']]){
    if(!(await p.isVisible('#guideSheet'))) await p.evaluate(() => { closeSheets(); showTab('azi'); openSheet('guideSheet'); });
    await p.evaluate(k => { document.querySelector(`#guideSheet [data-go=${k}]`).closest('details').open = true; }, k);
    await p.click(`#guideSheet details[open] [data-go=${k}]`); await wait();
    check(`butonul „${k}” duce la locul lui`, await p.isVisible(t) && !(await p.evaluate(() => guideSheet.classList.contains('show'))));
  }
  check('explicatia apare prima data', await p.isVisible('.intro'));
  await p.evaluate(() => { document.querySelector('#card [data-i]').click(); nextBtnBottom.click(); });
  check('si dispare la a doua intrebare', !(await p.$('.intro')));
  await p.evaluate(() => { closeExercise(); openExercise(() => startTrainer('citire')); });
  check('nu revine', !(await p.$('.intro')));
  check('fiecare exercitiu are explicatie', await p.evaluate(() => Object.values(TRAINERS).every(t => t.intro && INTROS[t.kind]) && guideTrainers.children.length === Object.keys(TRAINERS).length));
  await p.evaluate(() => { closeExercise(); openSheet('settingsSheet'); }); await p.click('#guideRow'); await wait(); await p.goBack(); await wait();
  check('din Setari: Inapoi revine la Setari', await p.isVisible('#guideRow') && await p.evaluate(() => openSheets().length) === 1);
  check('fara erori', !p.errs.length, p.errs); await p.done();
  p = await open({ ls:{ prefs:{ levels:['A1'] }, wordStats:{ 'A1-0001':{ attempts:1, correct:1, streak:1, mistakeFlag:false, lastSeenAt:Date.now() } } } });
  await p.click('#goBtn'); check('cine are deja progres nu o vede la cuvinte', !(await p.$('.intro')));
  await p.done(); end();
})();
