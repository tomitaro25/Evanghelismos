/* Ευαγγελισμός: greaca pentru vorbitorii de romana. Datele sunt in vocab-data.js si greek-data.js, partea
   comuna cu aplicatiile-surori in commun.js, traducerea cu AI in ai.js. */
const APP_VERSION = 'v14'; // aceeasi ca in sw.js
const $ = (id) => document.getElementById(id);
const esc = escapeHtml;
const gr = (t) => `<span lang="el">${esc(t)}</span>`;
// in romana, de la 20 in sus (dar nu 101-119) se pune „de”: 5 cuvinte, 25 de cuvinte, 105 cuvinte
const count = (n, one, many) => n === 1 ? `1 ${one}` : `${n} ${n === 0 || (n % 100 > 0 && n % 100 < 20) ? '' : 'de '}${many}`;

/* ---------- date ---------- */
const GENDER = { 'ο':'m', 'η':'f', 'το':'n', 'οι':'f', 'τα':'n' }; // „οι”/„τα” = cuvinte numai la plural
const toWord = (id, el, ro, art, level) => ({ id, el, ro, art, g: GENDER[art] || '', level, type: art ? 'n' : /^a[ -]/.test(ro) ? 'v' : /[ ]/.test(el) ? 'e' : 'o' });
const BUILTIN = VOCAB_DATA.map(r => toWord(r[0], r[1], r[2], r[3], r[4]));
const LEVELS = { A1:'A1', A2:'A2', B1:'B1', BIS:'Biserică și sărbători', MYWORDS:'Cuvintele mele' };
const LEVEL_HINT = { ...LEVELS, BIS:'Biserică', Custom:'Lista ta' };
const DIRECTION_AGNOSTIC_LEVELS = new Set(); // cerut de commun.js
const full = (w) => w.art ? `${w.art} ${w.el}` : w.el;
const fullHtml = (w) => w.art ? `<span lang="el"><span class="art art-${w.g}">${w.art}</span> ${esc(w.el)}</span>` : gr(w.el);
const PLURAL_BY = {}; // „articol singular” -> plural
Object.entries(PLURALS).forEach(([art, list]) => list.split(', ').forEach(p => { const [s, pl] = p.split(' '); PLURAL_BY[`${art} ${s}`] = pl; }));
const PL_ART = { 'ο':'οι', 'η':'οι', 'το':'τα' };
const RIVALS = {};
NEAR.forEach(g => g.forEach(a => g.forEach(b => { if(a !== b) (RIVALS[a] = RIVALS[a] || new Set()).add(b); })));
const areRivals = (a, b) => !!(RIVALS[a.el] && RIVALS[a.el].has(b.el));

/* ---------- stare ---------- */
let wordStats = {}, mistakeIds = [], dayLog = {}, skills = {}, currentStreak = { count:0, lastDate:null };
let newPerDay = 10, myWords = [], customList = null, byId = {}, chosen = false;
let prefs = { levels:['A1'], direction:'mixed' };
const cleanPrefs = (o)=>{
  if(!isPlainObject(o)) return null;
  const levels = Array.isArray(o.levels) ? o.levels.filter(l => Object.hasOwn(LEVELS, l)) : []; // B2, EXT si ANTSYN din versiunile vechi cad aici
  return { levels, direction: ['mixed','el-ro','ro-el'].includes(o.direction) ? o.direction : 'mixed', newPerDay: [5,10,15,20].includes(o.newPerDay) ? o.newPerDay : 10 };
};
function indexWords(){
  byId = {};
  BUILTIN.concat(myList(), customWords()).forEach(w => { byId[w.id] = w; });
}
const myList = () => myWords.map(w => toWord(w.id, w.de, w.ro, w.artikel, 'MYWORDS'));
const customWords = () => customList ? customList.words.map(w => toWord(w.id, w.de, w.ro, w.artikel, 'Custom')) : [];
function loadAll(){
  wordStats = readStored(K('wordStats'), cleanWordStats, {});
  mistakeIds = readStored(K('mistakeIds'), cleanMistakeIds, []);
  dayLog = readStored(K('days'), cleanDayLog, {});
  skills = readStored(K('skills'), cleanArtStats, {});
  myWords = readStored(K('myWords'), cleanMyWords, []);
  customList = readStored(K('customList'), cleanCustomList, null);
  currentStreak = readStored(K('streak'), cleanStreak, { count:0, lastDate:null });
  const p = readStored(K('prefs'), cleanPrefs, null);
  chosen = !!p;
  if(p){ prefs = { levels:p.levels, direction:p.direction }; newPerDay = p.newPerDay; }
  indexWords();
  if(!prefs.levels.length && !(customList && customList.active)) prefs.levels = ['A1'];
  // antonimele si sinonimele exersate pana la v12 stateau printre cuvinte: istoricul lor trece la antrenor
  Object.keys(wordStats).forEach(id=>{ const s = wordStats[id], k = 'ant:' + id; if(/^ANTSYN-\d+$/.test(id) && !skills[k]) skills[k] = { a:s.attempts, c:s.correct, s:s.streak, t:s.lastSeenAt || 0 }; });
}
function saveStats(){ writeStored(K('wordStats'), wordStats); }
function saveMistakes(){ writeStored(K('mistakeIds'), mistakeIds); }
function savePrefs(){ chosen = true; writeStored(K('prefs'), { ...prefs, newPerDay }); }
function saveMyWords(){ const ok = writeStored(K('myWords'), myWords); indexWords(); return ok; }
function refreshStreak(){ if(currentStreak.lastDate !== localDateStr(new Date())) currentStreak = updateStreak(); }
function showStorageWarning(text){ $('storageWarnText').textContent = text; $('storageWarnBanner').style.display = 'flex'; }
$('storageWarnClose').addEventListener('click', ()=>{ $('storageWarnBanner').style.display = 'none'; });
$('storageWarnBtn').addEventListener('click', ()=> $('backupExportBtn').click());
// aplicatia deschisa in doua ferestre: preluam ce a salvat cealalta
window.addEventListener('storage', (e)=>{ if(e.key && e.key.startsWith(CFG.prefix)){ loadAll(); if(!homeScreen.hidden) refreshHome(); } });

