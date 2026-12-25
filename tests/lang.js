// Checks every translation against the English course: nothing missing, nothing extra, same moves and squares.
const { LESSONS, OPENINGS, STAGES, RIVALS, GAMES, DRILLS, BOOK } = require('../js/content.js');
const en = require('../js/lang/en.js'), langs = { zh: require('../js/lang/zh.js'), pl: require('../js/lang/pl.js') };
let bad = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { bad++; console.log('FAIL', msg); } };
const keys = o => Object.keys(o).sort().join();
const blanks = s => [...s.matchAll(/\{(\w+)/g)].map(m => m[1].toLowerCase()).sort().join();
// Moves and squares a text mentions, such as e4, Nf3, Qxf7 or O-O.
const moves = s => [...new Set(s.match(/O-O-O|O-O|(?<![A-Za-z])[KQRBN]?x?[a-h][1-8](?![0-9])/g) || [])].sort().join();
// Characters that exist only in Simplified Chinese.
const SIMPLIFIED = /[这来对时会说过还让动个们国学习开关门马车军将压卫护击赢输战应该当规则简单读写课题练线续结继经级给绿错长张险难须预顺领颗风飞后为与两见观问间现发变无边点选择拥联乐义亚罗厅庄园图块阶]/;

function text(code, at, base, tr) {
  ok(typeof tr === 'string' && tr.trim(), `${code} ${at}: missing`);
  if (typeof tr !== 'string') return;
  ok(moves(base) === moves(tr), `${code} ${at}: moves differ, en [${moves(base)}] ${code} [${moves(tr)}]`);
  ok(blanks(base) === blanks(tr), `${code} ${at}: placeholders differ, en [${blanks(base)}] ${code} [${blanks(tr)}]`);
  if (base.length > 14) ok(base !== tr, `${code} ${at}: still English`);
  if (code === 'zh') { ok(!SIMPLIFIED.test(tr.replace(/[后]/g, '')), `zh ${at}: simplified character ${(tr.replace(/[后]/g, '').match(SIMPLIFIED) || [])[0]}`); ok(!/[一-鿿][,;:?!]/.test(tr), `zh ${at}: half-width punctuation`); }
  // Speaking to the learner in the Polish past tense would assume a gender.
  if (code === 'pl') ok(!/(łeś|łaś|łbyś|łabyś)(?![a-ząćęłńóśźż])/i.test(tr), `pl ${at}: gendered form in "${tr}"`);
}

for (const [code, L] of Object.entries(langs)) {
  const C = L.course;
  const uiKeys = k => Object.keys(k).filter(x => !(x.endsWith('1') && k[x.slice(0, -1)]));
  ok(uiKeys(en.ui).join() === uiKeys(L.ui).join(), `${code} ui keys differ: ${uiKeys(en.ui).filter(k => !(k in L.ui))} / ${uiKeys(L.ui).filter(k => !(k in en.ui))}`);
  for (const k of uiKeys(en.ui)) if (!['gap', 'listSep', 'listAnd'].includes(k)) text(code, 'ui.' + k, en.ui[k], L.ui[k]);
  ok(keys(en.words) === keys(L.words), `${code} words`);
  for (const [k, w] of Object.entries(en.words)) for (const form of Object.keys(w)) ok(L.words[k][form], `${code} word ${k}.${form}`);

  // The guide has the same shape in every language.
  const walk = (a, b, at) => {
    if (typeof a === 'string') return a.length > 14 ? text(code, at, a, b) : ok(b, `${code} ${at}: missing`);
    ok(b && keys(a) === keys(b), `${code} ${at}: different shape`);
    if (b) for (const k of Object.keys(a)) walk(a[k], b[k], `${at}.${k}`);
  };
  walk(en.guide, L.guide, 'guide');

  ok(keys(C.lessons) === LESSONS.map(l => l.id).sort().join(), `${code} lesson list`);
  for (const l of LESSONS) {
    const o = C.lessons[l.id];
    if (!o) continue;
    for (const k of ['title', 'sub', 'keep']) text(code, `${l.id}.${k}`, l[k], o[k]);
    ok(o.steps.length === l.steps.length, `${code} ${l.id}: ${o.steps.length} steps, want ${l.steps.length}`);
    l.steps.forEach((s, i) => {
      const p = o.steps[i], at = `${l.id}[${i}]`;
      if (!p) return;
      const want = ['say', 'hint', 'done', 'miss', 'bad', 'wrong', 'opts', 'names'].filter(k => s[k]);
      ok(keys(p) === [...want].sort().join(), `${code} ${at}: has [${keys(p)}], want [${want.sort()}]`);
      for (const k of want) {
        if (typeof s[k] === 'string') text(code, `${at}.${k}`, s[k], p[k]);
        else if (k === 'wrong') { ok(keys(s.wrong) === keys(p.wrong || {}), `${code} ${at}.wrong keys`); for (const m of Object.keys(s.wrong)) text(code, `${at}.wrong.${m}`, s.wrong[m], p.wrong[m]); }
        else if (k === 'opts') { ok(p.opts.length === s.opts.length, `${code} ${at} options`); s.opts.forEach((q, j) => { text(code, `${at}.opt${j}`, q[0], p.opts[j][0]); text(code, `${at}.why${j}`, q[2], p.opts[j][1]); }); }
        else ok(p.names.length === s.names.length, `${code} ${at} names`);
      }
    });
  }
  for (const O of OPENINGS) {
    const o = C.openings[O.id];
    ok(o && o.steps.length === O.steps.length, `${code} opening ${O.id}`);
    for (const k of ['title', 'sub', 'intro', 'plan']) text(code, `${O.id}.${k}`, O[k], o[k]);
    O.steps.forEach((s, i) => {
      if (s.opp) text(code, `${O.id}[${i}].note`, s.note, o.steps[i][0]);
      text(code, `${O.id}[${i}].why`, s.why, o.steps[i][1]);
      text(code, `${O.id}[${i}].cue`, s.cue, o.steps[i][2]);
    });
  }
  for (const s of STAGES) for (const k of ['title', 'text']) text(code, `stage ${s.id}.${k}`, s[k], C.stages[s.id][k]);
  for (const r of RIVALS) for (const k of ['name', 'title', 'vs', 'text']) if (k === 'text') text(code, `rival ${r.level}`, r[k], C.rivals[r.level][k]); else ok(C.rivals[r.level][k], `${code} rival ${r.level}.${k}`);
  for (const d of DRILLS) { const o = C.drills[d.id]; ok(o.tips.length === d.tips.length, `${code} ${d.id} tips`); d.tips.forEach((x, i) => text(code, `${d.id}[${i}]`, x, o.tips[i])); }
  for (const m of GAMES) { const o = C.games[m.id]; for (const k of ['title', 'sub']) text(code, `${m.id}.${k}`, m[k], o[k]); ok(o.tips.length === m.tips.length, `${code} ${m.id} tips`); m.tips.forEach((x, i) => text(code, `${m.id}[${i}]`, x, o.tips[i])); }
  for (const b of BOOK) ok(C.names[b.name], `${code} opening name ${b.name}`);
}
console.log(bad ? `lang: ${bad} of ${checks} checks failed` : `lang: all ${checks} checks passed`);
process.exitCode = bad ? 1 : 0;
