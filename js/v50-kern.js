/* =====================================================================
   lexiGÓ 5.0 „Mein Zuhause“ – Kern (LX.V50)
   Neu in 5.0: eigenes Dachzimmer zum Einrichten (zimmer-*-50.js), Monster besuchen das Zimmer, Angeln (angeln-50.js),
   Garten mit Echtzeit (garten-50.js), Tutorial mit Señora Luz und Anleitung im Menü (tutorial-50.js), Schwierigkeit
   (schwierigkeit-50.js), dezentere Tageszeiten (css/v50.css), Grafik-Politur (leben-50.js).
   Spielstand bleibt Schema 5, nur additiv:
     daten.v50 = { erstellt, alt (Spielstand gab es schon vor 5.0), tipps: { id: Zeitpunkt }, tippsAus,
                   zimmer: { offen, moebel: [], lager: {}, tapete, boden, gaeste: [], sterne, belohnt: [] },
                   angeln: { angel, fische: { id: { n, max } }, gesamt }, garten: { beete: [], samen: {}, ernte: {} },
                   stufe: 'leicht' | 'normal' | 'schwer' }
   Schalter: #aus-50 (alles Neue aus), einzeln #aus-zimmer, #aus-angeln, #aus-garten, #aus-tutorial, #aus-stufe, #aus-licht50, #aus-leben50.
   Leitplanken wie immer: keine Strafe fürs Wegbleiben, nichts verwelkt, nichts geht verloren, kein Zeitdruck.
   ===================================================================== */
