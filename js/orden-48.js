/* =====================================================================
   lexiGÓ 4.8 – Orden, Titel und Profilkarte (LX.Orden48, LX.Profil48)
   ORDEN       18 Orden für Fänge, Wörter, gemeisterte Netze, Shinys, Unidades, Legenden, Stall, Tageskisten, Postkarten, Kurzrunden, Zeugen.
               Neue Orden werden beim Spielen erkannt (alle paar Sekunden) und kurz gefeiert. Jeder Orden schaltet seinen Titel frei.
   PROFILKARTE Figur, Name, Titel, Lieblingsmonster (auch als Shiny), Zahlen und Orden auf einer Karte. Farben der Karte werden
               mit Orden freigeschaltet. Als Bild sichern oder teilen – zum Vergleichen mit der Klasse (Albumvergleich).
   Spielstand: daten.v48.orden { id: Zeitpunkt }, daten.v48.titel, daten.v48.karte { thema, liebling }. Schalter: #aus-orden.
   ===================================================================== */
(function () {
const V48 = LX.V48, V = LX.V46; if (!V48 || !V || V48.aus('orden')) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, esc = V.esc;
const arten = () => [...new Set(((SP().daten && SP().daten.team) || []).map(e => e.art))];
const hat = a => arten().includes(a);
const gekannt = () => V48.sicher('gekannt', () => LX.Ziele ? LX.Ziele.gekannt() : Object.keys(SP().daten.woerter || {}).length, 0);
const netze = () => ((V.d().netze) || []).length;
const shinys = () => Object.keys(V.d().shiny || {}).length;
const kisten = () => Object.values(V48.d().tage || {}).filter(t => t.kiste).length + (V48.d().kistenAlt || 0);
const stallMax = () => V48.sicher('Stall', () => LX.Stall ? Math.max(0, ...arten().map(a => LX.Stall.stufe(a))) : 0, 0);
const questFertig = id => V48.sicher('Quest', () => LX.Quests && LX.Quests.status(id) === 'erledigt', false);

// Farben: [Grund, dunkel, hell, Akzent]
const ORDEN = [
  { id: 'fang1', name: 'Erster Fang', titel: 'Monsterfreund', text: 'Fange dein erstes Monster.', f: ['#3f8f6a', '#2b5a42', '#7fd0a8'], ok: () => arten().length >= 1 },
  { id: 'fang5', name: 'Fünf Freunde', titel: 'Sammler', text: 'Fange 5 verschiedene Monster.', f: ['#2d63b3', '#1e4580', '#76b0ef'], ok: () => arten().length >= 5 },
  { id: 'fang10', name: 'Volles Team', titel: 'Monsterkenner', text: 'Fange 10 verschiedene Monster.', f: ['#6a4fb0', '#463080', '#a98ae0'], ok: () => arten().length >= 10 },
  { id: 'wort50', name: 'Wortjäger', titel: 'Wortjäger', text: 'Kenne 50 Wörter.', f: ['#d4603a', '#9e412a', '#f29b78'], ok: () => gekannt() >= 50 },
  { id: 'wort150', name: 'Wortschatz', titel: 'Wortmeister', text: 'Kenne 150 Wörter.', f: ['#c98a12', '#8a5a0a', '#ffd36b'], ok: () => gekannt() >= 150 },
  { id: 'netz1', name: 'Erstes Netz', titel: 'Netzknüpfer', text: 'Meistere ein Wortnetz.', f: ['#1f8a86', '#17393f', '#6fd0c8'], ok: () => netze() >= 1 },
  { id: 'netz5', name: 'Netzwerk', titel: 'Netzwerker', text: 'Meistere 5 Wortnetze.', f: ['#17393f', '#0e2428', '#3fa8a0'], ok: () => netze() >= 5 },
  { id: 'shiny', name: 'Glitzerauge', titel: 'Glitzerauge', text: 'Fange ein Shiny.', f: ['#e8b4ff', '#9a5ac8', '#fff3b0'], ok: () => shinys() >= 1 },
  { id: 'u2', name: 'Hausbesuch', titel: 'Hausgast', text: 'Besuche Unidad 2.', f: ['#e8876a', '#a8452a', '#ffd0b8'], ok: () => !!V48.besucht()[2] },
  { id: 'u3', name: 'Landluft', titel: 'Landkind', text: 'Fahr mit dem Zug nach Campolindo.', f: ['#e9b941', '#a87a1a', '#fff0a8'], ok: () => !!V48.besucht()[3] },
  { id: 'prepositum', name: 'Raumwandler', titel: 'Raumwandler', text: 'Fange Prepositum.', f: ['#8a6ad8', '#4a3088', '#d8c8ff'], ok: () => hat('mon_prepositum') },
  { id: 'chronologia', name: 'Zeitwächter', titel: 'Zeitwächter', text: 'Fange Chronologia.', f: ['#2f6a3c', '#1a3a22', '#e9c53a'], ok: () => hat('mon_chronologia') },
  { id: 'herz3', name: 'Stallprofi', titel: 'Stallprofi', text: 'Ein Monster hat 3 Herzen.', f: ['#e8424a', '#9a2028', '#ffb3b3'], ok: () => stallMax() >= 3 },
  { id: 'herz5', name: 'Beste Freunde', titel: 'Herz aus Gold', text: 'Ein Monster hat 5 Herzen.', f: ['#ff6a8a', '#b02a4a', '#ffd0dc'], ok: () => stallMax() >= 5 },
  { id: 'kiste5', name: 'Fleißig', titel: 'Fleißbiene', text: 'Öffne 5 Tageskisten.', f: ['#a8673a', '#6e4022', '#e8b070'], ok: () => kisten() >= 5 },
  { id: 'karten', name: 'Weltenbummler', titel: 'Weltenbummler', text: 'Sammle alle 12 Postkarten aus Spanien.', f: ['#5fb3c9', '#2a6a80', '#d8f0f8'], ok: () => !!(LX.Postkarten46 && LX.Postkarten46.anzahl() >= LX.Postkarten46.gesamt()) },
  { id: 'kurz5', name: 'Pausenheld', titel: 'Pausenheld', text: 'Spiele 5 kurze Runden.', f: ['#62c370', '#2f7a3a', '#c8f0c0'], ok: () => (V48.d().kurz || 0) >= 5 },
  { id: 'zeugen', name: 'Detektiv', titel: 'Detektiv', text: 'Befrage alle Zeugen auf der Granja.', f: ['#55555c', '#2a2a30', '#c9a03a'], ok: () => questFertig('q48_zeugen') }
];
const THEMEN = [
  { id: 'abend', name: 'Abend', bg: ['#3e3a6e', '#74508a', '#e0806c'], frei: () => true },
  { id: 'meer', name: 'Meer', bg: ['#17393f', '#1f8a86', '#6fd0c8'], frei: () => !!V48.d().orden.u2 },
  { id: 'sonne', name: 'Sonnenblume', bg: ['#8a5a0a', '#e9b941', '#fff0a8'], frei: () => !!V48.d().orden.u3 },
  { id: 'wald', name: 'Wald', bg: ['#1a3a22', '#3f8f6a', '#b8e0a0'], frei: () => !!V48.d().orden.netz1 },
  { id: 'glitzer', name: 'Glitzer', bg: ['#4a3088', '#c88ae0', '#fff3b0'], frei: () => !!V48.d().orden.shiny },
  { id: 'gold', name: 'Gold', bg: ['#6e4022', '#c98a12', '#ffe9a8'], frei: () => Object.keys(V48.d().orden).length >= 10 }
];

const O = LX.Orden48 = {
  ORDEN, THEMEN,
  hat(id) { return !!V48.d().orden[id]; },
  liste() { return ORDEN.map(o => Object.assign({}, o, { am: V48.d().orden[o.id] || null })); },
  anzahl() { return Object.keys(V48.d().orden).filter(id => ORDEN.some(o => o.id === id)).length; },
  pruefen(still) {
    const v = V48.d(), neu = [];
    ORDEN.forEach(o => { if (!v.orden[o.id] && V48.sicher('Orden ' + o.id, o.ok, false)) { v.orden[o.id] = new Date().toISOString(); neu.push(o); } });
    if (neu.length) { V48.speichern(); if (!still) neu.forEach(o => this.feiern(o)); }
    return neu;
  },
  medaille(o, gross) { const [a, b, c] = o.f; return `<i class="o48-med${gross ? ' gross' : ''}${o.am === null ? ' zu' : ''}" style="--a:${a};--b:${b};--c:${c}" aria-hidden="true"><i></i></i>`; },
  feiern(o) {
    V.zeige({ name: 'Neuer Orden', klasse: 'o48-neu', html: `<div class="panel px o48-fest">${this.medaille(Object.assign({ am: 1 }, o), true)}<small>Neuer Orden</small><h2>${esc(o.name)}</h2><p>${esc(o.text)}</p><p class="o48-titelneu">Neuer Titel frei: <b>${esc(o.titel)}</b></p></div>`,
      knoepfe: [['titel', 'Titel tragen'], ['zu', 'Super!', true]], auf: () => { V.klang(V.KL.feier); V.funken(innerWidth / 2, innerHeight / 2 - 40, 'gold', 26, 160); },
      bei: a => { if (a === 'titel') { V48.d().titel = o.id; V48.speichern(); LX.UI.toast('Dein Titel: ' + o.titel); V.zu(); } } });
  },
  titel() { const t = V48.d().titel, o = ORDEN.find(x => x.id === t && this.hat(x.id)); return o ? o.titel : 'Neuling'; }
};

/* ---------- Profilkarte ---------- */
const KW = 320, KH = 196;
function karteZeichnen(c) {
  const g = c.getContext('2d'), v = V48.d(), th = THEMEN.find(t => t.id === v.karte.thema && t.frei()) || THEMEN[0], d = SP().daten;
  c.width = KW; c.height = KH; g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  // Hintergrund in drei Bändern mit Schachbrett-Übergang
  const [b0, b1, b2] = th.bg; for (let y = 0; y < KH; y++) { const f = y / KH, col = f < 0.55 ? b0 : f < 0.85 ? b1 : b2; R(0, y, KW, 1, col); if ((f > 0.5 && f < 0.55) || (f > 0.8 && f < 0.85)) for (let x = y % 2; x < KW; x += 2) R(x, y, 1, 1, f < 0.55 ? b1 : b2); }
  for (let i = 0; i < 40; i++) R((i * 97) % KW, (i * 37) % 90, 1, 1, 'rgba(255,255,255,.5)');
  // Rahmen
  R(0, 0, KW, 3, '#141230'); R(0, KH - 3, KW, 3, '#141230'); R(0, 0, 3, KH, '#141230'); R(KW - 3, 0, 3, KH, '#141230'); R(4, 4, KW - 8, 1, 'rgba(255,255,255,.55)');
  // Lieblingsmonster
  const team = (d.team || []), lieb = team.find(e => e.art === v.karte.liebling) || SP().begleiter() || team[0];
  if (lieb) { const sh = LX.Shiny && LX.Shiny.zeigt(lieb.art) ? 's' : false, im = LX.Art.monsterBild(lieb.art, lieb.stufe || 1, 0, false, sh);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(250, 168, 44, 8, 0, 0, 6.283); g.fill(); g.drawImage(im, 202, 74, 96, 96);
    if (sh) { R(206, 80, 2, 2, '#fff3b0'); R(290, 96, 2, 2, '#fff3b0'); } }
  // Figur und Name
  const pc = document.createElement('canvas'); pc.width = 16; pc.height = 16; V48.sicher('Porträt', () => LX.Art.portrait(pc, LX.State.figur));
  R(14, 14, 44, 44, '#141230'); R(16, 16, 40, 40, '#d9e6f5'); g.drawImage(pc, 16, 16, 40, 40);
  g.fillStyle = '#fff7e8'; g.font = '16px "Jersey 15", monospace'; g.textBaseline = 'top';
  const txt = (t, x, y, f, col, sh) => { g.font = f; if (sh !== false) { g.fillStyle = 'rgba(10,8,30,.7)'; g.fillText(t, x + 1, y + 1); } g.fillStyle = col || '#fff7e8'; g.fillText(t, x, y); };
  txt(LX.State.name || 'Pedro', 66, 16, '16px "Jersey 15", monospace');
  txt(O.titel(), 66, 36, '10px "Jersey 15", monospace', '#ffc93c');
  let lv = 1; V48.sicher('Level', () => { lv = LX.Spieler.level(); });
  txt('Lv ' + lv + (lieb ? '  ·  ' + LS().monster(lieb.art).name : ''), 66, 48, '8px "Jersey 15", monospace', '#e8e0f0');
  // Zahlen
  const zahlen = [[gekannt(), 'Wörter'], [arten().length, 'Monster'], [netze(), 'Netze'], [shinys(), 'Shinys']];
  zahlen.forEach(([n, k], i) => { const x = 14 + i * 46, y = 70; R(x, y, 42, 34, 'rgba(10,8,30,.45)'); R(x, y, 42, 1, 'rgba(255,255,255,.35)'); txt(String(n), x + 4, y + 5, '14px "Jersey 15", monospace'); txt(k, x + 4, y + 22, '8px "Jersey 15", monospace', '#d8d0e8', false); });
  // Orden
  const ol = O.liste().filter(o => o.am).slice(-10);
  txt('Orden ' + O.anzahl() + '/' + ORDEN.length, 14, 114, '8px "Jersey 15", monospace', '#fff7e8');
  ol.forEach((o, i) => { const x = 14 + i * 18, y = 126, [a, b, c2] = o.f; R(x + 4, y, 6, 4, b); R(x + 3, y + 4, 8, 8, '#141230'); R(x + 4, y + 5, 6, 6, a); R(x + 5, y + 6, 2, 2, c2); R(x + 6, y + 4, 2, 1, c2); });
  if (!ol.length) txt('Noch keine – sie kommen beim Spielen.', 14, 128, '8px "Jersey 15", monospace', '#d8d0e8', false);
  // Fuß
  R(0, KH - 22, KW, 19, 'rgba(10,8,30,.55)');
  txt('lexiGÓ', 12, KH - 18, '10px "Jersey 15", monospace', '#ffc93c');
  const dt = new Date(); txt(dt.getDate() + '.' + (dt.getMonth() + 1) + '.' + dt.getFullYear(), KW - 70, KH - 17, '8px "Jersey 15", monospace', '#d8d0e8', false);
}

const P = LX.Profil48 = {
  oeffnen(tab) {
    if (!SP().daten) return; O.pruefen(true); this.tab = tab || this.tab || 'karte';
    const v = V48.d(), liste = O.liste();
    const reiter = `<div class="p48-reiter"><button data-v46="t-karte" class="${this.tab === 'karte' ? 'an' : ''}">Profilkarte</button><button data-v46="t-orden" class="${this.tab === 'orden' ? 'an' : ''}">Orden ${O.anzahl()}/${ORDEN.length}</button></div>`;
    let body = '';
    if (this.tab === 'karte') {
      const team = [...new Set((SP().daten.team || []).map(e => e.art))], th = THEMEN.filter(t => t.frei());
      body = `<canvas class="p48-karte" width="${KW}" height="${KH}"></canvas>
        <div class="p48-wahl">
          <label>Titel <select data-p48="titel"><option value="">Neuling</option>${liste.filter(o => o.am).map(o => `<option value="${o.id}"${v.titel === o.id ? ' selected' : ''}>${esc(o.titel)}</option>`).join('')}</select></label>
          <label>Lieblingsmonster <select data-p48="liebling"><option value="">Begleiter</option>${team.map(a => `<option value="${a}"${v.karte.liebling === a ? ' selected' : ''}>${esc(LS().monster(a).name)}</option>`).join('')}</select></label>
          <label>Farbe <select data-p48="thema">${th.map(t => `<option value="${t.id}"${(v.karte.thema || 'abend') === t.id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
        </div><p class="p48-hinweis">Neue Farben und Titel gibt es mit Orden. Sichere die Karte als Bild und vergleiche mit deiner Klasse.</p>`;
    } else {
      body = `<ul class="p48-orden">${liste.map(o => `<li class="${o.am ? '' : 'zu'}">${O.medaille(o)}<div><b>${esc(o.am ? o.name : o.name)}</b><span>${esc(o.text)}</span>${o.am ? `<small>Titel: ${esc(o.titel)}</small>` : ''}</div></li>`).join('')}</ul>`;
    }
    const kn = this.tab === 'karte' ? [['sichern', 'Als Bild sichern'], ['zu', 'Schließen', true]] : [['zu', 'Schließen', true]];
    const html = `<div class="panel px p48">${reiter}${body}</div>`;
    const male = ov => { const c = ov.querySelector('.p48-karte'); if (!c) return; const los = () => V48.sicher('Karte', () => karteZeichnen(c)); if (document.fonts && document.fonts.load) document.fonts.load('16px "Jersey 15"').then(los, los); else los(); };
    const auf = ov => { male(ov); ov.querySelectorAll('select[data-p48]').forEach(s => s.addEventListener('change', () => { const k = s.dataset.p48; if (k === 'titel') v.titel = s.value || null; else v.karte[k] = s.value || null; V48.speichern(); male(ov); })); };
    if (V.offen && this.istOffen) { V.male({ html, knoepfe: kn }); auf(V.el()); return; }
    this.istOffen = true;
    V.zeige({ name: 'Profilkarte', klasse: 'p48-ov', ausserhalb: true, html, knoepfe: kn, auf, zu: () => { this.istOffen = false; },
      bei: a => {
        if (a === 't-karte' || a === 't-orden') { this.tab = a.slice(2); this.oeffnen(this.tab); return; }
        if (a === 'sichern') { const c = V.el().querySelector('.p48-karte'), big = document.createElement('canvas'); big.width = KW * 4; big.height = KH * 4; const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, big.width, big.height);
          big.toBlob(b => { const datei = new File([b], 'lexiGO-Profilkarte.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [datei] })) { navigator.share({ files: [datei], title: 'Meine lexiGÓ-Karte' }).catch(() => {}); return; } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = datei.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); }); }
      } });
  }
};

setInterval(() => V48.sicher('Orden', () => { if (SP().daten && LX.UI && LX.UI.screen === 'game' && V.frei()) O.pruefen(); }), 4000);
V.nachLaden.push(() => { O.pruefen(true); V.menuKnopf('profil48', 'Profilkarte und Orden', 'monsters', () => P.oeffnen('karte')); });
})();
