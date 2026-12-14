/* =====================================================================
   LX.Attacken – Choreografien Unidad 1, Teil 3 (neu in 2.6): Hablarabe „Wortsturm“, Quedagato „Krallensprung“, Actividachs „Takt-Ramme“
   ===================================================================== */
(function () {
const A = LX.Attacken, FX = LX.FX, STD = A.STD, CH = A.CH, BW = A.BW, hx = FX.hexInt;

/* ---------- Hablarabe: „Wortsturm“ – steigt auf, schreit Schallbögen, schickt ¡ ¿ ! ? als Geschosse, stürzt hinterher; Stufe 2/3: Mini-Hablarabes, Stufe 3: Buchseiten ---------- */
const HAB = {
  1: { G: 3, mini: 0, seiten: 0, stopp: 90, ringe: 1, wack: 2, zoom: 1.03, federn: 8 },
  2: { G: 5, mini: 1, seiten: 0, stopp: 100, ringe: 2, wack: 3, zoom: 1.045, federn: 12 },
  3: { G: 7, mini: 2, seiten: 10, stopp: 110, ringe: 3, wack: 4, zoom: 1.06, federn: 18 }
};
function wortsturm(pl, c, n) {
  const Q = HAB[n], s = c.s, ux = c.ux, uy = c.uy, ST = Q.stopp, G = Q.G, ziel = c.treff, VI = '#8a83b8', DK = '#3b3560', LI = '#c9c2ee', RO = '#d94f3a', hh = 30 * s;
  const T = 400 + (G - 1) * 55 + 210 + 70, T2 = T + ST, mund = { x: c.mund.x - ux * 2 * s, y: c.mund.y - hh }, ZG = ['¡', '?', '!', '¿'];
  BW.sturz(pl, c, { T, halt: ST, rel: 320, h: 30, L: 0.8, nach: 400 });
  STD.sigil(pl, c, 0, T - 90, VI, 22 + n * 3);
  pl.dim(0, T + 40, 0.2 + n * 0.04, 300, 300);
  // 1 Vorbereitung: Aufstieg, Federn lösen sich, Schallbögen aus dem Schnabel
  for (let k = 0; k < 3 + n; k++) { const R = pl.R, a = c.am(0.3 + R() * 0.5, 0.3 + R() * 0.3); pl.sp('feder', { col: DK, col2: VI, h: 11 }, 120 + k * 60, 620 + k * 60, a, { x: a.x - ux * (10 + R() * 20) * s, y: a.y + (16 + R() * 18) * s }, { modus: 'schleife', fps: 9, e: 'out', fout: 200, d: 5.2 }); }
  [330, 450, 570].slice(0, 2 + (n > 1 ? 1 : 0)).forEach((t, i) => pl.sp('schall', { col: LI, r: 26 + n * 4 + i * 4 }, t, t + 330, { x: mund.x + ux * 12 * s, y: mund.y }, null, { fx: ux < 0, d: 8.2, fin: 40, fout: 150 }));
  pl.sammeln({ x: mund.x, y: mund.y, t0: 150, n: 8 + n * 3, r0: 16, r1: 28, cols: [0xc9c2ee, 0x8a83b8, 0xffffff], life: [160, 260], streu: 260, seed: 4, add: true });
  // Seiten des Buchs (Stufe 3) wirbeln um den Körper
  for (let k = 0; k < Q.seiten; k++) { const R = pl.R, a = c.am(0.4 + R() * 0.3, 0.35 + R() * 0.3), t0 = 200 + k * 55; pl.sp('blatt', { h: 11 }, t0, t0 + 420, { x: a.x, y: a.y - hh }, { x: ziel.x + (R() - 0.5) * 30 * s, y: ziel.y + (R() - 0.5) * 24 * s }, { modus: 'schleife', fps: 12, e: 'in', d: 8.1, fout: 60 }); }
  // 2 Ausführung: Glyphen-Geschosse, Minis
  for (let k = 0; k < G; k++) { const R = pl.R, tg = 400 + k * 55, b = { x: ziel.x + (R() - 0.5) * 28 * s, y: ziel.y + (R() - 0.5) * 30 * s }, ta = tg + 210;
    pl.sp('glyph', { ch: ZG[k % 4], col: k % 2 ? LI : '#a79ee0', z: 3 }, tg, ta, mund, b, { modus: 'schleife', fps: 10, e: 'in', d: 8.3, fout: 50, sc: 1 + (k % 3) * 0.12 });
    pl.spur({ a: mund, b, t0: tg, t1: ta, n: 5, cols: [0xc9c2ee, 0x8a83b8, 0xffffff], v: 20, vy0: 0, g: 0, gr: [1, 1], life: [100, 180], streu: 5, seed: 8 + k, add: true });
    pl.teile({ x: b.x, y: b.y, t0: ta - 10, n: 6, cols: [0xffffff, 0xc9c2ee, 0x8a83b8], spd: [90, 200], g: 220, life: [160, 320], gr: [1, 2], seed: 50 + k });
    pl.z(ta - 6, 0, 0, 'base', 'lin').z(ta, ux * 2 * s, 0, 'base', 'out').z(ta + 45, 0, 0, 'base', 'inout'); }
  for (let k = 0; k < Q.mini; k++) { const tm = 340 + k * 90, a = { x: c.von.x - ux * (6 + k * 6) * s, y: c.von.y - c.ah * 0.5 };
    pl.sp('funkel', { col: '#c9c2ee', r: 4 }, tm - 40, tm + 120, a, null, { add: true, d: 8.6 });
    pl.add({ k: 'kl', t0: tm, t1: tm + 360, a, b: { x: ziel.x - ux * 6 * s, y: ziel.y + (k ? 8 : -8) * s }, f: 'streck', sc: 0.5, e: 'in', bogen: 24 + k * 10, fin: 40, fout: 40 });
    pl.sp('stern', { col: '#c9c2ee', r: 8, n: 5 }, tm + 330, tm + 520, { x: ziel.x, y: ziel.y + (k ? 8 : -8) * s }, null, { d: 8.5 }); pl.z(tm + 354, ux * 3 * s, 0, 'base', 'out').z(tm + 400, 0, 0, 'base', 'inout'); }
  // 3 Treffer: Sturzflug
  pl.geist('a', T - 130, T, { tint: hx(VI), a: 0.4, leben: 190 });
  pl.hit(T); pl.reaktion(T, ST, 0.95 + n * 0.12, { rueck: 9 + n * 2, flackern: [0xffffff, 0xe6e0ff] });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', VI, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 6 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.4);
  pl.sp('stern', { col: LI, r: 12 + n * 3, n: 5 }, T2, T2 + 240, ziel, null, { d: 8.5, sc: 1.3 });
  [0, 110, 220].slice(0, 1 + n).forEach(t => pl.sp('schall', { col: LI, r: 32 + n * 5 }, T2 + t, T2 + t + 320, { x: ziel.x - ux * 4 * s, y: ziel.y }, null, { fx: ux < 0, d: 8.2, fout: 140 }));
  for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? LI : VI, r: 28 + k * 11 + n * 3, squash: 0.45, th: 3 }, T2 + k * 60, T2 + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
  const R = pl.R; for (let k = 0; k < Q.federn; k++) { const a = { x: ziel.x + (R() - 0.5) * 20 * s, y: ziel.y - R() * 16 * s }, b = { x: a.x + (R() - 0.5) * 70 * s, y: a.y + (30 + R() * 36) * s };
    pl.sp('feder', { col: k % 3 ? DK : RO, col2: k % 3 ? VI : '#f1d9b5', h: 13 + (k % 3) * 3 }, T2 + k * 14, T2 + 640 + k * 22, a, b, { modus: 'schleife', fps: 9 + (k % 4), e: 'out', fout: 220, d: 8.2 }); }
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: 14 + n * 4, cols: [hx(VI), hx(DK), 0xc9c2ee, 0xffffff], spd: [140, 320], g: 300, life: [320, 620], gr: [2, 3], gEnde: 1, fout: 0.3, seed: 31 });
  pl.wackeln(T2, 220 + n * 30, Q.wack, 7); pl.zoom(T2 - 10, 330, Q.zoom, ziel);
  return T2 + 640;
}
CH.mon_hablarabe = { 1: (pl, c) => wortsturm(pl, c, 1), 2: (pl, c) => wortsturm(pl, c, 2), 3: (pl, c) => wortsturm(pl, c, 3) };

