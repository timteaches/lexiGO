/* =====================================================================
   lexiGÓ 7.0 – Füttern von Hand (LX.Fuettern70)
   Das Monster steht groß in seiner Box. Die Antworten sind Teller mit Essen: hinziehen (oder antippen). Kommt das Essen näher, geht das
   Maul auf; dann schnappt es zu, kaut, krümelt und freut sich. Falsch: Es schüttelt den Kopf und schiebt den Teller zurück.
   Jedes Monster hat ein Lieblingsessen (fest je Spielstand). Wer es erwischt, bekommt zwei Herzpunkte dazu. Streicheln: über das Monster wischen,
   einmal je Mahlzeit ein Herzpunkt. Fragen, Auswertung und Herzen bleiben in stall-fuettern-47.js. Schalter: #aus-fuettern70
   ===================================================================== */
(function () {
'use strict';
const V70 = LX.V70, V60 = LX.V60, V = LX.V46, ST = LX.Stall, D = LX.Dojo, A = LX.Art; if (!V70 || !ST || !ST.an || !ST.Grafik || !D || V70.aus('fuettern70')) return;
const G = ST.Grafik, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, esc = V.esc, pick = a => a[Math.floor(Math.random() * a.length)], shiny = a => LX.Shiny && LX.Shiny.zeigt(a) ? 's' : false, sicher = V70.sicher;
const name = a => LX.V49 ? LX.V49.anzeige(a) : LS().monster(a).name;

/* ---------- Essen (24 × 24) ---------- */
const E = (x, y, a, b, f) => ['e', x, y, a, b, f], R = (x, y, w, h, f) => ['r', x, y, w, h, f];
const ESSEN = [
  { es: 'la manzana', de: 'der Apfel', z: [E(12, 14, 8, 8, '#b82a22'), E(11, 13, 7, 7, '#e8483a'), E(8, 10, 3, 3, '#ff9a8a'), R(12, 3, 2, 5, '#6a4020'), E(16, 4, 3.4, 2, '#5fb84a'), R(7, 9, 2, 2, '#ffffff')] },
  { es: 'el queso', de: 'der Käse', z: [...Array.from({ length: 17 }, (_, i) => R(3 + i, 14 - i * 0.55, 1, 6 + i * 0.55, i > 14 ? '#e0a020' : '#ffd23f')), R(3, 19, 18, 2, '#d8901a'), E(9, 16, 2, 2, '#e0a020'), E(15, 13, 2.4, 2.4, '#e0a020'), E(14, 18, 1.4, 1.4, '#e0a020'), R(4, 14, 3, 1, '#fff0a0')] },
  { es: 'la zanahoria', de: 'die Karotte', z: [...Array.from({ length: 15 }, (_, i) => R(8 + i * 0.35 - (15 - i) * 0.22 + 1, 7 + i, (15 - i) * 0.62 + 1, 1, i % 4 === 3 ? '#d8661a' : '#ff9432')), R(6, 1, 2, 7, '#3f8a35'), R(10, 0, 2, 8, '#6cc050'), R(14, 2, 2, 6, '#3f8a35'), R(8, 9, 2, 4, '#ffc080')] },
  { es: 'las uvas', de: 'die Trauben', z: [[7, 9], [12, 8], [17, 9], [9, 13], [15, 13], [12, 17], [12, 13]].flatMap(([x, y]) => [E(x, y, 3.4, 3.4, '#5c2f94'), E(x, y, 2.7, 2.7, '#8a52cc'), R(x - 2, y - 2, 1, 1, '#e0c4ff')]).concat([R(12, 1, 2, 5, '#6a4020'), E(17, 4, 4, 2.4, '#5fb84a')]) },
  { es: 'el pescado', de: 'der Fisch', z: [E(10, 13, 8, 5.4, '#2f7ab8'), E(10, 13, 7, 4.4, '#5ab4ea'), E(10, 15, 6, 2.4, '#d0f0ff'), ...Array.from({ length: 6 }, (_, i) => R(16 + i, 13 - i, 1, i * 2 + 1, '#3f86d8')), R(5, 11, 2, 2, '#ffffff'), R(5, 12, 1, 1, '#14262a'), R(10, 7, 5, 2, '#2f7ab8')] },
  { es: 'el pan', de: 'das Brot', z: [E(12, 14, 10, 6.4, '#a8622c'), E(12, 13, 9, 5.4, '#dc9a52'), E(12, 12, 7, 3.6, '#f0bc78'), R(6, 9, 2, 5, '#fbe0b0'), R(11, 8, 2, 6, '#fbe0b0'), R(16, 9, 2, 5, '#fbe0b0')] },
  { es: 'el plátano', de: 'die Banane', z: [...Array.from({ length: 17 }, (_, i) => R(3 + i, 7 + Math.sin(i / 16 * Math.PI) * 9, 2, 5, '#ffd83f')), ...Array.from({ length: 17 }, (_, i) => R(3 + i, 11 + Math.sin(i / 16 * Math.PI) * 9, 2, 1, '#d8a020')), R(2, 5, 3, 4, '#6a4a20'), R(19, 7, 2, 2, '#6a4a20'), R(8, 13, 5, 1, '#fff4b0')] },
  { es: 'la galleta', de: 'der Keks', z: [E(12, 12, 9, 9, '#a8662c'), E(11.5, 11.5, 8, 8, '#e0a45c'), ...[[7, 8], [13, 6], [16, 12], [10, 13], [14, 17], [7, 15]].map(([x, y]) => R(x, y, 3, 3, '#4a2814')), R(8, 5, 3, 1, '#f8d090')] },
  { es: 'la miel', de: 'der Honig', z: [E(12, 14, 8.4, 8, '#8a4a14'), E(12, 14, 7.4, 7, '#f0a01e'), R(6, 5, 12, 4, '#8a4a14'), R(7, 4, 10, 4, '#e8c890'), E(9, 13, 2, 4, '#ffd880'), R(8, 13, 9, 5, '#fff0c0'), E(12, 15, 2, 1.6, '#8a4a14')] },
  { es: 'la sandía', de: 'die Wassermelone', z: [...Array.from({ length: 11 }, (_, i) => R(12 - Math.sqrt(121 - i * i), 9 + i, Math.sqrt(121 - i * i) * 2, 1, '#2f7a34')), ...Array.from({ length: 9 }, (_, i) => R(12 - Math.sqrt(90 - i * i), 9 + i, Math.sqrt(90 - i * i) * 2, 1, '#d8f0b0')), ...Array.from({ length: 8 }, (_, i) => R(12 - Math.sqrt(72 - i * i), 9 + i, Math.sqrt(72 - i * i) * 2, 1, '#f0505a')), R(8, 11, 1, 2, '#2a1014'), R(12, 13, 1, 2, '#2a1014'), R(16, 11, 1, 2, '#2a1014')] },
  { es: 'la fresa', de: 'die Erdbeere', z: [...Array.from({ length: 14 }, (_, i) => { const b = i < 5 ? 5.5 + i * 0.6 : 8 - (i - 5) * 0.85; return R(12 - b, 7 + i, b * 2, 1, i > 9 ? '#b81e30' : '#e8344a'); }), R(5, 5, 14, 2, '#3f8a35'), R(8, 3, 3, 3, '#6cc050'), R(13, 3, 3, 3, '#6cc050'), R(11, 1, 2, 4, '#3f8a35'), ...[[8, 10], [13, 10], [16, 12], [10, 14], [14, 15]].map(([x, y]) => R(x, y, 1, 1, '#ffe88a'))] },
  { es: 'el tomate', de: 'die Tomate', z: [E(12, 14, 9, 7.4, '#b02a1c'), E(11.5, 13.5, 8, 6.4, '#e8452e'), E(8, 11, 2.6, 2, '#ff9a80'), R(8, 6, 8, 2, '#3f8a35'), R(11, 3, 2, 5, '#3f8a35'), R(6, 8, 3, 1, '#5fb84a'), R(15, 8, 3, 1, '#5fb84a')] }
];
const bildCache = {};
function essen(i) {
  if (bildCache[i]) return bildCache[i]; const { c, g } = V60.cv(26, 26), t = V60.cv(26, 26); ESSEN[i].z.forEach(([k, x, y, a, b, f]) => { if (k === 'e') A.ell(t.g, x + 1, y + 1, a, b, f); else { t.g.fillStyle = f; t.g.fillRect(Math.round(x + 1), Math.round(y + 1), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); } });
  const d = t.g.getImageData(0, 0, 26, 26).data, an = (x, y) => x >= 0 && y >= 0 && x < 26 && y < 26 && d[(y * 26 + x) * 4 + 3] > 60; g.fillStyle = '#2a1410'; for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) if (!an(x, y) && (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1))) g.fillRect(x, y, 1, 1); g.drawImage(t.c, 0, 0);
  const u = V60.gross(c, 4); return (bildCache[i] = { c, u: u.toDataURL() });
}
const liebling = art => { if (art === ST.TROG) return -1; const r = V.saat('essen' + (SP().daten.spielerId || '') + art); r(); return Math.floor(r() * ESSEN.length); };

