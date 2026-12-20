/* =====================================================================
   lexiGÓ 4.8/4.9 – Titelbildschirm „Bühne“ (LX.Titel48)
   Baut auf js/titel-43.js auf: gleiche Knöpfe und Abläufe (Weiter, Spiel laden, Zurücksetzen),
   aber eigenes, ruhigeres Bild. Der alte Dorfplatz zeichnet nicht mehr, solange .ti48 gesetzt ist.
   Dunkler Himmel, ein großes Monster im Lichtkegel, es wechselt wie im Intro alter Monster-Spiele.
   Seit 4.9 steht der Name des Monsters (Spitzname, falls vergeben) unter der Bühne.
   Start: „Tippen zum Starten“, danach erscheint das Menü als Kasten mit ▶.
   4.9: Die Entwürfe B (Horizont) und C (Karte) sind entfernt. #titel-alt bzw. #aus-titel48 = Dorfplatz aus 4.3.
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {};
const T = LX.Titel; if (!T || !T.box) return;
if (/#.*(aus-titel48|titel-alt)/.test(location.hash) || /[?&]aus=[^&#]*\btitel48\b/.test(location.search)) return;

const box = T.box;
box.classList.add('ti48', 'ti48-a');
const $ = s => box.querySelector(s);
const cv = $('.ti-cv'), g = cv.getContext('2d');

/* ---------- zusätzliche Teile ---------- */
const start = document.createElement('button');
start.className = 't48-start'; start.type = 'button';
start.innerHTML = '<span class="t48-ar">▶</span> Tippen zum Starten';
box.appendChild(start);
const sub = $('.ti-sub');
const ver = $('.ti-ver'); if (ver) ver.textContent = 'v5.0.1';

let phase = 'start';
function setPhase(p) {
  phase = p; box.classList.toggle('t48-menu', p === 'menu'); box.classList.toggle('t48-startphase', p === 'start');
  if (p === 'menu') { try { T.markiere(0); T.info(); } catch (e) {} zuruecksetzenText(); }
}
start.addEventListener('click', e => { e.stopPropagation(); setPhase('menu'); });
box.addEventListener('pointerdown', e => {
  if (phase !== 'start' || e.target.closest('.ti-panel')) return;
  setTimeout(() => setPhase('menu'), 0);
});

/* ---------- Spielstand lesen ---------- */
const bereit = () => !!(LX.Spielstand && LX.Spielstand.daten && LX.Lernstoff && LX.Lernstoff.raw);
const spriteVon = art => { try { if (LX.Art && LX.Art.spriteName) return LX.Art.spriteName(art); const m = LX.Lernstoff.monster(art); if (m && m.sprite) return m.sprite; } catch (e) {} return String(art).replace(/^mon_/, ''); };
const anzeigeName = art => { try { const n = LX.V49 && LX.V49.spitzname && LX.V49.spitzname(art); if (n) return n; } catch (e) {} return nameVon(art); };
const nameVon = art => { try { const m = LX.Lernstoff.monster(art); if (m && m.name) return m.name; } catch (e) {} const s = String(art).replace(/^mon_/, ''); return s[0].toUpperCase() + s.slice(1); };
function lvVon(e) { try { return LX.Monster.lvVon(e); } catch (x) { return null; } }
function begleiter() { try { return LX.Spielstand.begleiter(); } catch (e) { return null; } }
function teamListe() {
  if (!bereit()) return null;
  const t = (LX.Spielstand.daten.team || []).slice(), b = begleiter();
  t.sort((x, y) => (b && x.uid === b.uid ? -1 : 0) - (b && y.uid === b.uid ? -1 : 0) || (y.stufe || 1) - (x.stufe || 1));
  return t;
}

function zuruecksetzenText() { const rl = box.querySelector('[data-t="reset"] .ti-lb'); if (rl) rl.textContent = 'Zurücksetzen'; monsterAusSpielstand(); }

