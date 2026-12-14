/* =====================================================================
   LX.Attacken – Choreografien Unidad 1 (neu in 2.6): Holamander, Ser-piente, Amigockel, Hablarabe, Quedagato, Actividachs
   Jede Attacke passt zum Wesen des Monsters (Körper, Motiv, Farbe) und wird mit der Stufe größer:
     Holamander   „Sonnenwelle“   Sonne sammelt sich am Schwanz, eine Azulejo-Welle rollt zum Ziel, Sonnenblitz mit Kachelsplittern
   Zeiten in ms; Maße in Bildpunkten (× Pixelgröße s). Plan-Baukasten: siehe attacken.js.
   ===================================================================== */
(function () {
const A = LX.Attacken, FX = LX.FX, STD = A.STD, CH = A.CH, hx = FX.hexInt;
const KACHEL = ['#2d63b3', '#e8f6ff', '#ffd23f', '#4f78b8'];

/* ---------- Holamander: Sonnenwelle ---------- */
const HOL = {
  1: { h: 46, r: 6, wellen: 1, ringe: 1, scherben: 14, funken: 12, stopp: 80, wack: 2, zoom: 1.035, T: 720, glow: [0.78, 0.40] },
  2: { h: 56, r: 7, wellen: 2, ringe: 2, scherben: 24, funken: 18, stopp: 100, wack: 3, zoom: 1.05, T: 760, glow: [0.78, 0.40] },
  3: { h: 66, r: 9, wellen: 3, ringe: 3, scherben: 36, funken: 26, stopp: 110, wack: 4, zoom: 1.06, T: 900, glow: [0.78, 0.60], sonne: true, regen: 28 }
};
function sonnenwelle(pl, c, n) {
  const Q = HOL[n], s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * 0.55, T = Q.T, ST = Q.stopp, T2 = T + ST, col = c.farbe;
  const sun = c.am(Q.glow[0], Q.glow[1]), mund = { x: c.mund.x + ux * L, y: c.mund.y + uy * L }, ziel = c.treff, perp = { x: -uy, y: ux };
  const releaseT = n === 3 ? 520 : 400;
  // --- 1 Vorbereitung: ducken, Brust und Schwanz leuchten, Sonne sammelt sich, Boden und Kulisse reagieren ---
  pl.a(0, 0, 0, 'base').a(150, -ux * 3 * s, 0, 'duck', 'out').a(releaseT - 110, -ux * 5 * s, 0, 'glow', 'inout').a(releaseT - 30, -ux * 9 * s, -uy * 2 * s, 'rueck', 'out');
  STD.sigil(pl, c, 0, T - 60, col, 24 + n * 3);
  pl.dim(0, T + 40, 0.18 + n * 0.04, 300, 300);
  pl.sammeln({ x: sun.x, y: sun.y, t0: 30, n: 10 + n * 6, r0: 20 + n * 4, r1: 36 + n * 8, cols: [0xffffff, 0xffd23f, 0xffb02e], life: [200, 340], streu: releaseT - 150, add: true, squash: 0.85, seed: 9 });
  pl.sp('orb', { col, r: Q.r }, 60, releaseT, sun, null, { sc: 0.45, sc1: 2.6, e: 'out', add: true, fin: 80, d: 8.2 });
  if (Q.sonne) { const top = { x: c.von.x, y: c.von.y - c.ah * 1.05 };   // Stufe 3: eine große Sonne geht über dem Monster auf
    pl.sp('sonne', { col: '#ffc93c', r: 15 }, 0, releaseT + 60, { x: top.x, y: top.y + 10 * s }, { x: top.x, y: top.y - 6 * s }, { sc: 0.3, sc1: 3.2, e: 'out', add: true, fin: 200, fout: 140, d: 8.1, modus: 'schleife', fps: 10 });
    pl.blitz(releaseT - 20, releaseT + 70, 0xffe9a0, 0.28); }
  // --- 2 Ausführung: Sprung nach vorn, die Sonne springt zum Maul, Welle(n) rollen los ---
  pl.a(releaseT + 40, ux * L, uy * L, 'streck', 'in').a(T2 + 40, ux * L, uy * L, 'streck', 'lin');
  pl.geist('a', releaseT + 20, releaseT + 120, { tint: hx(col), a: 0.4, leben: 170 });
  pl.sp('orb', { col, r: Q.r }, releaseT - 20, releaseT + 40, sun, mund, { sc: 1.3, e: 'in', add: true, d: 8.2 });
  pl.teile({ x: c.von.x - ux * 10 * s, y: c.von.y - c.ah * 0.3, t0: releaseT + 20, n: 8, ang: [ux > 0 ? 160 : -20, ux > 0 ? 200 : 20], spd: [60, 140], g: 0, life: [110, 190], cols: ['#ffffff', col], gr: [1, 1], hor: true, len: 5, d: 7.5 });
  const dauerFlug = T - (releaseT + 20);
  for (let w = 0; w < Q.wellen; w++) {
    const versatz = Q.wellen === 1 ? 0 : (w - (Q.wellen - 1) / 2), lat = versatz * (n === 3 ? 0.17 : 0.08) * c.dist, h = Q.h - (Q.wellen > 1 && w !== Math.floor(Q.wellen / 2) ? 12 : 0), t0 = releaseT + 20 + (n === 2 ? w * 70 : w * 24), t1 = T + (n === 2 ? w * 20 : 0);
    const a = { x: mund.x + perp.x * lat * 0.2, y: mund.y + perp.y * lat * 0.2 }, b = { x: ziel.x + perp.x * lat * 0.12, y: ziel.y + perp.y * lat * 0.12 };
    pl.sp('welle', { pal: ['#1f4a8a', '#2d63b3', '#6fb0e8', '#fff6c8'], h, n: 6 }, t0, t1 + 20, a, b, { modus: 'schleife', fps: 14, fx: ux < 0, e: 'in', d: 8.3, fin: 40, fout: 60, sc: 0.8, sc1: 1.3 });
    pl.spur({ a, b, t0: t0 + 20, t1: t1 - 40, n: 8 + n * 3, cols: [0xffffff, 0x6fb0e8, 0xffd23f], v: 60, vy0: -20, g: 300, gr: [1, 2], life: [200, 380], streu: h * 0.6, seed: 20 + w });
  }
  pl.sp('orb', { col, r: Q.r + 1 }, releaseT + 40, T, mund, ziel, { e: 'in', add: true, d: 8.25, sc: 0.9, fout: 30 });
  // --- 3 Treffer: Hitstop mit Impact-Frame, Sonnenblitz, Kachelsplitter, Wellen am Boden, Kamerastoß ---
  pl.hit(T); const ende = pl.reaktion(T, ST, 0.9 + n * 0.15, { rueck: 9 + n * 2 });
  pl.impact(T, ST - 10, 'weiss', col, ziel, { n: 20 + n * 4, r: 60 + n * 10, seed: 4 + n, sc: 2 });
  pl.blitz(T, T + 70, 0xffffff, 0.45);
  if (n >= 3) pl.impact(T2 + 90, 70, 'dunkel', '#ffd23f', ziel, { n: 30, r: 90, seed: 9, sc: 2 });
  pl.sp('stern', { col: '#ffd23f', r: 12 + n * 3, n: 5 }, T2, T2 + 240, ziel, null, { d: 8.5, sc: 1.3 });
  for (let k = 0; k < Q.ringe; k++) pl.sp('ring', { col: k % 2 ? '#6fb0e8' : '#ffd23f', r: 30 + k * 12 + n * 4, squash: 0.45, th: 3 }, T2 + k * 70, T2 + 330 + k * 70, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 });
  STD.welle(pl, c, T2, '#e8a020', 20 + n * 6);
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: Q.scherben, cols: KACHEL.map(hx), spd: [140, 300 + n * 40], g: 560, life: [380, 760], gr: [2, 3], gEnde: 2, fout: 0.3, seed: 31 });
  pl.teile({ x: ziel.x, y: ziel.y, t0: T2, n: Q.funken, cols: [0xffffff, 0xffd23f, 0xff8a2a], spd: [180, 420], g: 140, life: [200, 440], gr: [1, 2], add: true, seed: 33 });
  for (let k = 0; k < 2 + n; k++) { const R = pl.R, a = (k / (2 + n)) * 6.28 + 0.4, d = (10 + R() * 12) * s; pl.sp('funkel', { col: '#fff6c8', r: 4 + (k % 2) * 2 }, T2 + 20 + k * 40, T2 + 220 + k * 40, { x: ziel.x + Math.cos(a) * d, y: ziel.y + Math.sin(a) * d * 0.8 }, null, { add: true, d: 8.6 }); }
  if (Q.regen) { const B = c.B; pl.teile({ x: ziel.x, y: B.y - 6 * s, t0: T2 + 120, n: Q.regen, breit: 120, ang: [80, 100], spd: [60, 180], g: 520, life: [520, 820], streu: 360, cols: KACHEL.map(hx), gr: [2, 3], gEnde: 2, fout: 0.2, seed: 41, d: 8.2 }); }
  pl.wackeln(T2, 230 + n * 30, Q.wack, 7); pl.zoom(T2 - 10, 340, Q.zoom, ziel);
  // --- 4 Erholung: zurück in die Ruhestellung, Licht und Boden beruhigen sich ---
  pl.a(T2 + 90, ux * L * 0.85, uy * L * 0.85, 'base', 'out').a(T2 + 380, 0, 0, 'base', 'inout');
  return Math.max(ende, T2 + 380);
}
CH.mon_holamander = { 1: (pl, c) => sonnenwelle(pl, c, 1), 2: (pl, c) => sonnenwelle(pl, c, 2), 3: (pl, c) => sonnenwelle(pl, c, 3) };
})();
