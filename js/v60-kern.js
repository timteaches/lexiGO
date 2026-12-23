/* =====================================================================
   lexiGÓ 6.0 „Nächstes Level“ – Kern (LX.V60)
   Neu in 6.0: Startmenü und Optionen wie in alten Handheld-Spielen (startmenue-60.js, optionen-60.js), acht Fensterrahmen,
   Karte mit Schnellreise (karte-60.js), Klangkulisse und Schritte (klang-60.js), Iris-Blende, Ortsschilder, Laufen per Antippen
   mit Wegsuche, Rennen (welt-60.js), Kampf mit Wortkraft (kampf-60.js), Angeln direkt in der Welt (angeln-60.js, angler-60.js),
   Zimmer mit Möbel-Schublade, Farben, Themen und Wünschen (zimmer-60.js), Geheimräume mit Worträtseln (geheim-60.js).
   Spielstand bleibt Schema 5, nur additiv:
     daten.v60 = { opt: { text, piep, szene, wackeln, rennen, tippen, rahmen, gross }, rahmen: { id: Zeitpunkt },
                   orte: { id: Zeitpunkt }, geheim: { … }, angler: { … }, zimmer: { … }, neu60: Zeitpunkt }
   Schalter: #aus-60 (alles Neue aus), einzeln #aus-menue60 #aus-optionen60 #aus-karte60 #aus-klang60 #aus-iris60 #aus-schild60
     #aus-tippen60 #aus-kampf60 #aus-angeln60 #aus-zimmer60 #aus-geheim60.
   ===================================================================== */
