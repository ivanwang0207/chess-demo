// Interactive board: drag or tap to move, keyboard support, animation, highlights and arrows.
class Board {
  // hooks: canMove(sq), dests(sq), onMove(from, to), onTap(sq) -> true when handled, onMiss(from, to)
  constructor(host, hooks = {}) {
    this.hooks = hooks;
    this.flipped = false;
    this.sel = null;
    this.live = {};
    host.innerHTML = `<div class="board" role="group" aria-label="Chess board"><div class="sqs"></div><div class="pcs"></div>
      <svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg></div>`;
    this.el = host.firstElementChild;
    this.sqs = this.el.querySelector('.sqs');
    this.pcs = this.el.querySelector('.pcs');
    this.svg = this.el.querySelector('.arrows');
    this.marks = {};
    this.buildSquares();
    this.el.addEventListener('pointerdown', e => this.down(e));
    this.el.addEventListener('pointermove', e => this.drag(e));
    this.el.addEventListener('pointerup', e => this.up(e));
    this.el.addEventListener('pointercancel', () => this.cancel());
    this.sqs.addEventListener('click', e => { if (!e.detail && e.target.dataset.s) this.tap(e.target.dataset.s); });
    this.sqs.addEventListener('keydown', e => this.keys(e));
  }

  buildSquares() {
    const names = [];
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) names.push(this.flipped ? 'hgfedcba'[f] + (r + 1) : 'abcdefgh'[f] + (8 - r));
    this.sqs.innerHTML = names.map((n, i) => {
      const dark = (n.charCodeAt(0) + +n[1]) % 2 === 0;
      return `<button type="button" tabindex="${i ? -1 : 0}" data-s="${n}" class="${dark ? 'dk' : 'lt'}">${i % 8 === 0 ? `<i class="rk">${n[1]}</i>` : ''}${i > 55 ? `<i class="fl">${n[0]}</i>` : ''}</button>`;
    }).join('');
    this.cell = Object.fromEntries([...this.sqs.children].map(b => [b.dataset.s, b]));
  }

  xy(n) {
    const f = n.charCodeAt(0) - 97, r = +n[1] - 1;
    return this.flipped ? [7 - f, r] : [f, 7 - r];
  }
  at(e) {
    const b = this.el.getBoundingClientRect();
    const x = Math.floor((e.clientX - b.left) / b.width * 8), y = Math.floor((e.clientY - b.top) / b.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return this.flipped ? 'hgfedcba'[x] + (y + 1) : 'abcdefgh'[x] + (8 - y);
  }
  place(el, n) { const [x, y] = this.xy(n); el.style.transform = `translate(${x * 100}%,${y * 100}%)`; }

  flip(on) {
    if (this.flipped === on) return;
    this.flipped = on;
    this.buildSquares();
    for (const [n, p] of Object.entries(this.live)) this.place(p.el, n);
    this.paint();
  }

  // Show a position. Pieces that moved slide to their new square.
  set(pieces, marks = {}, still = false) {
    this.el.classList.toggle('still', still || !!this.noSlide);
    this.noSlide = false;
    const gone = [], next = {};
    for (const [n, p] of Object.entries(this.live)) {
      if (pieces[n] === p.code) next[n] = p; else gone.push([n, p]);
    }
    for (const [n, code] of Object.entries(pieces)) {
      if (next[n]) continue;
      const i = gone.findIndex(([, p]) => p.code === code);
      let p;
      if (i >= 0) { p = gone[i][1]; gone.splice(i, 1); }
      else {
        const el = document.createElement('div');
        el.className = 'pc';
        el.innerHTML = pieceSvg(code);
        this.pcs.append(el);
        p = { code, el };
      }
      this.place(p.el, n);
      next[n] = p;
    }
    for (const [, p] of gone) p.el.remove();
    this.live = next;
    this.sel = null;
    this.marks = marks;
    this.paint();
  }
  mark(m) { Object.assign(this.marks, m); this.paint(); }

  // marks: last[], warn[], glow[], stars[], check, arrows[[from, to, kind]]
  paint() {
    const m = this.marks, dests = this.sel ? this.hooks.dests(this.sel) : [];
    for (const [n, b] of Object.entries(this.cell)) {
      const p = this.live[n], dark = b.classList.contains('dk');
      const has = k => (m[k] || []).includes(n);
      b.className = [dark ? 'dk' : 'lt', has('last') && 'last', has('warn') && 'warn', has('glow') && 'glow', has('stars') && 'star',
        m.check === n && 'chk', this.sel === n && 'sel', dests.includes(n) && (p ? 'take' : 'go'),
        p && this.hooks.canMove && this.hooks.canMove(n) && 'mine'].filter(Boolean).join(' ');
      const kind = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
      b.setAttribute('aria-label', n + (p ? `, ${p.code[0] === 'w' ? 'white' : 'black'} ${kind[p.code[1]]}` : has('stars') ? ', star' : '') + (dests.includes(n) ? ', can move here' : ''));
      b.setAttribute('aria-pressed', this.sel === n);
    }
    this.svg.innerHTML = (m.arrows || []).map(([a, z, kind = 'tip']) => {
      const [x1, y1] = this.xy(a), [x2, y2] = this.xy(z), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L, sx = x1 + .5 + ux * .32, sy = y1 + .5 + uy * .32, ex = x2 + .5 - ux * .1, ey = y2 + .5 - uy * .1;
      const bx = ex - ux * .36, by = ey - uy * .36, w = .085, h = .24;
      const pt = (x, y, k) => `${(x - uy * k).toFixed(3)},${(y + ux * k).toFixed(3)}`;
      return `<polygon class="${kind}" points="${pt(sx, sy, w)} ${pt(bx, by, w)} ${pt(bx, by, h)} ${ex.toFixed(3)},${ey.toFixed(3)} ${pt(bx, by, -h)} ${pt(bx, by, -w)} ${pt(sx, sy, -w)}"/>`;
    }).join('');
  }

  down(e) {
    if (e.button || e.target.closest('.promo')) return;
    const n = this.at(e);
    if (!n) return;
    if (this.sel && this.sel !== n && this.hooks.dests(this.sel).includes(n)) return this.go(this.sel, n);
    if (this.hooks.canMove && this.hooks.canMove(n)) {
      this.press = { n, was: this.sel === n, x: e.clientX, y: e.clientY };
      this.sel = n;
      this.paint();
      try { this.el.setPointerCapture(e.pointerId); } catch (x) { /* synthetic events */ }
      return;
    }
    this.tap(n);
  }
  drag(e) {
    const d = this.press;
    if (!d) return;
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    const p = this.live[d.n];
    if (!p) return;
    d.on = true;
    const b = this.el.getBoundingClientRect(), s = b.width / 8;
    p.el.classList.add('held');
    p.el.style.transform = `translate(${e.clientX - b.left - s / 2}px,${e.clientY - b.top - s / 2}px) scale(1.12)`;
    const over = this.at(e);
    if (over !== d.over) { if (d.over) this.cell[d.over].classList.remove('over'); if (over) this.cell[over].classList.add('over'); d.over = over; }
  }
  up(e) {
    const d = this.press;
    this.press = null;
    if (!d) return;
    if (d.over) this.cell[d.over].classList.remove('over');
    if (!d.on) { if (d.was) { this.sel = null; this.paint(); } else if (this.hooks.onTap) this.hooks.onTap(d.n); return; }
    const p = this.live[d.n], n = this.at(e);
    p.el.classList.remove('held');
    if (n && n !== d.n && this.hooks.dests(d.n).includes(n)) { this.noSlide = true; return this.go(d.n, n); }
    this.place(p.el, d.n);
    if (n && n !== d.n) { this.sel = null; this.paint(); if (this.hooks.onMiss) this.hooks.onMiss(d.n, n); }
  }
  cancel() {
    const d = this.press;
    this.press = null;
    if (d && this.live[d.n]) { this.live[d.n].el.classList.remove('held'); this.place(this.live[d.n].el, d.n); }
  }
  tap(n) {
    if (this.hooks.onTap && this.hooks.onTap(n)) return;
    const had = this.sel;
    if (had && had !== n && this.hooks.dests(had).includes(n)) return this.go(had, n);
    this.sel = had !== n && this.hooks.canMove && this.hooks.canMove(n) ? n : null;
    this.paint();
    if (had && had !== n && !this.sel && this.hooks.onMiss) this.hooks.onMiss(had, n);
  }
  go(from, to) { this.sel = null; this.hooks.onMove(from, to); }

  keys(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!step) return;
    e.preventDefault(); e.stopPropagation();
    const all = [...this.sqs.children], i = all.indexOf(document.activeElement), j = i + step;
    if (i < 0 || j < 0 || j > 63 || (Math.abs(step) === 1 && (i >> 3) !== (j >> 3))) return;
    all[i].tabIndex = -1; all[j].tabIndex = 0; all[j].focus();
  }

  // Ask which piece a pawn should become.
  promote(color) {
    return new Promise(done => {
      const box = document.createElement('div');
      box.className = 'promo';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'Choose a piece for your pawn');
      box.innerHTML = `<p>Your pawn made it across. Turn it into:</p><div>${[['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']]
        .map(([t, l]) => `<button type="button" data-t="${t}">${pieceSvg(color + t)}${l}</button>`).join('')}</div>`;
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { box.remove(); done(b.dataset.t); } });
      this.el.append(box);
      box.querySelector('button').focus();
    });
  }
}
