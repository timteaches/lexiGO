/* =====================================================================
   8.1 – Ränder der neueren Gebiete: Waldsaum oben und an den Seiten (vorher leerer dunkler Rasen), Häuserzeilen hinter der Hauptstraße
   von Villamar, Fußballtore an der Linie, Pádel-Platz mit Seitenwänden, Häuserzeile nicht mehr am Kartenrand abgeschnitten.
   Die Randbäume haben keine Kollision und liegen nur in der ohnehin gesperrten Randzone. Schalter: #aus-grafik81
   ===================================================================== */
(function () {
if (!window.LX || !LX.V81 || !LX.Content || !LX.TYPES_EXTRA || !LX.TYPES_EXTRA.u4torl) return;
const G = LX.Content.gebiete, T = 16;
Object.assign(LX.TYPES_EXTRA, { wald81: { tex: o => 'tree-' + (o.v || 'wald'), coll: null, sway: true, sw: 13 }, b81stadt: { tex: o => 'b81-stadt-' + o.w, coll: o => [-o.w / 2, -90, o.w, 88], sw: 0 } });
const ART = ['wald', 'round', 'wald', 'wald', 'olive'];
// von, bis in Kacheln; frei = Lücken [x0, x1] in Kacheln
function oben(id, { von = 0, bis, frei = [], reihen = [[22, 0], [40, 10]] } = {}) {
  const D = G[id]; if (!D) return; const R = LX.Art.rng(811 + id.length * 7), W = D.w * T, b = bis == null ? W : bis * T;
  reihen.forEach(([y, v]) => { for (let x = von * T - 4 + v; x < b + 12; x += 21) { const X = x + R() * 6, Y = y + R() * 4, art = ART[Math.floor(R() * 5)]; if (frei.some(([p, q]) => X > p * T - 14 && X < q * T + 14)) continue; D.objects.push({ k: 'wald81', v: art, x: X / T, y: Y / T, kein: true }); } });
}
function seite(id, rechts, y0, y1, raus = 0) { const D = G[id]; if (!D) return; const R = LX.Art.rng(911 + id.length * 5 + (rechts ? 3 : 0)), W = D.w * T; for (let y = y0 * T; y < y1 * T; y += 20) D.objects.push({ k: 'wald81', v: ART[Math.floor(R() * 5)], x: (rechts ? W - 3 + raus - R() * 5 : 3 - raus + R() * 5) / T, y: (y + R() * 5) / T, kein: true }); }
oben('casa_calle'); oben('casa_jardin', { von: 19.8 }); oben('u3_estacion', { frei: [[4.2, 7.8]] }); oben('u3_pueblo'); oben('u3_granja'); oben('u4_patio'); oben('u5_playa', { frei: [[47, 51]] }); oben('u5_jardin', { frei: [[13.6, 18.4]] });
seite('u4_patio', false, 4, 19); seite('u4_patio', true, 4, 30, 9); seite('u5_jardin', false, 4, 23); seite('u5_jardin', true, 4, 23); seite('u5_centro', false, 21.5, 26); seite('u5_centro', true, 22, 26);
// unterhalb der Karte (die Kamera zeigt bei Gesprächen 72 px mehr): Bäume statt leerer Fläche
function unten(id, frei = []) { const D = G[id]; if (!D) return; const R = LX.Art.rng(611), W = D.w * T, H = D.h * T; [30, 50, 70, 90].forEach((y, i) => { for (let x = -4 + (i % 2) * 10; x < W + 12; x += 21) { const X = x + R() * 6; if (frei.some(([p, q]) => X > p * T - 14 && X < q * T + 14)) continue; D.objects.push({ k: 'wald81', v: ART[Math.floor(R() * 5)], x: X / T, y: (H + y + R() * 4) / T, kein: true }); } }); }
unten('u3_estacion'); unten('u5_centro', [[43, 47]]);
if (G.u5_centro) { const D = G.u5_centro; D.ground.unshift({ t: 'plaza', r: [0, 7, 58, 5] }); D.objects.unshift({ k: 'b81stadt', x: 29, y: 7.4, w: 928, kein: true });
  D.objects.forEach(o => { if (o.k === 'u5zeile') o.x = 8.2; }); [[4.4, 9.6, 'orange'], [18.2, 9.4, 'round'], [41, 9.6, 'lemon'], [49, 9.4, 'round']].forEach(([x, y, v]) => D.objects.push({ k: 'tree', x, y, v })); [[28, 9], [39.4, 8.8]].forEach(([x, y]) => D.objects.push({ k: 'lantern', x, y })); }
if (G.u4_patio) { const D = G.u4_patio; D.objects = D.objects.filter(o => o.k !== 'u4tor'); const N = LX.Content.requisiten; N.u4torl = N.u4torr = N.u4tor; D.objects.push({ k: 'u4torl', x: 34.6, y: 17.6 }, { k: 'u4torr', x: 48.6, y: 17.6 }, { k: 'u4padelseite', x: 35.7, y: 29.9, kein: true }, { k: 'u4padelseite', x: 47.5, y: 29.9, kein: true }); D.objects.forEach(o => { if (o.k === 'u4padelnetz') o.y = 30; if (o.k === 'u4korb') { o.x = 47.6; o.y = 21.6; } if (o.k === 'bench' && o.x === 44) o.x = 42.4; }); D.decals29.push(['b81korb', 45.2, 20.2, 4.4, 2.6]); }
if (LX.Art.BODEN29) LX.Art.BODEN29.b81korb = function (g, x, y, w, h) { const P = LX.Art.pen(g, x, y); for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) { const n = LX.Art.hash(x + k, y + j, 921); P.p(k, j, n < 0.1 ? '#b05a3a' : n > 0.92 ? '#d0785a' : '#c2684a'); } P.r(0, 0, w, 1, '#8a4028'); P.r(0, h - 1, w, 1, '#8a4028'); P.r(0, 0, 1, h, '#8a4028'); P.r(w - 1, 0, 1, h, '#8a4028'); const m = w >> 1; P.r(m - 12, 2, 24, 1, '#fff4e4'); P.r(m - 12, 2, 1, h - 12, '#fff4e4'); P.r(m + 11, 2, 1, h - 12, '#fff4e4'); for (let a = 0; a <= 24; a++) { const t = Math.PI * a / 24; P.p(m - 1 + Math.round(Math.cos(t) * 12), h - 11 + Math.round(Math.sin(t) * 7), '#fff4e4'); } };
})();
