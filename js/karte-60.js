/* =====================================================================
   lexiGÓ 6.0 – Karte mit Schnellreise (LX.Karte60)
   Gemalte Übersichtskarte von Villapalabra bis Campolindo. Besuchte Orte sind antippbar, unbesuchte zeigen „?“. „!“ = hier wartet
   ein Auftrag. Hinreisen geht, sobald das Tutorial geschafft ist. Schalter: #aus-karte60
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46, C = LX.Content; if (!V60 || !C || V60.aus('karte60')) return;
const esc = V60.esc, W = 320, H = 190, A = LX.Art, { hash, ell, pen } = A, SP = () => LX.Spielstand;
// Orte: [id, x, y, weitere Orte (zählen dazu)]
const PL = [['world', 84, 108], ['stall', 60, 88], ['u1_eingang', 66, 48], ['schule_flur', 98, 34, ['schule_klasse', 'schule_lehrer']], ['u1_park', 34, 62], ['casa_calle', 146, 104], ['casa_flur', 170, 78, ['casa_salon', 'casa_cocina', 'casa_bano', 'casa_arriba', 'casa_habitacion', 'casa_padres', 'casa_estudio', 'casa_terraza']], ['casa_jardin', 188, 104], ['casa_mio', 196, 62], ['u3_estacion', 104, 158], ['u3_pueblo', 236, 146], ['u3_granja', 280, 116], ['u3_casa', 294, 78, ['u3_cuarto']], ['u3_granero', 256, 82]];
let bild = null;
function male() {
  if (bild) return bild; const { c, g } = V60.cv(W, H), { r, p } = pen(g);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const h = hash(x, y, 3), n = hash(x >> 4, y >> 4, 7); r(x, y, 2, 2, h > 0.9 ? '#8fd060' : n > 0.55 ? '#6cb84a' : '#62ac42'); }
  for (let x = 0; x < W; x += 2) { const a = 14 + Math.sin(x / 23) * 7 + Math.sin(x / 9) * 3; r(x, 0, 2, a + 6, '#8aa6c8'); r(x, 0, 2, a, '#a8c4e0'); if (a > 17) r(x, 0, 2, a - 12, '#ffffff'); }
  // Fluss, Meer rechts unten
  for (let x = 0; x < W; x++) { const y = 181 - Math.sin(x / 34) * 4 - Math.sin(x / 13) * 1.5; r(x, Math.round(y), 1, 6, '#4fa0d0'); p(x, Math.round(y), '#a8dcf0'); }
  const weg = (l, f) => l.forEach(([x, y], i) => { if (!i) return; const [a, b] = l[i - 1], n = Math.ceil(Math.hypot(x - a, y - b)); for (let k = 0; k <= n; k++) { const X = a + (x - a) * k / n, Y = b + (y - b) * k / n; r(Math.round(X) - 2, Math.round(Y) - 1, 5, 4, '#c8a468'); r(Math.round(X) - 2, Math.round(Y) - 1, 5, 3, f || '#ecd29a'); } });
  weg([[84, 114], [66, 56], [98, 44]]); weg([[66, 58], [34, 70]]); weg([[84, 112], [60, 96]]); weg([[88, 114], [146, 110], [170, 92]]); weg([[146, 110], [188, 110]]); weg([[84, 114], [104, 152]]); weg([[236, 150], [280, 122], [256, 96]]); weg([[280, 122], [294, 92]]);
  for (let x = 112; x < 236; x++) { const y = Math.round(160 - (x - 112) * 0.07); r(x, y, 1, 1, '#5a4636'); r(x, y + 4, 1, 1, '#5a4636'); if (x % 4 === 0) r(x, y - 1, 2, 7, '#8a6240'); }
  const haus = (x, y, w, dach, wand) => { r(x - w / 2, y - 9, w, 10, wand || '#f6ecd4'); r(x - w / 2, y, w, 1, '#b8a888'); for (let k = 0; k < 7; k++) r(x - w / 2 - 2 + k, y - 9 - k, w + 4 - k * 2, 1, k === 6 ? A.shade ? dach : dach : dach); r(x - 1, y - 4, 3, 5, '#5a3a20'); r(x - w / 2 + 2, y - 6, 2, 2, '#7fb0d8'); r(x + w / 2 - 4, y - 6, 2, 2, '#7fb0d8'); };
  const baum = (x, y, f) => { r(x, y - 2, 2, 4, '#6a4a2a'); ell(g, x + 1, y - 5, 4, 4, f || '#3f8a35'); ell(g, x, y - 6, 2.4, 2, '#6fb84a'); };
  for (let i = 0; i < 120; i++) { const x = 6 + hash(i, 1, 9) * (W - 14), y = 30 + hash(i, 2, 9) * (H - 38); if (PL.some(q => Math.hypot(q[1] - x, (q[2] - y) * 1.2) < 17) || (y > 100 && y < 122 && x > 80 && x < 196) || (y > 150 && y < 172 && x > 96 && x < 240) || (x > 224 && x < 300 && y > 88 && y < 152)) continue; baum(Math.round(x), Math.round(y)); }
  ell(g, 84, 110, 14, 8, '#e8d8b0'); ell(g, 84, 108, 4, 2.4, '#6fc0e8'); haus(68, 112, 12, '#c8523a'); haus(101, 108, 13, '#d4603a', '#f8d8d0'); haus(98, 122, 11, '#b8462e'); haus(72, 124, 11, '#c8523a');
  haus(60, 86, 16, '#8e3a26', '#b06a3c'); haus(98, 30, 30, '#d4603a', '#fff3d8'); r(96, 12, 5, 8, '#fff3d8'); r(97, 10, 3, 2, '#ffc93c'); ell(g, 34, 60, 12, 7, '#7fd05a'); ell(g, 38, 61, 6, 3, '#4fa0d0'); haus(66, 44, 9, '#8a93a0', '#a8b0ba');
  haus(170, 74, 26, '#c8523a', '#fff6e4'); r(161, 66, 3, 3, '#3f7fb8'); r(176, 66, 3, 3, '#3f7fb8'); haus(196, 58, 12, '#8a5530', '#e0b080'); ell(g, 188, 102, 11, 5, '#86c850'); [[182, 101], [188, 103], [194, 101]].forEach(([x, y]) => r(x, y, 3, 2, '#8a5a34')); haus(146, 100, 11, '#d4603a'); haus(158, 118, 11, '#c8523a', '#f8e0c0');
  haus(104, 152, 22, '#c8523a', '#ffe0a0'); haus(236, 140, 14, '#c8523a'); haus(222, 150, 11, '#b8462e', '#f8e0c0'); haus(250, 152, 12, '#d4603a'); r(233, 122, 6, 12, '#f6ecd4'); r(232, 119, 8, 3, '#c8523a'); for (let i = 0; i < 26; i++) { const x = 266 + hash(i, 4, 4) * 34, y = 108 + hash(i, 5, 4) * 26; ell(g, x, y, 1.8, 1.8, '#ffd23f'); p(Math.round(x), Math.round(y), '#6a3a1a'); }
  haus(294, 74, 20, '#c8523a', '#fff6e4'); haus(256, 78, 22, '#8e3a26', '#c8432e'); r(100, 158, 8, 4, '#c8432e');
  const d = g.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 200); d.addColorStop(0, 'rgba(60,30,0,0)'); d.addColorStop(1, 'rgba(60,30,0,.34)'); g.fillStyle = d; g.fillRect(0, 0, W, H); return (bild = V60.gross(c, 4).toDataURL());
}
const def = id => C.rooms[id] || C.gebiete[id] || (id === 'world' ? C : null);
const auftrag = id => V60.sicher('Karte Aufträge', () => { const N = id === 'world' ? C.npcs : (def(id) || {}).npcs || []; return N.some(n => { const q = LX.Quests.fuerNpc(n.id, id); return q && LX.Quests.marker(q); }); }, false);
const da = id => !!V60.d().orte[id];
let wahl = null;
const K = LX.Karte60 = {
  PL, reisen(id) {
    const sc = LX.Game.active; if (!sc || !sc.player || sc.transitioning) return; const z = id === 'world' ? { szene: 'world', from: 'karte60' } : C.gebiete[id] ? { szene: 'gebiet', id } : { szene: 'room', id, spawn: id === 'casa_mio' ? 'leiter' : undefined };
    if (V.ort(sc) === id) { LX.UI.toast('Du bist schon hier.', 1600); return; } if (sc.sceneKey === 'world') sc.enterRoom(id, z); else sc.goTo(z);
  },
  auf() {
    const hier = V.ort(), p = PL.find(q => q[0] === hier || (q[3] || []).includes(hier)); wahl = p ? p[0] : 'world'; const frei = SP().flag('tutorialFertig');
    const info = () => { const q = PL.find(x => x[0] === wahl), n = V60.ORTE[wahl], b = da(wahl), ich = p && p[0] === wahl, alle = [wahl].concat(q[3] || []).filter(da), auf = alle.filter(auftrag); return `<div><b lang="es">${b ? esc(n[0]) : '¿?'}</b><small>${b ? esc(n[1]) : 'Hier warst du noch nicht.'}</small></div>${auf.length ? `<span class="kt60-q">Auftrag: ${esc(auf.map(i => V60.ORTE[i][0]).join(', '))}</span>` : ''}<button class="btn primary" data-v46="los" ${b && !ich && frei ? '' : 'disabled'}>${ich ? 'Du bist hier' : 'Hinreisen'}</button>`; };
    V50.fenster({ name: 'Karte', klasse: 'f60-ov kt60-ov', html: `<div class="r60 kt60"><div class="kt60-b"><img src="${male()}" alt="Karte von Villapalabra und Campolindo">${PL.map(([id, x, y, mehr]) => { const b = da(id); return `<button type="button" class="kt60-o${b ? '' : ' zu'}${p && p[0] === id ? ' ich' : ''}${id === wahl ? ' an' : ''}" data-v46="o:${id}" style="left:${x / W * 100}%;top:${y / H * 100}%" aria-label="${b ? esc(V60.ORTE[id][0]) : 'unbekannt'}">${b ? '' : '?'}${b && [id].concat(mehr || []).some(i => da(i) && auftrag(i)) ? '<i>!</i>' : ''}</button>`; }).join('')}</div><div class="kt60-i">${info()}</div></div>`, knoepfe: [['zu', 'Schließen']],
      auf: el => {
        // Kleine Bildschirme: Ein Tipp irgendwo auf die Karte wählt den nächsten Ort
        const kb = el.querySelector('.kt60-b'); if (kb) kb.addEventListener('click', e => { if (e.target.closest('.kt60-o')) return; let n = null, m = 60; kb.querySelectorAll('.kt60-o').forEach(o => { const r = o.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < m) { m = d; n = o; } }); if (n) n.click(); });
        const b = el.querySelector('.kt60-o.ich'), q = document.getElementById('hudFace'); if (b && q) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(q, 0, 0, 16, 16); b.appendChild(c); } },
      bei: a => { const el = V.el(); if (a.startsWith('o:')) { wahl = a.slice(2); V50.klang('klick'); el.querySelectorAll('.kt60-o').forEach(b => b.classList.toggle('an', b.dataset.v46 === a)); el.querySelector('.kt60-i').innerHTML = info(); if (da(wahl)) V50.sag(V60.ORTE[wahl][0]); } else if (a === 'los') { const z = wahl; V.zu(); setTimeout(() => this.reisen(z), 140); } } });
  }
};
C.returns = C.returns || {}; C.returns.karte60 = { x: 26.5, y: 26.2, dir: 'down', name: '' };
if (LX.Start60) LX.Start60.punkt('karte60', { tu: () => K.auf() });
})();
