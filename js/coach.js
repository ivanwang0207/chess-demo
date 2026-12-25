// Turns positions into plain-English advice: what is in danger, what a move does, how the opening is going.
function ChessCoach(rules) {
  const { sq, name } = rules;
  const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  const V = [0, 1, 3, 3, 5, 9, 100];
  const sideOf = c => (c === 'w' ? 1 : -1);
  const other = c => (c === 'w' ? 'b' : 'w');
  const word = c => (c === 'w' ? 'White' : 'Black');
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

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

  // Why a move is good, in one or two sentences. `g` is the position before the move.
  function explain(g, san) {
    const me = g.side(), foe = other(me), before = hanging(g, me);
    const a = g.clone(), m = a.move(san);
    if (!m) return '';
    const st = a.status(), said = [], p = NAMES[m.piece];
    if (st.mate) return 'It is checkmate.';
    if (m.castle) return 'Castling tucks the king into safety and brings a rook toward the centre.';
    if (m.promotion) said.push(`The pawn becomes a ${NAMES[m.promotion]}.`);
    const now = m.promotion || m.piece;
    const risk = exchange(a, sq(m.to), sideOf(foe));
    if (m.captured) {
      const c = NAMES[m.captured], net = WORTH[m.captured] - risk;
      if (!risk) said.push(`It wins a ${c} for free.`);
      else if (net > 0) said.push(`It takes a ${c}, which is worth more than what you give back.`);
      else if (net === 0) said.push(`It is an even trade for the ${c}.`);
    }
    if (risk <= 0) {
      const hit = attacks(a, m.to).filter(t => t.type === 'k' || WORTH[t.type] > WORTH[now] || (exchange(a, sq(t.at), sideOf(me)) > 0 && t.type !== 'p'));
      if (hit.length > 1) said.push(`It attacks the ${list(hit.slice(0, 3).map(t => NAMES[t.type]))} at the same time. That is a fork.`);
      else if (st.check) said.push('It gives check, so your opponent must respond.');
      else if (hit.length === 1) said.push(`It attacks the ${NAMES[hit[0].type]} on ${hit[0].at}.`);
    } else if (st.check) said.push('It gives check, so your opponent must respond.');
    const was = before.find(h => h.at === m.from);
    if (was && !hanging(a, me).some(h => h.at === m.to) && !m.captured) said.push(`It gets your ${p} out of danger.`);
    else if (before.length && !m.captured) {
      const left = hanging(a, me).map(h => h.at), saved = before.find(h => h.at !== m.from && !left.includes(h.at));
      if (saved) said.push(`It protects your ${NAMES[saved.type]} on ${saved.at}.`);
    }
    if (said.length) return said.slice(0, 2).join(' ');
    const home = me === 'w' ? '1' : '8';
    if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === home) return `It brings a new ${p} into the game.`;
    if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to)) return 'It claims space in the centre.';
    if (m.piece === 'p' && g.log.length < 16 && 'de'.includes(m.to[0])) return 'It supports the centre and opens a path for a bishop.';
    if (m.piece === 'r') return 'It puts the rook where it has more room to work.';
    if (m.piece === 'k') return 'It improves the position of your king.';
    if (m.piece === 'p') return 'A useful pawn move that keeps everything protected.';
    return `It gives your ${p} a better square.`;
  }

  // Opening checklist for the first moves of a full game.
  function goals(g, color) {
    const p = g.pieces(), h = color === 'w' ? '1' : '8', mine = t => color + t;
    const centre = ['d4', 'e4', 'd5', 'e5'].some(s => p[s] === mine('p')) || g.log.some(m => m.color === color && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to));
    const knights = p['b' + h] !== mine('n') && p['g' + h] !== mine('n');
    const bishops = p['c' + h] !== mine('b') || p['f' + h] !== mine('b');
    const castled = g.log.some(m => m.color === color && m.castle);
    return [
      { id: 'centre', text: 'Put a pawn in the centre', ok: centre },
      { id: 'knights', text: 'Bring out both knights', ok: knights },
      { id: 'bishops', text: 'Bring out a bishop', ok: bishops },
      { id: 'castle', text: 'Castle your king to safety', ok: castled }
    ];
  }

  // What to look at before moving.
  function notice(g, color) {
    if (g.checked()) return { kind: 'warn', text: 'You are in check. Move the king, block the line, or capture the attacker.' };
    const mine = hanging(g, color)[0], theirs = hanging(g, other(color))[0];
    if (mine && (!theirs || mine.loss >= theirs.loss)) {
      const by = g.get(mine.by[0]);
      return {
        kind: 'warn', squares: [mine.at],
        text: `Your ${NAMES[mine.type]} on ${mine.at} is in danger from the ${NAMES[by.type]} on ${mine.by[0]}. ${mine.guarded ? 'It is protected, but the trade would favour your opponent.' : 'Nothing protects it.'}`
      };
    }
    if (theirs) return { kind: 'good', text: `Look closely: one of ${word(other(color))}'s pieces can be won right now.` };
    return null;
  }

  return { NAMES, WORTH, exchange, hanging, explain, goals, notice, word, other, list };
}
if (typeof module !== 'undefined') module.exports = ChessCoach;
