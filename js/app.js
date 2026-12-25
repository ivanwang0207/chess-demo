// Saved progress, sounds, page routing, the learning path and the guide.
const APP = {
  store: { v: 1, done: {}, at: {}, wins: {}, game: null, level: 1, side: 'w', coach: 'on', sound: true },
  view: null,
  save() { try { localStorage.setItem('first-moves-v1', JSON.stringify(this.store)); } catch (e) { /* storage blocked: progress lasts for this visit */ } },
  load(extra) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('first-moves-v1')); } catch (e) { /* start fresh */ }
    const from = saved || extra;
    if (from && from.v === 1) Object.assign(this.store, from);
  },
  done(id) { this.store.done[id] = true; this.save(); },

  path: [
    ...LESSONS.filter(l => l.stage === 'rules').map(l => ({ ...l, hash: '#learn-' + l.id })),
    ...LESSONS.filter(l => l.stage === 'openings').map(l => ({ ...l, hash: '#learn-' + l.id })),
    ...OPENINGS.map(o => ({ ...o, id: 'opening-' + o.id, stage: 'openings', hash: '#opening-' + o.id })),
    ...LESSONS.filter(l => l.stage === 'tactics').map(l => ({ ...l, hash: '#learn-' + l.id })),
    ...DRILLS.map(d => ({ ...d, stage: 'play', hash: '#' + d.id })),
    ...RIVALS.map(r => ({ id: 'rival-' + r.level, stage: 'play', icon: r.icon, title: `Beat ${r.name}`, sub: r.text, hash: '#rival-' + r.level }))
  ],
  after(id) { return this.path[this.path.findIndex(p => p.id === id) + 1] || null; },

  audio: null,
  sound(kind) {
    if (!this.store.sound) return;
    try {
      const a = this.audio = this.audio || new (window.AudioContext || window.webkitAudioContext)(), t = a.currentTime;
      const tone = (f, at, len, vol, type = 'sine') => {
        const o = a.createOscillator(), g = a.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * .82, t + at + len);
        g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + len);
        o.connect(g).connect(a.destination); o.start(t + at); o.stop(t + at + len);
      };
      if (kind === 'move') tone(330, 0, .07, .22, 'triangle');
      if (kind === 'take') { tone(250, 0, .08, .28, 'triangle'); tone(150, .03, .1, .2, 'triangle'); }
      if (kind === 'good') { tone(523, 0, .14, .13); tone(784, .11, .22, .13); }
      if (kind === 'bad') tone(170, 0, .2, .16);
    } catch (e) { /* no audio available */ }
  },

  route() {
    const h = location.hash.slice(1) || 'home', host = document.getElementById('app');
    if (this.view && this.view.destroy) this.view.destroy();
    this.view = null;
    let nav = 'home', title = '';
    const [kind, ...rest] = h.split('-'), id = rest.join('-');
    const lesson = kind === 'learn' && LESSONS.find(l => l.id === id), open = kind === 'opening' && OPENINGS.find(o => o.id === id);
    const drill = DRILLS.find(d => d.id === h), rival = kind === 'rival' && RIVALS.find(r => r.level === +id);
    if (lesson) { this.view = new LessonView(host, lesson); title = lesson.title; }
    else if (open) { this.view = new OpeningView(host, open); title = open.title; }
    else if (drill) { this.view = new PlayView(host, { drill }); title = drill.title; }
    else if (h === 'play' || rival) { nav = 'play'; this.view = new PlayView(host, { level: rival && rival.level }); title = 'Play'; }
    else if (h === 'guide') { nav = 'guide'; guide(host); title = 'Guide'; }
    else home(host);
    document.title = title ? `${title} | First Moves chess` : 'First Moves chess';
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    scrollTo(0, 0);
  },

  start(extra) {
    this.load(extra);
    document.getElementById('mark').innerHTML = pieceSvg('wn');
    const s = document.getElementById('sound'), label = () => {
      s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.500 9.500z" fill="currentColor"/><path d="${this.store.sound ? 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11' : 'M15.500 9.500l5 5M20.500 9.500l-5 5'}"/></svg>`;
      s.setAttribute('aria-label', this.store.sound ? 'Sound is on. Turn it off' : 'Sound is off. Turn it on');
      s.title = this.store.sound ? 'Sound on' : 'Sound off';
    };
    s.onclick = () => { this.store.sound = !this.store.sound; this.save(); label(); this.sound('move'); };
    label();
    addEventListener('hashchange', () => this.route());
    this.route();
  }
};

