/* =====================================================================
   lexiGÓ 4.1 · Granja und Campolindo: Leben (LX.Gr.leben)
   Gänse, Ziegen und Tauben (eigene kleine Tier-Engine, Blick nach links, gespiegelt nach rechts), Wolkenschatten über den Feldern,
   Rauch aus dem Schornstein, Wimpelketten über der Plaza. Verdrahtet über LX.U2.nachher (nur für Gebiete mit u3: true).
   Mit #aus-u3 gar nicht erst geladen. Zeichnungen: js/granja-41.js (außen), js/granja-41b.js (Räume).
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
if ((LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''))) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, sh = (h, a) => A.shade(h, a), tp = v => v * 16, OUT = '#2a1a14';
const Gr = LX.Gr = LX.Gr || {};
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Zeichnungen: Gans, Ziege, Taube (Blick nach links) ---------- */
const ARTEN = { gans: { w: 24, h: 20, n: 4 }, ziege: { w: 28, h: 24, n: 4 }, taube: { w: 14, h: 11, n: 5 } };
const MALEN = {
  gans(r, p, E, k) { const H = 19, W = '#f6f4ee', S = '#d4d2c8', O = '#f0902a', lauf = k === 1;
    r(11 + (lauf ? 1 : 0), H - 4, 1, 4, O); r(15 - (lauf ? 1 : 0), H - 4, 1, 4, O); r(10 + (lauf ? 1 : 0), H - 1, 3, 1, O); r(14 - (lauf ? 1 : 0), H - 1, 3, 1, O);
    E(14, H - 8, 8, 5, W); E(12, H - 7, 5, 3, S); r(20, H - 12, 4, 3, W); r(22, H - 13, 2, 2, W); E(16, H - 10, 4, 2, '#fffffe');
    if (k === 2) { r(7, H - 10, 3, 6, W); E(5, H - 3, 3, 2.4, W); r(1, H - 3, 3, 1, O); r(1, H - 2, 2, 1, '#c8701a'); p(4, H - 4, '#1a1a1a'); }
    else { const up = k === 3 ? 1 : 0; r(6, H - 17 - up, 3, 11 + up, W); r(5, H - 17 - up, 2, 2, W); E(5.5, H - 17 - up, 2.6, 2.2, W); r(1, H - 17 - up, 3, 1, O); r(1, H - 16 - up + (k === 3 ? 1 : 0), 3, 1, '#c8701a'); p(4, H - 18 - up, '#1a1a1a'); if (k === 3) { r(11, H - 14, 6, 1, S); r(9, H - 13, 2, 1, S); } } },
  ziege(r, p, E, k) { const H = 23, F = '#efe6d2', FS = '#cfc2a4', D = '#6a5a48', lauf = k === 1, gras = k === 2;
    [[9, 0], [12, 1], [19, 1], [22, 0]].forEach(([x, ph]) => { const lift = lauf && ph ? 1 : 0; r(x, H - 8, 2, 8 - lift, FS); r(x, H - 1 - lift, 2, 1, D); });
    E(16, H - 11, 9, 5, F); E(15, H - 13, 7, 3, '#fffaee'); E(18, H - 9, 6, 2.4, FS); r(24, H - 14, 2, 3, F); r(25, H - 16, 1, 3, FS);
    if (gras) { r(7, H - 13, 4, 7, F); E(5, H - 5, 3.6, 3, F); r(1, H - 4, 3, 2, FS); p(3, H - 5, '#1a1a1a'); r(0, H - 2, 3, 1, '#5fae4c'); r(5, H - 9, 2, 3, D); r(3, H - 8, 1, 3, '#cfc2a4'); }
    else { r(7, H - 17, 4, 9, F); E(6, H - 19, 4, 3, F); r(1, H - 19, 4, 3, FS); p(2, H - 19, '#1a1a1a'); p(4, H - 21, '#1a1a1a'); r(5, H - 24 + 2, 1, 3, D); r(7, H - 23 + 2, 1, 4, D); r(8, H - 24 + 3, 2, 1, D); r(8, H - 18, 2, 2, FS); r(11, H - 20, 2, 3, F); if (k === 3) { r(1, H - 17, 3, 1, '#a8524a'); } r(5, H - 14, 1, 4, '#fffaee'); r(5, H - 11, 1, 1, '#e8d8b8'); } },
  taube(r, p, E, k) { const H = 10, G = '#8a94a8', GD = '#5a6478', GL = '#b8c2d6', Gn = '#4a8a8a', lauf = k === 1;
    if (k < 3) { r(5 + (lauf ? 1 : 0), H - 2, 1, 2, '#e07a5a'); r(8 - (lauf ? 1 : 0), H - 2, 1, 2, '#e07a5a'); E(8, H - 4, 4.4, 2.6, G); E(7, H - 5, 3, 1.6, GL); r(10, H - 5, 4, 2, GD); r(12, H - 4, 2, 1, GD);
      if (k === 2) { E(3, H - 3, 1.8, 1.8, GD); p(2, H - 3, '#1a1a1a'); r(0, H - 2, 2, 1, '#e8b890'); r(3, H - 6, 3, 2, Gn); } else { r(3, H - 8, 3, 4, Gn); E(3, H - 8, 2, 2, GD); p(2, H - 8, '#f0a040'); r(0, H - 8, 2, 1, '#e8b890'); } }
    else { const up = k === 3; E(7, H - 4, 3.6, 2, G); r(10, H - 4, 4, 1, GD); E(4, H - 5, 1.8, 1.6, GD); r(1, H - 5, 2, 1, '#e8b890'); if (up) { r(5, H - 10, 5, 5, GL); r(6, H - 11, 3, 2, GL); r(6, H - 8, 4, 3, G); } else { r(4, H - 2, 6, 2, GL); r(6, H - 1, 5, 2, G); } } }
};
function zeichnen(art) { const D = ARTEN[art], { c, g } = cv(D.w * D.n, D.h); for (let k = 0; k < D.n; k++) { const o = k * D.w, P = pen(g, o, 0), E = (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col, o, 0); MALEN[art](P.r, P.p, E, k); } outline(g, 0, 0, D.w * D.n, D.h, OUT); return c; }
Gr.tierBild = zeichnen;
function textur(scene, art) { const key = 'u3gt-' + art; if (!scene.textures.exists(key)) { const D = ARTEN[art], t = scene.textures.addCanvas(key, zeichnen(art)); for (let k = 0; k < D.n; k++) t.add(k, 0, k * D.w, 0, D.w, D.h); } return key; }

