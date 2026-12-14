/* =====================================================================
   LX.Arena (neu in 2.6, Teil 2) – die Kampfarena in der Phaser-Bühne: Himmel, Kulisse, Boden, Kampfplatz, Licht, Umgebung
   Bilder liefert LX.ArenaBild (arena-bild.js). Hier: Schichten anlegen, bei Größenänderung neu bauen, Umgebung bewegen
     Himmel      Verlauf (Tiefe −3) · Wolken ziehen (−2)
     Kulisse     Häuser/Wand/Bäume, Boden in Perspektive, Seitenkulissen, Kampfplatz, Lichtstimmung (0)
     Wimpel      Wimpelkette wiegt sich (0,2)
     Lichtbahnen additive Lichtstreifen, atmen langsam (0,3)
     Schwebteile Staub / Blätter / Blütenblätter (7)
     Reaktion    abdunkeln (4,6, unter den Monstern), Boden-Aufleuchten und Wellen (3) – für die Attacken (LX.FX)
   Alles in der Pixelgröße der Monster (p = Skala, mindestens 2). Nichts bleibt nach dem Kampf zurück (zerstoeren()).
   ===================================================================== */
(function () {
const AB = () => LX.ArenaBild, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let zaehler = 0;
function pxKey(scene) {
  if (!scene.textures.exists('lx-px')) { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1, 1); scene.textures.addCanvas('lx-px', c); }
  return 'lx-px';
}
const SCHWEB = {
  klasse: { farben: ['#fff6c8', '#ffe9a0', '#ffffff'], n: 16, art: 'staub' },
  park: { farben: ['#8fd36a', '#f0d24a', '#e8a04a'], n: 10, art: 'blatt' },
  dorf: { farben: ['#ffffff', '#f6c8d8', '#fff2c4'], n: 10, art: 'blatt' },
  schulhof: { farben: ['#fffbe0', '#ffffff', '#f0e8c8'], n: 12, art: 'staub' }
};

class Arena {
  constructor(scene, thema) {
    this.scene = scene; this.thema = AB().MUSTER[thema] ? thema : 'klasse'; this.objs = []; this.texKeys = []; this.schweb = []; this.wolken = []; this.p = 2; this.geo = null; this.t = 0; this.reak = null;
    pxKey(scene);
  }
  // Maße der Arena aus dem Kampf-Layout (alle in Bildpunkten, relativ zur Bühne)
  geometrie(L) {
    const B = L.buehne, p = this.p = clamp(L.s, 2, 4), cw = Math.ceil(B.w / p), ch = Math.ceil(B.h / p), T = AB().MUSTER[this.thema];
    const yH = Math.round(ch * T.horizont), pt = (o, bw) => ({ x: (o.x - B.x) / p, y: (o.y - B.y) / p, bw: bw / p });
    const punkte = [pt(L.foe, L.foe.w * 0.62), pt(L.ally, (L.ally.monster ? L.ally.w : 16 * L.ally.s) * 0.62)];
    if (L.kid) punkte.push(pt(L.kid, 16 * L.kid.s * 0.8)); if (L.extra) punkte.push(pt(L.extra, 16 * L.extra.s * 0.8));
    const x0 = Math.min(...punkte.map(q => q.x - q.bw / 2)), x1 = Math.max(...punkte.map(q => q.x + q.bw / 2)), y0 = Math.min(...punkte.map(q => q.y)), y1 = Math.max(...punkte.map(q => q.y));
    const pcx = (x0 + x1) / 2, pcy = (y0 + y1) / 2 - 2;
    // Größe: waagrecht so viel wie die Monster brauchen (mindestens ein Drittel der Bühne), Höhe aus dem senkrechten Abstand; nie flacher als 0,40 und nie runder als 0,68
    const needX = Math.max((x1 - x0) / 2 / 0.72, cw * 0.33), maxDy = Math.max(...punkte.map(q => Math.abs(q.y - pcy))) + 8;
    const prx = clamp(needX, cw * 0.33, cw * 0.47), pry = clamp(maxDy / 0.74, prx * 0.4, prx * 0.68), k = pry / prx;
    return { cw, ch, yH: Math.max(24, Math.min(yH, Math.round(ch * 0.5))), pcx: Math.round(pcx), pcy: Math.round(Math.max(pcy, yH + pry * 0.9)), prx: Math.round(prx), pry: Math.round(pry), p };
  }
  layout(L) {
    const sc = this.scene, B = L.buehne, geo = this.geometrie(L), key = [this.thema, geo.cw, geo.ch, geo.yH, geo.pcx, geo.pcy, geo.prx, geo.pry].join('_');
    this.B = B; this.L = L;
    if (this.key !== key) {
      this.key = key; this.geo = geo; const bild = AB().bau(this.thema, geo), alt = this.texKeys.slice(); this.texKeys = [];
      const add = (n, c) => { const k = 'ar' + (++zaehler) + n; sc.textures.addCanvas(k, c); this.texKeys.push(k); return k; };
      this.leeren(false);
      const mk = (k, tiefe) => { const im = sc.add.image(0, 0, k).setOrigin(0, 0).setDepth(tiefe); this.objs.push(im); return im; };
      this.him = bild.himmel ? mk(add('h', bild.himmel), -3) : null;
      this.stat = mk(add('s', bild.statisch), 0);
      this.wolken = []; if (bild.wolken.length) { for (let i = 0; i < 3; i++) { const im = mk(add('w' + i, bild.wolken[i % bild.wolken.length]), -2); this.wolken.push({ im, x: (i + 0.3) / 3 * geo.cw, y: 6 + i * 11 + (i % 2) * 5, v: 0.9 + i * 0.35 }); } }
      this.fahnen = null;
      if (bild.fahnen) { const fk = add('f', bild.fahnen), fw = Math.round(bild.fahnen.width / 3), t = sc.textures.get(fk); for (let i = 0; i < 3; i++) t.add(i, 0, i * fw, 0, fw, bild.fahnen.height); this.fahnen = mk(fk, 0.2).setFrame(0); this.fahnen.fw = fw; }
      // Lichtbahnen: zwei schräge Streifen (Pixelraster), additiv
      const lc = document.createElement('canvas'); lc.width = geo.cw; lc.height = geo.ch; const lg = lc.getContext('2d'); lg.imageSmoothingEnabled = false;
      const kl0 = this.thema === 'klasse', ya = kl0 ? 0 : Math.round(geo.yH * 0.75); const bahn = (x0, br, st) => { for (let y = ya; y < geo.ch; y++) { const x = x0 + y * st; for (let xx = 0; xx < br; xx++) if (((xx + y) & 1) === 0 || xx > 1 && xx < br - 2) { lg.fillStyle = 'rgba(255,244,200,' + (0.55 * (1 - (y - ya) / (geo.ch - ya) * 0.8)).toFixed(2) + ')'; lg.fillRect(Math.round(x + xx), y, 1, 1); } } };
      const kl = this.thema === 'klasse';
      bahn(geo.cw * (kl ? 0.15 : 0.1), kl ? 24 : 12, 0.55); bahn(geo.cw * (kl ? 0.7 : 0.5), kl ? 22 : 8, 0.5);
      this.licht = mk(add('l', lc), 0.3).setBlendMode(Phaser.BlendModes.ADD).setAlpha(kl ? 0.2 : 0.08);
      // Abdunkeln (für Attacken) und Aufleuchten
      this.dunkel = sc.add.rectangle(0, 0, 10, 10, 0x0e0820, 1).setOrigin(0, 0).setDepth(4.6).setAlpha(0); this.objs.push(this.dunkel);
      // Schwebteile
      const S = SCHWEB[this.thema] || SCHWEB.klasse; this.schweb = [];
      for (let i = 0; i < S.n; i++) { const im = sc.add.image(0, 0, 'lx-px').setOrigin(0, 0).setDepth(7).setAlpha(0); this.objs.push(im); this.schweb.push({ im, x: Math.random() * geo.cw, y: Math.random() * geo.ch, ph: Math.random() * 6.28, v: 0.4 + Math.random() * 0.7, col: Phaser.Display.Color.HexStringToColor(S.farben[i % S.farben.length]).color, gross: 1 + (i % 4 === 0 ? 1 : 0) }); }
      alt.forEach(k => { try { sc.textures.remove(k); } catch (e) {} });
    }
    // Position/Skala (jedes Mal, die Bühne kann sich verschoben haben)
    const p = this.p, put = (im, x, y) => im && im.setScale(p).setPosition(Math.round(B.x + x * p), Math.round(B.y + y * p));
    put(this.him, 0, 0); put(this.stat, 0, 0); put(this.licht, 0, 0);
    if (this.him) this.him.setScale(p);
    if (this.fahnen) put(this.fahnen, Math.round((geo.cw - this.fahnen.fw) / 2), 2);
    this.dunkel.setPosition(B.x, B.y).setSize(B.w, B.h);
    this.zeit(0, 0);
  }
  // Boden-Ellipse (Bühnenkoordinaten in Bildschirmpixeln) – für Wellen und Aufleuchten der Attacken
  platz() { const g = this.geo, p = this.p, B = this.B; return { x: B.x + g.pcx * p, y: B.y + g.pcy * p, rx: g.prx * p, ry: g.pry * p }; }
  zeit(t, dt) {
    if (!this.geo) return; const g = this.geo, p = this.p, B = this.B, S = SCHWEB[this.thema] || SCHWEB.klasse; this.t += dt;
    this.wolken.forEach(w => { w.x += w.v * dt / 1000 * 1.4; if (w.x > g.cw + 4) w.x = -w.im.width; w.im.setScale(p).setPosition(Math.round(B.x + w.x * p), Math.round(B.y + w.y * p)); });
    if (this.fahnen) this.fahnen.setFrame(Math.floor(this.t / 420) % 3);
    if (this.licht) this.licht.setAlpha((this.thema === 'klasse' ? 0.2 : 0.08) * (0.8 + 0.2 * Math.sin(this.t / 1700)));
    this.schweb.forEach(s => {
      s.y += (S.art === 'blatt' ? 0.55 : -0.12) * s.v * dt / 16; s.x += (S.art === 'blatt' ? 0.4 : 0.05) * s.v * dt / 16 + Math.sin(this.t / 900 + s.ph) * 0.05;
      if (s.y > g.ch + 2) { s.y = -2; s.x = Math.random() * g.cw; } if (s.y < -2) { s.y = g.ch + 2; s.x = Math.random() * g.cw; } if (s.x > g.cw + 2) s.x = -2;
      const sicht = s.y > g.yH * 0.6 ? 1 : 0.5; s.im.setPosition(Math.round(B.x + s.x * p), Math.round(B.y + s.y * p)).setScale(p * s.gross).setTint(s.col).setAlpha(this.ruhig ? 0 : (0.35 + 0.35 * Math.sin(this.t / 600 + s.ph)) * sicht);
    });
  }
  // Umgebung reagiert auf eine Attacke: Schwebteile ausblenden (Impact-Frame) und Kulisse abdunkeln
  still(an) { this.ruhig = !!an; if (an) this.schweb.forEach(s => s.im.setAlpha(0)); }
  // dim 0..1 (Abdunkeln der Kulisse)
  abdunkeln(a) { if (this.dunkel) this.dunkel.setAlpha(clamp(a, 0, 0.85)); }
  leeren(alles) {
    this.objs.forEach(o => { try { o.destroy(); } catch (e) {} }); this.objs = []; this.schweb = []; this.wolken = []; this.fahnen = null; this.licht = null; this.dunkel = null; this.stat = null; this.him = null;
    if (alles) { this.texKeys.forEach(k => { try { this.scene.textures.remove(k); } catch (e) {} }); this.texKeys = []; }
  }
  zerstoeren() { this.leeren(true); this.key = null; }
}
LX.Arena = { neu: (scene, thema) => new Arena(scene, thema), pxKey, SCHWEB };
})();
