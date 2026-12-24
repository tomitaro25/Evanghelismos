const { chromium } = require('playwright');
const BASE = process.env.APP_URL || 'http://localhost:8148/index.html', P = 'evanghelismos_';
const PREFS = { levels:['A1'], direction:'mixed', mode:'smart' }; // forma salvata de versiunile vechi
async function open(o = {}){
  const b = await chromium.launch(), c = await b.newContext({ viewport:{ width:390, height:844 }, serviceWorkers:'block', acceptDownloads:true, ...(o.ctx || {}) }), p = await c.newPage();
  p.errs = []; p.dialogs = []; p.out = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if(m.type() === 'error' && !/ERR_FAILED|status of/.test(m.text())) p.errs.push(m.text()); });
  p.on('dialog', d => { p.dialogs.push(d.message()); d.accept(); });
  p.on('request', r => { if(!r.url().startsWith(new URL(BASE).origin) && !/^(data|blob):/.test(r.url())) p.out.push(r.url()); });
  if(o.clock) await p.clock.setFixedTime(new Date(o.clock));
  await c.addInitScript(([ls, pre]) => { if(sessionStorage.__s) return; sessionStorage.__s = 1; for(const k in ls) localStorage.setItem(pre + k, typeof ls[k] === 'string' ? ls[k] : JSON.stringify(ls[k])); }, [o.ls || (o.gol ? {} : { prefs:PREFS }), P]);
  if(o.init) await c.addInitScript(o.init);
  await p.goto(BASE); await p.waitForTimeout(250);
  p.done = () => b.close(); p.ls = (k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), P + k);
  return p;
}
// voce si microfon simulate
const SPEECH = () => { window.__recs = []; window.__utt = [];
  window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor(){ __recs.push(this); } start(){} abort(){ this.aborted = 1; this.onend && this.onend(); } say(...t){ this.onresult({ results:[t.map(x => ({ transcript:x }))] }); this.onend && this.onend(); } fail(e){ this.onerror({ error:e }); this.onend && this.onend(); } };
  speechSynthesis.getVoices = () => [{ lang:'el-GR', name:'Melina', voiceURI:'melina', localService:true }];
  window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
  speechSynthesis.speak = u => __utt.push(u.text); speechSynthesis.cancel = () => {}; };
let fails = 0;
const check = (n, ok, info = '') => { if(!ok) fails++; console.log((ok ? 'OK   ' : 'BUG  ') + n + (ok || info === '' ? '' : '  -> ' + JSON.stringify(info).slice(0, 600))); };
process.on('unhandledRejection', e => { console.log('ESEC', e.message.slice(0, 500)); process.exit(2); });
module.exports = { open, check, SPEECH, BASE, end: () => { process.exitCode = fails ? 1 : 0; } };
