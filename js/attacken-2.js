/* =====================================================================
   LX.Attacken – Choreografien Unidad 1, Teil 2 (neu in 2.6): Ser-piente „Giftbiss“, Amigockel „Federsturm“
   Dazu die gemeinsamen Bewegungsbausteine A.BW (stoss, sprung, schweben, sturz) für alle weiteren Monster.
   ===================================================================== */
(function () {
const A = LX.Attacken, FX = LX.FX, STD = A.STD, CH = A.CH, hx = FX.hexInt;

/* ---------- Bewegungsbausteine: Schlüsselbilder des Angreifers, geben das Ende (ms) zurück ----------
   o: T (Ankunft/Treffer), rel (Start der Bewegung), duck (Zeit bis zum Ducken), back (Ausholen in Bildpunkten), L (Anteil der Strecke), halt (Hitstop), nach (Erholung), f (Bild beim Flug), vor (Bild beim Ausholen), h (Höhe) */
const BW = A.BW = {
  stoss(pl, c, o) { const s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * (o.L || 0.78), bk = (o.back || 6) * s, T = o.T, T2 = T + (o.halt || 80), rel = o.rel || T - 150;
    pl.a(0, 0, 0, 'base').a(o.duck || 170, -ux * bk * 0.45, 0, 'duck', 'out').a(rel - 30, -ux * bk, -uy * bk * 0.25, o.vor || 'duck', 'inout').a(T, ux * L, uy * L, o.f || 'streck', 'in').a(T2 + 40, ux * L, uy * L, o.f || 'streck', 'lin');
    if (o.kette) return T2 + 40; pl.a(T2 + (o.nach || 360) * 0.3, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T2 + (o.nach || 360), 0, 0, 'base', 'inout'); return T2 + (o.nach || 360); },
  sprung(pl, c, o) { const s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * (o.L || 0.8), bk = (o.back || 5) * s, T = o.T, T2 = T + (o.halt || 80), rel = o.rel || T - 330, hh = (o.h || 18) * s, mid = rel + (T - rel) * 0.5;
    pl.a(0, 0, 0, 'base').a(o.duck || 150, -ux * bk * 0.4, 0, 'duck', 'out').a(rel, -ux * bk, 0, 'duck', 'in').a(mid, ux * L * 0.5, uy * L * 0.5, 'streck', 'out', { h: hh }).a(T, ux * L, uy * L, o.f || 'streck', 'in', { h: 0 }).a(T2 + 40, ux * L, uy * L, o.f || 'streck', 'lin');
    if (o.kette) return T2 + 40; pl.a(T2 + (o.nach || 360) * 0.3, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T2 + (o.nach || 360), 0, 0, 'base', 'inout'); return T2 + (o.nach || 360); },
  schweben(pl, c, o) { const s = c.s, ux = c.ux, uy = c.uy, hh = (o.h || 16) * s, T = o.T, T2 = T + (o.halt || 80), push = (o.push || 4) * s;
    pl.a(0, 0, 0, 'base').a(o.rel || 260, 0, 0, 'glow', 'out', { h: hh }).a(T - 60, -ux * push * 0.5, 0, 'glow', 'inout', { h: hh + s * 2 }).a(T, ux * push, uy * push, 'streck', 'in', { h: hh }).a(T2 + 60, ux * push, uy * push, 'streck', 'lin', { h: hh })
      .a(T2 + (o.nach || 380), 0, 0, 'base', 'inout', { h: 0 }); return T2 + (o.nach || 380); },
  sturz(pl, c, o) { const s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * (o.L || 0.8), hh = (o.h || 22) * s, T = o.T, T2 = T + (o.halt || 80), rel = o.rel || 300;
    pl.a(0, 0, 0, 'base').a(rel, -ux * 3 * s, 0, 'glow', 'out', { h: hh }).a(T - 150, -ux * 4 * s, 0, 'glow', 'inout', { h: hh + 2 * s }).a(T, ux * L, uy * L, 'streck', 'in', { h: 0 }).a(T2 + 40, ux * L, uy * L, 'streck', 'lin');
    if (o.kette) return T2 + 40; pl.a(T2 + (o.nach || 380) * 0.35, ux * L * 0.75, uy * L * 0.75, 'base', 'out').a(T2 + (o.nach || 380), 0, 0, 'base', 'inout'); return T2 + (o.nach || 380); }
};
// Staubwolke auf dem Boden (Pal: dunkel, mittel, hell)
A.staub = (pl, c, x, y, t0, o) => { o = o || {}; return pl.sp('rauch', { pal: o.pal || ['#a39478', '#cdbf9e', '#efe6cc'], r: o.r || 12, seed: o.seed || 1 }, t0, t0 + (o.dauer || 420), { x, y: y - (o.hoch || 6) * c.s }, o.b || null, { d: o.d || 2.8, sc: o.sc || 0.9, sc1: 1.4, e: 'out', fout: 160 }); };

/* ---------- Ser-piente: „Giftbiss“ – einrollen, züngeln, vorschnellen, zubeißen; Stufe 3: beide Köpfe ---------- */
const SER = {
  1: { T: 660, stopp: 90, wack: 2, zoom: 1.03, ringe: 1, tropfen: 10, r: 20 },
  2: { T: 700, stopp: 100, wack: 3, zoom: 1.045, ringe: 2, tropfen: 16, r: 22, zwei: true },
  3: { T: 740, stopp: 110, wack: 4, zoom: 1.06, ringe: 3, tropfen: 24, r: 24, zwei: true, doppel: true }
};
function giftbiss(pl, c, n) {
  const Q = SER[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, kopf = c.am(0.1, 0.26), RO = '#e8443a', DK = '#2a2438', CR = '#f1d9b5', GF = '#9fc24a', L = c.lunge * 0.82;
  // 1 Vorbereitung: einrollen, Bänder ziehen sich zusammen, Flecken sammeln sich am Kopf, Zunge züngelt
  pl.a(0, 0, 0, 'base').a(170, -ux * 2 * s, 0, 'duck', 'out').a(T - 220, -ux * 5 * s, -uy * s, 'duck', 'inout').a(T - 70, -ux * 9 * s, 0, 'duck', 'in').a(T - 8, ux * L, uy * L, 'lang', 'in').a(T2 + 50, ux * L, uy * L, 'lang', 'lin');
  STD.sigil(pl, c, 0, T - 60, RO, 22 + n * 3);
  pl.sp('ring', { col: RO, r: 34, squash: 0.45, th: 3 }, 50, T - 70, { x: c.fuss.x, y: c.fuss.y - 2 * s }, null, { sc: 1.25, sc1: 0.5, e: 'in', d: 2.7, fin: 100, fout: 80 });
  pl.dim(0, T + 40, 0.16 + n * 0.04, 300, 300);
  pl.sammeln({ x: kopf.x, y: kopf.y, t0: 40, n: 8 + n * 4, r0: 18, r1: 32, cols: [0xe8443a, 0x2a2438, 0xf1d9b5], life: [180, 300], streu: T - 280, seed: 12 });
  [240, 400].forEach((t, i) => pl.teile({ x: kopf.x, y: kopf.y, t0: t, n: 5, ang: ux > 0 ? [-18, 18] : [162, 198], spd: [50, 110], g: 0, life: [90, 150], cols: [RO, '#ffffff'], gr: [1, 1], hor: true, len: 4, seed: 3 + i, d: 7.5 }));
  // 2 Ausführung: Nachbilder, Staubspur
  pl.geist('a', T - 70, T + 10, { tint: hx(RO), a: 0.38, leben: 190 });
  pl.spur({ a: { x: c.fuss.x, y: c.fuss.y - 2 * s }, b: { x: c.fuss.x + ux * L, y: c.fuss.y + uy * L - 2 * s }, t0: T - 70, t1: T, n: 9, cols: [0xe8443a, 0x2a2438, 0xf1d9b5], v: 30, vy0: -15, g: 160, gr: [1, 2], life: [160, 280], streu: 10, seed: 14 });
  const biss = (tt, off, sz) => pl.sp('biss', { col: RO, r: sz || Q.r, n: 8 }, tt - 200, tt + 200, { x: ziel.x, y: ziel.y + off * s }, null, { d: 8.4 });
  biss(T, Q.doppel ? -9 : 0); if (Q.doppel) biss(T + 30, 9, Q.r - 4);
  // 3 Treffer
  pl.hit(T); const e1 = pl.reaktion(T, ST, 0.9 + n * 0.15, { rueck: 8 + n * 2, flackern: [0xffffff, 0xf1d9b5], ende: !Q.zwei });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', RO, ziel, { n: 18 + n * 4, r: 55 + n * 10, seed: 3 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.4);
  const nach = (tt, st) => {
    pl.sp('stern', { col: '#f1d9b5', r: 10 + n * 2, n: 5 }, tt, tt + 220, ziel, null, { d: 8.5, sc: 1.2 });
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: [RO, DK, CR][k % 3], r: 28 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#e8443a', 16 + n * 5);
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: Q.tropfen, cols: [hx(GF), 0xd8e8a0, 0x7ea23a], spd: [110, 260], g: 520, life: [380, 720], gr: [2, 3], gEnde: 1, fout: 0.25, seed: 31 + st });
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 10 + n * 3, cols: [hx(RO), hx(DK), hx(CR)], spd: [140, 300], g: 420, life: [320, 560], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 33 + st });
    pl.wackeln(tt, 220 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  nach(T2, 0);
  let ende = e1;
  if (Q.zwei) {   // zweiter Biss: zurückziehen, noch einmal vorschnellen
    const T3 = T2 + 340;
    pl.a(T2 + 120, ux * L * 0.5, uy * L * 0.5, 'duck', 'out').a(T3 - 10, ux * L, uy * L, 'lang', 'in').a(T3 + 90, ux * L, uy * L, 'lang', 'lin');
    pl.geist('a', T3 - 70, T3, { tint: hx(RO), a: 0.35, leben: 160 });
    biss(T3, 0, Q.r - 2); pl.hit(T3); ende = pl.reaktion(T3, 60, 0.8 + n * 0.1, { rueck: 6 + n * 2, flackern: [0xffffff, 0xf1d9b5] });
    pl.blitz(T3, T3 + 50, 0xffffff, 0.3); nach(T3 + 60, 1); ende = Math.max(ende, T3 + 440);
    pl.a(T3 + 200, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T3 + 450, 0, 0, 'base', 'inout');
  } else pl.a(T2 + 90, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T2 + 420, 0, 0, 'base', 'inout');
  return Math.max(ende, T2 + 420);
}
CH.mon_serpiente = { 1: (pl, c) => giftbiss(pl, c, 1), 2: (pl, c) => giftbiss(pl, c, 2), 3: (pl, c) => giftbiss(pl, c, 3) };

/* ---------- Amigockel: „Federsturm“ – Anlauf mit wehendem Schal, Schnabelstoß, Federregen; Stufe 3: Sprung und Stampfer ---------- */
const AMI = {
  1: { T: 640, stopp: 80, feder: 8, ringe: 1, wack: 2, zoom: 1.03 },
  2: { T: 680, stopp: 90, feder: 14, ringe: 2, wack: 3, zoom: 1.045, zwei: true },
  3: { T: 820, stopp: 110, feder: 22, ringe: 3, wack: 5, zoom: 1.06, sprung: true, funken: 20 }
};
function federsturm(pl, c, n) {
  const Q = AMI[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = { x: c.fuss.x, y: c.fuss.y }, L = c.lunge * 0.8, RO = '#d94f3a', BL = '#2d63b3', OR = '#e8943a', CR = '#f4e2c0', GO = '#ffd23f';
  const FED = [[BL, OR], [RO, CR], ['#4f78b8', GO], [OR, CR]];
  // 1 Vorbereitung: Scharren, Staub, Bodenzeichen, Schal flattert
  let ende;
  if (Q.sprung) ende = BW.sprung(pl, c, { T, halt: ST, rel: T - 380, h: 26, L: 0.82, nach: 460 }); else ende = BW.stoss(pl, c, { T, halt: ST, rel: T - 200, L: 0.82, back: 7, nach: 360, kette: Q.zwei });
  STD.sigil(pl, c, 0, T - 80, RO, 22 + n * 3);
  pl.dim(0, T + 40, 0.14 + n * 0.03, 280, 300);
  [160, 300].forEach((t, i) => A.staub(pl, c, fuss.x - ux * 6 * s, fuss.y, t, { r: 11 + n, seed: 2 + i, dauer: 380, sc: 0.8 }));
  pl.teile({ x: fuss.x - ux * 4 * s, y: fuss.y - 3 * s, t0: 170, n: 8, ang: ux > 0 ? [180, 215] : [-35, 0], spd: [90, 180], g: 420, life: [200, 380], cols: ['#d8ccb0', '#a39478', '#efe6cc'], gr: [1, 2], seed: 5 });
  pl.sammeln({ x: c.am(0.3, 0.45).x, y: c.am(0.3, 0.45).y, t0: 60, n: 8 + n * 3, r0: 16, r1: 28, cols: [0xffd23f, 0xe8943a, 0xffffff], life: [160, 280], streu: T - 300, squash: 0.9, seed: 7, add: true });
  // 2 Ausführung: Nachbilder in Schalfarbe, Staubwolken hinter dem Lauf
  const lauf0 = T - (Q.sprung ? 330 : 200);
  pl.geist('a', lauf0 + 60, T, { tint: hx(RO), a: 0.38, leben: 200 });
  for (let k = 0; k < 4; k++) { const f = k / 3; A.staub(pl, c, fuss.x + ux * L * f * 0.75, fuss.y + uy * L * f * 0.75, lauf0 + 40 + k * 55, { r: 12 + n * 2, seed: 10 + k, dauer: 420, sc: 0.9, hoch: 4 }); }
  pl.teile({ x: fuss.x, y: fuss.y - 6 * s, t0: lauf0 + 30, n: 10 + n * 2, ang: ux > 0 ? [150, 210] : [-30, 30], spd: [80, 200], g: 80, life: [240, 440], cols: [hx(RO), 0xf4e2c0, hx(OR)], gr: [1, 2], hor: true, len: 3, seed: 9, d: 7.5 });
  // 3 Treffer
  pl.hit(T); pl.reaktion(T, ST, 0.95 + n * 0.12, { rueck: 9 + n * 2, flackern: [0xffffff, 0xfff0c8], ende: !Q.zwei });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', GO, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 5 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.42);
  const wirbel = (tt, anz, st) => {
    pl.sp('stern', { col: GO, r: 12 + n * 3, n: 5 }, tt, tt + 240, ziel, null, { d: 8.5, sc: 1.3 });
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? OR : GO, r: 28 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#e8943a', 16 + n * 5);
    const R = pl.R;   // fallende Federn: Sprites mit kippender Fläche
    for (let k = 0; k < anz; k++) { const pal = FED[k % FED.length], dx = (R() - 0.5) * 70 * s, a = { x: ziel.x + (R() - 0.5) * 18 * s, y: ziel.y - (R() * 16 + 4) * s }, b = { x: a.x + dx, y: a.y + (34 + R() * 34) * s };
      pl.sp('feder', { col: pal[0], col2: pal[1], h: 14 + (k % 3) * 3 }, tt + k * 14, tt + 640 + k * 24, a, b, { modus: 'schleife', fps: 9 + (k % 4), e: 'out', fout: 220, d: 8.2 }); }
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 14 + n * 4, cols: [hx(BL), hx(OR), hx(RO), 0xf4e2c0], spd: [140, 320], g: 300, life: [320, 620], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 31 + st });
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 8 + n * 2, cols: [0xffffff, hx(GO), 0xff9a3a], spd: [180, 380], g: 120, life: [200, 400], gr: [1, 2], add: true, seed: 33 + st });
    pl.wackeln(tt, 200 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  wirbel(T2, Q.feder, 0);
  if (Q.sprung) {   // Stampfer: Staubringe vom Aufprall, Funkenfontäne
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; A.staub(pl, c, ziel.x + Math.cos(a) * 26 * s, c.zfuss.y + Math.sin(a) * 9 * s, T2 + 30 + k * 18, { r: 12, seed: 20 + k, dauer: 480, sc: 0.9, hoch: 2 }); }
    pl.teile({ x: ziel.x, y: c.zfuss.y - 4 * s, t0: T2 + 20, n: Q.funken, ang: [-120, -60], spd: [160, 420], g: 640, life: [380, 780], cols: [0xffffff, hx(GO), 0xff9a3a], gr: [2, 3], gEnde: 1, add: true, seed: 41 });
    pl.impact(T2 + 100, 70, 'weiss', OR, ziel, { n: 26, r: 85, seed: 14, sc: 2 });
  }
  if (Q.zwei) {   // Flügelhieb hinterher
    const T3 = T2 + 300;
    pl.a(T2 + 90, ux * L * 0.75, uy * L * 0.75, 'duck', 'out').a(T3 - 10, ux * L, uy * L, 'streck', 'in').a(T3 + 100, ux * L, uy * L, 'streck', 'lin').a(T3 + 360, 0, 0, 'base', 'inout');
    pl.sp('sichel', { col: '#ffe9a8', h: 30, n: 6, dick: 5 }, T3 - 90, T3 + 140, { x: ziel.x - ux * 10 * s, y: ziel.y - 6 * s }, null, { fx: ux < 0, d: 8.3, sc: 1.2 });
    pl.hit(T3); const e2 = pl.reaktion(T3, 50, 0.8, { rueck: 7 + n * 2, flackern: [0xffffff, 0xfff0c8] });
    pl.blitz(T3, T3 + 40, 0xfff0c8, 0.3); wirbel(T3 + 50, 8, 1); ende = Math.max(ende, e2, T3 + 460);
  }
  return Math.max(ende, T2 + 700);
}
CH.mon_amigockel = { 1: (pl, c) => federsturm(pl, c, 1), 2: (pl, c) => federsturm(pl, c, 2), 3: (pl, c) => federsturm(pl, c, 3) };
})();
