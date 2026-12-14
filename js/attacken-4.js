/* =====================================================================
   LX.Attacken – Choreografien Unidad 2 (neu in 2.6): Casaki „Staubwedel“, Habitacióninja „Schattenschnitt“,
   Prepositum „Präpositionsblitz“, Hobbee „Stachelsturz“. (Erizír hat noch keine Bilder und nutzt die Standard-Attacke.)
   ===================================================================== */
(function () {
const A = LX.Attacken, FX = LX.FX, STD = A.STD, CH = A.CH, BW = A.BW, hx = FX.hexInt;

/* ---------- Casaki: „Staubwedel“ – Sprung mit dem Wedel, Hiebbogen, Staubwolken, blitzblanke Funken und Seifenblasen; Stufe 3: Stampfer mit Spritzwasser ---------- */
const CAS = {
  1: { T: 700, stopp: 80, hiebe: 1, ringe: 1, wack: 2, zoom: 1.03, staub: 16, blasen: 6, h: 20 },
  2: { T: 720, stopp: 90, hiebe: 2, ringe: 2, wack: 3, zoom: 1.045, staub: 24, blasen: 9, h: 24 },
  3: { T: 820, stopp: 110, hiebe: 2, ringe: 3, wack: 5, zoom: 1.06, staub: 22, blasen: 10, h: 30, stampf: true }
};
function staubwedel(pl, c, n) {
  const Q = CAS[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = c.fuss, L = c.lunge * 0.82, OR = '#e0782a', SE = '#9fd6f0', RA = ['#a39478', '#cdbf9e', '#efe6cc'];
  let ende = Q.stampf ? BW.sprung(pl, c, { T, halt: ST, rel: T - 380, h: Q.h, L: 0.82, nach: 460, kette: Q.hiebe > 1 }) : BW.sprung(pl, c, { T, halt: ST, rel: T - 340, h: Q.h, L: 0.82, nach: 400, kette: Q.hiebe > 1 });
  STD.sigil(pl, c, 0, T - 90, OR, 22 + n * 3);
  pl.dim(0, T + 40, 0.14 + n * 0.03, 280, 300);
  // 1 Vorbereitung: Staubkörner wirbeln zum Wedel, Staub unter den Füßen
  const hand = c.am(0.18, 0.42); pl.sammeln({ x: hand.x, y: hand.y, t0: 60, n: 8 + n * 3, r0: 16, r1: 30, cols: [0xefe6cc, 0xcdbf9e, 0xffffff], life: [160, 280], streu: T - 420, seed: 6 });
  [140, 300].forEach((t, i) => A.staub(pl, c, fuss.x - ux * 6 * s, fuss.y, t, { r: 10 + n, seed: 3 + i, dauer: 380, sc: 0.8 }));
  // 2 Ausführung
  pl.geist('a', T - 300, T - 10, { tint: hx(OR), a: 0.3, leben: 180 });
  const hieb = (tt, fy, gr) => pl.sp('sichel', { col: '#f0b070', h: 42 + gr * 3, n: 6, dick: 6, umriss: true }, tt - 110, tt + 160, { x: ziel.x - ux * 14 * s, y: ziel.y - 4 * s }, null, { fx: ux < 0, fy: !!fy, d: 8.3, sc: 1.15 });
  hieb(T, false, 0);
  // 3 Treffer
  pl.hit(T); pl.reaktion(T, ST, 0.9 + n * 0.14, { rueck: 8 + n * 2, flackern: [0xffffff, 0xefe6cc], ende: Q.hiebe < 2 });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', OR, ziel, { n: 18 + n * 4, r: 55 + n * 10, seed: 9 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.4);
  const nach = (tt, st) => {
    pl.sp('stern', { col: '#ffd9a0', r: 11 + n * 3, n: 5 }, tt, tt + 220, ziel, null, { d: 8.5, sc: 1.25 });
    for (let k = 0; k < 3 + n; k++) { const a = k / (3 + n) * Math.PI * 2 + st, d = (12 + (k % 2) * 8) * s; A.staub(pl, c, ziel.x + Math.cos(a) * d, ziel.y + Math.sin(a) * d * 0.7 + 6 * s, tt + k * 28, { r: 17 + n * 2, seed: 20 + k + st * 7, dauer: 560, sc: 1, hoch: 0, d: 8.2 }); }
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? '#efe6cc' : OR, r: 26 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#e0a060', 14 + n * 5);
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: Q.staub, cols: [0xa39478, 0xcdbf9e, 0xefe6cc, 0xffffff], spd: [100, 280], g: 200, life: [380, 720], gr: [2, 4], gEnde: 1, fout: 0.35, seed: 31 + st });
    const R = pl.R; for (let k = 0; k < 4 + n; k++) pl.sp('funkel', { col: k % 2 ? '#d8f4ff' : '#fff6c8', r: 4 + (k % 3) }, tt + 80 + k * 45, tt + 300 + k * 45, { x: ziel.x + (R() - 0.5) * 50 * s, y: ziel.y + (R() - 0.5) * 40 * s }, null, { add: true, d: 8.6 });
    for (let k = 0; k < Q.blasen; k++) { const a = { x: ziel.x + (R() - 0.5) * 44 * s, y: ziel.y + (R() * 20) * s }; pl.sp('ring', { col: SE, r: 4 + (k % 3), squash: 1, th: 1, umriss: true }, tt + 100 + k * 40, tt + 700 + k * 40, a, { x: a.x + (R() - 0.5) * 12 * s, y: a.y - (30 + R() * 22) * s }, { e: 'out', d: 8.2, fout: 240 }); }
    pl.wackeln(tt, 200 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  nach(T2, 0);
  if (Q.stampf) {   // Stufe 3: Stampfer – Staubring, Funkenfontäne, Spritzwasser
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; A.staub(pl, c, ziel.x + Math.cos(a) * 30 * s, c.zfuss.y + Math.sin(a) * 10 * s, T2 + 20 + k * 16, { r: 13, seed: 40 + k, dauer: 520, sc: 1, hoch: 2 }); }
    pl.teile({ x: ziel.x, y: c.zfuss.y - 4 * s, t0: T2 + 20, n: 18, ang: [-125, -55], spd: [160, 420], g: 640, life: [380, 760], cols: [0xffffff, hx(OR), 0xffd23f], gr: [2, 3], gEnde: 1, add: true, seed: 51 });
    pl.teile({ x: ziel.x, y: c.zfuss.y - 4 * s, t0: T2 + 40, n: 20, ang: [-130, -50], spd: [120, 320], g: 700, life: [420, 800], cols: [hx(SE), 0xd8f4ff, 0xffffff], gr: [2, 3], gEnde: 1, seed: 52 });
    pl.impact(T2 + 100, 70, 'weiss', OR, ziel, { n: 26, r: 85, seed: 15, sc: 2 });
  }
  if (Q.hiebe > 1) {
    const T3 = T2 + 300, ux2 = ux * L;
    pl.a(T2 + 80, ux2 * 0.85, uy * L * 0.85, 'duck', 'out', { h: 6 * s }).a(T3 - 10, ux2, uy * L, 'streck', 'in', { h: 0 }).a(T3 + 100, ux2, uy * L, 'streck', 'lin').a(T3 + 220, ux2 * 0.8, uy * L * 0.8, 'base', 'out').a(T3 + 500, 0, 0, 'base', 'inout');
    hieb(T3, true, 2); pl.hit(T3); const e2 = pl.reaktion(T3, 60, 0.85, { rueck: 7 + n * 2, flackern: [0xffffff, 0xefe6cc] });
    pl.blitz(T3, T3 + 40, 0xffffff, 0.3); nach(T3 + 60, 1); ende = Math.max(e2, T3 + 500);
  }
  return Math.max(ende, T2 + 700);
}
CH.mon_casaki = { 1: (pl, c) => staubwedel(pl, c, 1), 2: (pl, c) => staubwedel(pl, c, 2), 3: (pl, c) => staubwedel(pl, c, 3) };

/* ---------- Habitacióninja: „Schattenschnitt“ – Wurfsterne, Rauchwolke, Auftauchen hinter dem Ziel, Schnitte; Stufe 3: Schattenkopien ---------- */
const NIN = {
  1: { stern: 1, T: 720, stopp: 80, hiebe: 1, ringe: 1, wack: 2, zoom: 1.03 },
  2: { stern: 2, T: 760, stopp: 90, hiebe: 2, ringe: 2, wack: 3, zoom: 1.045 },
  3: { stern: 3, T: 820, stopp: 110, hiebe: 2, ringe: 3, wack: 5, zoom: 1.06, kopien: true }
};
function schattenschnitt(pl, c, n) {
  const Q = NIN[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = c.fuss, L = c.lunge * 0.84, RO = '#e2443c', DK = '#2a2438', RA = ['#4a4260', '#7a7298', '#b8b2d0'], hand = c.am(0.2, 0.38);
  const ax = fuss.x + ux * L, ay = fuss.y + uy * L;
  // 1 Vorbereitung: Ducken, Wurfstern-Wurf
  pl.a(0, 0, 0, 'base').a(150, -ux * 3 * s, 0, 'duck', 'out').a(230, -ux * 5 * s, 0, 'glow', 'inout');
  STD.sigil(pl, c, 0, 440, RO, 22 + n * 3);
  pl.dim(0, T + 60, 0.2 + n * 0.04, 260, 320);
  pl.sammeln({ x: hand.x, y: hand.y, t0: 40, n: 6 + n * 2, r0: 14, r1: 26, cols: [0xe2443c, 0x2a2438, 0xffffff], life: [140, 240], streu: 160, seed: 5 });
  for (let k = 0; k < Q.stern; k++) { const R = pl.R, t0 = 250 + k * 70, b = { x: ziel.x + (R() - 0.5) * 24 * s, y: ziel.y + (R() - 0.5) * 28 * s }, ta = t0 + 280;
    pl.sp('shuriken', { col: RO, r: 9 }, t0, ta, hand, b, { modus: 'schleife', fps: 20, e: 'in', d: 8.3, fout: 30 });
    pl.spur({ a: hand, b, t0, t1: ta, n: 6, cols: [0xe2443c, 0x2a2438, 0xffffff], v: 14, vy0: 0, g: 0, gr: [1, 1], life: [100, 180], streu: 4, seed: 12 + k });
    pl.sp('funkel', { col: '#fff6c8', r: 5 }, ta - 20, ta + 150, b, null, { add: true, d: 8.6 }); pl.z(ta, ux * 2 * s, 0, 'base', 'out').z(ta + 50, 0, 0, 'base', 'inout'); }
  // 2 Ausführung: Rauch, verschwinden, hinter dem Ziel auftauchen
  const tv = 250 + Q.stern * 70 + 40;
  pl.a(tv, -ux * 5 * s, 0, 'duck', 'in', { al: 1 }).a(tv + 50, -ux * 5 * s, 0, 'duck', 'lin', { al: 0 }).a(T - 70, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 0 }).a(T - 20, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 1 }).a(T2 + 40, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 1 });
  A.staub(pl, c, fuss.x - ux * 5 * s, fuss.y, tv + 10, { pal: RA, r: 15, seed: 4, dauer: 520, sc: 1, hoch: 8, d: 5.8 });
  A.staub(pl, c, ax, ay, T - 80, { pal: RA, r: 14, seed: 5, dauer: 520, sc: 1, hoch: 8, d: 5.8 });
  pl.spur({ a: { x: fuss.x, y: fuss.y - 14 * s }, b: { x: ax, y: ay - 14 * s }, t0: tv + 40, t1: T - 70, n: 8, cols: [0xe2443c, 0x2a2438], v: 10, vy0: 0, g: 0, gr: [2, 2], life: [180, 300], streu: 6, seed: 3 });
  if (Q.kopien) [[-1, 0], [1, 0]].forEach(([k], i) => { const px = { x: ziel.x - ux * (k < 0 ? 40 : 6) * s, y: c.zfuss.y + (k < 0 ? -12 : 14) * s };
    A.staub(pl, c, px.x, px.y, T - 110 - i * 20, { pal: RA, r: 11, seed: 8 + i, dauer: 440, sc: 1, hoch: 6, d: 5.8 });
    pl.add({ k: 'kl', t0: T - 70 - i * 20, t1: T + 220, a: px, b: px, f: 'streck', sc: 1, e: 'lin', tint: hx(DK), al: 0.55, fin: 30, fout: 140, d: 5.5, fx: i ? !(ux > 0) : ux > 0 }); });
  // 3 Treffer: Schnitte
  const hieb = (tt, fx, gr) => pl.sp('kratzer', { col: RO, r: 28 + n * 4 + gr, n: 3, frames: 6 }, tt - 60, tt + 300, { x: ziel.x, y: ziel.y }, null, { fx, d: 8.4 });
  hieb(T, ux < 0, 0); if (Q.kopien) hieb(T + 20, ux >= 0, 4);
  pl.hit(T); pl.reaktion(T, ST, 0.95 + n * 0.12, { rueck: 9 + n * 2, flackern: [0xffffff, 0xffc0b8], ende: Q.hiebe < 2 });
  pl.impact(T, ST - 10, 'dunkel', RO, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 10 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.4);
  const nach = (tt, st) => {
    pl.sp('stern', { col: '#ffb0a0', r: 11 + n * 3, n: 5 }, tt, tt + 220, ziel, null, { d: 8.5, sc: 1.25 });
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? DK : RO, r: 26 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#e2443c', 14 + n * 5);
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 12 + n * 5, cols: [hx(RO), hx(DK), 0xffffff, 0x7a7298], spd: [140, 340], g: 260, life: [300, 620], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 31 + st });
    pl.wackeln(tt, 200 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  nach(T2, 0);
  let ende = T2 + 520;
  if (Q.hiebe > 1) { const T3 = T2 + 260;
    pl.a(T3 - 10, ax - fuss.x - ux * 14 * s, ay - fuss.y, 'duck', 'in', { al: 1 }).a(T3 + 60, ax - fuss.x - ux * 14 * s, ay - fuss.y, 'streck', 'lin').a(T3 + 120, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 1 });
    hieb(T3, ux >= 0, 2); pl.hit(T3); ende = Math.max(pl.reaktion(T3, 60, 0.85, { rueck: 7 + n * 2, flackern: [0xffffff, 0xffc0b8] }), T3 + 480); pl.blitz(T3, T3 + 40, 0xffffff, 0.3); nach(T3 + 60, 1); }
  // 4 Rückzug im Rauch
  const tr = ende - 330; pl.a(tr, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 1 }).a(tr + 50, ax - fuss.x, ay - fuss.y, 'streck', 'lin', { al: 0 }).a(tr + 60, 0, 0, 'base', 'lin', { al: 0 }).a(tr + 130, 0, 0, 'base', 'out', { al: 1 });
  A.staub(pl, c, ax, ay, tr, { pal: RA, r: 14, seed: 6, dauer: 480, sc: 1, hoch: 8, d: 5.8 }); A.staub(pl, c, fuss.x, fuss.y, tr + 40, { pal: RA, r: 12, seed: 7, dauer: 420, sc: 1, hoch: 8, d: 5.8 });
  return Math.max(ende, tr + 520);
}
CH.mon_habitacioninja = { 1: (pl, c) => schattenschnitt(pl, c, 1), 2: (pl, c) => schattenschnitt(pl, c, 2), 3: (pl, c) => schattenschnitt(pl, c, 3) };

