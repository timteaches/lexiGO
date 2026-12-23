/* =====================================================================
   lexiGÓ 8.0 – Bewegung im Kampf, Teil 1: Werkzeugkasten (LX.Bewegung80)
   Bis 7.0 machten die Monster höchstens einen Satz nach vorn, den Rest erledigten Effekte. Jetzt bewegen sich die Körper selbst:
   abheben, aus dem Bild steigen, Sturzflug, Salto, Blitzschritt, eingraben, und das Ziel fliegt, prallt auf und rappelt sich hoch.
     Lauf      Schlüsselbilder eines Körpers, die sich den letzten Zustand merken: lauf.zu(ms, {dx, dy, h, r, sx, sy, f, al}, Übergang, {eh, er})
     satz      Absprung mit Ducken, Strecken, Staub           heim     zurück an den Platz (Rückwärtssalto oder Gleiten)
     aufprall  Hitstop, Impact-Bild, Krater, Ringe, Trümmer, Kamera, Comicwort (kraft 1–3)
     Ziel      wegwerfen (fliegt, prallt ab, hüpft zurück) · hochwerfen (Luft, Drehung, zweiter Aufprall) · platt · zucken
   Maße in Bildschirmpunkten (s = Größe eines Bildpunkts). frei: true heißt, der Körper darf die Bühne verlassen.
   ===================================================================== */
(function () {
'use strict';
const A = LX.Attacken, FX = LX.FX, Art = LX.Art; if (!A || !FX || !LX.V80 || LX.V80.aus('kampf80')) return;
const hx = FX.hexInt, lerp = FX.lerp, clamp = FX.clamp, STD = A.STD;

/* ---------- Neue Effekt-Bilder ---------- */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };
// Krater: aufgerissener Boden mit Rissen (4 Bilder: aufreißen, voll, verblassen über fout)
FX.registriere('krater80', ({ r = 26, seed = 3 }) => {
  const n = 4, fw = r * 2 + 14, fh = Math.round(r * 0.95) + 10, { c, g } = cv(fw * n, fh), R = FX.rng(seed), risse = [];
  for (let k = 0; k < 9; k++) risse.push([k / 9 * Math.PI * 2 + R() * 0.5, 0.75 + R() * 0.45, R() * 0.5 - 0.25]);
  for (let i = 0; i < n; i++) { const f = [0.45, 0.8, 1, 1][i], cx = fw * i + fw / 2, cy = fh / 2, px = (x, y, w, h, f2) => { g.fillStyle = f2; g.fillRect(Math.round(x), Math.round(y), w, h); };
    risse.forEach(([w, l, kn]) => { let x = cx, y = cy; const L = r * l * f; for (let q = 0; q < L; q++) { const ww = w + kn * Math.sin(q / 4); x += Math.cos(ww); y += Math.sin(ww) * 0.42; px(x, y, q < L * 0.5 ? 2 : 1, 1, '#2a1c22'); if (q % 3 === 0) px(x, y + 1, 1, 1, '#c9b48c'); } });
    Art.ell(g, cx, cy, r * 0.5 * f, r * 0.22 * f, '#6b5646'); Art.ell(g, cx, cy + 1, r * 0.42 * f, r * 0.17 * f, '#3a2a2a'); Art.ell(g, cx, cy + 1, r * 0.26 * f, r * 0.1 * f, '#1f1518'); }
  return { c, n, fw, fh };
});
// Schlagschatten, der beim Sturz unter dem Ziel wächst
FX.registriere('schatten80', ({ r = 22 }) => { const n = 5, fw = r * 2 + 4, fh = r + 4, { c, g } = cv(fw * n, fh); for (let i = 0; i < n; i++) { const f = 0.3 + 0.7 * i / (n - 1); Art.ell(g, fw * i + fw / 2, fh / 2, r * f, r * 0.42 * f, '#1c1530'); } return { c, n, fw, fh }; });
// Comicwort auf Zackenfläche: ¡PUM! ¡ZAS! ¡CRAC! (wächst über 3 Bilder)
FX.registriere('wort80', ({ t = '¡PUM!', col = '#ffd23f', z = 2 }) => {
  const tw = Art.textWidth(t, z), n = 3, fw = tw + 30, fh = 14 * z + 22, { c, g } = cv(fw * n, fh);
  for (let i = 0; i < n; i++) { const cx = fw * i + fw / 2, cy = fh / 2, f = [0.7, 1.08, 1][i], zack = 14;
    [['#1c1530', 3], [col, 0], ['#fff8e4', -4]].forEach(([fb, plus]) => { g.fillStyle = fb; g.beginPath(); for (let k = 0; k < zack * 2; k++) { const w = k / (zack * 2) * Math.PI * 2, q = k % 2 ? 0.78 : 1, x = cx + Math.cos(w) * ((fw / 2 - 4) * q * f + plus), y = cy + Math.sin(w) * ((fh / 2 - 4) * q * f + plus); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); });
    if (i) { const x = Math.round(cx - tw / 2), y = Math.round(cy - 3.5 * z); [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2]].forEach(([a, b]) => Art.drawText(g, t, x + a * z * 0.5, y + b * z * 0.5, '#1c1530', z)); Art.drawText(g, t, x, y, '#e8443a', z); } }
  const d = g.getImageData(0, 0, c.width, c.height); for (let k = 3; k < d.data.length; k += 4) d.data[k] = d.data[k] > 120 ? 255 : 0; g.putImageData(d, 0, 0);   // harte Kanten
  return { c, n, fw, fh };
});
const WORT = ['¡PUM!', '¡ZAS!', '¡PAF!', '¡CRAC!', '¡BUM!'];

