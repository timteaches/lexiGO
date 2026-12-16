/* =====================================================================
   lexiGÓ 4.5 – Legendäre Monster: Risse über den ganzen Bildschirm, Raum und Zeit (LX.Legende)
   Eine durchsichtige Zeichenfläche liegt über dem ganzen Fenster (auch über Aufgabenfeld und Leisten) und wird nach jedem
   Phaser-Bild (postrender) neu gemalt. Dadurch lassen sich echte Risse im Bild zeichnen und Streifen des Spielbilds verschieben (Glitch).
   Zwei Quellen:
     · Attacken: Effekte im Plan (Felder k = 'lriss', 'luhr', 'lglt', 'lschl', 'lsog', 'linv', 'lwort'); der Spieler (fx-kern.js) meldet pro Bild die Zeit t.
     · Auftritt:  LX.Legende.auftritt(scene, art, sekunden) – Vorspiel mit Abdunkeln, Sog und Uhr, auf dem Schlag des Tons (legende.mp3) der Riss.
   Modi:  glas (Gold, Glasbruch) · raum (Violett/Cyan, Würfel, Pfeile, Ortswörter, Blöcke verschieben sich) · zeit (Gold/Türkis, Zifferblatt, Zeiger laufen rückwärts, Risse schließen sich wieder)
   Außerdem: schwebende Aura um legendäre Monster im Kampf (Funken kreisen).
   Alles pixelig (grobes Raster), alles abgesichert; Schalter #aus-legende bzw. ?aus=legende schaltet das Modul ab (Kampf läuft wie in 4.4).
   ===================================================================== */
