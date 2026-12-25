// Saved progress, sounds, page routing, the learning path and the guide.
const APP = {
  store: { v: 1, done: {}, at: {}, wins: {}, game: null, mini: {}, level: 1, side: 'w', coach: 'on', sound: true },
  view: null,
  save() { try { localStorage.setItem('first-moves-v1', JSON.stringify(this.store)); } catch (e) { /* storage blocked: progress lasts for this visit */ } },
  load(extra) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('first-moves-v1')); } catch (e) { /* start fresh */ }
    const from = saved || extra;
    if (from && from.v === 1) Object.assign(this.store, from);
  },
  done(id) { this.store.done[id] = true; this.save(); },

  // Everything a learner can finish, in order. Rebuilt when the language changes.
  path: [],
  build() {
    useLang(this.store.lang);
    const C = COURSE, learn = l => ({ ...l, hash: '#learn-' + l.id });
    this.path = [
      ...C.lessons.filter(l => l.stage === 'rules').map(learn),
      ...C.games.map(m => ({ ...m, hash: '#' + m.id })),
      ...C.lessons.filter(l => l.stage === 'openings').map(learn),
      ...C.openings.map(o => ({ ...o, id: 'opening-' + o.id, stage: 'openings', hash: '#opening-' + o.id })),
      ...C.lessons.filter(l => l.stage === 'tactics').map(learn),
      ...C.drills.map(d => ({ ...d, stage: 'play', hash: '#' + d.id })),
      ...C.rivals.map(r => ({ id: 'rival-' + r.level, stage: 'play', icon: r.icon, title: r.title, sub: r.text, hash: '#rival-' + r.level }))
    ];
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelector('.bar nav').setAttribute('aria-label', t('mainNav'));
    document.getElementById('lang').setAttribute('aria-label', t('language'));
    document.getElementById('lang').value = LANG;
    this.soundLabel();
  },
  // Switch language in place: the current step, opening line or game stays where it is.
  setLang(code) {
    this.store.lang = code;
    this.save();
    this.build();
    const v = this.view;
    if (v instanceof PlayView && v.G) {
      if (v.G.drill) v.G.drill = COURSE.drills.find(d => d.id === v.G.drill.id);
      v.open(v.G);
    } else if (v instanceof LessonView && v.L.id === 'retry') { v.destroy(); v.onEnd(); }
    else if (v instanceof LessonView) {
      v.L = COURSE.lessons.find(l => l.id === v.L.id);
      v.backText = t('path');
      if (v.ended) v.finish(true); else v.show(v.i);
    } else if (v instanceof OpeningView) {
      v.O = COURSE.openings.find(o => o.id === v.O.id);
      if (v.phase === 'end') v.end(v.was); else v.draw('');
    } else return this.route();
    this.titles();
  },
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
    let nav = 'home';
    const [kind, ...rest] = h.split('-'), id = rest.join('-');
    const lesson = kind === 'learn' && COURSE.lessons.find(l => l.id === id), open = kind === 'opening' && COURSE.openings.find(o => o.id === id);
    const mini = COURSE.games.find(m => m.id === h), drill = COURSE.drills.find(d => d.id === h), rival = kind === 'rival' && COURSE.rivals.find(r => r.level === +id);
    if (lesson) { this.view = new LessonView(host, lesson); }
    else if (open) { this.view = new OpeningView(host, open); }
    else if (drill) { this.view = new PlayView(host, { drill }); }
    else if (mini) { this.view = new PlayView(host, { mini: h }); }
    else if (h === 'play' || rival) { nav = 'play'; this.view = new PlayView(host, { level: rival && rival.level }); }
    else if (h === 'guide') { nav = 'guide'; guide(host); }
    else home(host);
    this.titles();
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    scrollTo(0, 0);
  },

  titles() {
    const h = location.hash.slice(1), at = this.path.find(p => p.hash === '#' + h);
    const title = h === 'play' || h === 'guide' ? t(h) : at ? at.title : '';
    document.title = (title ? title + ' | ' : '') + t('docTitle');
  },
  soundLabel() {
    const s = document.getElementById('sound'), on = this.store.sound;
    s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.500 9.500z" fill="currentColor"/><path d="${on ? 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11' : 'M15.500 9.500l5 5M20.500 9.500l-5 5'}"/></svg>`;
    s.setAttribute('aria-label', t(on ? 'soundIsOn' : 'soundIsOff'));
    s.title = t(on ? 'soundOn' : 'soundOff');
  },

  start(extra) {
    this.load(extra);
    if (!LANGS[this.store.lang]) this.store.lang = guessLang();
    const pick = document.getElementById('lang');
    pick.innerHTML = Object.entries(LANGS).map(([code, l]) => `<option value="${code}" lang="${l.html}">${l.label}</option>`).join('');
    pick.onchange = () => this.setLang(pick.value);
    this.build();
    document.getElementById('mark').innerHTML = pieceSvg('wn');
    document.getElementById('sound').onclick = () => { this.store.sound = !this.store.sound; this.save(); this.soundLabel(); this.sound('move'); };
    addEventListener('hashchange', () => this.route());
    // A link to the page that is already open would do nothing, so load it again.
    addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); this.route(); } });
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
  return `<svg class="scene" viewBox="0 0 680 400" role="img" aria-label="${t('scene')}">${floor}
    ${stand('br', 128, 280, 158)}${stand('bk', 536, 282, 226)}${stand('wq', 414, 314, 246)}${stand('bp', 520, 378, 138)}${stand('wn', 262, 366, 280)}</svg>`;
}

