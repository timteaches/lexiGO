/* =====================================================================
   LX.Art (Teil 10, neu in 2.8) – Helden: Pedro und Sofía neu gezeichnet.
   Wie bisher alles im Code, aber mit Pixelrastern (Buchstaben = Palettenfarben) und einem Gangzyklus.
     Rahmen 16×24, Blick unten/links/oben (rechts = gespiegelt), höchstens 16 Farben je Figur.
     Blatt: 64 Breit, 4 Posen je Zeile. Zeilen 0–3 (Pose 0–3) wie früher, damit alle alten Bildnummern gelten:
       Pose 0 Stand · 1 Kontakt A · 2 Kontakt B · 3 Atmen   (Bildnummer = Richtung*4 + Pose, Richtung 0 unten · 1 links · 2 rechts · 3 oben)
     Weitere Zeilen (neu): Pose 4–9 Gangphasen, 10 Blinzeln, 11 Blinzeln beim Atmen
       Bildnummer = (Pose>>2)*16 + Richtung*4 + (Pose&3)
   Die übrigen Figuren (NPCs) bleiben bis zur Freigabe bei der alten Zeichnung (A.charSheet in grafik-welt.js).
   ===================================================================== */
(function () {
const A = LX.Art; if (!A || !A.LOOKS) return;
const { cv, outline } = A;
const OUT = '#2b1d1f', BLUSH = '#f0907a';

/* ---------- Stellschrauben ---------- */
const GANG = {
  bild: [1, 4, 5, 6, 2, 7, 8, 9],      // Posen des Gangzyklus (Phasen 0, 1/8, … 7/8)
  tempo: 16,                            // Bilder pro Sekunde (8 Bilder = 2 Schritte → 4 Schritte je Sekunde)
  schritt: 3,                           // Schrittweite von der Mitte (Seitenansicht) in Pixel
  hub: 2,                               // Höhe des Schwungbeins in Pixel
  armSchwung: 2,                        // Armausschlag in Pixel
  wippen: [1, 1, 0, 0, 1, 1, 0, 0],     // Körper tiefer (1) oder oben (0) je Gangphase
  // Ruhe: [Pose, zusätzliche Millisekunden]; Pose 10/11 = Blinzeln
  ruhe: [[0, 1100], [3, 500], [0, 700], [3, 600], [10, 0], [0, 1200], [3, 500], [11, 0]]
};
A.GANG = GANG;

/* ---------- Farben: aus LOOKS, dazu neue Felder ---------- */
Object.assign(A.LOOKS.pedro, { v2: true, hair: '#5a3825', hairL: '#8c5d3a', white: '#eaf4ff', accent: '#eaf4ff', sole: '#eaf4ff', cuff: 'w', bag: '#e8a33d', bagS: '#b97a22' });
Object.assign(A.LOOKS.sofia, { v2: true, hair: '#4b2f24', hairL: '#7c503b', white: '#f6f2ea', accent: '#ffd34d', cuff: 'y', cuffP: '#7fa8de' });
function palOf(L) {
  return { o: OUT, E: OUT, s: L.skin, t: L.skinS, b: BLUSH, h: L.hair, i: L.hairL, c: L.shirt, d: L.shirtS, l: L.shirtL, w: L.white,
    p: L.pants, q: L.pantsS, f: L.shoe, g: L.shoeS, z: L.sole || L.shoeS, P: L.cuffP, W: L.white, y: L.accent, a: L.bag, e: L.bagS };
}

/* ---------- Pixelraster zeichnen (Buchstaben → Farben, '.' = leer, 'E' = Auge) ---------- */
function paint(g, rows, y0, pal, dy, dx, blink) {
  rows.forEach((row, i) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x]; if (ch === '.' || ch === ' ') continue;
      let c = pal[ch]; if (!c) continue;
      if (blink && ((ch === 'E' && i > 0 && rows[i - 1][x] === 'E') || ch === 'W')) c = pal.s;     // Lid zu: Glanz und obere Augenzeile verschwinden
      g.fillStyle = c; g.fillRect(x + (dx || 0), y0 + i + (dy || 0), 1, 1);
    }
  });
}
const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };

