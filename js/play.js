// Real games against the computer, with a coach that warns, explains and reviews.
class PlayView {
  constructor(host, { level, drill } = {}) {
    this.host = host; this.tok = 0;
    this.onKey = e => this.key(e);
    addEventListener('keydown', this.onKey);
    const G = APP.store.game;
    if (drill) this.open({ start: drill.fen, moves: [], side: 'w', level: 4, coach: true, slips: [], drill });
    else if (!level && G && !G.over) this.open(G);
    else this.setup(level);
  }
  destroy() { this.tok++; removeEventListener('keydown', this.onKey); }
  save() { if (!this.G.drill) { APP.store.game = this.G; APP.save(); } }

  /* ---- New game screen ---- */
  setup(level) {
    this.tok++; this.G = null;
    scrollTo(0, 0);
    const st = APP.store, G = st.game, open = G && !G.over && G.moves.length;
    level = level || st.level;
    const { board, side } = desk(this.host, {});
    board.set(new Chess().pieces(), {}, true);
    const seg = (name, list, on) => list.map(([v, l]) => `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" ${v === on ? 'checked' : ''}>${l}</label>`).join('');
    side.innerHTML = `<h2>New game</h2>
      ${open ? `<div class="note">You have an unfinished game against ${RIVALS[G.level - 1].name}. <button type="button" class="link" data-do="resume">Continue it</button></div>` : ''}
      <form class="side" style="padding:0">
      <fieldset class="rivals"><legend>Opponent</legend>${RIVALS.map(r => `<label><input type="radio" name="level" id="level-${r.level}" value="${r.level}" ${r.level === level ? 'checked' : ''}>
        <span class="tile">${pieceSvg(r.icon)}</span><span><strong>${r.name}</strong><small>${r.text}</small></span><span class="tag ${st.wins[r.level] ? 'done' : ''}">${st.wins[r.level] ? 'Beaten' : 'Level ' + r.level}</span></label>`).join('')}</fieldset>
      <fieldset class="pick"><legend>Your side</legend><div class="seg">${seg('side', [['w', 'White'], ['b', 'Black'], ['r', 'Random']], st.side)}</div></fieldset>
      <fieldset class="pick"><legend>Coach warns before mistakes</legend><div class="seg">${seg('coach', [['on', 'On'], ['off', 'Off']], st.coach)}</div></fieldset>
      <div class="row"><button class="btn main" id="start">Start game</button></div></form>`;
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
      onMiss: () => { if (this.g.checked()) this.speak(this.said, 'You are in check, so your move has to stop it.', 'warn'); }
    }, '<div class="who" id="foe"></div>', '<div class="who" id="you"></div>');
    this.board = board; this.side = side;
    side.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this.act(b.dataset.do, b); });
    const r = RIVALS[G.level - 1];
    side.innerHTML = `<div class="crumb">${G.drill ? '<a href="#home">Path</a><span>Checkmate drill</span>' : `<span>You against ${r.name}</span><span id="name"></span>`}</div>
      ${G.drill ? `<h2>${G.drill.title}</h2>` : ''}
      <div class="coach" id="coach"><span class="tile">${pieceSvg('wn')}</span><div aria-live="polite" id="words"></div></div>
      ${G.drill ? `<ol class="tips">${G.drill.tips.map(t => `<li>${t}</li>`).join('')}</ol>` : '<ul class="goals" id="goals"></ul>'}
      <div class="row" id="acts"></div><div class="moves" id="moves" aria-label="Moves"></div>`;
    this.board.flip(G.side === 'b');
    this.save();
    this.paint(true);
    if (!G.moves.length) this.said = G.drill ? 'Your job: checkmate the lone king. Follow the steps below, and use a hint when you are stuck.' : G.side === 'w' ? 'You are White, so you move first.' : 'You are Black, so White moves first.';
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
    list.innerHTML = h || '<span style="grid-column:1/-1">Your moves will appear here.</span>';
    const on = list.querySelector('.on');
    if (on) list.scrollTop = on.offsetTop - list.offsetTop - 80;
    const goals = this.side.querySelector('#goals');
    if (goals) {
      const items = COACH.goals(g, G.side), hide = G.over || g.log.length > 30 || items.every(x => x.ok);
      goals.hidden = hide;
      goals.style.display = hide ? 'none' : '';
      goals.innerHTML = items.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.text}</li>`).join('');
      this.side.querySelector('#name').textContent = this.opening();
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
    strip('#foe', G.drill ? 'Computer' : RIVALS[G.level - 1].name, other(G.side) + (G.drill ? 'k' : RIVALS[G.level - 1].icon[1]), other(G.side));
    strip('#you', 'You', G.side + 'k', G.side);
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
    if (this.view !== null) row.innerHTML = b('live', G.over ? 'Back to the end' : 'Back to the game', true);
    else if (G.over) row.innerHTML = '';
    else row.innerHTML = b('hint', this.hinted ? 'Show the move' : 'Hint', false, !mine) + b('undo', 'Take back', false, !!this.pend || G.moves.length <= (G.base || 0) + (G.side === 'b' && !G.base ? 1 : 0)) + b('flip', 'Flip board') +
      (G.drill ? b('new', 'Restart') : b('quit', this.quit ? 'Really resign?' : 'Resign'));
  }

  act(what, el) {
    const { G } = this;
    if (what === 'view') { const k = +el.dataset.k; this.view = k === G.moves.length && !this.pend ? null : k; return this.paint(); }
    if (what === 'live') { this.view = null; return this.paint(); }
    if (what === 'flip') return this.board.flip(!this.board.flipped);
    if (what === 'hint') return this.hint();
    if (what === 'undo') return this.undo();
    if (what === 'keep') { const p = this.pend; this.pend = null; return this.commit(p.before, p.m, p.j, true); }
    if (what === 'retake') { this.g.undo(); this.pend = null; this.said = 'Good decision. Have another look.'; this.paint(); return this.turn(); }
    if (what === 'quit') {
      if (!this.quit) { this.quit = true; this.buttons(); setTimeout(() => { if (this.quit && this.side.isConnected && !G.over) { this.quit = false; this.buttons(); } }, 4000); return; }
      this.tok++; this.pend = null;
      return this.finish({ res: 'loss', text: 'You resigned.' });
    }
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
    if (st.over) return this.finish(st.mate ? { res: g.side() === G.side ? 'loss' : 'win', text: g.side() === G.side ? 'Checkmate. You lost this one.' : 'Checkmate. You won!' } : { res: 'draw', text: `A draw by ${st.draw}.` });
    if (g.side() !== G.side) {
      this.busy = true;
      this.speak(this.said, `${G.drill ? 'The computer' : RIVALS[G.level - 1].name} is thinking…`);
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
    if (!G.coach) return 'Your move.';
    if (g.log.length < 24) {
      const todo = COACH.goals(g, G.side).find(x => !x.ok), can = g.moves().some(m => m.castle);
      if (can) return 'You can castle now. That is usually a good idea.';
      if (todo && todo.id === 'centre') return 'First goal: put a pawn in the centre.';
      if (todo && todo.id === 'knights') {
        const home = G.side === 'w' ? '1' : '8', left = ['b', 'g'].filter(f => { const p = g.get(f + home); return p && p.type === 'n' && p.color === G.side; });
        return left.length > 1 ? 'Next goal: bring out your knights, toward the centre.' : `Next goal: bring out your other knight, the one on ${left[0]}${home}.`;
      }
      if (todo && todo.id === 'bishops') return 'Next goal: bring out a bishop.';
      if (todo) return 'Next goal: clear the squares between king and rook, then castle.';
    }
    return 'Your move. Look at checks first, then captures, then threats.';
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
    if (g.status().mate) return this.commit(before, m, null);
    const j = await ENGINE.ask({ cmd: 'judge', start: G.start, moves: [...G.moves], want: m.san });
    if (tok !== this.tok) return;
    const slip = j.loss >= 150 && !(j.mine.score >= 600 && j.loss < 600);
    if (slip && G.coach) {
      const r = refute(before, m.san, j.mine);
      this.pend = { before, m, j };
      this.busy = false;
      if (r.arrow) this.board.mark({ arrows: [r.arrow] });
      APP.sound('bad');
      this.speak(`Careful with ${m.san}.`, r.text, 'warn', '<div class="row"><button type="button" class="btn main" data-do="retake">Take it back</button><button type="button" class="btn" data-do="keep">Play it anyway</button></div>');
      return this.buttons();
    }
    this.commit(before, m, j, slip);
  }
  commit(before, m, j, slip) {
    const { G } = this;
    if (slip) G.slips.push({ ply: G.moves.length, fen: before.fen(), san: m.san, best: j.best.san, why: COACH.explain(before, j.best.san), loss: j.loss });
    G.moves.push(m.san);
    this.save();
    const missed = j && j.best.score > ENGINE.MATE - 6 && j.mine.score < ENGINE.MATE - 100;
    if (!j || !G.coach) this.said = '';
    else if (missed) this.said = `${m.san} is fine, but you had a checkmate starting with ${j.best.san}.`;
    else if (slip) this.said = `You played ${m.san}. ${j.best.san} was the better choice.`;
    else if (j.loss < 35) this.said = `${m.san} is a good move. ${COACH.explain(before, m.san)}`;
    else this.said = `${m.san} is playable. ${j.best.san} was a little stronger. ${COACH.explain(before, j.best.san)}`;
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
      this.speak('', `Look at your ${COACH.NAMES[m.piece]} on ${m.from}. Where would it do the most good?`);
    } else {
      this.board.mark({ glow: [], arrows: [[m.from, m.to]] });
      this.speak('', `Play ${m.san}. ${COACH.explain(g, m.san)}`);
    }
    this.buttons();
  }
  undo() {
    const { g, G } = this, floor = G.base || 0;
    this.tok++;
    if (this.busy && g.log.length > G.moves.length) g.undo();       // move still being judged
    else do { g.undo(); G.moves.pop(); } while (G.moves.length > floor && g.side() !== G.side);
    G.slips = G.slips.filter(s => s.ply < G.moves.length);
    this.busy = false; this.view = null; this.said = 'Move taken back.';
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
      else { APP.store.wins[G.level] = (APP.store.wins[G.level] || 0) + 1; APP.done('rival-' + G.level); }
      APP.sound('good');
    }
    this.save();
    this.paint();
    this.review();
  }
  top() { return [...this.G.slips].sort((a, b) => b.loss - a.loss).slice(0, 3).sort((a, b) => a.ply - b.ply); }
  review() {
    const { G } = this, slips = this.top(), next = G.over.res === 'win' && APP.after(G.drill ? G.drill.id : 'rival-' + G.level);
    const second = G.drill ? (G.over.res === 'win' ? `It took ${Math.ceil(G.moves.length / 2)} moves.` : 'Restart and follow the steps below.')
      : slips.length ? 'These moments mattered most. Practise them once and they will stick.'
        : G.slips.length || !G.moves.length ? '' : 'No big mistakes in this game.';
    this.speak(G.over.text, second, '', `
      ${!G.drill && slips.length ? `<ul class="slips" style="margin-top:12px">${slips.map(s => `<li><span>Move ${(s.ply >> 1) + 1}: you played ${s.san}. Better was <strong>${s.best}</strong>. ${s.why}</span></li>`).join('')}</ul>` : ''}
      <div class="row">${!G.drill && slips.length ? '<button type="button" class="btn main" data-do="retry">Practise these moments</button>' : ''}
      <button type="button" class="btn ${slips.length || next ? '' : 'main'}" data-do="new">${G.drill ? 'Do it again' : 'New game'}</button>
      ${next ? `<a class="btn ${slips.length && !G.drill ? '' : 'main'}" href="${next.hash}">Next: ${next.title}</a>` : ''}</div>`);
  }
  // Turn the biggest mistakes of this game into a small lesson.
  retry() {
    const G = this.G, steps = this.top().map(s => ({
      t: 'move', judge: true, fen: s.fen, best: strip(s.best), say: `Move ${(s.ply >> 1) + 1}. You played ${s.san} here. Find something better.`,
      hint: `Look at your ${COACH.NAMES[new Chess(s.fen).move(s.best).piece]}.`, done: s.why || 'Exactly.'
    }));
    this.destroy();
    APP.view = new LessonView(this.host, { id: 'retry', stage: 'tactics', title: 'Moments from your game', steps }, {
      back: '#play', backText: 'New game', onEnd: () => { APP.view = new PlayView(this.host, {}); APP.view.open(G); }
    });
  }
}
