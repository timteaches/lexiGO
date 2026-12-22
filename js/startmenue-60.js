/* =====================================================================
   lexiGÓ 6.0 – Startmenü (LX.Start60)
   Wie in alten Handheld-Rollenspielen: Liste am rechten Rand mit ▶-Zeiger, Untermenüs klappen daneben auf, unten erklärt
   eine Hilfezeile den Punkt, links steht der Spielerpass mit dem nächsten Schritt. Die Punkte rufen dieselben Aktionen auf
   wie das alte Menü (LX.UI.menuAct); versteckte Knöpfe im alten Menü bleiben auch hier versteckt.
   Tastatur: Pfeile, Enter/E, Esc. Schalter: #aus-menue60 (Kachelmenü aus 4.9.2).
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V = LX.V46, UI = LX.UI; if (!V60 || !UI || V60.aus('menue60')) return;
const esc = V60.esc, SP = () => LX.Spielstand, $ = (s, r) => (r || document).querySelector(s);
const M4 = LX.Menue492 || {};
const eigen = {};   // act → Funktion (neue Punkte aus 6.0)
const BILD6 = {
  karte60: ['##########', '#nnllllnn#', '#nnllnnnn#', '#llllnnon#', '#lnnlnooo#', '#nnnllnon#', '#nnnnllnn#', '##########'],
  geheim60: ['..######..', '.#yyyyyy#.', '.#y####y#.', '.###..#y#.', '....##y#..', '...#yy#...', '...####...', '...#yy#...', '...####...'],
  optionen60: ['....##....', '.##.##.##.', '.#gggggg#.', '..gg##gg..', '##g#..#g##', '##g#..#g##', '..gg##gg..', '.#gggggg#.', '.##.##.##.', '....##....'],
  sichern60: ['#########.', '#tt#ww#tt#', '#tt#ww#tt#', '#tt####tt#', '#tttttttt#', '#twwwwwwt#', '#twooowwt#', '#twwwwwwt#', '##########'],
  zurueck60: ['..........', '...#......', '..##......', '.#########', '#oooooooo#', '.#########', '..##......', '...#......', '..........'],
  wortarten70: ['....##....', '..#....#..', '.##....##.', '.##....##.', '..........', '.##....##.', '..##..##..', '....##....'],
  mas60: ['..........', '.##.##.##.', '.##.##.##.', '..........', '.##.##.##.', '.##.##.##.', '..........']
};
// Gruppen: [id, Name, Spanisch, Hilfetext, Punkte] – Punkt: [act, Name, Hilfetext]
const LISTE = [
  { id: 'monster', t: 'Monster', es: 'los monstruos', bild: 'monsters', h: 'Monsterbuch, Team und Stall.', p: [['monsters', 'Monsterbuch', 'Alle Monster, ihre Stufen, Werte und Wortnetze.'], ['team', 'Team', 'Stell dein Team für Trainerkämpfe zusammen.'], ['dojo', 'Monsterstall', 'Monster mit Wörtern füttern. Das ist deine Wort-Übung.'], ['wortarten70', 'Wortarten', 'Welche Attacke ist stark gegen wen?']] },
  { id: 'woerter', t: 'Wörter', es: 'las palabras', bild: 'words', h: 'Alles, was du schon auf Spanisch kannst.', p: [['words', 'Meine Wörter', 'Alle Wörter mit Aussprache, Merkhilfe und Lernstand.'], ['album46', 'Wortnetz-Album', 'Gefundene Wörter und die Silhouetten der fehlenden.'], ['notizbuch', 'Notizbuch', 'Schwere Wörter mit deinen Eselsbrücken.'], ['urkunden46', 'Urkunden', 'Deine Meilensteine zum Ausdrucken.'], ['kurz48', 'Kurze Runde', 'Drei Minuten: ein Kampf, ein Fund, drei Wörter.']] },
  { id: 'beutel', t: 'Beutel', es: 'la mochila', bild: 'inventar', h: 'Fundstücke, Kleidung, Items und Fische.', p: [['inventar', 'Inventar', 'Fundstücke, Kleidung und Kampf-Items.'], ['fische50', 'Fischbuch', 'Deine Fänge, Rekorde und der Fischeimer.'], ['story', 'Post und Spuren', 'Postkarten, Akten und Hinweise aus der Geschichte.']] },
  { id: 'karte60', t: 'Karte', es: 'el mapa', bild: 'karte60', h: 'Wohin? Besuchte Orte antippen und hinreisen.', act: 'karte60' },
  { id: 'aufgaben', t: 'Aufgaben', es: 'las misiones', bild: 'auftraege', h: 'Aufträge, Tagesziele und Geheimnisse.', p: [['auftraege', 'Aufträge', 'Was die Leute von dir brauchen.'], ['heute48', 'Heute', 'Drei Tagesziele mit Tageskiste und das Monster des Tages.'], ['geheim60', 'Geheimnisse', 'Gefundene Geheimräume und Hinweise.']] },
  { id: 'pass', t: '{name}', es: 'el perfil', bild: 'profil48', h: 'Profilkarte, Orden und dein Zimmer.', p: [['profil48', 'Profilkarte', 'Deine Karte mit Titel, Orden und Lieblingsmonster.'], ['zimmer50', 'Mein Zimmer', 'Sterne, Punkte und Besuch in deinem Zimmer.'], ['switch', 'Figur wechseln', 'Pedro oder Sofía. Zurück zum Titelbild.']] },
  { id: 'sichern', t: 'Sichern', es: 'guardar', bild: 'sichern60', h: 'Spielstand sichern, mitnehmen oder Schluss für heute.', p: [['sichern60', 'Jetzt sichern', 'Der Spielstand wird auch von selbst gesichert.'], ['heute46', 'Schluss für heute', 'Ein ruhiger Abschluss am Lagerfeuer.'], ['transfer', 'Auf anderes Gerät', 'Spielstand als Code mitnehmen oder einen Code laden.'], ['home46', 'Als App installieren', 'lexiGÓ auf den Home-Bildschirm legen, läuft auch offline.'], ['reset', 'Zurücksetzen', 'Alles löschen und neu anfangen.']] },
  { id: 'optionen60', t: 'Optionen', es: 'las opciones', bild: 'optionen60', h: 'Text, Ton, Kampf, Schwierigkeit und Fensterrahmen.', act: 'optionen60' },
  { id: 'hilfe50', t: 'Anleitung', es: 'la ayuda', bild: 'hilfe50', h: 'Señora Luz erklärt dir alles noch einmal.', act: 'hilfe50' },
  { id: 'resume', t: 'Zurück', es: 'volver', bild: 'zurueck60', h: 'Weiterspielen.', act: 'resume' }
];
/* ---------- Bild eines Punkts: neue Bilder, Bilder aus 4.9.2, sonst das Symbol aus der Kopfleiste ---------- */
const HUD = { words: '#wordsBtn', monsters: '#monBtn', inventar: '#invBtn', dojo: '#dojoBtn', heute48: '.hbar .hbtn[aria-label="Heute"]' };
function bild(a) {
  if (BILD6[a]) return V60.svg(BILD6[a], M4.FARBE || {}, 'sm60-ic');
  if (HUD[a]) { const s = $(HUD[a] + ' svg.hic'); if (s) return s.outerHTML.replace('class="hic"', 'class="sm60-ic"'); }
  if (M4.BILD && M4.BILD[a]) return V60.svg(M4.BILD[a], M4.FARBE, 'sm60-ic');
  return V60.svg(BILD6.mas60, M4.FARBE || {}, 'sm60-ic');
}
const knopfAlt = a => document.querySelector(`#menu [data-act="${a}"]`);
const da = a => eigen[a] ? (!eigen[a].wenn || eigen[a].wenn()) : a === 'resume' ? true : (() => { const b = knopfAlt(a); return !!b && !b.hidden; })();
const zusatz = a => { const b = knopfAlt(a); if (a === 'dojo') { const n = $('#dojoBadge'); return n && !n.hidden && +n.textContent ? n.textContent : ''; } if (eigen[a] && eigen[a].zahl) return eigen[a].zahl() || ''; return b && /neu|!/i.test((b.querySelector('.badge') || {}).textContent || '') ? '!' : ''; };

