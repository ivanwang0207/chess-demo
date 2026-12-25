// Proves the teaching content: legal positions, legal lines, shortest routes, sound puzzles and openings.
const rules = require('../js/engine.js')();
const ai = require('../js/ai.js')(rules), coach = require('../js/coach.js')(rules, k => k, a => a.join(), k => k);
const { LESSONS, OPENINGS, STAGES, DRILLS, BOOK, START_FEN } = require('../js/content.js');
const { Chess } = rules;
// --part=i/n runs every n-th item, so tests/run.js can spread the work over several processes.
const [part, parts] = ((process.argv.find(a => a.startsWith('--part=')) || '--part=0/1').slice(7)).split('/').map(Number);
let item = 0;
const mine = () => item++ % parts === part;
// Fixed depth and no clock, so results are the same on a busy computer.
const DEEP = { depth: 5, ms: Infinity };
let bad = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { bad++; console.log('FAIL', msg); } };
const setup = s => { const g = new Chess(s.fen || START_FEN); for (const m of (s.after || '').split(' ').filter(Boolean)) if (!g.move(m)) throw Error('bad setup ' + m); return g; };

// Fewest moves that visit every star, moving only the lesson's piece.
function shortest(s) {
  const g0 = new Chess(s.fen), goal = s.stars || Object.entries(g0.pieces()).filter(([, p]) => p[0] === 'b').map(([n]) => n);
  let layer = [[s.fen, goal]];
  const seen = new Set();
  for (let d = 1; d < 7; d++) {
    const next = [];
    for (const [fen, left] of layer) for (const m of new Chess(fen).moves().filter(m => m.piece === s.piece)) {
      const g = new Chess(fen); g.move(m); g.pass();
      const l = left.filter(n => n !== m.to), k = g.key() + l;
      if (!l.length) return d;
      if (!seen.has(k)) { seen.add(k); next.push([g.fen(), l]); }
    }
    layer = next;
  }
  return Infinity;
}

for (const L of LESSONS) {
  if (!mine()) continue;
  ok(STAGES.some(s => s.id === L.stage), L.id + ' stage');
  L.steps.forEach((s, i) => {
    const at = `${L.id}[${i}]`, g = setup(s), sans = g.moves().map(m => m.san.replace(/[+#]/g, ''));
    const strip = x => x.replace(/[+#]/g, '');
    for (const w of Object.keys(s.wrong || {})) ok(sans.includes(w), `${at} "wrong" move ${w} is not legal`);
    if (s.t === 'stars') ok(shortest(s) === s.par, `${at} par ${s.par}, shortest ${shortest(s)}`);
    if (s.t === 'quiz') ok(s.opts.filter(o => o[1]).length === 1, `${at} needs one right answer`);
    if (s.t === 'tap') ok(!s.names || s.names.length === s.taps.length, `${at} tap names`);
    if (s.t !== 'move') return;
    if (s.ok) {
      for (const m of s.ok) {
        ok(sans.includes(m), `${at} ${m} not legal`);
        if (L.stage !== 'rules') { const j = ai.judge(g, m, DEEP); ok(j.loss < 90, `${at} ${m} loses ${j.loss}, best ${j.best.san}`); }
      }
    } else if (s.line) {
      const c = g.clone();
      s.line.forEach((m, k) => {
        const legal = c.moves().find(x => strip(x.san) === strip(m));
        ok(legal, `${at} line move ${m} not legal`);
        if (!legal) return;
        if (/[+#]/.test(m)) ok(legal.san === m, `${at} ${m} is really ${legal.san}`);
        if (L.stage === 'tactics' || L.id === 'value') {
          const j = ai.judge(c, m, DEEP);
          if (k % 2 === 0) {
            ok(j.loss < 60, `${at} ${m} is not best: loses ${j.loss}, best ${j.best.line.join(' ')}`);
            if (!k) {
              const gain = j.mine.score - ai.evaluate(c);
              ok(gain > 120 && j.mine.score > -60, `${at} ${m} does not win (gain ${gain}, score ${j.mine.score})`);
              const rest = c.moves().filter(x => x.san !== legal.san).filter(x => {
                const v = ai.analyse(c, { depth: j.best.depth, ms: Infinity, only: c.find(x.san) });
                return v.depth === j.best.depth && j.best.score - v.score < 60;
              }).map(x => x.san);
              if (rest.length) console.log(`note  ${at}: ${m} shares top spot with ${rest.join(', ')}`);
            }
          } else if (j.loss > 150) console.log(`note  ${at}: reply ${m} is weak (${j.loss}), best ${j.best.line.join(' ')}`);
        }
        c.move(m);
      });
      if (s.line[s.line.length - 1].endsWith('#')) ok(c.status().mate, `${at} should end in mate`);
    } else {
      const good = g.moves().filter(m => {
        const c = g.clone(); c.move(m); const st = c.status();
        return s.goal === 'mate' ? st.mate : s.goal === 'check' ? st.check : s.goal === 'safe' ? !coach.hanging(c, g.side()).length : true;
      });
      ok(good.length, `${at} goal ${s.goal} impossible`);
      if (s.goal === 'mate') ok(good.length === 1, `${at} has ${good.length} mates`);
    }
  });
}

for (const O of OPENINGS) {
  if (!mine()) continue;
  const g = new Chess();
  O.steps.forEach((s, i) => {
    if (s.opp) ok(g.move(s.opp), `${O.id} ${i} opp ${s.opp}`);
    ok(g.side() === O.side, `${O.id} ${i} side`);
    const j = ai.judge(g, s.you, DEEP);
    ok(j && j.loss < 80, `${O.id} ${s.you} loses ${j && j.loss}, best ${j && j.best.san}`);
    ok(g.move(s.you), `${O.id} ${i} you ${s.you}`);
  });
}
if (mine()) for (const b of BOOK) { const g = new Chess(); for (const m of b.moves) ok(g.move(m), `book ${b.name}: ${m}`); }
for (const d of DRILLS) {
  if (!mine()) continue;
  const g = new Chess(d.fen); let n = 0;
  while (!g.status().over && n++ < 100) g.move(ai.analyse(g, { depth: g.side() === 'w' ? 6 : 5, ms: Infinity }));
  ok(g.status().mate, `${d.id} not won by the hint engine: ${JSON.stringify(g.status())}`);
  console.log(`${d.id}: mate after ${Math.ceil(n / 2)} moves`);
}
console.log(bad ? `content ${part + 1}/${parts}: ${bad} of ${checks} checks failed` : `content ${part + 1}/${parts}: all ${checks} checks passed`);
process.exitCode = bad ? 1 : 0;
