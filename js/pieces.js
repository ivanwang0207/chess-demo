// Original Staunton-style piece drawings on a 100x100 grid. Colours come from CSS (.w / .b).
const FOOT = '<path d="M25 90v-5c0-5 4-8 9-8h32c5 0 9 3 9 8v5z"/>';
const PIECE_ART = {
  p: `<path d="M41 47c1 13-3 22-11 30h40c-8-8-12-17-11-30z"/><path d="M36 49c0-4 3-6 6-6h16c3 0 6 2 6 6z"/><circle cx="50" cy="31" r="14"/>${FOOT}`,
  r: `<path d="M37 42c0 14-2 25-6 35h38c-4-10-6-21-6-35z"/><path d="M28 16h11v8h6v-8h10v8h6v-8h11v18c0 5-4 9-9 9H37c-5 0-9-4-9-9z"/>${FOOT}<path class="l" d="M36 43h28"/>`,
  n: `<path d="M33 77c-1-14 11-20 13-30-6 5-11 5-16 8-5 4-11 2-12-4-1-5 3-8 6-13 3-6 5-13 13-17l-1-11 11 7c18 1 29 15 30 33 0 11-3 19-6 27z"/>${FOOT}<path class="l" d="M55 26c9 5 14 14 13 27"/><circle class="d" cx="39" cy="33" r="3"/><circle class="d" cx="24" cy="49" r="1.8"/>`,
  b: `<path d="M42 57c1 8-4 14-10 20h36c-6-6-11-12-10-20z"/><path d="M50 17c-12 8-18 18-18 27 0 8 6 13 18 13s18-5 18-13c0-9-6-19-18-27z"/><path d="M35 60c0-3 2-5 5-5h20c3 0 5 2 5 5z"/><circle cx="50" cy="13" r="5"/>${FOOT}<path class="l" d="M57 27l-9 14"/>`,
  q: `<path d="M35 54c2 9-1 16-6 23h42c-5-7-8-14-6-23z"/><path d="M22 28l10 27c10 3 26 3 36 0l10-27-15 13-3-20-10 18-10-18-3 20z"/><circle cx="21" cy="25" r="5"/><circle cx="39" cy="17" r="5"/><circle cx="61" cy="17" r="5"/><circle cx="79" cy="25" r="5"/>${FOOT}<path class="l" d="M33 57c10 3 24 3 34 0"/>`,
  k: `<path d="M47 6h6v7h7v6h-7v8h-6v-8h-7v-6h7z"/><path d="M36 55c2 8-2 15-7 22h42c-5-7-9-14-7-22z"/><path d="M32 57c-7-9-10-17-7-23 4-8 16-9 25 0 9-9 21-8 25 0 3 6 0 14-7 23-10 3-26 3-36 0z"/>${FOOT}<path class="l" d="M50 35v20M34 58c10 3 22 3 32 0"/>`
};
const pieceSvg = (code, cls = '') => `<svg class="art ${code[0]} ${cls}" viewBox="0 0 100 100" aria-hidden="true">${PIECE_ART[code[1]]}</svg>`;

// Small static diagram, cropped to the 5x5 squares around d4, with dots on the squares a piece can reach.
function miniBoard(fen, dots = [], label = 'Chess diagram') {
  const g = new Chess(fen), P = g.pieces();
  let out = '';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const n = 'abcdefgh'[f] + (8 - r);
    out += `<rect x="${f * 100}" y="${r * 100}" width="100" height="100" class="${(r + f) % 2 ? 'dk' : 'lt'}"/>`;
    if (dots.includes(n)) out += `<circle cx="${f * 100 + 50}" cy="${r * 100 + 50}" r="${P[n] ? 46 : 20}" class="${P[n] ? 'ring' : 'dot'}"/>`;
    if (P[n]) out += `<g class="art ${P[n][0]}" transform="translate(${f * 100} ${r * 100})">${PIECE_ART[P[n][1]]}</g>`;
  }
  return `<svg class="mini" viewBox="100 200 500 500" role="img" aria-label="${label}">${out}</svg>`;
}