/* ---------- Prepositum: „Präpositionsblitz“ – schwebt, Runenkreis, Kristalle kreisen und stürzen, Blitze; Stufe 3: Himmelsblitze im Dunkeln ---------- */
const PRE = {
  1: { T: 780, stopp: 90, blitze: 1, krist: 5, ringe: 1, wack: 2, zoom: 1.035, dim: 0.28 },
  2: { T: 860, stopp: 100, blitze: 2, krist: 8, ringe: 2, wack: 3, zoom: 1.05, dim: 0.34 },
  3: { T: 960, stopp: 110, blitze: 3, krist: 12, ringe: 3, wack: 5, zoom: 1.06, dim: 0.42 }
};
function praeposblitz(pl, c, n) {
  const Q = PRE[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, VI = '#8f7ae6', LI = '#c9b8ff', DK = '#3b2f80', hh = 14 * s, mitte = { x: c.von.x, y: c.von.y - c.ah * 0.55 - hh }, B = c.B;
  BW.schweben(pl, c, { T, halt: ST, rel: 300, h: 14, push: 4, nach: 420 });
  STD.sigil(pl, c, 0, T - 40, VI, 30 + n * 4);
  pl.dim(0, T2 + 260, Q.dim, 340, 380);
  // 1 Vorbereitung: Kristalle erscheinen im Kreis, Funken sammeln sich
  pl.sammeln({ x: mitte.x, y: mitte.y, t0: 60, n: 10 + n * 4, r0: 20, r1: 38, cols: [0xc9b8ff, 0x8f7ae6, 0xffffff], life: [180, 300], streu: T - 400, squash: 0.8, seed: 7, add: true });
  const K = Q.krist; for (let k = 0; k < K; k++) { const a = k / K * Math.PI * 2 + 0.3, p = { x: mitte.x + Math.cos(a) * (30 + n * 4) * s, y: mitte.y + Math.sin(a) * (22 + n * 3) * s }, ts = 140 + k * (260 / K), tf = T - 160 + k * 8, R = pl.R, b = { x: ziel.x + (R() - 0.5) * 24 * s, y: ziel.y + (R() - 0.5) * 24 * s };
    pl.sp('kristall', { col: k % 3 ? VI : LI, h: 15 + (k % 3) * 3 }, ts, tf, p, p, { modus: 'schleife', fps: 8, d: k % 2 ? 5.4 : 5.9, fin: 80, fout: 40 });
    pl.sp('kristall', { col: k % 3 ? VI : LI, h: 15 + (k % 3) * 3 }, tf, tf + 150, p, b, { modus: 'schleife', fps: 12, e: 'in', d: 8.3, fout: 30 });
    pl.sp('funkel', { col: '#e6dcff', r: 3 }, ts, ts + 160, p, null, { add: true, d: 8.5 }); }
  // 2/3 Blitze: Direktblitz vom Körper und ab Stufe 2 Himmelsblitze
  const tb = T - 30;
  pl.bolt(tb, tb + 150, mitte, ziel, { col: hx(LI), dick: 2 + (n > 1 ? 1 : 0), zack: 6 + n, aeste: 1 + n, seed: 3 + n, wachs: 70, flimmer: 55, fout: 90 });
  pl.blitz(tb, tb + 60, 0xd8ccff, 0.3);
  pl.hit(T); pl.reaktion(T, ST, 0.95 + n * 0.14, { rueck: 9 + n * 2, flackern: [0xe6dcff, 0xc9b8ff] });
  pl.impact(T, ST - 10, 'dunkel', VI, ziel, { n: 22 + n * 4, r: 60 + n * 10, seed: 11 + n, sc: 2 });
  for (let k = 1; k < Q.blitze; k++) { const t0 = T2 + (k - 1) * 150, off = (k % 2 ? -1 : 1) * (16 + 10 * k) * s;
    pl.bolt(t0, t0 + 150, { x: ziel.x + off * 0.8 + ux * 10 * s, y: B.y + 4 * s }, { x: ziel.x + off * 0.2, y: ziel.y + 6 * s }, { col: hx(k % 2 ? LI : VI), dick: 3, zack: 7, aeste: 2, seed: 20 + k, wachs: 40, flimmer: 50, fout: 90 });
    pl.blitz(t0, t0 + 60, 0xd8ccff, 0.28); pl.z(t0, ux * 2 * s, 0, 'rueck', 'out').z(t0 + 70, 0, 0, 'rueck', 'inout');
    pl.sp('stern', { col: LI, r: 9 + n * 2, n: 5 }, t0 + 60, t0 + 260, { x: ziel.x + off * 0.2, y: ziel.y }, null, { d: 8.5 }); pl.wackeln(t0 + 40, 140, Q.wack - 1, 5 + k); }
  pl.sp('stern', { col: LI, r: 12 + n * 3, n: 5 }, T2, T2 + 240, ziel, null, { d: 8.5, sc: 1.3 });
  for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? LI : VI, r: 28 + k * 12 + n * 4, squash: 0.45, th: 3 }, T2 + k * 70, T2 + 340 + k * 70, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
  STD.welle(pl, c, T2, '#8f7ae6', 18 + n * 6);
  const R = pl.R; for (let k = 0; k < 4 + n * 2; k++) { const a = { x: ziel.x + (R() - 0.5) * 24 * s, y: ziel.y - (6 + R() * 16) * s }, b = { x: a.x + (R() - 0.5) * 70 * s, y: a.y + (24 + R() * 36) * s };
    pl.sp('kristall', { col: k % 2 ? VI : LI, h: 12 + (k % 3) * 3 }, T2 + k * 18, T2 + 560 + k * 26, a, b, { modus: 'schleife', fps: 10, e: 'out', fout: 200, d: 8.2 }); }
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: 14 + n * 5, cols: [hx(VI), hx(LI), 0xffffff, hx(DK)], spd: [150, 360], g: 240, life: [300, 620], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 31 });
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: 10 + n * 3, cols: [0xffffff, 0xc9b8ff], spd: [220, 460], g: 100, life: [180, 360], gr: [1, 2], add: true, seed: 33 });
  pl.wackeln(T2, 220 + n * 30, Q.wack, 7); pl.zoom(T2 - 10, 340, Q.zoom, ziel);
  return Math.max(T2 + 700, T2 + (Q.blitze - 1) * 150 + 480);
}
CH.mon_prepositum = { 1: (pl, c) => praeposblitz(pl, c, 1), 2: (pl, c) => praeposblitz(pl, c, 2), 3: (pl, c) => praeposblitz(pl, c, 3) };

