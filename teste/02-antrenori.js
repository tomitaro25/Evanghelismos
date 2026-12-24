// fiecare intrebare generata: un singur raspuns corect, fara variante identice
const { open, check, end } = require('./lib');
(async () => {
  const p = await open(), r = await p.evaluate(() => {
    const out = {}, txt = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); };
    prefs.levels = ['A1', 'A2', 'B1', 'BIS'];
    const test = (name, qs) => { const bad = []; qs.forEach(q => { const t = q.opts.map(o => txt(o.html)), ok = q.opts.filter(o => o.ok).length; if(ok !== 1 || new Set(t).size !== t.length || t.length < 2 || t.some(x => !x || /undefined|NaN/.test(x)) || /undefined|NaN/.test(q.main + q.label + q.rule + (q.full || ''))) bad.push([q.id, txt(q.main), t]); }); out[name] = [qs.length, bad.slice(0, 5)]; };
    Object.entries(TRAINERS).forEach(([k, t]) => { let all = []; for(let i = 0; i < 60; i++) all = all.concat(t.build()); test(k, all); });
    const w = BUILTIN; test('cuvinte', w.concat(w).map(wordQuestion));
    // variantele gresite la cuvinte nu sunt traduceri bune
    const amb = []; w.forEach(x => { const q = wordQuestion(x); q.opts.filter(o => !o.ok).forEach(o => { const t = txt(o.html); if(parts(t).some(y => parts(x.ro).includes(y))) amb.push([x.el, t]); }); });
    return { out, amb, num: [0, 7, 16, 21, 100, 101, 115, 200, 342, 999].map(numEl), ora: [hourEl(1, 0), hourEl(3, 15), hourEl(4, 30), hourEl(12, 45), hourEl(2, 50), hourEl(7, 10)],
      plu: PLURAL_WORDS.flatMap(w => { const x = wrongPlurals(w, PLURAL_BY[full(w)]); return x.length < 3 || x.some(y => /ς.|[ιί]ι/.test(y)) ? [[full(w), x]] : []; }),
      acc: ['σπίτι', 'άνθρωπος', 'καλός', 'ρολόι', 'και', 'θάλασσα'].map(accentForms),
      gen: BUILTIN.filter(x => ['ο','η','το'].includes(x.art) && /excepție/.test(genderRule(x))).map(full) };
  });
  for(const k in r.out) check(`${k}: ${r.out[k][0]} intrebari bune`, r.out[k][0] > 0 && !r.out[k][1].length, r.out[k]);
  check('variantele gresite nu sunt si ele bune', !r.amb.length, r.amb);
  check('plurale gresite credibile, cate trei', !r.plu.length, r.plu);
  check('numerele', r.num.join() === 'μηδέν,επτά,δεκαέξι,είκοσι ένα,εκατό,εκατόν ένα,εκατόν δεκαπέντε,διακόσια,τριακόσια σαράντα δύο,εννιακόσια ενενήντα εννέα', r.num);
  check('orele', r.ora.join() === 'μία,τρεις και τέταρτο,τέσσερις και μισή,μία παρά τέταρτο,τρεις παρά δέκα,επτά και δέκα', r.ora);
  check('accentul: numai pe ultimele trei silabe', r.acc[0].join() === 'σπίτι,σπιτί' && r.acc[1].length === 3 && r.acc[2].join() === 'κάλος,καλός' && !r.acc[3].length && !r.acc[4].length && r.acc[5].length === 3, r.acc);
  console.log('exceptii de gen:', r.gen.join(', '));
  check('exceptiile de gen sunt putine', r.gen.length < 60, r.gen.length);
  check('fara erori', !p.errs.length, p.errs);
  await p.done(); end();
})();