/* ---------- kleine Tier-Engine ---------- */
class Tier {
  constructor(scene, art, x, y, r, o) { this.scene = scene; this.art = art; this.D = ARTEN[art]; this.r = r; o = o || {}; this.speed = o.speed || 14; this.flucht = o.flucht || 0; this.fliegt = !!o.fliegt;
    this.s = scene.add.sprite(x, y, textur(scene, art), 0).setOrigin(0.5, 1).setDepth(y); this.sh = scene.add.image(x, y - 1, 'misc', 'shadow').setDepth(1).setScale(this.D.w / 18, 1).setAlpha(0.8);
    this.st = 'ruhe'; this.t = rnd(200, 2400); this.zx = x; this.zy = y; this.hx = x; this.hy = y; this.air = 0; this.flip(Math.random() < 0.5); }
  flip(b) { this.s.setFlipX(b); }
  frei(x, y) { const R = this.r; return x >= R[0] && x <= R[0] + R[2] && y >= R[1] && y <= R[1] + R[3]; }
  wahl() { const R = this.r; return [tp(R[0]) + Math.random() * tp(R[2]), tp(R[1]) + Math.random() * tp(R[3])]; }
  update(time, dt) {
    const s = this.s, p = this.scene.player, nah = p ? Math.hypot(p.x - s.x, p.y - s.y) : 999;
    if (this.flucht && nah < this.flucht && this.st !== 'flieh') this.fliehen(p);
    this.t -= dt;
    if (this.st === 'ruhe') { s.setFrame(0); if (nah < 60) s.setFlipX(p.x > s.x); if (this.t <= 0) { const w = Math.random();
        if (w < 0.34) { this.st = 'pick'; this.t = rnd(1200, 3200); }
        else if (w < 0.42 && this.art !== 'taube') { this.st = 'ruf'; this.t = 700; }
        else { const [x, y] = this.wahl(); this.zx = x; this.zy = y; this.st = 'geh'; this.t = 9000; } } }
    else if (this.st === 'pick') { s.setFrame(2); if (this.t <= 0) { this.st = 'ruhe'; this.t = rnd(500, 2600); } }
    else if (this.st === 'ruf') { s.setFrame(this.art === 'ziege' ? 3 : 3); if (this.art === 'taube') s.setFrame(0); if (this.t <= 0) { this.st = 'ruhe'; this.t = rnd(800, 3000); } }
    else if (this.st === 'geh' || this.st === 'flieh') { const sp = (this.st === 'flieh' ? this.speed * 2.4 : this.speed) * dt / 1000, dx = this.zx - s.x, dy = this.zy - s.y, d = Math.hypot(dx, dy);
      if (d < 2 || this.t <= 0) { this.st = 'ruhe'; this.t = rnd(700, 3000); s.setFrame(0); }
      else { s.x += dx / d * sp; s.y += dy / d * sp; s.setFlipX(dx > 0); s.setFrame(Math.floor(time / (this.st === 'flieh' ? 110 : 220)) % 2); } }
    s.setDepth(s.y); this.sh.setPosition(s.x, s.y - 1);
  }
  fliehen(p) {
    if (this.art === 'taube') { const s = this.s, [hx, hy] = this.wahl(); this.st = 'luft'; this.airMax = this.air = rnd(1500, 2600);
      this.zx = Math.max(tp(this.r[0]), Math.min(tp(this.r[0] + this.r[2]), hx)); this.zy = Math.max(tp(this.r[1]), Math.min(tp(this.r[1] + this.r[3]), hy)); s.setFlipX(this.zx > s.x);
      this.scene.tweens.add({ targets: s, x: this.zx, y: this.zy, duration: this.airMax, ease: 'Sine.easeInOut' });
      return; }
    const [x, y] = this.wahl(); this.zx = x; this.zy = y; this.st = 'flieh'; this.t = 4000;
  }
}
// Tauben: Flug als Bogen (zeichnerisch über 'lift'), damit Tweens und Tiefe sauber bleiben
Tier.prototype.update = (function (u0) { return function (time, dt) {
  if (this.art !== 'taube') return u0.call(this, time, dt);
  const s = this.s, p = this.scene.player, nah = p ? Math.hypot(p.x - s.x, p.y - s.y) : 999;
  if (this.st === 'luft') { this.air -= dt; const k = 1 - Math.max(0, this.air) / this.airMax; s.setFrame(3 + (Math.floor(time / 80) % 2)); s.setDepth(s.y + 80); this.sh.setPosition(s.x, s.y - 1).setAlpha(0.3);
    this.bogen = Math.sin(Math.min(1, k) * Math.PI) * 34; s.setOrigin(0.5, 1 + this.bogen / this.D.h);
    if (this.air <= 0) { this.st = 'ruhe'; this.t = rnd(1800, 4200); s.setFrame(0); s.setOrigin(0.5, 1); this.sh.setAlpha(0.8); s.setDepth(s.y); } return; }
  if (nah < 44) { this.fliehen(p); return; }
  return u0.call(this, time, dt); }; })(Tier.prototype.update);

