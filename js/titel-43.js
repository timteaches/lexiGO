/* =====================================================================
   lexiGÓ 4.3 – Titelbildschirm „Dorfplatz bei Abendlicht“ (LX.Titel)
   Erscheint bei jedem Aufruf der Seite über allem anderen.
     Spiel fortführen  → startet sofort mit dem gespeicherten Spielstand (ohne Figurenwahl)
     Neues Spiel       → (nur ohne Fortschritt) zeigt die bisherige Figurenwahl
     Spiel laden       → Spielstand-Code einfügen (LX.Spielstand.ausCode)
     Spielstand zurücksetzen → mit Sicherheitsabfrage (LX.Spielstand.zuruecksetzen)
   Szene: Pixelbild 216 px hoch, Breite passt sich dem Bildschirm an (288–560 px), alles im Code gezeichnet.
   Musik: dorf.mp3 startet über js/audio.js beim ersten Tippen (Browser erlauben Ton erst danach).
   Schalter: #aus-titel bzw. ?aus=titel schaltet den Titelbildschirm ab (alter Start wie 4.2).
   ===================================================================== */
(function () {
'use strict';
if (/[?&]aus=[^&#]*\btitel\b/.test(location.search) || /#.*aus-titel/.test(location.hash)) return;
const LX = window.LX = window.LX || {};

/* ---------- Oberfläche ---------- */
const box = document.createElement('section');
box.className = 'ti'; box.id = 'titel'; box.setAttribute('aria-label', 'Titelbildschirm');
box.innerHTML = `
<canvas class="ti-cv" width="384" height="216"></canvas>
<h1 class="ti-logo">lexiG<span>Ó</span></h1>
<p class="ti-sub">Welt 1 · Mi familia</p>
<p class="ti-press">Tippe zum Starten</p>
<div class="ti-menu" role="menu">
  <div class="ti-card" aria-hidden="true"></div>
  <div class="ti-liste">
    <button class="ti-sg on" data-t="weiter" role="menuitem"><span class="ti-ar">▶</span><b class="ti-lb">Weiter</b><small class="ti-info"></small></button>
    <button class="ti-sg" data-t="opt" role="menuitem"><span class="ti-ar">▶</span><b class="ti-lb">Optionen</b></button>
    <button class="ti-sg" data-t="laden" role="menuitem" hidden><span class="ti-ar">▶</span><b class="ti-lb">Spiel laden</b></button>
    <button class="ti-sg" data-t="reset" role="menuitem" hidden><span class="ti-ar">▶</span><b class="ti-lb">Zurücksetzen</b></button>
    <button class="ti-sg" data-t="opt-zu" role="menuitem" hidden><span class="ti-ar">▶</span><b class="ti-lb">Zurück</b></button>
  </div>
</div>
<div class="ti-panel" id="tiLaden" hidden>
  <div class="ti-brett" role="dialog" aria-label="Spiel laden">
    <h2>Spiel laden</h2>
    <p>Füge hier den Spielstand-Code ein. Du findest ihn im Spiel unter Menü › Spielstand übertragen.</p>
    <textarea id="tiCode" rows="4" spellcheck="false" autocomplete="off" aria-label="Spielstand-Code"></textarea>
    <p class="ti-msg" id="tiLadenMsg" aria-live="polite"></p>
    <div class="ti-row"><button class="ti-sg klein" data-t="zurueck">Zurück</button><button class="ti-sg klein on" data-t="code-laden">Laden</button></div>
  </div>
</div>
<div class="ti-panel" id="tiReset" hidden>
  <div class="ti-brett" role="dialog" aria-label="Spielstand zurücksetzen">
    <h2>Wirklich zurücksetzen?</h2>
    <p>Alle entdeckten Wörter, Monster und Aufträge auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
    <div class="ti-row"><button class="ti-sg klein on" data-t="zurueck">Abbrechen</button><button class="ti-sg klein rot" data-t="reset-ja">Ja, löschen</button></div>
  </div>
</div>
<p class="ti-ton" aria-hidden="true">Tippen für Musik</p>
<p class="ti-ver">v4.7</p>`;
document.body.appendChild(box);
document.body.classList.add('ti-offen');

const $ = s => box.querySelector(s);
const cv = $('.ti-cv'), g = cv.getContext('2d');
const btns = () => [...box.querySelectorAll('.ti-menu .ti-sg')].filter(b => !b.hidden);
let wahl = 0, offen = true, panel = null, phase = 'press';
/* 4.8-Demo: erst „Tippe zum Starten“, dann kleines Menü im Textkasten (Optionen enthalten Laden/Zurücksetzen) */
function setPhase(p) { phase = p; box.classList.toggle('ti-press-an', p === 'press'); }
function optionen(an) {
  box.querySelectorAll('.ti-menu .ti-sg').forEach(b => { const sub = ['laden', 'reset', 'opt-zu'].includes(b.dataset.t); b.hidden = an ? !sub : sub; });
  box.classList.toggle('ti-opt', !!an); markiere(0);
}
setPhase('press');

/* ---------- Spielstand lesen ---------- */
const bereit = () => !!(LX.UI && LX.UI.el && LX.Spielstand && LX.Spielstand.daten);
function fortschritt() {
  if (!bereit()) return null;
  const d = LX.Spielstand.daten, n = Object.keys(d.woerter || {}).length;
  return { n, neu: !n && !(d.flags && d.flags.introGesehen) && !(d.team && d.team.length) };
}
function info() {
  const f = fortschritt(), lb = $('[data-t="weiter"] .ti-lb'), inf = $('.ti-info');
  if (!f) { lb.textContent = 'Weiter'; inf.textContent = 'lädt …'; return; }
  box.classList.toggle('ti-neu', !!f.neu);
  if (f.neu) { lb.textContent = 'Neues Spiel'; inf.textContent = ''; inf.hidden = true; return; }
  let lv = ''; try { lv = LX.Spieler ? ' · Lv ' + LX.Spieler.level() : ''; } catch (e) {}
  lb.textContent = 'Weiter'; inf.hidden = false;
  // 4.6: „Weiter“ startet an der letzten Stelle (js/rhythmus-46.js) und nennt sie
  let wo = ''; try { const p = LX.Spielstand.daten.v46 && LX.Spielstand.daten.v46.pos; if (p && LX.V46 && LX.V46.an('weiter')) wo = ' · ' + LX.V46.ortName(p.id); } catch (e) {}
  inf.textContent = (LX.State ? LX.State.name : '') + wo + ' · ' + f.n + (f.n === 1 ? ' Wort' : ' Wörter') + lv;
  const card = $('.ti-card'); card.innerHTML = '';
  [[(LX.State ? LX.State.name : '') || 'Pedro', ''], ['Wörter', String(f.n)], lv ? ['Level', lv.replace(' · Lv ', '')] : null, wo ? ['Ort', wo.replace(' · ', '')] : null]
    .filter(Boolean).forEach(([a, b]) => { const r = document.createElement('p'); const x = document.createElement('span'); x.textContent = a; r.appendChild(x); if (b) { const y = document.createElement('b'); y.textContent = b; r.appendChild(y); } else r.className = 'kopf'; card.appendChild(r); });
}

/* ---------- Auswahl und Tasten ---------- */
function markiere(i) { const b = btns(); wahl = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('on', k === wahl)); }
function zeigePanel(id) {
  panel = id; ['tiLaden', 'tiReset'].forEach(p => { $('#' + p).hidden = p !== id; });
  box.classList.toggle('ti-panel-auf', !!id);
  if (id === 'tiLaden') { $('#tiLadenMsg').textContent = ''; setTimeout(() => $('#tiCode').focus(), 50); }
}
function toast(t, ms) { try { LX.UI.toast(t, ms); } catch (e) {} }
function wennBereit(fn) {
  if (bereit()) { fn(); return; }
  const inf = $('.ti-info'); inf.hidden = false; inf.textContent = 'lädt …';
  const t = setInterval(() => { if (bereit()) { clearInterval(t); info(); fn(); } }, 150);
}
function schliessen() {
  offen = false; box.classList.add('weg'); document.body.classList.remove('ti-offen');
  setTimeout(() => { box.hidden = true; }, 380);
}
function oeffnen() {
  if (offen) return; offen = true; box.hidden = false; void box.offsetWidth; box.classList.remove('weg');
  document.body.classList.add('ti-offen'); zeigePanel(null); setPhase('press'); optionen(false); info(); los();
}
function tu(t) {
  if (t === 'weiter') wennBereit(() => {
    const f = fortschritt(); schliessen();
    if (f && f.neu) return;                         // Figurenwahl (alter Startbildschirm) liegt darunter
    LX.UI.start();
  });
  else if (t === 'opt') optionen(true);
  else if (t === 'opt-zu') optionen(false);
  else if (t === 'laden') zeigePanel('tiLaden');
  else if (t === 'reset') zeigePanel('tiReset');
  else if (t === 'zurueck') { zeigePanel(null); markiere(wahl); }
  else if (t === 'code-laden') wennBereit(() => {
    const code = $('#tiCode').value.trim(), msg = $('#tiLadenMsg');
    if (!code) { msg.textContent = 'Füge zuerst einen Code ein.'; return; }
    LX.Spielstand.ausCode(code).then(ok => {
      if (!ok) { msg.textContent = 'Dieser Code ist ungültig. Prüfe, ob er vollständig kopiert ist.'; return; }
      $('#tiCode').value = '';
      try { LX.State.load(); const U = LX.UI; U.select(LX.State.figur); U.updateWordsBtn(false); U.updateFortuna(); U.updateSpieler(); } catch (e) { console.warn(e); }
      zeigePanel(null); info(); toast('Spielstand geladen.');
      schliessen(); LX.UI.start();
    });
  });
  else if (t === 'reset-ja') wennBereit(() => {
    LX.Spielstand.zuruecksetzen().then(() => {
      try { const U = LX.UI; U.updateWordsBtn(false); U.updateFortuna(); U.updateSpieler(); } catch (e) {}
      zeigePanel(null); info(); markiere(0); toast('Spielstand zurückgesetzt.');
    });
  });
}
box.addEventListener('click', e => { if (phase === 'press' && !panel) { setPhase('menu'); markiere(0); return; } const b = e.target.closest('[data-t]'); if (!b) return; if (b.closest('.ti-menu')) markiere(btns().indexOf(b)); tu(b.dataset.t); });
box.addEventListener('pointerover', e => { const b = e.target.closest('.ti-menu .ti-sg'); if (b && !panel && e.pointerType === 'mouse') markiere(btns().indexOf(b)); });
window.addEventListener('keydown', e => {
  if (!offen) return;
  const k = e.key;
  if (panel) {
    if (k === 'Escape') { e.preventDefault(); tu('zurueck'); }
    else if (k === 'Enter' && panel === 'tiLaden' && !e.shiftKey) { e.preventDefault(); tu('code-laden'); }
    e.stopImmediatePropagation(); return;
  }
  if (phase === 'press') { if (!['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(k)) { e.preventDefault(); setPhase('menu'); markiere(0); } e.stopImmediatePropagation(); return; }
  if (k === 'Escape' && box.classList.contains('ti-opt')) { e.preventDefault(); optionen(false); e.stopImmediatePropagation(); return; }
  if (['ArrowDown', 's', 'S'].includes(k)) { e.preventDefault(); markiere(wahl + 1); }
  else if (['ArrowUp', 'w', 'W'].includes(k)) { e.preventDefault(); markiere(wahl - 1); }
  else if (['Enter', ' ', 'e', 'E'].includes(k)) { e.preventDefault(); if (!e.repeat) tu(btns()[wahl].dataset.t); }
  e.stopImmediatePropagation();
}, true);
// Nach „Spielstand zurücksetzen“ im Spielmenü kommt der Titel wieder
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#menu [data-act="reset-yes"]')) setTimeout(oeffnen, 400); });
document.addEventListener('pointerdown', () => box.classList.add('ton-an'), { once: true, capture: true });

/* ---------- Szene ---------- */
const H = 216, B0 = 162, OUT = '#2b1d1f';
let W = 384, A = null, Bk = null, ctx = g, t = 0, lauf = false, wolken = [], voegel = [], pedro = [];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const circ = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(cx - w, cy + y, 2 * w + 1, 1, c); } };
const SKY = ['#3e3a6e', '#56467f', '#74508a', '#9a5a88', '#c46a7c', '#e0806c', '#f09a5e', '#f6b46a', '#f9cc80', '#fbdc98'];
const sky = y => SKY[Math.min(SKY.length - 1, Math.floor(y / 13))];

function win(x, y, lit) {
  R(x - 2, y, 2, 8, '#1f8a86'); R(x + 6, y, 2, 8, '#1f8a86'); R(x - 2, y, 2, 1, '#2fa8a0'); R(x, y, 6, 8, '#5a4a3a');
  R(x + 1, y + 1, 4, 6, lit ? '#ffc93c' : '#17393f');
  if (lit) { R(x + 1, y + 1, 2, 2, '#ffe9a8'); R(x + 3, y + 1, 1, 6, '#e0a030'); } else R(x + 1, y + 1, 1, 2, '#3f6a74');
  R(x - 1, y + 8, 8, 2, '#8a5a2b'); R(x - 1, y + 7, 1, 1, '#d0508a'); R(x + 2, y + 7, 1, 1, '#ff9ac0'); R(x + 5, y + 7, 1, 1, '#d0508a'); R(x + 1, y + 7, 1, 1, '#4f7a3a'); R(x + 4, y + 7, 1, 1, '#4f7a3a');
}
// Walmdach: oben schmal, unten breit (Mönch-und-Nonne-Ziegel)
function dach(x, top, w, rh) {
  for (let i = 0; i < rh; i++) {
    const e = i + 1, x0 = x - e + 1, ww = w + 2 * e - 2;
    R(x0, top - rh + i, ww, 1, i === 0 ? '#e8875e' : '#d4603a');
    for (let k = x0 + (i % 2) * 2; k < x0 + ww; k += 4) R(k, top - rh + i, 1, 1, '#a8452a');
    if (i % 2) for (let k = x0 + 1 + (i % 4 === 1 ? 0 : 2); k < x0 + ww; k += 4) R(k, top - rh + i, 1, 1, '#e8875e');
  }
  R(x - rh + 1, top - 1, w + 2 * rh - 2, 1, '#8a3a22');
}
function haus(x, b, w, h, o) {
  o = o || {}; const top = b - h;
  R(x, top, w, h, '#fff7e8'); R(x + w - 4, top, 4, h, '#efe2c6'); R(x, top, 1, h, '#b9a684'); R(x + w - 1, top, 1, h, '#a89474'); R(x, top, w, 2, '#ddd0b0');
  for (let i = 0; i < w; i += 5) R(x + 2 + i, b - 3 - (i % 3), 1, 1, '#e2d4b4');
  dach(x, top, w, o.rh || 7);
  const rows = o.rows || 1, cols = o.cols || 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = Math.round(x + (c + 1) * w / (cols + 1) - 3), wy = top + 5 + r * 15;
    if (o.door && r === rows - 1 && rows > 1 && c === Math.floor(cols / 2)) continue;
    win(wx, wy, (o.lit || []).includes(r * cols + c));
  }
  if (o.door) { const dx = Math.round(x + w / 2 - 4); R(dx, b - 12, 8, 12, '#6b4520'); R(dx + 1, b - 13, 6, 1, '#6b4520'); R(dx + 1, b - 11, 1, 10, '#8a5a2b'); R(dx + 6, b - 6, 1, 1, '#ffc93c'); R(dx - 1, b - 14, 10, 1, '#b9a684'); }
  if (o.balc) { const by = top + 14; for (let i = x + 3; i < x + w - 3; i += 2) R(i, by - 4, 1, 4, '#17393f'); R(x + 2, by - 5, w - 4, 1, '#17393f'); R(x + 2, by, w - 4, 2, '#a89474'); }
  if (o.awn) { const ay = b - 20; for (let i = 0; i < w - 2; i++) R(x + 1 + i, ay, 1, 4 + ((i % 4) < 2 ? 1 : 0), Math.floor(i / 3) % 2 ? '#fff7e8' : '#d4603a'); R(x + 1, ay, w - 2, 1, '#a8452a'); }
  if (o.bou) for (let i = 0; i < 26; i++) { const px = x + w - 2 - (i * 7) % 9, py = top + 2 + (i * 5) % (h - 8); R(px, py, 2, 2, i % 3 ? '#d0508a' : '#ff9ac0'); if (i % 4 === 0) R(px - 1, py + 2, 1, 1, '#4f7a3a'); }
}
// Kirche mit Glockenturm; Turmhelm als richtige Pyramide (unten breit, Traufe knapp über den Turm)
function kirche(x, b) {
  haus(x, b, 42, 40, { cols: 1, door: true, rh: 6 });
  const tx = x + 11, tw = 20, tt = b - 76, th = 36;
  R(tx, tt, tw, th, '#fff7e8'); R(tx + tw - 4, tt, 4, th, '#efe2c6'); R(tx, tt, 1, th, '#b9a684'); R(tx + tw - 1, tt, 1, th, '#a89474');
  R(tx + 1, tt + 2, tw - 2, 1, '#ddd0b0'); R(tx + 1, tt + 18, tw - 2, 1, '#ddd0b0');
  R(tx + 6, tt + 5, 8, 11, '#17393f'); R(tx + 7, tt + 4, 6, 1, '#17393f'); R(tx + 8, tt + 8, 4, 5, '#ffc93c'); R(tx + 9, tt + 13, 2, 1, '#c08a2c'); R(tx + 9, tt + 7, 2, 1, '#e0a030');
  circ(tx + 10, tt + 26, 4, '#17393f'); circ(tx + 10, tt + 26, 3, '#fff7e8'); R(tx + 10, tt + 24, 1, 3, '#17393f'); R(tx + 10, tt + 26, 2, 1, '#17393f');
  const cx = tx + tw / 2, rows = 15;
  for (let i = 0; i < rows; i++) {
    const hw = Math.max(1, Math.round(1 + i * (tw / 2 + 1) / (rows - 1))), y = tt - rows + i;
    R(cx - hw, y, 2 * hw, 1, i % 2 ? '#c4552f' : '#d4603a');
    R(cx - hw, y, Math.max(1, Math.round(hw * 0.5)), 1, '#e8875e');
    R(cx + hw - 1, y, 1, 1, '#a8452a');
  }
  R(tx - 2, tt - 1, tw + 4, 1, '#8a3a22');
  R(cx - 1, tt - rows - 6, 2, 6, '#3a2410'); R(cx - 3, tt - rows - 4, 6, 1, '#3a2410'); R(cx - 1, tt - rows - 7, 2, 1, '#ffc93c');
}
function zypresse(x, b, h) {
  for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round(4 * Math.sin(Math.PI * Math.min(1, (i + 2) / (h * 0.85))))); R(x - w, b - i, 2 * w + 1, 1, '#2e4d33'); R(x - w, b - i, 1, 1, '#456f48'); if (i % 3 === 0) R(x + w - 1, b - i, 1, 1, '#1f3524'); }
  R(x, b, 1, 3, '#4a3020');
}
function laterne(x) { R(x, 150, 2, 48, '#2a2a35'); R(x - 2, 196, 6, 3, '#2a2a35'); R(x - 1, 160, 4, 1, '#2a2a35'); R(x - 3, 141, 8, 10, '#2a2a35'); R(x - 2, 143, 6, 6, '#ffd36b'); R(x - 1, 144, 2, 2, '#fff7e8'); R(x - 4, 140, 10, 1, '#2a2a35'); R(x, 137, 2, 3, '#2a2a35'); }

const HAEUSER = [
  { w: 44, h: 40, cols: 2, rows: 2, lit: [1] }, { w: 38, h: 54, cols: 2, rows: 3, balc: true, bou: true, lit: [0, 3], rh: 8 }, 'kirche',
  { w: 46, h: 36, cols: 3, rows: 2, door: true, lit: [2] }, { w: 40, h: 50, cols: 2, rows: 3, balc: true, lit: [1, 4] },
  { w: 52, h: 42, cols: 3, rows: 2, awn: true, lit: [0] }, { w: 38, h: 58, cols: 2, rows: 3, bou: true, lit: [2], rh: 8 },
  { w: 44, h: 40, cols: 2, rows: 2, door: true, lit: [1] }, { w: 40, h: 50, cols: 2, rows: 3, balc: true, lit: [0, 5] }
];
function baue() {
  const vw = window.innerWidth || 1024, vh = window.innerHeight || 768;
  W = Math.max(288, Math.min(560, Math.round(H * vw / vh)));
  cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  A = mk(W, H); Bk = mk(W, H);
  ctx = A.getContext('2d');
  for (let y = 0; y < H; y++) { R(0, y, W, 1, sky(y)); if (y % 13 >= 11 && y < 126) { const n = SKY[Math.min(SKY.length - 1, Math.floor(y / 13) + 1)]; for (let x = y % 2; x < W; x += 2) R(x, y, 1, 1, n); } }
  for (let i = 0; i < Math.round(W / 9); i++) { const x = (i * 97) % W, y = (i * 53) % 40; R(x, y, 1, 1, i % 3 ? '#a99ad0' : '#fff7e8'); }
  const sx = Math.round(W * 0.78);
  circ(sx, 98, 19, '#ffc93c'); circ(sx, 98, 14, '#ffd36b'); circ(sx - 4, 94, 7, '#ffe9a8');
  [103, 108, 112, 115, 117].forEach((y, i) => R(sx - 21, y, 44, 1 + (i > 2 ? 1 : 0), sky(y)));
  ctx = Bk.getContext('2d');
  for (let x = 0; x < W; x++) { const y = Math.round(116 - 9 * Math.sin(x * 0.021) - 6 * Math.sin(x * 0.053 + 1) - 3 * Math.sin(x * 0.13)); R(x, y, 1, 40, '#8a6080'); R(x, y, 1, 1, '#a87a92'); }
  for (let x = 0; x < W; x++) { const y = Math.round(128 - 5 * Math.sin(x * 0.031 + 2) - 4 * Math.sin(x * 0.081)); R(x, y, 1, 40, '#6d7f45'); R(x, y, 1, 1, '#93a45c'); if (x % 2 === 0 && (x * 7) % 5 === 0) R(x, y + 3 + (x % 4), 1, 1, '#5a6a38'); }
  for (let x = 6; x < W; x += 17) { const y = Math.round(130 - 5 * Math.sin(x * 0.031 + 2) - 4 * Math.sin(x * 0.081)); circ(x, y + 2, 3, '#4f6235'); R(x - 2, y, 2, 1, '#7a8f4a'); }
  zypresse(Math.round(W * 0.057), 150, 40); zypresse(Math.round(W * 0.08), 152, 32); zypresse(Math.round(W * 0.67), 140, 36); zypresse(W - 12, 148, 44); zypresse(W - 22, 150, 30);
  let x = -6, k = 0;
  while (x < W + 4) {
    const h = HAEUSER[k % HAEUSER.length]; k++;
    if (h === 'kirche') { if (k > HAEUSER.length) continue; kirche(x, B0); x += 44; continue; }
    haus(x, B0, h.w, h.h, h); x += h.w + (k === 1 ? 0 : 2);
  }
  R(0, B0, W, H - B0, '#e3c99a'); R(0, B0, W, 3, '#bba077'); R(0, B0 + 3, W, 1, '#cdb48a');
  for (let r = 0, y = B0 + 5; y < H; r++, y += 7) { const off = (r % 2) * 7; for (let xx = -off; xx < W; xx += 14) { R(xx, y, 14, 1, '#c9ad7c'); R(xx, y, 1, 7, '#c9ad7c'); R(xx + 1, y + 1, 12, 1, '#efdcb4'); if ((xx * 3 + y) % 5 === 0) R(xx + 5, y + 3, 2, 1, '#d8be90'); } }
  const mx = Math.round(W / 2 - 46), my = 176;
  R(mx - 2, my - 2, 96, 30, '#17393f');
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const tx = mx + i * 6, ty = my + j * 6; R(tx, ty, 6, 6, (i + j) % 2 ? '#fff7e8' : '#e8f2ef'); R(tx, ty, 6, 1, '#1f8a86'); R(tx, ty, 1, 6, '#1f8a86'); R(tx + 2, ty + 2, 2, 2, (i + j) % 2 ? '#ffc93c' : '#d4603a'); R(tx + 1, ty + 1, 1, 1, '#1f8a86'); }
  R(mx - 2, my + 24, 96, 2, '#b89c6c');
  laterne(Math.round(W / 2 - 64)); laterne(Math.round(W / 2 + 64));
  const fx = Math.max(30, Math.round(W * 0.105));
  R(fx, 195, 44, 9, '#a99f8a'); R(fx + 2, 186, 40, 10, '#d8cfbd'); R(fx + 2, 186, 40, 1, '#f0e8d8'); R(fx + 4, 188, 36, 5, '#5fb3c9'); R(fx + 6, 189, 6, 1, '#bfe8f0'); R(fx + 22, 190, 4, 1, '#bfe8f0');
  R(fx + 18, 172, 8, 15, '#d8cfbd'); R(fx + 18, 172, 2, 15, '#f0e8d8'); R(fx + 13, 170, 18, 3, '#d8cfbd'); R(fx + 13, 170, 18, 1, '#f0e8d8'); R(fx + 20, 164, 4, 6, '#d8cfbd');
  for (let i = 0; i < 5; i++) R(fx + 4 + i * 8, 196, 4, 4, i % 2 ? '#1f8a86' : '#ffc93c');
  const ox = W - 62;
  R(ox, 190, 18, 12, '#c4552f'); R(ox - 1, 188, 20, 3, '#e8875e'); R(ox + 2, 192, 2, 8, '#a8452a'); R(ox + 8, 176, 2, 13, '#6b4520');
  circ(ox + 9, 168, 10, '#2f5a30'); circ(ox + 7, 166, 8, '#3f6b35'); circ(ox + 4, 163, 4, '#5a8a45');
  [[3, 170], [12, 164], [15, 171], [7, 160], [0, 166], [11, 174]].forEach(([a, b]) => { R(ox + a, b, 2, 2, '#ff9a2e'); R(ox + a, b, 1, 1, '#ffd36b'); });
  R(14, 186, 22, 2, '#8a5a2b'); R(14, 182, 22, 2, '#9a6834'); R(15, 188, 2, 6, '#3a2410'); R(33, 188, 2, 6, '#3a2410'); R(14, 178, 22, 2, '#8a5a2b');
  baue.brunnen = fx + 21;
  ctx = g;
  wolken = [{ x: W * 0.08, y: 30, s: 1 }, { x: W * 0.47, y: 16, s: 0.7 }, { x: W * 0.78, y: 44, s: 0.85 }];
  voegel = [0, 1, 2, 3].map(i => ({ x: W + 16 + i * 23, y: 52 + (i * 7) % 17, p: i }));
}

