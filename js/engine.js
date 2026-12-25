// Chess rules: move generation, check, castling, en passant, promotion, draws, FEN and SAN.
// Wrapped in a factory so the same source can also run inside a Web Worker (see js/ai.js).
function ChessRules() {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const CH = ' pnbrqk';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const KN = [31, 33, 14, 18, -31, -33, -14, -18];
  const DIAG = [15, 17, -15, -17];
  const LINE = [1, -1, 16, -16];
  const ALL = [...DIAG, ...LINE];
  // Castling right lost when a move starts from or lands on these squares.
  const RIGHTS = { 0: 2, 7: 1, 4: 3, 112: 8, 119: 4, 116: 12 };
  const F_DOUBLE = 1, F_EP = 2, F_OO = 3, F_OOO = 4;

  const sq = n => n.charCodeAt(0) - 97 + (n.charCodeAt(1) - 49) * 16;
  const name = s => String.fromCharCode(97 + (s & 7)) + ((s >> 4) + 1);

  class Chess {
    constructor(fen = START) { this.load(fen); }

    // A seventh field "race" switches on the pawn battle rule: the first pawn to reach the last row wins.
    load(fen) {
      const [rows, turn, castle, ep, half, full, rule] = fen.trim().split(/\s+/);
      this.race = rule === 'race';
      this.won = 0;
      this.b = new Int8Array(128);
      this.kw = -1; this.kb = -1;
      rows.split('/').forEach((row, i) => {
        let f = 0;
        for (const c of row) {
          if (c >= '1' && c <= '8') { f += +c; continue; }
          const t = CH.indexOf(c.toLowerCase()), s = (7 - i) * 16 + f++;
          this.b[s] = c === c.toLowerCase() ? -t : t;
          if (c === 'K') this.kw = s;
          if (c === 'k') this.kb = s;
        }
      });
      this.turn = turn === 'b' ? -1 : 1;
      this.castle = 0;
      for (const c of castle || '-') this.castle |= { K: 1, Q: 2, k: 4, q: 8 }[c] || 0;
      this.ep = ep && ep !== '-' ? sq(ep) : -1;
      this.half = +half || 0;
      this.full = +full || 1;
      this.stack = [];
      this.log = [];
      this.keys = [this.key()];
    }

    rowsFen() {
      let out = '';
      for (let r = 7; r >= 0; r--) {
        let gap = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.b[r * 16 + f];
          if (!p) { gap++; continue; }
          if (gap) { out += gap; gap = 0; }
          out += p > 0 ? CH[p].toUpperCase() : CH[-p];
        }
        if (gap) out += gap;
        if (r) out += '/';
      }
      return out;
    }
    key() {
      const c = (this.castle & 1 ? 'K' : '') + (this.castle & 2 ? 'Q' : '') + (this.castle & 4 ? 'k' : '') + (this.castle & 8 ? 'q' : '');
      return `${this.rowsFen()} ${this.turn > 0 ? 'w' : 'b'} ${c || '-'} ${this.ep >= 0 ? name(this.ep) : '-'}`;
    }
    fen() { return `${this.key()} ${this.half} ${this.full}${this.race ? ' race' : ''}`; }

    attacked(s, by) {
      const b = this.b;
      for (const d of [15, 17]) {
        const o = s - d * by;
        if (!(o & 0x88) && b[o] === by * P) return true;
      }
      for (const d of KN) { const o = s + d; if (!(o & 0x88) && b[o] === by * N) return true; }
      for (const d of ALL) { const o = s + d; if (!(o & 0x88) && b[o] === by * K) return true; }
      for (const d of DIAG) {
        let o = s + d;
        while (!(o & 0x88) && !b[o]) o += d;
        if (!(o & 0x88) && (b[o] === by * B || b[o] === by * Q)) return true;
      }
      for (const d of LINE) {
        let o = s + d;
        while (!(o & 0x88) && !b[o]) o += d;
        if (!(o & 0x88) && (b[o] === by * R || b[o] === by * Q)) return true;
      }
      return false;
    }

    // Squares holding a piece of colour `by` that attacks square s.
    attackers(s, by) {
      const b = this.b, out = [];
      for (const d of [15, 17]) { const o = s - d * by; if (!(o & 0x88) && b[o] === by * P) out.push(o); }
      for (const d of KN) { const o = s + d; if (!(o & 0x88) && b[o] === by * N) out.push(o); }
      for (const d of ALL) {
        let o = s + d, n = 1;
        while (!(o & 0x88) && !b[o]) { o += d; n++; }
        if (o & 0x88) continue;
        const p = b[o] * by, diag = DIAG.includes(d);
        if (p === Q || (p === K && n === 1) || (diag ? p === B : p === R)) out.push(o);
      }
      return out;
    }

    checked(side = this.turn) {
      const k = side > 0 ? this.kw : this.kb;
      return k >= 0 && this.attacked(k, -side);
    }

    pseudo(capsOnly) {
      const b = this.b, us = this.turn, out = [];
      const add = (from, to, flag = 0, promo = 0) =>
        out.push({ from, to, piece: Math.abs(b[from]), cap: flag === F_EP ? P : Math.abs(b[to]), flag, promo });
      const pawn = (from, to, flag) => {
        const r = to >> 4;
        if (r === 7 || r === 0) for (const p of this.race ? [Q] : [Q, N, R, B]) add(from, to, 0, p);
        else add(from, to, flag);
      };
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = b[s] * us;
        if (p <= 0) continue;
        if (p === P) {
          const one = s + 16 * us;
          if (!(one & 0x88) && !b[one]) {
            const last = (one >> 4) === 7 || (one >> 4) === 0;
            if (!capsOnly || last) pawn(s, one, 0);
            const two = one + 16 * us;
            if (!capsOnly && (s >> 4) === (us > 0 ? 1 : 6) && !b[two]) add(s, two, F_DOUBLE);
          }
          for (const d of [15, 17]) {
            const t = s + d * us;
            if (t & 0x88) continue;
            if (b[t] * us < 0) pawn(s, t, 0);
            else if (t === this.ep && !b[t]) add(s, t, F_EP);
          }
        } else if (p === N || p === K) {
          for (const d of p === N ? KN : ALL) {
            const t = s + d;
            if (t & 0x88 || b[t] * us > 0) continue;
            if (b[t] || !capsOnly) add(s, t);
          }
          if (p === K && !capsOnly) this.castling(s, add);
        } else {
          for (const d of p === B ? DIAG : p === R ? LINE : ALL) {
            for (let t = s + d; !(t & 0x88); t += d) {
              if (b[t] * us > 0) break;
              if (b[t]) { add(s, t); break; }
              if (!capsOnly) add(s, t);
            }
          }
        }
      }
      return out;
    }

    castling(k, add) {
      const b = this.b, us = this.turn, home = us > 0 ? 4 : 116;
      const rights = us > 0 ? this.castle : this.castle >> 2;
      if (k !== home || !(rights & 3) || this.attacked(k, -us)) return;
      if (rights & 1 && b[k + 3] === us * R && !b[k + 1] && !b[k + 2] &&
        !this.attacked(k + 1, -us) && !this.attacked(k + 2, -us)) add(k, k + 2, F_OO);
      if (rights & 2 && b[k - 4] === us * R && !b[k - 1] && !b[k - 2] && !b[k - 3] &&
        !this.attacked(k - 1, -us) && !this.attacked(k - 2, -us)) add(k, k - 2, F_OOO);
    }

    make(m) {
      const b = this.b, us = this.turn;
      this.stack.push([m, b[m.to], this.castle, this.ep, this.half]);
      b[m.to] = m.promo ? us * m.promo : b[m.from];
      b[m.from] = 0;
      if (m.piece === K) { if (us > 0) this.kw = m.to; else this.kb = m.to; }
      if (m.flag === F_EP) b[m.to - 16 * us] = 0;
      if (m.flag === F_OO) { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = 0; }
      if (m.flag === F_OOO) { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = 0; }
      this.castle &= ~((RIGHTS[m.from] || 0) | (RIGHTS[m.to] || 0));
      this.ep = -1;
      if (m.flag === F_DOUBLE) {
        const foe = -us * P, l = m.to - 1, r = m.to + 1;
        if ((!(l & 0x88) && b[l] === foe) || (!(r & 0x88) && b[r] === foe)) this.ep = m.to - 16 * us;
      }
      this.half = m.piece === P || m.cap ? 0 : this.half + 1;
      if (us < 0) this.full++;
      if (this.race && m.promo) this.won = us;
      this.turn = -us;
    }

    unmake() {
      const [m, taken, castle, ep, half] = this.stack.pop();
      const b = this.b, us = -this.turn;
      this.turn = us;
      this.won = 0;
      b[m.from] = us * m.piece;
      b[m.to] = taken;
      if (m.piece === K) { if (us > 0) this.kw = m.from; else this.kb = m.from; }
      if (m.flag === F_EP) b[m.to - 16 * us] = -us * P;
      if (m.flag === F_OO) { b[m.to + 1] = b[m.to - 1]; b[m.to - 1] = 0; }
      if (m.flag === F_OOO) { b[m.to - 2] = b[m.to + 1]; b[m.to + 1] = 0; }
      this.castle = castle; this.ep = ep; this.half = half;
      if (us < 0) this.full--;
    }

    legal() {
      const us = this.turn;
      return this.pseudo().filter(m => {
        this.make(m);
        const ok = !this.checked(us);
        this.unmake();
        return ok;
      });
    }

    san(m, list = this.legal()) {
      let s;
      if (m.flag === F_OO) s = 'O-O';
      else if (m.flag === F_OOO) s = 'O-O-O';
      else if (m.piece === P) {
        s = (m.cap ? name(m.from)[0] + 'x' : '') + name(m.to) + (m.promo ? '=' + CH[m.promo].toUpperCase() : '');
      } else {
        const twins = list.filter(o => o.piece === m.piece && o.to === m.to && o.from !== m.from);
        let d = '';
        if (twins.length) {
          const f = twins.some(o => (o.from & 7) === (m.from & 7)), r = twins.some(o => (o.from >> 4) === (m.from >> 4));
          d = !f ? name(m.from)[0] : !r ? name(m.from)[1] : name(m.from);
        }
        s = CH[m.piece].toUpperCase() + d + (m.cap ? 'x' : '') + name(m.to);
      }
      this.make(m);
      if (!this.won && this.checked()) s += this.legal().length ? '+' : '#';
      this.unmake();
      return s;
    }

    pub(m, list) {
      return {
        from: name(m.from), to: name(m.to), piece: CH[m.piece], captured: m.cap ? CH[m.cap] : '',
        promotion: m.promo ? CH[m.promo] : '', castle: m.flag === F_OO ? 'k' : m.flag === F_OOO ? 'q' : '',
        ep: m.flag === F_EP, color: this.turn > 0 ? 'w' : 'b', san: this.san(m, list)
      };
    }

    /* ---- Public, square-name based API ---- */

    get(n) {
      const p = this.b[sq(n)];
      return p ? { type: CH[Math.abs(p)], color: p > 0 ? 'w' : 'b' } : null;
    }
    side() { return this.turn > 0 ? 'w' : 'b'; }
    pieces() {
      const out = {};
      for (let s = 0; s < 120; s++) if (!(s & 0x88) && this.b[s]) out[name(s)] = (this.b[s] > 0 ? 'w' : 'b') + CH[Math.abs(this.b[s])];
      return out;
    }
    moves(from) {
      const list = this.legal();
      return list.filter(m => !from || m.from === sq(from)).map(m => this.pub(m, list));
    }
    dests(from) { const f = sq(from); return [...new Set(this.legal().filter(m => m.from === f).map(m => name(m.to)))]; }

    // Accepts SAN text or {from, to, promotion}. Returns the move played, or null when illegal.
    find(want) {
      const list = this.legal();
      if (typeof want === 'string') {
        const clean = want.replace(/[+#!?]/g, '');
        return list.find(m => this.san(m, list).replace(/[+#]/g, '') === clean) || null;
      }
      const f = sq(want.from), t = sq(want.to), p = want.promotion ? CH.indexOf(want.promotion) : 0;
      return list.find(m => m.from === f && m.to === t && (!m.promo || m.promo === (p || Q))) || null;
    }
    move(want) {
      const m = this.find(want);
      if (!m) return null;
      const out = this.pub(m);
      this.make(m);
      this.log.push(out);
      this.keys.push(this.key());
      return out;
    }
    undo() {
      if (!this.log.length) return null;
      this.unmake();
      this.keys.pop();
      return this.log.pop();
    }
    // Rule lessons let one side move again and again.
    pass() { this.turn = -this.turn; this.ep = -1; }
    clone() { return new Chess(this.fen()); }

    status() {
      if (this.won) return { won: this.won > 0 ? 'w' : 'b', check: false, mate: false, draw: '', over: true };
      const none = !this.legal().length, check = this.checked();
      let draw = '';
      if (none && !check) draw = 'stalemate';
      else if (!none && this.bare()) draw = 'insufficient material';
      else if (!none && this.keys.filter(k => k === this.keys[this.keys.length - 1]).length >= 3) draw = 'threefold repetition';
      else if (!none && this.half >= 100) draw = 'the fifty-move rule';
      return { check, mate: none && check, draw, over: none || !!draw };
    }
    bare() {
      let minor = 0;
      for (const p of Object.values(this.pieces())) {
        if (p[1] === 'k') continue;
        if (p[1] === 'n' || p[1] === 'b') minor++;
        else return false;
      }
      return minor <= 1;
    }
    kingSquare(color) { const k = color === 'w' ? this.kw : this.kb; return k >= 0 ? name(k) : null; }
  }

  return { Chess, START, sq, name, CH };
}

if (typeof module !== 'undefined') module.exports = ChessRules;