/* ---------- Quedagato: „Krallensprung“ – lauern, Augenfunkeln, Sprung, Krallenhiebe und Pfotenabdrücke; Stufe 3: Schattenkopien ---------- */
const QUE = {
  1: { T: 700, stopp: 80, hiebe: 1, ringe: 1, wack: 2, zoom: 1.03, fell: 10, pfoten: 3 },
  2: { T: 720, stopp: 90, hiebe: 2, ringe: 2, wack: 3, zoom: 1.045, fell: 16, pfoten: 5 },
  3: { T: 780, stopp: 110, hiebe: 3, ringe: 3, wack: 5, zoom: 1.06, fell: 26, pfoten: 8, schatten: true }
};
function krallensprung(pl, c, n) {
  const Q = QUE[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = c.fuss, L = c.lunge * 0.82, OR = '#e8a87c', CR = '#f6e4cc', TL = '#58a8a0', DK = '#4a3a40', augen = c.am(0.2, 0.3);
  let ende = BW.sprung(pl, c, { T, halt: ST, rel: T - 340, h: 20 + n * 2, L: 0.82, back: 6, nach: 400, kette: Q.hiebe > 1 });
  STD.sigil(pl, c, 0, T - 90, OR, 22 + n * 3);
  pl.dim(0, T + 40, 0.14 + n * 0.04, 280, 300);
  // 1 Vorbereitung: Lauern, Augen funkeln, Schweif zuckt (Fellflocken), Abdruck unter den Pfoten
  [170, 320].forEach((t, i) => pl.sp('funkel', { col: '#fff6c8', r: 5 }, t, t + 200, augen, null, { add: true, d: 8.6 }));
  pl.sammeln({ x: c.am(0.4, 0.5).x, y: c.am(0.4, 0.5).y, t0: 60, n: 7 + n * 3, r0: 16, r1: 28, cols: [0xe8a87c, 0xf6e4cc, 0xffffff], life: [160, 280], streu: 220, squash: 0.9, seed: 6 });
  pl.sp('pfote', { col: OR, r: 8 }, T - 330, T - 40, { x: fuss.x - ux * 4 * s, y: fuss.y - 2 * s }, null, { d: 2.7, fin: 40, fout: 160 });
  pl.teile({ x: fuss.x - ux * 5 * s, y: fuss.y - 3 * s, t0: T - 330, n: 9, ang: ux > 0 ? [190, 240] : [-60, -10], spd: [90, 200], g: 380, life: [200, 380], cols: ['#d8ccb0', '#a39478', '#efe6cc'], gr: [1, 2], seed: 3 });
  // 2 Ausführung: Teal-Schal als Spur
  pl.geist('a', T - 280, T - 10, { tint: hx(TL), a: 0.35, leben: 190 });
  if (Q.schatten) [0.35, 0.65].forEach((f, i) => pl.add({ k: 'kl', t0: T - 330 + i * 40, t1: T + 10, a: { x: fuss.x, y: fuss.y }, b: { x: fuss.x + ux * L * (1.04 - i * 0.12), y: fuss.y + uy * L * (1.04 - i * 0.12) }, f: 'streck', sc: 1, e: 'in', bogen: 20 - i * 6, tint: hx(i ? TL : DK), al: 0.35, fin: 60, fout: 80, d: 5.4 }));
  const R0 = pl.R; for (let k = 0; k < 8; k++) { const f = k / 7; pl.sp('funkel', { col: '#d6f0ec', r: 3 }, T - 300 + k * 36, T - 180 + k * 36, { x: fuss.x + ux * L * f * 0.9, y: fuss.y - (18 * Math.sin(Math.PI * f) + 10) * s }, null, { add: true, d: 8.4 }); }
  // 3 Treffer: Krallenhiebe
  const hieb = (tt, fx, gr, st) => pl.sp('kratzer', { col: OR, r: 28 + n * 4 + gr, n: 3, frames: 6 }, tt - 60, tt + 300, { x: ziel.x, y: ziel.y }, null, { fx: fx, d: 8.4, sc: 1 + gr * 0.02 });
  hieb(T, ux < 0, 0); if (n === 3) hieb(T + 10, ux >= 0, 4);
  pl.hit(T); const e1 = pl.reaktion(T, ST, 0.9 + n * 0.14, { rueck: 8 + n * 2, flackern: [0xffffff, 0xf6e4cc], ende: Q.hiebe < 2 });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', OR, ziel, { n: 18 + n * 4, r: 55 + n * 10, seed: 7 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.4);
  const nach = (tt, st) => {
    pl.sp('stern', { col: '#ffe0b8', r: 11 + n * 3, n: 5 }, tt, tt + 220, ziel, null, { d: 8.5, sc: 1.25 });
    for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? CR : OR, r: 26 + k * 11 + n * 3, squash: 0.45, th: 3 }, tt + k * 60, tt + 320 + k * 60, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
    STD.welle(pl, c, tt, '#ffcf9a', 14 + n * 5);
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: Q.fell, cols: [hx(OR), hx(CR), hx(DK), 0xffffff], spd: [90, 240], g: 130, life: [420, 760], gr: [2, 3], gEnde: 1, fout: 0.35, seed: 31 + st });
    pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 8 + n * 2, cols: [0xffffff, 0xffe0b8, hx(TL)], spd: [180, 380], g: 200, life: [200, 400], gr: [1, 2], add: true, seed: 33 + st });
    pl.wackeln(tt, 200 + n * 30, Q.wack, 7 + st); pl.zoom(tt - 10, 320, Q.zoom, ziel);
  };
  nach(T2, 0);
  // Pfotenabdrücke poppen rund um das Ziel auf
  for (let k = 0; k < Q.pfoten; k++) { const a = k / Q.pfoten * Math.PI * 2 + 0.4, d = (26 + (k % 2) * 8) * s; pl.sp('pfote', { col: k % 2 ? TL : OR, r: 6 + (k % 2) }, T2 + 40 + k * 28, T2 + 520 + k * 28, { x: c.zfuss.x + Math.cos(a) * d, y: c.zfuss.y + Math.sin(a) * d * 0.45 - s }, null, { d: 2.7, fin: 30, fout: 240 }); }
  if (Q.hiebe > 1) {
    const T3 = T2 + 320, ux2 = ux * L;
    pl.a(T2 + 80, ux2 * 0.9, uy * L * 0.9, 'duck', 'out', { h: 8 * s }).a(T3 - 10, ux2, uy * L, 'streck', 'in', { h: 0 }).a(T3 + 100, ux2, uy * L, 'streck', 'lin');
    hieb(T3, ux >= 0, 2); pl.hit(T3); const e2 = pl.reaktion(T3, 60, 0.85, { rueck: 7 + n * 2, flackern: [0xffffff, 0xf6e4cc], ende: true });
    pl.blitz(T3, T3 + 40, 0xffffff, 0.3); nach(T3 + 60, 1); ende = Math.max(e2, T3 + 480);
    pl.a(T3 + 220, ux2 * 0.8, uy * L * 0.8, 'base', 'out').a(T3 + 500, 0, 0, 'base', 'inout');
  }
  return Math.max(ende, T2 + 700);
}
CH.mon_quedagato = { 1: (pl, c) => krallensprung(pl, c, 1), 2: (pl, c) => krallensprung(pl, c, 2), 3: (pl, c) => krallensprung(pl, c, 3) };