/* ---------- Stallbox: Hintergrund ---------- */
function szene(w, h, bo) {
  const { c, g } = V60.cv(w, h), r = (x, y, a, b, f, o) => { if (o != null) g.globalAlpha = o; g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); g.globalAlpha = 1; }, ell = (x, y, a, b, f, o) => { if (o != null) g.globalAlpha = o; A.ell(g, x, y, a, b, f); g.globalAlpha = 1; }, z = (i, k) => A.hash(i, k, 7), li = ST.licht(), m = Math.round(w / 2);
  // Bretterwand mit Maserung
  for (let x = 0, i = 0; x < w; x += 15, i++) { r(x, 0, 15, bo, ['#9a5a36', '#8e5030', '#a4623c', '#935433'][i % 4]); r(x, 0, 1, bo, '#56301c'); r(x + 1, 0, 1, bo, '#b87a50'); for (let k = 0; k < bo / 26; k++) { const y = z(i, k) * bo; r(x + 3 + z(i, k + 9) * 8, y, 1, 7 + z(k, i) * 9, '#7c4428'); if (z(i, k + 4) > 0.8) { ell(x + 8, y, 2.4, 3.2, '#6a3820'); ell(x + 8, y, 1.2, 1.8, '#8e5030'); } } }
  // Fenster mit Landschaft
  const fx = Math.round(w * (w > 230 ? 0.2 : 0.17)), fw = Math.min(58, Math.round(w * 0.22)), fh = Math.min(50, Math.round(bo * 0.44)), fy = Math.round(bo * 0.2), H = { nacht: ['#141c46', '#2a3a78', '#1f3a34', '#18302c'], morgen: ['#ff9a7a', '#ffe0a4', '#86b45a', '#6a9a48'], tag: ['#6cc0ee', '#d4f2fc', '#7cc456', '#5aa644'], abend: ['#7a4a94', '#f8906a', '#5a7a44', '#466438'] }[li];
  r(fx - fw / 2 - 5, fy - 5, fw + 10, fh + 10, '#3e2214'); r(fx - fw / 2 - 3, fy - 3, fw + 6, fh + 6, '#c8905a'); for (let y = 0; y < fh; y++) r(fx - fw / 2, fy + y, fw, 1, y < fh * 0.3 ? H[0] : y < fh * 0.62 ? (y % 2 ? H[0] : H[1]) : H[1]);
  for (let x = 0; x < fw; x++) { const a = fh * 0.62 + Math.sin(x / 9) * 3, b = fh * 0.76 + Math.sin(x / 6 + 2) * 2; r(fx - fw / 2 + x, fy + a, 1, fh - a, H[2]); r(fx - fw / 2 + x, fy + b, 1, fh - b, H[3]); }
  if (li === 'nacht') { ell(fx + fw * 0.24, fy + 9, 4.4, 4.4, '#fff4cc'); for (let i = 0; i < 9; i++) r(fx - fw / 2 + 2 + z(i, 1) * (fw - 4), fy + 2 + z(i, 2) * fh * 0.45, 1, 1, '#ffffff'); } else { ell(fx + fw * 0.22, fy + 9, 4, 4, li === 'tag' ? '#fff6b0' : '#ffd890'); ell(fx - fw * 0.18, fy + 11, 7, 2.6, '#ffffff', 0.85); ell(fx - fw * 0.12, fy + 9, 4, 2.6, '#ffffff', 0.85); }
  r(fx - 1, fy, 3, fh, '#c8905a'); r(fx - fw / 2, fy + fh * 0.48, fw, 3, '#c8905a'); r(fx - fw / 2 - 8, fy + fh + 4, fw + 16, 4, '#e0ac74'); r(fx - fw / 2 - 8, fy + fh + 8, fw + 16, 1, '#3e2214');
  [[-0.32, '#e8443a'], [-0.05, '#ffd23f'], [0.26, '#ff8fb0']].forEach(([a, f]) => { const x = fx + a * fw; r(x - 3, fy + fh - 1, 7, 6, '#c8603a'); r(x - 4, fy + fh - 2, 9, 2, '#e08050'); r(x, fy + fh - 8, 1, 6, '#3f8a35'); ell(x + 0.5, fy + fh - 9, 2.6, 2.6, f); r(x, fy + fh - 9, 1, 1, '#fff6c0'); });
  // Regal mit Gläsern
  const rx = Math.round(w * (w > 230 ? 0.8 : 0.84)), rw = Math.min(70, Math.round(w * 0.26)); [0.3, 0.56].forEach((f, k) => { const y = Math.round(bo * f) + 8; r(rx - rw / 2, y, rw, 4, '#c8905a'); r(rx - rw / 2, y + 4, rw, 1, '#3e2214'); r(rx - rw / 2 + 4, y + 5, 3, 5, '#6a3c22'); r(rx + rw / 2 - 7, y + 5, 3, 5, '#6a3c22'); const n = Math.floor(rw / 13); for (let i = 0; i < n; i++) { const x = rx - rw / 2 + 4 + i * 13; if ((i + k) % 3 === 2) { g.drawImage(essen((i * 5 + k * 3 + 1) % 12).c, x - 5, y - 17, 18, 18); continue; } r(x, y - 12, 9, 12, '#d8eef4', 0.85); r(x + 1, y - 8, 7, 7, ['#e8443a', '#ffb83a', '#8a52cc', '#5fb84a'][(i + k * 2) % 4]); r(x, y - 14, 9, 3, '#b87a44'); r(x + 1, y - 10, 1, 8, '#ffffff', 0.8); } });
  // Balken und Laternenhaken
  r(0, 0, w, 8, '#5a3420'); r(0, 7, w, 2, '#3e2214'); r(0, 1, w, 1, '#8a5a38'); [Math.round(w * 0.36), Math.round(w * 0.64)].forEach(x => { r(x - 4, 0, 8, bo, '#6e4028'); r(x - 4, 0, 1, bo, '#a06a44'); r(x + 3, 0, 1, bo, '#3e2214'); for (let k = 0; k < 13; k++) { r(x - 5 - k, 8 + (12 - k), 5, 1, '#6e4028'); r(x + k, 8 + (12 - k), 5, 1, '#6e4028'); } });
  // Boden: Bretter in der Tiefe, Stroh
  for (let y = bo; y < h; y++) { const t = (y - bo) / (h - bo); r(0, y, w, 1, Math.floor(t * t * 9 + t * 4) % 2 ? '#b8824c' : '#c08c56'); } for (let i = -9; i <= 9; i++) for (let y = bo; y < h; y += 1) { const t = (y - bo) / (h - bo); r(m + i * (w / 15) * (0.75 + t * 0.8), y, 1, 1, '#8a5a32'); }
  r(0, bo - 3, w, 4, '#4a2a18'); r(0, bo + 1, w, 5, '#2a140a', 0.25);
  const stroh = (x, y, b, hh, n, s) => { for (let i = 0; i < n; i++) { const a = z(i, s) * 6.28, d = Math.sqrt(z(i, s + 1)), X = x + Math.cos(a) * b * d, Y = y + Math.sin(a) * hh * d; r(X, Y, 3 + z(i, s + 2) * 5, 1, ['#b8862c', '#dcb04a', '#f0cf74', '#fbe8a4'][i % 4]); if (i % 5 === 0) r(X + 1, Y - 1, 2, 1, '#fbe8a4'); } };
  ell(m, bo + (h - bo) * 0.36, Math.min(w * 0.34, 92), Math.max(7, (h - bo) * 0.24), '#c89a3c', 0.75); ell(m, bo + (h - bo) * 0.33, Math.min(w * 0.31, 84), Math.max(5, (h - bo) * 0.18), '#e4bc58', 0.8); stroh(m, bo + (h - bo) * 0.36, Math.min(w * 0.36, 98), (h - bo) * 0.27, 210, 3);
  // Heuhaufen und Eimer
  if (w > 200) { const hx = w - 26, hy = bo + 14; ell(hx, hy - 10, 27, 18, '#a87a28'); ell(hx - 2, hy - 12, 24, 16, '#d8ac44'); ell(hx - 7, hy - 18, 13, 8, '#f0cf74'); stroh(hx - 2, hy - 11, 23, 14, 90, 11); const ex = 24, ey = bo + 17; for (let k = 0; k < 14; k++) r(ex - 9 + k * 0.2, ey - 14 + k, 18 - k * 0.4, 1, k % 5 === 3 ? '#5a6a7a' : '#98a8b8'); r(ex - 9, ey - 15, 18, 2, '#c8d8e4'); ell(ex, ey - 14, 7, 1.6, '#4aa4e0'); }
  const set = (id, x, y) => { const b = G.ding(id); g.drawImage(b, Math.round(x - b.width / 2), Math.round(y - b.height)); }; if (w > 200) { if (ST.hat('guitarra')) set('guitarra', w * 0.36, bo + 5); if (ST.hat('flores')) set('flores', w * 0.66, bo + 7); if (ST.hat('pelota')) set('pelota', w * 0.3, h - 8); }
  // Licht aus dem Fenster
  const F = { tag: ['255,248,214', 0.2], morgen: ['255,196,130', 0.28], abend: ['255,150,110', 0.2], nacht: ['150,170,255', 0.13] }[li]; [0, 1].forEach(k => { g.fillStyle = `rgba(${F[0]},${F[1]})`; g.beginPath(); const x = fx - fw / 2 + k * fw / 2 + 2; g.moveTo(x, fy); g.lineTo(x + fw / 2 - 5, fy); g.lineTo(x + fw / 2 + w * 0.36, h); g.lineTo(x + w * 0.24, h); g.fill(); });
  if (li === 'nacht') r(0, 0, w, h, '#0c1440', 0.26); if (li === 'abend') r(0, 0, w, h, '#501c50', 0.12); const v = g.createRadialGradient(m, h * 0.55, h * 0.3, m, h * 0.55, Math.max(w, h) * 0.62); v.addColorStop(0, 'rgba(20,8,2,0)'); v.addColorStop(1, 'rgba(20,8,2,.42)'); g.fillStyle = v; g.fillRect(0, 0, w, h); return c;
}
/* ---------- Bühne ---------- */
const S = LX.Fuettern70 = { ESSEN, essen, liebling, szene, el: null, art: null, zu: null, teile: [], nah: null, st: null, karten: false };
function baue() {
  if (S.el && S.el.isConnected) return; S.el = document.createElement('div'); S.el.className = 's47-buehne f70-b'; S.el.innerHTML = '<canvas></canvas><div class="f70-ruf" hidden></div>'; D.el.body.before(S.el); S.cv = S.el.querySelector('canvas'); D.el.root.querySelector('.dj2').classList.add('f70');
  // Streicheln
  let v = null; const st = S.el; const auf = e => { if (S.zieh || !S.art || S.st) return; const r = st.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, m = S.mon; if (!m || x < m.x || x > m.x + m.w || y < m.y || y > m.y + m.h) { v = null; return; } if (v) { S.strich = (S.strich || 0) + Math.hypot(x - v[0], y - v[1]); if (S.strich > 90) { S.strich = 0; streicheln(x, y); } } v = [x, y]; };
  st.addEventListener('pointermove', auf); st.addEventListener('pointerdown', e => { v = null; auf(e); }); st.addEventListener('pointerup', () => { v = null; });
}
function streicheln(x, y) {
  const t = performance.now(); S.kuschel = t; for (let i = 0; i < 3; i++) S.teile.push({ a: 'herz', t: t + i * 90, x: x / S.f + (i - 1) * 7, y: y / S.f - 4, vx: (i - 1) * 6, vy: -26, d: 900 }); V.klang([[520 + Math.random() * 60, 0, 0.09, 0.03, 'triangle'], [620, 0.08, 0.1, 0.03, 'triangle']]);
  const R = D.runde, zeig = S.zeig; if (R && !R.kuschel70 && zeig) { R.kuschel70 = true; const n = ST.plus(zeig, 1); SP().speichern(); ruf(n ? 'Das tut gut! +1 Herzpunkt' : '¡Qué gusto!', 'ok', 1500); schildNeu(); }
}
function ruf(t, k, ms) { const r = S.el && S.el.querySelector('.f70-ruf'); if (!r) return; r.innerHTML = t; r.className = 'f70-ruf ' + (k || ''); r.hidden = false; void r.offsetWidth; r.classList.add('auf'); clearTimeout(S.rufT); S.rufT = setTimeout(() => { r.hidden = true; }, ms || 1700); }
const schildHtml = () => { const a = S.art, zeig = S.zeig; if (a === ST.TROG) return `<b>Der große Trog</b><small>${zeig ? esc(name(zeig)) + ' isst heute mit' : 'Futter für alle'}</small>`; const L = ST.liebling(a), F = liebling(a), k = V70.d().essen[a]; return `<b>${esc(name(a))}</b>${ST.herzen(ST.stufe(a))}<small>Lieblingswort: ${ST.kenntLiebling(a) && L ? `<span lang="es">${esc(L.es)}</span>` : '???'}</small><small class="f70-le">Lieblingsessen: ${k ? `<img alt="" src="${essen(F).u}"><span lang="es">${esc(ESSEN[F].es)}</span>` : '???'}</small>`; };
const schildNeu = () => { const s = D.el.body.querySelector('.f70-schild'); if (s) s.innerHTML = schildHtml(); };
function zeige(art) {
  baue(); const bg = SP().begleiter(), zeig = art === ST.TROG ? (bg ? bg.art : null) : art, neu = S.art !== art || !S.raf; S.art = art; S.zeig = zeig; if (neu || !(S.st && S.st.ok)) S.st = null; S.nah = null;
  if (neu) { const e = zeig && ST.eintrag(zeig); S.fr = zeig ? A.animFrames(zeig, (e && e.stufe) || 1, shiny(zeig)) : null; S.mund = (MAUL[String(zeig).replace('mon_', '')] || [])[((e && e.stufe) || 1) - 1] || [0.15, 0.35]; S.ein = performance.now(); S.teile = []; S.grenze = S.fr ? grenze(S.fr[0]) : null; if (!S.raf) S.raf = requestAnimationFrame(takt); }
}
// Maul je Stufe als Anteil des sichtbaren Bildes (die Werte der Attacken zeigen auf den Ausgangspunkt des Effekts, nicht immer aufs Maul)
const MAUL = { holamander: [[0.07, 0.6], [0.05, 0.44], [0.06, 0.32]], serpiente: [[0.13, 0.5], [0.15, 0.38], [0.1, 0.26]], amigockel: [[0.08, 0.42], [0.1, 0.42], [0.08, 0.28]], hablarabe: [[0.07, 0.4], [0.06, 0.38], [0.05, 0.36]], quedagato: [[0.17, 0.53], [0.12, 0.43], [0.12, 0.32]], actividachs: [[0.1, 0.5], [0.06, 0.47], [0.07, 0.34]], casaki: [[0.14, 0.5], [0.2, 0.42], [0.32, 0.38]], habitacioninja: [[0.27, 0.52], [0.3, 0.42], [0.3, 0.36]], prepositum: [[0.42, 0.52], [0.4, 0.38], [0.42, 0.36]], hobbee: [[0.33, 0.5], [0.27, 0.46], [0.3, 0.42]], erizir: [[0.42, 0.62], [0.4, 0.62], [0.42, 0.6]], familiameise: [[0.28, 0.72], [0.2, 0.66], [0.2, 0.76]], adjetivari: [[0.13, 0.55], [0.13, 0.62], [0.2, 0.4]], mascotiger: [[0.1, 0.62], [0.16, 0.52], [0.14, 0.38]], datortuga: [[0.08, 0.64], [0.08, 0.66], [0.05, 0.66]], chronologia: [[0.08, 0.4], [0.08, 0.36], [0.06, 0.28]] };
const grenze = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let a = c.width, b = 0, o = c.height, u = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 80) { a = Math.min(a, x); b = Math.max(b, x); o = Math.min(o, y); u = Math.max(u, y); } return { x: a, y: o, w: b - a + 1, h: u - o + 1 }; };
let letzt = 0, HG = null, HK = '';
function takt(t) {
  const root = D.el.root.querySelector('.dj2'); if (!D.offen || !S.el || !S.el.isConnected || !root.classList.contains('s47-f')) { S.raf = 0; S.art = null; return; }
  S.raf = requestAnimationFrame(takt); if (t - letzt < 32) return; letzt = t; sicher('Futterbühne', () => male(t));
}
function male(t) {
  const B = S.el.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1); if (B.width < 30 || B.height < 30) return; const kart = S.karten, soll = kart ? Math.max(168, 128 + 9000 / B.height) : 118, s = Math.max(1, Math.round(B.height * dpr / soll)), w = Math.ceil(B.width * dpr / s), h = Math.ceil(B.height * dpr / s), f = s / dpr; S.f = f;
  const unten = kart ? Math.min(0.42, (D.el.body.querySelector('.ansgrid') || { offsetHeight: 100 }).offsetHeight / B.height + 0.06) : 0.14, fuss = Math.round(h * (1 - unten)) - 4, bo = Math.round(fuss - Math.max(12, h * 0.07)), k = [w, h, bo, ST.licht()].join();
  if (k !== HK) { HK = k; S.cv.width = w; S.cv.height = h; HG = szene(w, h, bo); } const g = S.cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(HG, 0, 0);
  const lx = Math.round(w * 0.5) + (kart ? 0 : Math.round(w * 0.3)); for (let q = 0; q < 1; q++) { const sw = Math.sin(t / 1300) * 1.5, x = lx + (kart ? Math.round(w * 0.14) : 0); g.fillStyle = '#2a1a10'; g.fillRect(x, 8, 1, 9); g.fillRect(Math.round(x - 4 + sw), 17, 9, 2); g.fillRect(Math.round(x - 4 + sw), 28, 9, 2); g.fillStyle = '#ffd87a'; g.fillRect(Math.round(x - 3 + sw), 19, 7, 9); g.fillStyle = '#fff6d0'; g.fillRect(Math.round(x - 1 + sw), 22, 3, 5); g.globalAlpha = (ST.licht() === 'tag' ? 0.07 : 0.17) + Math.sin(t / 170) * 0.012; A.ell(g, x + sw, 24, 30, 24, '#ffc84a'); A.ell(g, x + sw, 24, 17, 14, '#ffe08a'); g.globalAlpha = 1; }
  for (let i = 0; i < 12; i++) { const y = (i * 37 + t * 0.004 * (1 + i % 3)) % (bo + 10), x = w * 0.2 + (i * 53) % (w * 0.5) + Math.sin(t / 1400 + i) * 5; g.fillStyle = 'rgba(255,244,200,.5)'; g.fillRect(Math.round(x), Math.round(bo + 6 - y), 1, 1); }
  const m = S.fr && S.fr[Math.floor(t / 170) % 8], Z = S.st, a = Z ? t - Z.t : 0; if (m) {
    const gr = S.grenze, platz = fuss - (kart ? h * 0.27 : 12), z = Math.max(1, Math.min(2, Math.floor(platz / gr.h * 1.0))); let dx = 0, dy = 0, qu = 0; const mitte = Math.round(w / 2 + (kart ? 0 : 0));
    if (t - S.ein < 460) dx = Math.round(Math.pow(1 - (t - S.ein) / 460, 2) * -w * 0.45); let offen = 0;
    if (S.nah && !Z) { offen = Math.max(0, Math.min(1, 1.25 - S.nah.d / 210)); dx += Math.round(Math.max(-1, Math.min(1, (S.nah.x / f - mitte) / 70)) * 7 * offen); dy -= Math.round(offen * 2); }
    if (Z && Z.ok) { if (a < 130) offen = 1; else if (a < 1250) { qu = Math.floor(a / 125) % 2; offen = 0; if (Math.floor(a / 125) !== Z.k) { Z.k = Math.floor(a / 125); kruemel(Z, t); } } else if (a < 2300) { const b = (a - 1250) / 350; dy = -Math.abs(Math.round(Math.sin(b * Math.PI) * 13)); if (!Z.froh) { Z.froh = true; freude(Z, t); } } else S.st = null; }
    if (Z && !Z.ok) { if (a < 800) dx += Math.round(Math.sin(a / 48) * 5); else S.st = null; }
    if (S.kuschel && t - S.kuschel < 500) { qu = 1; dx += Math.round(Math.sin((t - S.kuschel) / 60) * 2); }
    const mw = m.width * z, mh = m.height * z, X = Math.round(mitte - (gr.x + gr.w / 2) * z + dx), Y = Math.round(fuss - (gr.y + gr.h) * z + dy); g.globalAlpha = 0.32; A.ell(g, mitte + dx, fuss, gr.w * z * 0.46 + dy * 0.6, 4 * z, '#3a1c08'); g.globalAlpha = 1;
    if (qu) g.drawImage(m, X - z, Y + 2 * z, mw + 2 * z, mh - 2 * z); else g.drawImage(m, X, Y, mw, mh);
    const px = X + (gr.x + S.mund[0] * gr.w) * z, py = Y + (gr.y + S.mund[1] * gr.h) * z; S.maul = { x: px * f, y: py * f }; S.mon = { x: (X + gr.x * z) * f, y: (Y + gr.y * z) * f, w: gr.w * z * f, h: gr.h * z * f };
    if (offen > 0.35) { const o = (1.6 + offen * 3.2) * z; A.ell(g, px, py, o + z, o * 0.92 + z, '#1c0a10'); A.ell(g, px, py, o, o * 0.92, '#7a1e2c'); A.ell(g, px, py + o * 0.42, o * 0.68, o * 0.42, '#ff8494'); g.fillStyle = '#ffffff'; g.fillRect(Math.round(px - o * 0.5), Math.round(py - o * 0.85), Math.max(1, z), Math.max(1, z)); g.fillRect(Math.round(px + o * 0.3), Math.round(py - o * 0.85), Math.max(1, z), Math.max(1, z)); }
  }
  S.teile = S.teile.filter(p => t - p.t < p.d); S.teile.forEach(p => { const b = (t - p.t) / 1000; if (b < 0) return; const x = p.x + p.vx * b, y = p.y + p.vy * b + (p.g || 0) * b * b / 2, r = b * 1000 / p.d; g.globalAlpha = r > 0.7 ? (1 - r) / 0.3 : 1; if (p.a === 'herz') g.drawImage(G.herz, Math.round(x - 5 + Math.sin(b * 7 + p.x) * 2), Math.round(y - 4)); else if (p.a === 'funke') g.drawImage(G.funke, Math.round(x - 5), Math.round(y - 4)); else { g.fillStyle = p.f; g.fillRect(Math.round(x), Math.round(y), p.s || 2, p.s || 2); } g.globalAlpha = 1; });
}
const ESSF = ['#e8483a', '#ffd23f', '#ff9432', '#8a52cc', '#5ab4ea', '#dc9a52', '#ffd83f', '#a8662c', '#f0a01e', '#f0505a', '#e8344a', '#e8452e'];
function kruemel(Z, t) { if (!S.maul) return; for (let i = 0; i < 4; i++) S.teile.push({ a: 'k', f: i % 2 ? '#fff0c8' : ESSF[Z.e] || '#e0a45c', t, x: S.maul.x / S.f, y: S.maul.y / S.f + 2, vx: (Math.random() - 0.6) * 46, vy: -18 - Math.random() * 30, g: 190, d: 620, s: 1 + (i % 2) }); if (Z.k % 2) V.klang([[190 + Math.random() * 50, 0, 0.045, 0.05, 'square']]); }
function freude(Z, t) { const m = S.mon; if (!m) return; const n = Z.lieb ? 16 : 7; for (let i = 0; i < n; i++) S.teile.push({ a: Z.lieb && i % 3 === 0 ? 'funke' : 'herz', t: t + i * 55, x: (m.x + m.w * (0.15 + Math.random() * 0.7)) / S.f, y: (m.y + m.h * 0.3) / S.f, vx: (Math.random() - 0.5) * 26, vy: -26 - Math.random() * 20, d: 1150 }); V.klang(Z.lieb ? [[784, 0, 0.08, 0.05, 'square'], [988, 0.08, 0.08, 0.05, 'square'], [1175, 0.16, 0.08, 0.05, 'square'], [1568, 0.24, 0.2, 0.05, 'square']] : [[660, 0, 0.07, 0.04, 'square'], [880, 0.08, 0.12, 0.04, 'square']]); }