const allWordsById = () => byId;
const customOn = () => !!(customList && customList.active);
const activeWords = () => BUILTIN.concat(myList()).filter(w => prefs.levels.includes(w.level)).concat(customOn() ? customWords() : []);
// cuvintele noi vin in ordine: intai cele de pornire, apoi dupa frecventa; cele vazute, la intamplare
const STARTER_RANK = Object.fromEntries(STARTER.map((w, i) => [w, i]));
const newRank = (w, i) => w.level === 'A1' && w.el in STARTER_RANK ? STARTER_RANK[w.el] - 1000 : i;
function weightedSample(list, n){
  const fresh = list.filter(w => !(wordStats[w.id] && wordStats[w.id].attempts)).map((w, i) => [newRank(w, i), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return fresh.slice(0, n).concat(shuffle(list.filter(w => !fresh.includes(w))).slice(0, Math.max(0, n - fresh.length)));
}

/* ---------- reguli ---------- */
const strip = (t) => t.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
// genul dupa terminatie; numarat pe vocabularul aplicatiei
function genderRule(w){
  const e = strip(w.el), names = { m:'masculin', f:'feminin', n:'neutru' };
  const R = (re, g, text) => re.test(e) ? text + (w.g === g ? '' : ` Aici e excepție: ${names[w.g]}.`) : '';
  return R(/μα$/, 'n', 'Cuvintele în -μα sunt aproape toate neutre.')
    || (/ος$/.test(e) ? (w.g === 'm' ? 'Cele mai multe cuvinte în -ος sunt masculine.' : w.g === 'n' ? 'Atenție: unele cuvinte în -ος sunt neutre. Le înveți cu articolul: το δάσος, το μέρος.' : 'Puține cuvinte în -ος sunt feminine: η είσοδος, η έξοδος, η οδός.') : '')
    || R(/[αηεου]ς$/, 'm', 'Cuvintele în -ας, -ης, -ες sunt aproape toate masculine.')
    || R(/[αη]$/, 'f', 'Cuvintele în -α și -η sunt aproape toate feminine.')
    || R(/[οιυ]$/, 'n', 'Cuvintele în -ο și -ι sunt aproape toate neutre.')
    || 'Cuvânt împrumutat, care nu își schimbă forma. Cele mai multe sunt neutre.';
}
const glosbeUrl = (t) => 'https://ro.glosbe.com/el/ro/' + encodeURIComponent(t.split(/[,(/]/)[0].trim());
function wordRule(w){
  const pl = PLURAL_BY[full(w)], v = VERBS.find(x => x.pres[0] === w.el), out = [];
  if(pl) out.push(`<b>${gr(full(w))}</b>, ${gr(`${PL_ART[w.art]} ${pl}`)}`);
  if(w.art === 'τα' || w.art === 'οι') out.push('se folosește numai la plural');
  if(v) out.push(gr(v.pres.join(', ')));
  return out.join(' · ');
}

/* ---------- numere ---------- */
const UNITS = ['μηδέν','ένα','δύο','τρία','τέσσερα','πέντε','έξι','επτά','οκτώ','εννέα','δέκα','έντεκα','δώδεκα','δεκατρία','δεκατέσσερα','δεκαπέντε','δεκαέξι','δεκαεπτά','δεκαοκτώ','δεκαεννέα'];
const TENS = [,, 'είκοσι','τριάντα','σαράντα','πενήντα','εξήντα','εβδομήντα','ογδόντα','ενενήντα'];
const HUNDREDS = [, 'εκατό','διακόσια','τριακόσια','τετρακόσια','πεντακόσια','εξακόσια','επτακόσια','οκτακόσια','εννιακόσια'];
function numEl(n){
  if(n >= 100){ const h = Math.floor(n / 100), rest = n % 100; return (h === 1 && rest ? 'εκατόν' : HUNDREDS[h]) + (rest ? ' ' + numEl(rest) : ''); }
  if(n >= 20) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + UNITS[n % 10] : '');
  return UNITS[n];
}
const HOURS = [, 'μία','δύο','τρεις','τέσσερις','πέντε','έξι','επτά','οκτώ','εννέα','δέκα','έντεκα','δώδεκα'];
function hourEl(h, m){
  const now = HOURS[h], next = HOURS[h % 12 + 1];
  return m === 0 ? now : m === 15 ? `${now} και τέταρτο` : m === 30 ? `${now} και μισή` : m === 45 ? `${next} παρά τέταρτο` : m < 30 ? `${now} και ${numEl(m)}` : `${next} παρά ${numEl(60 - m)}`;
}

/* ---------- intrebari ---------- */
/* Orice intrebare are aceeasi forma:
   { id, kind, label, main (html), say, opts:[{ html, ok, say }], rule (html), full (html dupa raspuns), cls, three, word } */
const optEl = (t, ok, say = t) => ({ html: gr(t), ok, say });
const optRo = (t, ok) => ({ html: esc(t), ok });
const uniq = (list) => [...new Set(list)];
const pickOthers = (list, n) => shuffle(uniq(list)).slice(0, n);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const parts = (s) => s.replace(/\([^)]*\)/g, '').split(/[,;/]/).map(x => x.trim().toLowerCase().replace(/^(-|a )/, '')).filter(Boolean);

function wordQuestion(w){
  const dir = prefs.direction === 'mixed' ? (Math.random() < 0.5 ? 'el-ro' : 'ro-el') : prefs.direction;
  const mine = parts(w.ro), fits = (o) => o.id !== w.id && o.el !== w.el && !areRivals(w, o) && !parts(o.ro).some(x => mine.includes(x));
  const others = [], near = BUILTIN.filter(o => o.type === w.type && o.level === w.level && fits(o));
  [near, BUILTIN.filter(o => o.type === w.type && fits(o)), BUILTIN.filter(fits)].forEach(pool=>{
    if(others.length < 3) shuffle(pool).forEach(o=>{ // nici variantele gresite intre ele nu se confunda
      if(others.length < 3 && !others.some(x => x.el === o.el || areRivals(x, o) || parts(x.ro).some(y => parts(o.ro).includes(y)))) others.push(o);
    });
  });
  const extra = wordRule(w), link = `<a href="${glosbeUrl(w.el)}" target="_blank" rel="noopener noreferrer">Vezi pe Glosbe</a>`;
  const base = { id: w.id, kind:'cuv', word: w, rule: (extra ? extra + '<br>' : '') + link, cls: w.g };
  const opt = (o, ok) => dir === 'el-ro' ? optRo(o.ro, ok) : { html: fullHtml(o), ok, say: full(o) };
  const opts = shuffle([opt(w, true), ...others.map(o => opt(o, false))]);
  return dir === 'el-ro' ? { ...base, label:'Ce înseamnă', main: fullHtml(w), len: full(w).length, say: full(w), opts } : { ...base, label:'În greacă', main: esc(w.ro), len: w.ro.length, opts };
}

// alege dintr-un antrenor: ce ai gresit revine des, ce stii bine rar, ce e nou pe rand
function pickSkill(kind, items, n = 10){
  const key = (x) => `${kind}:${x.key}`;
  const seen = items.filter(x => skills[key(x)]), fresh = items.filter(x => !skills[key(x)]).slice(0, 40);
  const weight = (s) => !s ? 1 : s.s === 0 ? 5 : s.s === 1 ? 1.5 : 0.6 / s.s;
  return seen.concat(fresh).map(x => [Math.pow(Math.random(), 1 / weight(skills[key(x)])), x]).sort((a, b) => b[0] - a[0]).slice(0, n)
    .map(([, x]) => ({ ...x.make(), id: key(x), kind }));
}
// antrenoarele folosesc nivelurile alese; daca sunt prea putine cuvinte potrivite, tot vocabularul A1
const levelWords = (f) => { const l = activeWords().filter(f); return l.length >= 20 ? l : l.concat(BUILTIN.filter(w => w.level === 'A1' && !l.some(x => x.id === w.id) && f(w))); };

/* citirea: litere, grupuri de litere, cuvinte cu majuscule */
const buildSounds = () => pickSkill('cit', [
  ...SOUNDS.map(([key, part, w, good, bad, why]) => ({ key, make: ()=>{
    const at = w.indexOf(part);
    return { label:'Cum se citește partea colorată?', main: `<span lang="el">${w.slice(0, at)}<span class="hl">${part}</span>${w.slice(at + part.length)}</span>`, len: w.length, say: w, sayLate: true,
      opts: shuffle([optRo(good, true), ...bad.map(x => optRo(x, false))]), rule: esc(why) };
  } })),
  ...SIGNS.map(([key, w, good, bad, ro]) => ({ key: 'S-' + key, make: ()=>({
    label:'Cum se citește?', main: gr(w), len: w.length, opts: shuffle([optRo(good, true), ...bad.map(x => optRo(x, false))]), rule: `Înseamnă <b>${esc(ro)}</b>. Scris cu majuscule, cuvântul nu are accent.` }) }))
]);

/* ο / η / το */
const buildArticle = () => pickSkill('art', levelWords(w => ['ο','η','το'].includes(w.art) && !w.el.includes(' ')).map(w => ({ key: w.id, make: ()=>({
  word: w, three: true, label: `${w.ro}: ce articol are?`, main: gr(w.el), len: w.el.length, cls: w.g, full: fullHtml(w), say: full(w), sayLate: true,
  opts: [['ο','m','masculin'],['η','f','feminin'],['το','n','neutru']].map(([a, g, t]) => ({ html: `${gr(a)}<small>${t}</small>`, ok: a === w.art, g })),
  rule: esc(genderRule(w)) }) })));

/* accentul: mutam semnul pe celelalte silabe (cel mult a treia de la coada) */
const TONOS = { α:'ά', ε:'έ', η:'ή', ι:'ί', ο:'ό', υ:'ύ', ω:'ώ' };
const HOMOGRAPHS = new Set('ποτε νομος ωμος χωρος γερος ματια αλλα φορα θεα αλλου δουλεια πεινα κατω μονο παιδια φιλη χαλι καμαρα μετρο γενια ζεστη αργος ποια πως που η ή'.split(' '));
function accentForms(word){
  const w = word.toLowerCase(), base = strip(w);
  if(/[ϊϋΐΰ]/.test(w) || / /.test(w) || HOMOGRAPHS.has(base)) return [];
  const nuclei = [...base.matchAll(/αι|ει|οι|υι|ου|αυ|ευ|[αεηιουω]/g)].map(m => m.index + m[0].length - 1);
  const forms = nuclei.slice(-3).map(i => base.slice(0, i) + TONOS[base[i]] + base.slice(i + 1));
  return forms.length > 1 && forms.includes(w) ? forms : []; // „ρολόι”, „τσάι”: accentul desparte literele, le lasam deoparte
}
const buildAccent = () => pickSkill('acc', levelWords(w => accentForms(w.el).length > 1 && w.el === w.el.toLowerCase()).map(w => ({ key: w.id, make: ()=>({
  word: w, label: `${w.ro}: unde cade accentul?`, main: gr(strip(w.el)), len: w.el.length, cls: w.g, full: gr(w.el), say: w.el, sayLate: true,
  opts: shuffle(accentForms(w.el).map(f => optEl(f, f === w.el, f === w.el ? f : null))),
  rule: 'Accentul stă mereu pe una dintre ultimele trei silabe. La grupuri ca αι, ει, ου, semnul se scrie pe a doua literă.' }) })));

/* pluralul */
const PL_RULE = { οι:'Masculin în -ος: pluralul e în -οι.', ες:'-ας, -ης, -α și multe în -η fac pluralul în -ες.', εις:'Unele feminine în -η și masculinele în -έας fac pluralul în -εις.', δες:'Unele cuvinte primesc -δες: παππούδες, καφέδες.', ματα:'Neutru în -μα: pluralul e în -ματα, iar accentul se poate muta.', ια:'Neutru în -ι: pluralul adaugă -α.', α:'Neutru în -ο: pluralul e în -α.', η:'Neutru în -ος: pluralul e în -η.' };
function pluralRule(w, p){
  if(p === w.el) return 'Cuvânt împrumutat: rămâne la fel și la plural.';
  const e = strip(p), s = strip(w.el);
  if(w.g === 'f' && /οι$/.test(e)) return 'Femininele în -ος fac pluralul în -οι, ca masculinele.';
  if(/α$/.test(e) && !/[οι]$|μα$/.test(s)) return 'Neutru cu plural în -τα: se învață ca atare.';
  return PL_RULE[Object.keys(PL_RULE).sort((a, b) => b.length - a.length).find(x => e.endsWith(x))] || '';
}
function wrongPlurals(w, p){
  const s = w.el, stem = s.replace(/(ος|ός|ας|άς|ης|ής|ές|ούς|ως|ώς|ο|ό|η|ή|α|ά|ι|ί|ού)$/, ''), acc = strip(stem) === stem;
  const ends = acc ? ['οί','ές','ά','ιά','είς'] : ['οι','ες','α','ια','εις','η'];
  return pickOthers(ends.map(e => stem + e).filter(x => x !== p && x !== s && strip(x) !== strip(p) && !/[ιί]ι/.test(x)), 3);
}
const PLURAL_WORDS = Object.keys(PLURAL_BY).map(k => BUILTIN.find(w => full(w) === k)).filter(Boolean);
const buildPlural = () => pickSkill('plu', PLURAL_WORDS.map(w => ({ key: w.id, make: ()=>{
  const p = PLURAL_BY[full(w)], both = `${full(w)}, ${PL_ART[w.art]} ${p}`;
  return { word: w, label: `${w.ro}: și la plural?`, main: `${gr(`${full(w)}, ${PL_ART[w.art]}`)} <span class="blank"></span>`, len: 20, cls: w.g, full: gr(both), say: both, sayLate: true,
    opts: shuffle([optEl(p, true), ...wrongPlurals(w, p).map(x => optEl(x, false, null))]), rule: esc(pluralRule(w, p)) };
} })));

/* verbele */
const PERSONS = ['εγώ','εσύ','αυτός, αυτή','εμείς','εσείς','αυτοί, αυτές'];
const TENSES = { pres:['la prezent',''], past:['la trecut','χθες '], fut:['la viitor','αύριο '] };
const TENSE_RULE = { pres:'', past:'', fut:'Viitorul: θα și forma scurtă a verbului. După να (să) vine aceeași formă.<br>' };
const buildVerbs = () => pickSkill('ver', ['pres','past','fut'].flatMap(t => VERBS.filter(v => v[t]).map(v => ({ key: `${v.key}-${t}`, make: ()=>{
  const p = rnd(0, 5), good = v[t][p], who = PERSONS[p].split(',')[0], th = t === 'fut' ? ' θα' : '';
  const pool = v[t].concat(v.pres, v.past, v.fut || []).filter(x => x !== good && !(t === 'fut' && x === v.pres[p])); // „θα γράφω” exista si el
  const lead = `${TENSES[t][1]}${who}${th}`;
  return { label: `${v.ro}, ${TENSES[t][0]}`, main: `${gr(lead)} <span class="blank"></span>`, full: gr(`${lead} ${good}`), len: 18, say: `${lead} ${good}`, sayLate: true,
    opts: shuffle([optEl(good, true), ...pickOthers(pool, 3).map(x => optEl(x, false))]),
    rule: `${TENSE_RULE[t]}${gr((t === 'fut' ? 'θα ' : '') + v[t].join(', '))}${v.note ? '<br>' + esc(v.note) : ''}` };
} }))));

/* numere, preturi, ore */
function numberChoices(n, fmt){
  const c = [n % 10 * 10 + Math.floor(n / 10) % 10, n + 10, n - 10, n + 1, n + 100, n < 20 ? n + 50 : n - 1].filter(x => x > 0 && x < 1000 && x !== n);
  return pickOthers(c.map(fmt).filter(x => x !== fmt(n)), 3);
}
const numRule = (n) => n < 7 || n === 10 ? 'De la 1 la 10, numerele se învață pe rând.' : n < 10 ? 'Se spune și εφτά, οχτώ, εννιά.' : n < 13 ? 'έντεκα și δώδεκα sunt cuvinte aparte.' : n < 20 ? 'De la 13 la 19: δεκα- lipit de cifră.' : n < 100 ? (n % 10 ? 'Zecile, apoi unitatea, fără „și”: είκοσι ένα.' : 'O zece rotundă: se învață ca atare.') : n < 200 ? 'εκατό singur, dar εκατόν când urmează ceva: εκατόν δέκα.' : 'Sutele se termină în -κόσια: διακόσια, τριακόσια.';
const buildNumbers = () => pickSkill('num', [
  ...[0,1,2,3].map(i => ({ key: 'cit' + i, make: ()=>{ const n = [rnd(1, 10), rnd(11, 19), rnd(20, 99), rnd(20, 99)][i];
    return { label:'Ce număr este?', main: gr(numEl(n)), len: numEl(n).length, say: numEl(n), opts: shuffle([optRo(String(n), true), ...numberChoices(n, String).map(x => optRo(x, false))]), rule: numRule(n) }; } })),
  ...[0,1,2].map(i => ({ key: 'spune' + i, make: ()=>{ const n = i === 0 ? rnd(11, 30) : i === 1 ? rnd(31, 99) : rnd(100, 999);
    return { label:'În greacă', main: String(n), len: 4, full: `${n} = ${gr(numEl(n))}`, say: numEl(n), sayLate: true, opts: shuffle([optEl(numEl(n), true), ...numberChoices(n, numEl).map(x => optEl(x, false))]), rule: numRule(n) }; } })),
  ...[0,1].map(i => ({ key: 'pret' + i, make: ()=>{ const n = i ? rnd(20, 150) : rnd(2, 19), f = (x) => `${numEl(x)} ευρώ`;
    return { label:'Spune prețul', main: `${n} €`, len: 5, full: `${n} € = ${gr(f(n))}`, say: f(n), sayLate: true, opts: shuffle([optEl(f(n), true), ...numberChoices(n, f).map(x => optEl(x, false))]), rule: '„Ευρώ” este neutru și nu se schimbă: τρία ευρώ, τέσσερα ευρώ.' }; } })),
  ...[0,1,2,3].map(i => ({ key: 'ora' + i, make: ()=>{
    const h = rnd(1, 12), m = [0, shuffle([15, 45])[0], 30, shuffle([10, 20, 40, 50])[0]][i], t = hourEl(h, m), clock = `${h}:${String(m).padStart(2, '0')}`;
    const bad = [hourEl(h % 12 + 1, m), hourEl((h + 10) % 12 + 1, m), hourEl(h, (m + 30) % 60), hourEl(h, m === 15 ? 30 : 15)].filter(x => x !== t);
    return { label:'Cât este ceasul?', main: clock, len: 5, full: `${clock} = ${gr(t)}`, say: `η ώρα είναι ${t}`, sayLate: true, opts: shuffle([optEl(t, true), ...pickOthers(bad, 3).map(x => optEl(x, false))]),
      rule: 'και adaugă, παρά scade. Orele sunt la feminin: μία, τρεις, τέσσερις.' };
  } }))
]);

/* ascultare: cere o voce greceasca */
function likeness(a, b){ // cate litere comune la inceput si la sfarsit
  let i = 0, j = 0;
  while(i < a.length && a[i] === b[i]) i++;
  while(j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return i + j - Math.abs(a.length - b.length);
}
const soundOf = (t) => strip(t).replace(/ει|οι|υι|η|υ/g, 'ι').replace(/αι/g, 'ε').replace(/ω/g, 'ο').replace(/(.)\1/g, '$1'); // scrieri diferite, acelasi sunet
const buildListen = () => { const all = levelWords(w => !w.el.includes(' ') && w.el.length > 3); return pickSkill('asc', all.map(w => ({ key: w.id, make: ()=>{
  const near = all.filter(o => soundOf(o.el) !== soundOf(w.el)).map(o => [likeness(w.el, o.el) + Math.random(), o]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
  return { word: w, listen: true, label:'Ascultă, apoi alege', main:'', say: w.el, full: fullHtml(w), len: w.el.length, opts: shuffle([optEl(w.el, true), ...near.map(o => optEl(o.el, false))]), rule: `<b>${esc(w.ro)}</b>` };
} }))); };

/* antonime si sinonime: pozitia in lista da ID-ul (ANTSYN-1, ANTSYN-2...), deci o pereche scoasa lasa loc gol („-”) */
const ANT = 'μεγάλος μικρός, καλός κακός, καινούργιος παλιός, εύκολος δύσκολος, όμορφος άσχημος, φτωχός πλούσιος, δυνατός αδύναμος, γρήγορος αργός, ζεστός κρύος, ανοιχτός κλειστός, ψηλός κοντός, χοντρός λεπτός, καθαρός βρώμικος, γεμάτος άδειος, νέος γέρος, ζωντανός νεκρός, φωτεινός σκοτεινός, δίκαιος άδικος, γενναίος δειλός, υγιής άρρωστος, φιλικός εχθρικός, ήσυχος θορυβώδης, ασφαλής επικίνδυνος, αληθινός ψεύτικος, πρώτος τελευταίος, πάνω κάτω, μέσα έξω, αριστερά δεξιά, εδώ εκεί, πριν μετά, πολύ λίγο, ναι όχι, αρχή τέλος, ζωή θάνατος, φίλος εχθρός, αγάπη μίσος, μέρα νύχτα, καλοκαίρι χειμώνας, μπροστά πίσω, -, -, φτηνός ακριβός, δημόσιος ιδιωτικός, εύκολος περίπλοκος, ισχυρός αδύναμος, παλιός σύγχρονος, σωστός λάθος, χαρούμενος λυπημένος, φωνάζω ψιθυρίζω, ανεβαίνω κατεβαίνω, αρχίζω τελειώνω, ανοίγω κλείνω, δίνω παίρνω, αγοράζω πουλάω, θυμάμαι ξεχνάω, βρίσκω χάνω, κερδίζω χάνω, γεννιέμαι πεθαίνω, ρωτάω απαντάω'.split(', ');
const SYN = 'όμορφος ωραίος, χαρούμενος ευτυχισμένος, δουλειά εργασία, αρχίζω ξεκινάω, ξέρω γνωρίζω, θέλω επιθυμώ, δρόμος οδός, χαρά ευτυχία, φόβος τρόμος, πρόβλημα ζήτημα, τελειώνω ολοκληρώνω, μεγάλος τεράστιος, αγαπώ λατρεύω, δουλεύω εργάζομαι, δίνω προσφέρω, νομίζω πιστεύω, ζητώ απαιτώ, σπίτι κατοικία, γρήγορος ταχύς, -'.split(', ');
const ANTSYN = [];
[[ANT, 'antonym'], [SYN, 'synonym']].reduce((n, [list, type]) => { list.forEach((p, i) => { const [a, b] = p.split(' '); if(b) ANTSYN.push({ key:`ANTSYN-${n + 2 * i + 1}`, type, a, b }, { key:`ANTSYN-${n + 2 * i + 2}`, type, a:b, b:a }); }); return n + 2 * list.length; }, 0);
const EXTRA_RO = { ήσυχος:'liniștit', περίπλοκος:'complicat', σύγχρονος:'modern', λάθος:'greșit', ψιθυρίζω:'a șopti', πεθαίνω:'a muri', ταχύς:'rapid' };
const roOf = (el) => { const w = BUILTIN.find(x => x.el === el); return w ? w.ro : EXTRA_RO[el] || ''; };
const elType = (el) => /(ω|ώ|μαι)$/.test(el) && !/^(πάνω|κάτω|έξω|εδώ|πίσω)$/.test(el) ? 'v' : /[οό]ς$|ής$/.test(el) ? 'a' : 'x';
const buildOpposites = () => pickSkill('ant', ANTSYN.map(e => ({ key: e.key, make: ()=>{
  const linked = ANTSYN.filter(x => x.a === e.a || x.a === e.b).map(x => x.b), pool = uniq(ANTSYN.map(x => x.a)).filter(x => x !== e.a && x !== e.b && !linked.includes(x) && !(RIVALS[e.b] && RIVALS[e.b].has(x)) && !(RIVALS[e.a] && RIVALS[e.a].has(x)));
  const same = shuffle(pool.filter(x => elType(x) === elType(e.b))), bad = same.concat(shuffle(pool.filter(x => !same.includes(x)))).slice(0, 3);
  return { label: e.type === 'antonym' ? 'Care este opusul?' : 'Care are un sens apropiat?', main: gr(e.a), len: e.a.length, say: e.a, sum: `${roOf(e.a)} – ${roOf(e.b)}`, full: `${gr(e.a)} ${e.type === 'antonym' ? '↔' : '≈'} ${gr(e.b)}`,
    opts: shuffle([optEl(e.b, true), ...bad.map(x => optEl(x, false))]), rule: `${gr(e.a)}: ${esc(roOf(e.a))} · ${gr(e.b)}: ${esc(roOf(e.b))}` };
} })));

/* cuvinte care insala, tu sau dumneavoastra */
const buildFalse = () => pickSkill('fal', FALSE_FRIENDS.map(([id, w, sense, trap, trapEl, why]) => ({ key: id, make: ()=>{
  const others = pickOthers(FALSE_FRIENDS.filter(x => x[0] !== id && x[2] !== trap && x[2] !== sense && x[3] !== sense).map(x => x[2]), 2);
  return { label:'Atenție, înșală! Ce înseamnă', main: gr(w), len: w.length, say: w, opts: shuffle([optRo(sense, true), optRo(trap, false), ...others.map(x => optRo(x, false))]), rule: `${esc(why)}<br>„${esc(trap)}” se spune <b>${gr(trapEl)}</b>.` };
} })));
const buildPolite = () => pickSkill('pol', POLITE.map(([where, good, bad, why], i) => ({ key: String(i + 1), make: ()=>({
  label:'Tu sau dumneavoastră?', main: esc(where), len: 60, say: good, sayLate: true, opts: shuffle([optEl(good, true), optEl(bad, false)]), rule: esc(why) }) })));

/* expresii */
const PHRASES = PHRASES_BY_PLACE.flatMap(s => s.list.map(([el, ro, who, note], i) => ({ id: `EX-${s.key}-${String(i + 1).padStart(2, '0')}`, el, ro, who, note, place: s.key })));
function buildPhrases(place){
  return pickSkill('phr', PHRASES.filter(p => !place || p.place === place).map(p => ({ key: p.id, make: ()=>{
    const others = pickOthers(PHRASES.filter(o => o.place === p.place && o.id !== p.id), 2);
    return p.who === 'auzi'
      ? { label:'Ți se spune', main: gr(p.el), len: 60, say: p.el, opts: shuffle([optRo(p.ro, true), ...others.map(o => optRo(o.ro, false))]), rule: esc(p.note) }
      : { label:'Vrei să spui', main: esc(p.ro), len: 60, say: p.el, sayLate: true, opts: shuffle([optEl(p.el, true), ...others.map(o => optEl(o.el, false))]), rule: esc(p.note) };
  } })));
}

const TRAINERS = {
  citire:{ kind:'cit', intro:'Alege cum se citește litera sau cuvântul. Începe de aici dacă nu știi încă alfabetul.', build: buildSounds, title:'Citește greaca', sub:'litere și majuscule' },
  articol:{ kind:'art', intro:'Alege genul. După răspuns vezi regula: terminația cuvântului îl arată aproape mereu.', build: buildArticle, title:'ο, η sau το', sub:'genul, cu regula lui' },
  accent:{ kind:'acc', intro:'Alege varianta cu accentul la locul lui. În greacă accentul se scrie și poate schimba sensul.', build: buildAccent, title:'Accentul', sub:'pe ce silabă cade' },
  plural:{ kind:'plu', intro:'Alege forma de plural. După răspuns vezi după ce tipar se face.', build: buildPlural, title:'Pluralul', sub:'ο φίλος, οι φίλοι' },
  verbe:{ kind:'ver', intro:'Alege forma potrivită pentru persoană și timp: χθες înseamnă „ieri”, αύριο „mâine”.', build: buildVerbs, title:'Verbele', sub:'prezent, trecut, viitor' },
  numere:{ kind:'num', intro:'Recunoaște și spune numere, prețuri și ore. Întrebările sunt mereu altele.', build: buildNumbers, title:'Numere și ore', sub:'și prețuri în euro' },
  asculta:{ kind:'asc', intro:'Asculți un cuvânt și îl alegi pe cel auzit. Îl poți repeta din difuzor.', build: buildListen, title:'Ascultă', sub:'recunoaște cuvântul' },
  opuse:{ kind:'ant', intro:'Alege opusul sau cuvântul apropiat ca sens. Traducerea apare după răspuns.', build: buildOpposites, title:'Antonime și sinonime', sub:'numai în greacă' },
  insala:{ kind:'fal', intro:'Cuvinte grecești care seamănă cu unele românești, dar înseamnă altceva.', build: buildFalse, title:'Cuvinte care înșală', sub:'seamănă, dar nu sunt' },
  politete:{ kind:'pol', intro:'Alege cum vorbești cu fiecare: εσύ cu prietenii, εσείς cu cei mai în vârstă sau necunoscuți.', build: buildPolite, title:'Tu sau dumneavoastră', sub:'εσύ sau εσείς' },
  expresii:{ kind:'phr', intro:'„Vrei să spui”: alege fraza în greacă. „Ți se spune”: alege ce înseamnă.', build: ()=> buildPhrases(), title:'Expresii', sub:'de spus și de înțeles' }
};

// un rand de explicatie, numai la prima intalnire cu un exercitiu
const INTROS = { cuv:'Alege traducerea. Dacă nu o știi, ghicește sau apasă „Nu știu”: cuvântul revine.' };
Object.values(TRAINERS).forEach(t => { INTROS[t.kind] = t.intro; });
const cleanIntros = (a) => Array.isArray(a) ? a.filter(k => Object.hasOwn(INTROS, k)) : null;
function introFor(kind){
  const seen = readStored(K('intros'), cleanIntros, []);
  if(seen.includes(kind) || (kind === 'cuv' ? Object.keys(wordStats).length : Object.keys(skills).some(k => k.startsWith(kind + ':')))) return '';
  writeStored(K('intros'), seen.concat(kind));
  return `<p class="intro">${esc(INTROS[kind])}</p>`;
}

/* ---------- voce ---------- */
let voiceTold = false;
function say(text){
  if(!text || speak(text) || voiceTold) return;
  voiceTold = true;
  alert('Pe acest dispozitiv nu e instalată nicio voce grecească. Pașii sunt în Setări, la Voce.');
}
const sayBtn = (text, cls = '') => `<button class="speak-btn ${cls}" data-say="${esc(text)}" aria-label="Ascultă">${icon('snd')}</button>`;
document.addEventListener('click', (e)=>{ const b = e.target.closest('[data-say]'); if(b){ e.stopPropagation(); say(b.dataset.say); } }, true);

/* ---------- runda ---------- */
const homeScreen = $('home'), exScreen = $('exScreen');
const ROUND_SIZE = 15, MAX_RETRIES = 2;
let round = null, wordRound = null; // runda de cuvinte se poate continua cat timp aplicatia e deschisa
function startRound(kind, questions, again){
  questions.forEach((q, i)=>{ q.key = i; q.tries = 0; });
  round = { kind, again, questions, idx: 0, base: questions.length, done: new Set(), wrong: [], right: 0, answered: false };
  if(kind === 'cuvinte') wordRound = round;
  document.body.classList.remove('ended');
  renderQuestion();
}
const startWords = () => { const w = activeWords(); startRound('cuvinte', planRound(w, Math.min(ROUND_SIZE, w.length)).map(wordQuestion), startWords); };
const startMistakes = () => { const w = mistakeIds.map(id => byId[id]).filter(Boolean).slice(0, ROUND_SIZE); w.length ? startRound('greseli', shuffle(w).map(wordQuestion), startMistakes) : startWords(); };
const startTrainer = (name) => startRound(name, TRAINERS[name].build(), ()=> startTrainer(name));
const startPhrases = (place) => startRound('expresii', buildPhrases(place), ()=> startPhrases(place));
function setProgress(){
  const p = round.base ? round.done.size / round.base : 0;
  $('progressFill').style.width = Math.round(p * 100) + '%';
  $('exCount').textContent = `${round.done.size}/${round.base}`;
}
function renderQuestion(){
  const q = round.questions[round.idx], card = $('card');
  round.answered = false;
  setProgress();
  $('nextBtnBottom').classList.remove('show');
  card.innerHTML = `${introFor(q.kind)}
    <div class="fisa"><div class="deco"></div>
      <div class="tag-row"><span>${esc(q.label)}</span>${q.tries ? '<span class="retry-tag">încă o dată</span>' : q.kind === 'cuv' && !(wordStats[q.id] && wordStats[q.id].attempts) ? '<span class="retry-tag">cuvânt nou</span>' : ''}<span class="stamp" id="stamp" role="status"></span><button class="skip-btn" id="skipBtn">Nu știu</button></div>
      <div class="prompt-area"><div class="prompt-row"><div class="prompt-word${q.len > 16 ? ' long' : ''}" id="mainWord">${q.main}</div>
        ${q.say ? `<span class="opt-icons${q.sayLate ? '' : ' show'}" id="mainSay">${sayBtn(q.say)}</span>` : ''}</div></div>
      <div class="rule" id="rule" aria-live="polite"></div>
    </div>
    ${q.three ? `<div class="art-row three">${q.opts.map((o, i) => `<button class="art-btn ${o.g}" data-i="${i}"><span>${o.html}</span></button>`).join('')}</div>`
      : `<div class="options">${q.opts.map((o, i) => `<div class="opt" role="button" tabindex="0" data-i="${i}"><span>${o.html}</span>${o.say ? `<span class="opt-icons">${sayBtn(o.say, 'inline')}</span>` : ''}<svg class="i mark mark-ok"><use href="#i-ok"/></svg><svg class="i mark mark-no"><use href="#i-x"/></svg></div>`).join('')}</div>`}`;
  card.classList.remove('fresh'); void card.offsetWidth; card.classList.add('fresh');
  card.parentElement.scrollTop = 0;
  const btns = [...card.querySelectorAll('[data-i]')];
  const answer = (i)=>{
    if(round.answered) return;
    const ok = i >= 0 && q.opts[i].ok;
    btns.forEach((b, j)=>{
      b.setAttribute('aria-disabled', 'true');
      if(q.three) b.classList.toggle('off', !q.opts[j].ok); else if(q.opts[j].ok) b.classList.add('correct');
      if(j === i && !ok) b.classList.add(q.three ? 'picked' : 'wrong');
    });
    card.querySelectorAll('.opt-icons').forEach(x => x.classList.add('show'));
    if(q.full){ $('mainWord').innerHTML = q.full; if($('mainWord').textContent.length > 16) $('mainWord').classList.add('long'); }
    if(q.cls) card.querySelector('.fisa').classList.add('g-' + q.cls);
    $('rule').innerHTML = q.rule || '';
    finishAnswer(q, ok);
  };
  btns.forEach((b, i)=>{
    b.addEventListener('click', (e)=>{ if(e.detail > 1 && round.idx === 0) return; answer(i); }); // dublu clic pe butonul de pornire
    if(!q.three) b.addEventListener('keydown', (e)=>{ if(e.target === b && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); answer(i); } });
  });
  $('skipBtn').addEventListener('click', ()=> answer(-1));
  if(q.listen) speak(q.say);
}
function finishAnswer(q, ok){
  round.answered = true;
  if(!q.tries){
    if(round.kind === 'repeat') noteAnswer();
    else if(q.kind === 'cuv') recordAnswer(q.id, ok);
    else {
      const s = skills[q.id] || (skills[q.id] = { a:0, c:0, s:0, t:0 });
      s.a++; s.t = Date.now(); if(ok){ s.c++; s.s++; } else s.s = 0;
      writeStored(K('skills'), skills);
      noteAnswer();
    }
    if(ok) round.right++; else round.wrong.push(q);
  }
  if(ok || q.tries >= MAX_RETRIES) round.done.add(q.key);
  else round.questions.splice(Math.min(round.idx + rnd(4, 6), round.questions.length), 0, { ...q, tries: q.tries + 1, opts: q.three ? q.opts : shuffle(q.opts) });
  const stamp = $('stamp');
  stamp.innerHTML = ok ? `${icon('ok')}<span lang="el">Σωστό!</span>` : `${icon('x')}<span lang="el">Λάθος</span>`; // pastrate din versiunile vechi
  stamp.setAttribute('aria-label', ok ? 'Corect' : 'Greșit');
  stamp.classList.add('show', ok ? 'ok' : 'no');
  $('skipBtn').style.display = 'none';
  setProgress();
  $('nextBtnBottom').classList.add('show');
  $('nextBtnBottom').focus({ preventScroll:true });
}
$('nextBtnBottom').addEventListener('click', ()=>{ if(!round.answered) return; round.idx++; round.idx < round.questions.length ? renderQuestion() : showEnd(); $('card').focus({ preventScroll:true }); });
function endLine(q){ // [ce arat, sensul, ce citesc]
  if(q.kind === 'cuv') return [fullHtml(q.word), esc(q.word.ro), full(q.word)];
  const good = q.opts.find(o => o.ok).html;
  return q.full ? [q.full, esc(q.word ? q.word.ro : q.sum || q.label), q.say] : /lang="el"/.test(q.main) ? [q.main, good, q.say] : [good, q.main, q.say];
}
function showEnd(){
  const r = round;
  if(r === wordRound) wordRound = null;
  document.body.classList.add('ended');
  $('progressFill').style.width = '100%'; $('exCount').textContent = '';
  const p = r.kind === 'cuvinte' ? planToday() : null, left = p ? planText(p) : '';
  $('card').innerHTML = `<div class="end-screen">
    <div class="fisa"><div class="deco"></div><div class="score-big">${r.right} din ${r.base}</div>
      <div class="score-sub">${r.wrong.length ? 'din prima încercare' : 'fără nicio greșeală'}</div>${p ? `<div class="score-sub">${left ? 'Mai ai azi: ' + left : doneText(p)}</div>` : ''}</div>
    ${r.wrong.length ? `<div class="lab">De ținut minte</div>${r.wrong.map(q=>{ const [a, b, s] = endLine(q); return `<div class="row"><span><b>${a}</b><small>${b}</small></span>${s ? sayBtn(s) : ''}</div>`; }).join('')}
      <button class="restart-btn" id="repeatBtn">Repetă greșelile</button>` : ''}
    <button class="${r.wrong.length ? 'btn-block' : 'restart-btn'}" id="againBtn" style="justify-content:center;">${left ? 'Continuă planul de azi' : 'Încă o rundă'}</button>
    <button class="plain-btn" id="homeBtn">Înapoi la început</button></div>`;
  $('nextBtnBottom').classList.remove('show');
  $('card').parentElement.scrollTop = 0;
  $('card').focus({ preventScroll:true });
  $('againBtn').addEventListener('click', (e)=>{ if(e.detail < 2) r.again(); });
  $('homeBtn').addEventListener('click', closeExercise);
  if(r.wrong.length) $('repeatBtn').addEventListener('click', (e)=> e.detail < 2 && startRound('repeat', r.wrong.map(q => ({ ...q, opts: q.three ? q.opts : shuffle(q.opts) })), r.again));
  if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}); // progresul sa nu fie sters automat
}
function openExercise(start){
  if(!activeWords().length){ prefs.levels = ['A1']; savePrefs(); } // ex. „Cuvintele mele”, dar lista e goala
  start();
  homeScreen.hidden = true; exScreen.hidden = false; document.body.classList.add('in-ex');
  $('card').focus({ preventScroll:true });
}
function continueWords(){
  if(!wordRound) return startWords();
  round = wordRound;
  document.body.classList.remove('ended');
  if(round.answered) round.idx++;
  round.idx < round.questions.length ? renderQuestion() : showEnd();
}
function closeExercise(){
  if('speechSynthesis' in window) window.speechSynthesis.cancel();
  exScreen.hidden = true; homeScreen.hidden = false; document.body.classList.remove('in-ex', 'ended');
  refreshHome();
}
$('exCloseBtn').addEventListener('click', closeExercise);

