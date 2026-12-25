// Languages: picks one, fills in text templates, and lays a translation over the English course.
const LANGS = { en: LANG_EN, zh: LANG_ZH, pl: LANG_PL };
let LANG = 'en';
let COURSE = null;

const wordOf = (code, form) => LANGS[LANG].words[code === 'w' ? 'White' : code === 'b' ? 'Black' : code === 'B' ? 'b_' : code][form];
// Bishop and Black share the letter b, so pieces go through this helper.
const pc = type => (type === 'b' ? 'B' : type);

function t(key, v = {}) {
  const ui = LANGS[LANG].ui, text = (v.n === 1 && ui[key + '1']) || (key in ui ? ui : LANG_EN.ui)[key];
  return text.replace(/\{(\w+)(?::(\w+))?\}/g, (_, k, form) => {
    const low = k[0].toLowerCase() + k.slice(1), x = form ? wordOf(v[low], form) : String(v[low]);
    return k === low ? x : x[0].toUpperCase() + x.slice(1);
  });
}
const tList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(t('listSep')) + t('listAnd') + a[a.length - 1]);

function useLang(code) {
  LANG = LANGS[code] ? code : 'en';
  const tr = LANGS[LANG].course;
  const lay = (list, over) => list.map(x => ({ ...x, ...(over && over[x.id || x.level]) }));
  COURSE = {
    stages: lay(STAGES, tr && tr.stages),
    rivals: lay(RIVALS, tr && tr.rivals),
    drills: lay(DRILLS, tr && tr.drills),
    games: lay(GAMES, tr && tr.games),
    lessons: LESSONS.map(L => {
      const o = tr && tr.lessons[L.id];
      return o ? { ...L, ...o, steps: L.steps.map((s, i) => ({ ...s, ...o.steps[i], ...(s.opts && { opts: s.opts.map((q, k) => [o.steps[i].opts[k][0], q[1], o.steps[i].opts[k][1]]) }) })) } : L;
    }),
    openings: OPENINGS.map(O => {
      const o = tr && tr.openings[O.id];
      return o ? { ...O, ...o, steps: O.steps.map((s, i) => ({ ...s, note: o.steps[i][0], why: o.steps[i][1], cue: o.steps[i][2] })) } : O;
    }),
    opening: name => (tr && tr.names[name]) || name
  };
  document.documentElement.lang = LANGS[LANG].html;
}

// First visit: follow the browser's language.
function guessLang() {
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const c = l.slice(0, 2).toLowerCase();
    if (LANGS[c]) return c;
  }
  return 'en';
}