/* ---------- Ein Körper und sein Weg ---------- */
const pose = FX.Spieler.prototype.pose;
class Lauf {
  constructor(pl, c, wer) { this.pl = pl; this.c = c; this.wer = wer || 'a'; this.K = this.wer === 'z' ? pl.tgt : pl.att; this.q = { dx: 0, dy: 0, h: 0, r: 0, sx: 1, sy: 1, f: 'base', al: 1, fl: 0 }; this.t = 0; this.pos = this.wer === 'z' ? c.ziel : c.von; this.zu(0, {}); }
  zu(t, o, e, x) { Object.assign(this.q, o || {}); const q = this.q; this.K.push(Object.assign({ t: Math.round(t), dx: Math.round(q.dx), dy: Math.round(q.dy), h: Math.max(0, Math.round(q.h)), r: q.r, sx: q.sx, sy: q.sy, f: q.f, al: q.al, fl: q.fl, e: e || 'lin', frei: true }, x || {})); this.t = t; return this; }
  // volle Drehungen auf 0 zurücksetzen, ohne dass man es sieht
  gerade(t) { this.zu(t, { r: 0 }); return this; }
  wo(t) { const S = pose.call(null, this.K, t); return { x: this.pos.x + S.dx, y: this.pos.y + S.dy - S.h, boden: this.pos.y + S.dy, h: S.h }; }
}

