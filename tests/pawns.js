// Pawn battle: the "first pawn across wins" rule, the computer's grasp of it, the coach's words and the difficulty order.
const rules = require('../js/engine.js')();
const ai = require('../js/ai.js')(rules), coach = require('../js/coach.js')(rules, k => k, a => a.join(), k => k);
const { GAMES } = require('../js/content.js');
const { Chess } = rules, FEN = GAMES.find(m => m.id === 'pawns').fen;
let bad = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { bad++; console.log('FAIL', msg); } };
const best = (fen, depth = 6) => ai.analyse(new Chess(fen), { depth, ms: Infinity });

/* ---- The rule ---- */
let g = new Chess('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race');
ok(new Chess(FEN).fen() === FEN && g.clone().race, 'the rule survives saving and copying a position');
ok(g.moves('a7').some(m => m.san === 'a8=Q'), 'reaching the last row is written without a check sign');
ok(g.moves('a7').length === 1, 'the winning pawn always becomes a queen');
g.move('a8=Q');
ok(g.status().over && g.status().won === 'w' && !g.status().mate, 'the first pawn across wins');
g.undo();
ok(!g.status().over && g.fen() === '4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race', 'taking the winning move back continues the game');
g.move('Kd2'); g.move('h1=Q');
ok(g.status().won === 'b', 'Black can win the race too');
g = new Chess('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1');
g.move('a8=Q');
ok(!g.status().over, 'normal chess goes on after a promotion');
ok(new Chess('8/8/8/8/8/5k2/5p2/5K2 w - - 0 1 race').status().draw === 'stalemate', 'stalemate is still a draw');
ok(new Chess('4k3/8/8/8/8/8/8/4K3 w - - 0 1 race').status().over, 'no pawns left is a draw');

/* ---- The computer understands it ---- */
ok(best('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race').san === 'a8=Q', 'takes the win');
ok(best('8/P6k/8/8/8/2p5/8/K7 b - - 0 1 race').score < -ai.MATE + 100, 'sees that the race is lost');
ok(best('8/6k1/8/8/P7/8/7p/6K1 w - - 0 1 race').san === 'Kxh2', 'stops a pawn before running');
// Without counting ahead: a king outside the reach of a runner cannot stop it, one inside can.
ok(ai.evaluate(new Chess('7k/8/8/P7/8/8/8/K7 w - - 0 1 race')) > 500, 'a pawn out of reach counts as nearly won');
ok(ai.evaluate(new Chess('1k6/8/8/P7/8/8/8/7K w - - 0 1 race')) < 500, 'a pawn the king can catch does not');

/* ---- The coach ---- */
const says = (fen, color = 'w') => (coach.notice(new Chess(fen), color) || { text: '' }).text;
ok(says('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race') === 'nCross', 'coach: you can win');
ok(says('4k3/8/P7/8/8/8/7p/4K3 w - - 0 1 race') === 'nClose', 'coach: enemy pawn one step away');
ok(says('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1 race') === 'nWinPawn', 'coach: a pawn can be won');
ok(says('4k3/8/8/8/7p/P7/8/4K3 w - - 0 1 race') === 'nRunner', 'coach: enemy pawn is further');
ok(says('4k3/8/8/P7/8/7p/8/4K3 b - - 0 1 race', 'b') === 'nFree', 'coach: own pawn is further, seen from Black');
const why = (fen, san) => coach.explain(new Chess(fen), san);
ok(why('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race', 'a8=Q') === 'xCross', 'why: wins the race');
ok(why('4k3/1p6/8/P7/8/8/8/4K3 w - - 0 1 race', 'a6').includes('xPassed') === false, 'why: a pawn next to a blocker is not free');
ok(why('4k3/1p6/P7/8/8/8/8/4K3 w - - 0 1 race', 'a7').includes('xPassed'), 'why: slips past the last blocker');
ok(why('4k3/8/8/P7/8/8/8/4K3 w - - 0 1 race', 'a6') === 'xRun', 'why: moves a free pawn on');
ok(why('4k3/8/8/8/7p/8/P7/4K3 w - - 0 1 race', 'Kf2') === 'xChase', 'why: the king goes after a runner');
ok(why(FEN, 'Kd1') === 'xKing', 'why: a sideways king move');
g = new Chess(FEN); g.move('d4'); g.move('d5');
ok(coach.explain(g, 'Kd2') === 'xKingUp', 'why: the king joins the fight');
ok(why('6k1/5ppp/3p4/8/8/8/4PPPP/6K1 w - - 0 35', 'e3') !== 'xSupport', 'why: no opening advice late in a normal game');
ok(why(rules.START, 'e3') === 'xSupport', 'why: opening advice at the start');

/* ---- Every game ends, and a stronger opponent is really stronger ---- */
let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
// A newcomer: wins or captures when it is right there, otherwise plays anything.
const newcomer = p => {
  const all = p.moves(), takes = all.filter(m => m.captured), from = takes.length && rnd() < .7 ? takes : all;
  return all.find(m => m.promotion) || from[Math.floor(rnd() * from.length)];
};
const match = (white, black, n) => {
  let points = 0;
  for (let i = 0; i < n; i++) {
    const p = new Chess(FEN);
    while (!p.status().over && p.log.length < 400) p.move((p.side() === 'w' ? white : black)(p));
    const st = p.status();
    ok(st.over, 'game ends');
    points += st.won === 'w' || (st.mate && p.side() === 'b') ? 1 : st.draw ? .5 : 0;
  }
  return points / n;
};
const level = n => p => ai.choose(p, n, rnd);
const first = match(newcomer, level(1), 60), second = match(level(1), level(2), 40), third = match(level(2), level(3), 24);
ok(first > .08, `a newcomer can beat the first opponent (${first.toFixed(2)})`);
ok(second < .4, `level 2 beats level 1 (${second.toFixed(2)})`);
ok(third < .4, `level 3 beats level 2 (${third.toFixed(2)})`);
console.log(bad ? `pawns: ${bad} of ${checks} checks failed` : `pawns: all ${checks} checks passed`);
process.exitCode = bad ? 1 : 0;