(function () {
'use strict';
if (!window.LX || !LX.FX) return;
const AUS = /[?&]aus=[^&#]*\blegende\b/.test(location.search) || /#.*aus-legende/.test(location.hash);
const FX = LX.FX, rng = FX.rng, clamp = FX.clamp, lerp = FX.lerp;
const L = LX.Legende = { an: !AUS, log: [] };
if (AUS) return;

/* ---------- Farben ---------- */
const PAL = {
  glas: { aus: '#0a0612', glut: [255, 226, 150], glut2: [255, 255, 255], kern: '#fff8e0', licht: '#ffe9a8', schl: '#2a1a06' },
  raum: { aus: '#0c0626', glut: [120, 92, 255], glut2: [56, 216, 255], kern: '#ffffff', licht: '#bfa8ff', schl: '#120a36' },
  zeit: { aus: '#1a1204', glut: [233, 185, 65], glut2: [79, 214, 194], kern: '#fff3c4', licht: '#ffe08a', schl: '#241a06' }
};
const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
const ART_MODUS = { mon_prepositum: 'raum', mon_chronologia: 'zeit' };
L.modus = art => ART_MODUS[String(art || '').replace(/_k$/, '')] || 'glas';
L.istLegendaer = art => { try { const m = LX.Lernstoff.monster(String(art || '').replace(/_k$/, '')); return !!(m && m.legendaer); } catch (e) { return false; } };

/* ---------- Zeichenfläche ---------- */
let cv = null, cx = null, lo = null, lg = null, W = 0, H = 0, dpr = 1, u = 4, schmutzig = false;
function flaeche() {
  if (!cv) {
    cv = document.createElement('canvas'); cv.id = 'legende45'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;z-index:13;pointer-events:none;display:none';
    document.body.appendChild(cv); cx = cv.getContext('2d'); lo = document.createElement('canvas'); lg = lo.getContext('2d');
  }
  const w = window.innerWidth, h = window.innerHeight, d = Math.min(2, window.devicePixelRatio || 1);
  if (w !== W || h !== H || d !== dpr || !cv.width) {
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    u = Math.max(3, Math.round(Math.min(w, h) / 170)); lo.width = Math.ceil(w / u); lo.height = Math.ceil(h / u);
  }
  return cv;
}
L.leeren = function () { if (cv) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; } schmutzig = false; };

/* ---------- Pixel-Zeichner im groben Raster (lg) ---------- */
function punkt(x, y, b, col) { const h = b >> 1; lg.fillStyle = col; lg.fillRect(Math.round(x) - h, Math.round(y) - h, b, b); }
function linie(x0, y0, x1, y1, b, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy, n = 0;
  for (;;) { punkt(x0, y0, b, col); if ((x0 === x1 && y0 === y1) || ++n > 900) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
}
function kreis(cx0, cy0, r, b, col, von, bis) {   // Ring aus Punkten; von/bis in Umdrehungen (0 = oben)
  const n = Math.max(12, Math.round(r * 5)); von = von == null ? 0 : von; bis = bis == null ? 1 : bis;
  for (let i = 0; i < n; i++) { const f = i / n; if (f < von || f > bis) continue; const w = f * Math.PI * 2 - Math.PI / 2; punkt(cx0 + Math.cos(w) * r, cy0 + Math.sin(w) * r, b, col); }
}
function scheibe(cx0, cy0, rx, ry, col) { rx = Math.max(0, rx); ry = Math.max(0, ry); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); lg.fillStyle = col; lg.fillRect(Math.round(cx0 - w), Math.round(cy0 + y), 2 * w + 1, 1); } }

/* ---------- Risse: Baum aus Linienzügen ---------- */
const rissCache = new Map();
function strahl(ox, oy, w, bw, bh) {   // Abstand vom Punkt bis zum Rand des Bildschirms in Richtung w
  const dx = Math.cos(w), dy = Math.sin(w), tx = dx > 0 ? (bw - ox) / dx : dx < 0 ? -ox / dx : 1e9, ty = dy > 0 ? (bh - oy) / dy : dy < 0 ? -oy / dy : 1e9; return Math.max(8, Math.min(tx, ty));
}
function bauRiss(seed, ox, oy, n, reich, bw, bh) {
  const R = rng(seed), pfade = [], K = { x: ox, y: oy };
  const pfad = (x, y, w0, laenge, ab, dick, tiefe, schritt) => {
    const pts = [{ x, y, d: 0 }]; let w = w0, d = 0, px = x, py = y;
    while (d < laenge) { w = w0 + clamp(w - w0 + (R() - 0.5) * (R() < 0.4 ? 1.9 : 0.55), -1.0, 1.0); const s = schritt * (0.55 + R() * 0.9); px += Math.cos(w) * s; py += Math.sin(w) * s; d += s; pts.push({ x: px, y: py, d }); if (px < -10 || px > bw + 10 || py < -10 || py > bh + 10) break; }
    const p = { pts, len: d, ab, dick, tiefe }; pfade.push(p); return p;
  };
  const zweig = (p, tiefe) => {
    if (tiefe > 2 || pfade.length > 70) return;
    for (let j = 2; j < p.pts.length - 2; j++) if (R() < (tiefe === 0 ? 0.26 : 0.14)) {
      const q = p.pts[j], seite = R() < 0.5 ? -1 : 1, w0 = Math.atan2(p.pts[j + 1].y - q.y, p.pts[j + 1].x - q.x) + seite * (0.5 + R() * 0.7), rest = Math.max(20, p.len - q.d);
      const b = pfad(q.x, q.y, w0, rest * (0.28 + R() * 0.32) * (tiefe ? 0.6 : 1), p.ab + q.d, 1, tiefe + 1, 6 + R() * 4); zweig(b, tiefe + 1);
    }
  };
  const w00 = R() * Math.PI * 2;
  for (let i = 0; i < n; i++) { const w = w00 + i * (Math.PI * 2 / n) + (R() - 0.5) * 0.5, l = strahl(ox, oy, w, bw, bh) * reich * (0.72 + R() * 0.5), p = pfad(ox, oy, w, l, 0, 2, 0, 9 + R() * 6); zweig(p, 0); }
  const gmax = Math.max(...pfade.map(p => p.ab + p.len), 1);
  // Teilchen für Raum (Würfel, Pfeile) und Zeit (Sand)
  const teile = [], M = 10 + n * 2; for (let i = 0; i < M; i++) { const p = pfade[Math.floor(R() * Math.min(pfade.length, n * 3))], j = 1 + Math.floor(R() * (p.pts.length - 1)), q = p.pts[j]; teile.push({ x: q.x, y: q.y, ab: p.ab + q.d, w: R() * Math.PI * 2, typ: Math.floor(R() * 3), v: 6 + R() * 14, f0: 0.05 + R() * 0.7 }); }
  return { pfade, gmax, K, teile };
}

const KERN_RAUM = ['#ffffff', '#bfa8ff', '#38d8ff'];
function rissZustand(q, t) {
  const wachs = q.wachs || 360, halt = q.halt || 800, aus = q.aus || 600, a = t - q.t0; if (a < 0 || a > wachs + halt + aus) return null;
  const bw = lo.width, bh = lo.height, ox = q.x / u, oy = q.y / u, key = q.seed + '|' + Math.round(ox) + '|' + Math.round(oy) + '|' + q.n + '|' + q.reich + '|' + bw + 'x' + bh;
  let B = rissCache.get(key); if (!B) { if (rissCache.size > 24) rissCache.clear(); B = bauRiss(q.seed || 7, ox, oy, q.n || 8, q.reich || 1, bw, bh); rissCache.set(key, B); }
  const g = clamp(a / wachs, 0, 1), wg = 1 - Math.pow(1 - g, 2.4), abg = a > wachs + halt ? (a - wachs - halt) / aus : 0;
  const rueck = q.modus === 'zeit' || q.modus === 'raum' || q.schliesst, reach = rueck ? B.gmax * (g < 1 ? wg : 1 - Math.pow(abg, 1.6)) : B.gmax * wg;
  return { B, a, g, wg, abg, rueck, reach, ox, oy, alpha: rueck ? 1 : 1 - abg };
}
function teilPfad(p, reach) { const rv = clamp(reach - p.ab, 0, p.len); if (rv <= 0) return null; const pts = []; for (let i = 0; i < p.pts.length; i++) { const s = p.pts[i]; if (s.d > rv) { const v = p.pts[i - 1]; if (v) { const f = (rv - v.d) / Math.max(0.01, s.d - v.d); pts.push({ x: lerp(v.x, s.x, f), y: lerp(v.y, s.y, f), d: rv }); } break; } pts.push(s); } return pts.length > 1 ? pts : null; }
// Bruchstücke: die Flächen zwischen zwei Hauptrissen rutschen ein Stück nach außen und kippen leicht; dazwischen schaut Licht durch
function zeichneScherben(q, t, scene) {
  const Z = rissZustand(q, t); if (!Z || !q.scherben) return false; const gc = scene && scene.game && scene.game.canvas; if (!gc || Z.alpha <= 0.05) return false;
  const PL = PAL[q.modus] || PAL.glas, Bh = scene.L && scene.L.buehne ? scene.L.buehne : { x: 0, y: 0, w: W, h: H }, k = gc.width / W, B = Z.B;
  const haupt = B.pfade.filter(p => p.tiefe === 0).map(p => ({ p, w: Math.atan2(p.pts[p.pts.length - 1].y - p.pts[0].y, p.pts[p.pts.length - 1].x - p.pts[0].x) })).sort((a, b) => a.w - b.w);
  if (haupt.length < 3) return false;
  const env = Z.g < 1 ? Math.sin(Z.g * Math.PI / 2) : Math.pow(1 - Z.abg, 2), st = Math.floor(Z.a / 60), Rj = rng((q.seed || 1) * 313 + st), amp = q.scherben * env, ox = Z.ox * u, oy = Z.oy * u;
  cx.save(); cx.beginPath(); cx.rect(Bh.x, Bh.y, Bh.w, Bh.h); cx.clip(); cx.imageSmoothingEnabled = false;
  haupt.forEach((h, i) => {
    const h2 = haupt[(i + 1) % haupt.length], A1 = teilPfad(h.p, Z.reach), A2 = teilPfad(h2.p, Z.reach); if (!A1 || !A2) return;
    const pts = [{ x: Z.ox, y: Z.oy }].concat(A1, A2.slice().reverse()), bis = (h2.w - h.w + Math.PI * 4) % (Math.PI * 2), wm = h.w + (bis > Math.PI * 1.5 ? 0 : bis / 2); if (bis > Math.PI * 1.2) return;   // sehr breite Flächen (Lücke im Kreis) bleiben stehen
    const dx = Math.cos(wm) * amp + (Rj() - 0.5) * 1.5, dy = Math.sin(wm) * amp + (Rj() - 0.5) * 1.5, rot = (Rj() - 0.5) * 0.1 * env;
    cx.save(); cx.beginPath(); pts.forEach((p, j) => { if (j) cx.lineTo(p.x * u, p.y * u); else cx.moveTo(p.x * u, p.y * u); }); cx.closePath(); cx.clip();
    const gr = cx.createRadialGradient(ox, oy, 4, ox, oy, Math.hypot(W, H) * 0.6); gr.addColorStop(0, rgba(PL.glut, 0.95)); gr.addColorStop(0.25, rgba(PL.glut, 0.5)); gr.addColorStop(1, PL.schl); cx.fillStyle = gr; cx.fillRect(Bh.x, Bh.y, Bh.w, Bh.h);
    cx.translate(ox + dx, oy + dy); cx.rotate(rot); cx.translate(-ox, -oy); cx.drawImage(gc, Bh.x * k, Bh.y * k, Bh.w * k, Bh.h * k, Bh.x, Bh.y, Bh.w, Bh.h); cx.restore();
  });
  cx.restore(); return true;
}
function zeichneRiss(q, t, scene) {
  const Z = rissZustand(q, t); if (!Z) return false; const PL = PAL[q.modus] || PAL.glas, B = Z.B, a = Z.a, g = Z.g, wg = Z.wg, abg = Z.abg, reach = Z.reach, alpha = Z.alpha, ox = Z.ox, oy = Z.oy, wachs = q.wachs || 360;
  if (alpha <= 0.02) return false;
  const flim = 0.62 + 0.3 * Math.sin(a * 0.045 + q.seed), dm = q.dick || 1;
  lg.globalAlpha = alpha;
  const reihe = B.pfade.map(p => ({ p, pts: teilPfad(p, reach) })).filter(r => r.pts);
  const dick = (p, d) => Math.max(1, Math.round((p.dick * dm) * (1 - d / Math.max(1, p.len) * 0.6)));
  reihe.forEach(r => { for (let i = 1; i < r.pts.length; i++) linie(r.pts[i - 1].x, r.pts[i - 1].y, r.pts[i].x, r.pts[i].y, dick(r.p, r.pts[i].d) + 2, PL.aus); });
  reihe.forEach(r => { const col = rgba(r.p.tiefe % 2 && PL.glut2 ? PL.glut2 : PL.glut, flim); for (let i = 1; i < r.pts.length; i++) linie(r.pts[i - 1].x, r.pts[i - 1].y, r.pts[i].x, r.pts[i].y, dick(r.p, r.pts[i].d), col); });
  reihe.forEach(r => { for (let i = 1; i < r.pts.length; i++) linie(r.pts[i - 1].x, r.pts[i - 1].y, r.pts[i].x, r.pts[i].y, 1, PL.kern); });
  // Lichtloch am Ursprung: gezackter Stern
  const ro = (q.loch == null ? 7 : q.loch) * Math.min(1, wg * 1.6) * (1 - abg * 0.9);
  if (ro > 1) { const Rr = rng((q.seed || 1) * 7); for (let i = 0; i < 11; i++) { const w = i / 11 * Math.PI * 2 + Rr() * 0.4, l = ro * (0.55 + Rr() * 0.8); linie(ox, oy, ox + Math.cos(w) * l, oy + Math.sin(w) * l, 4, PL.aus); }
    for (let i = 0; i < 11; i++) { const w = i / 11 * Math.PI * 2 + Rr() * 0.4, l = ro * (0.5 + Rr() * 0.7); linie(ox, oy, ox + Math.cos(w) * l, oy + Math.sin(w) * l, 2, rgba(PL.glut, 0.95)); }
    scheibe(ox, oy, ro * 0.4, ro * 0.34, PL.kern); }
  // Schmuck je Modus
  if (q.modus === 'zeit') {
    reihe.forEach(r => { if (r.p.tiefe > 0) return; for (let i = 3; i < r.pts.length - 1; i += 3) { const s = r.pts[i], v = r.pts[i + 1], dx = v.x - s.x, dy = v.y - s.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 3, ny = dx / l * 3; linie(s.x - nx, s.y - ny, s.x + nx, s.y + ny, 1, PL.kern); } });
    B.teile.forEach((s, i) => { if (reach < s.ab) return; const age = (a - s.ab / B.gmax * wachs) / 1000; if (age < 0) return; const yy = s.y - age * s.v * 3 * (q.rueckwaerts === false ? -1 : 1), ff = (age * 1.4 + s.f0) % 1; punkt(s.x + Math.sin(age * 4 + i) * 2, yy, 1, ff < 0.5 ? PL.kern : rgba(PL.glut2, 0.9)); });
  } else if (q.modus === 'raum') {
    B.teile.forEach(s => { if (reach < s.ab) return; const age = (a - s.ab / B.gmax * wachs) / 1000; if (age < 0 || age > 1.4) return; const x = s.x + Math.cos(s.w) * age * s.v * 4, y = s.y + Math.sin(s.w) * age * s.v * 4, f = 1 - age / 1.4; lg.globalAlpha = alpha * f;
      if (s.typ === 0) { lg.fillStyle = PL.aus; lg.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); lg.fillStyle = KERN_RAUM[1]; lg.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); lg.fillStyle = KERN_RAUM[0]; lg.fillRect(Math.round(x) - 2, Math.round(y) - 2, 2, 1); lg.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 3); }
      else { const dx = s.typ === 1 ? 1 : -1; linie(x - 3 * dx, y, x + 3 * dx, y, 1, KERN_RAUM[2]); linie(x + 3 * dx, y, x + 1 * dx, y - 2, 1, KERN_RAUM[0]); linie(x + 3 * dx, y, x + 1 * dx, y + 2, 1, KERN_RAUM[0]); } });
    lg.globalAlpha = alpha;
  } else {
    B.teile.forEach((s, i) => { if (reach < s.ab || i % 2) return; const age = (a - s.ab / B.gmax * wachs) / 1000; if (age < 0 || age > 0.9) return; lg.globalAlpha = alpha * (1 - age / 0.9); punkt(s.x + Math.cos(s.w) * age * s.v * 3, s.y + Math.sin(s.w) * age * s.v * 3 + age * age * 20, 1, PL.kern); }); lg.globalAlpha = alpha;
  }
  lg.globalAlpha = 1; return true;
}