/* ---------- Werkzeuge (b = Baukasten je Attacke) ---------- */
function kasten(pl, c, n) {
  pl.knapp = true; const s = c.s, ux = c.ux, uy = c.uy, face = c.face, B = c.B, col = c.farbe, L = new Lauf(pl, c, 'a'), Z = new Lauf(pl, c, 'z');
  const zd = { dx: c.ziel.x - c.von.x, dy: c.ziel.y - c.von.y }, mitteZ = { x: c.ziel.x, y: c.ziel.y - c.th * 0.4 };
  const rechts = B.x + B.w - c.tw * 0.42, links = B.x + c.tw * 0.42;
  const b = {
    L, Z, zd, n, s, col, face, ux, uy, mitteZ,
    ton(t, name, v) { pl.add({ k: 'ton', t0: Math.round(t), n: name, v }); return b; },
    // Bodenpunkt vor (f > 0) oder hinter (f < 0) dem Ziel
    vor(f, dy) { return { dx: zd.dx - face * (c.aw + c.tw) * 0.5 * f, dy: zd.dy + (dy || 0) * s, fl: f < 0 ? 1 : 0 }; },
    raus(dy) { return c.von.y + (dy || 0) - B.y + c.ah * 1.2; },          // Höhe, ab der der Körper über dem Bildrand ist
    decke(dy, f) { return Math.max(c.ah * 0.4, (c.von.y + (dy || 0) - B.y - c.ah * 0.75) * (f || 1)); },   // Höhe gerade noch im Bild
    staub(x, y, t, r, z) { pl.sp('rauch', { pal: ['#a39478', '#cdbf9e', '#efe6cc'], r: r || 11, seed: z || 1 }, t, t + 420, { x, y }, { x: x + (z || 0) * 5 * s, y: y - 3 * s }, { d: 2.8, sc: 0.9, sc1: 1.45, e: 'out', fout: 180 }); return b; },
    ducken(t, d, k) { L.zu(t + (d || 150), { f: 'duck', sx: 1 + 0.10 * (k || 1), sy: 1 - 0.14 * (k || 1) }, 'out'); return t + (d || 150); },
    aufladen(t, d, farbe, r) { const m = c.mitte, f = farbe || col; pl.sammeln({ x: m.x, y: m.y, t0: t, n: 10 + n * 6, r0: 22, r1: 40 + n * 6, cols: [0xffffff, f, FX.rampe([hx(f), 0xffffff], 0.5)], life: [170, 300], streu: d * 0.6, add: true, seed: 9 }); STD.sigil(pl, c, t, t + d, f, (r || 22) + n * 3); b.ton(t, 'laden'); return t + d; },
    // Absprung vom Boden: ducken, strecken, hoch (Ziel-Bodenpunkt optional); gibt die Zeit am höchsten Punkt zurück
    satz(t, d, h, o) { o = o || {}; const t1 = b.ducken(t, o.duck || 130, 1.25), p = L.wo(t1); L.zu(t1 + 40, { f: 'lang', sx: 0.88, sy: 1.16, h: 5 * s }, 'in'); const e = Object.assign({ h, sx: o.sx || 0.94, sy: o.sy || 1.06, f: o.f || 'streck' }, o.zu || {}); L.zu(t1 + 40 + d, e, o.e || 'lin', { eh: 'out' });
      b.staub(p.x - 12 * s, p.boden - 5 * s, t1 + 20, 10 + n * 2, -1).staub(p.x + 12 * s, p.boden - 5 * s, t1 + 30, 10 + n * 2, 1); pl.sp('ring', { col: '#efe6cc', r: 20 + n * 4, squash: 0.42, th: 2 }, t1 + 20, t1 + 280, { x: p.x, y: p.boden - 2 * s }, null, { d: 2.7, fout: 130 }); b.ton(t1 + 10, 'absprung'); if (h > c.ah) b.ton(t1 + 40, 'steig'); return t1 + 40 + d; },
    nach(t0, t1, farbe, a, schritt) { pl.geist('a', Math.round(t0), Math.round(t1), { tint: farbe == null ? hx(col) : farbe === false ? null : hx(farbe), a: a || 0.42, leben: 190, schritt: schritt || 26 }); return b; },
    // Teilchen entlang der Flugbahn (Funken, Flammen, Federn …)
    schweif(t0, t1, o) { const N = o.n || 14; for (let i = 0; i < N; i++) { const t = lerp(t0, t1, i / Math.max(1, N - 1)), p = L.wo(t); if (o.name) pl.sp(o.name, Object.assign({}, o.par), t, t + (o.life || 300), { x: p.x + (pl.R() - 0.5) * 14 * s, y: p.y - c.ah * (0.2 + pl.R() * 0.5) }, { x: p.x - ux * 10 * s, y: p.y - c.ah * 0.3 - (o.auf || 0) * s }, { d: 5.2, sc: 0.8, sc1: o.sc1 || 0.5, fout: 140, add: !!o.add, modus: 'schleife', fps: 12 });
      else pl.teile({ x: p.x, y: p.y - c.ah * 0.4, t0: t, n: 2, cols: o.cols || [0xffffff, hx(col)], spd: [20, 80], g: o.g == null ? 60 : o.g, life: [180, 380], gr: o.gr || [1, 3], add: !!o.add, breit: 18, hoch: 20, seed: 50 + i, d: 5.3 }); } return b; },
    linien(t0, t1, w, o) { pl.add(Object.assign({ k: 'lin', t0: Math.round(t0), t1: Math.round(t1), w, n: 16 + n * 6, len: 34 + n * 8, v: 2.6, a: 0.5, cols: [0xffffff, 0xffffff, hx(col)] }, o || {})); return b; },
    schatten(t0, t1, r) { pl.sp('schatten80', { r: r || 20 }, t0, t1, { x: c.ziel.x, y: c.ziel.y - 2 * s }, null, { d: 2.65, al: 0.5, fin: 60 }); return b; },
    /* Einschlag beim Ziel; kraft 1–3. Gibt das Ende des Hitstops zurück */
    aufprall(T, kraft, o) {
      o = o || {}; const k = clamp(kraft, 1, 3), ST = Math.round(o.stopp || 55 + k * 32), T2 = T + ST, p = o.p || mitteZ, bo = o.boden || { x: c.ziel.x, y: c.ziel.y }, f = o.farbe || col;
      if (o.treffer !== false) pl.hit(T);
      if (o.treffer !== false) { pl.impact(T, ST - 8, o.dunkel ? 'dunkel' : 'weiss', f, p, { n: 16 + k * 6, r: 56 + k * 16, seed: 3 + k, sc: 2 }); pl.blitz(T, T + 80, 0xffffff, 0.25 + k * 0.14); }   // nur der Haupttreffer blitzt über die ganze Bühne (kein Flackern bei Serien)
      pl.sp('stern', { col: f, r: 11 + k * 5, n: 5 }, T2 - 10, T2 + 240, p, null, { d: 8.5, sc: 1.2 });
      STD.welle(pl, c, T2, '#ffffff', 16 + k * 9); if (p === mitteZ && k > 1) STD.welle(pl, c, T2 + 60, f, 26 + k * 12);
      pl.teile({ x: p.x, y: p.y, t0: T2, n: 10 + k * 8, cols: [0xffffff, f, FX.rampe([hx(f), 0xffffff], 0.45)], spd: [150, 260 + k * 90], g: 260, life: [220, 520], gr: [1, 3], hor: k > 2, len: k > 2 ? 3 : 1, seed: 12 + k });
      if (o.krater !== false && (o.unten || k > 2)) { pl.sp('krater80', { r: 20 + k * 6, seed: 2 + k }, T, T + 900 + k * 120, { x: bo.x, y: bo.y - 2 * s }, null, { d: 2.45, fout: 380 }); for (let i = 0; i < 2 + k; i++) { const sd = i % 2 ? 1 : -1; b.staub(bo.x + sd * (10 + i * 7) * s, bo.y - 5 * s, T2 + i * 24, 10 + k * 2, sd * (1 + i * 0.5)); }
        pl.teile({ x: bo.x, y: bo.y - 4 * s, t0: T2, n: 8 + k * 6, cols: ['#8a7356', '#cdbf9e', '#5a4636'], ang: [200, 340], spd: [160, 300 + k * 50], g: 760, life: [380, 720], gr: [2, 3], gEnde: 2, fout: 0.25, breit: 24, seed: 29 }); }
      for (let i = 0; i < Math.min(3, k + (o.unten ? 1 : 0)); i++) pl.sp('ring', { col: i % 2 ? '#ffffff' : f, r: 26 + k * 7 + i * 10, squash: 0.44, th: 3 }, T2 + i * 60, T2 + 320 + i * 60, { x: bo.x, y: bo.y - 2 * s }, null, { d: 2.7, fout: 130 });
      pl.wackeln(T2 - 10, 170 + k * 80, 0.9 + k * 1.25, 5 + k); pl.zoom(T, 330 + k * 60, 1.02 + k * 0.028, p); b.ton(T, 'schlag', k); if (o.unten) b.ton(T + 20, 'boden');
      if (o.wort !== false && k > 1 && (!pl._wort || o.wort)) { pl._wort = true; const links2 = p.x > B.x + B.w * 0.55; pl.sp('wort80', { t: typeof o.wort === 'string' ? o.wort : WORT[(c.seed || 1) % WORT.length], col: f, z: k > 2 ? 3 : 2 }, T2, T2 + 520, { x: clamp(p.x + (links2 ? -1 : 1) * (34 + k * 4) * s, B.x + 60 * s * 0.6, B.x + B.w - 60 * s * 0.6), y: Math.max(B.y + 46 * s, p.y - 34 * s) }, null, { d: 8.9, e: 'out', fout: 160, sc: 0.9 }); }
      return T2;
    },
    /* ---------- Reaktionen des Ziels ---------- */
    halt(T, T2, o) { Z.zu(T - 15, {}); Z.zu(T, Object.assign({ f: 'blitz', sx: 1.12, sy: 0.88 }, o || {}), 'lin', { tint: 0xffffff }); Z.zu(T2 - 5, {}, 'lin', { tint: 0xffffff }); Z.zu(T2, { f: 'rueck' }, 'lin', { tint: null }); return T2; },
    zucken(T, d, o) { const T2 = T + (d || 70), q = Z.q, x = q.dx, y = q.dy; b.halt(T, T2 - 20); Z.zu(T2 + 20, { dx: x + ux * 7 * s, dy: y + uy * 4 * s, r: face * 10, sx: 1, sy: 1, f: 'rueck' }, 'out'); Z.zu(T2 + 80, Object.assign({ dx: x, dy: y, r: 0, f: 'base' }, o || {}), 'inout'); return T2 + 80; },
    // fliegt in Schlagrichtung weg, prallt einmal ab, rappelt sich hoch und springt zurück
    wegwerfen(T, T2, o) {
      o = o || {}; const w = (o.weit || 34 + n * 12) * s, hoch = (o.hoch || 26 + n * 10) * s, d = o.d || 270 + n * 20, dreh = (o.dreh == null ? 360 : o.dreh) * face, x1 = clamp(c.ziel.x + face * w, links, rechts) - c.ziel.x, y1 = clamp(uy * w * 0.35, -10 * s, 10 * s);
      b.halt(T, T2); Z.zu(T2 + d * 0.45, { dx: x1 * 0.5, dy: y1 * 0.5, h: hoch, r: dreh * 0.5, sx: 1, sy: 1, f: 'rueck' }, 'lin', { eh: 'out' }); Z.zu(T2 + d, { dx: x1, dy: y1, h: 0, r: dreh }, 'lin', { eh: 'in' });
      const la = T2 + d; Z.zu(la + 1, { r: 0, sx: 1.16, sy: 0.76, f: 'platt1' }); const gx = c.ziel.x + x1, gy = c.ziel.y + y1; b.staub(gx - 10 * s, gy - 5 * s, la, 11, -1).staub(gx + 10 * s, gy - 5 * s, la, 11, 1); pl.wackeln(la, 120, 1.4, 9); b.ton(la, 'boden');
      Z.zu(la + 90, { h: 8 * s, sx: 1, sy: 1, f: 'rueck' }, 'out'); Z.zu(la + 170, { h: 0, f: 'duck', sx: 1.06, sy: 0.92 }, 'in'); Z.zu(la + 270, { f: 'duck' }); b.ton(la + 280, 'plopp');
      Z.zu(la + 380, { dx: x1 * 0.5, dy: y1 * 0.5, h: 16 * s, sx: 0.96, sy: 1.05, f: 'base' }, 'lin', { eh: 'out' }); Z.zu(la + 480, { dx: 0, dy: 0, h: 0, sx: 1.06, sy: 0.92 }, 'lin', { eh: 'in' }); Z.zu(la + 550, { sx: 1, sy: 1 }, 'out'); return la + 550;
    },
    // in die Luft, Drehung, fällt mit eigenem Aufprall zurück; gibt { oben, unten, ende } zurück
    hochwerfen(T, T2, o) {
      o = o || {}; const h = o.h || Math.min(b.deckeZ(), (46 + n * 16) * s), d = o.d || 230 + n * 20, haenge = o.haenge || 0, dreh = (o.dreh == null ? 360 : o.dreh) * face; b.halt(T, T2);
      Z.zu(T2 + d, { h, r: dreh * 0.6, sx: 1, sy: 1, f: 'rueck' }, 'lin', { eh: 'out' }); if (haenge) Z.zu(T2 + d + haenge, { h: h + 3 * s, r: dreh * 0.75 }); const un = T2 + d + haenge + Math.round(d * 0.8);
      if (o.fallen !== false) b.fallen(un, dreh); return { oben: T2 + d, unten: un, ende: un + 330 };
    },
    fallen(un, dreh) { Z.zu(un, { h: 0, r: dreh || 0 }, 'lin', { eh: 'in' }); Z.zu(un + 1, { r: 0, sx: 1.2, sy: 0.7, f: 'platt1' }); const x = c.ziel.x + Z.q.dx, y = c.ziel.y + Z.q.dy; b.staub(x - 11 * s, y - 5 * s, un, 12, -1).staub(x + 11 * s, y - 5 * s, un, 12, 1); pl.sp('ring', { col: '#efe6cc', r: 30, squash: 0.44, th: 3 }, un, un + 300, { x, y: y - 2 * s }, null, { d: 2.7, fout: 120 }); pl.wackeln(un, 160, 1.8, 11); b.ton(un, 'boden');
      Z.zu(un + 90, { h: 7 * s, sx: 1, sy: 1, f: 'rueck' }, 'out'); Z.zu(un + 170, { h: 0, f: 'duck' }, 'in'); Z.zu(un + 250, { f: 'duck' }); Z.zu(un + 330, { dx: 0, dy: 0, f: 'base', r: 0, sx: 1, sy: 1 }, 'inout'); return un + 330; },
    deckeZ() { return Math.max(40 * s, c.ziel.y - B.y - c.th * 0.85); },
    platt(T, T2, d) { Z.zu(T - 15, {}); Z.zu(T, { f: 'blitz', sx: 1.3, sy: 0.55 }, 'lin', { tint: 0xffffff }); Z.zu(T2, { f: 'platt2', sx: 1.12, sy: 0.9 }, 'lin', { tint: null }); Z.zu(T2 + (d || 200), {}); Z.zu(T2 + (d || 200) + 90, { f: 'lang', sx: 0.9, sy: 1.18, h: 9 * s }, 'out'); Z.zu(T2 + (d || 200) + 180, { f: 'duck', sx: 1.06, sy: 0.93, h: 0 }, 'in'); Z.zu(T2 + (d || 200) + 260, { f: 'base', sx: 1, sy: 1 }, 'out'); return T2 + (d || 200) + 260; },
    /* ---------- Heimweg ---------- */
    heim(t, o) {
      o = o || {}; const d = o.d || 330, h = (o.h || 34) * s + L.q.h * 0.5, sx = L.q.dx, sy = L.q.dy, dreh = o.gleiten ? 0 : -360 * face; if (!o.sofort) { L.zu(t + 70, { f: 'duck', sx: 1.1, sy: 0.88, h: L.q.h }, 'out'); t += 70; b.ton(t, 'absprung'); }
      L.q.fl = 0; L.zu(t + d * 0.5, { dx: sx * 0.45, dy: sy * 0.45, h, r: L.q.r + dreh * 0.5, sx: 0.96, sy: 1.04, f: o.gleiten ? 'streck' : 'duck' }, 'lin', { eh: 'out' }); L.zu(t + d, { dx: 0, dy: 0, h: 0, r: L.q.r + dreh * 0.5 }, 'lin', { eh: 'in' });
      L.zu(t + d + 1, { r: 0, f: 'duck', sx: 1.12, sy: 0.86 }); b.staub(c.von.x - 9 * s, c.von.y - 4 * s, t + d, 9, -1).staub(c.von.x + 9 * s, c.von.y - 4 * s, t + d, 9, 1); L.zu(t + d + 120, { f: 'base', sx: 1, sy: 1 }, 'back'); return t + d + 120;
    },
    // Blitzschritt: verschwindet und taucht woanders auf
    blitz(t, ort, o) { const p = L.wo(t); pl.sp('rauch', { pal: ['#4a4066', '#8a7fae', '#d8d0ee'], r: 12, seed: 2 }, t, t + 300, { x: p.x, y: p.y - c.ah * 0.35 }, null, { d: 5.1, sc: 0.8, sc1: 1.3, fout: 140 }); L.zu(t, {}); L.zu(t + 30, { sx: 0.3, sy: 1.25, al: 0.2 }, 'in'); L.zu(t + 31, { al: 0 }); L.zu(t + 60, Object.assign({ sx: 0.3, sy: 1.25 }, ort)); L.zu(t + 90, Object.assign({ al: 1, sx: 1, sy: 1 }, o || {}), 'out'); b.ton(t, 'blinzeln'); return t + 90; }
  };
  return b;
}
LX.Bewegung80 = { Lauf, kasten, WORT };

