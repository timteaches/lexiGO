/* =====================================================================
   lexiGÓ 4.8 – neuer Titelbildschirm (LX.Titel48), drei Entwürfe zur Auswahl
   Baut auf js/titel-43.js auf: gleiche Knöpfe und Abläufe (Weiter, Spiel laden, Zurücksetzen),
   aber eigenes, ruhigeres Bild. Der alte Dorfplatz zeichnet nicht mehr, solange .ti48 gesetzt ist.
     A „Bühne“     dunkler Himmel, ein großes Monster im Lichtkegel, wechselt wie im Intro alter Monster-Spiele
     B „Horizont“  Abendhimmel, Dorf nur als Schattenriss, Figur und Begleiter laufen am Horizont
     C „Karte“     Streifen, dein Begleiter groß links, rechts die Spielstand-Karte zum Weiterspielen
   A und B starten mit „Tippen zum Starten“, danach erscheint das Menü als Kasten mit ▶.
   Auswahl: #titel-a, #titel-b, #titel-c (Standard siehe STANDARD). #titel-alt bzw. #aus-titel48 = Dorfplatz aus 4.3.
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {};
const T = LX.Titel; if (!T || !T.box) return;
if (/#.*(aus-titel48|titel-alt)/.test(location.hash) || /[?&]aus=[^&#]*\btitel48\b/.test(location.search)) return;
const STANDARD = 'a';
const m0 = location.hash.match(/titel-([abc])\b/), V = m0 ? m0[1] : STANDARD;

const box = T.box;
box.classList.add('ti48', 'ti48-' + V);
const $ = s => box.querySelector(s);
const cv = $('.ti-cv'), g = cv.getContext('2d');

/* ---------- zusätzliche Teile ---------- */
const start = document.createElement('button');
start.className = 't48-start'; start.type = 'button';
start.innerHTML = '<span class="t48-ar">▶</span> Tippen zum Starten';
box.appendChild(start);
const karte = document.createElement('div');
karte.className = 't48-karte'; karte.hidden = V !== 'c';
karte.innerHTML = `
  <div class="t48-k-kopf"><canvas class="t48-k-face" width="16" height="16"></canvas><div><b class="t48-k-name">…</b><small class="t48-k-ort"></small></div></div>
  <div class="t48-k-werte"></div>`;
const menu = $('.ti-menu');
if (V === 'c') menu.prepend(karte);
const sub = $('.ti-sub');
const ver = $('.ti-ver'); if (ver) ver.textContent = 'v4.8';

let phase = V === 'c' ? 'menu' : 'start';
function setPhase(p) {
  phase = p; box.classList.toggle('t48-menu', p === 'menu'); box.classList.toggle('t48-startphase', p === 'start');
  if (p === 'menu') { try { T.markiere(0); T.info(); } catch (e) {} fuelleKarte(); }
}
start.addEventListener('click', e => { e.stopPropagation(); setPhase('menu'); });
box.addEventListener('pointerdown', e => {
  if (phase !== 'start' || e.target.closest('.ti-panel')) return;
  setTimeout(() => setPhase('menu'), 0);
});

/* ---------- Spielstand lesen ---------- */
const bereit = () => !!(LX.Spielstand && LX.Spielstand.daten && LX.Lernstoff && LX.Lernstoff.raw);
const spriteVon = art => { try { if (LX.Art && LX.Art.spriteName) return LX.Art.spriteName(art); const m = LX.Lernstoff.monster(art); if (m && m.sprite) return m.sprite; } catch (e) {} return String(art).replace(/^mon_/, ''); };
const nameVon = art => { try { const m = LX.Lernstoff.monster(art); if (m && m.name) return m.name; } catch (e) {} const s = String(art).replace(/^mon_/, ''); return s[0].toUpperCase() + s.slice(1); };
function lvVon(e) { try { return LX.Monster.lvVon(e); } catch (x) { return null; } }
function begleiter() { try { return LX.Spielstand.begleiter(); } catch (e) { return null; } }
function teamListe() {
  if (!bereit()) return null;
  const t = (LX.Spielstand.daten.team || []).slice(), b = begleiter();
  t.sort((x, y) => (b && x.uid === b.uid ? -1 : 0) - (b && y.uid === b.uid ? -1 : 0) || (y.stufe || 1) - (x.stufe || 1));
  return t;
}