/* ---------- Uhr (Zifferblatt über das Bild, Zeiger laufen) ---------- */
function zeichneUhr(q, t) {
  if (t < q.t0 || t > q.t1) return false; const PL = PAL.zeit, a = t - q.t0, f = clamp(a / Math.max(1, q.t1 - q.t0), 0, 1), ox = q.x / u, oy = q.y / u, r = (q.r || 60) / u;
  const ein = clamp(a / 260, 0, 1), aus = clamp((q.t1 - t) / 300, 0, 1), al = ein * aus * (q.a == null ? 0.9 : q.a), rr = r * (0.6 + 0.4 * (1 - Math.pow(1 - ein, 3)));
  lg.globalAlpha = al; kreis(ox, oy, rr + 2, 3, PL.aus); kreis(ox, oy, rr, 1, PL.kern); kreis(ox, oy, rr - 3, 1, rgba(PL.glut, 1)); kreis(ox, oy, rr * 0.62, 1, rgba(PL.glut2, 0.9));
  for (let i = 0; i < 12; i++) { const w = i / 12 * Math.PI * 2 - Math.PI / 2, l0 = rr - (i % 3 ? 3 : 6); linie(ox + Math.cos(w) * l0, oy + Math.sin(w) * l0, ox + Math.cos(w) * (rr - 1), oy + Math.sin(w) * (rr - 1), i % 3 ? 1 : 2, i % 3 ? PL.kern : '#fff'); }
  // Zeiger: bis 'stop' beschleunigt, danach eingefroren auf zwölf; nach 'rueckAb' rückwärts
  const stop = q.stop == null ? q.t1 : q.stop, ts = Math.min(t, stop) - q.t0, tempo = q.tempo || 1, rv = q.rueckAb != null && t > q.rueckAb ? -(t - q.rueckAb) * 0.012 : 0;
  const wm = ts < stop - q.t0 ? (ts * ts * 0.00002 * tempo) : (stop - q.t0) * (stop - q.t0) * 0.00002 * tempo, w1 = wm * 12 + rv * 12, w2 = wm + rv;
  const hand = (w, l, b, col) => linie(ox, oy, ox + Math.sin(w) * l, oy - Math.cos(w) * l, b, col);
  hand(w2, rr * 0.55, 3, PL.aus); hand(w1, rr * 0.82, 3, PL.aus); hand(w2, rr * 0.55, 1, '#fff'); hand(w1, rr * 0.82, 1, PL.kern);
  scheibe(ox, oy, 2, 2, PL.aus); scheibe(ox, oy, 1, 1, '#fff'); lg.globalAlpha = 1; return true;
}

