// Real games against the computer, with a coach that warns, explains and reviews.
class PlayView {
  constructor(host, { level, drill, mini } = {}) {
    this.host = host; this.tok = 0;
    this.onKey = e => this.key(e);
    addEventListener('keydown', this.onKey);
    const G = APP.store.game;
    if (drill) this.open({ start: drill.fen, moves: [], side: 'w', level: 4, coach: true, slips: [], drill });
    else if (mini) {
      const { game, beat } = this.slot(mini);
      if (game && !game.over) this.open(game); else this.fresh(mini, Math.min(beat + 1, 4));
    }
    else if (!level && G && !G.over) this.open(G);
    else this.setup(level);
  }
  destroy() { this.tok++; removeEventListener('keydown', this.onKey); }
  save() {
    if (this.G.drill) return;
    if (this.G.mini) this.slot(this.G.mini).game = this.G; else APP.store.game = this.G;
    APP.save();
  }
  // Mini-games keep their own unfinished game and the strongest opponent beaten so far.
  slot(id) { return APP.store.mini[id] = APP.store.mini[id] || { beat: 0, game: null }; }
  fresh(id, level) { this.open({ start: COURSE.games.find(m => m.id === id).fen, moves: [], side: 'w', level, coach: true, slips: [], mini: id }); }

