/* =====================================================================
   lexiGÓ 9.0 – Metro: Villamar – Valencia (Plaza, Turia, Ciències) (LX.Metro90)
   Eingang antippen → Linienplan mit den Stationen, kurze Fahrt im Waggon (320 × 180, gemalt), aussteigen. Beim ersten Mal ist die Fahrt
   länger. Schalter: #aus-metrofilm (nur Abblende)
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90, F = LX.F90, A = LX.Art; if (!V90 || !F || !LX.U6) return;
const SP = () => LX.Spielstand, flag = f => !!SP().flag(f), OHNE = V90.aus('metrofilm');
const HALT = [
  { id: 'villamar', name: 'Villamar', de: 'Zentrum, Kino, Bus', ort: 'u5_centro', farbe: '#3f8ae0' }, { id: 'plaza', name: 'Plaza', de: 'Markt, Museum, Altstadt', ort: 'u6_plaza', farbe: '#e8a02e' },
  { id: 'turia', name: 'Turia', de: 'Park und Fahrräder', ort: 'u6_turia', farbe: '#5fae4c' }, { id: 'artes', name: 'Ciències', de: 'weiße Stadt, Aquarium', ort: 'u6_artes', farbe: '#e8443a' }];
const ANSAGE = { villamar: ['Próxima estación: Villamar.', 'Nächster Halt: Villamar.'], plaza: ['Próxima estación: Plaza.', 'Nächster Halt: Plaza.'], turia: ['Próxima estación: Turia.', 'Nächster Halt: Turia.'], artes: ['Próxima estación: Ciències.', 'Nächster Halt: Ciències (Valencianisch für Ciencias).'] };
const M = LX.Metro90 = {
  HALT, offen: h => h.id === 'villamar' ? true : LX.U6.reiseFrei() && (h.id === 'plaza' || flag('metro90_plaza')),
  halt(scene, it) { it.act = 'Metro nehmen'; const alt = it.pages; it.onUse = (t, done) => { if (!LX.U6.reiseFrei()) { LX.UI.openDialog(it.name, alt, done); return; } done(); this.plan(scene, it.o.metro90); }; },
  plan(scene, hier) {
    F.auf({ titel: 'Metro' }); F.sag(null, '¿Adónde vas?', 'Wohin fährst du?', { stumm: true }); const X = i => 46 + i * 76, H0 = HALT.findIndex(h => h.id === hier);
    F.bild((g, t) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 320, 180); g.fillStyle = '#c8e0ec'; for (let x = 0; x < 320; x++) g.fillRect(x, 140 + Math.sin(x / 26) * 8, 1, 60); g.fillStyle = '#cfe8b8'; for (let x = 120; x < 300; x += 1) g.fillRect(x, 116 + Math.sin(x / 9) * 2, 1, 9); A.drawText(g, 'LÍNEA 1', 14, 14, '#e8443a', 2); g.fillStyle = '#8a1c1c'; g.fillRect(X(0), 83, X(3) - X(0), 9); g.fillStyle = '#e8443a'; g.fillRect(X(0), 82, X(3) - X(0), 7);
      HALT.forEach((h, i) => { const da = M.offen(h); A.ell(g, X(i), 85, 10, 10, '#1c2630'); A.ell(g, X(i), 85, 8, 8, da ? '#ffffff' : '#b0b4b8'); A.ell(g, X(i), 85, 4, 4, da ? h.farbe : '#8a8f98'); const n = h.name.toUpperCase().replace('È', 'E'); A.drawText(g, n, X(i) - (A.textWidth(n) >> 1), i % 2 ? 104 : 62, '#1c2630'); }); const y = 40 + Math.round(Math.sin(t / 220) * 2); F.figur(g, X(H0), y + 14, 'down', t, false, 1); });
    F.unten(`<div class="sp90-a zwei">${HALT.map((h, i) => h.id === hier ? '' : `<button type="button" data-sp="${h.id}" data-n="${i}"${this.offen(h) ? '' : ' disabled'}><span lang="es">${F.esc(h.name)}</span><small>${this.offen(h) ? F.esc(h.de) : 'erst zur Plaza'}</small></button>`).join('')}</div>`);
    F.bei = id => { const h = HALT.find(x => x.id === id); if (h) this.fahren(scene, h); };
  },
  fahren(scene, h) {
    const erst = !flag('metro90_' + h.id), dauer = erst ? 6200 : 2600, los = () => { SP().setFlag('metro90_' + h.id, true); F._zu = null; F.zu(); scene.transitioning = false; scene.goTo({ szene: 'gebiet', id: h.ort, spawn: 'metro' }); }; if (OHNE) { los(); return; }
    let aus = false; const ende = () => { if (aus) return; aus = true; los(); }; F.sag('Ansage', ANSAGE[h.id][0], ANSAGE[h.id][1]); F.unten('<div class="sp90-r" style="justify-content:flex-end"><button type="button" class="btn" data-sp="weiter">Überspringen</button></div>'); F.bei = ende; F._zu = ende; F.spaeter(dauer, ende);
    const e = SP().begleiter(), mon = e ? V90.sicher('Metro Monster', () => A.animFrames(e.art, e.stufe || 1, LX.Shiny ? LX.Shiny.k(e.art) : false), null) : null, H = A.hash; F.ton([[70, 0, 2.2, 0.05, 'triangle', 130], [330, 0.1, 0.1, 0.05, 'square'], [440, 0.24, 0.16, 0.05, 'square']]); let naechst = 600;
    F.bild((g, t) => { const p = t / dauer, v = Math.min(1, p * 5, (1 - p) * 3.2), r = (x, y, w, h2, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h2)); }; M.weg = (M.weg || 0) + v * 9; const wip = v > 0.2 ? Math.round(Math.sin(t / 60) * 0.8) : 0;
      if (t > naechst && v > 0.4) { naechst = t + 260; F.ton([[80, 0, 0.05, 0.03, 'square'], [70, 0.08, 0.05, 0.025, 'square']]); }
      // draußen: Tunnel, am Ende die Station
      r(0, 0, 320, 120, '#10141c'); for (let i = 0; i < 6; i++) { const x = 340 - ((M.weg * 1.6 + i * 70) % 420); r(x, 40, 22 * v + 4, 5, '#ffe9a8'); r(x - 6, 43, 34 * v + 4, 1, 'rgba(255,233,168,.4)'); r(x + 30, 24, 3, 76, '#1c222e'); } r(0, 82, 320, 2, '#2a3240'); if (p > 0.72) { const q = Math.min(1, (p - 0.72) / 0.2), x = Math.round(330 - q * 250); r(x, 20, 400, 80, '#e8e0cc'); for (let k = 0; k < 40; k++) r(x + k * 10, 20, 1, 80, '#d0c6ac'); r(x + 16, 40, A.textWidth(h.name.toUpperCase().replace('È', 'E'), 2) + 20, 24, '#17393f'); r(x + 17, 41, A.textWidth(h.name.toUpperCase().replace('È', 'E'), 2) + 18, 22, h.farbe); A.drawText(g, h.name.toUpperCase().replace('È', 'E'), x + 26, 46, '#ffffff', 2); r(x, 88, 400, 12, '#9a9488'); }
      // Waggon
      g.save(); g.translate(0, wip); const wand = '#dfe6ea'; r(0, 0, 320, 18, wand); r(0, 100, 320, 80, wand); r(0, 18, 320, 3, '#8a98a4'); r(0, 98, 320, 3, '#8a98a4'); [0, 76, 158, 240, 312].forEach(x => { r(x, 18, 12, 84, wand); r(x + 11, 18, 1, 84, '#b8c4cc'); }); r(0, 4, 320, 4, '#e8443a'); A.drawText(g, 'VILLAMAR · PLAZA · TURIA · CIENCIES'.replace(/·/g, '-'), 80, 10, '#5a6a78'); r(0, 146, 320, 34, '#5a6470'); for (let k = 0; k < 90; k++) r(H(k, 1, 91) * 320, 148 + H(k, 2, 91) * 30, 2, 1, '#6e7884');
      [[16, '#3f8ae0'], [246, '#3f8ae0']].forEach(([x, f]) => { r(x, 104, 60, 26, f); r(x, 104, 60, 3, '#8fc0f4'); r(x, 130, 60, 12, '#2f6ab8'); r(x + 4, 142, 4, 10, '#3a4450'); r(x + 52, 142, 4, 10, '#3a4450'); }); [92, 224].forEach(x => { r(x, 18, 3, 134, '#ffd23f'); r(x, 18, 1, 134, '#fff0a8'); }); [120, 146, 172, 198].forEach((x, i) => { const s = Math.sin(t / 260 + i) * 2 * v; r(x, 18, 1, 9, '#5a6470'); r(x - 3 + s, 27, 8, 6, '#5a6470'); r(x - 1 + s, 29, 4, 3, wand); });
      F.figur(g, 160, 162, 'down', t, false, 2); if (mon) { const f = mon[Math.floor(t / 150) % mon.length], h2 = 30, b = Math.round(f.width / f.height * h2); g.drawImage(f, 190, 163 - h2, b, h2); } g.restore(); });
  }
};
})();
