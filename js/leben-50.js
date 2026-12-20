/* =====================================================================
   lexiGÓ 5.0 – Mehr Leben in der Welt (LX.Leben50)
   Draußen: tagsüber treiben Pollen und Pusteblumen-Schirmchen durchs Bild, abends und nachts tanzen Glühwürmchen.
   Laternen, Steinlaternen und Lagerfeuer leuchten abends und nachts warm (mit leichtem Flackern).
   Auf Teichen blitzen kleine Lichtreflexe. Beim Laufen wirbelt Pedro draußen etwas Staub auf.
   Im eigenen Zimmer: nachts wird es dunkler, Lampen, Lavalampe, Lichterkette, Kamin und Fernseher leuchten.
   Alles leicht und sparsam (wenige Teilchen, nur im Kamerabild). Schalter: #aus-leben50
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, SZ = LX.Szenen, C = LX.Content; if (!V50 || !SZ || !C || V50.aus('leben50')) return;
const ruhig = () => !!(LX.V46 && LX.V46.ruhig && LX.V46.ruhig());
const zeit = () => (LX.V48 ? LX.V48.tageszeit() : 'tag');
const lichtAn = () => !(LX.Welt48 && LX.Welt48.an && !LX.Welt48.an());
function texturen(sc) {
  const tx = sc.textures;
  if (!tx.exists('l50-glow')) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,120,0.85)'); gr.addColorStop(0.35, 'rgba(255,190,90,0.35)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); tx.addCanvas('l50-glow', c); }
  if (!tx.exists('l50-fly')) { const c = document.createElement('canvas'); c.width = c.height = 9; const g = c.getContext('2d'), gr = g.createRadialGradient(4.5, 4.5, 0, 4.5, 4.5, 4.5); gr.addColorStop(0, 'rgba(240,255,170,1)'); gr.addColorStop(0.4, 'rgba(200,255,120,0.6)'); gr.addColorStop(1, 'rgba(180,255,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 9, 9); tx.addCanvas('l50-fly', c); }
  if (!tx.exists('l50-pollen')) { const c = document.createElement('canvas'); c.width = 5; c.height = 5; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(2, 0, 1, 5); g.fillRect(0, 2, 5, 1); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(1, 1, 1, 1); g.fillRect(3, 3, 1, 1); g.fillRect(3, 1, 1, 1); g.fillRect(1, 3, 1, 1); tx.addCanvas('l50-pollen', c); }
  if (!tx.exists('l50-glint')) { const c = document.createElement('canvas'); c.width = 5; c.height = 5; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(2, 0, 1, 5); g.fillRect(0, 2, 5, 1); tx.addCanvas('l50-glint', c); }
  if (!tx.exists('l50-vogel')) { const c = document.createElement('canvas'); c.width = 14; c.height = 5; const g = c.getContext('2d'); g.fillStyle = '#2a2a35'; [[0, 0], [1, 1], [2, 2], [3, 2], [4, 1], [5, 2], [6, 2]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); [[7, 3], [8, 3], [9, 4], [10, 4], [11, 3], [12, 4], [13, 4]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); const t = tx.addCanvas('l50-vogel', c); t.add(0, 0, 0, 0, 7, 5); t.add(1, 0, 7, 0, 7, 5); }
  if (!tx.exists('l50-ring')) { const c = document.createElement('canvas'); c.width = 9; c.height = 5; const g = c.getContext('2d'); g.fillStyle = 'rgba(220,235,255,0.9)'; g.fillRect(2, 0, 5, 1); g.fillRect(2, 4, 5, 1); g.fillRect(0, 1, 2, 3); g.fillRect(7, 1, 2, 3); tx.addCanvas('l50-ring', c); }
  if (!tx.exists('l50-staub')) { const c = document.createElement('canvas'); c.width = 4; c.height = 3; const g = c.getContext('2d'); g.fillStyle = 'rgba(220,200,160,0.9)'; g.fillRect(1, 0, 2, 3); g.fillRect(0, 1, 4, 1); tx.addCanvas('l50-staub', c); }
}
// Lichtquellen aus den Bildern der Szene suchen
const LICHT = { misc: ['lantern'], deko: ['laterne2', 'steinlaterne'], g29: ['feuer0', 'feuer1'] };
function lichter(sc) {
  const out = []; sc.children.list.forEach(o => { if (!o.texture || !o.frame || o.type !== 'Image' && o.type !== 'Sprite') return; const k = o.texture.key, f = o.frame.name;
    const feuer = /feuer/.test(String(f)); if ((LICHT[k] && LICHT[k].includes(f)) || (feuer && /^g29|29/.test(k)) || feuer) out.push({ o, feuer, oben: feuer ? 6 : Math.max(8, (o.displayHeight || o.height) - 6) }); });
  return out;
}
function draussenBauen(sc) {
  if (sc.l50) return; texturen(sc); const L = sc.l50 = { flies: [], pollen: [], glow: [], glint: [], staub: [], t: 0, wasser: [] };
  for (let i = 0; i < 16; i++) { const s = sc.add.image(0, 0, 'l50-fly').setDepth(8100).setBlendMode(Phaser.BlendModes.ADD).setVisible(false); L.flies.push({ s, ph: Math.random() * 6.3, v: 0.4 + Math.random() * 0.5, x: 0, y: 0, init: false }); }
  for (let i = 0; i < 10; i++) { const s = sc.add.image(0, 0, 'l50-pollen').setDepth(8100).setAlpha(0.5).setVisible(false); L.pollen.push({ s, ph: Math.random() * 6.3, x: 0, y: 0, init: false, vx: 6 + Math.random() * 8, vy: 2 + Math.random() * 4 }); }
  lichter(sc).forEach(l => { const g = sc.add.image(l.o.x, l.o.y - l.oben, 'l50-glow').setDepth(8050).setBlendMode(Phaser.BlendModes.ADD).setScale(l.feuer ? 1.3 : 0.75).setVisible(false); L.glow.push({ g, l, ph: Math.random() * 6 }); });
  // Wasser: Teichflächen aus den Bodendaten
  const ground = sc.sceneKey === 'world' ? (C.map && C.map.ground) : (sc.G && sc.G.ground); (ground || []).filter(g => g.t === 'water').forEach(g => { const [x, y, w, h] = g.r; L.wasser.push({ x: x * 16 + 8, y: y * 16 + 8, w: w * 16 - 16, h: h * 16 - 16 }); });
  for (let i = 0; i < (L.wasser.length ? 7 : 0); i++) { const s = sc.add.image(0, 0, 'l50-glint').setDepth(1.2).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD); L.glint.push({ s, t: Math.random() * 3000 }); }
}
function draussenUpdate(sc, time, dt) {
  const L = sc.l50; if (!L) return; if (ruhig()) return; const z = zeit(), nacht = z === 'nacht', abend = z === 'abend', cam = sc.cameras.main, v = cam.worldView, an = lichtAn();
  const flyN = !an ? 0 : nacht ? 16 : abend ? 8 : 0, polN = !an || nacht ? 0 : z === 'tag' ? 10 : 5;
  L.flies.forEach((f, i) => { const zeig = i < flyN; f.s.setVisible(zeig); if (!zeig) { f.init = false; return; }
    if (!f.init || f.x < v.x - 30 || f.x > v.right + 30 || f.y < v.y - 30 || f.y > v.bottom + 30) { f.x = v.x + Math.random() * v.width; f.y = v.y + v.height * (0.35 + Math.random() * 0.6); f.init = true; }
    f.ph += dt * 0.001 * f.v; f.x += Math.cos(f.ph * 1.3) * 0.25; f.y += Math.sin(f.ph * 1.7) * 0.18; f.s.setPosition(Math.round(f.x), Math.round(f.y)).setAlpha(0.35 + 0.65 * Math.max(0, Math.sin(time / 420 + i * 1.7))); });
  L.pollen.forEach((p, i) => { const zeig = i < polN; p.s.setVisible(zeig); if (!zeig) { p.init = false; return; }
    if (!p.init || p.x > v.right + 10 || p.y > v.bottom + 10) { p.x = v.x - 10 + Math.random() * v.width * 0.6; p.y = v.y - 10 + Math.random() * v.height * 0.6; p.init = true; }
    p.ph += dt * 0.002; p.x += p.vx * dt / 1000; p.y += (p.vy + Math.sin(p.ph) * 6) * dt / 1000; p.s.setPosition(Math.round(p.x), Math.round(p.y)); });
  const leucht = an && (nacht || abend);
  L.glow.forEach(g => { g.g.setVisible(leucht && g.l.o.active); if (!leucht) return; const fl = g.l.feuer ? 0.75 + Math.sin(time / 90 + g.ph) * 0.12 + Math.random() * 0.08 : 0.82 + Math.sin(time / 700 + g.ph) * 0.06; g.g.setAlpha((nacht ? 0.5 : 0.3) * fl); });
  L.glint.forEach(gl => { gl.t -= dt; if (gl.t <= 0) { const w = L.wasser[Math.floor(Math.random() * L.wasser.length)]; gl.t = 1400 + Math.random() * 2600; gl.s.setPosition(Math.round(w.x + Math.random() * w.w), Math.round(w.y + Math.random() * w.h)); gl.a = 0; }
    gl.a = Math.min(1, (gl.a || 0) + dt / 300); gl.s.setAlpha(Math.sin(gl.a * Math.PI) * (nacht ? 0.5 : 0.85)); });
  // Vogelschwarm (tagsüber, ab und zu) mit Schatten am Boden
  if (!nacht && an) { L.vt = (L.vt == null ? 8000 + Math.random() * 12000 : L.vt) - dt;
    if (L.vt <= 0 && !L.voegel) { L.vt = 30000 + Math.random() * 30000; const rechts = Math.random() < 0.5, y0 = v.y + v.height * (0.15 + Math.random() * 0.4), n = 3 + Math.floor(Math.random() * 3);
      L.voegel = []; for (let i = 0; i < n; i++) { const s = sc.add.image(0, 0, 'l50-vogel', 0).setDepth(9100), sh = sc.add.image(0, 0, 'l50-vogel', 0).setDepth(2).setTint(0x000000).setAlpha(0.18); L.voegel.push({ s, sh, dx: (rechts ? -1 : 1) * (i * 9 + Math.random() * 4), dy: (i % 2 ? 6 : -4) + i * 3, ph: Math.random() * 6 }); }
      L.vx = rechts ? v.right + 30 : v.x - 30; L.vy = y0; L.vr = rechts ? -1 : 1; }
    if (L.voegel) { L.vx += L.vr * 42 * dt / 1000; L.vy -= 6 * dt / 1000; L.voegel.forEach(b => { b.ph += dt / 120; const f = Math.sin(b.ph) > 0 ? 0 : 1; b.s.setFrame(f).setFlipX(L.vr > 0).setPosition(Math.round(L.vx + b.dx), Math.round(L.vy + b.dy)); b.sh.setFrame(f).setFlipX(L.vr > 0).setPosition(Math.round(L.vx + b.dx + 10), Math.round(L.vy + b.dy + 46)); });
      if (L.vx < v.x - 80 || L.vx > v.right + 80) { L.voegel.forEach(b => { b.s.destroy(); b.sh.destroy(); }); L.voegel = null; } } }
  // Regentropfen-Ringe auf dem Boden
  if (an && LX.V48 && LX.V48.wetter() === 'regen') { L.rt = (L.rt || 0) - dt; if (L.rt <= 0) { L.rt = 90; const s = sc.add.image(Math.round(v.x + Math.random() * v.width), Math.round(v.y + Math.random() * v.height), 'l50-ring').setDepth(1.6).setAlpha(0.7).setScale(0.4); sc.tweens.add({ targets: s, scale: 1.2, alpha: 0, duration: 420, onComplete: () => s.destroy() }); } }
  // Leute im Bild zeigen ab und zu ein kleines Gefühl (Musik, Lächeln, Sonne; nachts müde)
  L.nt = (L.nt == null ? 5000 : L.nt) - dt;
  if (L.nt <= 0) { L.nt = 6000 + Math.random() * 7000; const sicht = (sc.npcs || []).filter(n => n.sprite && n.sprite.active && !n.talking && !n.sprite._emote && n.sprite.x > v.x && n.sprite.x < v.right && n.sprite.y > v.y && n.sprite.y < v.bottom && !(n.qicon && n.qicon.visible) && !n.icon);
    if (sicht.length && sc.emote) { const n = sicht[Math.floor(Math.random() * sicht.length)], E = nacht ? ['zzz', 'note', 'smile'] : ['note', 'smile', 'sonne', 'herz', 'winken']; sc.emote(n.sprite, E[Math.floor(Math.random() * E.length)], 1500); } }
  // Staub beim Laufen
  const p = sc.player; if (p && p.body && (Math.abs(p.body.velocity.x) + Math.abs(p.body.velocity.y)) > 40) { L.t -= dt; if (L.t <= 0) { L.t = 240; const s = sc.add.image(p.x + (Math.random() * 6 - 3), p.y - 1, 'l50-staub').setDepth(p.y - 1).setAlpha(0.55); sc.tweens.add({ targets: s, y: s.y - 4, x: s.x + (Math.random() * 6 - 3), alpha: 0, scale: 1.6, duration: 520, onComplete: () => s.destroy() }); } }
}
const WP = SZ.WorldScene.prototype, wu = WP.update, wc = WP.create;
WP.create = function () { this.l50 = null; return wc.apply(this, arguments); };
WP.update = function (time, dt) { wu.apply(this, arguments); V50.sicher('Leben Dorf', () => { if (!this.l50) draussenBauen(this); draussenUpdate(this, time, dt); }); };
const GP = SZ.GebietScene.prototype, gc = GP.create, gu = GP.update;
GP.create = function () { this.l50 = null; return gc.apply(this, arguments); };
GP.update = function (time, dt) { gu.apply(this, arguments); V50.sicher('Leben Gebiet', () => { if (!this.l50) draussenBauen(this); draussenUpdate(this, time, dt); }); };

/* ---------- Eigenes Zimmer bei Nacht ---------- */
const LAMPEN = { lampara: [0.5, 12, 1.1], lampara_lava: [0.5, 14, 0.8], farol: [0.5, 20, 0.9], guirnalda: [0.5, 8, 1.4], chimenea: [0.5, 14, 1.6], tele: [0.5, 16, 0.9], consola: [0.5, 16, 0.9], acuario: [0.5, 14, 0.8], ordenador: [0.5, 14, 0.7] };
const Z = LX.Zimmer50;
if (Z) {
  const bauen0 = Z.bauen; Z.bauen = function (sc) { const r = bauen0.apply(this, arguments); V50.sicher('Zimmerlicht', () => {
    const S = sc.z50; if (!S) return; texturen(sc); const z = zeit(), dunkel = z === 'nacht' ? 0.3 : z === 'abend' ? 0.14 : 0;
    if (S.nachtEbene) { S.nachtEbene.destroy(); S.nachtEbene = null; }
    if (dunkel) S.nachtEbene = sc.add.rectangle(0, 0, sc.W, sc.H, 0x0c1240, dunkel).setOrigin(0).setDepth(8700);
    if (!dunkel) return;
    S.teile.forEach(t => { const L = LAMPEN[t.m.id]; if (!L) return; const top = t.s.y - (t.s.displayHeight || t.s.height) * (t.def.art === 'w' ? 0.5 : 1) + L[1];
      const g = sc.add.image(t.s.x, t.def.art === 'w' ? t.s.y - t.s.displayHeight / 2 : top, 'l50-glow').setDepth(8750).setBlendMode(Phaser.BlendModes.ADD).setScale(L[2]).setAlpha(z === 'nacht' ? 0.95 : 0.6);
      t.extra.push(g); sc.tweens.add({ targets: g, alpha: g.alpha * 0.82, duration: 900 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
  }); return r; };
}
LX.Leben50 = { lichter };
})();