  /* ---- New game screen ---- */
  setup(level) {
    this.tok++; this.G = null;
    scrollTo(0, 0);
    const st = APP.store, G = st.game, open = G && !G.over && G.moves.length;
    const mini = COURSE.games.find(m => !st.done[m.id]) || COURSE.games[COURSE.games.length - 1];
    level = level || st.level;
    const { board, side } = desk(this.host, {});
    board.set(new Chess().pieces(), {}, true);
    const seg = (name, list, on) => list.map(([v, l]) => `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" ${v === on ? 'checked' : ''}>${l}</label>`).join('');
    side.innerHTML = `<h2>${t('newGame')}</h2>
      ${open ? `<div class="note">${t('unfinished', { name: COURSE.rivals[G.level - 1].name })} <button type="button" class="link" data-do="resume">${t('continueIt')}</button></div>` : ''}
      <form class="side" style="padding:0">
      <fieldset class="rivals"><legend>${t('opponent')}</legend>${COURSE.rivals.map(r => `<label><input type="radio" name="level" id="level-${r.level}" value="${r.level}" ${r.level === level ? 'checked' : ''}>
        <span class="tile">${pieceSvg(r.icon)}</span><span><strong>${r.name}</strong><small>${r.text}</small></span><span class="tag ${st.wins[r.level] ? 'done' : ''}">${st.wins[r.level] ? t('beaten') : t('level', { n: r.level })}</span></label>`).join('')}</fieldset>
      <fieldset class="pick"><legend>${t('yourSide')}</legend><div class="seg">${seg('side', [['w', t('white')], ['b', t('black')], ['r', t('random')]], st.side)}</div></fieldset>
      <fieldset class="pick"><legend>${t('coachSet')}</legend><div class="seg">${seg('coach', [['on', t('on')], ['off', t('off')]], st.coach)}</div></fieldset>
      <div class="row"><button class="btn main" id="start">${t('start')}</button></div></form>
      <p class="note">${t('tryMini')} <a href="#${mini.id}"><strong>${mini.title}</strong></a></p>`;
    side.querySelectorAll('[name=side]').forEach(i => i.addEventListener('change', () => { board.flip(i.value === 'b'); }));
    board.flip(st.side === 'b');
    const again = side.querySelector('[data-do=resume]');
    if (again) again.onclick = () => this.open(G);
    side.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target), pick = f.get('side');
      st.level = +f.get('level'); st.side = pick; st.coach = f.get('coach');
      this.open({ start: START_FEN, moves: [], base: 0, side: pick === 'r' ? (Math.random() < .5 ? 'w' : 'b') : pick, level: st.level, coach: st.coach === 'on', slips: [] });
    });
  }

  /* ---- Game screen ---- */
  open(G) {
    this.G = G; this.tok++;
    scrollTo(0, 0);
    this.g = new Chess(G.start);
    for (const m of G.moves) this.g.move(m);
    this.view = null; this.pend = null; this.busy = false; this.said = ''; this.mood = ''; this.quit = false; this.hinted = 0;
    const { board, side } = desk(this.host, {
      canMove: n => { const p = this.g.get(n); return this.view === null && !this.busy && !this.pend && !G.over && this.g.side() === G.side && !!p && p.color === G.side; },
      dests: n => this.g.dests(n), onMove: (a, b) => this.play(a, b),
      onMiss: () => { if (this.g.checked()) this.speak(this.said, t('mustStop'), 'warn'); }
    }, '<div class="who" id="foe"></div>', '<div class="who" id="you"></div>');
    this.board = board; this.side = side;
    side.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this.act(b.dataset.do, b); });
    const r = COURSE.rivals[G.level - 1], task = G.drill || (G.mini && COURSE.games.find(m => m.id === G.mini)), beat = G.mini ? this.slot(G.mini).beat : 0;
    side.innerHTML = `<div class="crumb">${task ? `<a href="#home">${t('path')}</a><span>${t(G.mini ? 'miniGame' : 'drill')}</span>` : `<span>${r.vs}</span><span id="name"></span>`}</div>
      ${task ? `<h2>${task.title}</h2>` : ''}
      <div class="coach" id="coach"><span class="tile">${pieceSvg('wn')}</span><div aria-live="polite" id="words"></div></div>
      ${G.mini ? `<fieldset class="pick" id="foes"><legend>${t('opponent')}</legend><div class="seg">${COURSE.rivals.map(x => `<label><input type="radio" name="foe" id="foe-${x.level}" value="${x.level}" ${x.level === G.level ? 'checked' : ''}>${x.name}${x.level <= beat ? ` <span class="tag done" role="img" aria-label="${t('beaten')}">✓</span>` : ''}</label>`).join('')}</div></fieldset>` : ''}
      ${task ? `<${G.mini ? 'ul' : 'ol'} class="tips">${task.tips.map(x => `<li>${x}</li>`).join('')}</${G.mini ? 'ul' : 'ol'}>` : '<ul class="goals" id="goals"></ul>'}
      <div class="row" id="acts"></div><div class="moves" id="moves" aria-label="${t('moves')}"></div>`;
    side.querySelectorAll('[name=foe]').forEach(i => i.addEventListener('change', () => { this.fresh(G.mini, +i.value); this.side.querySelector('[name=foe]:checked').focus(); }));
    this.board.flip(G.side === 'b');
    this.save();
    this.paint(true);
    if (!G.moves.length) this.said = t(G.drill ? 'drillStart' : G.mini ? 'pawnStart' : G.side === 'w' ? 'youWhite' : 'youBlack', r);
    if (G.over) this.review(); else this.turn();
  }

  paint(still, extra = {}) {
    const { g, G } = this;
    const shown = this.view === null ? g : this.back(this.view), l = shown.log[shown.log.length - 1];
    this.board.set(shown.pieces(), { last: l ? [l.from, l.to] : [], check: shown.checked() ? shown.kingSquare(shown.side()) : null, ...extra }, still);
    this.strips(shown);
    const list = this.side.querySelector('#moves'), cur = this.view === null ? G.moves.length : this.view;
    const slip = new Set(G.slips.map(s => s.ply)), lead = new Chess(G.start).side() === 'b' ? 1 : 0;
    let h = '';
    for (let i = 0; i < G.moves.length; i++) {
      if (!((i + lead) % 2) || !i) h += `<span>${(i + lead >> 1) + 1}.</span>${lead && !i ? '<span></span>' : ''}`;
      h += `<button type="button" data-do="view" data-k="${i + 1}" class="${cur === i + 1 ? 'on' : ''} ${slip.has(i) ? 'slip' : ''}">${G.moves[i]}</button>`;
    }
    list.innerHTML = h || `<span style="grid-column:1/-1">${t('noMoves')}</span>`;
    const on = list.querySelector('.on');
    if (on) list.scrollTop = on.offsetTop - list.offsetTop - 80;
    const goals = this.side.querySelector('#goals'), foes = this.side.querySelector('#foes');
    if (foes) foes.style.display = g.log.length || G.over ? 'none' : '';
    if (goals) {
      const items = COACH.goals(g, G.side), hide = G.over || g.log.length > 30 || items.every(x => x.ok);
      goals.hidden = hide;
      goals.style.display = hide ? 'none' : '';
      goals.innerHTML = items.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.text}</li>`).join('');
      this.side.querySelector('#name').textContent = COURSE.opening(this.opening());
    }
    this.buttons();
  }
  back(ply) { const c = new Chess(this.G.start); for (const m of this.G.moves.slice(0, ply)) c.move(m); return c; }
  // Follow the game move by move and keep the last name that every matching book line agrees on.
  opening() {
    let name = '', lines = this.G.start === START_FEN ? BOOK : [];
    for (let k = 0; k < this.G.moves.length; k++) {
      lines = lines.filter(b => b.moves[k] === strip(this.G.moves[k]));
      const exact = lines.find(b => b.moves.length === k + 1);
      if (lines.length && lines.every(b => b.name === lines[0].name)) name = lines[0].name;
      else if (exact) name = exact.name;
    }
    return name;
  }

  strips(g) {
    const count = p => { const c = {}; for (const x of Object.values(p)) c[x] = (c[x] || 0) + 1; return c; };
    const a = count(new Chess(this.G.start).pieces()), b = count(g.pieces()), G = this.G;
    const lost = c => ['q', 'r', 'b', 'n', 'p'].flatMap(t => Array(Math.max(0, (a[c + t] || 0) - (b[c + t] || 0))).fill(c + t));
    const sum = c => ['q', 'r', 'b', 'n', 'p'].reduce((s, t) => s + (b[c + t] || 0) * COACH.WORTH[t], 0);
    const strip = (id, name, icon, c) => {
      const up = sum(c) - sum(other(c));
      this.host.querySelector(id).innerHTML = `<span class="tile">${pieceSvg(icon)}</span>${name}<span class="lost">${lost(other(c)).map(p => pieceSvg(p)).join('')}${up > 0 ? `<b>+${up}</b>` : ''}</span>`;
    };
    strip('#foe', G.drill ? t('computer') : COURSE.rivals[G.level - 1].name, other(G.side) + (G.drill ? 'k' : COURSE.rivals[G.level - 1].icon[1]), other(G.side));
    strip('#you', t('you'), G.side + 'k', G.side);
  }

  speak(first, second = '', mood = '', html = '') {
    this.side.querySelector('#coach').className = 'coach ' + mood;
    const w = this.side.querySelector('#words');
    w.innerHTML = '';
    for (const t of [first, second]) if (t) { const p = document.createElement('p'); p.textContent = t; w.append(p); }
    if (html) w.insertAdjacentHTML('beforeend', html);
  }
  buttons() {
    const { G } = this, b = (act, label, main, off) => `<button type="button" class="btn ${main ? 'main' : ''}" data-do="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
    const row = this.side.querySelector('#acts'), mine = this.g.side() === G.side && !this.busy && !this.pend;
    if (this.view !== null) row.innerHTML = b('live', t(G.over ? 'toEnd' : 'toGame'), true);
    else if (G.over) row.innerHTML = '';
    else row.innerHTML = b('hint', t(this.hinted ? 'showMove' : 'hint'), false, !mine) + b('undo', t('takeBack'), false, !!this.pend || G.moves.length <= (G.base || 0) + (G.side === 'b' && !G.base ? 1 : 0)) + b('flip', t('flip')) +
      (G.drill || G.mini ? b('new', t('restart')) : b('quit', t(this.quit ? 'resignSure' : 'resign')));
  }

  act(what, el) {
    const { G } = this;
    if (what === 'view') { const k = +el.dataset.k; this.view = k === G.moves.length && !this.pend ? null : k; return this.paint(); }
    if (what === 'live') { this.view = null; return this.paint(); }
    if (what === 'flip') return this.board.flip(!this.board.flipped);
    if (what === 'hint') return this.hint();
    if (what === 'undo') return this.undo();
    if (what === 'keep') { const p = this.pend; this.pend = null; return this.commit(p.before, p.m, p.j, true); }
    if (what === 'retake') { this.g.undo(); this.pend = null; this.said = t('retaken'); this.paint(); return this.turn(); }
    if (what === 'quit') {
      if (!this.quit) { this.quit = true; this.buttons(); setTimeout(() => { if (this.quit && this.side.isConnected && !G.over) { this.quit = false; this.buttons(); } }, 4000); return; }
      this.tok++; this.pend = null;
      return this.finish({ res: 'loss', key: 'overResign' });
    }
    if (what === 'new' && G.mini) return this.fresh(G.mini, G.level);
    if (what === 'harder') return this.fresh(G.mini, G.level + 1);
    if (what === 'new') return G.drill ? this.open({ ...G, moves: [], slips: [], over: null }) : this.setup();
    if (what === 'retry') return this.retry();
  }
  key(e) {
    if (!this.G || !this.G.moves.length || e.target.closest('.sqs, input') || !['ArrowLeft', 'ArrowRight'].includes(e.key) || this.pend) return;
    const n = this.G.moves.length, v = Math.max(0, Math.min(n, (this.view === null ? n : this.view) + (e.key === 'ArrowLeft' ? -1 : 1)));
    e.preventDefault();
    this.view = v === n ? null : v;
    this.paint();
  }

  /* ---- Turns ---- */
  async turn() {
    const { g, G } = this, tok = ++this.tok, st = g.status();
    this.hinted = 0;
    if (st.won) return this.finish(st.won === G.side ? { res: 'win', key: 'overCross' } : { res: 'loss', key: 'overCrossed' });
    if (st.over) return this.finish(st.mate ? { res: g.side() === G.side ? 'loss' : 'win', key: g.side() === G.side ? 'overLoss' : 'overWin' } : { res: 'draw', key: { stalemate: 'drawStale', 'insufficient material': 'drawFew', 'threefold repetition': 'drawRep' }[st.draw] || 'draw50' });
    if (g.side() !== G.side) {
      this.busy = true;
      this.speak(this.said, t('thinking', { name: G.drill ? t('computer') : COURSE.rivals[G.level - 1].name }));
      this.buttons();
      const [mv] = await Promise.all([this.reply(), wait(650)]);
      if (tok !== this.tok) return;
      this.busy = false;
      const m = g.move(mv);
      G.moves.push(m.san);
      this.save();
      APP.sound(m.captured ? 'take' : 'move');
      this.paint();
      return this.turn();
    }
    this.busy = false;
    this.best = ENGINE.ask({ start: G.start, moves: [...G.moves], depth: 6, ms: 450 });
    const n = COACH.notice(g, G.side);
    this.speak(this.said, this.advice(n), n && n.kind === 'warn' ? 'warn' : '');
    if (n && n.squares && G.coach) this.board.mark({ warn: n.squares });
    this.buttons();
  }
  advice(n) {
    const { g, G } = this;
    if (g.checked() || (n && G.coach)) return n.text;
    if (G.drill) return '';
    if (G.mini && COACH.pawnsOnly(g)) return t('advPawn');
    if (!G.coach) return t('advMove');
    if (g.log.length < 24) {
      const rights = g.castle & (G.side === 'w' ? 3 : 12), todo = COACH.goals(g, G.side).find(x => !x.ok && (x.id !== 'castle' || rights)), can = g.moves().some(m => m.castle);
      if (can) return t('advCastle');
      if (todo && todo.id === 'centre') return t('advCentre');
      if (todo && todo.id === 'knights') {
        const home = G.side === 'w' ? '1' : '8', left = ['b', 'g'].filter(f => { const p = g.get(f + home); return p && p.type === 'n' && p.color === G.side; });
        return left.length > 1 ? t('advKnights') : t('advKnight', { sq: left[0] + home });
      }
      if (todo && todo.id === 'bishops') return t('advBishop');
      if (todo) return t('advClear');
    }
    return t('advThink');
  }
  async reply() {
    const { G } = this;
    if (G.start === START_FEN && G.moves.length < 16 && (G.level > 1 || Math.random() < .5)) {
      const next = BOOK.filter(b => b.moves.length > G.moves.length && G.moves.every((m, i) => strip(m) === b.moves[i])).map(b => b.moves[G.moves.length]);
      if (next.length) return next[Math.floor(Math.random() * next.length)];
    }
    return ENGINE.ask({ cmd: 'choose', start: G.start, moves: [...G.moves], level: G.level });
  }

  async play(from, to) {
    const { g, G } = this, tok = ++this.tok;
    this.busy = true;
    const want = await wanted(this.board, g, from, to);
    if (tok !== this.tok) return;
    if (!want) { this.busy = false; return; }
    const before = g.clone(), m = g.move(want);
    APP.sound(m.captured ? 'take' : 'move');
    this.paint();
    if (g.status().mate || g.won) return this.commit(before, m, null);
    const j = await ENGINE.ask({ cmd: 'judge', start: G.start, moves: [...G.moves], want: m.san });
    if (tok !== this.tok) return;
    // Every pawn counts in the pawn battle, so warn earlier there when there is a clear reason to give.
    const r = refute(before, m.san, j.mine), slip = (j.loss >= 150 || (G.mini && j.loss >= 90 && !r.vague)) && !(j.mine.score >= 600 && j.loss < 600);
    if (slip && G.coach) {
      this.pend = { before, m, j };
      this.busy = false;
      if (r.arrow) this.board.mark({ arrows: [r.arrow] });
      APP.sound('bad');
      this.speak(t('careful', { san: m.san }), r.text, 'warn', `<div class="row"><button type="button" class="btn main" data-do="retake">${t('retake')}</button><button type="button" class="btn" data-do="keep">${t('keepIt')}</button></div>`);
      return this.buttons();
    }
    this.commit(before, m, j, slip);
  }
  commit(before, m, j, slip) {
    const { G } = this;
    if (slip) G.slips.push({ ply: G.moves.length, fen: before.fen(), san: m.san, best: j.best.san, loss: j.loss });
    G.moves.push(m.san);
    this.save();
    const missed = j && j.best.score > ENGINE.MATE - 6 && j.mine.score < ENGINE.MATE - 100;
    if (!j || !G.coach) this.said = '';
    else if (missed) this.said = t(G.mini && !j.best.line[j.best.line.length - 1].endsWith('#') ? 'raceMissed' : 'moveMissed', { san: m.san, best: j.best.san });
    else if (slip) this.said = t('moveSlip', { san: m.san, best: j.best.san });
    else if (j.loss < 35) this.said = t('moveGood', { san: m.san, why: COACH.explain(before, m.san) });
    else this.said = t('moveOk', { san: m.san, best: j.best.san, why: COACH.explain(before, j.best.san) });
    this.paint();
    this.turn();
  }

  async hint() {
    const { g, G } = this, tok = this.tok;
    const b = await this.best;
    if (tok !== this.tok || !b) return;
    const m = g.clone().move(b.san);
    if (!this.hinted++) {
      this.board.mark({ glow: [m.from], arrows: [] });
      this.speak('', t('hintLook', { p: pc(m.piece), from: m.from }));
    } else {
      this.board.mark({ glow: [], arrows: [[m.from, m.to]] });
      this.speak('', t('hintPlay', { san: m.san, why: COACH.explain(g, m.san) }));
    }
    this.buttons();
  }
  undo() {
    const { g, G } = this, floor = G.base || 0;
    this.tok++;
    if (this.busy && g.log.length > G.moves.length) g.undo();       // move still being judged
    else do { g.undo(); G.moves.pop(); } while (G.moves.length > floor && g.side() !== G.side);
    G.slips = G.slips.filter(s => s.ply < G.moves.length);
    this.busy = false; this.view = null; this.said = t('undone');
    this.save();
    this.paint();
    this.turn();
  }

  /* ---- Game over ---- */
  finish(over) {
    const { G } = this;
    G.over = over; this.busy = false;
    if (over.res === 'win') {
      if (G.drill) APP.done(G.drill.id);
      else if (G.mini) { const s = this.slot(G.mini); s.beat = Math.max(s.beat, G.level); APP.done(G.mini); }
      else { APP.store.wins[G.level] = (APP.store.wins[G.level] || 0) + 1; APP.done('rival-' + G.level); }
      APP.sound('good');
    }
    this.save();
    this.paint();
    this.review();
  }
  top() { return [...this.G.slips].sort((a, b) => b.loss - a.loss).slice(0, 3).sort((a, b) => a.ply - b.ply); }
  why(s) { return COACH.explain(new Chess(s.fen), s.best); }
  review() {
    const { G } = this, slips = this.top(), next = G.over.res === 'win' && APP.after(G.drill ? G.drill.id : G.mini || 'rival-' + G.level), harder = G.mini && G.over.res === 'win' && COURSE.rivals[G.level];
    const second = G.drill ? (G.over.res === 'win' ? t('took', { n: Math.ceil(G.moves.length / 2) }) : t('drillAgain'))
      : slips.length ? t('moments')
        : G.slips.length || !G.moves.length ? '' : G.mini && G.over.res !== 'win' ? t('raceAgain') : t('noSlips');
    // Games saved before translations existed carry finished English text instead of a key.
    this.speak(G.over.key ? t(G.over.key) : G.over.text, second, '', `
      ${!G.drill && slips.length ? `<ul class="slips" style="margin-top:12px">${slips.map(s => `<li><span>${t('slip', { n: (s.ply >> 1) + 1, san: s.san, best: s.best, why: this.why(s) })}</span></li>`).join('')}</ul>` : ''}
      <div class="row">${!G.drill && slips.length ? `<button type="button" class="btn main" data-do="retry">${t('practiseThese')}</button>` : ''}
      ${harder ? `<button type="button" class="btn" data-do="harder">${t('playNext', harder)}</button>` : `<button type="button" class="btn ${slips.length || next ? '' : 'main'}" data-do="new">${t(G.drill ? 'again' : 'newGame')}</button>`}
      ${next ? `<a class="btn ${slips.length && !G.drill ? '' : 'main'}" href="${next.hash}">${t('nextUp', { title: next.title })}</a>` : ''}</div>`);
  }
  // Turn the biggest mistakes of this game into a small lesson.
  retry() {
    const G = this.G, steps = this.top().map(s => ({
      t: 'move', judge: true, fen: s.fen, best: strip(s.best), say: t('retrySay', { n: (s.ply >> 1) + 1, san: s.san }),
      hint: t('retryHint', { p: pc(new Chess(s.fen).move(s.best).piece) }), done: this.why(s) || t('exactly')
    }));
    this.destroy();
    APP.view = new LessonView(this.host, { id: 'retry', stage: 'tactics', title: t('retryTitle'), steps }, {
      back: G.mini ? '#' + G.mini : '#play', backText: t('newGame'), onEnd: () => { APP.view = new PlayView(this.host, {}); APP.view.open(G); }
    });
  }
}
