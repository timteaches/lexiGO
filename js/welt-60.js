/* =====================================================================
   lexiGÓ 6.0 – Welt: Kopfzeile, Iris-Blende, Ortsschilder, Laufen per Antippen, Rennen (LX.Welt60)
   - Iris: Beim Wechsel des Orts schließt sich ein Pixel-Kreis um die Figur und geht am neuen Ort wieder auf (#aus-iris60).
   - Ortsschild: Spanischer Name groß, deutsche Bedeutung klein, beim ersten Besuch mit „¡Lugar nuevo!“ (#aus-schild60).
   - Antippen: Auf den Boden tippen, die Figur findet selbst den Weg um Hindernisse (A* auf 8-Pixel-Raster). Personen und Dinge
     antippen nutzt denselben Weg. Doppelt tippen oder weite Wege: rennen (#aus-tippen60).
   - Rennen: Umschalttaste, Joystick am Anschlag oder weiter Weg. Schritte klingen je Untergrund (klang-60.js).
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46, C = LX.Content, SZ = LX.Szenen; if (!V60 || !SZ) return;
const T = 16, MP = SZ.MapScene.prototype, sicher = V60.sicher, W60 = LX.Welt60 = {};

/* ---------- Kopfzeile: XP-Balken statt Ring ---------- */
{ const x = LX.UI.xpRing; LX.UI.xpRing = function (lv) { const r = x.apply(this, arguments); sicher('XP-Balken', () => { const nm = document.getElementById('hudName'); if (!nm) return; let b = document.querySelector('.xp60'); if (!b) { b = document.createElement('i'); b.className = 'xp60'; b.innerHTML = '<i></i>'; nm.after(b); }
  const L = LX.Spieler.level(), st = LX.Spieler.cfg().xpFuerLevel || [0], u = st[L - 1] || 0, o = st[L]; b.firstChild.style.width = Math.round((o == null ? 1 : Math.max(0, Math.min(1, (LX.Spieler.xp() - u) / Math.max(1, o - u)))) * 100) + '%'; }); return r; }; }