// Big pieces standing on a board that runs off the edge of the screen.
function scene() {
  const ys = [252, 278, 312, 356, 412], x = (u, y) => 340 + u * (y + 60) * .182;
  let floor = `<polygon points="${x(-4.25, 246)},246 ${x(4.25, 246)},246 ${x(4.25, 420)},420 ${x(-4.25, 420)},420" fill="#072a30"/>`;
  for (let r = 0; r < 4; r++) for (let c = -4; c < 4; c++) {
    const [a, b] = [ys[r], ys[r + 1]];
    floor += `<polygon points="${x(c, a)},${a} ${x(c + 1, a)},${a} ${x(c + 1, b)},${b} ${x(c, b)},${b}" fill="${(r + c) & 1 ? '#5a9aa3' : '#eef0e6'}"/>`;
  }
  const stand = (code, px, base, size) => `<ellipse cx="${px + size * .16}" cy="${base - size * .02}" rx="${size * .36}" ry="${size * .055}" fill="#072a30" opacity=".45"/><g class="art ${code[0]}" transform="translate(${px - size / 2} ${base - size * .9}) scale(${size / 100})">${PIECE_ART[code[1]]}</g>`;
  return `<svg class="scene" viewBox="0 0 680 400" role="img" aria-label="Chess pieces standing on a board">${floor}
    ${stand('br', 128, 280, 158)}${stand('bk', 536, 282, 226)}${stand('wq', 414, 314, 246)}${stand('bp', 520, 378, 138)}${stand('wn', 262, 366, 280)}</svg>`;
}

function home(host) {
  const st = APP.store, total = APP.path.length, n = APP.path.filter(p => st.done[p.id]).length, next = APP.path.find(p => !st.done[p.id]);
  const G = st.game, open = G && !G.over && G.moves.length;
  const row = p => {
    const d = st.done[p.id], on = p === next;
    return `<li class="${on ? 'next' : ''}"><a href="${p.hash}"><span class="tile">${pieceSvg(p.icon)}</span><span><strong>${p.title}</strong><small>${p.sub}</small></span><span class="tag ${d ? 'done' : ''}">${d ? 'Done' : on ? (n ? 'Next' : 'Start') : ''}</span></a></li>`;
  };
  host.innerHTML = `<section class="hero"><div class="in"><div class="words"><h1>Learn chess, one move at a time</h1>
      <p>Short lessons on a live board, then real games with a coach who warns you before a mistake. No experience needed.</p>
      <div class="row">${next ? `<a class="btn main" href="${next.hash}">${n ? 'Continue' : 'Start'}: ${next.title}</a>` : '<a class="btn main" href="#play">Play a game</a>'}
      ${open ? `<a class="btn" href="#play">Resume game with ${RIVALS[G.level - 1].name}</a>` : next ? '<a class="btn" href="#play">Play a game</a>' : ''}</div>
      <div class="meter"><span>${n} of ${total} steps done</span><div><i style="width:${n / total * 100}%"></i></div></div></div>${scene()}</div></section>
    <div class="path">${STAGES.map(s => {
      const items = APP.path.filter(p => p.stage === s.id);
      return `<section class="stage"><header><div><h2>${s.title}</h2><span>${items.filter(p => st.done[p.id]).length} of ${items.length}</span></div><p>${s.text}</p></header><ul>${items.map(row).join('')}</ul></section>`;
    }).join('')}</div>`;
}