(function () {
'use strict';
const V = LX.V46, V50 = LX.V50; if (!V || !V50 || !LX.Spielstand) return;
const SP = () => LX.Spielstand, H = (location.hash || '') + ' ' + (location.search || '');
const STD = { text: 'mittel', piep: true, szene: 'voll', wackeln: true, rennen: true, tippen: true, rahmen: 'clasico', gross: false };
const V60 = LX.V60 = {
  version: '7.0',
  aus(n) { return /aus-60\b/.test(H) || /[?&]aus=[^&#]*\b60\b/.test(H) || (n ? new RegExp('aus-' + n + '\\b').test(H) || new RegExp('[?&]aus=[^&#]*\\b' + n + '\\b').test(H) : false); },
  an(n) { return !this.aus(n); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('6.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('6.0 · ' + was + ': ' + (e && e.message), 'v60'); } catch (x) {} return ers; } },
  esc: s => LX.esc(String(s == null ? '' : s)),
  d() {
    const s = SP().daten; if (!s) return { opt: {}, rahmen: {}, orte: {}, geheim: {}, angler: {}, zimmer: {} };
    const v = s.v60 = s.v60 && typeof s.v60 === 'object' ? s.v60 : {};
    ['opt', 'rahmen', 'orte', 'geheim', 'angler', 'zimmer'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); return v;
  },
  speichern() { try { SP().speichern(); } catch (e) {} },
  opt(k) { const o = this.d().opt; return o[k] === undefined ? STD[k] : o[k]; },
  setOpt(k, w) { this.d().opt[k] = w; this.speichern(); this.optNeu(k); },
  optHorcher: [], optNeu(k) { this.optHorcher.forEach(f => this.sicher('Option ' + k, () => f(k))); },
  ruhig() { return V.ruhig() || this.opt('wackeln') === false; },
  flag: k => SP().flag(k),
  szene: () => LX.Game && LX.Game.active,
  ort: () => V.ort(),
  // Rechnen mit Text-Tempo: ms je Buchstabe
  textMs() { return { langsam: 42, mittel: 24, schnell: 11, sofort: 0 }[this.opt('text')] },
  nachLaden: [],
  svg: V50.svg
};
V.nachLaden.push(() => { V60.d(); V60.nachLaden.forEach(f => V60.sicher('nach dem Laden', f)); V60.rahmenSetzen(); });

/* ---------- Pixel-Zeichenhilfe ---------- */
V60.cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };
V60.gross = (c, f) => { const o = V60.cv(c.width * f, c.height * f); o.g.drawImage(c, 0, 0, o.c.width, o.c.height); return o.c; };

/* ---------- Fensterrahmen (9-Teile-Rahmen, 24×24 Pixel, je 8 Rand) ----------
   profil: Farben von außen nach innen, r: Rundung, papier: Innenfläche, deko: Ecken und Kanten */
const eck = (g, z, f) => z.forEach((zl, y) => [...zl].forEach((c, x) => { if (!f[c]) return; g.fillStyle = f[c]; [[x, y], [23 - x, y], [x, 23 - y], [23 - x, 23 - y]].forEach(([a, b]) => g.fillRect(a, b, 1, 1)); }));
const kante = (g, i, farbe, von, bis, nur) => { g.fillStyle = farbe; for (let k = von; k < bis; k++) { if (nur && !nur(k)) continue; [[k, i], [k, 23 - i], [i, k], [23 - i, k]].forEach(([a, b]) => g.fillRect(a, b, 1, 1)); } };
const RAHMEN = V60.RAHMEN = [
  { id: 'clasico', name: 'Clásico', r: 3, papier: '#fff6e0', profil: ['#17393f', '#17393f', '#fff6e0', '#e2bf7e'] },
  { id: 'bolsillo', name: 'Bolsillo', r: 6, papier: '#ffffff', profil: ['#3a3f6e', '#8fa8e8', '#d8e2ff', '#3a3f6e'] },
  { id: 'azulejo', name: 'Azulejo', r: 1, papier: '#fffdf4', profil: ['#1f4f9a', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#1f4f9a'], deko(g) { kante(g, 2, '#3f7fd8', 0, 24, k => k % 4 === 1 || k % 4 === 2); kante(g, 3, '#3f7fd8', 0, 24, k => k % 4 === 0 || k % 4 === 3); kante(g, 1, '#ffc93c', 0, 24, k => k % 4 === 0); eck(g, ['bbbbbb', 'bwyywb', 'byooyb', 'byooyb', 'bwyywb', 'bbbbbb'], { b: '#1f4f9a', w: '#ffffff', y: '#ffc93c', o: '#d4603a' }); } },
  { id: 'madera', name: 'Madera', r: 2, papier: '#fbeccb', profil: ['#3a2216', '#8a5530', '#a86c3c', '#8a5530', '#3a2216', '#e8c890'], deko(g) { kante(g, 2, '#c08850', 8, 16, k => k % 5 !== 0); eck(g, ['.....', '.ddd.', '.dyd.', '.ddd.'], { d: '#3a2216', y: '#ffd98a' }); } },
  { id: 'cripta', name: 'Piedra', r: 2, papier: '#f1f0e4', geheim: 'pozo', hinweis: 'aus der Brunnenkrypta', profil: ['#23262e', '#7b828e', '#9aa2ae', '#6a717d', '#23262e', '#cfd0c4'], deko(g) { kante(g, 1, '#23262e', 8, 16, k => k === 11); kante(g, 2, '#23262e', 8, 16, k => k === 11); kante(g, 3, '#23262e', 8, 16, k => k === 11); eck(g, ['......', '.mm...', '.mMm..', '..m...'], { m: '#5f9a4a', M: '#8fca5a' }); } },
  { id: 'estrellas', name: 'Estrellas', r: 5, papier: '#f6f2ff', geheim: 'estudio', hinweis: 'aus dem Geheimlabor', profil: ['#1c1a3e', '#3e3a8e', '#3e3a8e', '#3e3a8e', '#ffc93c', '#f6f2ff'], deko(g) { kante(g, 2, '#ffffff', 8, 16, k => k === 10); kante(g, 1, '#8f8af0', 8, 16, k => k === 14); eck(g, ['......', '...y..', '..yYy.', '...y..'], { y: '#ffc93c', Y: '#fff7c8' }); } },
  { id: 'girasol', name: 'Girasol', r: 3, papier: '#fffbe6', geheim: 'granero', hinweis: 'aus dem Heuversteck', profil: ['#2a4a1e', '#5fa03a', '#86c850', '#2a4a1e', '#f0e4a8'], deko(g) { eck(g, ['.yyy...', 'yyYyy..', 'yYbYy..', 'yyYyy..', '.yyy...'], { y: '#ffc21f', Y: '#ffe27a', b: '#6a3a1a' }); } },
  { id: 'oro', name: 'Oro', r: 3, papier: '#fffaec', geheim: 'final', hinweis: 'aus dem Saal der Wörter', profil: ['#5a3a08', '#ffd95a', '#fff3b0', '#e0a020', '#5a3a08', '#ffe9a0'], deko(g) { kante(g, 2, '#ffffff', 8, 16, k => k === 12); eck(g, ['.dddd.', 'dyyyyd', 'dyRryd', 'dyrryd', 'dyyyyd', '.dddd.'], { d: '#5a3a08', y: '#ffe27a', R: '#ff9a8a', r: '#d8342e' }); } }
];
const RID = {}; RAHMEN.forEach(r => { RID[r.id] = r; });
const rCache = {};
V60.rahmenBild = (id, px) => {
  const R = RID[id] || RAHMEN[0], s = px || 6, k = R.id + s; if (rCache[k]) return rCache[k];
  const { c, g } = V60.cv(24, 24); g.fillStyle = R.papier;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    let d = Math.min(x, y); if (x < R.r && y < R.r) d = Math.floor(R.r - Math.hypot(R.r - x - 0.5, R.r - y - 0.5) + 0.35);
    if (d < 0) continue; g.fillStyle = R.profil[d] || R.papier; [[x, y], [23 - x, y], [x, 23 - y], [23 - x, 23 - y]].forEach(([a, b]) => g.fillRect(a, b, 1, 1));
  }
  if (R.deko) R.deko(g);
  return (rCache[k] = V60.gross(c, s).toDataURL());
};
V60.rahmenFrei = id => { const R = RID[id]; return !!R && (!R.geheim || !!V60.d().rahmen[id]); };
V60.rahmenDazu = id => { const d = V60.d(); if (d.rahmen[id]) return false; d.rahmen[id] = Date.now(); V60.speichern(); return true; };
V60.rahmenSetzen = () => { const id = V60.opt('rahmen'), R = RID[id] || RAHMEN[0], st = document.documentElement.style; st.setProperty('--r60', `url(${V60.rahmenBild(R.id)})`); st.setProperty('--r60-papier', R.papier); st.setProperty('--r60-rand', R.profil[0]); };
V60.optHorcher.push(k => { if (k === 'rahmen') V60.rahmenSetzen(); if (k === 'gross') document.documentElement.classList.toggle('gross60', !!V60.opt('gross')); });
V60.nachLaden.push(() => document.documentElement.classList.toggle('gross60', !!V60.opt('gross')));
document.documentElement.classList.add('v60'); V60.rahmenSetzen();

/* ---------- Orte: spanischer Name, deutscher Name, Lage auf der Karte ---------- */
V60.ORTE = {
  world: ['Villapalabra', 'der Dorfplatz'], stall: ['El establo', 'der Monsterstall'], cafe81: ['Café Limón', 'das Café im Dorf'], raum_b1_u1_acercate: ['El umbral', 'der Zwischenraum'],
  u1_eingang: ['Delante de la escuela', 'vor der Schule'], u1_park: ['El parque', 'der Park'], schule_flur: ['La escuela', 'Flur und Pausenhof'], schule_klasse: ['La clase', 'das Klassenzimmer'], schule_lehrer: ['La sala de profesores', 'das Lehrerzimmer'],
  casa_calle: ['Calle del Sol', 'die Sonnenstraße'], casa_flur: ['La entrada', 'der Eingangsflur'], casa_salon: ['El salón', 'das Wohnzimmer'], casa_cocina: ['La cocina', 'die Küche'], casa_bano: ['El baño', 'das Bad'], casa_arriba: ['El pasillo', 'der Flur oben'], casa_habitacion: ['La habitación', 'das Zimmer'], casa_padres: ['El dormitorio', 'das Schlafzimmer'], casa_estudio: ['El estudio', 'das Arbeitszimmer'], casa_terraza: ['La terraza', 'die Dachterrasse'], casa_jardin: ['El jardín', 'der Garten'], casa_mio: ['Mi cuarto', 'mein Zimmer'],
  u3_estacion: ['La estación', 'der Bahnhof'], u3_pueblo: ['Campolindo', 'das Dorf auf dem Land'], u3_granja: ['Granja Los Girasoles', 'der Sonnenblumenhof'], u3_casa: ['La casa de los abuelos', 'das Haus der Großeltern'], u3_cuarto: ['El cuarto de invitados', 'das Gästezimmer'], u3_granero: ['El granero', 'die Scheune']
};
// besuchte Orte merken (für Karte und Ortsschilder); alte Spielstände aus Merkern ableiten
V60.besuche = id => { if (!id) return false; const o = V60.d().orte; if (o[id]) return false; o[id] = Date.now(); V60.speichern(); return true; };
V60.nachLaden.push(() => {
  const d = V60.d(), f = (SP().daten && SP().daten.flags) || {}, o = d.orte; if (d.orteAb) return; d.orteAb = 1; const da = (...l) => l.forEach(i => { if (!o[i]) o[i] = 1; });
  da('world'); if (f.tutorialFertig) da('u1_eingang', 'schule_flur'); Object.keys(f).forEach(k => { const m = /^u2an_(.+)$/.exec(k); if (m && V60.ORTE[m[1]]) da(m[1]); });
  const dl = (SP().daten && SP().daten.dialoge) || {}; if (Object.keys(dl).some(k => /park/.test(k))) da('u1_park');
  if (f.passierscheinFertig) da('casa_calle', 'casa_flur'); if (f.u3Angekommen) da('u3_estacion', 'u3_pueblo'); if (f.u3AnkunftFertig) da('u3_granja'); if (V50.d().zimmer.offen) da('casa_mio');
});
})();