/* ---------- Übergangs-Leinwand (grobe Pixel) ---------- */
let cv = null, g = null, lauf = 0; const PX = 8;
function leinwand() { if (!cv) { cv = document.createElement('canvas'); cv.className = 'iris60'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;image-rendering:pixelated;display:none'; document.body.appendChild(cv); g = cv.getContext('2d'); } cv.width = Math.ceil(innerWidth / PX); cv.height = Math.ceil(innerHeight / PX); cv.style.display = 'block'; }
const blende = W60.blende = {
  // f(t 0..1) malt ein Bild; läuft über die Uhr, damit nichts hängen bleibt
  spiele(ms, male, fertig) { leinwand(); const id = ++lauf, t0 = performance.now(); const s = () => { if (id !== lauf) return; const t = Math.min(1, (performance.now() - t0) / ms); male(t, cv.width, cv.height); if (t >= 1) { if (fertig) fertig(); } else setTimeout(s, 16); }; s(); },
  weg() { lauf++; if (cv) cv.style.display = 'none'; },
  kreis(x, y, r, farbe) { const w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = farbe || '#0d1c20'; for (let j = 0; j < h; j++) { const dy = j + 0.5 - y, q = r * r - dy * dy; if (q <= 0) { g.fillRect(0, j, w, 1); continue; } const d = Math.sqrt(q), a = Math.round(x - d), b = Math.round(x + d); if (a > 0) g.fillRect(0, j, a, 1); if (b < w) g.fillRect(b, j, w - b, 1); } },
  g: () => g
};
const mitte = sc => { const p = sc && sc.player; if (!p || !p.active) return { x: innerWidth / 2, y: innerHeight / 2 }; const q = V50.aufSchirm(sc, p.x, p.y - 12); return { x: Math.max(0, Math.min(innerWidth, q.x)), y: Math.max(0, Math.min(innerHeight, q.y)) }; };
const weit = m => Math.ceil(Math.hypot(Math.max(m.x, innerWidth - m.x), Math.max(m.y, innerHeight - m.y)) / PX) + 2;
if (V60.an('iris60')) {
  const ft = MP.fadeTo;
  MP.fadeTo = function (cb) {
    if (this.transitioning) return; if (V60.ruhig()) return ft.apply(this, arguments);
    this.transitioning = true; if (this.player && this.player.body) this.player.body.setVelocity(0, 0); LX.UI.setHint(null);
    const alt = this, m = mitte(this), R = weit(m);
    blende.spiele(300, t => blende.kreis(m.x / PX, m.y / PX, R * Math.pow(1 - t, 1.5)), () => { try { cb(); } catch (e) { blende.weg(); throw e; }
      const t0 = performance.now(), warte = () => { const a = LX.Game.active, ok = a && a.player && a.player.active && a.sys.isActive() && (a !== alt || !a.transitioning || performance.now() - t0 > 260); if (!ok && performance.now() - t0 < 2500) { setTimeout(warte, 30); return; }
        setTimeout(() => { const n = mitte(LX.Game.active), Q = weit(n); blende.spiele(380, t => blende.kreis(n.x / PX, n.y / PX, Q * Math.pow(t, 1.7)), () => blende.weg()); }, 60); }; setTimeout(warte, 60); });
  };
}

/* ---------- Ortsschild ---------- */
let schild = null, sT = null, letzterOrt = null, zuletzt = {};
W60.schild = (es, de, neu) => { if (!schild) { schild = document.createElement('div'); schild.className = 'ort60'; schild.setAttribute('aria-live', 'polite'); document.body.appendChild(schild); }
  schild.innerHTML = `<div class="r60"><b lang="es">${V60.esc(es)}</b><small>${V60.esc(de || '')}</small></div>${neu ? '<i>¡Lugar nuevo!</i>' : ''}`; schild.classList.remove('rein'); void schild.offsetWidth; schild.classList.add('rein'); clearTimeout(sT); sT = setTimeout(() => schild.classList.remove('rein'), neu ? 3600 : 2500); if (neu) V50.klang('ernte'); };
setInterval(() => sicher('Ortsschild', () => {
  if (!LX.Spielstand.daten || !LX.UI || LX.UI.screen !== 'game') return; const sc = LX.Game && LX.Game.active, o = V.ort(sc); if (!o || !sc.player || o === letzterOrt) return; if (sc.transitioning || sc.cutscene || LX.UI.isBlocking()) return;
  letzterOrt = o; const n = V60.ORTE[o], neu = V60.besuche(o), jetzt = Date.now(); if (!n || V60.aus('schild60')) { zuletzt[o] = jetzt; return; } if (neu || !zuletzt[o] || jetzt - zuletzt[o] > 60000) W60.schild(n[0], n[1], neu && o !== 'world'); zuletzt[o] = jetzt;
}), 300);

/* ---------- Wegsuche ---------- */
const Z = 8;
function raster(sc) {
  const n = sc.walls.length; if (sc._r60 && sc._r60.n === n && sc._r60.t > performance.now() - 4000) return sc._r60; const w = Math.ceil(sc.W / Z), h = Math.ceil(sc.H / Z), b = new Uint8Array(w * h);
  const sperre = (x, y, bw, bh) => { const x0 = Math.max(0, Math.ceil((x - 5.6) / Z - 0.5)), x1 = Math.min(w - 1, Math.floor((x + bw + 5.6) / Z - 0.5)), y0 = Math.max(0, Math.ceil((y - 3.6) / Z - 0.5)), y1 = Math.min(h - 1, Math.floor((y + bh + 3.6) / Z - 0.5)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) b[j * w + i] = 1; };
  sc.walls.forEach(z => { if (z && z.active && z.body && z.body.enable !== false) sperre(z.body.x, z.body.y, z.body.width, z.body.height); });
  return (sc._r60 = { w, h, b, n, t: performance.now(), sperre });
}
W60.weg = (sc, zx, zy, ohne) => {
  const R = raster(sc), { w, h } = R, b = R.b.slice(), p = sc.player; const alt = R.b; R.b = b;
  sc.npcBodies.forEach(s => { if (s.active && s.body && s !== ohne) { const q = s.body, x0 = Math.floor((q.x - 5) / Z), x1 = Math.floor((q.x + q.width + 5) / Z), y0 = Math.floor((q.y - 3) / Z), y1 = Math.floor((q.y + q.height + 3) / Z); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (i >= 0 && j >= 0 && i < w && j < h) b[j * w + i] = 1; } }); R.b = alt;
  const kl = (v, m) => Math.max(0, Math.min(m - 1, Math.floor(v / Z))), sx = kl(p.x, w), sy = kl(p.y - 3, h), tx = kl(zx, w), ty = kl(zy, h);
  const N = w * h, gs = new Float32Array(N).fill(1e9), von = new Int32Array(N).fill(-1), zu = new Uint8Array(N), H = []; const hd = (i, j) => { const a = Math.abs(i - tx), c = Math.abs(j - ty); return Math.max(a, c) + 0.414 * Math.min(a, c); };
  const rein = (f, k) => { let i = H.length; H.push([f, k]); while (i) { const q = (i - 1) >> 1; if (H[q][0] <= f) break; H[i] = H[q]; i = q; } H[i] = [f, k]; };
  const raus = () => { const o = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return o; };
  const s = sy * w + sx; b[s] = 0; gs[s] = 0; rein(hd(sx, sy), s); let best = s, bd = hd(sx, sy), n = 0; const zk = ty * w + tx;
  while (H.length && n++ < 16000) { const [, k] = raus(); if (zu[k]) continue; zu[k] = 1; const x = k % w, y = (k / w) | 0, d = hd(x, y); if (d < bd) { bd = d; best = k; } if (k === zk) break;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const a = x + i, c = y + j; if (a < 0 || c < 0 || a >= w || c >= h) continue; const m = c * w + a; if (b[m] || zu[m]) continue; if (i && j && (b[y * w + a] || b[c * w + x])) continue; const ng = gs[k] + (i && j ? 1.414 : 1); if (ng < gs[m]) { gs[m] = ng; von[m] = k; rein(ng + hd(a, c), m); } } }
  const l = []; for (let k = best; k >= 0; k = von[k]) l.push({ x: (k % w + 0.5) * Z, y: (((k / w) | 0) + 0.5) * Z }); l.reverse(); if (best === zk && !b[zk]) l[l.length - 1] = { x: zx, y: zy };
  // unnötige Zwischenpunkte streichen
  const frei = (a, c) => { const d = Math.hypot(c.x - a.x, c.y - a.y), m = Math.ceil(d / 3); for (let i = 1; i <= m; i++) { const x = a.x + (c.x - a.x) * i / m, y = a.y + (c.y - a.y) * i / m; for (const [ox, oy] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) if (b[kl(y + oy, h) * w + kl(x + ox, w)]) return false; } return true; };
  const o = []; let i = 0; while (i < l.length - 1) { let j = Math.min(l.length - 1, i + 24); while (j > i + 1 && !frei(l[i], l[j])) j--; o.push(l[j]); i = j; }
  return { punkte: o, rest: bd * Z, laenge: gs[best] * Z };
};
let weg = null, marke = null, letzterTipp = 0, letzteVek = { t: 0 };
function stopp() { weg = null; if (marke && marke.active) marke.setVisible(false); }
W60.stopp = stopp;
function los(sc, x, y, ziel, rennen) {
  const w = W60.weg(sc, x, y, ziel && ziel.npc && ziel.npc.sprite); if (!w.punkte.length) { if (ziel) { sc.autoTarget = ziel; sc.autoLast = { x: sc.player.x, y: sc.player.y }; sc.autoStuck = 0; } return false; }
  if (!ziel && w.rest > 56) return false; weg = { sc, p: w.punkte, i: 0, ziel, rennen: rennen || w.laenge > 210, lx: sc.player.x, ly: sc.player.y, still: 0 }; return true;
}
const iv = LX.Input.vector;
LX.Input.vector = function (k) {
  const v = iv.apply(this, arguments); if (v.x || v.y) { if (weg) stopp(); return v; }
  if (!weg) return v; const sc = LX.Game.active, p = sc && sc.player; if (sc !== weg.sc || !p || LX.UI.isBlocking() || sc.transitioning || sc.cutscene) { stopp(); return v; }
  let q = weg.p[weg.i]; const d = () => Math.hypot(q.x - p.x, q.y - (p.y - 3)); while (q && d() < 2.4) { weg.i++; q = weg.p[weg.i]; }
  const m = Math.hypot(p.x - weg.lx, p.y - weg.ly); weg.lx = p.x; weg.ly = p.y; weg.still = m < 0.15 ? weg.still + 1 : 0;
  const Zi = weg.ziel, zd = Zi ? (() => { const z = sc.pointOf(Zi); return Math.hypot(z.x - p.x, z.y - (p.y - 3)); })() : 1e9;
  if (Zi && zd < Zi.r - 4) { stopp(); sc.use(Zi); return { x: 0, y: 0 }; }
  if (!q || weg.still > 16) { stopp(); if (Zi) { if (zd < Zi.r + 26) sc.use(Zi); } return { x: 0, y: 0 }; }
  const e = Math.max(0.001, d()); return { x: (q.x - p.x) / e, y: (q.y - (p.y - 3)) / e };
};
const tippenAn = () => V60.an('tippen60') && V60.opt('tippen');
const tt = MP.tapTo; MP.tapTo = function (it) {
  if (!tippenAn() || LX.UI.isBlocking() || this.transitioning || this.cutscene || !this.player) return tt.apply(this, arguments);
  const q = this.pointOf(it), p = this.player; if (Math.hypot(q.x - p.x, q.y - (p.y - 3)) < it.r) { stopp(); this.use(it); return; }
  const j = performance.now(), dop = j - letzterTipp < 350; letzterTipp = j; if (!sicher('Weg', () => los(this, q.x, q.y, it, dop), false)) return; zeige(this, q.x, q.y + 3, true);
};
function zeige(sc, x, y, auf) { if (!marke || marke.scene !== sc || !marke.active) { if (!sc.textures.exists('ziel60')) { const { c, g: k } = V60.cv(16, 9); k.fillStyle = '#ffffff'; [[5, 0, 6, 1], [3, 1, 2, 1], [11, 1, 2, 1], [1, 2, 2, 1], [13, 2, 2, 1], [0, 3, 1, 3], [15, 3, 1, 3], [1, 6, 2, 1], [13, 6, 2, 1], [3, 7, 2, 1], [11, 7, 2, 1], [5, 8, 6, 1]].forEach(r => k.fillRect(...r)); sc.textures.addCanvas('ziel60', c); } marke = sc.add.image(0, 0, 'ziel60').setDepth(2.5); }
  marke.setVisible(true).setPosition(Math.round(x), Math.round(y)).setTint(auf ? 0xffd23f : 0xffffff).setAlpha(0.95).setScale(1.5); sc.tweens.killTweensOf(marke); sc.tweens.add({ targets: marke, scale: 0.8, alpha: 0.6, duration: 260, yoyo: true, repeat: 3 }); }
// Gespräche: Ein Tipp irgendwo aufs Spielfeld blättert weiter (nicht nur auf das Textfeld). Derselbe Tipp darf danach nichts anderes auslösen.
let blaettert = 0; const feld = e => e.target && e.target.tagName === 'CANVAS';
window.addEventListener('pointerdown', e => { if (!feld(e) || !LX.UI || !LX.UI.talk || LX.UI.screen !== 'game' || V.offen || (LX.Tutorial50 && LX.Tutorial50.offen)) return; blaettert = performance.now(); e.stopPropagation(); LX.UI.advance(); }, true);
['touchstart', 'mousedown'].forEach(n => window.addEventListener(n, e => { if (feld(e) && performance.now() - blaettert < 350) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } }, { capture: true, passive: false }));
MP.boden60 = function () { if (this._b60) return; this._b60 = true; this.input.on('pointerdown', (ptr, ueber) => { if (!tippenAn() || (ueber && ueber.length) || LX.UI.isBlocking() || this.transitioning || this.cutscene || !this.player || (LX.Angeln60 && LX.Angeln60.offen())) return;
  const x = ptr.worldX, y = ptr.worldY; if (x < 0 || y < 0 || x > this.W || y > this.H) return; const j = performance.now(), dop = j - letzterTipp < 350; letzterTipp = j; this.autoTarget = null; if (sicher('Weg', () => los(this, x, y, null, dop), false)) { const e = weg.p[weg.p.length - 1]; zeige(this, e.x, e.y + 3); } });
  this.events.once('shutdown', () => { this._b60 = false; stopp(); }); };