/* ---------- acasa ---------- */
const planText = (p)=> [p.due.length && `${p.due.length} de repetat`, p.newLeft && (p.newLeft === 1 ? 'un cuvânt nou' : `${p.newLeft} noi`)].filter(Boolean).join(' · ');
const doneText = (p)=> 'Planul de azi e gata.' + (p.tomorrow ? ` Mâine: ${p.tomorrow} de repetat.` : '');
const DIRS = { mixed:'în ambele sensuri', 'el-ro':'din greacă în română', 'ro-el':'din română în greacă' };
let currentTab = 'azi';
const TAB_TITLES = { azi:'Ευαγγελισμός', cuvinte:'Cuvinte', vorbeste:'Vorbește', progres:'Progres' };
function showTab(tab){
  currentTab = tab;
  Object.keys(TAB_TITLES).forEach(t => { $('tab-' + t).hidden = t !== tab; });
  document.querySelectorAll('.tabbar button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('tabTitle').textContent = TAB_TITLES[tab];
  tab === 'azi' ? $('tabTitle').setAttribute('lang', 'el') : $('tabTitle').removeAttribute('lang');
  homeScreen.classList.toggle('on-azi', tab === 'azi');
  const head = document.querySelector('.home-head');
  tab === 'azi' ? $('hero').append(head) : homeScreen.prepend(head); // pe prima fila, titlul sta peste peisaj
  $('tab-' + tab).scrollTop = 0;
  refreshHome();
}
document.querySelectorAll('.tabbar button').forEach(b => b.addEventListener('click', ()=> showTab(b.dataset.tab)));
const levelsText = () => prefs.levels.map(l => LEVELS[l]).concat(customOn() ? ['Lista ta'] : []).join(', ');
function refreshHome(){
  const isNew = !chosen && !Object.keys(wordStats).length && !Object.keys(skills).length;
  $('firstPick').hidden = !isNew; $('todayMain').hidden = isNew;
  const p = planToday(), todo = p.due.length + p.newLeft;
  $('planNums').innerHTML = [[p.due.length, 'de repetat'], [p.newLeft, p.newLeft === 1 ? 'nou' : 'noi'], [p.doneToday, p.doneToday === 1 ? 'exersat azi' : 'exersate azi']].map(([n, x]) => `<div><b>${n}</b>${x}</div>`).join('');
  $('planNote').textContent = todo ? '' : doneText(p);
  $('goBtn').innerHTML = wordRound ? `Continuă runda<small>${wordRound.done.size} din ${wordRound.base}</small>` : todo ? `Începe<small>${planText(p)}</small>` : 'Încă o rundă<small>planul de azi e gata</small>';
  const wrong = mistakeIds.filter(id => byId[id]).length;
  $('mistakesCount').textContent = wrong; $('mistakesBtn').disabled = !wrong;
  $('streakCount').textContent = streakNow();
  $('streakHint').hidden = !streakNow() || currentStreak.lastDate === localDateStr(new Date());
  $('summaryLine').textContent = `${levelsText()} · ${DIRS[prefs.direction]}`;
  drawScene(); refreshInstall();
  if(currentTab === 'progres') renderProgress();
  if(currentTab === 'cuvinte') renderWords();
}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden && !homeScreen.hidden) refreshHome(); });
$('trainers').innerHTML = Object.entries(TRAINERS).filter(([k]) => k !== 'expresii').map(([k, t]) => `<button class="row" data-tr="${k}"><span>${t.title}<small>${t.sub}</small></span></button>`).join('');
document.querySelectorAll('[data-tr]').forEach(b => b.addEventListener('click', ()=>{
  if(b.dataset.tr === 'asculta' && !availableVoices.length){ openGroup('voiceGroup'); return; }
  openExercise(()=> startTrainer(b.dataset.tr));
}));
$('goBtn').addEventListener('click', ()=> openExercise(continueWords));
$('firstPick').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-start]'); if(!b) return;
  if(b.dataset.start === 'citire') return openExercise(()=> startTrainer('citire'));
  prefs.levels = b.dataset.start.split(','); savePrefs(); renderPractice(); openExercise(startWords);
});
$('mistakesBtn').addEventListener('click', ()=> openExercise(startMistakes));

