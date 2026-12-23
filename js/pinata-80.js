/* =====================================================================
   lexiGÓ 8.0 – Piñata (LX.Pinata80): Mit verbundenen Augen, alle rufen dir auf Spanisch zu, wohin du schlagen musst.
   ¡A la derecha! · ¡A la izquierda! · ¡Arriba! · ¡Abajo! → die passende Taste (oder Pfeiltaste). Fünf Treffer, dann platzt sie.
   Daneben schlagen kostet nichts, es wird nur gelacht. Beim ersten Mal ist eine Nachricht darin (js/story-80.js).
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, V60 = LX.V60, A = LX.Art; if (!V80 || !A) return;
const SP = () => LX.Spielstand, flag = f => !!SP().flag(f), ton = l => { if (LX.Klang60) LX.Klang60.ton(l); }, W = 320, H = 180, pick = a => a[Math.floor(Math.random() * a.length)];
const RUF = { l: ['¡A la izquierda!', 'nach links'], r: ['¡A la derecha!', 'nach rechts'], o: ['¡Arriba!', 'nach oben'], u: ['¡Abajo!', 'nach unten'] }, LACH = ['¡Ja, ja! ¡Casi!', '¡Uy! ¡Solo aire!', '¡Cuidado, Bruno!', '¡No, no! ¡Otra vez!'], JUBEL = ['¡Muy bien!', '¡Eso es!', '¡Bravo!', '¡Más, más!'];
let el = null, S = null;
const P80 = LX.Pinata80 = {
  offen: false, bereit: () => flag('u5Fest'),
  frage(scene) { LX.Story.wahl('Augen zu, Stock in die Hand. [[¿Jugamos?]]', '¡Vamos!', 'Lieber zusehen', a => { if (a === 'ja') this.start(scene); }); },
  start(scene) {
    if (!el) { el = document.createElement('div'); el.className = 'overlay pi80'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Piñata'); el.innerHTML = `<div class="pi80-b"><canvas width="${W}" height="${H}"></canvas><p class="pi80-r" lang="es" aria-live="polite"></p><div class="pi80-k">${[['l', '←', 'links'], ['o', '↑', 'oben'], ['u', '↓', 'unten'], ['r', '→', 'rechts']].map(([k, z, n]) => `<button data-p="${k}" aria-label="${n}">${z}</button>`).join('')}</div></div>`; document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { e.stopPropagation(); schlag(b.dataset.p); } }); document.addEventListener('keydown', e => { if (!P80.offen) return; const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'o', ArrowDown: 'u', a: 'l', d: 'r', w: 'o', s: 'u' }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); schlag(k); } }, true); }
    S = { scene, treffer: 0, fehl: 0, teile: [], t: 0, wackel: 0, stock: 0, wo: { x: 0, y: 0 }, ziel: null, zu: true }; this.offen = true; el.hidden = false; if (LX.UI.el.hint) LX.UI.el.hint.hidden = true; el.querySelector('.pi80-k').hidden = false; text('¡Uno, dos, tres …!', 'Hör zu, was deine Freunde rufen!'); setTimeout(ruf, 1500); this.raf = requestAnimationFrame(bild);
  }
};
const text = (es, de) => { el.querySelector('.pi80-r').innerHTML = `<b>${es}</b><small lang="de">${de || ''}</small>`; };
function ruf() { if (!P80.offen || S.fertig) return; let k; do k = pick(['l', 'r', 'o', 'u']); while (k === S.vor); S.vor = S.ziel = k; S.zu = false; text(RUF[k][0], S.fehl > 2 || S.hilf ? RUF[k][1] : ''); LX.Speech.speak(RUF[k][0]); if (S.scene && S.scene.hop) V80.sicher('Rufen', () => (S.scene.npcs || []).slice(0, 5).forEach(n => S.scene.hop(n.sprite))); }
const RICHT = { l: [-56, 0], r: [56, 0], o: [0, -26], u: [0, 26] };
function schlag(k) {
  if (!P80.offen || S.zu || S.fertig) return; S.zu = true; S.stock = 1; S.dir = k; if (k !== S.ziel) { S.fehl++; S.hilf = true; text(pick(LACH), RUF[S.ziel][0] + ' heißt „' + RUF[S.ziel][1] + '“.'); ton([[260, 0, 0.16, 0.04, 'triangle', 140]]); const z = S.ziel; setTimeout(() => { if (!P80.offen) return; S.ziel = z; S.zu = false; text(RUF[z][0], RUF[z][1]); LX.Speech.speak(RUF[z][0]); }, 1900); return; }
  S.hilf = false; S.treffer++; S.wackel = 1; S.wo = { x: RICHT[k][0], y: RICHT[k][1] }; ton([[150, 0, 0.12, 0.09, 'square', 60], [700, 0.02, 0.05, 0.05, 'square']]); regnen(S.treffer * 7); if (S.treffer >= 5) { S.fertig = true; S.zu = true; text('¡Se rompe!', 'Sie platzt!'); setTimeout(platzt, 500); return; } text(pick(JUBEL), 'Treffer ' + S.treffer + ' von 5'); setTimeout(ruf, 1250);
}
const FARB = ['#e8443a', '#ffd23f', '#3f8ae0', '#5fc05a', '#ff8ac0', '#9a6ae0', '#ffffff'];
function regnen(n) { for (let i = 0; i < n; i++) S.teile.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: 74 + (Math.random() - 0.5) * 26, vx: (Math.random() - 0.5) * 3.4, vy: -1.2 - Math.random() * 2.4, f: pick(FARB), b: Math.random() < 0.4 }); }
function platzt() { S.offen = true; regnen(120); ton([[90, 0, 0.3, 0.1, 'square', 40], [523, 0.1, 0.12, 0.06, 'square'], [659, 0.22, 0.12, 0.06, 'square'], [784, 0.34, 0.12, 0.06, 'square'], [1047, 0.46, 0.4, 0.06, 'square']]); text('¡Golosinas para todos!', 'Süßigkeiten für alle!'); LX.Speech.speak('¡Golosinas para todos!'); el.querySelector('.pi80-k').hidden = true;
  setTimeout(() => { P80.offen = false; el.hidden = true; cancelAnimationFrame(P80.raf); const sc = S.scene, erst = !flag('u5Finale'), d = V80.d(); if (LX.Story80) LX.Story80.konfetti(sc, 50); if (!d.pinata) { d.pinata = Date.now(); SP().fortunaPlus(60, 'pinata', 'pinata80'); LX.UI.toast('Bonbons für alle! +60 Fortuna', 3500); } SP().speichern(); if (erst && LX.Story80) setTimeout(() => LX.Story80.nachPinata(sc), 700); }, 3300); }
/* ---------- Bild: Garten bei Nacht, Lampions, schwingender Stern, Stock ---------- */
let grund = null;
function hinten() {
  if (grund) return grund; const { c, g } = A.cv(W, H), r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, F = ['#141a48', '#1e2660', '#2c3478', '#46408a', '#6a4a92'];
  for (let y = 0; y < 130; y++) { const t = y / 130 * 4, k = Math.floor(t); for (let x = 0; x < W; x++) r(x, y, 1, 1, A.hash(x, y, 71) < t - k ? F[k + 1] : F[k]); } for (let i = 0; i < 60; i++) r(A.hash(i, 1, 72) * W, A.hash(i, 2, 72) * 80, 1, 1, i % 4 ? '#cfd8ff' : '#ffffff'); A.ell(g, 276, 26, 11, 11, '#fff6d8'); A.ell(g, 281, 22, 9, 9, '#1e2660');
  for (let x = 0; x < W; x++) { const y = 112 - Math.abs(Math.sin(x / 17)) * 12 - Math.sin(x / 41) * 5; r(x, y, 1, 80, '#173a34'); r(x, y, 1, 2, '#2a5a48'); } for (let y = 136; y < H; y++) for (let x = 0; x < W; x += 2) { const n = A.hash(x, y, 73); r(x, y, 2, 1, n < 0.12 ? '#3a7a4a' : n > 0.9 ? '#245236' : '#2c6440'); }
  for (let x = 0; x < W; x++) r(x, 14 + Math.sin(x / W * Math.PI) * 18, 1, 1, '#0c1030'); [24, 66, 108, 212, 254, 296].forEach((x, i) => { const y = 20 + Math.sin(x / W * Math.PI) * 18; g.globalAlpha = 0.25; A.ell(g, x, y, 17, 17, '#ffd98a'); g.globalAlpha = 1; A.ell(g, x, y, 7, 8, A.shade(FARB[i], -30)); A.ell(g, x, y, 6, 7, FARB[i]); A.ell(g, x - 1, y, 2.4, 4.5, '#fff6d0'); r(x - 2, y - 9, 5, 2, '#0c1030'); }); r(W / 2 - 1, 0, 2, 20, '#0c1030');
  return (grund = c);
}
function stern(g, x, y, a, z) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round(a * 14) / 14); const f = ['#ff5a7a', '#ffd23f', '#3fc0d0', '#8ad05a', '#ff9a2e'];
  for (let k = 0; k < 5; k++) { const w = k / 5 * Math.PI * 2 - Math.PI / 2, cx = Math.cos(w), cy = Math.sin(w); for (let i = 0; i < 26; i++) { const b = (26 - i) * 0.55; const d = 8 + i, rr = (o, c, s) => { g.fillStyle = c; g.fillRect(Math.round(cx * d - cy * o) - 1, Math.round(cy * d + cx * o) - 1, s, s); }; for (let o = -b; o <= b; o += 1.4) rr(o, i % 6 < 3 ? f[k] : A.shade(f[k], 38), 3); if (i > 23) rr(0, '#ffffff', 3); } for (let i = 0; i < 9; i++) { const d = 36 + i; g.fillStyle = f[(k + i) % 5]; g.fillRect(Math.round(cx * d + Math.sin(i + z.t / 160 + k) * 2), Math.round(cy * d + i * 0.6), 2, 2); } }
  A.ell(g, 0, 0, 13, 13, '#c84a8a'); A.ell(g, 0, 0, 11.5, 11.5, '#ff8ac0'); g.fillStyle = '#2b1d1f'; g.fillRect(-6, -4, 3, 4); g.fillRect(3, -4, 3, 4); g.fillStyle = '#fff'; g.fillRect(-5, -4, 1, 1); g.fillRect(4, -4, 1, 1); g.fillStyle = '#8a2a5a'; z.wackel > 0.2 ? g.fillRect(-3, 3, 6, 4) : (g.fillRect(-4, 3, 8, 2), g.fillRect(-5, 2, 1, 1), g.fillRect(4, 2, 1, 1));
  for (let i = 0; i < z.treffer; i++) { g.fillStyle = '#4a2030'; const q = [[-14, -8], [12, -12], [-8, 14], [15, 8], [0, -20]][i]; for (let k = 0; k < 7; k++) g.fillRect(q[0] + (k % 2) * 2, q[1] + k, 2, 1); } g.restore();
}
function bild() {
  if (!P80.offen) return; P80.raf = requestAnimationFrame(bild); const g = el.querySelector('canvas').getContext('2d'); g.imageSmoothingEnabled = false; S.t += 16; g.drawImage(hinten(), 0, 0); const sw = Math.sin(S.t / 620) * (10 + S.treffer * 3) + S.wackel * S.wo.x * 0.5, px = W / 2 + sw, py = 74 + Math.cos(S.t / 310) * 3 + S.wackel * S.wo.y * 0.6; S.wackel *= 0.93;
  if (!S.offen) { g.fillStyle = '#e8d8a8'; for (let k = 0; k < py - 26; k++) g.fillRect(Math.round(W / 2 + sw * k / (py - 26)), k, 2, 1); stern(g, px, py, sw / 60 + S.wackel * 0.5, S); }
  S.teile.forEach(q => { q.vy += 0.1; q.x += q.vx; q.y += q.vy; if (q.y > 158 + (q.x % 14)) { q.y = 158 + (q.x % 14); q.vy *= -0.3; q.vx *= 0.7; } g.fillStyle = q.f; if (q.b) { g.fillRect(q.x | 0, q.y | 0, 4, 3); g.fillRect((q.x | 0) - 2, (q.y | 0) + 1, 2, 1); g.fillRect((q.x | 0) + 4, (q.y | 0) + 1, 2, 1); } else g.fillRect(q.x | 0, q.y | 0, 2, 2); });
  // Figur von hinten mit Stock
  V80.sicher('Figur zeichnen', () => { const t = S.scene.player.texture, f = t.get(12); g.drawImage(t.getSourceImage(), f.cutX, f.cutY, f.cutWidth, f.cutHeight, W / 2 - 24, 104, 48, 72); g.fillStyle = '#e8443a'; g.fillRect(W / 2 - 15, 122, 30, 6); g.fillRect(W / 2 + 12, 126, 5, 9); }); S.stock *= 0.9; const s = S.stock, d = { l: [-1, -0.4], r: [1, -0.4], o: [0.2, -1], u: [0.5, -0.1] }[S.dir || 'o']; for (let k = 0; k < 46; k++) { const ax = W / 2 + 16 + (s > 0.05 ? d[0] * k * s : k * 0.15), ay = 142 + (s > 0.05 ? d[1] * k * s - k * (1 - s) * 0.9 : -k * 0.9); g.fillStyle = k % 9 < 4 ? '#e8443a' : '#fff2d8'; g.fillRect(Math.round(ax), Math.round(ay), 4, 3); }
}
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || P80.offen; };
void V60;
})();