(function () {
'use strict';
const V = LX.V46; if (!V || !LX.Spielstand) return;
const SP = () => LX.Spielstand;
const H = (location.hash || '') + ' ' + (location.search || '');
const V50 = LX.V50 = {
  version: '5.0',
  aus(n) { return /aus-50\b/.test(H) || /[?&]aus=[^&#]*\b50\b/.test(H) || (n ? new RegExp('aus-' + n + '\\b').test(H) || new RegExp('[?&]aus=[^&#]*\\b' + n + '\\b').test(H) : false); },
  an(n) { return !this.aus(n); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('5.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('5.0 · ' + was + ': ' + (e && e.message), 'v50'); } catch (x) {} return ers; } },
  esc: s => LX.esc(String(s == null ? '' : s)),
  tx: (s, o) => LX.Text.with(s || '', o || {}),
  jetzt: () => Date.now(),
  // Spielstand-Bereich (legt fehlende Felder an)
  d() {
    const s = SP().daten; if (!s) return { tipps: {}, zimmer: { moebel: [], lager: {} }, angeln: { fische: {} }, garten: { beete: [], samen: {}, ernte: {} } };
    if (!s.v50 || typeof s.v50 !== 'object') s.v50 = { erstellt: new Date().toISOString(), alt: V50.istAlt(s) };
    const v = s.v50;
    if (!v.tipps || typeof v.tipps !== 'object') v.tipps = {};
    if (!v.zimmer || typeof v.zimmer !== 'object') v.zimmer = {};
    const z = v.zimmer; if (!Array.isArray(z.moebel)) z.moebel = []; if (!z.lager || typeof z.lager !== 'object') z.lager = {}; if (!Array.isArray(z.belohnt)) z.belohnt = []; if (!Array.isArray(z.gaeste)) z.gaeste = null;
    if (!v.angeln || typeof v.angeln !== 'object') v.angeln = {}; if (!v.angeln.fische || typeof v.angeln.fische !== 'object') v.angeln.fische = {};
    if (!v.garten || typeof v.garten !== 'object') v.garten = {}; const g = v.garten; if (!Array.isArray(g.beete)) g.beete = []; ['samen', 'ernte'].forEach(k => { if (!g[k] || typeof g[k] !== 'object') g[k] = {}; });
    return v;
  },
  // „alt“ = dieser Spielstand wurde schon vor 5.0 gespielt: Tipps nur zu Neuem
  istAlt(s) { try { return !!(s && ((s.flags && (s.flags.tutorialFertig || s.flags.holamanderGezaehmt)) || Object.keys(s.woerter || {}).length >= 4 || (s.team || []).length)); } catch (e) { return false; } },
  speichern() { try { SP().speichern(); } catch (e) {} },
  // Fenster über das 4.6-Fenstersystem (eins nach dem anderen)
  fenster(o) { return V.zeige(o); },
  zu() { V.zu(); },
  // kleines Pixelbild als <svg> aus Zeilen (Zeichen → Farbe)
  svg(zeilen, farben, klasse) {
    const h = zeilen.length, w = Math.max(...zeilen.map(z => z.length)); let r = '';
    zeilen.forEach((z, y) => { let x = 0; while (x < z.length) { const c = z[x], f = farben[c]; if (!f) { x++; continue; } let l = 1; while (z[x + l] === c) l++; r += `<rect x="${x}" y="${y}" width="${l}" height="1" fill="${f}"/>`; x += l; } });
    return `<svg class="${klasse || 'hic'}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  },
  // Spanischer Ausdruck farbig wie im Spiel
  es: s => `<b class="v50-es" lang="es">${LX.esc(String(s))}</b>`,
  sag(es) { try { if (LX.Speech && LX.Speech.ok) LX.Speech.speak(String(es).replace(/\s*\(.*?\)\s*/g, ' ')); } catch (e) {} },
  // Szene: aktive Karte (Raum, Dorf, Gebiet)
  szene() { return LX.Game && LX.Game.active; },
  frei() { return V.frei(); },
  ort(sc) { return V.ort(sc); },
  // Funken an einer Bildschirmstelle (Element oder Koordinaten)
  funken(el, art, n) { try { if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); V.funken(r.left + r.width / 2, r.top + r.height / 2, art || 'gold', n || 14, 90); } else if (el) V.funken(el.x, el.y, art || 'gold', n || 14, 90); } catch (e) {} },
  klang(k) { try { const KL = Object.assign({}, V.KL || {}, {
    klick: [[880, 0, 0.05, 0.035, 'square']], richtig: [[523, 0, 0.1, 0.05], [659, 0.08, 0.1, 0.05], [784, 0.16, 0.22, 0.05]], falsch: [[220, 0, 0.15, 0.045, 'square'], [165, 0.12, 0.22, 0.045, 'square']],
    kauf: [[784, 0, 0.08, 0.05], [1047, 0.07, 0.08, 0.05], [1319, 0.14, 0.2, 0.05]], menue: [[660, 0, 0.06, 0.035], [990, 0.05, 0.09, 0.035]], ausruf: [[1047, 0, 0.08, 0.06, 'square'], [1319, 0.07, 0.14, 0.06, 'square']],
    pflanzen: [[392, 0, 0.08, 0.05], [523, 0.07, 0.12, 0.05]], ernte: [[659, 0, 0.08, 0.05], [784, 0.07, 0.08, 0.05], [1047, 0.14, 0.25, 0.06]] }); const n = Array.isArray(k) ? k : KL[k]; if (n && V.klang) V.klang(n); } catch (e) {} },
  // Weltkoordinate → Bildschirm (für DOM-Funken über Phaser-Objekten)
  aufSchirm(scene, x, y) { const cam = scene.cameras.main, cv = scene.game.canvas.getBoundingClientRect(); return { x: cv.left + (x - cam.worldView.x) * cam.zoom, y: cv.top + (y - cam.worldView.y) * cam.zoom }; },
  nachLaden: [],
  menue: []   // [act, text, gruppe, icon-zeilen, fn]
};
// nach jedem Laden (auch Spielstand-Code): v50 anlegen, alte Spielstände erkennen
V.nachLaden.push(() => { V50.d(); V50.nachLaden.forEach(f => V50.sicher('nach dem Laden', f)); });

// Menü-Knöpfe in Gruppen von 4.9.2 einsortieren (LX.Menue492.gruppe)
V50.menuKnopf = (act, text, gruppe, zeilen, fn, vorne) => {
  V.menuKnopf(act, text, 'controls', fn);
  try { if (LX.Menue492 && LX.Menue492.dazu) LX.Menue492.dazu(act, gruppe, zeilen, vorne); } catch (e) {}
};
})();