/* ---------- Sog: Linien oder Ringe laufen zum Punkt (oder weg) ---------- */
function zeichneSog(q, t) {
  if (t < q.t0 || t > q.t1) return false; const PL = PAL[q.modus] || PAL.glas, a = t - q.t0, f = a / Math.max(1, q.t1 - q.t0), ox = q.x / u, oy = q.y / u, al = Math.min(1, a / 200) * Math.min(1, (q.t1 - t) / 220) * (q.a == null ? 0.8 : q.a);
  const R0 = Math.hypot(lo.width, lo.height) * 0.6; lg.globalAlpha = al;
  if (q.form === 'ringe') { const n = q.n || 4; for (let i = 0; i < n; i++) { const ph = (f * (q.tempo || 1.6) + i / n) % 1, r = R0 * (q.aus ? ph : 1 - ph) * 0.9 + 2; kreis(ox, oy, r, 1, i % 2 ? rgba(PL.glut, 1) : PL.kern, 0, 1); } }
  else { const n = q.n || 22, Rn = rng((q.seed || 3) * 13); for (let i = 0; i < n; i++) { const w = Rn() * Math.PI * 2, ph = (f * (q.tempo || 1.4) * (0.7 + Rn() * 0.8) + Rn()) % 1, l = 6 + Rn() * 16, r1 = R0 * (q.aus ? ph : 1 - ph) * 0.95 + 4, r0 = r1 + l * (q.aus ? -1 : 1) * (0.4 + f);
    linie(ox + Math.cos(w) * r0, oy + Math.sin(w) * r0, ox + Math.cos(w) * r1, oy + Math.sin(w) * r1, 1, i % 3 ? rgba(PL.glut, 1) : PL.kern); } }
  lg.globalAlpha = 1; return true;
}