/* ---------- Actividachs: „Takt-Ramme“ – Kopfhörer geben den Takt (2–3 Schläge), dann Schulterstoß mit Druckwellen im Takt; Stufe 3: Flammenschweif ---------- */
const DAC = {
  1: { T: 800, takte: 2, stopp: 90, ringe: 2, wack: 3, zoom: 1.035 },
  2: { T: 860, takte: 2, stopp: 100, ringe: 3, wack: 4, zoom: 1.05 },
  3: { T: 960, takte: 3, stopp: 110, ringe: 4, wack: 5, zoom: 1.06, feuer: true }
};
function takt(pl, c, n) {
  const Q = DAC[n], s = c.s, ux = c.ux, uy = c.uy, T = Q.T, ST = Q.stopp, T2 = T + ST, ziel = c.treff, fuss = c.fuss, L = c.lunge * 0.85, YE = '#f2a31b', OR = '#e2742a', FL = [0xfff6c8, 0xffd23f, 0xff8a2a, 0xe8443a], kopf = c.am(0.42, 0.32), schweif = c.am(0.98, 0.3);
  // 1 Vorbereitung: Takt-Schläge – Hüpfer, Schallbögen, Bodenring pulsieren
  pl.a(0, 0, 0, 'base');
  for (let k = 0; k < Q.takte; k++) { const tb = 140 + k * 200;
    pl.a(tb - 20, -ux * 2 * s, 0, 'duck', 'out').a(tb + 90, -ux * 2 * s, 0, 'base', 'out', { h: 3 * s }).a(tb + 160, -ux * 2 * s, 0, 'base', 'in', { h: 0 });
    pl.sp('schall', { col: YE, r: 20 + k * 4, umriss: true }, tb, tb + 320, { x: kopf.x + ux * 4 * s, y: kopf.y }, null, { fx: ux < 0, d: 8.2, fout: 150 });
    pl.sp('ring', { col: YE, r: 22 + k * 8, squash: 0.45, th: 3 }, tb, tb + 300, { x: fuss.x, y: fuss.y - 2 * s }, null, { d: 2.7, fout: 150 });
    pl.blitz(tb, tb + 70, 0xfff0a0, 0.1); }
  pl.a(T - 190, -ux * 8 * s, -uy * 2 * s, 'duck', 'out').a(T - 60, -ux * 10 * s, -uy * 2 * s, 'duck', 'inout').a(T, ux * L, uy * L, 'streck', 'in').a(T2 + 40, ux * L, uy * L, 'streck', 'lin').a(T2 + 150, ux * L * 0.85, uy * L * 0.85, 'base', 'out').a(T2 + 440, 0, 0, 'base', 'inout');
  STD.sigil(pl, c, 0, T - 90, YE, 22 + n * 3);
  pl.dim(0, T + 40, 0.14 + n * 0.04, 280, 300);
  pl.sammeln({ x: kopf.x, y: kopf.y, t0: 80, n: 8 + n * 3, r0: 16, r1: 30, cols: [0xf2a31b, 0xffffff, 0xe2742a], life: [160, 280], streu: T - 400, seed: 8 });
  // 2 Ausführung: Nachbilder in Schalfarbe, Staub, Flammen
  const lauf = T - 190; pl.geist('a', lauf, T, { tint: hx(OR), a: 0.4, leben: 200 });
  for (let k = 0; k < 4; k++) { const f = k / 3; A.staub(pl, c, fuss.x + ux * L * f * 0.75, fuss.y + uy * L * f * 0.75, lauf + 20 + k * 45, { r: 12 + n * 2, seed: 30 + k, dauer: 420, sc: 0.9, hoch: 4 }); }
  if (Q.feuer) {
    for (let k = 0; k < 6; k++) pl.teile({ x: schweif.x, y: schweif.y - 8 * s, t0: 120 + k * 120, n: 6, ang: [-110, -70], spd: [50, 130], g: -90, life: [260, 460], cols: FL, gr: [3, 4], gEnde: 0, fout: 0.3, add: true, seed: 60 + k });
    pl.spur({ a: { x: fuss.x - ux * 4 * s, y: fuss.y - 10 * s }, b: { x: fuss.x + ux * (L - 6 * s), y: fuss.y + uy * L - 10 * s }, t0: lauf, t1: T, n: 16, cols: FL, v: 30, vy0: -30, g: -60, gr: [3, 4], life: [240, 440], streu: 8, seed: 70, add: true });
  } else pl.spur({ a: { x: fuss.x, y: fuss.y - 6 * s }, b: { x: fuss.x + ux * L, y: fuss.y + uy * L - 6 * s }, t0: lauf, t1: T, n: 8, cols: [hx(YE), hx(OR), 0xffffff], v: 30, vy0: -10, g: 100, gr: [1, 2], life: [160, 280], streu: 8, seed: 71, add: true });
  // 3 Treffer
  pl.hit(T); pl.reaktion(T, ST, 1 + n * 0.14, { rueck: 11 + n * 2, flackern: [0xffffff, 0xfff0a0] });
  pl.impact(T, ST - 10, n === 3 ? 'dunkel' : 'weiss', YE, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 8 + n, sc: 2 });
  pl.blitz(T, T + 60, 0xffffff, 0.45);
  pl.sp('stern', { col: YE, r: 12 + n * 3, n: 5 }, T2, T2 + 240, ziel, null, { d: 8.5, sc: 1.3 });
  for (let k = 0; k < Q.takte; k++) { const tb = T2 + k * 110; STD.welle(pl, c, tb, k % 2 ? '#ffd23f' : YE, 18 + n * 5 + k * 6); pl.sp('schall', { col: YE, r: 28 + n * 4 + k * 5, umriss: true }, tb, tb + 320, { x: ziel.x - ux * 6 * s, y: ziel.y }, null, { fx: ux < 0, d: 8.2, fout: 140 }); pl.wackeln(tb, 110, Q.wack - (k ? 1 : 0), 4 + k); }
  for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? OR : YE, r: 28 + k * 12 + n * 4, squash: 0.45, th: 3 }, T2 + k * 75, T2 + 340 + k * 75, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: 12 + n * 4, cols: [0xffffff, hx(YE), 0xff9a3a], spd: [180, 400], g: 260, life: [240, 480], gr: [1, 3], add: true, seed: 33 });
  A.staub(pl, c, c.zfuss.x - ux * 16 * s, c.zfuss.y, T2 + 20, { r: 14, seed: 41, dauer: 480, sc: 1 }); A.staub(pl, c, c.zfuss.x + ux * 10 * s, c.zfuss.y + 4 * s, T2 + 60, { r: 12, seed: 42, dauer: 480, sc: 1 });
  if (Q.feuer) { pl.teile({ x: ziel.x, y: c.zfuss.y - 4 * s, t0: T2 + 30, n: 40, breit: 50, ang: [-115, -65], spd: [90, 280], g: -120, life: [380, 760], cols: FL, gr: [3, 5], gEnde: 0, fout: 0.3, add: true, seed: 80 });
    pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: 24, ang: [-160, -20], spd: [140, 380], g: 300, life: [420, 900], cols: [0xffd23f, 0xff8a2a, 0xe8443a], gr: [1, 2], gEnde: 0, add: true, seed: 81 }); pl.dim(T2, T2 + 600, 0.16, 120, 400); }
  pl.zoom(T2 - 10, 340, Q.zoom, ziel);
  return T2 + 700;
}
CH.mon_actividachs = { 1: (pl, c) => takt(pl, c, 1), 2: (pl, c) => takt(pl, c, 2), 3: (pl, c) => takt(pl, c, 3) };
})();
