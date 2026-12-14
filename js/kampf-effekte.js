/* =====================================================================
   LX.Kampfeffekte (neu in 2.6, Teil 7) – die übrigen Kampfanimationen neben den Attacken:
     besiegt   Treffer-Blitz, Schütteln, Fall mit Staub, dann Funken, die aufsteigen (statt nur zu verblassen)
     aus / ein Wechsel im Teamkampf: Lichtsäule und Funken beim Abgang, Bodenring, Staub und Funken beim Auftritt
     heilen    aufsteigende Lichtpunkte und grüner Bodenring (Heil-Effekte)
     atmen     im Ruhezustand hebt und senkt sich jedes Monster um einen Bildpunkt (kein Skalieren – Größe bleibt gleich)
   Alles aus Pixel-Quadraten und den Sprites aus fx-muster.js; alle Objekte werden in scene._ke gemerkt und beim Ende der Szene entfernt.
   Läuft nur bei lernlogik.darstellung.schalter.attacken; Fehler fallen auf die Animationen aus 2.5 zurück (Darstellung.sicher).
   ===================================================================== */
(function () {
const FX = LX.FX, hx = FX.hexInt;
const reg = (scene, o) => { (scene._ke || (scene._ke = new Set())).add(o); o.once('destroy', () => { if (scene._ke) scene._ke.delete(o); }); return o; };
function weg(scene) { if (scene._ke) { scene._ke.forEach(o => { try { o.destroy(); } catch (e) {} }); scene._ke.clear(); } }
const S = scene => Math.max(1, Math.round((scene.L && scene.L.s) || 2));
function px(scene) { if (LX.Arena && LX.Arena.pxKey) LX.Arena.pxKey(scene); return 'lx-px'; }

// ein Pixel-Quadrat, das sich bewegt und vergeht
function funke(scene, x, y, o) {
  const s = S(scene), gr = Math.max(1, o.gr || 1);
  const bau = (col, g, d) => { const im = reg(scene, scene.add.image(Math.round(x), Math.round(y), px(scene)).setScale(g * s).setTint(col == null ? 0xffffff : col).setDepth(d).setVisible(false)); if (o.add) im.setBlendMode(1);
    scene.tweens.add({ targets: im, x: Math.round(x + (o.dx || 0)), y: Math.round(y + (o.dy == null ? -30 : o.dy)), alpha: { from: 1, to: 0 }, scaleX: Math.max(1, g - (o.schrumpf || 0)) * s, scaleY: Math.max(1, g - (o.schrumpf || 0)) * s, duration: o.dauer || 600, delay: o.delay || 0, ease: o.e || 'Sine.easeOut',
      onStart: () => { if (im.active) im.setVisible(true); }, onComplete: () => im.destroy() }); return im; };
  if (o.rand != null) bau(o.rand, gr + 2, (o.d || 8.5) - 0.01);   // dunkler Rand, damit helle Funken auf hellem Boden lesbar bleiben
  return bau(o.col, gr, o.d || 8.5);
}
// Sprite-Streifen (aus fx-muster.js) einmal abspielen
function streifen(scene, name, par, x, y, o) {
  o = o || {}; const k = FX.stripKey(scene, name, par), r = k.r, s = S(scene);
  const im = reg(scene, scene.add.image(Math.round(x), Math.round(y), k.key, 0).setOrigin(r.ox / r.fw, r.oy / r.fh).setScale(s * (o.sc || 1)).setDepth(o.d || 8.4).setVisible(false));
  if (o.add) im.setBlendMode(1); if (o.fx) im.setFlipX(true);
  scene.tweens.addCounter({ from: 0, to: r.n - 0.001, duration: o.dauer || 400, delay: o.delay || 0, onUpdate: c => { if (im.active) im.setFrame(Math.min(r.n - 1, Math.floor(c.getValue()))); } });
  scene.tweens.add({ targets: im, alpha: { from: 1, to: o.aus == null ? 0 : o.aus }, scaleX: s * (o.sc1 || o.sc || 1), scaleY: s * (o.sc1 || o.sc || 1), y: Math.round(y + (o.dy || 0)), duration: o.dauer || 400, delay: o.delay || 0, ease: o.e || 'Sine.easeOut', onStart: () => { if (im.active) im.setVisible(true); }, onComplete: () => im.destroy() });
  return im;
}
const staub = (scene, x, y, delay, r) => streifen(scene, 'rauch', { pal: ['#a39478', '#cdbf9e', '#efe6cc'], r: r || 12 }, x, y, { delay, dauer: 460, sc: 0.8, sc1: 1.3, d: 2.9 });

/* ---------- Besiegt ---------- */
function besiegt(scene, sprite, info, endAlpha, onDone) {
  if (!sprite || !sprite.active) return null;
  const s = S(scene), AA = LX.AngriffAnim, A = LX.Art, P = info ? AA.profil(info.art, info.stufe) : null, col = hx((P && P.farbe) || '#ffd23f');
  let key = null; if (info) { key = A.angriffKey(scene, info.art, info.stufe, info.korrupt); if (sprite.anims) sprite.anims.stop(); sprite.setTexture(key, 'blitz'); }
  const fr = f => { if (key && sprite.active) sprite.setFrame(f); };
  const x0 = sprite.x, y0 = sprite.y, bw = (sprite.width || 80) * (sprite.scaleX || s) * 0.5, bh = (sprite.height || 80) * (sprite.scaleY || s) * 0.8;
  const sch = sprite === scene.ally ? scene.schAlly : sprite === scene.foe ? scene.schFoe : null, ende = endAlpha == null ? 0 : endAlpha, weg0 = ende <= 0.05;
  const t = (ms, f) => scene.time.delayedCall(ms, () => { if (sprite.active) f(); });
  if (sprite.setTintFill) sprite.setTintFill(0xffffff);                                                   // 1 Treffer-Blitz
  t(80, () => { sprite.clearTint(); fr('rueck'); });
  scene.tweens.add({ targets: sprite, x: { from: x0 - 2 * s, to: x0 + 2 * s }, duration: 55, yoyo: true, repeat: 4, onComplete: () => { if (sprite.active) sprite.x = x0; } });   // 2 Schütteln
  for (let k = 0; k < 6; k++) funke(scene, x0 + (Math.random() - 0.5) * bw, y0 - bh * (0.3 + Math.random() * 0.5), { col: k % 2 ? 0xffffff : col, gr: 2, dx: (Math.random() - 0.5) * 36 * s, dy: -(8 + Math.random() * 14) * s, dauer: 360, delay: 40 });
  t(340, () => { fr('platt1'); sprite.setTint(0xc9c4d6); staub(scene, x0 - bw * 0.35, y0 - 3 * s, 0, 10); staub(scene, x0 + bw * 0.35, y0 - 3 * s, 40, 9); });   // 3 Fall
  t(440, () => { fr('platt2'); sprite.setTint(0xa29eb8); sprite.setAlpha(Math.max(ende, 0.8)); });
  if (sch) scene.tweens.add({ targets: sch, alpha: weg0 ? 0 : 0.5, duration: 600, delay: 440 });
  if (weg0) {   // 4 Gegner: Funken steigen auf, das Monster löst sich auf
    t(560, () => { for (let k = 0; k < 30; k++) funke(scene, x0 + (Math.random() - 0.5) * bw * 1.3, y0 - Math.random() * bh * 0.5, { col: k % 3 === 0 ? 0xffffff : col, rand: 0x3a2f5a, gr: 3 + (k % 3 === 0 ? 1 : 0), dx: (Math.random() - 0.5) * 14 * s, dy: -(26 + Math.random() * 50) * s, dauer: 600 + Math.random() * 360, delay: k * 16, schrumpf: 2 });
      for (let k = 0; k < 4; k++) streifen(scene, 'funkel', { col: '#fff6c8', r: 5 }, x0 + (k - 1.5) * bw * 0.45, y0 - bh * (0.3 + 0.12 * k), { dauer: 520, delay: 80 + k * 110, dy: -16 * s, d: 8.6 }); });
    scene.tweens.add({ targets: sprite, alpha: 0, duration: 420, delay: 560, ease: 'Sine.easeIn' });
  } else {   // 4 eigenes Monster: bleibt liegen, einzelne Sterne kreisen kurz
    t(560, () => { for (let k = 0; k < 4; k++) funke(scene, x0 + (k - 1.5) * 8 * s, y0 - bh * 0.5, { col: 0xffe28a, gr: 2, dx: (k % 2 ? 1 : -1) * 6 * s, dy: -14 * s, dauer: 700, delay: k * 90 }); });
    scene.tweens.add({ targets: sprite, alpha: ende, duration: 400, delay: 600 });
  }
  const T = weg0 ? 1000 : 900; if (onDone) scene.time.delayedCall(T, onDone);
  return [{ t: T }];
}

/* ---------- Wechsel (Teamkampf) ---------- */
function aus(scene, sp, farbe) {
  if (!sp || !sp.active) return; const s = S(scene), col = farbe == null ? 0xffffff : farbe, bw = (sp.width || 80) * (sp.scaleX || s) * 0.45, bh = (sp.height || 80) * (sp.scaleY || s);
  if (sp.setTintFill) { sp.setTintFill(0xffffff); }
  [[1.0, 0.2], [0.62, 0.32], [0.26, 0.6]].forEach(([f, a], i) => {   // Lichtsäule in drei Stufen, wird schmal und vergeht
    const sa = reg(scene, scene.add.image(Math.round(sp.x), Math.round(sp.y), px(scene)).setOrigin(0.5, 1).setDisplaySize(Math.max(s, Math.round(bw * 1.6 * f / s) * s), Math.round(bh * 1.35 / s) * s).setTint(i === 2 ? 0xffffff : 0xffe9a8).setAlpha(a).setDepth(8.4));
    scene.tweens.add({ targets: sa, scaleX: s, alpha: 0, duration: 260 + i * 60, ease: 'Sine.easeIn', onComplete: () => sa.destroy() }); });
  for (let k = 0; k < 10; k++) funke(scene, sp.x + (Math.random() - 0.5) * bw * 1.6, sp.y - Math.random() * bh * 0.5, { col: k % 2 ? 0xffffff : col, rand: 0x6a5a3a, gr: 2, dy: -(18 + Math.random() * 30) * s, dx: (Math.random() - 0.5) * 8 * s, dauer: 380 + Math.random() * 200, delay: k * 12, schrumpf: 1 });
}
function ein(scene, sp, farbe) {
  if (!sp || !sp.active) return; const s = S(scene), col = farbe == null ? 0xffd23f : farbe, bw = (sp.width || 80) * (sp.scaleX || s) * 0.45, bh = (sp.height || 80) * (sp.scaleY || s);
  streifen(scene, 'ring', { col: '#ffd23f', r: 30, squash: 0.45, th: 3, umriss: true }, sp.x, sp.y - 2 * s, { dauer: 420, d: 2.9, sc: 1 });
  staub(scene, sp.x - bw * 0.5, sp.y - 2 * s, 120, 11); staub(scene, sp.x + bw * 0.5, sp.y - 2 * s, 150, 10);
  if (sp.setTintFill) { sp.setTintFill(0xffffff); scene.time.delayedCall(110, () => { if (sp.active) sp.clearTint(); }); }
  for (let k = 0; k < 12; k++) funke(scene, sp.x + (Math.random() - 0.5) * bw * 1.4, sp.y - 2 * s, { col: k % 3 === 0 ? 0xffffff : col, rand: 0x7a5a1a, gr: 2, dy: -(14 + Math.random() * bh * 0.4 / s) * s, dx: (Math.random() - 0.5) * 10 * s, dauer: 420 + Math.random() * 260, delay: 80 + k * 20, add: false, schrumpf: 1 });
}

/* ---------- Heilen ---------- */
function heilen(scene, wer) {
  const sp = wer === 'ally' ? scene.ally : scene.foe; if (!sp || !sp.active) return false; const s = S(scene), bw = (sp.width || 80) * (sp.scaleX || s) * 0.5, bh = (sp.height || 80) * (sp.scaleY || s) * 0.9;
  streifen(scene, 'ring', { col: '#6fd88a', r: 34, squash: 0.45, th: 3, umriss: true }, sp.x, sp.y - 2 * s, { dauer: 620, d: 2.9 });
  streifen(scene, 'ring', { col: '#b8f0a8', r: 24, squash: 0.45, th: 2, umriss: true }, sp.x, sp.y - 2 * s, { dauer: 520, delay: 120, d: 2.9 });
  for (let k = 0; k < 18; k++) funke(scene, sp.x + (Math.random() - 0.5) * bw * 1.6, sp.y - Math.random() * bh * 0.4, { col: [0x6fd88a, 0xb8f0a8, 0xffffff][k % 3], rand: 0x1f6a3a, gr: k % 3 === 2 ? 3 : 2, dy: -(24 + Math.random() * 40) * s, dx: (Math.random() - 0.5) * 8 * s, dauer: 700 + Math.random() * 360, delay: k * 36, schrumpf: 1 });
  for (let k = 0; k < 8; k++) streifen(scene, 'funkel', { col: k % 2 ? '#4fc35a' : '#9fe8a8', r: 6 + (k % 3), umriss: true }, sp.x + (Math.random() - 0.5) * bw * 1.5, sp.y - bh * (0.15 + Math.random() * 0.4), { dauer: 760, delay: 60 + k * 70, dy: -(22 + Math.random() * 24) * s, d: 8.6 });
  return true;
}

/* ---------- Atmen im Ruhezustand: ein Bildpunkt hoch, ein Bildpunkt runter ---------- */
function atmen(scene, time) {
  if (scene.angriff || scene._keAtmenAus) return; const s = S(scene);
  [['foe', 'foeHome', 0], ['ally', 'allyHome', 1.7]].forEach(([n, hn, ph]) => {
    const sp = scene[n], h = scene[hn]; if (!sp || !sp.active || !h || sp.alpha < 0.9) return; if (scene.tweens.getTweensOf(sp).length) return;
    const ziel = h.y - (Math.sin(time / 640 + ph) > 0.5 ? s : 0); if (Math.abs(sp.y - h.y) <= s + 0.5 && sp.y !== ziel) sp.y = ziel;
  });
}
/* ---------- Schilder (DOM): kurz zucken und blinken, wenn das Monster getroffen oder geheilt wird ---------- */
function platte(wer, klasse) {
  try { const el = document.querySelector('.battle .' + (wer === 'ally' ? 'bt-ally' : 'bt-enemy')); if (!el) return; const k = klasse || 'treffer'; el.classList.remove(k); void el.offsetWidth; el.classList.add(k); setTimeout(() => el.classList.remove(k), 700); } catch (e) {}
}
/* ---------- Auftritt zu Beginn: der Gegner springt mit Staub und Bodenring in die Arena ---------- */
function intro(scene) {
  try { const els = ['bt-enemy', 'bt-ally', 'bt-panel'].map(k => document.querySelector('.battle .' + k)).filter(Boolean); els.forEach(e => { e.classList.remove('auftritt'); void e.offsetWidth; e.classList.add('auftritt'); }); setTimeout(() => els.forEach(e => e.classList.remove('auftritt')), 800); } catch (e) {}
  const sp = scene.foe, h = scene.foeHome; if (!sp || !sp.active || !h) return; const s = S(scene);
  sp.setAlpha(0); sp.y = h.y - 4 * s;
  scene.tweens.add({ targets: sp, alpha: 1, y: h.y, duration: 340, ease: 'Bounce.easeOut' });
  scene.time.delayedCall(80, () => { if (sp.active) ein(scene, sp, 0xffd23f); });
}
LX.Kampfeffekte = { besiegt, aus, ein, heilen, atmen, weg, funke, streifen, platte, intro };
})();
