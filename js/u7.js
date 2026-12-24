/* =====================================================================
   lexiGÓ 10.0 · Unidad 7 „¡Por fin, vacaciones!“ (LX.U7) – Schalter, Daten, Haken. Gleiches Muster wie js/u6.js, braucht Unidad 6.
   SCHALTER  #aus-u7 (#aus-100 schaltet alles aus) · #u7-offen: Bus ins Camp sofort, zum Testen
   DATEN     daten/lernstoff-u7.json, dialoge-u7.json, quests-u7.json; lernlogik.json → unidad7
   ZUGANG    Merker u7Reise (js/story-100.js), dann Bus ab Villapalabra, Schule oder Zentrum (js/bus-80.js)
   ZWILLING  Ab hier läuft der Zwilling mit (LX.Mit100): in allen Bereichen von Unidad 7, ein Stück hinter Figur und Monster
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX, V100 = LX && LX.V100, E80 = LX && LX.Einheit80; if (!V100 || !E80 || !LX.U6) return;
const SP = () => LX.Spielstand, tp = v => v * 16, sicher = V100.sicher, flag = f => !!(SP() && SP().daten && SP().flag(f));
const U7 = LX.U7 = E80(7, () => LX.U6);
const mein = def => !!(def && def.u7 && U7.an()), zwLook = () => LX.State.figur === 'sofia' ? 'pedro' : 'sofia';
U7.zwLook = zwLook; U7.still = () => flag('u7Stille') && !flag('u7Finale');

function vorher(scene, def) { if (mein(def)) sicher('Grafik', () => { const A = LX.Art; ['u3Texturen', 'u4Texturen', 'u5Texturen', 'u6Texturen', 'u7Texturen'].forEach(k => { if (A[k]) A[k](scene); }); }); }
function nachher(scene, def) {
  document.body.classList.toggle('still100', mein(def) && U7.still() && !/^u7_(torre|cima)$/.test(scene.gebietId || scene.roomId || ''));
  if (!mein(def)) return;
  sicher('Bereich', () => {
    (def.becken90 || []).forEach(([x, y, w, h]) => { scene.addWall(tp(x), tp(y), tp(w), tp(h)); if (tp(w) > 80) glitzer(scene, x, y, w, h); }); (def.mauern100 || []).forEach(([x, y, w, h]) => scene.addWall(tp(x), tp(y), tp(w), tp(h)));
    scene.interactables.forEach(it => { const o = it.o; if (!o) return;
      if (o.bus100 && LX.Bus80) LX.Bus80.halt(scene, it); if (LX.Wetter100) { if (o.tafel100) LX.Wetter100.tafel(scene, it); if (o.zelt100) LX.Wetter100.zelt(scene, it); }
      const S = LX.Spiele100; if (S) { if (o.kanu100) S.kanu(scene, it); if (o.kletter100) S.klettern(scene, it); if (o.pool100) S.pool(scene, it); if (o.memo100) S.memo(scene, it); }
      if (o.post100 && LX.Postales100) LX.Postales100.anbinden(scene, it); if (o.fels100 && LX.Telefon100) LX.Telefon100.anbinden(scene, it); if (o.feuer100 && LX.Hoguera100) LX.Hoguera100.anbinden(scene, it); });
    if (LX.Wetter100) LX.Wetter100.bereich(scene, def); LX.Mit100.dazu(scene); if (LX.Story100) LX.Story100.bereich(scene, def);
  });
}
function glitzer(scene, x, y, w, h) { const n = Math.min(26, Math.round(w * h / 9)); for (let i = 0; i < n; i++) { const g = scene.add.rectangle(tp(x) + 8 + Math.random() * (tp(w) - 16), tp(y) + 8 + Math.random() * (tp(h) - 14), 4, 1, 0xffffff).setDepth(1.2).setAlpha(0); scene.tweens.add({ targets: g, alpha: 0.9, duration: 500 + Math.random() * 600, yoyo: true, repeat: -1, repeatDelay: 900 + Math.random() * 3000, delay: Math.random() * 2400 }); } }

/* ---------- Der Zwilling läuft mit ---------- */
const ABSTAND = 34;
LX.Mit100 = {
  an: () => flag('u7Reise') || flag('u7Finale'), sprite: null,
  dazu(scene) {
    this.sprite = null; if (!this.an() || !scene.player) return; const lk = zwLook(), k = 'chr-' + lk; if (!scene.textures.exists(k)) return; const p = scene.player, unten = p.y > scene.H - 60, s = scene.add.sprite(p.x + (unten ? 20 : 0), p.y + (unten ? 0 : 20), k, unten ? 12 : 0).setOrigin(0.5, 1).setDepth(p.y - 1), sh = scene.add.image(s.x, s.y - 1, 'misc', 'shadow').setDepth(1);
    const M = this.M = { scene, s, sh, lk, spur: [[s.x, s.y]], dir: unten ? 'up' : 'down', geht: false, frei: true }; this.sprite = s; scene.events.once('shutdown', () => { if (LX.Mit100.M === M) { LX.Mit100.M = null; LX.Mit100.sprite = null; } });
  },
  update(scene) {
    const M = this.M, p = scene.player; if (!M || M.scene !== scene || !M.frei || !p || !M.s.active) return; const S = M.spur, l = S[S.length - 1]; if (Math.hypot(p.x - l[0], p.y - l[1]) >= 1.4) { S.push([p.x, p.y]); if (S.length > 90) S.shift(); }
    let weit = 0, i = S.length - 1; for (; i > 0; i--) { weit += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (weit >= ABSTAND) break; } const z = weit >= ABSTAND ? S[i] : null, s = M.s; let geht = false;
    if (z) { const dx = z[0] - s.x, dy = z[1] - s.y, d = Math.hypot(dx, dy); if (d > 90) { s.x = z[0]; s.y = z[1]; } else if (d > 0.8) { const v = Math.min(d, Math.max(1.1, d * 0.22)); s.x += dx / d * v; s.y += dy / d * v; geht = d > 1.6; if (geht) M.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; } }
    M.halt = geht ? 0 : (M.halt || 0) + 1; const g = M.halt < 6, a = `${M.lk}-${g ? 'walk' : 'idle'}-${M.dir}`; if (M.a !== a && scene.anims.exists(a)) { M.a = a; s.play(a, true); } s.setDepth(s.y - 0.5); M.sh.setPosition(s.x, s.y - 1);
  },
  verstecken(j) { if (this.M) { this.M.frei = !j; this.M.s.setVisible(!j); this.M.sh.setVisible(!j); } }
};
if (LX.U2) {
  const v0 = LX.U2.vorher, n0 = LX.U2.nachher, u0 = LX.U2.update;
  LX.U2.vorher = function (scene, def) { v0.apply(this, arguments); vorher(scene, def); };
  LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); nachher(scene, def); };
  LX.U2.update = function (scene, time, dt) { u0.apply(this, arguments); if (LX.Mit100.M) sicher('Zwilling', () => LX.Mit100.update(scene)); };
}
})();
