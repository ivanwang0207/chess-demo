// Computer opponent and move judge: alpha-beta search with quiescence, run in a Web Worker when possible.
function ChessAI(rules) {
  const { Chess, name, CH } = rules;
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const MATE = 30000;

  // Piece-square tables, written from White's side with rank 8 on top.
  const T = [null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  ];
  const K_END = [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50];
  const at = (s, side) => (side > 0 ? 7 - (s >> 4) : s >> 4) * 8 + (s & 7);
  const edge = s => Math.max(Math.abs((s & 7) * 2 - 7), Math.abs((s >> 4) * 2 - 7)) + Math.min(Math.abs((s & 7) * 2 - 7), Math.abs((s >> 4) * 2 - 7)) / 2;
  const gap = (a, b) => Math.abs((a & 7) - (b & 7)) + Math.abs((a >> 4) - (b >> 4));

  function evaluate(g) {
    const b = g.b;
    let score = 0, wm = 0, bm = 0, wp = 0, bp = 0;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = b[s];
      if (!p || p === 6 || p === -6) continue;
      if (p > 0) {
        score += VAL[p] + T[p][at(s, 1)];
        if (p === 1) wp++; else wm += VAL[p];
      } else {
        score -= VAL[-p] + T[-p][at(s, -1)];
        if (p === -1) bp++; else bm += VAL[-p];
      }
    }
    if (g.kw >= 0 && g.kb >= 0) {
      const late = wm + bm < 2600;
      score += (late ? K_END : T[6])[at(g.kw, 1)] - (late ? K_END : T[6])[at(g.kb, -1)];
      // Bare king: drive it to the edge and bring your own king closer.
      if (!bm && !bp && wm >= 500) score += edge(g.kb) * 14 - gap(g.kw, g.kb) * 9;
      if (!wm && !wp && bm >= 500) score -= edge(g.kw) * 14 - gap(g.kw, g.kb) * 9;
    }
    return (g.race ? score + racers(g, wm, bm) : score) * g.turn;
  }

  // Mini-games: a pawn no enemy pawn can stop is worth more the closer it gets, and close to a win when
  // the enemy has only a king left and he is too far away. Other enemy pieces (wm, bm) can still stop it.
  const RUN = [0, 220, 130, 80, 50, 30, 20];
  const steps = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  function racers(g, wm, bm) {
    const b = g.b;
    let score = 0;
    const eta = { 1: 99, [-1]: 99 };
    for (let s = 16; s < 104; s++) {
      if (s & 0x88) { s += 7; continue; }
      const us = b[s];
      if (us !== 1 && us !== -1) continue;
      let clear = true, open = true;
      for (let q = s + 16 * us; !(q & 0x88); q += 16 * us) {
        if (b[q]) open = false;
        if (b[q] === -us || (!((q - 1) & 0x88) && b[q - 1] === -us) || (!((q + 1) & 0x88) && b[q + 1] === -us)) { clear = false; break; }
      }
      if (!clear) continue;
      const left = us > 0 ? 7 - (s >> 4) : s >> 4, moves = Math.min(left, 5);
      const guards = us > 0 ? bm : wm;
      score += us * RUN[left] / (guards ? 2 : 1);
      if (guards) continue;
      const goal = us > 0 ? 112 + (s & 7) : s & 7, k = us > 0 ? g.kb : g.kw;
      const free = g.turn === us ? moves - 1 : moves;       // enemy king moves before the pawn arrives
      if (open && Math.min(steps(k, goal), steps(k, goal - 16 * us)) > free) eta[us] = Math.min(eta[us], moves * 2 - (g.turn === us ? 1 : 0));
    }
    if (eta[1] !== eta[-1]) score += eta[1] < eta[-1] ? 700 - 20 * eta[1] : 20 * eta[-1] - 700;
    return score;
  }

  let stopAt = 0, nodes = 0;
  const OUT = { timeout: true };
  const tick = () => { if (!(++nodes & 1023) && Date.now() > stopAt) throw OUT; };
  const rank = (m, first, kill) =>
    first && m.from === first.from && m.to === first.to && m.promo === first.promo ? 1e6 :
      m.cap ? 1e4 + VAL[m.cap] * 10 - VAL[m.piece] : m.promo ? 9000 + m.promo : kill && m.from === kill.from && m.to === kill.to ? 8000 : 0;
  const order = (list, first, kill) => {
    for (const m of list) m.k = rank(m, first, kill);
    return list.sort((x, y) => y.k - x.k);
  };

  function quiet(g, alpha, beta, ply) {
    tick();
    if (g.won) return -MATE + ply;
    const stand = evaluate(g), us = g.turn;
    if (stand >= beta || ply > 24) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of order(g.pseudo(true))) {
      g.make(m);
      if (g.checked(us)) { g.unmake(); continue; }
      let v;
      try { v = -quiet(g, -beta, -alpha, ply + 1); } finally { g.unmake(); }
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  // Position already on the board twice in the real game: repeating it again is a draw.
  const seen = g => { const k = g.key(); return g.keys.filter(x => x === k).length >= 2; };

  const killers = [];
  function search(g, depth, alpha, beta, ply, pv) {
    tick();
    if (g.won) { pv.length = 0; return -MATE + ply; }
    const us = g.turn, check = g.checked();
    if (check && ply < 14) depth++;
    if (depth <= 0) { pv.length = 0; return quiet(g, alpha, beta, ply); }
    if (g.half >= 100 || (ply === 2 && seen(g))) { pv.length = 0; return 0; }
    let any = false;
    const line = [];
    for (const m of order(g.pseudo(), pv[0], killers[ply])) {
      g.make(m);
      if (g.checked(us)) { g.unmake(); continue; }
      any = true;
      line.length = 0;
      let v;
      try { v = -search(g, depth - 1, -beta, -alpha, ply + 1, line); } finally { g.unmake(); }
      if (v > alpha) {
        alpha = v;
        pv.splice(0, pv.length, m, ...line);
        if (v >= beta) { if (!m.cap) killers[ply] = m; return v; }
      }
    }
    if (!any) { pv.length = 0; return check ? -MATE + ply : 0; }
    return alpha;
  }

  // Score one root move from the mover's point of view.
  function scoreMove(g, m, depth, alpha, beta, line) {
    g.make(m);
    try {
      if (seen(g) || g.bare()) { line.length = 0; return 0; }
      return -search(g, depth - 1, -beta, -alpha, 1, line);
    } finally { g.unmake(); }
  }

  const toSans = (g, line) => {
    const c = new Chess(g.fen()), out = [];
    for (const m of line) {
      const r = c.move({ from: name(m.from), to: name(m.to), promotion: m.promo ? CH[m.promo] : '' });
      if (!r) break;
      out.push(r.san);
    }
    return out;
  };

  // Iterative deepening. `only` limits the root to one move, which is how a played move is judged.
  function analyse(g, { depth = 3, ms = 500, only = null } = {}) {
    let roots = g.legal();
    if (only) roots = roots.filter(m => m.from === only.from && m.to === only.to && m.promo === only.promo);
    if (!roots.length) return null;
    let best = { line: [roots[0]], score: 0, depth: 0 };
    stopAt = Infinity; nodes = 0; killers.length = 0;
    const end = Date.now() + ms;
    for (let d = 1; d <= depth; d++) {
      let alpha = -Infinity, line = null;
      try {
        for (const m of order(roots, best.line[0])) {
          const sub = d > 1 && m === best.line[0] ? best.line.slice(1) : [];
          const v = scoreMove(g, m, d, alpha, Infinity, sub);
          if (v > alpha) { alpha = v; line = [m, ...sub]; }
        }
      } catch (e) { if (e !== OUT) throw e; break; }
      best = { line, score: alpha, depth: d };
      stopAt = end;            // depth 1 always finishes
      if (Math.abs(alpha) > MATE - 100 || Date.now() > end) break;
    }
    const sans = toSans(g, best.line), m = best.line[0];
    return { from: name(m.from), to: name(m.to), promotion: m.promo ? CH[m.promo] : '', san: sans[0], score: best.score, line: sans, depth: best.depth };
  }

  // Easier levels look less far ahead and choose loosely among moves that seem close.
  const LEVELS = {
    1: { depth: 1, blunder: 0.3, noise: 130 },
    2: { depth: 2, blunder: 0.08, noise: 70 },
    3: { depth: 3, blunder: 0, noise: 28 },
    4: { depth: 6, blunder: 0, noise: 0, ms: 900 }
  };
  function choose(g, level, rnd = Math.random) {
    const L = LEVELS[level], roots = g.legal();
    if (!roots.length) return null;
    if (!L.noise) return analyse(g, { depth: L.depth, ms: L.ms });
    if (rnd() < L.blunder) {
      const m = roots[Math.floor(rnd() * roots.length)];
      return { from: name(m.from), to: name(m.to), promotion: m.promo ? CH[m.promo] : '' };
    }
    stopAt = Date.now() + 1200; nodes = 0; killers.length = 0;
    let pick = null, top = -Infinity;
    for (const m of order(roots)) {
      let v;
      try { v = scoreMove(g, m, L.depth, -Infinity, Infinity, []); } catch (e) { if (e !== OUT) throw e; break; }
      v += (rnd() + rnd() - 1) * L.noise;
      if (v > top) { top = v; pick = m; }
    }
    pick = pick || roots[0];
    return { from: name(pick.from), to: name(pick.to), promotion: pick.promo ? CH[pick.promo] : '' };
  }

  // Compare a played move with the best one. The tests pass a fixed depth and no time limit.
  function judge(g, want, { depth = 6, ms = 450 } = {}) {
    const best = analyse(g, { depth, ms });
    const m = g.find(want);
    const mine = analyse(g, { depth: Math.max(best.depth, 1), ms: Math.max(ms, 1500), only: m });
    if (mine.score > best.score) return { best: mine, mine, loss: 0 };
    const cap = v => Math.max(-1200, Math.min(1200, v));
    return { best, mine, loss: cap(best.score) - cap(mine.score) };
  }

  // One entry point for both the worker and the fallback.
  function run({ cmd, start, moves = [], level, want, depth, ms }) {
    const g = new Chess(start);
    for (const s of moves) g.move(s);
    if (cmd === 'choose') return choose(g, level);
    if (cmd === 'judge') return judge(g, want);
    return analyse(g, { depth, ms });
  }
  return { evaluate, analyse, choose, judge, run, MATE, VAL };
}

// Promise-based front door used by the page.
function makeEngine(rules) {
  const local = ChessAI(rules);
  const wait = new Map();
  let id = 0, worker = null;
  const inline = msg => new Promise(r => setTimeout(() => r(local.run(msg)), 20));
  const drop = () => {
    worker = null;
    for (const [, { msg, done }] of wait) inline(msg).then(done);
    wait.clear();
  };
  try {
    const src = `const ai=(${ChessAI})((${ChessRules})());onmessage=e=>postMessage({id:e.data.id,out:ai.run(e.data.msg)});`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = e => { const w = wait.get(e.data.id); wait.delete(e.data.id); if (w) w.done(e.data.out); };
    worker.onerror = drop;
  } catch (e) { worker = null; }
  return {
    MATE: local.MATE,
    ask(msg) {
      if (!worker) return inline(msg);
      return new Promise(done => { wait.set(++id, { msg, done }); worker.postMessage({ id, msg }); });
    }
  };
}

if (typeof module !== 'undefined') module.exports = ChessAI;