/* ---------- Köpfe: Zeile 1 bis 11 ---------- */
// R(x0, 'text') füllt eine 16er-Zeile ab Spalte x0 auf; RR(a, 'text', b, 'text') setzt links und rechts je ein Stück
const R = (x0, t) => ('.'.repeat(x0) + t + '.'.repeat(16)).slice(0, 16);
const RR = (x1, t1, x2, t2) => { const r = '.'.repeat(16).split(''); [[x1, t1], [x2, t2]].forEach(([x, t]) => { for (let i = 0; i < t.length; i++) r[x + i] = t[i]; }); return r.join(''); };
const Z = (c, n) => c.repeat(n);
const HEAD = {
  pedro: {
    down: [
      R(4, 'hh.hhh.hh'), R(3, 'hihhhhihhh'), R(2, 'hhiihhhhihhh'), R(2, 'hihhhhhhhhih'),
      R(2, 'hhhsshhhshhh'), R(2, 'hh' + 'sttsstts' + 'hh'),
      R(3, 'ssWEssWEss'), R(2, 'sssEEssEEsss'), R(2, 'tsbssssssbst'), R(3, 'ssssttssss'), R(4, Z('s', 8))
    ],
    left: [
      R(6, 'hh.hhh'), R(4, 'hhihhhihhh'), R(3, 'hhihhhhhihh'), R(3, 'hihhhhhhhih'),
      R(3, 'hhhshhhihhh'), R(3, 'sshhhhhhhhh'),
      R(3, 'sEssstthhhh'), R(2, 'ssEssstthhhh'), R(3, 'ssbsssshhhh'), R(4, 'sssssshh'), R(5, Z('s', 6))
    ],
    up: [
      R(4, 'hh.hhh.hh'), R(3, 'hihhhhihhh'), R(2, 'hhiihhhhihhh'), R(2, 'hihhhhhhhhih'),
      R(2, 'hhhhhihhhhhh'), R(2, 'hhhhhhhhihhh'), R(2, 'hhhihhhhhhhh'), R(2, 'hshhhhhhhhsh'),
      R(2, 'hhhhhhihhhhh'), R(3, Z('h', 10)), R(4, Z('h', 8))
    ]
  },
  sofia: {
    down: [
      R(4, Z('h', 8)), R(3, 'hhhihhhhhh'), R(2, 'hhiihhhhhhhh'), R(3, 'h' + Z('y', 8) + 'h'),
      R(2, 'hhhsshhshhhh'), R(2, 'hh' + 'sttsstts' + 'hh'),
      R(1, 'hhhoWEssWEohhh'), R(2, 'hhsEEssEEshh'), R(2, 'hhbssssssbhh'), R(2, 'hh' + 'sssttsss' + 'hh'), R(3, 'hh' + Z('s', 6) + 'hh')
    ],
    left: [
      R(6, Z('h', 6)), R(4, 'hhhihhhhhh'), R(3, 'hhiihhhhhhh'), R(3, Z('y', 8) + 'hhh'),
      R(3, 'hhhshhhhhhh'), R(3, 'sshhhhhhhhh'),
      R(3, 'sEssstthhhh'), R(2, 'ssEssstthhhh'), R(3, 'ssbsssshhhh'), R(4, 'sssssshhh'), R(5, Z('s', 6))
    ],
    up: [
      R(4, Z('h', 8)), R(3, 'hhhihhhhhh'), R(2, 'hhiihhhhhhhh'), R(3, 'h' + Z('y', 8) + 'h'),
      R(2, 'hhhhhihhhhhh'), R(2, 'hhhhhhhhihhh'), R(2, 'hhhihhhhhhhh'), R(2, Z('h', 12)),
      R(2, 'hhhhhhihhhhh'), R(3, Z('h', 10)), R(4, Z('h', 8))
    ]
  }
};
/* lange Haare (Sofía) hängen über Schultern und Rücken: eigene Raster ab Zeile 12 */
const HAIR_LOW = {
  sofia: {
    down: [RR(1, 'hh', 13, 'hh'), RR(1, 'hi', 13, 'ih'), RR(1, 'hh', 13, 'hh'), RR(1, 'hhh', 12, 'hhh'), RR(1, 'hhh', 12, 'hhh'), RR(2, 'hh', 12, 'hh')],
    left: [R(10, 'hhh'), R(10, 'hih'), R(11, 'hhh'), R(11, 'hhh'), R(10, 'hhhh'), R(11, 'hh')],
    up:   [R(2, Z('h', 12)), R(2, 'hhhihhhhhhhh'), R(2, 'hhhhhhhhihhh'), R(2, 'hhihhhhhhhhh'), R(3, 'hh.hhhh.hh'), R(0, '')]
  }
};

