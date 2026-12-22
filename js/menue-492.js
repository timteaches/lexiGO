/* =====================================================================
   lexiGÓ 4.9.2 – Menü neu geordnet (LX.Menue492)
   Das Pause-Menü war eine lange Liste mit rund 20 Knöpfen. Jetzt: links Spielerkarte, „Nächster Schritt“ und Fortschritt,
   rechts Kacheln in vier Gruppen (Spielen, Sammlung, Einstellungen, Spielstand). „Spielstand zurücksetzen“ steht klein am Ende.
   Die Knöpfe bleiben dieselben Elemente (data-act, Klicks laufen weiter über #menu), sie werden nur verschoben. Module,
   die später Knöpfe einfügen (V.menuKnopf), landen bei jedem Öffnen in ihrer Gruppe; unbekannte in „Mehr“.
   Icons: Pixelbilder als CSS-Hintergrund (::before), Text-Wechsel durch andere Module (Musik: an/aus) bleiben unberührt.
   Schalter: #aus-menue492 (altes Menü).
   ===================================================================== */
(function () {
'use strict';
if (/aus-menue492/.test((location.hash || '') + (location.search || ''))) return;
const LX = window.LX = window.LX || {};
if (!LX.UI || !LX.UI.openMenu) return;

const GRUPPEN = [
  { id: 'spielen', t: 'Spielen', acts: ['heute48', 'auftraege', 'story', 'dojo', 'kurz48', 'heute46'] },
  { id: 'sammlung', t: 'Sammlung', acts: ['words', 'notizbuch', 'album46', 'monsters', 'profil48', 'inventar', 'team', 'urkunden46'] },
  { id: 'einst', t: 'Einstellungen', acts: ['ton-musik', 'ton-sfx', 'licht48', 'ferien', 'controls'] },
  { id: 'stand', t: 'Spielstand', acts: ['switch', 'transfer', 'home46'] }
];
const FEST = new Set(['resume', 'reset', 'reset-yes', 'tr-copy', 'tr-load']);

/* ---------- Pixel-Icons (Zeichen: # dunkel, y gelb, o rot, t türkis, w hell, g grau) ---------- */
const FARBE = { '#': '#1b1c20', y: '#ffc93c', o: '#d4603a', t: '#1f8a8a', w: '#fff7e8', g: '#8a8aa0', b: '#9a6438', n: '#4fa04a', p: '#e88aa8', l: '#7fc7f0' };   // b, n, p, l: 5.0
const BILD = {
  auftraege: ['..######..', '.#wwwwww#.', '.#wwwoww#.', '.#wwwoww#.', '.#wwwoww#.', '.#wwwwww#.', '.#wwwoww#.', '.#wwwwww#.', '..######..'],
  story: ['..........', '.########.', '.#ttwwyy#.', '.#tttwyy#.', '.#twowwy#.', '.#wwwwtt#.', '.#yywwtt#.', '.########.'],
  kurz48: ['...####...', '....##....', '..######..', '.##wwww##.', '.#wwwoww#.', '.#wwwoww#.', '.#wwwooo#.', '.##wwww##.', '..######..'],
  heute46: ['...####...', '..##yy#...', '.##yy#....', '.#yy#.....', '.#yy#.....', '.#yy##....', '.##yyy##..', '..##yyyy#.', '...######.'],
  notizbuch: ['.########.', '.#oowwww#.', '.#oowttw#.', '.#oowwww#.', '.#oowttw#.', '.#oowwww#.', '.#oowttw#.', '.#oowwww#.', '.########.'],
  album46: ['##########', '#yyy##ttt#', '#yyy##ttt#', '#yyy##ttt#', '##########', '#ooo##www#', '#ooo##www#', '#ooo##www#', '##########'],
  profil48: ['..........', '...####...', '..#wwww#..', '..#wwww#..', '...####...', '..######..', '.#tttttt#.', '.#tttttt#.', '.########.'],
  team: ['..........', '.###..###.', '.#w#..#o#.', '.###..###.', '#tttt#yyy#', '#tttt#yyy#', '##########'],
  urkunden46: ['...####...', '..#yyyy#..', '.#yyooyy#.', '.#yyooyy#.', '..#yyyy#..', '...####...', '..#o##o#..', '..#o..o#..', '..##..##..'],
  'ton-sfx': ['..........', '....#.....', '...##..#..', '.####...#.', '.#yy#.#.#.', '.#yy#.#.#.', '.####...#.', '...##..#..', '....#.....'],
  licht48: ['....y.....', '.y..y..y..', '..y###y...', 'yy#yyy#yy.', '..#yyy#...', '.y.###.y..', '....y.....'],
  ferien: ['...####...', '.########.', '##oo##oo##', '#oo####oo#', '....##....', '....##....', '....##....', '...####...'],
  controls: ['..........', '.########.', '#tttttttt#', '#t#ttttyt#', '###tttyoy#', '#t#ttttyt#', '#tttttttt#', '.########.'],
  switch: ['..#.......', '.##.......', '#########.', '.##.......', '..#.......', '..........', '.......#..', '.......##.', '.#########', '.......##.', '.......#..'],
  transfer: ['....##....', '...####...', '..######..', '....##....', '....##....', '....##....', '#........#', '#........#', '##########'],
  home46: ['....yy....', '...yyyy...', '..yyyyyy..', '.yyyyyyyy.', '..wwwwww..', '..ww##ww..', '..ww##ww..', '..######..'],
  reset: ['...####...', '##########', '.#wwwwww#.', '.#w#ww#w#.', '.#w#ww#w#.', '.#w#ww#w#.', '.#wwwwww#.', '..######..']
};
function svgAus(zeilen) {
  const h = zeilen.length, w = Math.max(...zeilen.map(z => z.length)); let r = '';
  zeilen.forEach((z, y) => { let x = 0; while (x < z.length) { const c = z[x]; if (c === '.' || !FARBE[c]) { x++; continue; } let l = 1; while (z[x + l] === c) l++; r += `<rect x="${x}" y="${y}" width="${l}" height="1" fill="${FARBE[c]}"/>`; x += l; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${r}</svg>`;
}
const url = s => 'url("data:image/svg+xml,' + encodeURIComponent(s).replace(/'/g, '%27').replace(/"/g, '%22') + '")';
// Kopfleisten-Symbole des Spiels wiederverwenden (Wörter, Monsterbuch, Inventar, Stall, Heute, Musik)
const HUD = { words: '#wordsBtn', monsters: '#monBtn', inventar: '#invBtn', dojo: '#dojoBtn', 'ton-musik': '#tonBtn', heute48: '.hbar .hbtn[aria-label="Heute"]' };
function iconCss() {
  if (document.getElementById('m492-icons')) return;
  let css = '';
  const ser = new XMLSerializer();
  Object.keys(BILD).forEach(a => { css += `#menu.m492-an [data-act="${a}"]::before{background-image:${url(svgAus(BILD[a]))}}\n`; });
  Object.keys(HUD).forEach(a => {
    const sv = document.querySelector(HUD[a] + ' svg.hic'); if (!sv) return;
    let s = ser.serializeToString(sv); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    css += `#menu.m492-an [data-act="${a}"]::before{background-image:${url(s)}}\n`;
  });
  const st = document.createElement('style'); st.id = 'm492-icons'; st.textContent = css; document.head.appendChild(st);
}

/* ---------- Aufbau (einmalig) und Ordnen (bei jedem Öffnen) ---------- */
const $ = (s, r) => (r || document).querySelector(s);
function aufbau(p) {
  if (p.classList.contains('m492')) return;
  const h2 = $('h2', p), who = $('#menuWho', p), lv = $('#menuLv', p), resume = $('[data-act="resume"]', p);
  const reset = $('[data-act="reset"]', p), resetBox = $('#resetBox', p), transferBox = $('#transferBox', p), ctrlBox = $('#ctrlBox', p);
  const ferienInfo = [...p.querySelectorAll('p.ferien-info')].find(e => e.id !== 'menuLv');
  const fuss = [...p.querySelectorAll(':scope > p.small')].pop();
  const links = document.createElement('div'); links.className = 'm492-l';
  const rechts = document.createElement('div'); rechts.className = 'm492-r';
  const karte = document.createElement('div'); karte.className = 'm492-karte';
  karte.innerHTML = '<div class="m492-ava"><canvas width="16" height="16" aria-hidden="true"></canvas><b></b></div><div class="m492-wer"></div>';
  const wer = $('.m492-wer', karte);
  if (h2) wer.appendChild(h2); if (who) wer.appendChild(who);
  const chips = document.createElement('div'); chips.className = 'm492-chips'; chips.innerHTML = '<span class="m492-chip" id="m492-fort" hidden></span>'; wer.appendChild(chips);
  links.appendChild(karte); if (lv) links.appendChild(lv);
  if (resume) { resume.classList.add('m492-weiter'); links.appendChild(resume); }
  GRUPPEN.concat([{ id: 'mehr', t: 'Mehr', acts: [] }]).forEach(g => {
    const s = document.createElement('section'); s.className = 'm492-g'; s.id = 'm492-g-' + g.id; s.dataset.g = g.id;
    s.innerHTML = `<h3 class="m492-h">${g.t}</h3><div class="m492-gr"></div>`; rechts.appendChild(s);
    if (g.id === 'einst') { if (ctrlBox) s.appendChild(ctrlBox); if (ferienInfo) { ferienInfo.classList.add('m492-hinweis'); s.appendChild(ferienInfo); } }
    if (g.id === 'stand' && transferBox) s.appendChild(transferBox);
  });
  const f = document.createElement('div'); f.className = 'm492-fuss';
  if (reset) f.appendChild(reset); if (resetBox) f.appendChild(resetBox); if (fuss) f.appendChild(fuss);
  const dg = document.createElement('p'); dg.className = 'small m492-diag'; f.appendChild(dg);
  rechts.appendChild(f);
  p.appendChild(links); p.appendChild(rechts); p.classList.add('m492');
}
function ordne() {
  const m = document.getElementById('menu'), p = $('.panel', m); if (!m || !p) return;
  aufbau(p); m.classList.add('m492-an');
  const z = document.getElementById('z46Menu'), l = $('.m492-l', p), wb = $('.m492-weiter', p);
  if (z && l && z.parentNode !== l) l.insertBefore(z, wb || null);   // Fortschritt („Nächster Schritt“, „Gleich geschafft“) gehört in die linke Spalte
  const bekannt = new Set(FEST);
  GRUPPEN.forEach(g => { const c = $('#m492-g-' + g.id + ' .m492-gr', p); g.acts.forEach(a => { bekannt.add(a); const b = $(`[data-act="${a}"]`, p); if (b && c) c.appendChild(b); }); });
  const mehr = $('#m492-g-mehr .m492-gr', p);
  [...p.querySelectorAll('button[data-act]')].forEach(b => { if (!bekannt.has(b.dataset.act)) mehr.appendChild(b); });
  // Gruppen ohne sichtbaren Knopf ausblenden
  p.querySelectorAll('.m492-g').forEach(s => { const gr = $('.m492-gr', s); s.hidden = ![...gr.children].some(b => !b.hidden); });
  zustand(p); kopf(p); beobachte(p);
}
// „Musik: an/aus“ usw.: Zustand als Attribut, damit die Kachel gedämpft wird
function zustand(p) { p.querySelectorAll('.m492-gr .btn').forEach(b => { const t = b.textContent.trim(); const z = /:\s*aus$/i.test(t) ? 'aus' : /:\s*an$/i.test(t) ? 'an' : ''; if (b.dataset.zu !== z) b.dataset.zu = z; }); }
// Diagnosezeile: hilft, wenn Spielfläche oder Kamera auf einem Gerät nicht zum sichtbaren Bereich passen
function diag(p) {
  const d = $('.m492-diag', p); if (!d) return;
  const g = LX.Game && LX.Game.game, vv = window.visualViewport, sz = LX.Game && LX.Game.active, c = sz && sz.cameras && sz.cameras.main;
  d.textContent = 'Anzeige ' + innerWidth + '×' + innerHeight + ' · Spielfläche ' + (g ? g.scale.width + '×' + g.scale.height : '–') + ' · sichtbar ' + (vv ? Math.round(vv.width) + '×' + Math.round(vv.height) : '–') + (c ? ' · Zoom ' + c.zoom + ' · Kamera ' + c.width + '×' + c.height : '');
}
function kopf(p) {
  try {
    const src = document.getElementById('hudFace'), cv = $('.m492-ava canvas', p);
    if (src && cv) { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); g.drawImage(src, 0, 0, 16, 16); }
    diag(p);
    const lv = document.getElementById('hudLv'), b = $('.m492-ava b', p); if (lv && b) b.textContent = lv.textContent;
    const fo = document.getElementById('hudFortuna'), c = document.getElementById('m492-fort');
    if (fo && c) { const t = fo.textContent.trim(); c.hidden = !t; c.textContent = 'Fortuna ' + t; }
  } catch (e) { console.warn('Menü-Kopf', e); }
}

const om = LX.UI.openMenu;
LX.UI.openMenu = function () { const r = om.apply(this, arguments); try { ordne(); } catch (e) { console.warn('Menü 4.9.2', e); } return r; };
// Texte ändern sich nach einem Klick (Musik, Geräusche, Ferien, Licht): Zustand nachziehen, sobald ein Knopftext wechselt
let beo = null;
function beobachte(p) {
  if (beo || !window.MutationObserver) return;
  beo = new MutationObserver(() => { const q = $('#menu .panel'); if (q) zustand(q); });
  beo.observe(p, { subtree: true, childList: true, characterData: true });
}
document.addEventListener('DOMContentLoaded', () => { try { iconCss(); } catch (e) { console.warn('Menü-Icons', e); } });
if (document.readyState !== 'loading') { try { iconCss(); } catch (e) {} }
// 5.0: weitere Knöpfe in eine Gruppe einsortieren, mit eigenem Pixel-Icon (Zeichen wie oben)
function dazu(act, gruppe, zeilen, vorne) {
  const g = GRUPPEN.find(x => x.id === gruppe) || GRUPPEN[0];
  if (!g.acts.includes(act)) { if (vorne) g.acts.unshift(act); else g.acts.push(act); }
  if (zeilen) { BILD[act] = zeilen; const st = document.getElementById('m492-icons'); if (st) st.textContent += `#menu.m492-an [data-act="${act}"]::before{background-image:${url(svgAus(zeilen))}}\n`; }
}
LX.Menue492 = { ordne, dazu, BILD, FARBE, svgAus };   // 6.0: Bilder für das neue Startmenü
})();
