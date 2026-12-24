/* lexiGÓ 9.0 – Kampfarena „acuario90“: Tunnel unter dem Haibecken (Aufbau wie js/arenen-80.js) */
(function () {
'use strict';
const AB = window.LX && LX.ArenaBild; if (!AB || !LX.V90) return;
const { MUSTER, rect, ell, mix, hash } = AB, A = LX.Art, OUT = AB.OUT, rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hai = (g, x, y, s, d, f) => { ell(g, x, y, 22 * s, 6 * s, f); ell(g, x + 2 * d, y + 2 * s, 19 * s, 3.6 * s, mix(f, '#dff0f8', 0.5)); for (let k = 0; k < 9 * s; k++) { rect(g, x - 2 * s + (d > 0 ? 0 : -4 * s) + k * 0.4 * d, y - 13 * s + k, 6 * s - k * 0.4, 1, f); rect(g, x - d * (20 * s + k * 0.6), y - 7 * s + k, 4 * s, 1, f); rect(g, x - d * (20 * s + k * 0.5), y + 7 * s - k, 3 * s, 1, f); } rect(g, x + d * 15 * s, y - 2, 2, 2, '#06121e'); };
MUSTER.acuario90 = {
  himmel: null, wolken: false, fahnen: null, horizont: 0.4, dick: 0.05,
  boden: { nearH: 13, nearW: 58, versatz: 0.5, pal: ['#23506e', '#1f4864', '#285878', '#1c4460'], fuge: '#122e44', hell: '#5fb8d0', dunst: '#1a5a7e', modus: 'platte' }, licht: { tint: '#041224', warm: '#a8f0ff', rand: 1.35 },
  kulisse(g, cw, yH) {
    for (let y = 0; y < yH; y++) rect(g, 0, y, cw, 1, mix('#2f9ac0', '#0c3a5a', Math.min(1, y / yH * 1.05))); for (let i = 0; i < 7; i++) { g.globalAlpha = 0.09; for (let y = 0; y < yH; y++) rect(g, cw * (0.06 + i * 0.15) + y * 0.3, y, 9 + y * 0.09, 1, '#dffaff'); g.globalAlpha = 1; }
    for (let x = 0; x < cw; x++) { const h = 9 + Math.sin(x / 23) * 4 + Math.sin(x / 7) * 1.5; rect(g, x, yH - 7 - h, 1, h + 7, '#164a64'); rect(g, x, yH - 7 - h, 1, 1, '#3f8aa0'); } for (let i = 0; i < 16; i++) { const x = hash(i, 1, 101) * cw, h = 14 + hash(i, 2, 101) * 24, f = i % 2 ? '#1f7a5a' : '#2a946a'; for (let k = 0; k < h; k++) rect(g, x + Math.sin(k / 6 + i) * 3, yH - 8 - k, 2, 1, f); }
    hai(g, cw * 0.3, yH * 0.34, 1, 1, '#2f5a74'); hai(g, cw * 0.72, yH * 0.52, 0.7, -1, '#28506a'); for (let i = 0; i < 26; i++) { const x = hash(i, 3, 101) * cw, y = 6 + hash(i, 4, 101) * (yH - 34), f = ['#ff9a3a', '#ffd23f', '#ff8ac0', '#8fe8ff'][i % 4], d = i % 2 ? 1 : -1; rect(g, x, y, 5, 3, f); rect(g, x - d * 3 + (d < 0 ? 2 : 0), y - 1, 2, 5, f); rect(g, x + (d > 0 ? 4 : 0), y, 1, 1, '#06121e'); } for (let i = 0; i < 40; i++) ell(g, hash(i, 5, 101) * cw, hash(i, 6, 101) * yH * 0.9, 1 + hash(i, 7, 101), 1 + hash(i, 7, 101), '#bff0ff');
    // Rippen des Glastunnels
    const n = 6; for (let i = 0; i <= n; i++) { const x = Math.round(cw * i / n); rect(g, x - 2, 0, 5, yH, '#0e2636'); rect(g, x - 1, 0, 2, yH, '#3f6a80'); } rect(g, 0, 0, cw, 5, '#0e2636'); rect(g, 0, 5, cw, 1, '#5f9ab0'); rect(g, 0, yH - 7, cw, 8, '#0e2636'); rect(g, 0, yH - 7, cw, 1, '#5f9ab0'); for (let x = 6; x < cw; x += 16) rect(g, x, yH - 4, 6, 2, '#7fe8ff');
  },
  seiten(g, cw, ch, yH) { const kiste = (x, d) => { const y = yH + 12; for (let j = 0; j < 2; j++) { rect(g, x - 14, y - 11 - j * 12, 28, 11, OUT); rect(g, x - 13, y - 10 - j * 12, 26, 9, '#3f5a6a'); [0, 1, 2].forEach(k => { const q = x - 10 + k * 8, f = ['#8fe0f0', '#ffd86a', '#ff9ac0'][(k + j) % 3]; rect(g, q, y - 18 - j * 12, 5, 9, mix(f, '#0a2030', 0.35)); rect(g, q + 1, y - 17 - j * 12, 3, 7, f); rect(g, q + 1, y - 20 - j * 12, 3, 2, '#a8703a'); }); } void d; }; kiste(Math.round(cw * 0.07), 1); kiste(Math.round(cw * 0.93), -1); },
  platz: () => ({ kante: t => rgb(t < 0.25 ? '#7fe8ff' : '#0e3048'), flaeche(r, a) { if (r > 0.94) return rgb('#8fe8f8'); if (r > 0.86) { const k = Math.floor((a + Math.PI) / (Math.PI / 20)); return rgb(k % 2 ? '#1f7a9a' : '#2f9ab8'); } if (r > 0.83) return rgb('#ffd86a'); const w = Math.sin(r * 30 + Math.sin(a * 5) * 1.8); if (r < 0.2) return rgb(r < 0.12 ? '#dffaff' : '#5fc8e0'); return rgb(w > 0.3 ? '#3fa8c4' : w < -0.6 ? '#1f6a8a' : '#2f8aaa'); } })
};
if (LX.Arena && LX.Arena.SCHWEB) Object.assign(LX.Arena.SCHWEB, { acuario90: { farben: ['#dffaff', '#8fe8ff', '#ffffff'], n: 22, art: 'staub' } });
const k0 = A.kampfHintergrund; if (k0) A.kampfHintergrund = function (scene, name) { return k0.call(this, scene, name === 'acuario90' ? 'zuhause' : name); };
})();