/* ---------- Hobbee: „Stachelsturz“ – steigt auf, Waben schweben im Kreis, stürzt mit dem Stachel, Honigsplitter; Stufe 3: Schwarm ---------- */
const HOB = {
  1: { T: 840, stopp: 90, waben: 5, ringe: 1, wack: 2, zoom: 1.03, honig: 14, h: 30 },
  2: { T: 880, stopp: 100, waben: 7, ringe: 2, wack: 3, zoom: 1.045, honig: 22, h: 34, zwei: true },
  3: { T: 960, stopp: 110, waben: 9, ringe: 3, wack: 5, zoom: 1.06, honig: 34, h: 38, zwei: true, schwarm: true }
};
function stachelsturz(pl, c, n) {
  const Q = HOB[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = c.fuss, L = c.lunge * 0.8, GO = '#f2b51b', HO = '#e08a10', HE = '#fff0a0', hh = Q.h * s, mitte = { x: c.von.x, y: c.von.y - c.ah * 0.5 - hh };
  const ende0 = BW.sturz(pl, c, { T, halt: ST, rel: 400, h: Q.h, L: 0.8, nach: 420, kette: Q.zwei });
  STD.sigil(pl, c, 0, T - 100, GO, 24 + n * 3);
  pl.dim(0, T + 40, 0.14 + n * 0.04, 300, 300);
  // 1 Vorbereitung: Waben erscheinen im Kreis, Blütenstaub steigt auf
  for (let k = 0; k < Q.waben; k++) { const a = k / Q.waben * Math.PI * 2 + 0.2, p = { x: mitte.x + Math.cos(a) * (28 + n * 3) * s, y: mitte.y + Math.sin(a) * (20 + n * 2) * s }, ts = 140 + k * (300 / Q.waben);
    pl.sp('wabe', { col: GO, r: 8 }, ts, ts + 440, p, { x: p.x, y: p.y + 4 * s }, { modus: 'dehnen', fin: 60, fout: 120, d: k % 2 ? 5.4 : 5.9 }); }
  pl.sammeln({ x: mitte.x, y: mitte.y, t0: 80, n: 10 + n * 4, r0: 20, r1: 36, cols: [0xf2b51b, 0xfff0a0, 0xffffff], life: [180, 300], streu: 340, squash: 0.8, seed: 7, add: true });
  pl.teile({ x: c.von.x, y: c.von.y - c.ah * 0.6, t0: 140, n: 8, ang: [-120, -60], spd: [30, 80], g: 40, life: [400, 700], cols: [0xf2b51b, 0xfff0a0], gr: [1, 2], seed: 4 });
  // 2 Ausführung: Stachel voraus, Streifenspur, bei Stufe 3 Schwarm
  const tf = T - 150;
  pl.geist('a', tf, T, { tint: hx(GO), a: 0.4, leben: 190 });
  pl.sp('stachel', { col: GO, len: 24, n: 3 }, tf, T, { x: mitte.x, y: mitte.y + 6 * s }, ziel, { modus: 'schleife', fps: 16, fx: ux < 0, e: 'in', d: 8.4, sc: 1.3, fout: 30 });
  pl.spur({ a: { x: mitte.x, y: mitte.y }, b: { x: ziel.x, y: ziel.y }, t0: tf, t1: T, n: 10, cols: [0xf2b51b, 0xfff0a0, 0x2a2438], v: 14, vy0: 0, g: 0, gr: [1, 2], life: [120, 220], streu: 6, seed: 6, add: true });
  if (Q.schwarm) [-1, 1, 0.4].forEach((k, i) => { const a = { x: mitte.x - ux * 14 * s + k * 20 * s * -uy, y: mitte.y + k * 16 * s * ux - 10 * s * (i % 2) }, b = { x: ziel.x + k * 26 * s * -uy - ux * 8 * s, y: ziel.y + k * 22 * s * ux };
    pl.add({ k: 'kl', t0: tf - 40 + i * 20, t1: T + 10 + i * 20, a, b, f: 'streck', sc: 0.5, e: 'in', al: 0.9, fin: 40, fout: 30, d: 8.0, bogen: 0 });
    pl.sp('stachel', { col: GO, len: 18, n: 3 }, tf - 40 + i * 20, T + 10 + i * 20, a, b, { modus: 'schleife', fps: 16, fx: ux < 0, e: 'in', d: 8.4, fout: 30 }); pl.sp('funkel', { col: '#fff0a0', r: 4 }, T + 10 + i * 20, T + 170 + i * 20, b, null, { add: true, d: 8.6 }); });
  // 3 Treffer
  pl.hit(T); pl.reaktion(T, ST, 0.95 + n * 0.14, { rueck: 9 + n * 2, flackern: [0xffffff, 0xfff0a0], ende: !Q.zwei });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', GO, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 12 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.42);
  const nach = (tt, st) => {
    pl.sp('stern', { col: '#ffd86a', r: 12 + n * 3, n: 5 }, tt, tt + 240, ziel, null, { d: 8.5, sc: 1.3 });
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? HO : GO, r: 28 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#e0a020', 16 + n * 5);
    const R = pl.R; for (let k = 0; k < 3 + n; k++) { const a = { x: ziel.x + (R() - 0.5) * 20 * s, y: ziel.y + (R() - 0.5) * 20 * s }, b = { x: a.x + (R() - 0.5) * 80 * s, y: a.y + (6 + R() * 30) * s };
      pl.sp('wabe', { col: GO, r: 7 + (k % 2) * 2 }, tt + k * 20, tt + 520 + k * 20, a, b, { e: 'out', d: 8.2, fout: 140 }); }
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: Q.honig, cols: [hx(GO), hx(HO), hx(HE), 0xffffff], spd: [120, 320], g: 380, life: [360, 720], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 31 + st });
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 8 + n * 3, cols: [0xffffff, hx(HE), 0xff9a3a], spd: [180, 400], g: 140, life: [200, 420], gr: [1, 2], add: true, seed: 33 + st });
    pl.wackeln(tt, 200 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  nach(T2, 0);
  let ende = ende0;
  if (Q.zwei) {   // Zweiter Sturz nach kurzem Aufstieg
    const T3 = T2 + 400, ux2 = ux * L;
    pl.a(T2 + 120, ux2 * 0.6, uy * L * 0.6, 'glow', 'out', { h: 14 * s }).a(T3 - 100, ux2 * 0.7, uy * L * 0.7, 'glow', 'inout', { h: 16 * s }).a(T3, ux2, uy * L, 'streck', 'in', { h: 0 }).a(T3 + 100, ux2, uy * L, 'streck', 'lin').a(T3 + 260, ux2 * 0.7, uy * L * 0.7, 'base', 'out').a(T3 + 520, 0, 0, 'base', 'inout');
    pl.sp('stachel', { col: GO, len: 22, n: 3 }, T3 - 120, T3, { x: ux2 * 0.65 + fuss.x, y: fuss.y + uy * L * 0.65 - hh * 0.5 }, ziel, { modus: 'schleife', fps: 16, fx: ux < 0, e: 'in', d: 8.4, sc: 1.2, fout: 30 });
    pl.hit(T3); const e2 = pl.reaktion(T3, 60, 0.9, { rueck: 8 + n * 2, flackern: [0xffffff, 0xfff0a0] });
    pl.blitz(T3, T3 + 40, 0xffffff, 0.3); nach(T3 + 60, 1); ende = Math.max(e2, T3 + 520);
    if (Q.schwarm) { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; A.staub(pl, c, ziel.x + Math.cos(a) * 30 * s, c.zfuss.y + Math.sin(a) * 10 * s, T3 + 70 + k * 15, { pal: ['#c9a85a', '#e8d49a', '#fff0c8'], r: 12, seed: 40 + k, dauer: 480, sc: 1, hoch: 2 }); }
      pl.teile({ x: ziel.x, y: c.zfuss.y - 4 * s, t0: T3 + 70, n: 20, ang: [-125, -55], spd: [160, 420], g: 640, life: [380, 760], cols: [0xffffff, hx(GO), 0xff9a3a], gr: [2, 3], gEnde: 1, add: true, seed: 51 }); pl.impact(T3 + 110, 70, 'weiss', GO, ziel, { n: 26, r: 85, seed: 15, sc: 2 }); }
  }
  return Math.max(ende, T2 + 700);
}
CH.mon_hobbee = { 1: (pl, c) => stachelsturz(pl, c, 1), 2: (pl, c) => stachelsturz(pl, c, 2), 3: (pl, c) => stachelsturz(pl, c, 3) };
})();
