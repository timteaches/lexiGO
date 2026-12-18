/* =====================================================================
   lexiGÓ 4.9.2 – Ansicht: Kopfzeile, Spielfläche, Kamera (LX.Ansicht492)
   1. Kopfzeile: html.oben492 (css/v492.css) – ohne iPadOS-26-Unschärfe unter der Statusleiste. Schalter #aus-oben492.
   2. Spielfläche: Auf dem iPad (Home-Bildschirm-App) kann sich der sichtbare Bereich ändern, ohne dass ein resize-Ereignis kommt
      (Start, Drehen, Statusleiste, Fenstergröße). Die Spielfläche blieb dann kleiner als der Bildschirm (dunkler Streifen unten).
      Jetzt wird bei jedem solchen Ereignis und alle 1,5 s geprüft, ob Spielfläche, Phaser-Größe und #game übereinstimmen;
      wenn nicht, wird die Größe neu berechnet (scale.refresh).
   3. Kamera: Verliert die Kamera Pedro (er läuft aus dem Bild, die Kamera steht an der falschen Stelle), wird sie nach 0,3 s
      wieder fest an ihn gebunden. Am Kartenrand (Kamera an der Grenze) bleibt alles wie es war. Schalter #aus-kamera492.
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {};
const adr = (location.hash || '') + (location.search || '');
if (!/aus-oben492/.test(adr)) document.documentElement.classList.add('oben492');

const spiel = () => LX.Game && LX.Game.game;
let letzte = '';
function groesse(grund) {
  try {
    const g = spiel(), el = document.getElementById('game'); if (!g || !el || !g.scale) return;
    const w = el.clientWidth, h = el.clientHeight, cv = g.canvas, sc = g.scale;
    const passt = Math.abs(sc.width - w) <= 1 && Math.abs(sc.height - h) <= 1 && (!cv || (Math.abs(cv.clientWidth - w) <= 1 && Math.abs(cv.clientHeight - h) <= 1));
    if (passt) return;
    const n = `${w}x${h}`; if (n !== letzte || grund) { letzte = n; if (LX.Game) console.info('lexiGÓ: Spielfläche neu berechnet', n, grund || ''); }
    sc.refresh(); if (sc.width !== w || sc.height !== h) sc.resize(w, h);
    const sz = LX.Game.active, pl = sz && sz.player;   // nach einer Größenänderung die Kamera sofort neu auf Pedro setzen
    if (pl && pl.active && sz.cameras && typeof sz.followCam !== 'function') sz.cameras.main.centerOn(pl.x, pl.y - 12);
  } catch (e) { console.warn('Ansicht 4.9.2', e); }
}
['resize', 'orientationchange', 'pageshow', 'focus'].forEach(e => window.addEventListener(e, () => { groesse(e); setTimeout(() => groesse(e + '+'), 350); }));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { groesse('sichtbar'); setTimeout(() => groesse('sichtbar+'), 350); } });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => groesse('vv'));
setInterval(() => groesse(''), 1500);

/* ---------- Kamera ---------- */
if (!/aus-kamera492/.test(adr)) {
  let seit = 0;
  setInterval(() => {
    try {
      const s = LX.Game && LX.Game.active, p = s && s.player; if (!p || !p.active || !p.visible || s.transitioning || !s.cameras || !s.sys || !s.sys.isActive()) { seit = 0; return; }
      if (typeof s.followCam === 'function') { seit = 0; return; }             // Gebiete und Räume führen ihre Kamera selbst
      const c = s.cameras.main, v = c.worldView, b = c.getBounds(), m = 0.1; if (!b || !b.width) { seit = 0; return; }
      const links = p.x < v.x + v.width * m && v.x > b.x + 2, rechts = p.x > v.right - v.width * m && v.right < b.right - 2;
      const oben = p.y < v.y + v.height * m && v.y > b.y + 2, unten = p.y > v.bottom - v.height * m && v.bottom < b.bottom - 2;
      if (!(links || rechts || oben || unten)) { seit = 0; return; }
      if (!seit) { seit = Date.now(); return; }
      if (Date.now() - seit < 300) return;
      seit = 0; c.stopFollow(); c.centerOn(p.x, p.y - 12); c.startFollow(p, true, 0.14, 0.14, 0, 12);
      console.info('lexiGÓ: Kamera wieder an Pedro gebunden');
    } catch (e) { seit = 0; }
  }, 100);
}
LX.Ansicht492 = { groesse };
})();