/* ---------- Wolkenschatten ---------- */
function wolkenBild() { const { c, g } = cv(96, 40); const P = pen(g, 0, 0);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 96; x++) { let d = 0; [[30, 20, 26, 12], [56, 18, 28, 14], [74, 24, 18, 9], [16, 24, 14, 8]].forEach(([cx, cy, rx, ry]) => { const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash(x >> 1, y >> 1, 501) - 0.5) * 0.25; if (q < 1) d = 1; }); if (d) P.p(x, y, '#17393f'); }
  return c; }
function wolken(scene, W, H, n) {
  if (!scene.textures.exists('u3wolke')) scene.textures.addCanvas('u3wolke', wolkenBild());
  for (let i = 0; i < n; i++) { const sc = rnd(3.4, 5.4), y = rnd(0.12, 0.88) * H, x0 = rnd(-100, W), sp = rnd(7, 13);
    const s = scene.add.image(x0, y, 'u3wolke').setScale(sc, sc * 0.8).setAlpha(rnd(0.07, 0.11)).setDepth(9050).setOrigin(0.5);
    const lauf = () => { if (!s.scene) return; s.x = -s.displayWidth; s.y = rnd(0.1, 0.9) * H; scene.tweens.add({ targets: s, x: W + s.displayWidth, duration: (W + 2 * s.displayWidth) / sp * 1000, onComplete: lauf }); };
    scene.tweens.add({ targets: s, x: W + s.displayWidth, duration: (W + s.displayWidth - x0) / sp * 1000, onComplete: lauf }); }
}