/* ---------- Pedro (doppelte Auflösung, 8 Gangbilder, Spielfarben aus LX.Art.LOOKS) ---------- */
const P = { skin: '#eab78f', skinS: '#cf9270', hair: '#5a3825', hairL: '#8c5d3a', hairD: '#3b2419', j: '#3f86d8', jS: '#2b62a6', jL: '#76b0ef', w: '#eaf4ff', p: '#3c4660', pS: '#2a3146', pL: '#56628a', sh: '#e9483f', shS: '#a9332e', bag: '#e8a33d', bagS: '#b97a22', bagL: '#f5c46a' };
const FW = 40, FH = 56, OY = 6;           // Rahmen mit Platz über den Locken (nichts wird abgeschnitten)
function umriss(c) {
  const x2 = c.getContext('2d'), w = c.width, h = c.height, d = x2.getImageData(0, 0, w, h);
  const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d.data[(y * w + x) * 4 + 3] > 40, o = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) o.push([x, y]);
  x2.fillStyle = OUT; o.forEach(([x, y]) => x2.fillRect(x, y, 1, 1)); return c;
}
const frac = v => v - Math.floor(v);
const bein = u => { u = frac(u); if (u < 0.5) return { f: 1 - 4 * u, l: 0 }; const s = (u - 0.5) * 2; return { f: -1 + 2 * s, l: Math.sin(Math.PI * s) }; };
function glied(x1, y1, x2, y2, wd, c, cs) { const n = Math.max(1, Math.abs(y2 - y1)); for (let i = 0; i <= n; i++) { const q = i / n, x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q; R(x - wd / 2, y, wd, 1, c); if (cs) R(x + wd / 2 - 1, y, 1, 1, cs); } }
function bein2(hx, hy, st, far) {
  const fx = hx + st.f * 6, fy = 45 - Math.round(st.l * 4), kx = (hx + fx) / 2 + st.l * 3 + 1, ky = (hy + fy) / 2;
  const c = far ? P.pS : P.p, cs = far ? '#222838' : P.pS;
  glied(hx, hy, kx, ky, 5, c, cs); glied(kx, ky, fx, fy - 1, 5, c, cs); if (!far) R(kx - 2, ky, 1, 3, P.pL);
  const s = far ? P.shS : P.sh;
  R(fx - 3, fy - 1, 8, 2, s); R(fx + 3, fy, 2, 1, s); R(fx - 3, fy - 1, 4, 1, far ? P.shS : '#f26a62'); R(fx - 3, fy + 1, 9, 1, far ? '#b8c4d4' : P.w);
  if (!far) { R(fx, fy - 1, 1, 1, P.w); R(fx + 2, fy - 1, 1, 1, P.w); }
}
function arm(sx, sy, sw, far) {
  const hx = sx + sw * 6, hy = sy + 10, ex = sx + sw * 3, ey = sy + 5, c = far ? P.jS : P.j;
  glied(sx, sy, ex, ey, 4, c, far ? '#1f4a80' : P.jS); glied(ex, ey, hx, hy - 2, 4, c, far ? '#1f4a80' : P.jS);
  R(hx - 2, hy - 2, 4, 1, far ? '#c8d4e4' : P.w); R(hx - 2, hy - 1, 4, 3, far ? P.skinS : P.skin); R(hx + 1, hy, 1, 2, P.skinS);
}
function pedroBild(k) {
  const c = mk(FW, FH); ctx = c.getContext('2d'); ctx.translate(0, OY);
  const ph = k / 8, bob = [1, 1, 0, 0, 1, 1, 0, 0][k], sw = Math.cos(2 * Math.PI * ph);
  arm(17, 20 + bob, sw, true); bein2(16, 31 + bob, bein(ph + 0.5), true); bein2(16, 31 + bob, bein(ph), false);
  R(11, 18 + bob, 12, 14, P.j); R(11, 18 + bob, 2, 14, P.jL); R(21, 18 + bob, 2, 14, P.jS); R(11, 30 + bob, 12, 2, P.jS);
  R(17, 25 + bob, 4, 1, P.jS); R(17, 26 + bob, 1, 2, P.jS); R(22, 19 + bob, 1, 12, '#1f4a80'); R(21, 21 + bob, 1, 1, P.w); R(13, 17 + bob, 9, 2, P.w); R(14, 17 + bob, 2, 1, '#cfdcec');
  R(5, 20 + bob, 7, 11, P.bag); R(5, 20 + bob, 7, 3, P.bagS); R(5, 21 + bob, 1, 9, P.bagL); R(8, 23 + bob, 2, 2, '#fff7e8'); R(5, 28 + bob, 7, 1, P.bagS); R(6, 30 + bob, 5, 1, P.bagS);
  R(12, 18 + bob, 2, 11, P.bagS); R(12, 18 + bob, 1, 11, '#c98a2c');
  R(16, 15 + bob, 4, 3, P.skinS);
  const hy = bob;
  circ(18, 9 + hy, 7, P.skin); R(22, 5 + hy, 3, 8, P.skin); R(23, 12 + hy, 2, 2, P.skin); R(13, 12 + hy, 7, 3, P.skin); R(14, 14 + hy, 6, 1, P.skinS); R(24, 10 + hy, 2, 2, P.skin); R(25, 11 + hy, 1, 1, P.skinS);
  R(21, 8 + hy, 2, 3, OUT); R(21, 8 + hy, 1, 1, '#ffffff'); R(20, 6 + hy, 4, 1, P.hairD); R(19, 13 + hy, 2, 1, '#f0907a'); R(22, 13 + hy, 3, 1, '#b0604a');
  R(14, 9 + hy, 3, 4, P.skinS); R(15, 10 + hy, 1, 2, '#b47a58');
  [[12, 4, 4], [16, 2, 4], [21, 2, 3], [24, 4, 2], [10, 8, 3], [11, 12, 3], [14, 6, 2], [19, 5, 2], [9, 5, 2]].forEach(([x, y, r]) => circ(x, y + hy, r, P.hair));
  [[11, 2], [15, 0], [20, 0], [23, 2], [8, 7], [9, 11], [13, 4]].forEach(([x, y]) => { R(x, y + hy, 2, 1, P.hairL); R(x + 1, y + 1 + hy, 1, 1, P.hairL); });
  [[17, 6], [12, 10], [22, 5], [10, 14]].forEach(([x, y]) => R(x, y + hy, 1, 1, P.hairD));
  arm(17, 20 + bob, -sw, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx = g;
  return umriss(c);
}

/* ---------- Bewegtes pro Bild ---------- */
const FLAGGEN = ['#d4603a', '#ffc93c', '#1f8a86', '#e8876a', '#fff7e8', '#8a5a8c'];
function wolke(x, y) { R(x, y + 4, 30, 5, '#f6c8b0'); R(x + 4, y + 1, 12, 4, '#fbe0c8'); R(x + 14, y - 1, 10, 5, '#fbe0c8'); R(x + 5, y + 2, 6, 1, '#fff3e2'); R(x + 15, y, 5, 1, '#fff3e2'); R(x, y + 8, 30, 1, '#d89a90'); R(x + 22, y + 2, 6, 3, '#f6c8b0'); }
function bild() {
  if (!offen) { lauf = false; return; }
  t++; ctx = g;
  g.drawImage(A, 0, 0);
  wolken.forEach(c => { c.x += 0.05 * c.s; if (c.x > W + 10) c.x = -40; wolke(c.x, c.y); });
  g.drawImage(Bk, 0, 0);
  for (let i = 0; i <= Math.ceil(W / 10); i++) {
    const x = i * 10 + 2, y = 96 + Math.round(10 * Math.sin(Math.PI * (x / W))) + (i % 2), sw = Math.round(Math.sin(t * 0.06 + i)), c = FLAGGEN[i % 6];
    R(x, y - 1, 10, 1, '#3a2410'); R(x + 1 + sw, y, 6, 6, c); R(x + 2 + sw, y + 6, 1, 1, c); R(x + 5 + sw, y + 6, 1, 1, c); R(x + 3 + sw, y + 2, 1, 1, '#6d7f45');
  }
  [Math.round(W / 2 - 64), Math.round(W / 2 + 64)].forEach((x, k) => {
    const fl = 0.16 + 0.05 * Math.sin(t * 0.2 + k * 2) + (Math.random() < 0.04 ? 0.06 : 0);
    g.fillStyle = 'rgba(255,201,60,' + fl.toFixed(2) + ')';
    for (let r = 14; r > 4; r -= 4) { g.beginPath(); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.rect(x + 1 - w, 146 + y, 2 * w, 1); } g.fill(); }
  });
  const bx = baue.brunnen;
  for (let i = 0; i < 6; i++) { const s = ((t * 0.08 + i * 1.05) % 6.28) / 6.28, dx = (i % 2 ? 1 : -1) * s * 14, dy = -8 * Math.sin(Math.PI * s) + s * 20; R(bx + dx, 166 + dy, 1, 1 + (i % 2), '#bfe8f0'); }
  voegel.forEach(b => { b.x -= 0.35; if (b.x < -10) { b.x = W + 20 + Math.random() * 80; b.y = 40 + Math.random() * 40; } const up = Math.floor(t / 8 + b.p) % 2; R(b.x, b.y, 1, 1, '#2a2a35'); R(b.x - 2, b.y - (up ? 1 : -1), 2, 1, '#2a2a35'); R(b.x + 1, b.y - (up ? 1 : -1), 2, 1, '#2a2a35'); });
  const kx = W - 86, ky = B0 + 1, tl = Math.round(Math.sin(t * 0.05) * 2);
  R(kx, ky - 5, 5, 5, '#3a2f2f'); R(kx + 3, ky - 9, 4, 4, '#3a2f2f'); R(kx + 3, ky - 10, 1, 1, '#3a2f2f'); R(kx + 6, ky - 10, 1, 1, '#3a2f2f'); R(kx + 5, ky - 8, 1, 1, '#ffc93c');
  R(kx - 2, ky - 2 + tl, 2, 1, '#3a2f2f'); R(kx - 3, ky - 3 + tl, 1, 2, '#3a2f2f');
  const px = Math.round(((t * 0.5) % (W + 120)) - 50), fp = Math.floor(t / 5) % 8;
  g.fillStyle = 'rgba(43,29,31,.28)'; g.fillRect(px + 6, 212, 22, 3);
  if (pedro[fp]) g.drawImage(pedro[fp], px, 165 - OY);
  requestAnimationFrame(bild);
}
function los() { if (lauf) return; lauf = true; requestAnimationFrame(bild); }

baue();
for (let k = 0; k < 8; k++) pedro.push(pedroBild(k));
let rt = null;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(baue, 150); });
markiere(0); info(); los();
// Sobald Spielstand und Oberfläche bereit sind: Knopf beschriften
const warte = setInterval(() => { if (bereit()) { clearInterval(warte); info(); } }, 200);

LX.Titel = { oeffnen, schliessen, get offen() { return offen; } };
})();