/* peisajul si faptul zilei: se schimba in fiecare zi; desene proprii */
const P = (c, d, x = '') => `<path class="s-${c}" d="${d}" ${x}/>`, R = (c, x, y, w, h, r = 0) => `<rect class="s-${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, C = (c, x, y, r) => `<circle class="s-${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const SEA = (y) => `<rect x="-900" y="${y}" width="2200" height="${300 - y}" fill="url(#s-apa)"/>`;
const WAVES = (list) => `<g style="stroke:var(--s-sky2)" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="${list.map(([x, y, w]) => `M${x} ${y}h${w}`).join('')}"/></g>`;
const SCENES = [
  // Ciclade: biserica alba cu cupola albastra, deasupra marii
  ()=> C('sun',78,92,26) + P('far','M-900 170C-500 150-250 158-40 150S70 128 130 134 230 158 300 160 700 150 1300 164V300H-900Z') + SEA(166) + WAVES([[20,182,40],[96,192,30],[10,206,54],[-60,198,44],[-140,188,60],[-250,204,50]])
    + P('b','M150 300V214L196 196H1300V300Z') + P('a','M-900 300V262C-200 250 60 248 170 226L240 210V300Z') + R('a',196,134,132,90) + P('b','M328 134H362V224H328Z') + R('a',222,112,64,26) + P('c','M222 112a32 32 0 0 1 64 0Z') + R('c',252,72,4,12) + `<path d="M254 58v18M247 64h14" style="stroke:var(--s-a)" stroke-width="3.4"/>`
    + R('a',332,86,42,56) + `<path d="M342 118v-10a11 11 0 0 1 22 0v10Z" class="s-sky2" style="fill:var(--s-sky2)"/>` + `<path d="M349 104h8l2 10h-12Z" class="s-gold"/>` + `<path d="M353 68v18M346 74h14" style="stroke:var(--s-a)" stroke-width="3.4"/>`
    + P('c','M246 224v-34a16 16 0 0 1 32 0v34Z') + R('win',212,158,9,18,4) + R('win',300,158,9,18,4) + P('lav','M176 226c-8-16 2-34 18-36 6-14 24-10 24 4 10 4 8 20-2 24 2 10-10 16-18 10Z') + P('g','M176 230c6-8 28-10 36-2l-4 8h-28Z'),
  // Acropole: templu pe stanca, maslini
  ()=> C('sun',306,96,30) + P('far','M-900 200-420 150-160 184 0 158 120 178 260 150 420 180 760 142 1300 190V300H-900Z') + P('rock2','M-900 300V240L20 236 60 180 96 158H318L346 186 372 236 1300 240V300Z') + P('rock','M20 236 60 180 96 158H210L176 190 188 236Z')
    + R('b',104,150,204,9) + R('a',112,143,188,8) + [0,1,2,3,4,5,6,7].map(i => R('a',119 + i * 23.2,96,11,47) + R('b',126 + i * 23.2,96,4,47)).join('') + R('a',112,86,188,11) + P('a','M108 86 206 60 304 86Z') + P('b','M130 82 206 65 282 82Z')
    + P('g','M-900 252C-200 236 40 246 170 244S500 238 1300 250V300H-900Z') + [[30,236,20],[62,242,15],[338,238,19],[372,244,16],[-40,240,20],[430,242,20],[-110,244,16]].map(([x, y, r]) => R('rock2',x - 2.5,y,5,20) + C('g2',x,y - 4,r) + C('g2',x + r * .8,y + 3,r * .7)).join(''),
  // Meteora: manastiri pe stanci
  ()=> C('sun',88,86,28) + P('far','M-900 190C-400 150-200 178-30 150S180 170 260 146 480 160 1300 182V300H-900Z') + P('mid','M-900 214C-200 196 0 204 130 196S420 190 1300 210V300H-900Z')
    + P('rock2','M24 300C28 240 18 196 40 168 58 156 92 158 104 172 122 200 112 250 122 300Z') + P('rock','M24 300C28 240 18 196 40 168 52 160 66 158 72 160 60 200 74 250 66 300Z')
    + P('rock2','M176 300C186 230 168 160 192 124 216 108 292 108 314 126 338 164 322 232 338 300Z') + P('rock','M176 300C186 230 168 160 192 124 206 114 232 112 244 112 224 160 246 230 232 300Z')
    + R('a',206,82,94,32) + P('lav','M200 84 212 70H294L306 84Z','style="fill:var(--go)"') + R('a',236,54,34,20) + P('lav','M234 55a19 15 0 0 1 38 0Z','style="fill:var(--go)"') + `<path d="M253 28v14M247 33h12" style="stroke:var(--ink)" stroke-width="3"/>` + [214,230,270,286].map(x => R('win',x,92,7,12,3)).join('') + P('win','M247 114V100a6 6 0 0 1 12 0v14Z')
    + R('a',50,142,40,22) + P('lav','M46 143 56 132H86L94 143Z','style="fill:var(--go)"') + R('win',58,149,6,9,3) + R('win',74,149,6,9,3)
    + P('g','M-900 256C-200 236 60 250 200 252S500 240 1300 254V300H-900Z') + [[146,250,12],[158,256,14],[4,252,14],[356,252,15],[380,258,13],[-60,250,16],[440,250,16]].map(([x, y, r]) => C('g2',x,y,r)).join(''),
  // port: moara de vant si caic de pescari
  ()=> C('sun',196,112,30) + P('far','M-900 168C-300 146-60 156 60 160S200 150 260 154 420 162 1300 158V300H-900Z') + SEA(168) + WAVES([[150,182,70],[174,192,46],[30,200,50],[230,206,40],[-120,190,70],[420,196,60]])
    + P('rock2','M250 300C262 250 268 206 300 194 340 186 700 190 1300 184V300Z') + P('a','M300 194 308 122H352L360 194Z') + P('b','M334 122H352L360 194H340Z') + P('rock2','M302 124 330 92 358 124Z') + `<g style="stroke:var(--s-d)" stroke-width="2.2" fill="none"><path d="M330 72V152M290 112H370M302 84 358 140M358 84 302 140"/></g>` + `<path d="M330 72 344 80 330 100ZM370 112 362 126 342 112ZM330 152 316 144 330 124ZM290 112 298 98 318 112Z" class="s-a"/>` + R('c',323,168,14,26,7)
    + P('a','M42 214C70 228 150 228 182 206L168 240C140 250 84 250 60 240Z') + P('c','M42 214C70 228 150 228 182 206L179 214C148 234 74 234 46 222Z') + R('a',84,196,30,24) + R('win',91,202,8,8) + `<path d="M130 222V160M130 164 172 208" style="stroke:var(--s-d)" stroke-width="2.6"/>` + P('lav','M130 162h22l-5 6 5 6h-22Z','style="fill:var(--go)"')
];
let sceneDay = null;
function drawScene(){
  const d = dayNum(Date.now());
  if(sceneDay === d) return;
  sceneDay = d;
  const old = document.querySelector('#hero svg.scene'); if(old) old.remove();
  $('hero').insertAdjacentHTML('afterbegin', `<svg class="scene" viewBox="0 -46 390 302" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="s-cer" x2="0" y2="1"><stop style="stop-color:var(--s-sky)"/><stop offset="1" style="stop-color:var(--s-sky2)"/></linearGradient><linearGradient id="s-apa" x2="0" y2="1"><stop style="stop-color:var(--s-w)"/><stop offset="1" style="stop-color:var(--s-w2)"/></linearGradient></defs><rect x="-900" y="-400" width="2200" height="700" fill="url(#s-cer)"/>${SCENES[d % SCENES.length]()}</svg>`);
  const now = new Date(), feast = now.getMonth() === 2 && now.getDate() === 25; // de Buna Vestire, faptul despre ea
  const [title, text, source, url] = FACTS[feast ? 0 : d % FACTS.length];
  $('fact').innerHTML = `${feast ? `<p><b>${gr('Χρόνια πολλά!')} Azi este Buna Vestire.</b></p>` : ''}<h2>${esc(title)}</h2><p>${esc(text)}</p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Sursa: ${esc(source)}</a>`;
}

/* ---------- cautare ---------- */
// fara diacritice si accente; sigma final = sigma, ca o cautare fara accente sa gaseasca tot
const normalizeText = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ').replace(/\s+/g, ' ').trim();
const GREEK_ARTICLES = /^(ο|η|το|οι|τα|τον|την|τη|του|τησ|των|τουσ|τισ|ενασ|μια|ενα|εναν) /;
const IDX = new Map();
function indexOf(w){ // calculat o singura data pentru fiecare cuvant
  const k = w.id + '|' + w.el + '|' + w.ro;
  if(!IDX.has(k)){
    const v = VERBS.find(x => x.pres[0] === w.el), pl = PLURAL_BY[full(w)];
    IDX.set(k, { el: [w.el, pl, ...(v ? [...v.pres, ...v.past, ...(v.fut || [])] : [])].filter(Boolean).map(normalizeText), ro: normalizeText(w.ro).split(/[\s,;/()]+/).filter(Boolean), roFull: parts(w.ro).map(normalizeText) });
  }
  return IDX.get(k);
}
function searchRank(w, n){
  const { el, ro, roFull } = indexOf(w);
  return el[0] === n || roFull.includes(n) ? 0 : el.includes(n) || ro.includes(n) ? 1 : el[0].startsWith(n) ? 2 : ro.some(x => x.startsWith(n)) ? 3 : n.length > 2 && (el.some(x => x.includes(n)) || ro.some(x => x.includes(n))) ? 4 : 9;
}
function findWords(q){
  let n = normalizeText(q);
  const pool = BUILTIN.concat(myList(), customWords()), find = (x) => pool.map(w => [searchRank(w, x), w]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let found = n ? find(n) : [];
  if(!found.length && GREEK_ARTICLES.test(n + ' ')) found = find(n.replace(GREEK_ARTICLES, ''));
  if(!found.length && /^(un|o|a|sa) /.test(n)) found = find(n.replace(/^(un|o|a|sa) /, ''));
  return found;
}
const LISTS = { tous:'Toate', vus:'Văzute', gresite:'Greșeli', ale:'Ale mele' };
let list = 'tous', shown = 40;
const wordRow = (w) => `<div class="ph"><div><b>${fullHtml(w)}</b><span>${esc(w.ro)}</span><small>${LEVEL_HINT[w.level]}${wordRule(w) ? ' · ' + wordRule(w) : ''}</small></div><div class="ph-acts">${w.level === 'MYWORDS' ? `<button class="speak-btn inline" data-del="${esc(w.id)}" aria-label="Șterge ${esc(w.el)}">${icon('x')}</button>` : `<a class="link-ic" href="${glosbeUrl(w.el)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(w.el)} pe Glosbe">${icon('out')}</a>`}${sayBtn(full(w), 'inline')}</div></div>`;
const phraseRow = (p) => `<div class="ph"><div><span class="who">${p.who === 'spui' ? 'Tu spui' : 'Tu auzi'}</span><b>${gr(p.el)}</b><span>${esc(p.ro)}</span>${p.note ? `<small>${esc(p.note)}</small>` : ''}</div>${sayBtn(p.el)}</div>`;
function renderWords(){
  const q = $('search').value.trim(), n = normalizeText(q), seen = (w) => wordStats[w.id] && wordStats[w.id].attempts;
  $('lists').hidden = !!q;
  $('lists').innerHTML = Object.entries(LISTS).map(([k, t]) => `<button class="chip${k === list ? ' active' : ''}" aria-pressed="${k === list}" data-list="${k}">${t}</button>`).join('');
  const all = BUILTIN.concat(myList(), customWords());
  const words = q ? findWords(q) : list === 'tous' ? all : list === 'gresite' ? mistakeIds.map(id => byId[id]).filter(Boolean) : list === 'ale' ? myList().concat(customWords()) : all.filter(seen);
  const phr = q && n.length > 1 ? PHRASES.filter(p => normalizeText(p.el).includes(n) || normalizeText(p.ro).includes(n)).slice(0, 8) : [];
  $('resCount').textContent = q && !words.length && !phr.length ? 'Niciun rezultat. Încearcă un singur cuvânt, fără articol.' : `${count(words.length, 'cuvânt', 'cuvinte')}${phr.length ? ` și ${count(phr.length, 'expresie', 'expresii')}` : ''}`;
  $('results').innerHTML = words.slice(0, shown).map(wordRow).join('') + phr.map(phraseRow).join('');
  $('results').hidden = !words.length && !phr.length;
  $('moreBtn').hidden = words.length <= shown;
  $('addWordBtn').hidden = !(q ? !words.some(w => searchRank(w, n) === 0) : list === 'ale');
  $('addWordBtn').querySelector('span').textContent = q ? `Adaugă „${q}” în lista mea` : 'Adaugă un cuvânt';
}
$('search').addEventListener('input', ()=>{ shown = 40; $('voiceStatus').textContent = ''; renderWords(); });
$('moreBtn').addEventListener('click', ()=>{ shown += 80; renderWords(); });
$('lists').addEventListener('click', (e)=>{ const b = e.target.closest('[data-list]'); if(b){ list = b.dataset.list; shown = 40; renderWords(); $('lists').querySelector('.active').focus(); } });
$('results').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-del]'); if(!b) return;
  const w = byId[b.dataset.del];
  if(!w || !confirm(`Ștergi „${w.el}” din lista ta?`)) return;
  myWords = myWords.filter(x => x.id !== w.id); saveMyWords(); renderWords();
});

