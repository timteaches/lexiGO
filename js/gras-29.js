/* =====================================================================
   2.9 – Leben im hohen Gras: Ab und zu lauert sichtbar ein wildes Monster in einem Büschel (Rascheln, Augen).
   Wer hineinläuft, bekommt fast sicher den Kampf, wer außen herum geht, hat Ruhe.
   Zahlen in daten/lernlogik.json (wild). Abschalten: #aus-gras (kein Lauern, keine Begegnungen im Gras).
   ===================================================================== */
(function () {
if (!window.LX) return;
const aus = /aus-gras/.test((location.hash || '') + (location.search || ''));

function augen(scene) {
  if (scene.textures.exists('lauer29')) return;
  // dunkle Mulde im Gras, darin zwei leuchtende Augen mit Pupille
  const c = document.createElement('canvas'); c.width = 15; c.height = 8; const g = c.getContext('2d');
  g.fillStyle = 'rgba(23,57,47,0.82)'; g.fillRect(3, 0, 9, 1); g.fillRect(1, 1, 13, 1); g.fillRect(0, 2, 15, 4); g.fillRect(1, 6, 13, 1); g.fillRect(3, 7, 9, 1);
  [2, 9].forEach(x => { g.fillStyle = '#ffc93c'; g.fillRect(x + 1, 2, 2, 4); g.fillRect(x, 3, 4, 2); g.fillStyle = '#17393f'; g.fillRect(x + 1, 3, 1, 2); g.fillStyle = '#fff7e8'; g.fillRect(x + 2, 3, 1, 1); });
  scene.textures.addCanvas('lauer29', c);
}
function bereit(scene) {
  return !aus && (scene.WILD().grasChance || 0) > 0 && LX.Spielstand.flag('tutorialFertig') && !scene.cutscene && !scene.transitioning && !LX.UI.isBlocking() && !scene.versteckKampf && scene.kampfbereit();
}
function weg(scene) { const L = scene.lauer29; if (L && L.t) { if (L.img && L.img.active) L.img.destroy(); L.t = null; L.img = null; } }

LX.Gras29 = {
  aus,
  neu(scene) { scene.lauer29 = { t: null, img: null, warte: 2500 + Math.random() * 3000 }; },
  update(scene, time, dt) {
    const L = scene.lauer29, p = scene.player; if (!L || aus) return;
    if (!p || !p.active || !bereit(scene)) { if (L.t && !scene.versteckKampf) weg(scene); return; }
    const W = scene.WILD();
    if (L.t) {
      L.rest -= dt; L.puls -= dt;
      if (L.puls <= 0) { L.puls = 750; scene.raschelGras(L.t, time, L.t.img.x + (Math.random() < 0.5 ? -4 : 4)); }
      if (L.img) L.img.setVisible(Math.floor(time / 260) % 8 !== 0);
      if (L.rest <= 0) { scene.raschelGras(L.t, time, p.x); weg(scene); L.warte = (W.lauerPause || 6000) + Math.random() * 6000; }
      return;
    }
    L.warte -= dt; if (L.warte > 0 || Date.now() < (scene.grasBis29 || 0)) return;
    const nah = scene.grasListe.filter(t => { if (!t.z || !t.z.monster) return false; const d = Math.hypot(t.img.x - p.x, t.img.y - 8 - p.y); return d > 34 && d < 120; });
    if (!nah.length) { L.warte = 700; return; }
    const t = nah[Math.floor(Math.random() * nah.length)];
    augen(scene);
    L.t = t; L.rest = W.lauerDauer || 7000; L.puls = 0;
    L.img = scene.add.image(t.img.x, t.img.y - 9, 'lauer29').setDepth(t.img.depth + 0.2);
  },
  /* Wahrscheinlichkeit für den Schritt auf diese Kachel (0 = nichts) */
  chance(scene, t, normal) {
    if (aus) return 0;
    const L = scene.lauer29;
    if (L && L.t === t) { const c = scene.WILD().lauerChance != null ? scene.WILD().lauerChance : 0.95; weg(scene); L.warte = 9000; scene.grasRuhe = 0; return c; }
    if (Date.now() < (scene.grasBis29 || 0)) return 0;
    return normal;
  },
  kampf(scene) { scene.grasBis29 = Date.now() + (scene.WILD().grasPauseSek || 25) * 1000; }
};
})();