/* ---------- Vollbild-Effekte (feine Auflösung) ---------- */
function zeichneSchleier(q, t) {
  if (t < q.t0 || t > q.t1) return false; const a = t - q.t0, fi = q.fin ? clamp(a / q.fin, 0, 1) : 1, fo = q.fout ? clamp((q.t1 - t) / q.fout, 0, 1) : 1, al = (q.a == null ? 0.5 : q.a) * fi * fo * (1 + 0.08 * Math.sin(a * 0.02));
  const x = (q.x == null ? W / 2 : q.x), y = (q.y == null ? H / 2 : q.y), r = Math.hypot(W, H) * 0.62, gr = cx.createRadialGradient(x, y, r * 0.18, x, y, r);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, q.farbe || 'rgba(10,5,30,1)'); cx.globalAlpha = clamp(al, 0, 1); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; return true;
}
function zeichneInv(q, t) {
  if (t < q.t0 || t > q.t1) return false; const k = Math.floor((t - q.t0) / 34); if (k % 2) return true;
  cx.globalCompositeOperation = 'difference'; cx.fillStyle = q.farbe || '#fff'; cx.globalAlpha = q.a == null ? 1 : q.a; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; return true;
}
function zeichneGlitch(q, t, scene) {
  if (t < q.t0 || t > q.t1) return false; const gc = scene && scene.game && scene.game.canvas; if (!gc) return false;
  const a = (t - q.t0) / Math.max(1, q.t1 - q.t0), st = Math.floor((t - q.t0) / 48), R = rng((q.seed || 5) * 991 + st * 37), amp = (q.amp || 30) * (1 - a * 0.7), k = gc.width / W;
  const Bh = scene.L && scene.L.buehne ? scene.L.buehne : { x: 0, y: 0, w: W, h: H }, bx0 = Math.max(0, Bh.x), by0 = Math.max(0, Bh.y), bw = Math.min(W - bx0, Bh.w), bh = Math.min(H - by0, Bh.h);
  cx.imageSmoothingEnabled = false;
  if (q.modus === 'raum') {   // Blöcke rutschen auseinander
    const nx = 6, ny = 4, cw = bw / nx, ch = bh / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (R() < 0.45) continue; const dx = Math.round((R() - 0.5) * 2 * amp), dy = Math.round((R() - 0.5) * 2 * amp * 0.5), x = bx0 + i * cw, y = by0 + j * ch;
      cx.drawImage(gc, x * k, y * k, cw * k, ch * k, x + dx, y + dy, cw, ch); if (R() < 0.25) { cx.globalAlpha = 0.5; cx.drawImage(gc, x * k, y * k, cw * k, ch * k, x - dx, y - dy, cw, ch); cx.globalAlpha = 1; } }
  } else {   // Streifen verschieben sich seitwärts, Farbränder
    const n = q.n || 12; let y = by0; for (let i = 0; i < n && y < by0 + bh; i++) { const h = Math.max(4, Math.round(bh / n * (0.4 + R() * 1.2))), hh = Math.min(h, by0 + bh - y), dx = R() < 0.35 ? 0 : Math.round((R() - 0.5) * 2 * amp);
      if (dx) { cx.drawImage(gc, bx0 * k, y * k, bw * k, hh * k, bx0 + dx, y, bw, hh); cx.globalAlpha = 0.35; cx.globalCompositeOperation = 'lighter'; cx.drawImage(gc, bx0 * k, y * k, bw * k, hh * k, bx0 + dx * 1.6, y, bw, hh); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; } y += hh; }
  }
  return true;
}
function zeichneWort(q, t) {
  if (t < q.t0 || t > q.t1) return false; const a = t - q.t0, f = a / Math.max(1, q.t1 - q.t0), al = Math.min(1, a / 120) * Math.min(1, (q.t1 - t) / 220), x = q.x + (q.dx || 0) * f, y = q.y + (q.dy || 0) * f, px = Math.round((q.gr || 22) * (0.8 + 0.4 * Math.sin(f * Math.PI)));
  cx.globalAlpha = al; cx.font = '700 ' + px + 'px Fredoka, Nunito, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = Math.max(3, px / 4); cx.lineJoin = 'round'; cx.strokeStyle = '#120a36'; cx.fillStyle = q.col || '#e6dcff';
  cx.strokeText(q.text, Math.round(x), Math.round(y)); cx.fillText(q.text, Math.round(x), Math.round(y)); cx.globalAlpha = 1; return true;
}