/* cautare dupa voce: numai unde browserul o are */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let voiceLang = 'ro', rec = null;
$('voiceRow').hidden = !SR;
$('voiceRow').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-lang]'); if(!b || !SR) return;
  voiceLang = b.dataset.lang;
  const out = $('voiceStatus');
  if(rec){ rec.abort(); rec = null; }
  const r = rec = new SR();
  r.lang = voiceLang === 'ro' ? 'ro-RO' : 'el-GR'; r.maxAlternatives = 5; r.interimResults = false;
  out.textContent = voiceLang === 'ro' ? 'Ascult, spune un cuvânt în română…' : 'Ascult, spune un cuvânt în greacă…';
  r.onresult = (ev)=>{
    const alts = [...ev.results[0]].map(x => x.transcript.replace(/[.!?;]+$/, '').trim()), hit = alts.find(a => findWords(a).length) || alts[0];
    $('search').value = hit; shown = 40; renderWords(); out.textContent = `Am înțeles: „${hit}”`;
  };
  r.onerror = (ev)=>{ if(ev.error !== 'aborted') out.textContent = { 'not-allowed':'Accesul la microfon este refuzat. Îl dai din permisiunile browserului.', 'no-speech':'Nu am auzit nimic. Încearcă din nou.', network:'Căutarea cu vocea are nevoie de internet.' }[ev.error] || 'Nu a mers. Încearcă din nou.'; };
  r.onend = ()=>{ if(rec === r) rec = null; };
  try{ r.start(); }catch(err){ out.textContent = 'Microfonul nu a pornit.'; rec = null; }
});