/* ---------- Auch die Attacken aus 2.6 bis 7.0 treffen jetzt mit Körper: das Ziel hebt kurz ab und kippt ---------- */
const alt = A.Plan.prototype.reaktion;
A.Plan.prototype.reaktion = function (t, stopp, kraft, o) {
  if (o && o.ende === false) return alt.apply(this, arguments);
  const c = this.c, s = c.s, k = kraft || 1, fl = (o && o.flackern) || [0xffffff, 0xffd98a], t1 = t + stopp, w = ((o && o.rueck) || 9) * k * 1.7 * s, B = c.B, x1 = clamp(c.ziel.x + c.face * w, B.x + c.tw * 0.42, B.x + B.w - c.tw * 0.42) - c.ziel.x, h = (10 + 8 * k) * s;
  const z = (tt, dx, h2, r, f, e, x) => this.z(tt, dx, 0, f, e, Object.assign({ h: h2, r: r * c.face, frei: true }, x || {}));
  z(t - 20, 0, 0, 0, 'base'); z(t, 0, 0, 0, 'blitz', 'lin', { tint: 0xffffff, sx: 1.14, sy: 0.86 }); z(t1 - 6, 0, 0, 0, 'blitz', 'lin', { tint: 0xffffff, sx: 1.14, sy: 0.86 });
  z(t1, x1 * 0.1, 2 * s, 6, 'rueck', 'out', { tint: fl[0] }); z(t1 + 110, x1 * 0.6, h, 16, 'rueck', 'lin', { eh: 'out', tint: null }); z(t1 + 230, x1, 0, 4, 'rueck', 'lin', { eh: 'in' }); z(t1 + 232, x1, 0, 0, 'platt1', 'lin', { sx: 1.08, sy: 0.9 }); z(t1 + 300, x1, 0, 0, 'duck', 'out'); z(t1 + 360, x1, 0, 0, 'duck'); z(t1 + 450, x1 * 0.4, 6 * s, 0, 'base', 'lin', { eh: 'out' }); z(t1 + 530, 0, 0, 0, 'base', 'lin', { eh: 'in' });
  this.add({ k: 'ton', t0: t, n: 'schlag', v: Math.min(3, Math.round(k * 1.6)) }); return t1 + 530;
};
})();