/* ---------- Monster laden ---------- */
const bilder = {};
function bild(sprite, stufe) {
  const k = sprite + '_' + stufe; if (bilder[k]) return bilder[k];
  const im = new Image(); im.src = 'grafik/monster/' + sprite + '_kampf_s' + stufe + '.png?v=4.9'; bilder[k] = im; return im;
}
const VORSCHAU = [['holamander', 3], ['quedagato', 3], ['hablarabe', 3], ['casaki', 3], ['prepositum', 3]];
let reihe = VORSCHAU.map(([s, st]) => ({ sprite: s, stufe: st, name: s[0].toUpperCase() + s.slice(1) }));
let ausSpielstand = false;
function monsterAusSpielstand() {
  if (ausSpielstand || !bereit()) return;
  const t = teamListe(); ausSpielstand = true;
  if (!t || !t.length) return;
  const neu = t.slice(0, 8).map(e => ({ sprite: spriteVon(e.art), stufe: e.stufe || 1, name: anzeigeName(e.art), lv: lvVon(e) }));
  if (neu.length < 3) VORSCHAU.forEach(([s, st]) => { if (neu.length < 4 && !neu.some(n => n.sprite === s)) neu.push({ sprite: s, stufe: st, name: s, schatten: true }); });
  reihe = neu; idx = 0; wechselT = 0;
  reihe.forEach(r => bild(r.sprite, r.stufe));
}
reihe.forEach(r => bild(r.sprite, r.stufe));

/* ---------- Zeichnen (Pixel, 216 hoch) ---------- */
let H = 216, OY = 0, Buehne = null, bx = null;
let W = 384, A = null, ctx = g, t = 0, lauf = false, idx = 0, wechselT = 0, blitz = 0, sterne = [], visW = 384;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const circ = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(cx - w, cy + y, 2 * w + 1, 1, c); } };
const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); R(cx - w, cy + y, 2 * w + 1, 1, c); } };
// Farbbänder mit Schachbrett-Übergang
function baender(farben, y0, y1) {
  const n = farben.length, h = (y1 - y0) / n;
  for (let y = y0; y < y1; y++) {
    const i = Math.min(n - 1, Math.floor((y - y0) / h)), f = (y - y0) / h - i;
    R(0, y, W, 1, farben[i]);
    if (i < n - 1 && f > 0.72) { const nf = farben[i + 1]; for (let x = (y % 2); x < W; x += 2) R(x, y, 1, 1, nf); }
  }
}

function baue() {
  const vw = window.innerWidth || 1024, vh = window.innerHeight || 768;
  H = vh > vw * 1.05 ? 300 : 216;                  // hochkant: mehr Pixel in der Höhe, damit Logo, Monster und Menü Platz haben
  OY = Math.round((H - 216) * 0.55);
  W = Math.max(288, Math.min(560, Math.round(H * vw / vh)));
  visW = Math.min(W, Math.round(H * vw / vh));
  cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  A = mk(W, H); ctx = A.getContext('2d');
  if (OY) { R(0, 0, W, OY + 2, '#121230'); for (let i = 0; i < Math.round(W / 6); i++) R((i * 89 + 3) % W, (i * 37) % OY, 1, 1, i % 3 ? '#5a5a96' : '#c8c8f0'); }
  ctx.translate(0, OY);
  baueA();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx = g;
}

/* Bühne */
function baueA() {
  baender(['#121230', '#17173a', '#1d1d46', '#242452', '#2c2a5e', '#36336c', '#403c78'], 0, 170);
  sterne = [];
  for (let i = 0; i < Math.round(W / 5); i++) { const x = (i * 97 + 13) % W, y = (i * 61 + 7) % 120; sterne.push({ x, y, p: i }); R(x, y, 1, 1, i % 4 ? '#5a5a96' : '#c8c8f0'); }
  // Boden
  baender(['#2a2654', '#221f48', '#1b183c', '#141230'], 170, H);
  for (let x = 0; x < W; x++) { const y = Math.round(170 - 3 * Math.sin(x * 0.02) - 2 * Math.sin(x * 0.07 + 1)); R(x, y, 1, 172 - y + 2, '#231f4c'); R(x, y, 1, 1, '#3a3478'); }
  // Lichtkegel und Plattform als eigenes Bild (wandert im Menü nach links)
  const ctx0 = ctx; Buehne = mk(180, 200); ctx = Buehne.getContext('2d');
  const cx = 90, cy = 98;
  [[88, '#2a2a5c'], [72, '#30306a'], [56, '#38387a']].forEach(([r, c], k) => {
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); for (let x = -w; x <= w; x++) if (((x + y) & 1) === 0 || k === 2) R(cx + x, cy + y, 1, 1, c); }
  });
  ell(cx, 160, 54, 9, '#100e28'); ell(cx, 158, 52, 8, '#2e2a62'); ell(cx, 157, 48, 6, '#3c387a'); ell(cx, 156, 40, 4, '#46428a');
  R(cx - 48, 158, 1, 1, '#6a66b8'); R(cx + 48, 158, 1, 1, '#6a66b8');
  ctx = ctx0;
}
function zeichneMonster(cx, fussY, r, weiss) {
  if (!r) return;
  const im = bild(r.sprite, r.stufe);
  if (!im.complete || !im.naturalWidth) return;
  const y = fussY - 96 + Math.round(Math.sin(t * 0.045) * 1.6) + 4;
  if (weiss || r.schatten) {
    const c = mk(96, 96), x2 = c.getContext('2d'); x2.drawImage(im, 0, 0);
    x2.globalCompositeOperation = 'source-in'; x2.fillStyle = weiss ? '#ffffff' : '#0c0b22'; x2.fillRect(0, 0, 96, 96);
    g.drawImage(c, Math.round(cx - 48), y);
  } else g.drawImage(im, Math.round(cx - 48), y);
}