/* ---------- Ein Bild malen ---------- */
const FEIN = { lschl: zeichneSchleier, lglt: zeichneGlitch, linv: zeichneInv, lwort: zeichneWort }, GROB = { lriss: zeichneRiss, luhr: zeichneUhr, lsog: zeichneSog };
L.arten = Object.assign({}, FEIN, GROB);
L.zeichne = function (listen, scene) {
  flaeche(); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H); lg.clearRect(0, 0, lo.width, lo.height); lg.globalAlpha = 1;
  let hat = false;
  listen.forEach(([its, t]) => its.forEach(q => { if (q.k === 'lglt' && zeichneGlitch(q, t, scene)) hat = true; }));
  listen.forEach(([its, t]) => its.forEach(q => { if (q.k === 'lriss' && zeichneScherben(q, t, scene)) hat = true; }));
  listen.forEach(([its, t]) => its.forEach(q => { if (q.k === 'lschl' && zeichneSchleier(q, t)) hat = true; }));
  listen.forEach(([its, t]) => its.forEach(q => { const f = GROB[q.k]; if (f && f(q, t, scene)) hat = true; }));
  cx.imageSmoothingEnabled = false; cx.drawImage(lo, 0, 0, lo.width, lo.height, 0, 0, lo.width * u, lo.height * u);
  listen.forEach(([its, t]) => its.forEach(q => { if (q.k === 'lwort' && zeichneWort(q, t)) hat = true; }));
  listen.forEach(([its, t]) => its.forEach(q => { if (q.k === 'linv' && zeichneInv(q, t)) hat = true; }));
  cv.style.display = hat ? 'block' : 'none'; schmutzig = hat;
};

