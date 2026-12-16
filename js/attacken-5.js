/* =====================================================================
   LX.Attacken – Choreografien Unidad 3 (neu in 4.4)
     Datortuga      „Jahreszeitensturm“ Kalenderblätter lösen sich, Blüten, Sommerblätter, Herbstlaub und Schnee fegen zum Ziel
     Familiameise   „Kolonne“           die Familie marschiert, beißt und spritzt Säure; Stufe 3: ganzer Ameisenstaat
     Mascotiger     „Glutpranke“        Feuersprung mit brennenden Krallen; Stufe 3: Feuersäule
     Adjetivari     „Maskentanz“        verschwindet im Federwirbel, Masken kreisen, Hiebe aus dem Nichts; Stufe 3: Blendblitz
     Chronologia    „Zeitriss“          Zifferblatt am Himmel, Zeiger rasen, Goldsplitter; legendär
   Zeiten in ms, Maße in Bildpunkten × Pixelgröße s. Plan-Baukasten: attacken.js, Bewegungen: A.BW (attacken-2.js), Muster: fx-muster3.js.
   ===================================================================== */
(function () {
const A = LX.Attacken, FX = LX.FX, STD = A.STD, CH = A.CH, BW = A.BW, hx = FX.hexInt;
const stufen = fn => ({ 1: (pl, c) => fn(pl, c, 1), 2: (pl, c) => fn(pl, c, 2), 3: (pl, c) => fn(pl, c, 3) });
// gemeinsamer Einschlag: Stern, Bodenringe, Druckwelle, Splitter, Kamera
function einschlag(pl, c, t, n, o) { const s = c.s, z = c.treff, st = o.st || 0;
  pl.sp('stern', { col: o.col, r: 11 + n * 3, n: 5 }, t, t + 230, z, null, { d: 8.5, sc: 1.25 });
  for (let k = 0; k < (o.ringe || n); k++) pl.sp('ring', { col: k % 2 ? o.col2 : o.col, r: 26 + k * 11 + n * 3, squash: 0.45, th: 3 }, t + k * 60, t + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
  STD.welle(pl, c, t, o.col, 14 + n * 5);
  pl.teile({ x: z.x, y: z.y, t0: t, n: o.n || 12 + n * 5, cols: o.cols, spd: [130, 320], g: o.g == null ? 300 : o.g, life: [300, 640], gr: [2, 3], gEnde: 1, fout: 0.3, add: !!o.add, seed: 31 + st });
  pl.wackeln(t, 200 + n * 30, Math.max(1, [2, 3, 5][n - 1] - (o.leicht ? 1 : 0)), 7 + st); pl.zoom(t - 10, 320, [1.03, 1.045, 1.06][n - 1], z); }

/* ---------- Datortuga: Jahreszeitensturm ---------- */
const ZEITEN = [['bluete', '#ff9ab8', [0xff9ab8, 0xffd0de, 0xffffff]], ['blatt', '#8ac84e', [0x4f9a3c, 0xa8d458, 0xffe36a]], ['laub', '#e8681f', [0xe8681f, 0xffb03a, 0x8a2f14]], ['flocke', '#bfe0ff', [0xffffff, 0xcfe6ff, 0x7fb0e8]]];
function jahreszeiten(pl, c, n) {
  const s = c.s, ux = c.ux, uy = c.uy, T = [740, 800, 860][n - 1], ST = [80, 90, 110][n - 1], T2 = T + ST, z = c.treff, rueck = c.am(0.58, n === 1 ? 0.6 : 0.4), zeiten = n === 1 ? [ZEITEN[1]] : n === 2 ? [ZEITEN[0], ZEITEN[1]] : ZEITEN, L = c.lunge * 0.22, R = pl.R;
  // 1 stemmt sich in den Boden, Panzer leuchtet, Kalenderblätter lösen sich
  pl.a(0, 0, 0, 'base').a(170, -ux * 2 * s, 0, 'duck', 'out').a(T - 330, -ux * 4 * s, 0, 'glow', 'inout').a(T - 190, ux * L, uy * L, 'streck', 'in').a(T2 + 60, ux * L, uy * L, 'streck', 'lin').a(T2 + 200, ux * L * 0.6, uy * L * 0.6, 'base', 'out').a(T2 + 480, 0, 0, 'base', 'inout');
  STD.sigil(pl, c, 0, T - 60, '#8ac84e', 24 + n * 4); pl.dim(0, T + 40, 0.14 + n * 0.04, 280, 320);
  [170, T - 190].forEach((t, i) => [-1, 1].forEach(q => A.staub(pl, c, c.fuss.x + q * (10 + n * 4) * s, c.fuss.y, t, { r: 9 + n * 2, seed: 2 + i, dauer: 380, sc: 0.85 })));
  pl.sammeln({ x: rueck.x, y: rueck.y, t0: 40, n: 8 + n * 4, r0: 16, r1: 30 + n * 4, cols: zeiten.map(q => q[2][0]).concat(0xffffff), life: [180, 300], streu: T - 420, seed: 8 });
  for (let k = 0; k < 2 + n; k++) { const a = { x: rueck.x + (k - (1 + n) / 2) * 11 * s, y: rueck.y }, b = { x: a.x + (R() - 0.5) * 10 * s, y: a.y - (26 + R() * 14) * s }; pl.sp('kalender', { zahl: [7, 1, 3, 5, 2][k % 5] }, 90 + k * 60, T - 160 + k * 24, a, b, { modus: 'schleife', fps: 9, e: 'out', fin: 60, fout: 90, d: 8.1 }); }
  // 2 der Wirbel fegt los: Teilchen jeder Jahreszeit auf Bögen zum Ziel
  zeiten.forEach((q, j) => { const ta = T - 250 + (n === 3 ? j * 110 : j * 70), anz = 7 + n * 2;
    for (let k = 0; k < anz; k++) { const seit = (R() - 0.5) * 46 * s, a = { x: rueck.x + (R() - 0.5) * 20 * s, y: rueck.y + (R() - 0.5) * 14 * s }, b = { x: z.x + (R() - 0.5) * 26 * s - uy * seit * 0.3, y: z.y + (R() - 0.5) * 30 * s };
      pl.sp('jahr', { typ: q[0], r: 4 + (k % 3) }, ta + k * 12, ta + 250 + k * 12, a, b, { modus: 'schleife', fps: 14, e: 'in', d: 8.2 + (k % 3) * 0.1, fout: 40 }); }
    pl.spur({ a: rueck, b: z, t0: ta + 20, t1: ta + 230, n: 8 + n * 2, cols: q[2], v: 50, vy0: -10, g: 60, gr: [1, 2], life: [200, 360], streu: 26, seed: 14 + j }); });
  // 3 Treffer
  pl.hit(T); let ende = pl.reaktion(T, ST, 0.92 + n * 0.14, { rueck: 8 + n * 2, flackern: [0xffffff, 0xd8f0c0], ende: n < 3 });
  pl.impact(T, ST - 10, 'weiss', zeiten[0][1], z, { n: 18 + n * 4, r: 56 + n * 10, seed: 6 + n, sc: 2 }); pl.blitz(T, T + 60, 0xffffff, 0.38);
  einschlag(pl, c, T2, n, { col: zeiten[0][1], col2: '#8ac84e', cols: zeiten[0][2], g: 160 });
  const fallen = (t, q, anz) => { for (let k = 0; k < anz; k++) { const a = { x: z.x + (R() - 0.5) * 30 * s, y: z.y - (4 + R() * 18) * s }; pl.sp('jahr', { typ: q[0], r: 4 + (k % 3) }, t + k * 16, t + 620 + k * 20, a, { x: a.x + (R() - 0.5) * 64 * s, y: a.y + (26 + R() * 34) * s }, { modus: 'schleife', fps: 9, e: 'out', fout: 220, d: 8.25 }); } };
  zeiten.forEach((q, j) => fallen(T2 + j * 60, q, 4 + n));
  if (n === 3) { let t = T2 + 130;   // Frühling, Sommer, Herbst, Winter treffen nacheinander
    zeiten.slice(1).forEach((q, j) => { pl.hit(t); ende = pl.reaktion(t, 30, 0.5 + j * 0.18, { rueck: 6 + j * 2, flackern: [0xffffff, q[2][1]], ende: j === 2 }); pl.blitz(t, t + 40, q[2][1], 0.24);
      pl.sp('stern', { col: q[1], r: 12 + j * 2, n: 5 }, t + 30, t + 230, { x: z.x + (j - 1) * 9 * s, y: z.y - (j % 2) * 8 * s }, null, { d: 8.5 }); pl.teile({ x: z.x, y: z.y, t0: t + 30, n: 14, cols: q[2], spd: [140, 320], g: 180, life: [300, 560], gr: [2, 3], gEnde: 1, seed: 50 + j }); pl.wackeln(t + 30, 130, 2 + j, 9 + j); t += 210; }); }
  return Math.max(ende, T2 + 720);
}
CH.mon_datortuga = stufen(jahreszeiten);

/* ---------- Familiameise: Kolonne ---------- */
function kolonne(pl, c, n) {
  const s = c.s, ux = c.ux, uy = c.uy, T = [660, 700, 760][n - 1], ST = [80, 90, 110][n - 1], T2 = T + ST, z = c.treff, L = c.lunge * 0.82, RO = '#e8542a', GE = '#b4e04a', DK = '#4a4a5e', R = pl.R;
  BW.stoss(pl, c, { T, halt: ST, rel: T - 170, L: 0.82, back: 7, kette: true });
  STD.sigil(pl, c, 0, T - 70, RO, 22 + n * 4); pl.dim(0, T + 40, 0.14 + n * 0.04, 280, 300);
  // Fühler rufen die Familie: Schallbögen, dann marschiert die Kolonne am Boden
  const kopf = c.am(0.2, 0.5); [60, 220].forEach(t => pl.sp('schall', { col: '#f3dcb0', r: 13 + n * 2 }, t, t + 200, { x: kopf.x + ux * 10 * s, y: kopf.y - 8 * s }, null, { fx: ux < 0, d: 8.2 }));
  const anz = [3, 6, 11][n - 1]; for (let k = 0; k < anz; k++) { const q = ((k % 3) - 1) * 7 * s, t0 = 120 + k * (n === 3 ? 34 : 50), a = { x: c.fuss.x - ux * (14 + (k % 2) * 6) * s, y: c.fuss.y + q }, b = { x: c.zfuss.x - ux * (8 - (k % 4) * 6) * s, y: c.zfuss.y + q * 0.8 - 2 * s };
    pl.sp('ameise', {}, t0, T + 120 + k * 40, a, b, { modus: 'schleife', fps: 14, fx: ux < 0, fin: 80, fout: 160, d: k % 3 ? 5.4 : 7.6 }); }
  pl.sammeln({ x: kopf.x, y: kopf.y, t0: 60, n: 8 + n * 3, r0: 14, r1: 28, cols: [hx(GE), 0xf3dcb0, hx(RO)], life: [160, 260], streu: T - 320, seed: 5 });
  pl.geist('a', T - 100, T + 10, { tint: hx(RO), a: 0.35, leben: 180 });
  pl.spur({ a: { x: c.fuss.x, y: c.fuss.y - 2 * s }, b: { x: c.fuss.x + ux * L, y: c.fuss.y + uy * L - 2 * s }, t0: T - 150, t1: T, n: 10, cols: [0xcdbf9e, 0xefe6cc, 0xa39478], v: 30, vy0: -18, g: 170, gr: [1, 2], life: [180, 320], streu: 14, seed: 15 });
  const saeure = (t, st) => { pl.teile({ x: z.x, y: z.y, t0: t, n: 10 + n * 4, cols: [hx(GE), 0xe2f78a, 0x6f9a24], spd: [110, 270], g: 520, life: [380, 720], gr: [2, 3], gEnde: 1, fout: 0.25, seed: 41 + st });
    for (let k = 0; k < 2 + n; k++) { const a = { x: z.x + (R() - 0.5) * 30 * s, y: z.y + (R() - 0.2) * 20 * s }; pl.sp('ring', { col: GE, r: 4 + (k % 3), squash: 1, th: 1, umriss: true }, t + 80 + k * 50, t + 560 + k * 50, a, { x: a.x, y: a.y - (18 + R() * 14) * s }, { e: 'out', d: 8.2, fout: 200 }); } };
  // Bisse: jedes Familienmitglied einer
  let t = T, ende = 0; for (let k = 0; k < n; k++) { const letzt = k === n - 1, halt = k ? 50 : ST, p = { x: z.x + [0, -9, 8][k] * s, y: z.y + [0, 6, -8][k] * s };
    if (k) pl.a(t - 130, ux * L * 0.62, uy * L * 0.62, 'duck', 'out').a(t - 8, ux * L, uy * L, 'streck', 'in').a(t + 80, ux * L, uy * L, 'streck', 'lin');
    pl.sp('biss', { col: RO, r: 17 + n * 2, n: 8, zaehne: 2 }, t - 200, t + 200, p, null, { d: 8.4 }); pl.hit(t); ende = pl.reaktion(t, halt, (k ? 0.7 : 0.9) + n * 0.1, { rueck: 7 + n * 2, flackern: [0xffffff, 0xf3dcb0], ende: letzt });
    if (!k) pl.impact(t, ST - 10, n === 3 ? 'dunkel' : 'weiss', RO, z, { n: 18 + n * 4, r: 55 + n * 10, seed: 3 + n, sc: 2 }); pl.blitz(t, t + 50, 0xffffff, k ? 0.26 : 0.4);
    einschlag(pl, c, t + halt, n, { col: k % 2 ? '#ffc060' : RO, col2: DK, cols: [hx(RO), hx(DK), 0xffc060, 0xf3dcb0], ringe: k ? 1 : n, st: k, leicht: !!k }); saeure(t + halt, k); t += halt + 260; }
  pl.a(t - 120, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(t + 160, 0, 0, 'base', 'inout');
  return Math.max(ende, t + 200);
}
CH.mon_familiameise = stufen(kolonne);

/* ---------- Mascotiger: Glutpranke ---------- */
function glutpranke(pl, c, n) {
  const s = c.s, ux = c.ux, uy = c.uy, T = [700, 730, 840][n - 1], ST = [80, 90, 110][n - 1], T2 = T + ST, z = c.treff, L = c.lunge * 0.82, RO = '#e8321f', OR = '#ff9a2a', GE = '#ffe36a', R = pl.R, glut = [0xffffff, hx(GE), hx(OR), hx(RO)];
  const ende0 = BW.sprung(pl, c, { T, halt: ST, rel: T - [330, 330, 380][n - 1], h: 16 + n * 5, L: 0.82, nach: 440, kette: n > 1 });
  STD.sigil(pl, c, 0, T - 80, OR, 22 + n * 4); pl.dim(0, T + 60, 0.18 + n * 0.05, 280, 340);
  // 1 Schwanzflamme lodert auf, Glut sammelt sich an der Pranke
  const schw = c.am(n === 3 ? 0.84 : 0.8, n === 1 ? 0.55 : 0.25), pranke = c.am(0.25, 0.85);
  for (let k = 0; k < 1 + n; k++) pl.sp('flamme', { h: 16 + n * 4 }, 40 + k * 70, T - 330, { x: schw.x + (k - n / 2) * 7 * s, y: schw.y - 4 * s }, { x: schw.x + (k - n / 2) * 7 * s, y: schw.y - 8 * s }, { modus: 'schleife', fps: 14, fin: 90, fout: 90, d: 8.1, sc: 0.7, sc1: 1.15 });
  pl.sammeln({ x: pranke.x, y: pranke.y, t0: 50, n: 10 + n * 5, r0: 16, r1: 34, cols: glut, life: [160, 280], streu: T - 440, add: true, seed: 6 });
  pl.teile({ x: c.mund.x, y: c.mund.y, t0: 200, n: 6 + n * 3, ang: ux > 0 ? [-24, 24] : [156, 204], spd: [60, 170], g: -60, life: [200, 380], cols: glut, gr: [1, 2], add: true, seed: 8 });
  // 2 Feuersprung: Nachbilder, Flammenspur am Boden
  pl.geist('a', T - 280, T, { tint: hx(OR), a: 0.42, leben: 210 });
  for (let k = 0; k < 4 + n * 2; k++) { const f = k / (3 + n * 2), p = { x: c.fuss.x + ux * L * f, y: c.fuss.y + uy * L * f - 5 * s }; pl.sp('flamme', { h: 12 + n * 3 + (k % 3) * 3 }, T - 270 + f * 240, T + 160 + k * 34, p, { x: p.x, y: p.y - 3 * s }, { modus: 'schleife', fps: 13, fin: 50, fout: 170, d: 5.5, sc: 0.9 }); }
  // 3 Krallen
  const hieb = (t, fx, st, halt) => { pl.sp('kratzer', { col: RO, r: 20 + n * 3, n: 3 }, t - 70, t + 260, z, null, { fx, d: 8.4, sc: 1.1 }); pl.hit(t); pl.blitz(t, t + 55, st ? 0xffc060 : 0xffffff, st ? 0.28 : 0.42);
    einschlag(pl, c, t + halt, n, { col: OR, col2: RO, cols: glut, g: -40, add: true, st, ringe: st ? 1 : n, leicht: !!st });
    for (let k = 0; k < 3 + n * 2; k++) { const a = { x: z.x + (R() - 0.5) * 40 * s, y: z.y + (R() * 20) * s }; pl.sp('flamme', { h: 13 + n * 3 + (k % 3) * 3 }, t + halt + k * 34, t + halt + 430 + k * 34, a, { x: a.x + (R() - 0.5) * 8 * s, y: a.y - (14 + R() * 12) * s }, { modus: 'schleife', fps: 14, e: 'out', fout: 200, d: 8.3, sc: 1, sc1: 0.6 }); } };
  hieb(T, ux < 0, 0, ST); let ende = pl.reaktion(T, ST, 0.92 + n * 0.15, { rueck: 9 + n * 2, flackern: [0xffffff, 0xffc060], ende: n < 2 });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', OR, z, { n: 20 + n * 4, r: 58 + n * 10, seed: 5 + n, sc: 2 });
  if (n > 1) { const T3 = T2 + 270; pl.a(T2 + 90, ux * L * 0.74, uy * L * 0.74, 'duck', 'out', { h: 5 * s }).a(T3 - 8, ux * L, uy * L, 'streck', 'in', { h: 0 }).a(T3 + 100, ux * L, uy * L, 'streck', 'lin').a(T3 + 230, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T3 + 520, 0, 0, 'base', 'inout');
    hieb(T3, ux >= 0, 1, 60); ende = Math.max(pl.reaktion(T3, 60, 0.88, { rueck: 8 + n * 2, flackern: [0xffffff, 0xffc060] }), T3 + 520);
    if (n === 3) { const tf = T3 + 60;   // Feuersäule
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const p = { x: z.x + (k - 1.5) * 9 * s, y: c.zfuss.y - (2 + r * 15) * s }; pl.sp('flamme', { h: 30 - r * 3 }, tf + r * 45 + k * 12, tf + 430 + r * 30, p, { x: p.x, y: p.y - 10 * s }, { modus: 'schleife', fps: 15, e: 'out', fin: 50, fout: 200, d: 8.35, sc: 1.1, sc1: 0.8 }); }
      pl.impact(tf + 60, 70, 'weiss', RO, z, { n: 28, r: 90, seed: 14, sc: 2 }); pl.teile({ x: z.x, y: c.zfuss.y - 4 * s, t0: tf, n: 28, ang: [-115, -65], spd: [200, 480], g: 300, life: [420, 820], cols: glut, gr: [2, 3], gEnde: 1, add: true, seed: 61 }); ende = Math.max(ende, tf + 640); } }
  return Math.max(ende, ende0, T2 + 640);
}
CH.mon_mascotiger = stufen(glutpranke);

/* ---------- Adjetivari: Maskentanz ---------- */
function maskentanz(pl, c, n) {
  const s = c.s, ux = c.ux, uy = c.uy, T = [720, 780, 860][n - 1], ST = [80, 90, 110][n - 1], T2 = T + ST, z = c.treff, f = c.fuss, L = c.lunge * 0.84, LI = '#6a3a9a', OR = '#e8541f', GO = '#f5ac2c', CR = '#f3e4d6', R = pl.R, RA = ['#3a2450', '#6a4a8a', '#b79ad0'], FED = [[LI, OR], [OR, GO], [GO, LI], ['#2c2438', CR]], ax = ux * L, ay = uy * L;
  const federn = (x, y, t, anz, r) => { for (let k = 0; k < anz; k++) { const w = k / anz * Math.PI * 2 + 0.4, p = FED[k % 4]; pl.sp('feder', { col: p[0], col2: p[1], h: 12 + (k % 3) * 3 }, t + k * 8, t + 420 + k * 12, { x, y }, { x: x + Math.cos(w) * r * s, y: y + (Math.sin(w) * r * 0.75 + 8) * s }, { modus: 'schleife', fps: 12, e: 'out', fout: 180, d: 8.2 }); } };
  // 1 geduckt schleichen, Masken erscheinen und kreisen
  pl.a(0, 0, 0, 'base').a(160, -ux * 3 * s, 0, 'duck', 'out').a(330, -ux * 5 * s, 0, 'glow', 'inout');
  STD.sigil(pl, c, 0, 420, LI, 22 + n * 4); pl.dim(0, T + 80, 0.2 + n * 0.05, 260, 340);
  const mi = { x: c.von.x, y: c.von.y - c.ah * 0.42 }, M = n + 1; for (let k = 0; k < M; k++) { let w = k / M * Math.PI * 2, t = 60; for (let q = 0; q < 4; q++) { const w2 = w + 0.9, a = { x: mi.x + Math.cos(w) * (26 + n * 3) * s, y: mi.y + Math.sin(w) * 14 * s }, b = { x: mi.x + Math.cos(w2) * (26 + n * 3) * s, y: mi.y + Math.sin(w2) * 14 * s };
      pl.sp('maske', { b: 20, f1: k % 2 ? OR : LI, f2: k % 2 ? LI : OR }, t, t + 84, a, b, { modus: 'schleife', fps: 12, d: Math.sin(w) > 0 ? 8.1 : 5.3, fin: q ? 0 : 60, sc: 0.95 }); w = w2; t += 82; } }
  pl.sammeln({ x: mi.x, y: mi.y, t0: 50, n: 8 + n * 4, r0: 16, r1: 30, cols: [hx(LI), hx(OR), hx(GO)], life: [160, 260], streu: 200, seed: 5 });
  // 2 im Federwirbel verschwinden, hinter dem Ziel auftauchen
  const tv = 380; pl.a(tv, -ux * 5 * s, 0, 'duck', 'in', { al: 1 }).a(tv + 50, -ux * 5 * s, 0, 'duck', 'lin', { al: 0 }).a(T - 80, ax, ay, 'streck', 'lin', { al: 0 }).a(T - 26, ax, ay, 'streck', 'lin', { al: 1 }).a(T2 + 40, ax, ay, 'streck', 'lin', { al: 1 });
  A.staub(pl, c, f.x - ux * 4 * s, f.y, tv, { pal: RA, r: 15, seed: 4, dauer: 480, sc: 1, hoch: 10, d: 5.8 }); federn(mi.x, mi.y, tv + 10, 6 + n * 3, 30);
  A.staub(pl, c, f.x + ax, f.y + ay, T - 90, { pal: RA, r: 14, seed: 5, dauer: 460, sc: 1, hoch: 10, d: 5.8 });
  // Masken lenken das Ziel ab
  for (let k = 0; k < M; k++) { const t0 = tv + 30 + k * 40, a = { x: mi.x + (R() - 0.5) * 30 * s, y: mi.y }, b = { x: z.x + (k - (M - 1) / 2) * 20 * s, y: z.y - (14 + (k % 2) * 8) * s }; pl.sp('maske', { b: 20, f1: k % 2 ? OR : LI, f2: k % 2 ? LI : OR }, t0, T + 20, a, b, { modus: 'schleife', fps: 14, e: 'out', d: 8.3, fout: 80 }); }
  // 3 Hiebe
  let t = T, ende = 0; const hiebe = n === 1 ? 1 : n; for (let k = 0; k < hiebe; k++) { const letzt = k === hiebe - 1, halt = k ? 50 : ST, seite = k % 2 ? -1 : 1;
    if (k) { pl.a(t - 120, ax, ay, 'duck', 'lin', { al: 0 }).a(t - 60, ax - ux * 16 * s * (k % 2), ay, 'streck', 'lin', { al: 0.5 }).a(t, ax, ay, 'streck', 'in', { al: 1 }).a(t + 90, ax, ay, 'streck', 'lin', { al: 1 }); pl.geist('a', t - 90, t, { tint: hx(k % 2 ? OR : LI), a: 0.4, leben: 170 }); }
    pl.sp('sichel', { col: k % 2 ? OR : GO, h: 34 + n * 4, n: 6, dick: 6, umriss: true }, t - 100, t + 150, { x: z.x - ux * 12 * s * seite, y: z.y - 4 * s }, null, { fx: ux * seite < 0, fy: k === 2, d: 8.35, sc: 1.1 });
    pl.hit(t); ende = pl.reaktion(t, halt, (k ? 0.7 : 0.9) + n * 0.12, { rueck: 7 + n * 2, flackern: [0xffffff, 0xe8c8ff], ende: letzt }); if (!k) pl.impact(t, ST - 10, n === 3 ? 'dunkel' : 'weiss', GO, z, { n: 18 + n * 4, r: 56 + n * 10, seed: 9 + n, sc: 2 });
    pl.blitz(t, t + 50, 0xffffff, k ? 0.26 : 0.4); einschlag(pl, c, t + halt, n, { col: [GO, OR, '#a86ad8'][k], col2: LI, cols: [hx(LI), hx(OR), hx(GO), hx(CR)], ringe: k ? 1 : n, st: k, leicht: !!k }); federn(z.x, z.y, t + halt, 5 + n * 2, 34); t += halt + 240; }
  if (n === 3) { pl.blitz(t - 120, t + 20, 0xffffff, 0.6); pl.sp('maske', { b: 34 }, t - 130, t + 330, z, { x: z.x, y: z.y - 12 * s }, { modus: 'schleife', fps: 8, sc: 1, sc1: 2.4, e: 'out', fout: 260, d: 8.6 }); ende = Math.max(ende, t + 360); }
  const tr = Math.max(t + 20, ende - 260); pl.a(tr, ax, ay, 'streck', 'lin', { al: 1 }).a(tr + 50, ax, ay, 'streck', 'lin', { al: 0 }).a(tr + 60, 0, 0, 'base', 'lin', { al: 0 }).a(tr + 130, 0, 0, 'base', 'out', { al: 1 });
  A.staub(pl, c, f.x + ax, f.y + ay, tr, { pal: RA, r: 13, seed: 6, dauer: 440, sc: 1, hoch: 8, d: 5.8 }); A.staub(pl, c, f.x, f.y, tr + 40, { pal: RA, r: 12, seed: 7, dauer: 400, sc: 1, hoch: 8, d: 5.8 });
  return Math.max(ende, tr + 480);
}
CH.mon_adjetivari = stufen(maskentanz);

/* ---------- Chronologia (legendär): Zeitriss ---------- */
function zeitriss(pl, c, n) {
  const s = c.s, ux = c.ux, T = [860, 940, 1080][n - 1], ST = [100, 120, 150][n - 1], T2 = T + ST, z = c.treff, GO = '#ffd23f', GR = '#1f7a62', HE = '#fff1c4', R = pl.R, mi = { x: c.von.x, y: c.von.y - c.ah * 0.6 - 12 * s };
  BW.schweben(pl, c, { T, halt: ST, rel: 320, h: 10 + n * 2, push: 5, nach: 460 });
  STD.sigil(pl, c, 0, T - 40, GO, 30 + n * 5); pl.dim(0, T2 + 300, [0.3, 0.36, 0.46][n - 1], 340, 400);
  // 1 Zifferblatt geht hinter dem Ziel auf, Zeiger rasen, Goldsplitter kreisen
  const uhr = { x: z.x, y: z.y - 6 * s }; pl.sp('zifferblatt', { r: 20 + n * 6 }, 140, T + 10, uhr, null, { modus: 'schleife', fps: 10 + n * 4, sc: 0.5, sc1: 2, e: 'out', fin: 160, fout: 60, d: 4.65 });
  pl.sammeln({ x: mi.x, y: mi.y, t0: 60, n: 12 + n * 5, r0: 20, r1: 42, cols: [0xffffff, hx(GO), hx(GR)], life: [200, 320], streu: T - 420, squash: 0.8, add: true, seed: 7 });
  const K = 4 + n * 4; for (let k = 0; k < K; k++) { const w = k / K * Math.PI * 2, p = { x: mi.x + Math.cos(w) * (30 + n * 4) * s, y: mi.y + Math.sin(w) * (20 + n * 3) * s }, ts = 160 + k * (280 / K), tf = T - 170 + k * 8, b = { x: z.x + (R() - 0.5) * 22 * s, y: z.y + (R() - 0.5) * 24 * s };
    pl.sp('kristall', { col: k % 3 ? GO : GR, h: 14 + (k % 3) * 3 }, ts, tf, p, p, { modus: 'schleife', fps: 8, d: k % 2 ? 5.4 : 5.9, fin: 80, fout: 30 }); pl.sp('kristall', { col: k % 3 ? GO : GR, h: 14 + (k % 3) * 3 }, tf, tf + 150, p, b, { modus: 'schleife', fps: 12, e: 'in', d: 8.3, fout: 30 }); }
  // 2/3 die Zeit steht still, dann brechen alle Treffer auf einmal herein
  pl.sp('ring', { col: HE, r: 46 + n * 8, squash: 1, th: 2 }, T - 260, T - 10, z, null, { sc: 1.4, sc1: 0.3, e: 'in', d: 8.2, add: true });
  pl.hit(T); let ende = pl.reaktion(T, ST, 1 + n * 0.14, { rueck: 9 + n * 2, flackern: [0xffffff, hx(HE)], ende: n < 2 }); pl.impact(T, ST - 10, 'dunkel', GO, z, { n: 24 + n * 4, r: 64 + n * 10, seed: 11 + n, sc: 2 }); pl.blitz(T, T + 70, hx(HE), 0.42);
  einschlag(pl, c, T2, n, { col: GO, col2: GR, cols: [hx(GO), hx(HE), hx(GR), 0xffffff], g: 220 });
  for (let k = 1; k < n; k++) { const t = T2 + 60 + (k - 1) * 190, last = k === n - 1; pl.hit(t); ende = pl.reaktion(t, 40, 0.7 + k * 0.15, { rueck: 8 + k * 2, flackern: [0xffffff, hx(GO)], ende: last }); pl.blitz(t, t + 50, hx(HE), 0.28);
    pl.sp('sichel', { col: GO, h: 40 + k * 6, n: 6, dick: 6, umriss: true }, t - 90, t + 170, { x: z.x - ux * 10 * s, y: z.y - 4 * s }, null, { fx: (k % 2 ? -ux : ux) < 0, fy: k % 2 === 0, d: 8.4, sc: 1.2 }); einschlag(pl, c, t + 40, n, { col: HE, col2: GO, cols: [hx(GO), hx(HE), hx(GR)], ringe: 1, st: k, leicht: true }); }
  for (let k = 0; k < 4 + n * 3; k++) { const a = { x: z.x + (R() - 0.5) * 24 * s, y: z.y - (4 + R() * 16) * s }; pl.sp('kristall', { col: k % 2 ? GO : GR, h: 11 + (k % 3) * 3 }, T2 + k * 18, T2 + 560 + k * 24, a, { x: a.x + (R() - 0.5) * 74 * s, y: a.y + (24 + R() * 36) * s }, { modus: 'schleife', fps: 10, e: 'out', fout: 200, d: 8.2 }); }
  return Math.max(ende, T2 + 720);
}
CH.mon_chronologia = stufen(zeitriss);
})();
