/* =====================================================================
   lexiGÓ 8.2 – Grafik fürs Fangen (LX.FangGrafik)
   Das Sello: eine achteckige Sternfliese (zwei gedrehte Quadrate, wie an andalusischen Wänden) aus vier Stücken.
   Offen schweben die vier Stücke um einen Lichtkern, zum Fangen schnappen sie zusammen. Dazu Stern, Lichtkranz und Glut.
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX, N = 34, M = (N - 1) / 2;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
const F = { rand: '#14283c', gold: '#ffc93c', goldH: '#fff0a8', goldD: '#c07a1c', blau: '#2f66c4', blauH: '#5c97ee', blauD: '#1f438c', weiss: '#fff8e6', creme: '#ead9b4', rot: '#d6503a' };
const innen = (x, y, r) => Math.max(Math.abs(x), Math.abs(y)) <= r || Math.abs(x) + Math.abs(y) <= r * 1.414;
function farbe(x, y, an) {   // x, y vom Mittelpunkt aus
  const R = 11.6, a = Math.abs(x), b = Math.abs(y), d = Math.hypot(x, y), hell = x + y < 0;
  if (!innen(x, y, R)) return null; if (!innen(x, y, R - 1)) return F.rand;
  if (!innen(x, y, R - 3)) return hell ? (d > 11.6 ? F.goldH : F.gold) : F.goldD;
  if (!innen(x, y, R - 3.9)) return F.rand;
  if (d < 2.1) return an ? '#ffffff' : F.creme; if (d < 3.4) return an ? F.goldH : F.gold; if (d < 4.3) return F.rand;
  const m = Math.min(a, b), g = Math.max(a, b);                                // Blütenblätter: gerade weiß, schräg rot
  if (m < 1.6 && g < 8) return an ? F.goldH : F.weiss; if (Math.abs(a - b) < 1.5 && d < 7.6) return an ? F.gold : F.rot;
  return hell ? F.blauH : (d > 7 ? F.blauD : F.blau);
}
function stueck(q, an) { const c = cv(N), g = c.getContext('2d'); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - M, y = j - M; if (q >= 0 && ((x > 0 ? 1 : 0) + (y > 0 ? 2 : 0)) !== q) continue; const f = farbe(x, y, an); if (f) { g.fillStyle = f; g.fillRect(i, j, 1, 1); } } return c; }
function stern() { const Z = ['....#....', '...#g#...', '...#g#...', '####g####', '#ggwwggg#', '.#ggwgg#.', '..#ggg#..', '.#gg#gg#.', '.##...##.'], c = cv(9), g = c.getContext('2d'), P = { '#': '#7a4a10', g: '#ffd23f', w: '#fffbe0' }; Z.forEach((z, y) => [...z].forEach((p, x) => { if (P[p]) { g.fillStyle = P[p]; g.fillRect(x, y, 1, 1); } })); return c; }
// Lichtkranz: 12 Strahlen in Stufen, grob gerastert
function kranz() { const n = 96, c = cv(n), g = c.getContext('2d'), m = (n - 1) / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m, y - m), w = Math.atan2(y - m, x - m); if (d > m || Math.floor((w + Math.PI) / (Math.PI / 12)) % 2) continue; const a = [0.8, 0.55, 0.32, 0.14][Math.min(3, Math.floor(d / m * 4))]; g.fillStyle = `rgba(255,232,140,${a})`; g.fillRect(x, y, 1, 1); } return c; }
function glut() { const n = 40, c = cv(n), g = c.getContext('2d'), m = (n - 1) / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m, y - m) / m; if (d > 1) continue; const s = Math.floor(d * 5); g.fillStyle = ['rgba(255,255,255,.95)', 'rgba(255,246,196,.8)', 'rgba(255,222,110,.5)', 'rgba(255,200,70,.26)', 'rgba(255,190,60,.1)'][Math.min(4, s)]; g.fillRect(x, y, 1, 1); } return c; }
const cache = {};
LX.FangGrafik = {
  N,
  texturen(sc) { const t = sc.textures, auf = (k, f) => { if (!t.exists(k)) t.addCanvas(k, cache[k] || (cache[k] = f())); }; for (let q = 0; q < 4; q++) { auf('f82-s' + q, () => stueck(q, false)); auf('f82-a' + q, () => stueck(q, true)); } auf('f82-stern', stern); auf('f82-kranz', kranz); auf('f82-glut', glut); },
  bild(an) { const k = 'url' + (an ? 1 : 0); return cache[k] || (cache[k] = stueck(-1, an).toDataURL()); }
};
})();
