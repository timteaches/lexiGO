/* =====================================================================
   lexiGÓ 9.0 · Unidad 6 „En Valencia“ (LX.U6) – Schalter, Daten, Haken. Gleiches Muster wie js/u4.js (LX.Einheit80), braucht Unidad 5.
   SCHALTER  #aus-u6 (#aus-90 schaltet alles aus) · #u6-offen: Metro sofort, zum Testen · #aus-m23: ohne die Zusatzwörter aus Módulo 2 und 3
   DATEN     daten/lernstoff-u6.json, dialoge-u6.json, quests-u6.json; lernlogik.json → unidad6; daten/lernstoff-m23.json (Monate, Woche, Film und Fest)
   ZUGANG    Merker u6Reise (js/story-90.js), dann Metro im Zentrum von Villamar (js/metro-90.js)
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX, V90 = LX && LX.V90, E80 = LX && LX.Einheit80; if (!V90 || !E80) return;
const C = () => LX.Content, SP = () => LX.Spielstand, tp = v => v * 16, sicher = V90.sicher;
const U6 = LX.U6 = E80(6, () => LX.U5);
const mein = def => !!(def && def.u6 && U6.an());

/* ---------- Zusatzwörter aus Módulo 2 und 3: gehören zu Unidad 3 ---------- */
LX.M23 = { geladen: false, sollLaden: () => !V90.aus('m23') && !!LX.U3 && LX.U3.sollLaden(),
  merge(d, m) { if (!m || !d || !d.lernstoff || !LX.U3 || !LX.U3.geladen) return false; const L = d.lernstoff, has = (a, id) => a.some(x => x.id === id); (m.wortnetze || []).forEach(n => { if (!has(L.wortnetze, n.id)) L.wortnetze.push(n); }); (m.woerter || []).forEach(w => { if (!has(L.woerter, w.id)) L.woerter.push(w); });
    (L.lehrwerke || []).forEach(lw => (lw.baende || []).forEach(b => b.einheiten.forEach(e => (e.abschnitte || []).forEach(a => (m.wortnetze || []).forEach(n => { if (n.abschnitte.includes(a.id) && !(a.wortnetze || []).includes(n.id)) (a.wortnetze = a.wortnetze || []).push(n.id); }))))); return (this.geladen = true); } };
if (LX.M23.sollLaden() && C().rooms.u3_casa && C().gebiete.u3_pueblo) sicher('Módulo 2 und 3', () => {
  const tafel = (x, y, name, pages) => C().gebiete.u3_pueblo.objects.push({ k: 'tablon', x, y, m23: true, talk: { name, at: [x, y + 0.5], r: 18, bubble: [x, y - 2.2], pages } });
  tafel(18.6, 19.6, 'Anschlag: ¿Qué hacemos?', ['„{{w_fiesta|¡Fiesta}} en el pueblo! {{w_empezar|Empieza}} a las nueve, {{w_terminar|termina}} … nunca.“ Das Fest fängt um neun an. Ein Ende hat es offenbar nicht.', '„{{w_pelicula|La película}} del sábado: El burro volador.“ Und daneben: „{{w_partido|Partido}}: Campolindo contra Campolindo B.“', '„{{w_curso_salsa|Curso de salsa}} con Doña Pura. Zapatos cómodos.“ Bequeme Schuhe, gut zu wissen.']);
  tafel(23.4, 19.6, 'Dorfkalender', ['Der Kalender des Dorfes, von Hand gemalt. Zwölf Bilder, ein {{w_mes|mes}} nach dem anderen.', 'Schnee auf den Dächern: {{w_enero|enero}}. Masken und Konfetti: {{w_febrero|febrero}}. Die ersten Mandelblüten: {{w_marzo|marzo}}.', 'Regenschirme: {{w_abril|abril}}. Überall Mohn: {{w_mayo|mayo}}. Kirschen bis zum Bauchweh: {{w_junio|junio}}.', 'Sonnenblumen: {{w_julio|julio}}. Ein leeres Dorf, alle am Meer: {{w_agosto|agosto}}. Schulranzen: {{w_septiembre|septiembre}}.', 'Kürbisse: {{w_octubre|octubre}}. Nebel, sonst nichts: {{w_noviembre|noviembre}}. Lichter und Turrón: {{w_diciembre|diciembre}}.', 'Darunter steht: „{{w_que_dia|¿Qué día es hoy?}}“ Jede {{w_semana|semana}} hat sieben Kästchen, eins für jeden {{w_dia|día}}.', 'Und mit Bleistift: „{{w_cuando_frage|¿Cuándo}} {{w_cumplir|cumple}} {zw} años?“ Wann hat {zw} Geburtstag? Am selben Tag wie du natürlich.']);
});

