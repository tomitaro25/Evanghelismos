// datele: ID-uri, articole, amestec de litere latine si grecesti, trimiteri intre fisiere
const { open, check, end } = require('./lib');
(async () => {
  const p = await open(), r = await p.evaluate(() => {
    const ids = VOCAB_DATA.map(x => x[0]), mixed = (t) => (t.match(/\S+/g) || []).filter(w => /[a-zăâîșț]/i.test(w) && /[\u0370-\u03ff]/.test(w));
    return { n: ids.length, dup: ids.length - new Set(ids).size, art: VOCAB_DATA.filter(x => !['', 'ο', 'η', 'το', 'οι', 'τα'].includes(x[3])).map(x => x[0]),
      gol: VOCAB_DATA.filter(x => !x[1].trim() || !x[2].trim()).length, lvl: VOCAB_DATA.filter(x => !LEVELS[x[4]]).length,
      mix: VOCAB_DATA.map(x => x[1]).concat(PHRASES.map(x => x.el), ANTSYN.map(x => x.a)).flatMap(mixed),
      latin: VOCAB_DATA.filter(x => /[a-z]/i.test(x[1])).map(x => x[1]),
      dubluri: Object.entries(BUILTIN.reduce((o, w) => { const k = full(w); (o[k] = o[k] || []).push(w.id); return o; }, {})).filter(x => x[1].length > 1),
      starter: STARTER.filter(w => !BUILTIN.some(x => x.el === w && x.level === 'A1')), plurale: Object.keys(PLURAL_BY).length - PLURAL_WORDS.length,
      ant: [ANTSYN.length, ANTSYN[0].key, ANTSYN.find(x => x.type === 'synonym').key, new Set(ANTSYN.map(x => x.key)).size], roAnt: ANTSYN.filter(x => !roOf(x.a)).map(x => x.a), phr: PHRASES.length };
  });
  check('2025 de cuvinte, ID-uri unice', r.n === 2025 && !r.dup, r);
  check('articole, texte si niveluri valide', !r.art.length && !r.gol && !r.lvl, r);
  check('fara litere amestecate in greaca', !r.mix.length && !r.latin.length, [r.mix, r.latin]);
  check('fara acelasi cuvant de doua ori', !r.dubluri.length, r.dubluri);
  check('cuvintele de pornire exista', !r.starter.length, r.starter);
  check('pluralele au cuvant', r.plurale === 0, r.plurale);
  check('antonimele pastreaza numerotarea', r.ant[1] === 'ANTSYN-1' && r.ant[2] === 'ANTSYN-119' && r.ant[0] === r.ant[3], r.ant);
  check('antonimele au traducere', !r.roAnt.length, r.roAnt);
  check('100 de expresii', r.phr === 100, r.phr);
  await p.done(); end();
})();
