// Turns positions into plain advice in the chosen language: what is in danger, what a move does, how the opening is going.
// `t` looks up text, `tList` joins words, `pc` turns a piece letter into its word key (all from js/i18n.js).
function ChessCoach(rules, t, tList, pc) {
  const { sq, name } = rules;
  const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  const V = [0, 1, 3, 3, 5, 9, 100];
  const sideOf = c => (c === 'w' ? 1 : -1);
  const other = c => (c === 'w' ? 'b' : 'w');

  // Static exchange: how much `by` wins by starting captures on square s, both sides using the cheapest piece first.
  function exchange(g, s, by) {
    const b = g.b, target = b[s];
    if (!target) return 0;
    const from = g.attackers(s, by).sort((x, y) => V[Math.abs(b[x])] - V[Math.abs(b[y])])[0];
    if (from === undefined) return 0;
    const p = b[from];
    if (Math.abs(p) === 6 && g.attackers(s, -by).length) return 0;
    b[s] = p; b[from] = 0;
    const gain = V[Math.abs(target)] - exchange(g, s, -by);
    b[s] = target; b[from] = p;
    return Math.max(0, gain);
  }

  // Pieces of `color` the other side can win right now, most valuable first.
  function hanging(g, color) {
    const by = -sideOf(color), out = [];
    for (const [n, p] of Object.entries(g.pieces())) {
      if (p[0] !== color || p[1] === 'k') continue;
      const loss = exchange(g, sq(n), by);
      if (loss > 0) out.push({ at: n, type: p[1], loss, by: g.attackers(sq(n), by).map(name), guarded: g.attackers(sq(n), -by).length > 0 });
    }
    return out.sort((x, y) => y.loss - x.loss);
  }

  const attacks = (g, from) => {
    const side = Math.sign(g.b[sq(from)]);
    return Object.entries(g.pieces())
      .filter(([n, p]) => sideOf(p[0]) === -side && g.attackers(sq(n), side).includes(sq(from)))
      .map(([n, p]) => ({ at: n, type: p[1] }));
  };

  // Pawns of `color` that no enemy pawn can stop any more, closest to the last row first.
  function runners(g, color) {
    const up = sideOf(color), all = Object.entries(g.pieces()), foes = all.filter(([, p]) => p === other(color) + 'p');
    return all.filter(([n, p]) => p === color + 'p' && !foes.some(([f]) => Math.abs(f.charCodeAt(0) - n.charCodeAt(0)) < 2 && (f[1] - n[1]) * up > 0))
      .map(([n]) => ({ at: n, left: up > 0 ? 8 - n[1] : n[1] - 1 })).sort((a, b) => a.left - b.left);
  }
  const pawnsOnly = g => Object.values(g.pieces()).every(p => 'kp'.includes(p[1]));
  const far = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1]));

  // Why a move is good, in one or two sentences. `g` is the position before the move.
  function explain(g, san) {
    const me = g.side(), foe = other(me), before = hanging(g, me);
    const a = g.clone(), m = a.move(san);
    if (!m) return '';
    const st = a.status(), said = [], p = pc(m.piece);
    if (st.won) return t('xCross');
    if (st.mate) return t('xMate');
    if (m.castle) return t('xCastle');
    if (m.promotion) said.push(t('xPromo', { p: pc(m.promotion) }));
    const now = m.promotion || m.piece;
    const risk = exchange(a, sq(m.to), sideOf(foe));
    if (m.captured) {
      const c = pc(m.captured), net = WORTH[m.captured] - risk;
      if (!risk) said.push(t('xFree', { p: c }));
      else if (net > 0) said.push(t('xUp', { p: c }));
      else if (net === 0) said.push(t('xEven', { p: c }));
    }
    if (risk <= 0) {
      const hit = attacks(a, m.to).filter(h => h.type === 'k' || WORTH[h.type] > WORTH[now] || (exchange(a, sq(h.at), sideOf(me)) > 0 && h.type !== 'p'));
      if (hit.length > 1) said.push(t('xFork', { list: tList(hit.slice(0, 3).map(h => t('one', { p: pc(h.type) }))) }));
      else if (st.check) said.push(t('xCheck'));
      else if (hit.length === 1) said.push(t('xHit', { p: pc(hit[0].type), sq: hit[0].at }));
    } else if (st.check) said.push(t('xCheck'));
    const was = before.find(h => h.at === m.from);
    if (was && !hanging(a, me).some(h => h.at === m.to) && !m.captured) said.push(t('xSafe', { p }));
    else if (before.length && !m.captured) {
      const left = hanging(a, me).map(h => h.at), saved = before.find(h => h.at !== m.from && !left.includes(h.at));
      if (saved) said.push(t('xGuard', { p: pc(saved.type), sq: saved.at }));
    }
    if (g.race && said.length < 2) {
      const threat = runners(g, foe)[0];
      if (m.piece === 'p' && runners(a, me).some(r => r.at === m.to)) said.push(t(runners(g, me).some(r => r.at === m.from) ? 'xRun' : 'xPassed'));
      else if (m.piece === 'k' && threat && far(m.to, threat.at) < far(m.from, threat.at)) said.push(t('xChase', { sq: threat.at }));
    }
    if (said.length) return said.slice(0, 2).join(t('gap'));
    if (g.race && pawnsOnly(g)) {
      const middle = n => Math.min(...['d4', 'e4', 'd5', 'e5'].map(c => far(n, c)));
      if (m.piece === 'p') return hanging(a, me).length ? '' : t('xPawn');
      return g.checked() ? t('xSafe', { p }) : t(middle(m.to) < middle(m.from) ? 'xKingUp' : 'xKing');
    }
    const home = me === 'w' ? '1' : '8';
    if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === home) return t('xDevelop', { p });
    if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to)) return t('xCentre');
    if (m.piece === 'p' && g.full < 9 && 'de'.includes(m.to[0]) && a.pieces()[(m.to[0] === 'e' ? 'f' : 'c') + home] === me + 'b') return t('xSupport');
    if (m.piece === 'r') return t('xRook');
    if (m.piece === 'k') return t('xKing');
    if (m.piece === 'p') return t('xPawn');
    return t('xBetter', { p });
  }

  // Opening checklist for the first moves of a full game.
  function goals(g, color) {
    const p = g.pieces(), h = color === 'w' ? '1' : '8', mine = t => color + t;
    const centre = ['d4', 'e4', 'd5', 'e5'].some(s => p[s] === mine('p')) || g.log.some(m => m.color === color && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to));
    const knights = p['b' + h] !== mine('n') && p['g' + h] !== mine('n');
    const bishops = p['c' + h] !== mine('b') || p['f' + h] !== mine('b');
    const castled = g.log.some(m => m.color === color && m.castle);
    return [
      { id: 'centre', text: t('gCentre'), ok: centre },
      { id: 'knights', text: t('gKnights'), ok: knights },
      { id: 'bishops', text: t('gBishop'), ok: bishops },
      { id: 'castle', text: t('gCastle'), ok: castled }
    ];
  }

  // What to look at before moving.
  function notice(g, color) {
    if (g.checked()) return { kind: 'warn', text: t('nCheck') };
    if (g.race) {
      if (g.moves().some(m => m.promotion)) return { kind: 'good', text: t('nCross') };
      const c = g.clone();
      c.pass();
      const near = c.moves().find(m => m.promotion);
      if (near) return { kind: 'warn', squares: [near.from], text: t('nClose', { sq: near.from }) };
    }
    const mine = hanging(g, color)[0], theirs = hanging(g, other(color))[0];
    // With only pawns around, taking first is better than protecting.
    if (mine && (!theirs || (g.race && pawnsOnly(g) ? mine.loss > theirs.loss : mine.loss >= theirs.loss))) {
      const by = g.get(mine.by[0]);
      return {
        kind: 'warn', squares: [mine.at],
        text: t('nDanger', { p: pc(mine.type), sq: mine.at, by: pc(by.type), from: mine.by[0] }) + t('gap') + t(mine.guarded ? 'nGuarded' : 'nLoose')
      };
    }
    if (theirs) return { kind: 'good', text: t(g.race && theirs.type === 'p' ? 'nWinPawn' : 'nWin', { foe: other(color) }) };
    if (g.race) {
      const [us] = runners(g, color), [foe] = runners(g, other(color)), more = pawnsOnly(g) ? '' : 'Any';
      if (foe && (!us || foe.left < us.left)) return { kind: 'warn', squares: [foe.at], text: t('nRunner' + more, { sq: foe.at }) };
      if (us) return { kind: 'good', text: t('nFree' + more, { sq: us.at }) };
    }
    return null;
  }

  return { WORTH, exchange, hanging, explain, goals, notice, pawnsOnly };
}
if (typeof module !== 'undefined') module.exports = ChessCoach;