/* adaugarea unui cuvant in „Cuvintele mele” */
let afterAdd = null;
function openAdd(text, isGreek, done){
  $('addEl').value = isGreek ? text : ''; $('addRo').value = isGreek ? '' : text; $('addArt').value = '';
  $('addStatus').textContent = ''; $('addGlosbe').hidden = !text;
  $('addGlosbe').href = isGreek ? glosbeUrl(text) : 'https://ro.glosbe.com/ro/el/' + encodeURIComponent(text);
  afterAdd = done || null;
  openSheet('addSheet');
}
$('addWordBtn').addEventListener('click', ()=>{ const q = $('search').value.trim(); openAdd(q, /[\u0370-\u03ff]/.test(q)); });
$('addSave').addEventListener('click', ()=>{
  let de = $('addEl').value.trim(), artikel = $('addArt').value;
  const ro = $('addRo').value.trim(), out = $('addStatus');
  const m = de.match(/^(ο|η|το|οι|τα) (.+)$/); if(m && !artikel){ artikel = m[1]; de = m[2]; } // „η γάτα” scris intreg
  if(!de || !ro){ out.textContent = 'Completează cuvântul în greacă și traducerea.'; return; }
  const at = myWords.findIndex(w => normalizeText(w.de) === normalizeText(de));
  if(at !== -1){
    if(!confirm(`„${myWords[at].de}” e deja în lista ta: ${myWords[at].ro}. Îl înlocuiești?`)) return;
    myWords[at] = { ...myWords[at], de, ro, artikel };
  } else myWords.push({ id:`MYWORDS-${Date.now()}`, de, ro, artikel, level:'MYWORDS', category:'' });
  if(!saveMyWords()){ out.textContent = 'Nu s-a putut salva.'; return; }
  renderPractice();
  const f = afterAdd; closeTopSheet(); if(f) f();
  $('voiceStatus').textContent = `Adăugat: ${artikel ? artikel + ' ' : ''}${de}`;
});