/* ---------- Haken der Bereiche ---------- */
function vorher(scene, def) {
  const metro = def && (def.objects || []).some(o => o.metro90);
  if (mein(def) || metro) sicher('Grafik', () => { const A = LX.Art; if (A.u3Texturen) A.u3Texturen(scene); if (A.u4Texturen) A.u4Texturen(scene); if (A.u5Texturen) A.u5Texturen(scene); if (A.u6Texturen) A.u6Texturen(scene); });
}
function nachher(scene, def) {
  if (LX.Metro90) sicher('Metro', () => (scene.interactables || []).forEach(it => { if (it.o && it.o.metro90) LX.Metro90.halt(scene, it); }));
  if (!mein(def)) return;
  sicher('Bereich', () => {
    (def.becken90 || []).forEach(([x, y, w, h]) => { scene.addWall(tp(x), tp(y), tp(w), tp(h)); glitzer(scene, x, y, w, h); });
    if (def.tueren90 && LX.Wege90) LX.Wege90.tueren(scene, def);
    if (LX.Wege90) LX.Wege90.personen(scene);
    if (def.nacht90) nacht(scene, def);
    scene.interactables.forEach(it => { const o = it.o; if (!o) return; if (o.rad90 && LX.Rad90) LX.Rad90.anbinden(scene, it); if (o.acuario90 && LX.Acuario90) LX.Acuario90.eingang(scene, it); });
    if (LX.Markt90) LX.Markt90.anbinden(scene, def);
    if (scene.roomId === 'u6_acuario' && LX.Acuario90) LX.Acuario90.raum(scene, def);
    if (LX.Story90) LX.Story90.bereich(scene, def);
  });
}
function glitzer(scene, x, y, w, h) { for (let i = 0; i < 9; i++) { const g = scene.add.rectangle(tp(x) + 8 + Math.random() * (tp(w) - 16), tp(y) + 8 + Math.random() * (tp(h) - 14), 3, 1, 0xffffff).setDepth(1.2).setAlpha(0); scene.tweens.add({ targets: g, alpha: 0.9, duration: 500 + Math.random() * 500, yoyo: true, repeat: -1, repeatDelay: 700 + Math.random() * 2600, delay: Math.random() * 2000 }); } }
// Nacht im Aquarium: dunkelblauer Schleier, die Becken leuchten
function nacht(scene) {
  const W = scene.W, H = scene.H; scene.add.rectangle(0, scene.WALLPX - 2, W, H - scene.WALLPX + 100, 0x061428, 0.42).setOrigin(0).setDepth(1.1);
  (scene.R.objects || []).forEach(o => { if (!/^u6(tank|saeule|flaschen)$/.test(o.k)) return; const r = scene.add.ellipse(tp(o.x), tp(o.y) + 3, o.k === 'u6tank' ? 116 : 52, o.k === 'u6tank' ? 38 : 22, 0x4fd0ec, 0.2).setDepth(1.3); scene.tweens.add({ targets: r, alpha: 0.6, duration: 1500 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
}
if (LX.U2) {
  const v0 = LX.U2.vorher, n0 = LX.U2.nachher, u0 = LX.U2.update;
  LX.U2.vorher = function (scene, def) { v0.apply(this, arguments); vorher(scene, def); };
  LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); nachher(scene, def); };
  LX.U2.update = function (scene, time, dt) { u0.apply(this, arguments); if (scene.schleich90) sicher('Schleichen', () => scene.schleich90.update(time, dt)); };
}
})();