/* ---------- Oberkörper: Zeile 12 bis 17 ---------- */
const TORSO = {
  pedro: {   // blaue Jacke mit Reißverschluss, weißer Kragen
    down: [R(4, 'lcwttwcd'), R(4, 'lccwdccd'), R(4, 'lcccdccd'), R(4, 'lcccdccd'), R(4, 'lddcdcdd'), R(4, 'cddddddd')],
    left: [R(5, 'lwcccd'), R(5, 'lcdccd'), R(5, 'lcdccd'), R(5, 'lcdccd'), R(5, 'lddccd'), R(5, 'cddddd')],
    up:   [R(4, 'lcccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'cddddddd')]
  },
  sofia: {   // orange Shirt, weißer Kragen, gelber Streifen
    down: [R(4, 'lcwttwcd'), R(4, 'lccwwccd'), R(4, 'lccccccd'), R(4, 'lyyyyyyd'), R(4, 'lccccccd'), R(4, 'cddddddd')],
    left: [R(5, 'lwcccd'), R(5, 'lccccd'), R(5, 'lccccd'), R(5, 'lyyyyd'), R(5, 'lccccd'), R(5, 'cddddd')],
    up:   [R(4, 'lcccccd'), R(4, 'lccccccd'), R(4, 'lccccccd'), R(4, 'lyyyyyyd'), R(4, 'lccccccd'), R(4, 'cddddddd')]
  }
};
/* Rucksack: vorn zwei Träger, hinten die Tasche, seitlich am Rücken */
const BAG = {
  down: [R(5, 'e....e'), R(5, 'e....e'), R(5, 'e....e'), R(5, 'e....e'), R(5, 'e....e')],
  up:   [R(4, 'e.....e.'), R(4, 'aaaaaaaa'), R(4, 'aeaaaaea'), R(4, 'aaaaaaaa'), R(4, 'aaeeeeaa'), R(4, 'eeeeeeee')],
  left: [R(10, 'aa'), R(9, 'aaaa'), R(9, 'aaea'), R(9, 'aaaa'), R(9, 'aaaa'), R(10, 'eeee')]
};

/* ---------- Gangzyklus ---------- */
const frac = v => v - Math.floor(v);
// Zustand eines Beins in der Phase u (0 = Fersenkontakt vorn)
function bein(u) {
  u = frac(u);
  if (u < 0.5) return { fwd: 1 - 4 * u, lift: 0 };
  const s = (u - 0.5) * 2; return { fwd: -1 + 2 * s, lift: Math.sin(Math.PI * s) };
}
// Pose → Gangphase 0..1 (oder null)
const PHASE_POSE = { 1: 0, 4: 1 / 8, 5: 2 / 8, 6: 3 / 8, 2: 0.5, 7: 5 / 8, 8: 6 / 8, 9: 7 / 8 };

function drawLegsFront(g, pal, ph, bob, up) {
  const a = ph === null ? { fwd: 0, lift: 0 } : bein(ph), b = ph === null ? { fwd: 0, lift: 0 } : bein(ph + 0.5);
  const L = (st, x0) => {
    const lift = Math.round(Math.max(st.lift * GANG.hub, st.fwd < -0.35 && st.lift === 0 ? 1 : 0));
    const top = 17, foot = 21 - lift;                              // Hose bis Zeile foot-1
    for (let y = top; y < foot; y++) {
      const cuff = pal.P && y === foot - 1;
      px(g, x0, y, cuff ? pal.P : pal.p); px(g, x0 + 1, y, cuff ? pal.P : pal.p); px(g, x0 + 2, y, pal.q);
    }
    const sx = x0 - (x0 < 8 ? 1 : 0);                              // Schuh nach außen
    for (let x = 0; x < 4; x++) { px(g, sx + x, foot, pal.f); px(g, sx + x, foot + 1, pal.z); }
    if (!up) { px(g, sx + (x0 < 8 ? 0 : 3), foot, pal.f); px(g, sx + 1 + (x0 < 8 ? 1 : 0), foot, pal.W); }   // Schnürsenkel
  };
  L(a, 5); L(b, 8);
}
/* Seitenansicht: acht Beinbilder (Blick nach links, Spitze links). Zeile 17 bis 22. 'p' vorderes Bein, 'f' Schuh, 'g' Sohle.
   Das hintere Bein ist das Beinbild eine halbe Runde weiter, dunkel eingefärbt. */
const BEIN = [
  /* 0 Fersenkontakt vorn  */ [R(6, 'ppq'), R(5, 'ppq'), R(4, 'ppq'), R(3, 'ppq'), R(2, 'ffff'), R(2, 'gggg')],
  /* 1 Fuß flach, etwas vorn */ [R(6, 'ppq'), R(6, 'ppq'), R(5, 'ppq'), R(5, 'ppq'), R(4, 'ffff'), R(4, 'gggg')],
  /* 2 Mitte, senkrecht     */ [R(6, 'ppq'), R(6, 'ppq'), R(6, 'ppq'), R(6, 'ppq'), R(5, 'ffff'), R(5, 'gggg')],
  /* 3 hinten, Ferse löst sich */ [R(6, 'ppq'), R(6, 'ppq'), R(7, 'ppq'), R(7, 'ppq'), R(6, 'ffff'), R(6, 'gggg')],
  /* 4 Abdruck, Ferse oben  */ [R(6, 'ppq'), R(7, 'ppq'), R(8, 'ppq'), R(9, 'ppq'), R(10, 'fg'), R(8, 'fggg')],
  /* 5 Bein hebt, Knie vor  */ [R(6, 'ppq'), R(5, 'ppq'), R(5, 'ppq'), R(7, 'ppq'), R(8, 'ffff'), R(8, 'gggg')],
  /* 6 Schwung unter dem Körper */ [R(6, 'ppq'), R(5, 'ppq'), R(5, 'ppq'), R(5, 'ffff'), R(5, 'gggg'), R(0, '')],
  /* 7 Bein streckt nach vorn */ [R(6, 'ppq'), R(5, 'ppq'), R(4, 'ppq'), R(3, 'ppq'), R(2, 'ffff'), R(2, 'gggg')]
];
function drawLegsSide(g, pal, ph, bob) {
  const k = ph === null ? 2 : Math.round(ph * 8) % 8;
  const far = ph === null ? 2 : (k + 4) % 8;
  const paintFar = rows => paint(g, rows.map(r => r.replace(/[pq]/g, 'q').replace(/[fg]/g, 'g')), 17, pal);
  const nah = BEIN[k].map((r, i) => r.replace(/g/g, 'z')).map((r, i) => (pal.P && i === 3 && r.indexOf('ppq') >= 0) ? r.replace('ppq', 'PPq') : r);
  paintFar(BEIN[far]); paint(g, nah, 17, pal);
}

function drawArmFront(g, pal, x0, sw, bob, up, L) {
  const top = 13 + bob;
  px(g, x0, top, pal.c); px(g, x0, top + 1, pal.d); px(g, x0, top + 2, pal[(L && L.cuff) || 'd']);     // Ärmel mit Manschette
  const len = 1 + Math.round(sw + 0.4), y0 = top + 3;
  for (let k = 0; k < Math.max(1, len); k++) px(g, x0, y0 + k, k === Math.max(1, len) - 1 ? pal.t : pal.s);
}
function drawArmSide(g, pal, sw, bob) {
  const sx = 7, sy = 13 + bob, hx = Math.round(sx - sw * GANG.armSchwung * 1.3), hy = sy + 4 - (Math.abs(sw) > 0.6 ? 1 : 0);
  for (let y = sy; y <= hy; y++) {
    const t = (y - sy) / Math.max(1, hy - sy), cx = Math.round(sx + (hx - sx) * t);
    if (y <= sy + 1) { px(g, cx, y, pal.c); px(g, cx + 1, y, pal.d); }
    else if (y === hy) { px(g, cx, y, pal.t); px(g, cx + 1, y, pal.t); }
    else { px(g, cx, y, pal.s); px(g, cx + 1, y, pal.t); }
  }
}

/* ---------- Eine Pose zeichnen ---------- */
function drawHero(g, L, dir, pose) {
  const pal = palOf(L), H = HEAD[L === A.LOOKS.pedro ? 'pedro' : 'sofia'], name = L === A.LOOKS.pedro ? 'pedro' : 'sofia';
  const ph = PHASE_POSE[pose] === undefined ? null : PHASE_POSE[pose];
  const gi = ph === null ? -1 : Math.round(ph * 8) % 8;
  const bob = ph !== null ? GANG.wippen[gi] : (pose === 3 || pose === 11 ? 1 : 0);
  const blink = pose === 10 || pose === 11;
  const side = dir === 'left', up = dir === 'up';
  const cyc = ph === null ? 0 : Math.cos(2 * Math.PI * ph);
  // Beine
  if (side) drawLegsSide(g, pal, ph, bob); else drawLegsFront(g, pal, ph, bob, up);
  // Hintere Teile (Tasche seitlich)
  if (side && L.bag) paint(g, BAG.left, 12, pal, bob);
  // Oberkörper
  paint(g, TORSO[name][dir], 12, pal, bob);
  if (L.bag) { if (up) paint(g, BAG.up, 12, pal, bob); else if (!side) paint(g, BAG.down, 12, pal, bob); }
  // Kopf
  paint(g, H[dir], 1, pal, bob, 0, blink);
  if (HAIR_LOW[name]) paint(g, HAIR_LOW[name][dir], 12, pal, bob);
  // Arme
  if (side) drawArmSide(g, pal, -cyc, bob);
  else { drawArmFront(g, pal, 3, cyc, bob, up, L); drawArmFront(g, pal, 12, -cyc, bob, up, L); }
}

/* ---------- Blatt: 64 breit, 3 Zeilengruppen (je 4 Richtungen × 24), 4 Posen pro Zeile ---------- */
// Schnelle Zeichenfläche: dieselbe Schnittstelle wie ein Canvas (fillStyle, fillRect), schreibt aber direkt in einen Pixelspeicher.
// Die Zeichenfunktionen malen in einen 16×24-Rahmen; zelle() wählt Rahmen und Spiegelung.
const FARBE = new Map();
function farbe(h) { let v = FARBE.get(h); if (!v) { const n = parseInt(h.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; FARBE.set(h, v); } return v; }
class Puffer {
  constructor(W, H) { this.W = W; this.H = H; this.d = new Uint8ClampedArray(W * H * 4); this.c = [0, 0, 0]; this.fx = 0; this.fy = 0; this.sp = false; }
  set fillStyle(h) { this.c = farbe(h); }
  zelle(fx, fy, spiegeln) { this.fx = fx; this.fy = fy; this.sp = spiegeln; }
  fillRect(x, y, w, h) {
    const c = this.c, d = this.d, W = this.W;
    for (let j = 0; j < h; j++) { const ly = y + j; if (ly < 0 || ly > 23) continue;
      for (let i = 0; i < w; i++) { const lx = x + i; if (lx < 0 || lx > 15) continue;
        const o = ((this.fy + ly) * W + this.fx + (this.sp ? 15 - lx : lx)) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } }
  }
}
// Umriss je 16×24-Rahmen in einem Durchgang (nichts läuft in den Nachbarrahmen)
function outlineCells(d, W, H, col) {
  const [r, gg, b] = farbe(col), out = [];
  for (let cy = 0; cy < H; cy += 24) for (let cx = 0; cx < W; cx += 16) {
    const a = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 24 && d[((cy + y) * W + cx + x) * 4 + 3] > 40;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++)
      if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) out.push(((cy + y) * W + cx + x) * 4);
  }
  out.forEach(i => { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; });
}
// Auf höchstens 16 Farben bringen: die zwei ähnlichsten (außer Umriss) verschmelzen, die seltenere geht in die häufigere auf
function limit16(d, keep) {
  const cnt = new Map();
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; cnt.set(k, (cnt.get(k) || 0) + 1); }
  if (cnt.size <= 16) return cnt.size;
  const map = new Map(), dist = (a, b) => { const dr = (a >> 16) - (b >> 16), dg = ((a >> 8) & 255) - ((b >> 8) & 255), db = (a & 255) - (b & 255); return dr * dr * 0.3 + dg * dg * 0.55 + db * db * 0.15; };
  while (cnt.size > 16) {
    let best = null; const ks = [...cnt.keys()].filter(k => k !== keep);
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const dd = dist(ks[i], ks[j]); if (!best || dd < best[0]) best = [dd, ks[i], ks[j]]; }
    const [, x, y] = best, [from, to] = cnt.get(x) < cnt.get(y) ? [x, y] : [y, x];
    cnt.set(to, cnt.get(to) + cnt.get(from)); cnt.delete(from); map.set(from, to);
    map.forEach((v, k) => { if (v === from) map.set(k, to); });
  }
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2], m = map.get(k); if (m !== undefined) { d[i] = m >> 16; d[i + 1] = (m >> 8) & 255; d[i + 2] = m & 255; } }
  return cnt.size;
}
function sheetWith(L, zeichne) {
  const W = 64, H = 96 * 3, buf = new Puffer(W, H);
  ['down', 'left', 'right', 'up'].forEach((d, ri) => {
    for (let pose = 0; pose < 12; pose++) {
      buf.zelle((pose & 3) * 16, (pose >> 2) * 96 + ri * 24, d === 'right');
      zeichne(buf, L, d === 'right' ? 'left' : d, pose);
    }
  });
  outlineCells(buf.d, W, H, OUT); limit16(buf.d, parseInt(OUT.slice(1), 16));
  const { c, g } = cv(W, H); g.putImageData(new ImageData(buf.d, W, H), 0, 0);
  return c;
}
function sheetHeld(L) { return sheetWith(L, drawHero); }
A.sheetHeld = sheetHeld; A.sheetWith = sheetWith;
A.drawHero = drawHero;

