// Mini-games: the "first pawn across wins" rule, the computer's grasp of it, the coach's words and the difficulty order.
const rules = require('../js/engine.js')();
const ai = require('../js/ai.js')(rules), coach = require('../js/coach.js')(rules, k => k, a => a.join(), k => k);
const { GAMES } = require('../js/content.js');
const { Chess } = rules, start = Object.fromEntries(GAMES.map(m => [m.id, m.fen])), FEN = start.pawns;
// --part=i/n plays every n-th match, so tests/run.js can spread them over several processes.
const [part, parts] = ((process.argv.find(a => a.startsWith('--part=')) || '--part=0/1').slice(7)).split('/').map(Number);
let bad = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { bad++; console.log('FAIL', msg); } };
const best = (fen, depth = 6) => ai.analyse(new Chess(fen), { depth, ms: Infinity });

/* ---- The rule ---- */
let g = new Chess('4k3/P7/8/8/8/8/7p/4K3 w - - 0 1 race');
for (const m of GAMES) ok(new Chess(m.fen).fen() === m.fen && new Chess(m.fen).clone().race, m.id + ': the rule survives saving and copying a position');
ok(new Chess('4k3/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQ - 0 1 race').moves().filter(m => m.castle).length === 2, 'castling works in a mini-game');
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
ok(ai.evaluate(new Chess('7k/8/3n4/P7/8/8/8/K7 w - - 0 1 race')) < 0, 'a pawn out of reach of the king can still be stopped by a knight');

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

// With more pieces on the board the king is not the only one who can help.
ok(says('1n2k3/8/8/8/7p/P7/8/1N2K3 w - - 0 1 race') === 'nRunnerAny', 'coach: stop a pawn with any piece');
ok(says('1n2k3/8/8/P7/8/7p/8/1N2K3 b - - 0 1 race', 'b') === 'nFreeAny', 'coach: protect and push the free pawn');
ok(says('4k3/pppp4/8/4n3/3P4/8/PPP5/4K3 w - - 0 1 race') === 'nWin', 'coach: a piece can be won, not just a pawn');
ok(why(start.knights, 'e3') !== 'xSupport' && why(start.bishops, 'e3') === 'xSupport', 'why: opens a path for a bishop only when there is one');
ok(why(start.knights, 'Nf3') === 'xDevelop', 'why: brings out a knight');

/* ---- Every game ends, and a stronger opponent is really stronger ---- */
let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
// A newcomer: wins or captures when it is right there, otherwise plays anything.
const newcomer = p => {
  const all = p.moves(), takes = all.filter(m => m.captured), from = takes.length && rnd() < .7 ? takes : all;
  return all.find(m => m.promotion) || from[Math.floor(rnd() * from.length)];
};
const match = (fen, white, black, n) => {
  let points = 0;
  for (let i = 0; i < n; i++) {
    const p = new Chess(fen);
    while (!p.status().over && p.log.length < 400) p.move((p.side() === 'w' ? white : black)(p));
    const st = p.status();
    ok(st.over, 'game ends');
    points += st.won === 'w' || (st.mate && p.side() === 'b') ? 1 : st.draw ? .5 : 0;
  }
  return points / n;
};
const level = n => p => ai.choose(p, n, rnd);
const PAIRS = [
  ['a newcomer can beat the first opponent', newcomer, level(1), 40, p => p > .08],
  ['level 2 beats level 1', level(1), level(2), 24, p => p < .4],
  // The slowest matches, in two halves so they can run side by side.
  ['level 3 beats level 2', level(2), level(3), 5, p => p < .4],
  ['level 3 beats level 2 again', level(2), level(3), 5, p => p < .4]
];
GAMES.forEach((m, i) => PAIRS.forEach(([what, white, black, n, good], k) => {
  const item = k * GAMES.length + i;
  if (item % parts !== part) return;
  seed = 7 + item * 1009;
  const points = match(m.fen, white, black, n);
  ok(good(points), `${m.id}: ${what} (${points.toFixed(2)})`);
}));
console.log(bad ? `games ${part + 1}/${parts}: ${bad} of ${checks} checks failed` : `games ${part + 1}/${parts}: all ${checks} checks passed`);
process.exitCode = bad ? 1 : 0;