let ov = null, sicht = [], pos = 0, sub = null, subPos = 0, unten = '';
function baue() {
  if (ov) return ov; ov = document.createElement('div'); ov.className = 'sm60'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Menü');
  ov.innerHTML = '<div class="sm60-pass r60"></div><div class="sm60-sub r60" hidden></div><nav class="sm60-liste r60"></nav><div class="sm60-hilfe r60" aria-live="polite"></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', e => {
    if (e.target === ov) { UI.closeMenu(); return; }
    const x = e.target.closest('[data-act]'); if (x && !x.closest('.sm60-liste') && !x.dataset.sub) { e.preventDefault(); if (x.dataset.act === 'reset-yes') { S60.zu(); } UI.menuAct(x.dataset.act); return; }
    const z = e.target.closest('[data-i]'); if (z) { pos = +z.dataset.i; waehle(); return; }
    const s = e.target.closest('[data-s]'); if (s) { subPos = +s.dataset.s; waehleSub(); return; }
    if (e.target.closest('[data-weg]')) subZu();
  });
  ov.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const z = e.target.closest('[data-i]'); if (z && +z.dataset.i !== pos && !sub) { pos = +z.dataset.i; zeichne(); } const s = e.target.closest('[data-s]'); if (s && +s.dataset.s !== subPos) { subPos = +s.dataset.s; zeichne(); } });
  document.addEventListener('keydown', taste, true); return ov;
}
function taste(e) {
  if (!ov || ov.hidden || !UI.menu) return; const k = e.key; if (/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) { if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); subZu(); } return; }
  const n = sub && sub.p ? sub.p.length : 0, st = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (k === 'ArrowDown' || k === 's' || k === 'S') { st(); if (n) subPos = (subPos + 1) % n; else if (!sub) pos = (pos + 1) % sicht.length; LX.V50.klang('klick'); zeichne(); }
  else if (k === 'ArrowUp' || k === 'w' || k === 'W') { st(); if (n) subPos = (subPos + n - 1) % n; else if (!sub) pos = (pos + sicht.length - 1) % sicht.length; LX.V50.klang('klick'); zeichne(); }
  else if (k === 'ArrowLeft' || k === 'a') { st(); if (!sub && sicht[pos].p) waehle(); }
  else if (k === 'ArrowRight' || k === 'd') { st(); if (sub) subZu(); }
  else if (k === 'Enter' || k === 'e' || k === 'E' || k === ' ') { st(); if (e.repeat) return; if (n) waehleSub(); else if (!sub) waehle(); }
  else if (k === 'Escape') { st(); if (sub) subZu(); else UI.closeMenu(); }
}
function subZu() { rueck(); sub = null; subPos = 0; LX.V50.klang('klick'); zeichne(); }
// Kästen aus dem alten Menü (Code, Zurücksetzen) leihen und zurückgeben
function rueck() { ov.querySelectorAll('.sm60-sub #transferBox, .sm60-sub #resetBox').forEach(b => { b.hidden = true; const p = $('#menu .panel'); if (p) p.appendChild(b); }); }
function waehle() {
  const z = sicht[pos]; if (!z) return; LX.V50.klang('menue');
  if (z.act) { tu(z.act); return; }
  if (sub && sub.id === z.id) { subZu(); return; }
  rueck(); if (z.p.length === 1) { tu(z.p[0][0]); return; } sub = z; subPos = 0; zeichne();
}
function waehleSub() {
  const p = sub && sub.p && sub.p[subPos]; if (!p) return; LX.V50.klang('menue');
  if (p[0] === 'transfer' || p[0] === 'reset') { const b = $(p[0] === 'reset' ? '#resetBox' : '#transferBox'); sub = { id: 'kasten', t: p[1], kasten: b }; if (p[0] === 'transfer') $('#trOut').value = SP().alsCode(); b.hidden = false; zeichne(); return; }
  if (p[0] === 'sichern60') { sichern(); return; }
  tu(p[0]);
}
function tu(a) { if (a === 'resume') { UI.closeMenu(); return; } if (eigen[a]) { UI.closeMenu(); setTimeout(() => V60.sicher('Menü ' + a, eigen[a].tu), 60); return; } UI.menuAct(a); if (UI.menu) UI.closeMenu(); }
function sichern() {
  const s = SP(), el = $('.sm60-sub', ov); sub = { id: 'kasten', t: 'Sichern', html: `<p class="sm60-sp"><b>${esc(LX.State.name)}</b> sichert den Spielstand<span class="sm60-pkt"><i>.</i><i>.</i><i>.</i></span></p>` }; zeichne();
  Promise.resolve(s.jetztSpeichern()).then(() => setTimeout(() => { if (!sub || sub.id !== 'kasten' || ov.hidden) return; LX.V50.klang('richtig');
    const zl = [['Ort', (V60.ORTE[V.ort()] || [''])[0] || '–'], ['Wörter', LX.Sammlung.count()], ['Monster', new Set(s.team().map(e => e.art)).size], ['Fortuna', s.fortuna()], ['Geheimräume', LX.Geheim60 ? LX.Geheim60.zahl() + ' von ' + LX.Geheim60.anzahl : '–']];
    sub.html = `<p class="sm60-sp">Gesichert um ${new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr. <b lang="es">¡Hasta pronto!</b></p><dl class="sm60-dl">${zl.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><button class="btn" data-weg="1">Zurück</button>`; zeichne(); }, 700)); void el;
}
function zeichne() {
  const L = $('.sm60-liste', ov), S = $('.sm60-sub', ov), H = $('.sm60-hilfe', ov);
  L.innerHTML = sicht.map((z, i) => { const n = z.p ? z.p.map(p => zusatz(p[0])).find(Boolean) : zusatz(z.act); return `<button type="button" class="sm60-z${i === pos ? ' an' : ''}${sub && sub.id === z.id ? ' auf' : ''}" data-i="${i}">${bild(z.bild)}<span><b>${esc(LX.Text.fmt(z.t))}</b><small lang="es">${esc(z.es)}</small></span>${n ? `<i class="sm60-n">${esc(n)}</i>` : ''}${z.p && z.p.length > 1 ? '<i class="sm60-mehr">‹</i>' : ''}</button>`; }).join('');
  S.hidden = !sub; ov.classList.toggle('mit-sub', !!sub);
  if (sub) {
    if (sub.kasten) { if (!S.contains(sub.kasten)) { S.innerHTML = `<h3>${esc(sub.t)}</h3><div class="sm60-kasten"></div><button class="btn" data-weg="1">Zurück</button>`; $('.sm60-kasten', S).appendChild(sub.kasten); } }
    else if (sub.html) S.innerHTML = `<h3>${esc(sub.t)}</h3>${sub.html}`;
    else S.innerHTML = `<h3>${esc(LX.Text.fmt(sub.t))} <small lang="es">${esc(sub.es)}</small></h3>` + sub.p.map((p, i) => { const n = zusatz(p[0]); return `<button type="button" class="sm60-z${i === subPos ? ' an' : ''}" data-s="${i}">${bild(p[0])}<span><b>${esc(p[1])}</b></span>${n ? `<i class="sm60-n">${esc(n)}</i>` : ''}</button>`; }).join('') + '<button class="btn sm60-weg" data-weg="1">Zurück</button>';
  }
  const t = sub && sub.p ? sub.p[subPos][2] : sub ? '' : sicht[pos].h; if (t !== unten || !H.textContent) { unten = t; H.innerHTML = `<p>${esc(t || ' ')}</p>`; } H.hidden = !t;
}
function pass() {
  const P = $('.sm60-pass', ov), z = document.getElementById('z46Menu'), d = SP(), lv = (document.getElementById('hudLv') || {}).textContent || '';
  P.innerHTML = `<header><canvas width="16" height="16"></canvas><div><b>${esc(LX.State.name)}</b><small>${esc(lv)} · <span lang="es">${esc((V60.ORTE[V.ort()] || [UI.lastLoc || ''])[0])}</span></small></div></header>
    <ul class="sm60-chips"><li><b>${d.fortuna()}</b>Fortuna</li><li><b>${LX.Sammlung.count()}</b>Wörter</li><li><b>${new Set(d.team().map(e => e.art)).size}</b>Monster</li></ul><div class="sm60-ziel">${z ? z.innerHTML : ''}</div>`;
  const q = document.getElementById('hudFace'), c = $('canvas', P).getContext('2d'); if (q) c.drawImage(q, 0, 0, 16, 16);
}
const S60 = LX.Start60 = {
  bild,
  offen: () => !!ov && !ov.hidden,
  // neuer Punkt: act, { tu, wenn, zahl }
  punkt(act, o) { eigen[act] = o; },
  auf() { baue(); sub = null; subPos = 0; unten = ''; sicht = LISTE.map(z => z.p ? Object.assign({}, z, { p: z.p.filter(p => p[0] === 'sichern60' || da(p[0])) }) : z).filter(z => z.p ? z.p.length : da(z.act)); if (pos >= sicht.length) pos = 0; pass(); zeichne(); ov.hidden = false; ov.classList.remove('rein'); void ov.offsetWidth; ov.classList.add('rein'); },
  zu() { if (ov && !ov.hidden) { rueck(); ov.hidden = true; } }
};
const om = UI.openMenu, cm = UI.closeMenu;
UI.openMenu = function () { const r = om.apply(this, arguments); if (this.menu) V60.sicher('Startmenü', () => { this.el.menu.hidden = true; if (document.activeElement) document.activeElement.blur(); S60.auf(); }); return r; };
UI.closeMenu = function () { const r = cm.apply(this, arguments); S60.zu(); return r; };
})();