function fuelleKarte() {
  if (V !== 'c') return;
  if (!bereit()) { setTimeout(fuelleKarte, 300); return; }
  const d = LX.Spielstand.daten, f = T.fortschritt ? T.fortschritt() : null;
  const name = (LX.State && LX.State.name) || 'Pedro';
  let ort = ''; try { const p = d.v46 && d.v46.pos; if (p && LX.V46) ort = LX.V46.ortName(p.id); } catch (e) {}
  let lv = 1; try { lv = LX.Spieler ? LX.Spieler.level() : 1; } catch (e) {}
  const w = Object.keys(d.woerter || {}).length, mo = (d.team || []).length, fo = d.fortuna || 0;
  karte.classList.toggle('neu', !!(f && f.neu));
  karte.querySelector('.t48-k-name').textContent = f && f.neu ? 'Neues Abenteuer' : name + '  ·  Lv ' + lv;
  karte.querySelector('.t48-k-ort').textContent = f && f.neu ? 'Villapalabra wartet auf dich' : (ort || 'Villapalabra');
  karte.querySelector('.t48-k-werte').innerHTML = f && f.neu ? '' :
    [['Wörter', w], ['Monster', mo], ['Fortuna', fo]].map(([k, v]) => `<span><b>${v}</b><small>${k}</small></span>`).join('');
  try { const fc = karte.querySelector('.t48-k-face'); if (LX.Art && LX.Art.portrait && LX.State) LX.Art.portrait(fc, LX.State.figur); } catch (e) {}
  const rl = box.querySelector('[data-t="reset"] .ti-lb'); if (rl) rl.textContent = 'Zurücksetzen';
  monsterAusSpielstand();
}

/* ---------- Monster laden ---------- */
const bilder = {};
function bild(sprite, stufe) {
  const k = sprite + '_' + stufe; if (bilder[k]) return bilder[k];
  const im = new Image(); im.src = 'grafik/monster/' + sprite + '_kampf_s' + stufe + '.png?v=4.8'; bilder[k] = im; return im;
}
function weltBild(sprite, stufe) {
  const k = 'w_' + sprite + '_' + stufe; if (bilder[k]) return bilder[k];
  const im = new Image(); im.src = 'grafik/monster/' + sprite + '_welt_s' + stufe + '.png?v=4.8'; bilder[k] = im; return im;
}
const VORSCHAU = [['holamander', 3], ['quedagato', 3], ['hablarabe', 3], ['casaki', 3], ['prepositum', 3]];
let reihe = VORSCHAU.map(([s, st]) => ({ sprite: s, stufe: st, name: s[0].toUpperCase() + s.slice(1) }));
let ausSpielstand = false;
function monsterAusSpielstand() {
  if (ausSpielstand || !bereit()) return;
  const t = teamListe(); ausSpielstand = true;
  if (!t || !t.length) return;
  const neu = t.slice(0, 8).map(e => ({ sprite: spriteVon(e.art), stufe: e.stufe || 1, name: nameVon(e.art), lv: lvVon(e) }));
  if (V === 'a' && neu.length < 3) VORSCHAU.forEach(([s, st]) => { if (neu.length < 4 && !neu.some(n => n.sprite === s)) neu.push({ sprite: s, stufe: st, name: s, schatten: true }); });
  reihe = neu; idx = 0; wechselT = 0;
  reihe.forEach(r => { bild(r.sprite, r.stufe); weltBild(r.sprite, r.stufe); });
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
  OY = V === 'c' ? 0 : Math.round((H - 216) * (V === 'a' ? 0.55 : 0.6));
  W = Math.max(288, Math.min(560, Math.round(H * vw / vh)));
  visW = Math.min(W, Math.round(H * vw / vh));
  cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  A = mk(W, H); ctx = A.getContext('2d');
  if (OY) { R(0, 0, W, OY + 2, V === 'a' ? '#121230' : '#2e2a5e'); for (let i = 0; i < Math.round(W / 6); i++) R((i * 89 + 3) % W, (i * 37) % OY, 1, 1, i % 3 ? '#5a5a96' : '#c8c8f0'); }
  ctx.translate(0, OY);
  if (V === 'a') baueA(); else if (V === 'b') baueB(); else baueC();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx = g;
}

