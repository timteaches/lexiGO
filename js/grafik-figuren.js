/* =====================================================================
   LX.Art (Teil 11, neu in 2.8) – alle übrigen Figuren im Stil von Pedro und Sofía.
   Bewohner, Trainer, Ärztin, Grauer Herr, Señora Luz und die Figuren aus Unidad 2 nutzen dieselben Aussehen-Daten wie bisher
   (A.LOOKS: Hautfarbe, Frisur-Stil, Farben, chest/belt/skirt …). Neu ist nur die Zeichnung:
     Gesicht (Augenglanz, Ohren) + Frisur als Raster-Überlage + Oberkörper + Gangzyklus mit 8 Bildern, Blinzeln, Atmen.
   Frisuren: curlyShort, curlyLong (aus den Köpfen von Pedro und Sofía), short, bob, bun, pigtails, band, bald, cap, hat, scarf.
   Schalter für Notfälle: #aus-figuren (alle Nicht-Helden zeichnen wieder wie in 2.7).
   ===================================================================== */
(function () {
const A = LX.Art; if (!A || !A.H) return;
const { paint, px, R, RR, Z, palOf, drawLegsFront, drawLegsSide, drawArmFront, drawArmSide, GANG, PHASE_POSE, bein, HEAD, HAIR_LOW } = A.H;
const AUS = /[?&#]aus[=-][^&]*figuren/.test(location.search + location.hash);
const E = R(0, '');                                   // leere Zeile

/* ---------- Gesicht: Zeile 1 bis 11 (Hautfläche; Frisuren liegen darüber) ---------- */
const FACE = {
  down: [E, R(5, 'ssssss'), R(4, 'ssssssss'), R(3, 'ssssssssss'), R(3, 'ssssssssss'), R(3, 's' + 'sttsstts' + 's'),
    R(3, 'ssWEssWEss'), R(2, 'sssEEssEEsss'), R(2, 'tsbssssssbst'), R(3, 'ssssttssss'), R(4, Z('s', 8))],
  left: [E, R(5, 'sssssss'), R(4, 'sssssssss'), R(3, 'sssssssssss'), R(3, 'sssssssssss'), R(3, 'sssssssssss'),
    R(3, 'sEsssttssss'), R(2, 'ssEsssttssss'), R(3, 'ssbssssssss'), R(4, Z('s', 8)), R(5, Z('s', 6))],
  up: [E, R(5, 'ssssss'), R(4, 'ssssssss'), R(3, 'ssssssssss'), R(3, 'ssssssssss'), R(3, 'ssssssssss'),
    R(3, 'ssssssssss'), R(2, 'tsssssssssst'), R(3, 'ssssssssss'), R(3, 'ssssssssss'), R(4, Z('s', 8))]
};

/* ---------- Frisuren als Überlage (12 Zeilen, Zeile 0 = Bildzeile 0, Zeile 1 = Bildzeile 1 …) ---------- */
// Pedros und Sofías Köpfe: nur die Haarbuchstaben behalten (Bildzeile 1 bis 11)
const nurHaar = (rows, ersatzBand) => [E, ...rows.map(r => r.replace(/[stbEWo]/g, '.').replace(/y/g, ersatzBand || 'h'))];
const FRISUR = {
  curlyShort: l => ({ down: nurHaar(HEAD.pedro.down), left: nurHaar(HEAD.pedro.left), up: nurHaar(HEAD.pedro.up) }),
  curlyLong: l => ({ down: nurHaar(HEAD.sofia.down, 'h'), left: nurHaar(HEAD.sofia.left, 'h'), up: nurHaar(HEAD.sofia.up, 'h') }),
  short: () => ({
    down: [E, R(5, 'hhhhhh'), R(3, 'hhhihhhhhh'), R(2, 'hhhhhihhhhhh'), R(2, 'hhihhhhhhhhh'), R(2, 'hhhhh..hhhhh'), R(3, 'h' + Z('.', 8) + 'h'), E, E, E, E, E],
    left: [E, R(6, 'hhhhh'), R(4, 'hhhihhhhh'), R(3, 'hhhihhhhhhh'), R(3, 'hhhhhhhhhhh'), R(3, 'hhhhhhhhhhh'), R(5, 'hhhhhhhhh'), R(10, 'hhhh'), R(10, 'hhhh'), R(10, 'hhhh'), E, E],
    up: [E, R(5, 'hhhhhh'), R(3, 'hhhihhhhhh'), R(2, 'hhhhhihhhhhh'), R(2, 'hhhhhhhhhhhh'), R(2, 'hhihhhhhhhhh'), R(2, 'hhhhhhhhhihh'), R(2, 'hhhhhhhhhhhh'), R(2, 'hhhhihhhhhhh'), R(3, Z('h', 10)), R(4, Z('h', 8)), E]
  }),
  bob: () => {
    const k = FRISUR.short(), eng = R(2, 'hh' + Z('.', 8) + 'hh');
    return {
      down: [...k.down.slice(0, 6), RR(2, 'hh', 12, 'hh'), RR(2, 'hi', 12, 'ih'), eng, eng, R(2, 'hhh' + Z('.', 6) + 'hhh'), E],
      left: [...k.left.slice(0, 7), R(10, 'hhhh'), R(9, 'hhhhh'), R(9, 'hhhhh'), R(10, 'hhhh'), E],
      up: [...k.up.slice(0, 9), R(2, Z('h', 12)), R(3, Z('h', 10)), E]
    };
  },
  bun: () => { const k = FRISUR.short(); return { down: [R(6, 'hhhh'), ...k.down.slice(1)], left: [R(9, 'hhh'), ...k.left.slice(1)], up: [R(6, 'hhhh'), ...k.up.slice(1)] }; },
  pigtails: () => {
    const k = FRISUR.short(), d = k.down.slice(), l = k.left.slice(), u = k.up.slice();
    d[5] = R(2, 'rhhhh..hhhhr');                                          // Schleifen
    for (let y = 6; y <= 9; y++) d[y] = RR(1, 'hh', 13, 'hh');            // Zöpfe seitlich
    d[6] = RR(1, 'hh', 13, 'hh').slice(0, 3) + 'h' + '.'.repeat(8) + 'h' + 'hh'.slice(0, 0) + '.'.repeat(2);
    l[5] = R(3, 'hhhhhhhhhrh');                                           // Schleife hinten
    for (let y = 6; y <= 9; y++) l[y] = R(12, 'hh');                      // Zopf hinten
    l[6] = R(5, 'hhhhhhh') .slice(0, 16); l[6] = l[6].slice(0, 12) + 'hh' + l[6].slice(14);
    u[5] = R(2, 'rhhhhhhhhhhr');
    for (let y = 6; y <= 9; y++) u[y] = RR(1, 'hh', 13, 'hh').slice(0, 3) + u[y].slice(3, 13) + 'hh' + '.';
    return { down: d, left: l, up: u };
  },
  band: () => {
    const k = FRISUR.short(), d = k.down.slice(), l = k.left.slice(), u = k.up.slice();
    d[3] = R(2, Z('r', 12)); l[3] = R(3, Z('r', 11)); u[3] = R(2, Z('r', 12));      // Stirnband
    return { down: d, left: l, up: u };
  },
  bald: () => ({
    down: [E, E, E, R(6, 'WW'), E, R(3, 'h' + Z('.', 8) + 'h'), R(3, 'h' + Z('.', 8) + 'h'), R(3, 'h' + Z('.', 8) + 'h'), E, E, E, E],
    left: [E, E, E, R(6, 'WW'), E, E, R(10, 'hhhh'), R(10, 'hhhh'), R(10, 'hhhh'), R(10, 'hhh'), E, E],
    up: [E, E, E, R(6, 'WW'), E, E, R(3, Z('h', 10)), R(3, Z('h', 10)), R(3, Z('h', 10)), R(4, Z('h', 8)), E, E]
  }),
  cap: () => ({
    down: [E, R(5, 'kkkkkk'), R(3, 'kkkmkkkkkk'), R(2, 'kkkkkkkkkkkk'), R(2, 'kkkkkyykkkkk'), R(2, Z('K', 12)), R(3, 'h' + Z('.', 8) + 'h'), R(3, 'h' + Z('.', 8) + 'h'), E, E, E, E],
    left: [E, R(5, 'kkkkkk'), R(3, 'kkkmkkkkkkk'), R(3, 'kkkkkkkkkkk'), R(3, 'kkkkkkykkkk'), R(1, 'KKKKKKKKkkkkkk'.slice(0, 13)), R(10, 'hhhh'), R(10, 'hhhh'), R(10, 'hhhh'), E, E, E],
    up: [E, R(5, 'kkkkkk'), R(3, 'kkkmkkkkkk'), R(2, Z('k', 12)), R(2, Z('k', 12)), R(3, Z('K', 10)), R(3, Z('h', 10)), R(3, Z('h', 10)), R(3, Z('h', 10)), R(4, Z('h', 8)), E, E]
  }),
  hat: () => ({
    down: [E, R(5, 'nnnnnn'), R(4, 'nnnmnnnn'), R(4, Z('B', 8)), R(1, Z('N', 14)), R(1, Z('N', 14)), R(3, 'h' + Z('.', 8) + 'h'), E, E, E, E, E],
    left: [E, R(5, 'nnnnnn'), R(4, 'nnnmnnnn'), R(4, Z('B', 8)), R(0, Z('N', 15)), R(0, Z('N', 15)), R(10, 'hhhh'), R(10, 'hhhh'), R(10, 'hhh'), E, E, E],
    up: [E, R(5, 'nnnnnn'), R(4, 'nnnmnnnn'), R(4, Z('B', 8)), R(1, Z('N', 14)), R(1, Z('N', 14)), R(3, Z('h', 10)), R(3, Z('h', 10)), R(3, Z('h', 10)), R(4, Z('h', 8)), E, E]
  }),
  scarf: () => ({
    down: [E, R(5, 'xxxxxx'), R(3, 'xxxxwxxxxx'), R(2, 'xxxxxxxwxxxx'), R(2, 'xwxxxxxxxxxx'), R(2, 'xxxxwxxxxxxx'), R(3, 'xhh....hhx'), R(3, 'x' + Z('.', 8) + 'x'), R(3, 'x' + Z('.', 8) + 'x'), R(3, 'x' + Z('.', 8) + 'x'), E, E],
    left: [E, R(5, 'xxxxxx'), R(3, 'xxxxwxxxxxx'), R(3, 'xxxxxxxwxxx'), R(3, 'xwxxxxxxxxx'), R(3, 'xxxxwxxxxxx'), R(5, 'hhxxxxxxx'), R(10, 'xxxx'), R(10, 'xxxX'), R(11, 'xxX'), R(12, 'XX'), E],
    up: [E, R(5, 'xxxxxx'), R(3, 'xxxxwxxxxx'), R(2, 'xxxxxxxwxxxx'), R(2, 'xwxxxxxxxxxx'), R(2, 'xxxxwxxxxxxx'), R(2, 'xxwxxxxxxxxx'), R(2, 'xxxxxxwxxxxx'), R(3, 'xxxxxxwxxx'), R(3, Z('x', 10)), R(7, 'XX'), R(7, 'XX')]
  })
};
const frisurCache = {};
const frisurVon = (style, L) => { const k = style; return frisurCache[k] || (frisurCache[k] = (FRISUR[style] || FRISUR.short)()); };

/* ---------- Oberkörper (Zeile 12 bis 17) ---------- */
const TEE = {
  down: [R(4, 'lccttccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'cddddddd')],
  left: [R(5, 'lcccd'.padEnd(6, 'd')), R(5, 'lccccd'), R(5, 'lccccd'), R(5, 'lccccd'), R(5, 'lccccd'), R(5, 'cddddd')],
  up:   [R(4, 'lcccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'cddddddd')]
};

/* ---------- Eine Figur zeichnen ---------- */
function drawNpc(g, L, dir, pose) {
  const pal = palOf(L);
  pal.W = L.white || '#f6f2ea'; pal.w = pal.W; pal.y = L.accent || '#ffd84a';
  pal.r = L.rib || L.band; pal.k = L.cap; pal.K = L.capS; pal.n = L.hat; pal.N = L.hatS; pal.m = L.hatL || L.capL || (L.cap ? A.shade(L.cap, 45) : undefined);
  pal.B = L.band; pal.x = L.sc; pal.X = L.scS; pal.v = L.skirt; pal.u = L.belt;
  const ph = PHASE_POSE[pose] === undefined ? null : PHASE_POSE[pose], gi = ph === null ? -1 : Math.round(ph * 8) % 8;
  const bob = ph !== null ? GANG.wippen[gi] : (pose === 3 || pose === 11 ? 1 : 0), blink = pose === 10 || pose === 11;
  const side = dir === 'left', up = dir === 'up', cyc = ph === null ? 0 : Math.cos(2 * Math.PI * ph);
  const { r, p } = { r: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, p: (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); } };
  // Beine, Rock
  if (side) drawLegsSide(g, pal, ph, bob); else drawLegsFront(g, pal, ph, bob, up);
  if (L.skirt) { if (side) r(5, 17 + bob, 6, 3, L.skirt); else r(4, 17 + bob, 8, 3, L.skirt); }
  // Oberkörper
  paint(g, TEE[dir], 12, pal, bob);
  if (L.belt) { if (side) r(5, 16 + bob, 6, 1, L.belt); else r(4, 16 + bob, 8, 1, L.belt); }
  if (dir === 'down' && L.chest) L.chest(r, p, 12 + bob);
  // Kopf: Gesicht, Wimpern, Frisur
  const fr = FACE[dir].map(row => row);
  paint(g, fr, 0, pal, bob, 0, blink);
  if (L.lash && dir === 'down') { px(g, 4, 7 + bob, pal.o); px(g, 11, 7 + bob, pal.o); }
  const hz = frisurVon(L.style, L)[dir];
  paint(g, hz, 0, pal, bob);
  if (L.style === 'curlyLong' && HAIR_LOW.sofia) paint(g, HAIR_LOW.sofia[dir], 12, pal, bob);
  // 8.0: Brille (L.brille = Farbe) und Bart (L.bart = Farbe)
  if (L.bart && !up) { if (side) r(4, 9 + bob, 4, 2, L.bart); else { r(5, 9 + bob, 6, 2, L.bart); r(7, 9 + bob, 2, 1, L.skinS || L.skin); } }
  if (L.brille && !up) { if (side) { r(3, 6 + bob, 3, 1, L.brille); r(3, 8 + bob, 3, 1, L.brille); p(3, 7 + bob, L.brille); p(6, 7 + bob, L.brille); r(7, 6 + bob, 3, 1, L.brille); } else { [4, 9].forEach(x => { r(x, 5 + bob, 3, 1, L.brille); r(x, 8 + bob, 3, 1, L.brille); r(x - 1, 6 + bob, 1, 2, L.brille); r(x + 3, 6 + bob, 1, 2, L.brille); }); r(7, 6 + bob, 2, 1, L.brille); if (L.dunkel) [4, 9].forEach(x => r(x, 6 + bob, 3, 2, L.brille)); } }
  // Arme
  if (side) drawArmSide(g, pal, -cyc, bob); else { drawArmFront(g, pal, 3, cyc, bob, up, L); drawArmFront(g, pal, 12, -cyc, bob, up, L); }
}

// Weiblich wirkende Figuren bekommen Wimpern (aus der Frisur abgeleitet, Ausnahmen per Liste)
const WIMPERN = new Set(['pigtails', 'bob', 'curlyLong', 'bun']);
const MAENNLICH = new Set(['vega', 'u2benito']);

const alt = A.charSheet;
A.charSheet = function (L) {
  if (!L || L.v2 || AUS || !L.style || !FRISUR[L.style]) return alt(L);
  if (L.lash === undefined) { const sp = Object.create(L); sp.lash = WIMPERN.has(L.style); return A.sheetWith(sp, drawNpc); }
  return A.sheetWith(L, drawNpc);
};
A.getChar = k => A.chars[k] || (A.chars[k] = A.charSheet(A.LOOKS[k]));
A.drawNpc = drawNpc;
})();
