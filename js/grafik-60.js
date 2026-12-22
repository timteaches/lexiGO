/* =====================================================================
   lexiGÓ 6.0 – Grafik-Politur (LX.Grafik60)
   - Räume liegen nicht mehr auf flachem Braun: ruhiges Muster aus Balken und Steinen, weicher Schatten um die Wände.
   - Fußspuren im Sand, die nach ein paar Sekunden verwehen.
   - Sonnenstrahlen am Morgen und Nachmittag, Spiegelung der Figur am Teichufer, fallende Blätter unter Bäumen.
   - Spritzer, wenn man bei Regen rennt.
   Alles sparsam: wenige Bilder, keine Bildfilter. Schalter: #aus-grafik60
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, SZ = LX.Szenen, C = LX.Content; if (!V60 || !SZ || V60.aus('grafik60')) return;
const T = 16, sicher = V60.sicher, R = Math.random;
/* ---------- Umgebung hinter den Räumen ---------- */
const TON = { 'geheim': ['#0d1018', '#141a26', '#1b2333'], stall: ['#1c1210', '#241815', '#2d1f1a'], std: ['#1a1613', '#221c18', '#2a231e'] };
function grund(sc) {
  const g6 = !!(sc.R && sc.R.geheim60), t = TON[g6 ? 'geheim' : sc.roomId === 'stall' ? 'stall' : 'std'], k = 'g60-grund-' + (g6 ? 'g' : sc.roomId === 'stall' ? 's' : 'n');
  if (!sc.textures.exists(k)) { const { c, g } = V60.cv(96, 48); g.fillStyle = t[0]; g.fillRect(0, 0, 96, 48); for (let y = 0; y < 48; y += 12) for (let x = -((y / 12) % 2) * 16; x < 96; x += 32) { g.fillStyle = t[1]; g.fillRect(x + 1, y + 1, 30, 10); g.fillStyle = t[2]; g.fillRect(x + 1, y + 1, 30, 1); if ((x * 7 + y * 3) % 5 === 0) { g.fillStyle = t[2]; g.fillRect(x + 8, y + 5, 9, 1); } } sc.textures.addCanvas(k, c); }
  sc.add.tileSprite(sc.W / 2, sc.H / 2, sc.W + 900, sc.H + 700, k).setDepth(-20);
  const { c, g } = V60.cv(Math.ceil((sc.W + 120) / 4), Math.ceil((sc.H + 120) / 4)), w = c.width, h = c.height; for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i, i + 3, w - i * 2, h - i * 2); } const sk = 'g60-schatten-' + sc.roomId; if (sc.textures.exists(sk)) sc.textures.remove(sk); sc.textures.addCanvas(sk, c); sc.add.image(sc.W / 2, sc.H / 2, sk).setScale(4).setDepth(-19);
}
const RP = SZ.RoomScene.prototype, rc = RP.create; RP.create = function () { const r = rc.apply(this, arguments); sicher('Hintergrund', () => grund(this)); return r; };

