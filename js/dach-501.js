/* =====================================================================
   lexiGÓ 5.0.1 – Der Dachboden lebt (LX.Dach501)
   Im eigenen Zimmer: Lichterkette (geht beim Hereinkommen nacheinander an und funkelt), Fenster mit ziehenden Wolken, Sternen,
   Sternschnuppe, Vogel oder Regen, Hängepflanzen (schwingen) und Mica, die Katze auf der Fensterbank (antippen = streicheln).
   Im Flur oben: warmes Licht und Staubfunken aus der Dachluke über der Leiter.
   Der Knopf „Einrichten“ pulsiert sanft, bis man ihn zum ersten Mal benutzt hat. Mamá stellt einmal einen Karton mit Sachen zum Loslegen ins Lager (Sitzsack, Kissen, Laterne, Poster).
   Alles leicht (ein Bild mit 26 × 26 px wird alle 0,2 s neu gemalt). Schalter: #aus-dach501
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, ZG = LX.Zimmer50Grafik, Z = LX.Zimmer50, SZ = LX.Szenen;
if (!V50 || !ZG || !ZG.glas || !Z || !SZ || !SZ.RoomScene || V50.aus('dach501')) return;
const zeit = () => (LX.V48 ? LX.V48.tageszeit() : 'tag');
const regen = () => !!(LX.V48 && LX.V48.wetter && LX.V48.wetter() === 'regen');
const FX = 160, FY = 30;   // Rundfenster (Pixel im Raum)

function texturen(sc) {
  const tx = sc.textures;
  if (!tx.exists('z501-glow')) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); tx.addCanvas('z501-glow', c); }
  if (!tx.exists('z501-funke')) { const c = document.createElement('canvas'); c.width = c.height = 3; const g = c.getContext('2d'); g.fillStyle = '#fff2b8'; g.fillRect(1, 0, 1, 3); g.fillRect(0, 1, 3, 1); tx.addCanvas('z501-funke', c); }
  [['z501-gato', () => ZG.bildCanvas('gato')], ['z501-hang0', () => ZG.bildCanvas('hang', 0)], ['z501-hang1', () => ZG.bildCanvas('hang', 1)]].forEach(([k, f]) => { if (!tx.exists(k)) tx.addCanvas(k, f()); });
}

/* ---------- Dachboden ---------- */
function katze(sc, base) {
  const cat = sc.add.image(FX + 17, FY + 16, 'z501-gato').setOrigin(0.5, 1).setDepth(base + 0.5);
  sc.tweens.add({ targets: cat, scaleY: 1.06, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  sc.time.addEvent({ delay: 10000, loop: true, callback: () => { if (cat.active && !(Z.Edit && Z.Edit.an) && !LX.UI.isBlocking() && sc.emote) sc.emote(cat, 'zzz', 1800); } });
  cat.setInteractive(new Phaser.Geom.Rectangle(-8, -10, 34, 30), Phaser.Geom.Rectangle.Contains); cat.input.cursor = 'pointer';
  cat.on('pointerdown', () => V50.sicher('Mica', () => {
    if (LX.UI.isBlocking() || (Z.Edit && Z.Edit.an)) return;
    const z = Z.d(); sc.hop && sc.hop(cat); sc.emote && sc.emote(cat, 'herz', 1600); V50.klang('richtig');
    if (!z.mica) { z.mica = 1; V50.speichern(); LX.UI.openDialog('Mica', ['Auf der Fensterbank schläft eine Katze. Sie heißt Mica und schnurrt leise.', 'Eine Katze heißt {{w_gato}} – [[el gato]]. Mica ist [[la gata]] vom Dachboden.']); }
    else { LX.UI.toast('Mica schnurrt. [[¡Miau!]]', 2200); }
    V50.sag('el gato');
  }));
}
function aufbauZimmer(sc) {
  texturen(sc);
  const W = Z.W * 16, z = zeit(), base = (sc.z50 && sc.z50.boden && sc.z50.boden.depth) || 0, D = sc.d501 = {};
  // Lichterkette: Draht fest, Leuchten gehen nacheinander an und funkeln leise
  const kt = 'z501-kette'; if (sc.textures.exists(kt)) sc.textures.remove(kt); sc.textures.addCanvas(kt, ZG.bildCanvas('kette', W));
  sc.add.image(0, 0, kt).setOrigin(0).setDepth(base + 0.3);
  const st = z === 'nacht' ? 0.95 : z === 'abend' ? 0.75 : 0.36;
  ZG.kettePunkte(W).forEach((L, i) => {
    const gl = sc.add.image(L.x, L.y + 3, 'z501-glow').setTint(parseInt(L.c.slice(1), 16)).setBlendMode(Phaser.BlendModes.ADD).setScale(0.3).setDepth(8760).setAlpha(0);
    sc.tweens.add({ targets: gl, alpha: st * 0.8, duration: 380, delay: 250 + i * 80, ease: 'Sine.easeOut', onComplete: () => { if (gl.active) sc.tweens.add({ targets: gl, alpha: st * 0.35, scale: 0.22, duration: 700 + (i * 137) % 900, delay: (i * 211) % 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); } });
  });
  // Fenster
  let ct = sc.textures.exists('z501-glas') ? sc.textures.get('z501-glas') : sc.textures.createCanvas('z501-glas', 26, 26), ctx = ct.getContext();
  const male = () => V50.sicher('Fensterglas', () => { ZG.glas(ctx, sc.time.now, { nacht: zeit() === 'nacht', abend: zeit() === 'abend', regen: regen() }); ct.refresh(); });
  male(); sc.add.image(FX, FY, 'z501-glas').setDepth(base + 0.1);
  sc.time.addEvent({ delay: 220, loop: true, callback: male });
  // Hängepflanzen
  [[50, 0], [W - 50, 1]].forEach(([x, v], i) => { const s = sc.add.image(x, 8, 'z501-hang' + v).setOrigin(0.5, 0).setDepth(base + 0.4); s.angle = -2; sc.tweens.add({ targets: s, angle: 2.2, duration: 2600 + i * 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
  katze(sc, base);
}

/* ---------- Flur oben: Licht aus der Luke ---------- */
function aufbauFlur(sc) {
  texturen(sc);
  const L = Z.LEITER, cx = L.x * 16, ty = L.y * 16 - 70 + 4;
  const gl = sc.add.image(cx, ty + 2, 'z501-glow').setTint(0xffc860).setBlendMode(Phaser.BlendModes.ADD).setScale(0.95, 0.6).setDepth(4000).setAlpha(0.42);
  sc.tweens.add({ targets: gl, alpha: 0.66, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  sc.time.addEvent({ delay: 650, loop: true, callback: () => {
    if (!sc.cameras || !sc.cameras.main || !sc.cameras.main.worldView.contains(cx, ty + 20)) return;
    const f = sc.add.image(cx + (Math.random() - 0.5) * 14, ty + 12, 'z501-funke').setDepth(4001).setAlpha(0.9).setBlendMode(Phaser.BlendModes.ADD);
    sc.tweens.add({ targets: f, y: f.y + 22 + Math.random() * 20, x: f.x + (Math.random() - 0.5) * 10, alpha: 0, duration: 2200 + Math.random() * 1200, ease: 'Sine.easeIn', onComplete: () => f.destroy() }); } });
}

/* ---------- Willkommens-Karton von Mamá (einmal je Spielstand, auch für alte Stände): Sachen zum Loslegen im Lager ---------- */
const GESCHENK = ['puf', 'cojin_rojo', 'cojin_azul', 'farol', 'poster_espacio'];
function geschenk(sc) {
  const z = Z.d(); if (z.geschenk501) return; z.geschenk501 = 1; z.geschenkNeu = 1;
  GESCHENK.forEach(id => { if (Z.def(id)) Z.dazu(id, 1); }); V50.speichern();
  if (!(sc.z50 && sc.z50.ersterBesuch)) sc.time.delayedCall(1800, () => LX.UI.openDialog('Ein Karton von Mamá', ['Mitten im Zimmer steht ein Karton. Obenauf liegt ein Zettel: „Das Zimmer war noch so leer! Ich habe ein paar Sachen aus dem Keller geholt.“', 'Darin: [[el puf]], [[dos cojines]], [[el farol]] und [[un póster]]. Alles liegt jetzt in deinem Lager. Tippe auf „Einrichten“ und stelle es hin, wo du willst!']));
}

const RP = SZ.RoomScene.prototype, cr = RP.create;
RP.create = function () {
  const r = cr.apply(this, arguments);
  if (this.roomId === Z.ID) { V50.sicher('Dachboden lebt', () => aufbauZimmer(this)); V50.sicher('Karton', () => geschenk(this)); }
  else if (this.roomId === 'casa_arriba' && Z.LEITER) V50.sicher('Luke leuchtet', () => aufbauFlur(this));
  return r;
};

/* ---------- Knopf „Einrichten“: sanft pulsieren, bis er einmal benutzt wurde ---------- */
if (Z.Edit && Z.Edit.start) { const s0 = Z.Edit.start; Z.Edit.start = function () { const z = Z.d(); if (!z.eingerichtet || z.geschenkNeu) { z.eingerichtet = 1; z.geschenkNeu = 0; V50.speichern(); } return s0.apply(this, arguments); }; }
const h0 = Z.hud;
Z.hud = function () { const r = h0.apply(this, arguments); const k = document.querySelector('.z50-hudknopf'); if (k) k.classList.toggle('z50-neu', !Z.d().eingerichtet || !!Z.d().geschenkNeu); return r; };

LX.Dach501 = { version: '5.0.1' };
})();