/* ---------- Anbindung an Phaser: nach jedem Bild malen ---------- */
const gebunden = new WeakSet();
L.binde = function (scene) {
  try { const g = scene && scene.game; if (!g || gebunden.has(g)) return; gebunden.add(g); g.events.on('postrender', L._post); } catch (e) { L.log.push('binde ' + e.message); }
};
L._post = function () {
  const jetzt = performance.now(), sz = L._szene, lst = [];
  if (L._plan && jetzt - L._plan.stamp < 400) lst.push([L._plan.its, L._plan.t]); else L._plan = null;
  if (L._seq) { const t = jetzt - L._seq.t0; if (t > L._seq.dauer) L._seq = null; else lst.push([L._seq.its, t]); }
  if (lst.length) { try { L.zeichne(lst, sz || (L._plan && L._plan.scene)); } catch (e) { L.log.push('zeichne ' + e.message); L._seq = null; L._plan = null; L.leeren(); } }
  else if (schmutzig) L.leeren();
};
setInterval(() => { if (schmutzig && !L._seq && !(L._plan && performance.now() - L._plan.stamp < 400)) L.leeren(); }, 400);
window.addEventListener('resize', () => { if (cv) { cv.width = 0; } });

// Spieler (fx-kern.js): pro Bild die Zeit des Plans melden, am Ende aufräumen
(function () {
  const S = FX.Spieler && FX.Spieler.prototype; if (!S || S.zeige.__leg) return;
  const z0 = S.zeige, e0 = S.ende;
  S.zeige = function (t) { const r = z0.apply(this, arguments); try { const its = this._legIts || (this._legIts = (this.P.items || []).filter(q => q.k && L.arten[q.k])); if (its.length) { L.binde(this.scene); L._szene = this.scene; L._plan = { its, t, scene: this.scene, stamp: performance.now() }; } } catch (e) { L.log.push('zeige ' + e.message); } return r; };
  S.ende = function () { L._plan = null; const r = e0.apply(this, arguments); return r; };
  S.zeige.__leg = true;
})();

/* ---------- Auftritt eines legendären Gegners ---------- */
L.auftritt = function (scene, art, sek) {
  try {
    if (!scene || !scene.foe) return; L.binde(scene); L._szene = scene;
    const modus = L.modus(art), P = PAL[modus], T = Math.round((sek == null ? 0.71 : sek) * 1000), f = scene.foe, s = (scene.L && scene.L.s) || 2, x = f.x, y = (scene.foeHome ? scene.foeHome.y : f.y) - (f.height || 80) * s * 0.45, seed = 40 + (modus === 'raum' ? 1 : modus === 'zeit' ? 2 : 3);
    const its = [
      { k: 'lschl', t0: 0, t1: T + 2000, farbe: modus === 'zeit' ? 'rgba(30,20,4,1)' : 'rgba(14,6,40,1)', a: 0.7, fin: Math.max(200, T * 0.8), fout: 1100, x, y },
      { k: 'lsog', t0: 0, t1: T, x, y, modus, form: modus === 'zeit' ? 'ringe' : 'linien', n: modus === 'zeit' ? 4 : 30, tempo: 1.7, a: 0.85, aus: false, seed },
      { k: 'lglt', t0: T - 50, t1: T + 430, amp: 54, n: 14, modus, seed },
      { k: 'linv', t0: T, t1: T + 70, a: 1 },
      { k: 'lriss', t0: T, wachs: 380, halt: 1500, aus: 900, t1: T + 2780, modus, x, y, n: 11, reich: 1.2, seed, loch: 12, scherben: 24 },
      { k: 'lglt', t0: T + 560, t1: T + 760, amp: 20, n: 9, modus, seed: seed + 1 },
      { k: 'lriss', t0: T + 760, wachs: 300, halt: 500, aus: 700, t1: T + 2260, modus, x: clamp(x + (x < W / 2 ? 1 : -1) * W * 0.3, 20, W - 20), y: clamp(y - H * 0.22, 20, H - 20), n: 6, reich: 0.7, seed: seed + 3, loch: 6, scherben: 12 }
    ];
    if (modus === 'zeit') its.push({ k: 'luhr', t0: Math.round(T * 0.2), t1: T + 1700, x, y, r: Math.min(W, H) * 0.34, tempo: 1.6, stop: T, a: 0.9, rueckAb: T + 900 });
    if (modus === 'raum') ['sobre', 'debajo', 'entre', 'detrás', 'a la derecha', 'delante'].forEach((tx, i) => { const w = i / 6 * Math.PI * 2 + 0.5; its.push({ k: 'lwort', t0: T + 120 + i * 90, t1: T + 1500 + i * 60, x: x + Math.cos(w) * 70, y: y + Math.sin(w) * 50, dx: Math.cos(w) * Math.min(W, H) * 0.45, dy: Math.sin(w) * Math.min(W, H) * 0.34, text: tx, gr: 20 }); });
    L._seq = { t0: performance.now(), its, dauer: T + 2900 };
  } catch (e) { L.log.push('auftritt ' + e.message); }
};