/* ---------- Rennen und Schritte ---------- */
const v0 = C.player.speed; let umsch = false, weitG = 0;
window.addEventListener('keydown', e => { if (e.key === 'Shift') umsch = true; }); window.addEventListener('keyup', e => { if (e.key === 'Shift') umsch = false; }); window.addEventListener('blur', () => { umsch = false; });
const sp = MP.stepPlayer; MP.stepPlayer = function () {
  this.boden60(); const st = LX.Input.touch, l = Math.hypot(st.x, st.y); weitG = l > 0.97 ? weitG + 1 : 0;
  const r = V60.opt('rennen') && (umsch || weitG > 24 || !!(weg && weg.rennen)); C.player.speed = r ? v0 * 1.5 : v0;
  sp.apply(this, arguments); C.player.speed = v0; const p = this.player; if (!p || !p.body) return;
  const v = Math.hypot(p.body.velocity.x, p.body.velocity.y); if (v > 12) { if (r && p.anims) p.anims.timeScale = 1.45; this._s60 = (this._s60 || 0) + v * Math.min(0.05, this.game.loop.delta / 1000); if (this._s60 > (r ? 21 : 15)) { this._s60 = 0; if (LX.Klang60) sicher('Schritt', () => LX.Klang60.schritt(this, r));
    if (r && this.textures.exists('l50-staub')) { const s = this.add.image(p.x, p.y - 1, 'l50-staub').setDepth(p.y - 1).setAlpha(0.8); this.tweens.add({ targets: s, y: s.y - 5, alpha: 0, scale: 2, duration: 420, onComplete: () => s.destroy() }); } } } else this._s60 = 9;
};
})();