/* ---------- Draußen ---------- */
function texturen(sc) {
  if (sc.textures.exists('g60-spur')) return; const mk = (k, w, h, f) => { const { c, g } = V60.cv(w, h); f(g); sc.textures.addCanvas(k, c); };
  mk('g60-spur', 7, 4, g => { g.fillStyle = 'rgba(110,74,34,.55)'; g.fillRect(0, 1, 2, 3); g.fillRect(5, 0, 2, 3); }); mk('g60-blatt', 4, 3, g => { g.fillStyle = '#ffffff'; g.fillRect(1, 0, 2, 1); g.fillRect(0, 1, 4, 1); g.fillRect(1, 2, 2, 1); });
  mk('g60-strahl', 128, 160, g => { for (let y = 0; y < 160; y++) { const a = 0.16 * (1 - y / 160); g.fillStyle = `rgba(255,240,190,${a.toFixed(3)})`; const x = 86 - y * 0.42; g.fillRect(Math.round(x), y, 26, 1); g.fillStyle = `rgba(255,240,190,${(a * 0.6).toFixed(3)})`; g.fillRect(Math.round(x) + 34, y, 9, 1); } });
}
function bauen(sc) {
  texturen(sc); const g = sc.g60x = { spur: 0, laub: [], str: [], t: 0, baum: (sc.allObjects || []).filter(o => /^(tree|palme|pinie)$/.test(o.k)).map(o => ({ x: o.px != null ? o.px : o.x * T, y: o.py != null ? o.py : o.y * T })) };
  for (let i = 0; i < 3; i++) g.str.push(sc.add.image(0, 0, 'g60-strahl').setOrigin(0.5, 0).setDepth(8040).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0).setScrollFactor(1));
  g.sp = null; sc.events.once('shutdown', () => { sc.g60x = null; });
}
function takt(sc, t, dt) {
  const g = sc.g60x, p = sc.player; if (!g || !p) return; const v = sc.cameras.main.worldView, z = LX.V48 ? LX.V48.tageszeit() : 'tag', w = LX.Welt48 && LX.Welt48.an() && LX.V48 ? LX.V48.wetter() : 'sonne', ruhig = V60.ruhig();
  // Sonnenstrahlen
  const son = !ruhig && w === 'sonne' && (z === 'morgen' || z === 'tag') ? (z === 'morgen' ? 1 : 0.55) : 0; g.str.forEach((s, i) => { const a = son * (0.55 + 0.45 * Math.sin(t / 2600 + i * 2.1)); s.setAlpha(s.alpha + (a - s.alpha) * Math.min(1, dt / 600)); s.setPosition(v.x + v.width * (0.16 + i * 0.34) + Math.sin(t / 5200 + i) * 14, v.y - 6).setScale(1.15, v.height / 150); });
  // Fußspuren im Sand, Spritzer im Regen
  const b = p.body, lauf = b && Math.hypot(b.velocity.x, b.velocity.y); if (lauf > 20 && !ruhig) { g.spur -= dt * lauf / 88; if (g.spur <= 0) { g.spur = 190; const u = LX.Klang60 && LX.Klang60.boden ? LX.Klang60.boden(sc) : ''; if (u === 'sand') { const s = sc.add.image(Math.round(p.x), Math.round(p.y - 1), 'g60-spur').setDepth(0.9).setFlipX(!!(g.f ^= 1)); if (Math.abs(b.velocity.x) > Math.abs(b.velocity.y)) s.setAngle(90); sc.tweens.add({ targets: s, alpha: 0, delay: 2600, duration: 1800, onComplete: () => s.destroy() }); }
    if (w === 'regen' && u !== 'gras') [-3, 3].forEach(k => { const s = sc.add.rectangle(p.x + k, p.y - 1, 1.5, 1.5, 0xd8ecff).setDepth(p.y + 1); sc.tweens.add({ targets: s, x: s.x + k * 1.6, y: s.y - 5, duration: 130, yoyo: true, onComplete: () => s.destroy() }); }); } }
  // fallende Blätter unter Bäumen
  g.t -= dt; if (g.t <= 0 && !ruhig) { g.t = 900 + R() * 1600; const l = g.baum.filter(q => q.x > v.x && q.x < v.right && q.y > v.y && q.y < v.bottom); if (l.length) { const q = l[Math.floor(R() * l.length)], s = sc.add.image(q.x + (R() * 30 - 15), q.y - 30 - R() * 14, 'g60-blatt').setDepth(q.y + 2).setTint([0x8fd060, 0xc8d450, 0xe8b040][Math.floor(R() * 3)]), y1 = q.y + 2 + R() * 8, x0 = s.x; sc.tweens.add({ targets: s, y: y1, duration: 2300 + R() * 900, onUpdate: tw => { s.x = x0 + Math.sin(tw.progress * 9) * 6 + tw.progress * 8; }, onComplete: () => sc.tweens.add({ targets: s, alpha: 0, delay: 900, duration: 700, onComplete: () => s.destroy() }) }); } }
  // Spiegelbild am Teich: Figur steht knapp oberhalb des Wassers
  const P = sc.pondInfo; if (P) { const nah = p.x > P.x + 6 && p.x < P.x + P.w - 6 && p.y < P.y + 12 && p.y > P.y - 14; if (nah) { if (!g.sp) g.sp = sc.add.image(0, 0, p.texture.key, 0).setOrigin(0.5, 0).setDepth(0.62).setFlipY(true).setTint(0x9fd0ea); const y0 = P.y + 7; g.sp.setVisible(true).setTexture(p.texture.key, p.frame.name).setPosition(Math.round(p.x + Math.sin(t / 300) * 0.8), y0).setAlpha(0.42).setCrop(0, 0, 32, 32); } else if (g.sp) g.sp.setVisible(false); }
}
[SZ.WorldScene.prototype, SZ.GebietScene.prototype].forEach(P => { const c0 = P.create, u0 = P.update; P.create = function () { this.g60x = null; return c0.apply(this, arguments); }; P.update = function (t, dt) { u0.apply(this, arguments); sicher('Grafik', () => { if (!this.g60x) bauen(this); takt(this, t, dt); }); }; });
LX.Grafik60 = { version: '6.0' };
})();