function guide(host) {
  const P = [
    ['Pawn', '1 point', 'p', '8/8/8/2p1p3/3P4/8/8/8 w - - 0 1', 'd4', 'Moves forward one square, or two from its starting square. Captures one square diagonally forward. Promotes on the last row.'],
    ['Knight', '3 points', 'n', '8/8/8/8/3N4/8/8/8 w - - 0 1', 'd4', 'Two squares in a line, then one to the side. The only piece that jumps.'],
    ['Bishop', '3 points', 'b', '8/8/8/8/3B4/8/8/8 w - - 0 1', 'd4', 'Any distance diagonally. Stays on one colour all game.'],
    ['Rook', '5 points', 'r', '8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4', 'Any distance along rows and columns. Best on open files.'],
    ['Queen', '9 points', 'q', '8/8/8/8/3Q4/8/8/8 w - - 0 1', 'd4', 'Rook and bishop combined. Do not bring her out too early.'],
    ['King', 'Priceless', 'k', '8/8/8/8/3K4/8/8/8 w - - 0 1', 'd4', 'One square in any direction, never onto an attacked square. Castle him to safety early.']
  ];
  const words = [
    ['Fork', 'One piece attacks two or more targets at once.'], ['Pin', 'A piece cannot move because something more valuable stands behind it.'], ['Skewer', 'The valuable piece is in front. When it moves, you take what is behind it.'],
    ['Discovered attack', 'Moving one piece opens a line for another.'], ['Back rank', 'The row where the pieces start. Kings often get trapped there.'], ['Development', 'Bringing pieces from their starting squares into play.'],
    ['Open file', 'A column without pawns, ideal for rooks.'], ['Material', 'The total value of the pieces each side has left.'], ['Trade', 'Both sides capture pieces of similar value.']
  ];
  host.innerHTML = `<div class="guide"><section><h1>Guide</h1><p>Everything from the lessons on one page, for a quick look while you play.</p></section>
    <section><h2>The pieces</h2><div class="cards">${P.map(([n, v, t, fen, at, text]) => `<div class="pcard">${miniBoard(fen, new Chess(fen).dests(at), `Where a ${n.toLowerCase()} on d4 can move`)}<div><h3>${n}</h3><b>${v}</b><p>${text}</p></div></div>`).join('')}</div></section>
    <section><h2>What to do during a game</h2><div class="lists">
      <div><h3>In your first ten moves</h3><ol><li>Put a pawn in the centre.</li><li>Bring out knights and bishops, each to an active square.</li><li>Castle.</li><li>Connect your rooks by moving the queen off the back row.</li></ol></div>
      <div><h3>Before every move</h3><ol><li>What does my opponent’s last move threaten?</li><li>Checks: can I give one, and does it help?</li><li>Captures: is anything free?</li><li>After my move, can they take something?</li></ol></div>
      <div><h3>Later in the game</h3><ol><li>Ahead? Trade pieces, keep pawns.</li><li>Put rooks on open files.</li><li>With few pieces left, bring your king to the centre.</li><li>Push passed pawns, the ones no enemy pawn can stop.</li></ol></div></div></section>
    <section><h2>How a game ends</h2><div class="lists">
      <div><h3>Win or loss</h3><ul><li>Checkmate: the king is attacked and cannot escape.</li><li>Resignation: a player gives up.</li></ul></div>
      <div><h3>Draw</h3><ul><li>Stalemate: no legal move, but not in check.</li><li>The same position occurs three times.</li><li>Fifty moves each without a capture or pawn move.</li><li>Neither side has enough pieces left to checkmate.</li></ul></div>
      <div><h3>Reading moves</h3><ul><li>Nf3: knight to f3. e4: pawn to e4.</li><li>x captures, + is check, # is checkmate.</li><li>O-O castles king’s side, O-O-O queen’s side.</li><li>e8=Q: the pawn becomes a queen.</li></ul></div></div></section>
    <section><h2>Chess words</h2><dl>${words.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`;
}

{
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => APP.store);
  if (hot && hot.ready) hot.ready(d => APP.start(d)); else APP.start();
}