/* A „Bühne“ */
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
/* B „Horizont“ */
function baueB() {
  baender(['#2e2a5e', '#3e3a6e', '#56467f', '#74508a', '#9a5a88', '#c46a7c', '#e0806c', '#f09a5e', '#f6b46a'], 0, 150);
  for (let i = 0; i < Math.round(W / 10); i++) { const x = (i * 97 + 5) % W, y = (i * 53) % 34; R(x, y, 1, 1, i % 3 ? '#8a80c0' : '#fff7e8'); }
  const sx = Math.round(W / 2);
  circ(sx, 150, 40, '#ffb85e'); circ(sx, 150, 36, '#ffc96a'); circ(sx, 150, 30, '#ffd986'); circ(sx - 8, 140, 12, '#ffe9b0');
  [122, 128, 133, 137, 140, 143, 145].forEach((y, i) => R(sx - 42, y, 84, 1 + (i > 3 ? 1 : 0), i % 2 ? '#f4a865' : '#f6b46a'));
  // Schattenriss: Hügel, Dorf, Kirche, Zypressen
  const S = '#2a1c36', S2 = '#3a2644';
  for (let x = 0; x < W; x++) { const y = Math.round(142 - 6 * Math.sin(x * 0.018 + 1) - 3 * Math.sin(x * 0.05)); R(x, y, 1, 160 - y, S2); }
  let x = Math.round(W * 0.12);
  const haeuser = [[22, 16], [18, 22], [26, 14], [0, 0], [20, 20], [24, 15], [16, 24], [22, 18]];
  haeuser.forEach(([w, h], k) => {
    if (k === 3) { // Kirche
      R(x, 160 - 22, 24, 22, S); R(x + 7, 160 - 50, 10, 30, S);
      for (let i = 0; i < 8; i++) R(x + 12 - 1 - Math.round(i * 0.7), 160 - 58 + i, 2 + Math.round(i * 1.4), 1, S);
      R(x + 11, 160 - 64, 2, 6, S); R(x + 9, 160 - 62, 6, 1, S); R(x + 10, 160 - 44, 4, 5, '#ffc93c'); x += 28; return;
    }
    R(x, 160 - h, w, h, S);
    for (let i = 0; i < 4; i++) { const e = 3 - i; R(x - 1 + e, 160 - h - 4 + i, w + 2 - 2 * e, 1, S); }   // Dach: oben schmal, unten breit
    if (k % 2 === 0) R(x + 4, 160 - h + 5, 3, 3, '#ffc93c');
    if (k % 3 === 1) R(x + w - 7, 160 - h + 7, 3, 3, '#f6b46a');
    x += w + 2;
  });
  [[0.06, 34], [0.09, 26], [0.78, 30], [0.9, 38], [0.94, 24]].forEach(([fx, h]) => { const cx = Math.round(W * fx); for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round(4 * Math.sin(Math.PI * Math.min(1, (i + 2) / (h * 0.85))))); R(cx - w, 160 - i, 2 * w + 1, 1, S); } });
  // Boden mit Weg und Lichtkante
  R(0, 160, W, H - 160, '#1f1428'); R(0, 160, W, 1, '#5a3a4a');
  for (let y = 162; y < H; y += 3) R(0, y, W, 1, y % 2 ? '#22162c' : '#1d1226');
  // Abglanz der Sonne auf dem Feld
  [[164, 34, '#6a3a40'], [168, 26, '#5a3240'], [173, 18, '#4a2a3a'], [179, 12, '#3e2436'], [186, 7, '#36202f']].forEach(([y, w, c]) => R(sx - w / 2, y, w, 1, c));
}
/* C „Karte“ */
function baueC() { R(0, 0, W, H, '#1d2748'); }