/* ---------- Rückspulen (Chronologia, Stufe 2): kleine Uhr läuft rückwärts, Ringe ziehen sich zusammen ---------- */
L.rueckspulen = function (scene) {
  try {
    const f = scene && scene.ally; if (!f || (L.aus && L.aus())) return; L.binde(scene); L._szene = scene;
    const s = (scene.L && scene.L.s) || 2, x = f.x, y = f.y - (f.height || 80) * s * 0.5, d = Math.min(W, H);
    L._seq = { t0: performance.now(), dauer: 1500, its: [
      { k: 'lsog', t0: 0, t1: 1100, x, y, modus: 'zeit', form: 'ringe', n: 3, tempo: 1.4, a: 0.7, aus: false, seed: 77 },
      { k: 'luhr', t0: 60, t1: 1350, x, y, r: d * 0.2, tempo: 1.6, stop: 60, rueckAb: 60, a: 0.9 },
      { k: 'lglt', t0: 0, t1: 220, amp: 22, n: 8, modus: 'zeit', seed: 78 }
    ] };
  } catch (e) { L.log.push('rueckspulen ' + e.message); }
};

/* ---------- Aura: Funken kreisen um legendäre Monster im Kampf ---------- */
const AURA_N = 12;
L.aura = function (scene, time) {
  try {
    const A = scene._aura || (scene._aura = {});
    [['foe', 'foeInfo'], ['ally', 'allyInfo']].forEach(([n, info]) => {
      const sp = scene[n], inf = scene[info]; let a = A[n];
      const soll = sp && sp.active && inf && sp.alpha > 0.85 && L.istLegendaer(inf.art);
      if (!soll) { if (a) { a.forEach(im => im.setVisible(false)); } return; }
      if (!a) { if (LX.Arena && LX.Arena.pxKey) LX.Arena.pxKey(scene); a = A[n] = []; for (let i = 0; i < AURA_N; i++) a.push(scene.add.image(0, 0, 'lx-px').setDepth(8.05).setVisible(false)); scene.events.once('shutdown', () => { Object.keys(A).forEach(k => delete A[k]); }); }
      const modus = L.modus(inf.art), P = PAL[modus], s = Math.max(1, Math.round((scene.L && scene.L.s) || 2)), w = (sp.width || 80) * s * 0.55, h = (sp.height || 80) * s;
      const cx0 = sp.x, cy0 = sp.y - h * 0.5, cols = modus === 'raum' ? [0xbfa8ff, 0x38d8ff, 0xffffff] : modus === 'zeit' ? [0xffe08a, 0x4fd6c2, 0xffffff] : [0xffe9a8, 0xffffff, 0xffd23f];
      a.forEach((im, i) => {
        let x, y, tief = false, al = 0.9, g = 1;
        if (modus === 'zeit') { const r = i < 8 ? 1 : 0.62, k = i < 8 ? i / 8 : (i - 8) / 4, w0 = k * Math.PI * 2 + (i < 8 ? 0 : time / 700) ; x = cx0 + Math.sin(w0) * w * r * 1.05; y = cy0 - Math.cos(w0) * h * 0.5 * r; g = i < 8 ? (i % 2 ? 1 : 2) : 1; al = i < 8 ? 0.7 : 0.95; tief = false; }
        else { const w0 = time / (modus === 'raum' ? 780 : 1100) + i * Math.PI * 2 / AURA_N, rz = Math.sin(w0 * 0.5 + i); x = cx0 + Math.cos(w0) * w * (1 + 0.1 * (i % 3)); y = cy0 + Math.sin(w0) * h * 0.14 + Math.sin(w0 * 0.7 + i) * h * 0.22; tief = Math.sin(w0) < 0; g = tief ? 1 : 2; al = tief ? 0.55 : 0.95; }
        im.setVisible(true).setPosition(Math.round(x / s) * s, Math.round(y / s) * s).setScale(g * s).setTint(cols[i % 3]).setAlpha(al).setDepth(tief ? 2.95 : 8.05).setBlendMode(1);
      });
    });
  } catch (e) { L.log.push('aura ' + e.message); }
};
(function () {
  const K = LX.Kampfeffekte; if (!K || !K.atmen || K.atmen.__leg) return; const o = K.atmen;
  K.atmen = function (scene, time) { const r = o.apply(this, arguments); L.aura(scene, time); return r; }; K.atmen.__leg = true;
})();

// Ohne Ton-Modul (#aus-ton) gibt es keinen Auftritt über den Ton – dann startet der Film mit dem Auftritt des Gegners
(function () {
  const K = LX.Kampfeffekte; if (!K || !K.intro || K.intro.__leg) return; const oi = K.intro;
  K.intro = function (scene) { try { const art = scene && scene.foeInfo && scene.foeInfo.art; if (LX.Audio && LX.Audio.aus && L.istLegendaer(art)) L.auftritt(scene, art, 0.5); } catch (e) {} return oi.apply(this, arguments); }; K.intro.__leg = true;
})();
})();