function frame() {
  if (!T.offen) { lauf = false; return; }
  t++; ctx = g;
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0); g.translate(0, OY);
  sterne.forEach(s => { if ((Math.floor(t / 20) + s.p) % 23 === 0) R(s.x, s.y, 1, 1, '#ffffff'); });
  const ziel = phase === 'menu' && H === 216 ? Math.round((W - visW) / 2 + visW * 0.3) : Math.round(W / 2);
  if (bx === null) bx = ziel; bx += (ziel - bx) * 0.12; if (Math.abs(ziel - bx) < 0.5) bx = ziel;
  const cx = Math.round(bx);
  g.drawImage(Buehne, cx - 90, 20);
  // langsame Lichtstrahlen
  g.save(); g.globalAlpha = 0.045; g.fillStyle = '#c8c8ff'; g.translate(cx, 118); g.rotate(t * 0.0015);
  for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(140, -11); g.lineTo(140, 11); g.fill(); }
  g.restore();
  wechselT++;
  const dauer = 300;
  if (reihe.length > 1 && wechselT > dauer) { wechselT = 0; blitz = 8; idx = (idx + 1) % reihe.length; }
  if (blitz > 0) blitz--;
  zeichneMonster(cx, 178, reihe[idx], blitz > 4);
  // Name unter der Bühne (Spitzname, sonst Art); nicht bei den dunklen Platzhaltern
  const r0 = reihe[idx];
  if (r0 && !r0.schatten && blitz < 5 && LX.Art && LX.Art.drawText && r0.name) {
    const nm = String(r0.name).toUpperCase().slice(0, 14), w = LX.Art.textWidth(nm), x0 = Math.round(cx - w / 2), y0 = 185;
    LX.Art.drawText(g, nm, x0 + 1, y0 + 1, '#0c0b22'); LX.Art.drawText(g, nm, x0, y0, '#fff7e8');
  }
  // Funken
  for (let i = 0; i < 7; i++) { const s = ((t * 0.004 + i / 7) % 1), x = cx - 50 + ((i * 37) % 100), y = 172 - s * 110; if (s < 0.95) R(x + Math.round(Math.sin(t * 0.03 + i) * 3), y, 1, 1, i % 2 ? '#ffe9a8' : '#a8a8ff'); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  requestAnimationFrame(frame);
}
function los() { if (lauf) return; lauf = true; requestAnimationFrame(frame); }

/* ---------- Tasten (aus titel-43.js aufgerufen) ---------- */
function taste(e) {
  if (phase !== 'start') return false;
  if (['Enter', ' ', 'e', 'E', 'ArrowDown', 'ArrowUp'].includes(e.key)) { if (!e.repeat) setPhase('menu'); return true; }
  return false;
}
function geoeffnet() { ausSpielstand = false; setPhase('start'); monsterAusSpielstand(); los(); }

setPhase(phase);
baue(); los();
let rt = null;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(baue, 150); });
const warte = setInterval(() => { if (bereit()) { clearInterval(warte); monsterAusSpielstand(); } }, 250);

LX.Titel48 = { taste, geoeffnet, variante: 'a', setPhase, neuLaden() { ausSpielstand = false; monsterAusSpielstand(); } };
})();
