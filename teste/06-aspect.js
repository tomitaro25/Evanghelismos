// navigare, marimi, contrast, taste, voce lipsa
const { open, check, end } = require('./lib');
(async () => {
  let p = await open();
  const wait = () => p.waitForTimeout(500);
  await p.click('[data-tab=cuvinte]'); await wait(); await p.goBack(); await wait(); check('Inapoi: fila Azi', await p.isVisible('#tab-azi'));
  await p.click('#goBtn'); await wait(); await p.goBack(); await wait(); check('Inapoi: iese din runda', await p.isVisible('#home'));
  await p.click('#openSheetBtn'); await wait(); await p.keyboard.press('Escape'); await wait(); check('Escape inchide Setarile', !(await p.evaluate(() => navDepth())) && await p.evaluate(() => document.activeElement.id) === 'openSheetBtn');
  await p.click('#goBtn'); await p.keyboard.press('2'); check('taste 1-4', await p.evaluate(() => round.answered)); await p.keyboard.press('Enter'); check('Enter trece mai departe', await p.evaluate(() => round.idx) === 1); await p.keyboard.press('Escape');
  await p.click('[data-tr=asculta]'); check('fara voce: explicatia', await p.isVisible('#noVoiceHelp')); await p.keyboard.press('Escape');
  await p.click('#practiceBtn'); await p.click('[data-level=A1]'); check('ramane mereu un nivel', await p.evaluate(() => prefs.levels.length) === 1);
  await p.click('[data-level=BIS]'); check('nivelul Biserica', (await p.ls('prefs')).levels.join() === 'A1,BIS');
  check('fara erori', !p.errs.length, p.errs); await p.done();
  for(const theme of ['light', 'dark']) for(const [w, z] of [[320, 1], [360, 1.7], [1280, 1]]){
    p = await open({ ctx:{ viewport:{ width:w, height:740 } }, ls:{ prefs:{ levels:['A1'] }, theme, fontZoom:String(z) } });
    const bad = [], look = async (n) => { await p.waitForTimeout(350); bad.push(...await p.evaluate(n => {
      const lum = (c) => { const v = c.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number), out = [];
      document.querySelectorAll('body *').forEach(e => {
        if(!e.getClientRects().length || e.closest('svg, .deco, [inert]') || !e.checkVisibility()) return;
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if((r.right > innerWidth + 1 || r.left < -1) && !e.closest('.hero')) out.push([n, 'iese', e.id || e.className, e.textContent.slice(0, 25)]);
        if(e.scrollWidth > e.clientWidth + 1 && cs.display !== 'inline' && e.matches('button, .row, .opt, .panel, .prompt-word, .rule')) out.push([n, 'taiat', e.id || e.className, e.textContent.slice(0, 25)]);
        if([...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && !e.closest('.home-head, [disabled], .off, .picked, option')){
          let b = e, bg; while(b && ((bg = rgb(getComputedStyle(b).backgroundColor)).length === 4 && bg[3] === 0)) b = b.parentElement;
          if(!b) return; const a = lum(rgb(cs.color)), c = lum(bg), k = (Math.max(a, c) + .05) / (Math.min(a, c) + .05); if(k < 4.45) out.push([n, 'contrast ' + k.toFixed(1), e.id || e.className, e.textContent.slice(0, 25)]);
        }
      }); return out; }, n)); };
    await look('azi');
    if(await p.evaluate(() => { const h = document.getElementById('tabTitle'); return h.scrollWidth > h.clientWidth + 1; })) bad.push(['titlul nu incape']);
    for(const t of ['cuvinte', 'vorbeste', 'progres']){ await p.evaluate(t => showTab(t), t); await look(t); }
    for(const s of ['settingsSheet', 'practiceSheet', 'aiSheet', 'addSheet', 'guideSheet']){ await p.evaluate(s => { if(s === 'aiSheet') openAiBtn.click(); else openSheet(s); document.querySelectorAll('details').forEach(d => { d.removeAttribute('name'); d.open = true; }); }, s); await look(s); await p.evaluate(() => closeSheets()); }
    for(const t of await p.evaluate(() => Object.keys(TRAINERS))){ await p.evaluate(t => { if(!exScreen.hidden) closeExercise(); openExercise(() => startTrainer(t)); document.querySelector('#card [data-i]').click(); }, t); await look(t); }
    check(`${theme}, ${w}px, text ${z * 100}%`, !bad.length && !p.errs.length, [bad.slice(0, 8), p.errs]);
    await p.done();
  }
  end();
})();