function home(host) {
  const st = APP.store, total = APP.path.length, n = APP.path.filter(p => st.done[p.id]).length, next = APP.path.find(p => !st.done[p.id]);
  const G = st.game, open = G && !G.over && G.moves.length;
  const row = p => {
    const d = st.done[p.id], on = p === next;
    return `<li class="${on ? 'next' : ''}"><a href="${p.hash}"><span class="tile">${pieceSvg(p.icon)}</span><span><strong>${p.title}</strong><small>${p.sub}</small></span><span class="tag ${d ? 'done' : ''}">${d ? t('done') : on ? t(n ? 'next' : 'startTag') : ''}</span></a></li>`;
  };
  host.innerHTML = `<section class="hero"><div class="in"><div class="words"><h1>${t('hero')}</h1>
      <p>${t('heroText')}</p>
      <div class="row">${next ? `<a class="btn main" href="${next.hash}">${t(n ? 'heroGo' : 'heroStart', { title: next.title })}</a>` : `<a class="btn main" href="#play">${t('playGame')}</a>`}
      ${open ? `<a class="btn" href="#play">${t('resume', { name: COURSE.rivals[G.level - 1].name })}</a>` : next ? `<a class="btn" href="#play">${t('playGame')}</a>` : ''}</div>
      <div class="meter"><span>${t('progress', { n, total })}</span><div><i style="width:${n / total * 100}%"></i></div></div></div>${scene()}</div></section>
    <div class="path">${COURSE.stages.map(s => {
      const items = APP.path.filter(p => p.stage === s.id);
      return `<section class="stage"><header><div><h2>${s.title}</h2><span>${t('ofN', { n: items.filter(p => st.done[p.id]).length, total: items.length })}</span></div><p>${s.text}</p></header><ul>${items.map(row).join('')}</ul></section>`;
    }).join('')}</div>`;
}

function guide(host) {
  const G = LANGS[LANG].guide, lists = a => `<div class="lists">${a.map(([h, items]) => `<div><h3>${h}</h3><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const card = k => {
    const [name, worth, text] = G.pieces[k], fen = `8/8/8/${k === 'p' ? '2p1p3' : '8'}/3${k.toUpperCase()}4/8/8/8 w - - 0 1`;
    return `<div class="pcard">${miniBoard(fen, new Chess(fen).dests('d4'), t('canMove', { p: pc(k) }))}<div><h3>${name}</h3><b>${worth}</b><p>${text}</p></div></div>`;
  };
  host.innerHTML = `<div class="guide"><section><h1>${t('guide')}</h1><p>${G.intro}</p></section>
    <section><h2>${G.piecesTitle}</h2><div class="cards">${[...'pnbrqk'].map(card).join('')}</div></section>
    <section><h2>${G.duringTitle}</h2>${lists(G.during).replace(/<(\/?)ul>/g, '<$1ol>')}</section>
    <section><h2>${G.endsTitle}</h2>${lists(G.ends)}</section>
    <section><h2>${G.wordsTitle}</h2><dl>${G.words.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`;
}

{
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => APP.store);
  if (hot && hot.ready) hot.ready(d => APP.start(d)); else APP.start();
}