/* ---------- expresii ---------- */
let openPlace = '';
$('situations').innerHTML = PHRASES_BY_PLACE.map(s => `<button class="row" data-sit="${s.key}"><span>${esc(s.title)}<small>${s.list.length} expresii</small></span></button>`).join('');
$('situations').addEventListener('click', (e)=>{
  const b = e.target.closest('[data-sit]'); if(!b) return;
  openPlace = b.dataset.sit;
  $('phraseTitle').textContent = PHRASES_BY_PLACE.find(s => s.key === openPlace).title;
  $('phraseList').innerHTML = PHRASES.filter(p => p.place === openPlace).map(phraseRow).join('');
  openSheet('phraseSheet');
});
$('allPhrases').addEventListener('click', ()=> openExercise(()=> startTrainer('expresii')));
$('phraseGo').addEventListener('click', ()=>{ closeSheets(); openExercise(()=> startPhrases(openPlace)); });

/* ---------- progres ---------- */
function renderProgress(){
  const known = (w) => { const s = wordStats[w.id]; return s && s.streak >= 3 && !s.mistakeFlag; }, seen = (w) => wordStats[w.id] && wordStats[w.id].attempts;
  const all = Object.values(byId), nk = all.filter(known).length, ns = all.filter(seen).length, st = streakNow();
  $('progressNums').innerHTML = [[st, st === 1 ? 'zi la rând' : 'zile la rând'], [ns, ns === 1 ? 'cuvânt văzut' : 'cuvinte văzute'], [nk, nk === 1 ? 'cuvânt bine știut' : 'cuvinte bine știute']].map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('');
  const now = new Date(), days = Array.from({ length:7 }, (_, i)=>{ const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i); return [['du','lu','ma','mi','jo','vi','sâ'][d.getDay()], dayLog[localDateStr(d)] || 0]; });
  const top = Math.max(15, ...days.map(d => d[1]));
  $('weekChart').innerHTML = days.map(([n, v]) => `<div><span>${v || ''}</span><i style="height:${Math.max(2, Math.round(v / top * 84))}px"></i><span>${n}</span></div>`).join('');
  $('levelProgress').innerHTML = Object.entries({ ...LEVELS, Custom:'Lista ta' }).map(([k, t])=>{ const l = all.filter(w => w.level === k), s = l.filter(seen).length; return l.length ? `<div class="lvl"><span>${t}</span><small>${s} din ${l.length}</small><div class="bar"><i style="width:${s / l.length * 100}%"></i></div></div>` : ''; }).join('');
  $('skillProgress').innerHTML = Object.values(TRAINERS).map(t=>{ const l = Object.keys(skills).filter(k => k.startsWith(t.kind + ':')).map(k => skills[k]), a = l.reduce((x, s) => x + s.a, 0), c = l.reduce((x, s) => x + s.c, 0); return `<div class="lvl"><span>${t.title}</span><small>${a ? `${c} din ${a} corecte` : 'neînceput'}</small></div>`; }).join('');
  const last = Date.parse(lsGet(K('lastBackupAt')) || '');
  $('lastBackupHint').textContent = isNaN(last) ? 'Niciun backup deocamdată' : 'Ultimul backup: ' + new Date(last).toLocaleDateString('ro-RO');
}

/* ---------- panouri ---------- */
const SHEETS = ['settingsSheet','practiceSheet','phraseSheet','aiSheet','addSheet','guideSheet','aaSheet'].map($), MAIN_SHEETS = SHEETS.slice(0, 6);
SHEETS.forEach(s => { s.inert = true; });
new MutationObserver(l => l.forEach(({ target }) => { if(target.classList.contains('sheet')) target.inert = !target.classList.contains('show'); })).observe(document.body, { subtree:true, attributes:true, attributeFilter:['class'] });
let sheetOpener = null;
function openSheet(id){ if(!openSheets().length) sheetOpener = document.activeElement; $(id).inert = false; $(id).classList.add('show'); $(id).querySelector('button').focus({ preventScroll:true }); }
const openSheets = () => MAIN_SHEETS.filter(s => s.classList.contains('show')), aaOpen = () => $('aaSheet').classList.contains('show');
function closeTopSheet(){ // „adauga un cuvant” se poate deschide peste istoricul AI
  const open = openSheets(); if(open.length) open[open.length - 1].classList.remove('show');
  if(open.length < 2){ if(sheetOpener) sheetOpener.focus({ preventScroll:true }); sheetOpener = null; refreshHome(); }
}
function closeSheets(){ while(openSheets().length) closeTopSheet(); }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeTopSheet));
$('openSheetBtn').addEventListener('click', ()=> openSheet('settingsSheet'));
$('practiceBtn').addEventListener('click', ()=> openSheet('practiceSheet'));
$('progressBackupBtn').addEventListener('click', ()=> openGroup('dataGroup'));
/* ghidul: butoanele din raspunsuri duc direct la locul despre care e vorba */
$('guideTrainers').innerHTML = Object.values(TRAINERS).map(t => `<p><b>${t.title}:</b> ${esc(t.intro)}</p>`).join('');
$('guideBtn').addEventListener('click', ()=> openSheet('guideSheet'));
$('guideRow').addEventListener('click', ()=> openSheet('guideSheet'));
const openGroup = (id) => { openSheet('settingsSheet'); $(id).open = true; $(id).scrollIntoView(); };
const GUIDE_GO = { citire: ()=> openExercise(()=> startTrainer('citire')), exersezi: ()=> openSheet('practiceSheet'), cuvinte: ()=> showTab('cuvinte'), date: ()=> openGroup('dataGroup'), voce: ()=> openGroup('voiceGroup') };
$('guideSheet').addEventListener('click', (e)=>{ const b = e.target.closest('[data-go]'); if(b){ closeSheets(); GUIDE_GO[b.dataset.go](); } });
function navDepth(){ return (currentTab === 'azi' ? 0 : 1) + (exScreen.hidden ? 0 : 1) + openSheets().length + (aaOpen() ? 1 : 0); }
function navCloseTop(){
  if(aaOpen()) toggleAa(false); else if(openSheets().length) closeTopSheet(); else if(!exScreen.hidden) closeExercise(); else if(currentTab !== 'azi') showTab('azi'); else return false;
  return true;
}
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape' && navCloseTop()) navScheduleSync();
  if(/^[1-4]$/.test(e.key) && !exScreen.hidden && !e.ctrlKey && !e.metaKey && !e.altKey && !aaOpen()){ const b = document.querySelectorAll('#card [data-i]')[e.key - 1]; if(b) b.click(); }
});

/* ---------- ce exersezi ---------- */
const chip = (on, attr, val, t) => `<button class="chip${on ? ' active' : ''}" aria-pressed="${on}" data-${attr}="${esc(String(val))}">${t}</button>`;
function renderPractice(){
  $('dirChips').innerHTML = [['mixed','Ambele'],['el-ro','Greacă → română'],['ro-el','Română → greacă']].map(([k, t]) => chip(prefs.direction === k, 'dir', k, t)).join('');
  $('levelChips').innerHTML = Object.entries(LEVELS).map(([k, t]) => k === 'MYWORDS' && !myWords.length ? '' : chip(prefs.levels.includes(k), 'level', k, k === 'MYWORDS' ? `${t} (${myWords.length})` : t)).join('') + (customList ? chip(customList.active, 'custom', 1, `Lista ta (${customList.words.length})`) : '');
  $('newChips').innerHTML = [5,10,15,20].map(n => chip(newPerDay === n, 'new', n, n)).join('');
}
$('practiceSheet').addEventListener('click', (e)=>{
  const b = e.target.closest('.chip'); if(!b) return;
  const box = b.parentElement, at = [...box.children].indexOf(b), d = b.dataset;
  if(d.dir) prefs.direction = d.dir;
  else if(d.new) newPerDay = +d.new;
  else {
    const on = b.classList.contains('active'), chosenNow = prefs.levels.filter(l => l !== 'MYWORDS' || myWords.length).length + (customOn() ? 1 : 0);
    if(on && chosenNow === 1) return; // ramane mereu ceva de exersat
    if(d.custom){ customList.active = !on; writeStored(K('customList'), customList); }
    else prefs.levels = on ? prefs.levels.filter(l => l !== d.level) : Object.keys(LEVELS).filter(l => prefs.levels.includes(l) || l === d.level);
  }
  wordRound = null; // runda inceputa nu mai corespunde
  savePrefs(); renderPractice(); box.children[at].focus();
});