/* ---------- Wimpelketten ---------- */
function wimpel(scene, ketten, depth) {
  const gr = scene.add.graphics().setDepth(depth || 9300), live = () => scene.scene && scene.sys && scene.sys.isActive(), farben = [0xd4603a, 0xffc93c, 0x1f8a86, 0xfff7e8, 0xc8327a];
  const zeich = t => { gr.clear(); ketten.forEach(([ax, ay, bx, by, hoehe], s) => { const x0 = tp(ax), y0 = tp(ay) - (hoehe || 30), x1 = tp(bx), y1 = tp(by) - (hoehe || 30), n = Math.max(8, Math.round(Math.abs(x1 - x0) / 8));
      gr.lineStyle(1, 0x3a2a22, 0.8); gr.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 9; if (i) gr.lineTo(x, y); else gr.moveTo(x, y); } gr.strokePath();
      for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 9, sw = Math.sin(t / 420 + i * 0.9 + s) * 1.6; gr.fillStyle(farben[(i + s) % farben.length], 1); gr.fillTriangle(x - 3, y, x + 3, y, x + sw, y + 7); } }); };
  zeich(0); scene.time.addEvent({ delay: 140, loop: true, callback: () => { if (live()) zeich(scene.time.now); } });
}

/* ---------- Szenen ---------- */
const LEBEN = {
  u3_granja: {
    tiere: [['ziege', 4, [41.6, 25.4, 6.2, 6.4]], ['gans', 4, [13.4, 22.6, 5.2, 2.4]], ['taube', 5, [30.6, 10.4, 5.6, 2.2]]],
    wolken: 4, rauch: [[10.4, 2.9], [17.3, 2.9]]
  },
  u3_pueblo: { tiere: [['taube', 4, [12.4, 13.2, 4.2, 1.2]], ['taube', 3, [24.6, 14.0, 3, 1.4]]], wolken: 3, wimpel: [[17, 12.2, 24, 12.2, 30], [24, 12.2, 27.4, 11.8, 30]] }
};
Gr.leben = function (scene, id) {
  const L = LEBEN[id]; if (!L || scene._gr41) return; scene._gr41 = true;
  const W = tp(scene.gebietW || (scene.def && scene.def.w) || 50), H = tp(scene.gebietH || (scene.def && scene.def.h) || 34);
  const tiere = [];
  (L.tiere || []).forEach(([art, n, r]) => { for (let i = 0; i < n; i++) { const x = tp(r[0] + Math.random() * r[2]), y = tp(r[1] + Math.random() * r[3]); tiere.push(new Tier(scene, art, x, y, r, { speed: art === 'gans' ? 11 : art === 'ziege' ? 13 : 12, fliegt: art === 'taube' })); } });
  const f = (time, dt) => { if (!scene.sys || !scene.sys.isActive()) return; tiere.forEach(t => { try { t.update(time, Math.min(dt, 80)); } catch (e) { } }); };
  scene.events.on('update', f); scene.events.once('shutdown', () => scene.events.off('update', f));
  if (L.wolken) wolken(scene, W, H, L.wolken);
  if (L.wimpel) wimpel(scene, L.wimpel);
  if (L.rauch && LX.Bhf && LX.Bhf.puff) L.rauch.forEach(([x, y]) => scene.time.addEvent({ delay: 1500, loop: true, callback: () => { if (scene.sys && scene.sys.isActive()) LX.Bhf.puff(scene, tp(x), tp(y), { dx: 12, steig: 30, dauer: 3000, alpha: 0.5, depth: 9200 }); } }));
};
if (LX.U2) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); try { if (def && def.u3 && scene.gebietId && LEBEN[scene.gebietId]) { scene.gebietW = def.w; scene.gebietH = def.h; Gr.leben(scene, scene.gebietId); } } catch (e) { console.warn('Granja-Leben', e); } }; }
})();