/* ---------- Teller statt Antwortknöpfe ---------- */
function schmuecke() {
  const root = D.el.root.querySelector('.dj2'), b = D.el.body, gr = b.querySelector('.ansgrid'), kart = !!gr && !gr.matches('.match,.bau,.schreib,.sl-wahl') && gr.querySelectorAll('.ans').length >= 2 && !gr.closest('.s47-naepfe'); S.karten = kart; root.classList.toggle('f70-karten', kart);
  const q = b.querySelector('.bt-q'); if (q && !b.querySelector('.f70-schild')) q.insertAdjacentHTML('afterend', `<div class="f70-schild">${schildHtml()}</div>`);
  if (!kart || gr.dataset.f70) return; gr.dataset.f70 = 1; const L = ESSEN.map((_, i) => i).sort(() => Math.random() - 0.5), F = S.art === ST.TROG ? -1 : liebling(S.art), ks = [...gr.querySelectorAll('.ans')]; S.wahl = -1;
  const liste = L.filter(i => i !== F).slice(0, ks.length); if (F >= 0 && Math.random() < 0.55) liste[Math.floor(Math.random() * ks.length)] = F;
  ks.forEach((k, i) => { k.dataset.essen = liste[i]; k.classList.add('f70-k'); k.insertAdjacentHTML('afterbegin', `<span class="f70-t"><img alt="" draggable="false" src="${essen(liste[i]).u}"></span>`); greifen(k, i); });
}
const zumMaul = (x, y) => { const r = S.el.getBoundingClientRect(), m = S.maul; return m ? Math.hypot(x - r.left - m.x, y - r.top - m.y) : 999; };
function greifen(k, i) {
  let s = null, geist = null, gezogen = false; const ende = () => { if (geist) geist.remove(); geist = null; S.zieh = false; S.nah = null; k.classList.remove('weg'); };
  k.addEventListener('pointerdown', e => { if (D.phase !== 'single' || k.disabled) return; s = { x: e.clientX, y: e.clientY }; gezogen = false; S.wahl = i; try { k.setPointerCapture(e.pointerId); } catch (x) {} });
  k.addEventListener('pointermove', e => { if (!s) return; if (!geist && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 9) return; if (!geist) { const im = k.querySelector('.f70-t img'), r = im.getBoundingClientRect(); geist = im.cloneNode(); geist.className = 'f70-geist'; geist.style.width = geist.style.height = r.width * 1.15 + 'px'; document.body.appendChild(geist); S.zieh = true; gezogen = true; k.classList.add('weg'); V.klang([[440, 0, 0.05, 0.03, 'triangle']]); }
    const r = S.el.getBoundingClientRect(); geist.style.left = e.clientX + 'px'; geist.style.top = e.clientY - 18 + 'px'; S.nah = { x: e.clientX - r.left, d: zumMaul(e.clientX, e.clientY - 18) }; });
  const los = e => { if (!s) return; s = null; if (!geist) return; const d = zumMaul(e.clientX, e.clientY - 18), r = S.el.getBoundingClientRect(), m = S.mon, x = e.clientX - r.left, y = e.clientY - 18 - r.top, drin = e.type === 'pointerup' && (d < 85 || (m && x > m.x - 14 && x < m.x + m.w + 14 && y > m.y - 20 && y < m.y + m.h)); if (drin) { ende(); S.gezogen = true; D.antwort(i); return; }
    const im = k.querySelector('.f70-t').getBoundingClientRect(); geist.classList.add('heim'); geist.style.left = im.left + im.width / 2 + 'px'; geist.style.top = im.top + im.height / 2 + 'px'; const g2 = geist; geist = null; S.zieh = false; S.nah = null; setTimeout(() => { g2.remove(); k.classList.remove('weg'); }, 200); };
  k.addEventListener('pointerup', los); k.addEventListener('pointercancel', los);
  k.addEventListener('click', e => { S.wahl = i; if (gezogen) { gezogen = false; e.preventDefault(); e.stopPropagation(); } }, true);
}
const kf = D.kopfFrage; D.kopfFrage = function () {
  const r = kf.apply(this, arguments), Q = this.runde; let art = Q && Q.nur; if (Q && art === undefined) { const w = this.phase === 'match' && this.match ? this.match.left[0] : this.cur; art = w ? ST.wessen(w) : ST.TROG; }
  sicher('Füttern', () => { zeige(art || ST.TROG); setTimeout(() => sicher('Teller', schmuecke), 0); }); return r;
};
const fb = D.feedback; D.feedback = function (ok) {
  const k = S.karten ? this.el.body.querySelectorAll('.f70-k')[S.wahl] : null, im = k && k.querySelector('.f70-t img'), von = im && im.getBoundingClientRect(), e = k ? +k.dataset.essen : Math.floor(Math.random() * 12), gez = S.gezogen; S.gezogen = false; const r = fb.apply(this, arguments);
  sicher('Happen', () => {
    if (!S.el || !S.el.isConnected) return; const F = S.art !== ST.TROG && k && e === liebling(S.art), los = () => { S.st = { t: performance.now(), ok, e, lieb: ok && F, k: -1 }; S.nah = null; };
    const ft = this.el.body.querySelector('.dj-fb'); if (k && ok && ft && ft.textContent.trim().length < 24) ft.style.display = 'none';
    if (k && ok) k.classList.add('leer'); if (ok && F) { const neu = !V70.d().essen[S.art]; V70.d().essen[S.art] = true; ST.plus(S.art, 2); SP().speichern(); setTimeout(() => { ruf(`<b lang="es">¡Mi favorito!</b><small>${esc(ESSEN[e].es)} = ${esc(ESSEN[e].de)}${neu ? ' · Lieblingsessen entdeckt!' : ''} +2 Herzpunkte</small>`, 'lieb', 2600); schildNeu(); }, 900); }
    else setTimeout(() => ruf(ok ? `<b lang="es">${pick(['¡Ñam, ñam!', '¡Qué rico!', '¡Mmm!', '¡Más, más!'])}</b>${k ? `<small>${esc(ESSEN[e].es)} = ${esc(ESSEN[e].de)}</small>` : ''}` : `<b lang="es">${pick(['¿Eh?', '¡Puaj!', '¿Mmm?'])}</b>`, ok ? 'ok' : 'no', 1900), ok ? 500 : 150);
    if (!von || gez || V.ruhig()) { los(); return; } const z = S.el.getBoundingClientRect(), i = document.createElement('img'); i.src = essen(e).u; i.className = 'f70-geist flug'; i.style.width = i.style.height = von.width + 'px'; i.style.left = von.left + von.width / 2 + 'px'; i.style.top = von.top + von.height / 2 + 'px'; document.body.appendChild(i); S.nah = { x: (S.maul || { x: z.width / 2 }).x, d: 60 };
    requestAnimationFrame(() => requestAnimationFrame(() => { i.style.left = z.left + (S.maul ? S.maul.x : z.width / 2) + 'px'; i.style.top = z.top + (S.maul ? S.maul.y : z.height / 2) + 'px'; })); setTimeout(() => { if (ok) i.remove(); else { i.style.left = von.left + von.width / 2 + 'px'; i.style.top = von.top + von.height / 2 + 'px'; setTimeout(() => i.remove(), 330); } los(); }, 340);
  }); return r;
};
/* ---------- Übersicht: Holzwand hinter den Boxen ---------- */
sicher('Holz', () => { const { c, g } = V60.cv(60, 48); for (let i = 0; i < 4; i++) { g.fillStyle = ['#a4683e', '#98603a', '#ac7046', '#9c643c'][i]; g.fillRect(0, i * 12, 60, 12); g.fillStyle = '#c08a5c'; g.fillRect(0, i * 12, 60, 1); g.fillStyle = '#6a3e24'; g.fillRect(0, i * 12 + 11, 60, 1); g.fillRect((i * 23 + 9) % 60, i * 12, 1, 12); g.fillStyle = '#86522e'; for (let k = 0; k < 5; k++) g.fillRect((k * 17 + i * 7) % 52, i * 12 + 3 + (k * 5) % 7, 7, 1); } document.documentElement.style.setProperty('--holz70', `url(${V60.gross(c, 2).toDataURL()})`); });
})();