/* ---------- fisiere: lista proprie, exporturi ---------- */
let xlsxLoading = null;
function loadXlsx(){ // cititorul Excel (~900 KB) se incarca numai cand e nevoie de el
  if(window.XLSX) return Promise.resolve(window.XLSX);
  return xlsxLoading = xlsxLoading || new Promise((ok, no)=>{ const s = document.createElement('script'); s.src = 'lib/xlsx.full.min.js'; s.onload = ()=> ok(window.XLSX); s.onerror = ()=>{ xlsxLoading = null; s.remove(); no(new Error('cititorul Excel nu s-a putut încărca')); }; document.head.append(s); });
}
function parseDelimited(text){
  text = text.replace(/^\ufeff/, '');
  const first = text.split('\n')[0], delimiter = [';','\t',','].sort((a, b) => first.split(b).length - first.split(a).length)[0]; // Excel in romana salveaza cu „;”
  const rows = []; let row = [], field = '', quoted = false;
  for(let i = 0; i < text.length; i++){
    const c = text[i];
    if(quoted){ if(c === '"'){ if(text[i + 1] === '"'){ field += '"'; i++; } else quoted = false; } else field += c; }
    else if(c === '"') quoted = true;
    else if(c === delimiter){ row.push(field); field = ''; }
    else if(c === '\n'){ row.push(field); rows.push(row); row = []; field = ''; }
    else if(c !== '\r') field += c;
  }
  if(field || row.length){ row.push(field); rows.push(row); }
  return rows;
}
function parseRows(rows){
  if(!rows.length) throw new Error('fișierul este gol');
  const head = rows[0].map(normalizeText), col = (...names) => head.findIndex(h => names.includes(h));
  const cE = col('greaca','greceste','cuvant'), cR = col('romana','traducere'), cA = col('artikel','articol'), cI = col('id');
  if(cE < 0 || cR < 0) throw new Error('lipsesc coloanele „greaca” și „romana”');
  const cell = (r, i) => i < 0 ? '' : String(r[i] == null ? '' : r[i]).replace(/^'(?=[=+@-])/, '').trim();
  const words = [], ids = new Set();
  rows.slice(1).forEach((r, i)=>{
    let de = cell(r, cE), artikel = cell(r, cA).toLowerCase(); const ro = cell(r, cR);
    if(!de || !ro) return;
    if(artikel && !GENDER[artikel]) throw new Error(`rândul ${i + 2}: articol necunoscut „${artikel}”`);
    const m = !artikel && de.match(/^(ο|η|το|οι|τα) (.+)$/); if(m){ artikel = m[1]; de = m[2]; }
    let id = 'C-' + (cell(r, cI) || String(i + 1).padStart(3, '0')).replace(/^C-/, ''); // „C-” nu se ciocneste cu ID-urile aplicatiei
    while(ids.has(id)) id += '-b';
    ids.add(id); words.push({ id, de, ro, artikel });
  });
  if(words.length < 4) throw new Error('sunt necesare cel puțin 4 cuvinte');
  return words;
}
$('uploadBtn').addEventListener('click', ()=> $('fileInput').click());
$('fileInput').addEventListener('change', async (e)=>{
  const file = e.target.files[0], out = $('uploadStatus');
  if(!file) return;
  out.className = 'upload-status'; out.textContent = 'Se încarcă…';
  try{
    let rows;
    if(/\.xlsx?$/i.test(file.name)){
      const X = await loadXlsx(), wb = X.read(new Uint8Array(await file.arrayBuffer()), { type:'array' });
      rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header:1, raw:false });
    } else rows = parseDelimited(await file.text());
    const next = cleanCustomList({ name: file.name, active: true, words: parseRows(rows.map(r => Array.from(r || []))) });
    if(!writeStored(K('customList'), next)) throw new Error('nu a încăput în memoria telefonului');
    customList = next; indexWords(); wordRound = null; renderPractice();
    out.classList.add('ok'); out.textContent = `Gata: ${count(next.words.length, 'cuvânt', 'cuvinte')} din „${file.name}”. Lista rămâne salvată și intră în runde.`;
  }catch(err){ out.classList.add('err'); out.textContent = `Nu s-a putut încărca: ${err.message}.`; }
  finally{ e.target.value = ''; }
});
const CSV = 'text/csv;charset=utf-8', wordCsv = (l) => 'id,greaca,romana,artikel,nivel\n' + l.map(w => [w.id, w.el, w.ro, w.art, w.level].map(csvEscape).join(',')).join('\n') + '\n';
$('templateBtn').addEventListener('click', ()=> downloadBlob('id,greaca,romana,artikel,nivel\nM-001,σπίτι,casă,το,A1\nM-002,πηγαίνω,a merge,,A1\nM-003,γάτα,pisică,η,A1\nM-004,άνθρωπος,om,ο,A1\n', 'template-vocabular.csv', CSV));
$('exportWordsBtn').addEventListener('click', ()=> downloadBlob(wordCsv(activeWords()), 'cuvinte-selectie.csv', CSV));
$('exportMyWordsBtn').addEventListener('click', ()=>{ if(!myWords.length) return void ($('exportStatus').textContent = 'Lista „Cuvintele mele” este goală.'); downloadBlob(wordCsv(myList()), 'cuvintele-mele.csv', CSV); });
$('exportStatsBtn').addEventListener('click', ()=>{
  const ids = Object.keys(wordStats).filter(id => byId[id]);
  if(!ids.length) return void ($('exportStatus').textContent = 'Nu ai încă statistici: răspunde întâi la câteva întrebări.');
  downloadBlob('id,greaca,romana,incercari,corecte,procent\n' + ids.map(id=>{ const w = byId[id], s = wordStats[id]; return [id, w.el, w.ro, s.attempts, s.correct, (s.attempts ? Math.round(s.correct / s.attempts * 100) : 0) + '%'].map(csvEscape).join(','); }).join('\n') + '\n', 'statistici-vocabular.csv', CSV);
});

/* ---------- backup ---------- */
$('backupExportBtn').addEventListener('click', ()=>{
  const now = new Date();
  downloadBlob(JSON.stringify({ _app:'Evanghelismos', _version:1, _exportedAt: now.toISOString(), data: backupData() }, null, 2), `evanghelismos-backup-${localDateStr(now)}.json`, 'application/json;charset=utf-8');
  try{ localStorage.setItem(K('lastBackupAt'), now.toISOString()); }catch(e){}
  $('backupStatus').textContent = 'Backup salvat, în Descărcări.';
});
$('backupImportBtn').addEventListener('click', ()=> $('backupFileInput').click());
$('backupFileInput').addEventListener('change', async (e)=>{
  const file = e.target.files[0], out = $('backupStatus');
  if(!file) return;
  try{
    const b = JSON.parse(await file.text());
    if(!b || b._app !== 'Evanghelismos' || !isPlainObject(b.data)){ out.textContent = 'Fișierul nu este un backup Ευαγγελισμός.'; return; }
    if(!BACKUP_KEYS.some(k => b.data[k] !== undefined)){ out.textContent = 'Backup dintr-o versiune foarte veche, incompatibil. Nu s-a schimbat nimic.'; return; }
    if(Number(b._version) > 1){ out.textContent = 'Backupul vine dintr-o versiune mai nouă. Actualizează întâi aplicația aici.'; return; }
    if(!confirm('Unești backupul cu progresul de pe acest dispozitiv? Nu se șterge nimic.')) return;
    const empty = deviceEmpty(), failed = combineBackup(b.data);
    if(empty) takeBackupSettings(b.data);
    if(failed.length){ loadAll(); refreshHome(); out.textContent = `Importat doar parțial. Nu s-au putut prelua: ${failed.join(', ')}.`; return; }
    out.textContent = 'Progres unit. Aplicația se reîncarcă…';
    setTimeout(()=> location.reload(), 900);
  }catch(err){ out.textContent = 'Fișierul nu se poate citi: verifică dacă e un backup (.json).'; }
  finally{ e.target.value = ''; }
});

/* ---------- reglaje: voce, instalare ---------- */
function voicesChanged(){
  refreshVoices();
  $('noVoiceHelp').hidden = !!availableVoices.length; $('testVoiceBtn').hidden = !availableVoices.length;
  $('voiceSetupBtn').hidden = !!availableVoices.length || !VOICE_SETUP;
  document.querySelector('[data-tr=asculta] small').textContent = availableVoices.length ? TRAINERS.asculta.sub : 'cere o voce grecească';
}
// ecranul de voci al sistemului se poate deschide direct numai pe Android si Windows
const VOICE_SETUP = /Android/i.test(navigator.userAgent) ? 'intent://#Intent;action=com.android.settings.TTS_SETTINGS;end' : /Windows/i.test(navigator.userAgent) ? 'ms-settings:regionlanguage' : '';
$('voiceSetupBtn').addEventListener('click', ()=>{ location.href = VOICE_SETUP; });
$('voiceSelect').addEventListener('change', (e)=>{ selectedVoiceURI = e.target.value; saveVoicePref(selectedVoiceURI); });
$('testVoiceBtn').addEventListener('click', ()=> say('καλημέρα'));
function showSound(){ $('rate').value = speechRate; $('rateOut').textContent = speechRate.toFixed(1).replace('.', ',') + '×'; $('vol').value = ttsVolume; $('volOut').textContent = Math.round(ttsVolume * 100) + '%'; }
$('rate').addEventListener('input', (e)=>{ speechRate = parseFloat(e.target.value); saveSpeechRate(speechRate); showSound(); });
$('vol').addEventListener('input', (e)=>{ ttsVolume = parseFloat(e.target.value); saveTtsVolume(ttsVolume); showSound(); });
let installPrompt = null;
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
function refreshInstall(){
  const can = !standalone() && (installPrompt || isIOS);
  $('installGroup').hidden = !can; $('installBtn').hidden = !installPrompt; $('iosInstall').hidden = !isIOS;
  $('installBanner').style.display = can && !lsGet(K('installBannerDismissed')) && Object.keys(wordStats).length ? 'flex' : 'none'; // dupa prima runda, nu inainte
}
window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); installPrompt = e; refreshInstall(); });
window.addEventListener('appinstalled', ()=>{ installPrompt = null; refreshInstall(); });
async function install(){ if(!installPrompt){ openSheet('settingsSheet'); $('installGroup').scrollIntoView(); return; } installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; refreshInstall(); }
$('installBtn').addEventListener('click', install); $('installBannerBtn').addEventListener('click', install);
$('installBannerClose').addEventListener('click', ()=>{ try{ localStorage.setItem(K('installBannerDismissed'), '1'); }catch(e){} refreshInstall(); });

/* ---------- pornire ---------- */
loadZoom(); applyZoom();
loadAll();
loadVoicePref(); loadSpeechRate(); loadTtsVolume(); showSound();
voicesChanged();
if('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = voicesChanged;
renderPractice();
$('versionLine').textContent = `Ευαγγελισμός ${APP_VERSION}`;
showTab('azi');
registerServiceWorker();