function zeichneStreifen() {
  const off = (t * 0.25) % 24;
  ctx = g; R(0, 0, W, H, '#1d2748');
  g.fillStyle = '#222e55';
  for (let x = -H - 24 + off; x < W + 24; x += 24) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 12, H); g.lineTo(x + 12 + H, 0); g.lineTo(x + H, 0); g.fill(); }
  const hoch = H > 216, cx = hoch ? Math.round(W / 2) : Math.round((W - visW) / 2 + visW * 0.27), cy = hoch ? 150 : 150;
  [[70, '#253262'], [58, '#2a386c']].forEach(([r, c]) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); for (let x = -w; x <= w; x++) if (((x + y) & 1) === 0) R(cx + x, cy - 40 + y, 1, 1, c); } });
  ell(cx, cy + 6, 46, 8, '#121a36'); ell(cx, cy + 4, 44, 7, '#33427a'); ell(cx, cy + 3, 38, 5, '#3e508c'); ell(cx, cy + 2, 30, 3, '#4a5e9e');
  return { cx, cy };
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

/* Silhouetten am Horizont (B) */
function kind(x, y, k) {
  ctx = g; const S = '#170e1e', bob = k % 2;
  circ(x + 6, y + 3 - bob, 3, S); R(x + 2, y + 1 - bob, 2, 3, S); R(x + 9, y + 2 - bob, 1, 2, S);   // Kopf, Locken
  R(x + 5, y + 6 - bob, 2, 1, S);
  R(x + 3, y + 7 - bob, 7, 7, S); R(x + 1, y + 7 - bob, 3, 6, S); R(x + 10, y + 8 - bob, 1, 4, S);   // Körper, Rucksack, Arm
  const a = [0, 1, 2, 1][k % 4];
  R(x + 4 - a, y + 14, 2, 6, S); R(x + 7 + a, y + 14, 2, 6, S);
  R(x + 3 - a, y + 19, 3, 1, S); R(x + 7 + a, y + 19, 3, 1, S);
  R(x + 10, y + 1 - bob, 1, 5, '#e0806c'); R(x + 9, y + 7 - bob, 1, 6, '#c46a7c');           // Lichtkante
}
function begleiterSchatten(x, y, r) {
  if (!r) return;
  const im = weltBild(r.sprite, Math.min(r.stufe || 1, 3)); if (!im.complete || !im.naturalWidth) return;
  const c = mk(im.width, im.height), x2 = c.getContext('2d'); x2.drawImage(im, 0, 0);
  x2.globalCompositeOperation = 'source-in'; x2.fillStyle = '#170e1e'; x2.fillRect(0, 0, c.width, c.height);
  g.drawImage(c, Math.round(x), Math.round(y - im.height + Math.abs(Math.round(Math.sin(t * 0.18)))));
}

function frame() {
  if (!T.offen) { lauf = false; return; }
  t++; ctx = g;
  if (V === 'c') {
    const { cx, cy } = zeichneStreifen();
    zeichneMonster(cx, cy + 4, reihe[0], false);
  } else {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0); g.translate(0, OY);
    if (V === 'a') {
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
      // Funken
      for (let i = 0; i < 7; i++) { const s = ((t * 0.004 + i / 7) % 1), x = cx - 50 + ((i * 37) % 100), y = 172 - s * 110; if (s < 0.95) R(x + Math.round(Math.sin(t * 0.03 + i) * 3), y, 1, 1, i % 2 ? '#ffe9a8' : '#a8a8ff'); }
    } else {
      const lauf0 = ((t * 0.35) % (W + 80)) - 40, k = Math.floor(t / 7);
      begleiterSchatten(lauf0 - 4, 160, reihe[0]);
      kind(lauf0 + 18, 140, k);
      // Vögel
      for (let i = 0; i < 3; i++) { const bx = W - ((t * 0.3 + i * 40) % (W + 60)), by = 50 + i * 9, up = Math.floor(t / 9 + i) % 2; R(bx, by, 1, 1, '#2a1c36'); R(bx - 2, by - (up ? 1 : -1), 2, 1, '#2a1c36'); R(bx + 1, by - (up ? 1 : -1), 2, 1, '#2a1c36'); }
    }
  }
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
function geoeffnet() { ausSpielstand = false; setPhase(V === 'c' ? 'menu' : 'start'); monsterAusSpielstand(); los(); }

setPhase(phase);
baue(); los();
let rt = null;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(baue, 150); });
const warte = setInterval(() => { if (bereit()) { clearInterval(warte); monsterAusSpielstand(); fuelleKarte(); } }, 250);

LX.Titel48 = { taste, geoeffnet, variante: V, setPhase };
})();
