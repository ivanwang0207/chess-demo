// Step-by-step lessons and the opening trainer.
const strip = s => s.replace(/[+#]/g, '');
const wait = ms => new Promise(r => setTimeout(r, ms));
const other = c => (c === 'w' ? 'b' : 'w');

// Teal table with the board on one side, words on the other.
function desk(host, hooks, above = '', below = '') {
  host.innerHTML = `<div class="desk"><section class="table" aria-label="${t('boardLabel')}">${above}<div class="slot"></div>${below}</section><section class="side"></section></div>`;
  return { board: new Board(host.querySelector('.slot'), hooks), side: host.querySelector('.side') };
}
const stepBars = (n, i) => `<div class="steps" role="img" aria-label="${t('step', { i: Math.min(i + 1, n), n })}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'ok' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;

// Ask for a promotion piece when needed, then return the wanted move (or null when it is not legal).
async function wanted(board, g, from, to) {
  const p = g.get(from);
  const last = p.type === 'p' && (to[1] === '8' || to[1] === '1');
  if (last && !g.find({ from, to })) return null;
  return { from, to, promotion: !last ? '' : g.race ? 'q' : await board.promote(p.color) };
}

// What goes wrong after a move, told through the opponent's best answer.
function refute(g, san, mine) {
  const a = g.clone();
  a.move(san);
  const st = a.status(), foe = a.side();
  if (st.draw === 'stalemate') return { text: t('rStale', { foe }) };
  const reply = mine.line[1] && a.find(mine.line[1]) && a.clone().move(mine.line[1]);
  if (!reply) return { text: t('rStronger'), vague: true };
  const race = g.race && mine.score < -ENGINE.MATE + 100 && !mine.line[mine.line.length - 1].endsWith('#');
  const arrow = [reply.from, reply.to, 'bad'], v = { foe, san: reply.san, p: pc(reply.captured) };
  if (race) return { text: t(reply.promotion ? 'rCross' : 'rRace', v), arrow };
  if (reply.san.endsWith('#')) return { text: t('rMate', v), arrow };
  if (mine.score < -ENGINE.MATE + 100) return { text: t('rForce', v), arrow };
  if (reply.captured) return { text: t('rTake', v), arrow };
  return { text: t('rWorse', v), arrow, vague: true };
}

class LessonView {
  constructor(host, lesson, { onEnd, back = '#home', backText = t('path') } = {}) {
    this.L = lesson; this.onEnd = onEnd; this.back = back; this.backText = backText;
    const at = APP.store.at[lesson.id] || 0;
    const { board, side } = desk(host, {
      canMove: n => this.canMove(n), dests: n => this.g.dests(n), onMove: (a, b) => this.play(a, b),
      onMiss: () => this.miss(), onTap: n => this.tap(n)
    });
    this.board = board; this.side = side; this.alive = true;
    side.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this.act(b.dataset.do, b); });
    this.show(at < lesson.steps.length ? at : 0);
  }
  destroy() { this.alive = false; }

  show(i) {
    const s = this.s = this.L.steps[this.i = i];
    scrollTo(0, 0);
    this.ended = false;
    this.run = (this.run || 0) + 1;
    this.g = new Chess(s.fen || START_FEN);
    let last = s.last;
    for (const m of (s.after || '').split(' ').filter(Boolean)) { const r = this.g.move(m); last = [r.from, r.to]; }
    this.me = this.g.side();
    this.solved = s.t === 'info'; this.busy = false; this.tries = 0; this.helped = 0; this.count = 0; this.k = 0;
    this.left = s.t === 'stars' ? s.stars ? [...s.stars] : Object.entries(this.g.pieces()).filter(([, p]) => p[0] === 'b').map(([n]) => n) : [];
    if (this.L.id !== 'retry') { APP.store.at[this.L.id] = i; APP.save(); }
    this.board.flip(s.side === 'b' || (s.t === 'move' && this.me === 'b'));
    this.board.set(this.g.pieces(), {
      last, glow: s.glow, warn: s.warn, arrows: s.arrows, stars: s.stars ? this.left : [],
      check: this.g.checked() ? this.g.kingSquare(this.me) : null
    });
    this.draw();
  }

  draw() {
    const { L, s, i } = this, n = L.steps.length;
    const ask = s.t === 'tap' ? `<p class="ask" id="ask">${this.tapName()}</p>` : '';
    const opts = s.t === 'quiz' ? `<div class="opts">${s.opts.map((o, k) => `<button type="button" class="btn" data-do="opt" data-k="${k}">${o[0]}</button>`).join('')}</div>` : '';
    this.side.innerHTML = `<div class="crumb"><a href="${this.back}">${this.backText}</a><span>${t('step', { i: i + 1, n })}</span></div>
      ${stepBars(n, i)}<h2>${L.title}</h2><p class="say">${s.say}</p>${ask}${opts}
      <p class="note" id="note" aria-live="polite"></p><div class="row" id="acts"></div>`;
    this.note = this.side.querySelector('#note');
    this.acts();
  }
  acts(focus) {
    const { s } = this, last = this.i === this.L.steps.length - 1, row = this.side.querySelector('#acts');
    const b = (act, label, main) => `<button type="button" class="btn ${main ? 'main' : ''}" data-do="${act}">${label}</button>`;
    let h = '';
    if (this.solved) h += b('next', t(last ? 'finishLesson' : 'next'), true);
    else if (s.t === 'move') h += b('hint', t(this.helped || !s.hint ? 'showMe' : 'hint'));
    else if (s.t === 'tap') h += b('hint', t('showMe'));
    if (s.t === 'stars' && this.count) h += b('again', t('startOver'));
    if (this.i) h += b('prev', t('back'));
    if (!this.solved) h += `<button type="button" class="link" data-do="next">${t('skip')}</button>`;
    row.innerHTML = h;
    if (focus) row.querySelector('.main').focus({ preventScroll: true });
  }
  tell(text, kind = '') { this.note.className = 'note ' + kind; this.note.textContent = text; }
  win(text) { this.solved = true; this.tell(text, 'good'); APP.sound('good'); this.acts(true); }

  act(what, el) {
    if (what === 'next') {
      if (this.i < this.L.steps.length - 1) return this.show(this.i + 1);
      return this.finish();
    }
    if (what === 'prev') return this.show(this.i - 1);
    if (what === 'again') return this.show(this.i);
    if (what === 'restart') { APP.store.at[this.L.id] = 0; return this.show(0); }
    if (what === 'hint') return this.hint();
    if (what === 'opt') return this.answer(+el.dataset.k);
  }

  answer(k) {
    if (this.solved) return;
    const o = this.s.opts[k], btn = this.side.querySelectorAll('.opts .btn')[k];
    btn.classList.add(o[1] ? 'right' : 'wrong');
    btn.disabled = true;
    if (!o[1]) { APP.sound('bad'); return this.tell(o[2], 'bad'); }
    this.side.querySelectorAll('.opts .btn').forEach(b => { b.disabled = true; });
    this.win(o[2]);
  }

  tapName() { const { s, k } = this; return s.names ? s.names[k] : s.taps[k]; }
  tap(n) {
    const { s } = this;
    if (s.t !== 'tap' || this.solved) return false;
    const want = s.taps[this.k], p = this.g.get(n), w = this.g.get(want);
    // Any identical piece counts, so either rook is fine.
    if (n === want || (s.names && p && w && p.type === w.type && p.color === w.color)) {
      this.board.mark({ glow: [n], warn: [] });
      if (++this.k === s.taps.length) { this.win(t('tapAll', { x: s.names ? s.names[this.k - 1] : n })); return true; }
      APP.sound('move');
      this.tell(t('tapYes', { x: s.names ? s.names[this.k - 1] : n }), 'good');
      this.side.querySelector('#ask').textContent = this.tapName();
    } else {
      APP.sound('bad');
      this.board.mark({ warn: [n], glow: [] });
      this.tell(!s.names ? t('tapSquare', { x: n }) : p ? t('tapOther', { x: wordOf(pc(p.type), p.color) }) : t('tapEmpty'), 'bad');
    }
    return true;
  }

  canMove(n) {
    const { s } = this;
    if (this.solved || this.busy || (s.t !== 'move' && s.t !== 'stars')) return false;
    const p = this.g.get(n);
    return !!p && p.color === this.me && (!s.piece || s.piece === p.type);
  }
  miss() {
    if (this.solved || this.busy) return;
    this.tell(this.s.miss || (t(this.g.checked() ? 'mustStop' : 'cantGo')), 'bad');
  }
  marks(m, extra = {}) { return { last: [m.from, m.to], check: this.g.checked() ? this.g.kingSquare(this.g.side()) : null, ...extra }; }

  async play(from, to) {
    const { s, g } = this, run = this.run;
    this.busy = true;
    const want = await wanted(this.board, g, from, to);
    if (!want || run !== this.run) { this.busy = false; return; }

    if (s.t === 'stars') {
      const m = g.move(want);
      g.pass();
      this.count++;
      this.left = this.left.filter(n => n !== to);
      this.busy = false;
      APP.sound(m.captured ? 'take' : 'move');
      this.board.set(g.pieces(), { last: [from, to], stars: s.stars ? this.left : [] });
      if (this.left.length) { this.tell(t('starsGo', { n: this.count, k: this.left.length })); return this.acts(); }
      return this.win(t(this.count <= s.par ? 'starsBest' : 'starsMore', { n: this.count, par: s.par }));
    }

    const before = g.clone(), m = g.move(want), st = g.status(), san = strip(m.san);
    APP.sound(m.captured ? 'take' : 'move');
    this.board.set(g.pieces(), this.marks(m));
    let good, verdict = null;
    if (s.judge) { verdict = await ENGINE.ask({ cmd: 'judge', start: before.fen(), want: m.san }); if (run !== this.run) return; good = verdict.loss < 60; }
    else if (s.ok) good = s.ok.includes(san);
    else if (s.line) good = san === strip(s.line[this.k]) || (s.line[this.k].endsWith('#') && st.mate);
    else good = s.goal === 'mate' ? st.mate : s.goal === 'check' ? st.check : s.goal === 'safe' ? !COACH.hanging(g, this.me).length : true;

    if (good) {
      if (s.line && this.k + 1 < s.line.length) {
        this.tell(t('seeReply'), 'good');
        await wait(750);
        if (run !== this.run || !this.alive) return;
        const r = g.move(s.line[this.k + 1]);
        this.k += 2; this.helped = 0;
        APP.sound(r.captured ? 'take' : 'move');
        this.board.set(g.pieces(), this.marks(r));
        this.busy = false;
        this.tell(t('finishIdea'));
        return this.acts();
      }
      return this.win(s.judge && san !== s.best ? t('alsoWorks', { san: m.san, best: s.best }) : s.done);
    }

    // Wrong: explain, then put the piece back.
    this.tries++;
    let text = s.wrong && s.wrong[san], arrow = null;
    if (!text && s.goal === 'mate') text = t(st.check ? 'checkNotMate' : 'notCheck');
    if (!text && s.goal === 'check') text = t('noAttack');
    if (!text && s.bad) text = s.bad;
    if (!text && (s.judge || this.L.stage === 'tactics')) {
      if (!verdict) { verdict = await ENGINE.ask({ cmd: 'judge', start: before.fen(), want: m.san }); if (run !== this.run) return; }
      if (verdict.loss < 60) text = t('goodToo');
      else if (verdict.mine.score > 80) text = t('stillBetter');
      else { const r = refute(before, m.san, verdict.mine); text = r.text; arrow = r.arrow; }
    }
    if (!text) text = t('legalNotIt');
    if (arrow) this.board.mark({ arrows: [arrow] });
    APP.sound('bad');
    this.tell(text, 'bad');
    await wait(arrow ? 1700 : 1000);
    if (run !== this.run || !this.alive) return;
    g.undo();
    this.busy = false;
    this.board.set(g.pieces(), { warn: s.warn, arrows: s.arrows, check: g.checked() ? g.kingSquare(this.me) : null });
    this.acts();
  }

  hint() {
    const { s, g } = this;
    if (s.t === 'tap') { this.board.mark({ glow: [s.taps[this.k]] }); return this.tell(t('tapMarked')); }
    if (this.busy) return;
    if (!this.helped++ && s.hint && !this.k) { this.tell(s.hint); return this.acts(); }
    let san = s.line ? s.line[this.k] : s.ok ? s.ok[0] : s.best;
    if (!san) {
      const hit = g.moves().find(m => {
        const c = g.clone(); c.move(m); const st = c.status();
        return s.goal === 'mate' ? st.mate : s.goal === 'check' ? st.check : s.goal === 'safe' ? !COACH.hanging(c, this.me).length : true;
      });
      san = hit.san;
    }
    const m = g.clone().move(san);
    this.board.mark({ arrows: [[m.from, m.to]] });
    this.tell(t('playIt', { san: m.san, p: pc(m.piece), from: m.from, to: m.to }));
  }

  finish(quiet) {
    this.ended = true;
    if (!quiet) APP.sound('good');
    if (this.L.id !== 'retry') { delete APP.store.at[this.L.id]; APP.done(this.L.id); }
    if (this.onEnd) return this.onEnd();
    const next = APP.after(this.L.id);
    this.side.innerHTML = `<div class="crumb"><a href="${this.back}">${this.backText}</a><span>${t('lessonDone')}</span></div>
      ${stepBars(this.L.steps.length, this.L.steps.length)}<h2>${this.L.title}</h2>
      <p class="say">${t('remember')}</p><p class="keep">${this.L.keep}</p>
      <div class="row">${next ? `<a class="btn main" href="${next.hash}">${t('nextUp', { title: next.title })}</a>` : ''}<button type="button" class="btn" data-do="restart">${t('repeat')}</button></div>`;
    const a = this.side.querySelector('.main');
    if (a) a.focus({ preventScroll: true });
  }
}

class OpeningView {
  constructor(host, opening) {
    this.O = opening; this.alive = true; this.run = 0;
    const { board, side } = desk(host, {
      canMove: n => { const p = this.g.get(n); return !this.busy && this.phase !== 'end' && !!p && p.color === this.O.side; },
      dests: n => this.g.dests(n), onMove: (a, b) => this.play(a, b)
    });
    this.board = board; this.side = side;
    side.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this.act(b.dataset.do); });
    this.board.flip(opening.side === 'b');
    this.begin('learn');
  }
  destroy() { this.alive = false; }

  begin(phase) {
    this.phase = phase; this.k = 0; this.slips = 0; this.run++;
    scrollTo(0, 0);
    this.g = new Chess(); this.busy = true;
    this.board.set(this.g.pieces(), {}, true);
    this.next(phase === 'learn' ? 500 : 300);
  }
  async next(delay) {
    const run = this.run, s = this.O.steps[this.k];
    this.busy = true; this.tries = 0;
    if (!s) return this.end();
    this.draw('');
    let last = this.g.log.length ? [this.g.log[this.g.log.length - 1].from, this.g.log[this.g.log.length - 1].to] : [];
    if (s.opp) {
      await wait(delay);
      if (run !== this.run || !this.alive) return;
      const m = this.g.move(s.opp);
      last = [m.from, m.to];
      APP.sound(m.captured ? 'take' : 'move');
    }
    const aim = this.g.clone().move(s.you);
    this.board.set(this.g.pieces(), { last, arrows: this.phase === 'learn' ? [[aim.from, aim.to]] : [] });
    this.busy = false;
    this.draw('');
  }
  line() {
    return this.g.log.map((m, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + m.san).join(' ');
  }
  draw(note, kind = '') {
    const { O, k, phase } = this, s = O.steps[k], foe = other(O.side), shown = !s.opp || !this.busy;
    const lead = !k && phase === 'learn' ? `<p>${O.intro}</p>` : '';
    const opp = s.opp && shown ? `<p><strong>${t('foePlayed', { foe, san: s.opp })}</strong> ${phase === 'learn' ? s.note : ''}</p>` : '';
    const you = !shown ? `<p>${t('foeSoon', { foe })}</p>` : phase === 'learn' ? `<p class="ask">${t('playSan', { san: s.you })}</p><p class="say">${s.why}</p>` : `<p class="ask">${t('yourMove')}</p><p class="say">${s.cue}</p>`;
    this.side.innerHTML = `<div class="crumb"><a href="#home">${t('path')}</a><span>${t(phase === 'learn' ? 'follow' : 'memory')}</span></div>
      ${stepBars(O.steps.length, k)}<h2>${O.title}</h2>${lead}${opp}${you}
      <p class="note ${kind}" aria-live="polite">${note}</p>
      <div class="row">${phase === 'test' && shown ? `<button type="button" class="btn" data-do="show">${t('showMe')}</button>` : ''}<button type="button" class="link" data-do="${phase}">${t('startOver')}</button></div>
      <p class="end" style="color:var(--mute)">${this.line()}</p>`;
  }
  async play(from, to) {
    const s = this.O.steps[this.k], g = this.g, run = this.run;
    const m = g.move({ from, to });
    if (!m) return;
    this.busy = true;
    APP.sound(m.captured ? 'take' : 'move');
    this.board.set(g.pieces(), { last: [from, to] });
    if (strip(m.san) === s.you) { this.k++; return this.next(650); }
    this.tries++; this.slips++;
    APP.sound('bad');
    this.draw(this.phase === 'learn' ? t('openFollow', { san: m.san, you: s.you }) : this.tries > 1 ? t('openTold', { you: s.you, why: s.why }) : t('openRetry', { san: m.san }), 'bad');
    await wait(900);
    if (run !== this.run || !this.alive) return;
    g.undo();
    this.busy = false;
    const aim = g.clone().move(s.you), l = g.log[g.log.length - 1];
    this.board.set(g.pieces(), { last: l ? [l.from, l.to] : [], arrows: this.phase === 'learn' || this.tries > 1 ? [[aim.from, aim.to]] : [] });
  }
  act(what) {
    if (what === 'learn' || what === 'test') return this.begin(what);
    if (what === 'show') { const s = this.O.steps[this.k], aim = this.g.clone().move(s.you); this.slips++; this.board.mark({ arrows: [[aim.from, aim.to]] }); return; }
    if (what === 'game') {
      APP.store.game = { start: START_FEN, moves: this.g.log.map(m => m.san), base: this.g.log.length, side: this.O.side, level: APP.store.level, coach: true, slips: [] };
      APP.save();
      location.hash = '#play';
    }
  }
  end(again) {
    const was = this.was = again || this.phase, id = 'opening-' + this.O.id, next = APP.after(id), G = APP.store.game;
    this.phase = 'end';
    const l = this.g.log[this.g.log.length - 1];
    this.board.set(this.g.pieces(), { last: [l.from, l.to] });
    APP.done(id);
    if (!again) APP.sound('good');
    const head = t(was === 'learn' ? 'openLearned' : this.slips ? 'openSlips' : 'openPerfect', { n: this.slips });
    const b = (act, label, main) => `<button type="button" class="btn ${main ? 'main' : ''}" data-do="${act}">${label}</button>`;
    const test = was === 'learn' || this.slips;
    this.side.innerHTML = `<div class="crumb"><a href="#home">${t('path')}</a><span>${t('openDone')}</span></div>${stepBars(this.O.steps.length, this.O.steps.length)}
      <h2>${this.O.title}</h2><p class="say">${head}</p><p class="keep">${this.O.plan}</p>
      <div class="row">${b('test', t('practise'), test)}${b('game', t('playOn'), !test)}${next ? `<a class="btn" href="${next.hash}">${t('nextUp', { title: next.title })}</a>` : ''}</div>
      ${G && !G.over && G.moves.length > (G.base || 0) ? `<p style="color:var(--mute)">${t('replaces')}</p>` : ''}
      <p class="end" style="color:var(--mute)">${this.line()}</p>`;
  }
}