// Bildnummer einer Pose (auch für alte Figuren: Pose < 4 → alte Nummer)
A.bildNr = (ri, pose) => (pose >> 2) * 16 + ri * 4 + (pose & 3);

// Alte Funktion wrappen: Helden mit v2 bekommen das neue Blatt
// Körperhöhe (0 oben, 1 eine Zeile tiefer) einer Pose – für Kleidung (grafik-outfit.js)
A.poseBob = pose => PHASE_POSE[pose] !== undefined ? GANG.wippen[Math.round(PHASE_POSE[pose] * 8) % 8] : (pose === 3 || pose === 11 ? 1 : 0);

const alt = A.charSheet;
A.charSheet = function (L) { return L && L.v2 ? sheetHeld(L) : alt(L); };
A.getChar = k => A.chars[k] || (A.chars[k] = A.charSheet(A.LOOKS[k]));

/* ---------- Animationen: Gehen mit acht Bildern, Ruhe mit Atmen und Blinzeln ---------- */
const RICHTUNGEN = ['down', 'left', 'right', 'up'];
A.heldAnims = function (an, key, tex) {
  RICHTUNGEN.forEach((d, ri) => {
    [`${key}-walk-${d}`, `${key}-idle-${d}`].forEach(k => { if (an.exists(k)) an.remove(k); });
    an.create({ key: `${key}-walk-${d}`, frames: GANG.bild.map(p => ({ key: tex, frame: A.bildNr(ri, p) })), frameRate: GANG.tempo, repeat: -1 });
    an.create({ key: `${key}-idle-${d}`, frames: GANG.ruhe.map(([p, extra]) => ({ key: tex, frame: A.bildNr(ri, p), duration: extra })), frameRate: 10, repeat: -1 });
  });
};
// Alle Bilder der neuen Blätter an Phaser übergeben (die alte Registrierung kennt nur 16 Bilder je Figur)
A.heldTextur = function (scene, k) {
  const t = scene.textures.get('chr-' + k); if (!t || t.key === '__MISSING') return false;
  const n = (A.getChar(k).height / 24) * 4; if (n <= 16) return false;
  for (let i = 16; i < n; i++) if (!t.has(i)) t.add(i, 0, (i % 4) * 16, Math.floor(i / 4) * 24, 16, 24);
  A.heldAnims(scene.anims, k, 'chr-' + k); return true;
};
const regAlt = A.register;
A.register = function (scene, shadows) {
  regAlt.call(this, scene, shadows);
  Object.keys(A.LOOKS).forEach(k => A.heldTextur(scene, k));
};
A.H = { paint, px, R, RR, Z, palOf, drawLegsFront, drawLegsSide, drawArmFront, drawArmSide, GANG, PHASE_POSE, bein, OUT, HEAD, HAIR_LOW };
})();
