/* =====================================================================
   lexiGÓ 4.7 – Erizír: schwebende Kugel, um die Splitter kreisen (Bilder: werkzeuge/erizir_47.py)
     Ruhe        Körper und jeder Splitter sind eigene Teile des Bildes und schweben einzeln (Kampf 8 Bilder, Welt 4)
     Attacke     „Splittersturm“: Splitter lösen sich, drehen sich zum Ziel und schießen nacheinander ein; auf zweien steht ER und IR
     Splitterschild (Daten: monster.effekte, typ "splitterschild" { chance, prozent }) wirft einen Teil des Schadens zurück.
                 Der Gegner behält dabei mindestens 1 LP: Besiegen und Fangen bleiben Sache deiner Antworten.
   ===================================================================== */
(function () {
const A = LX.Art, AT = LX.Attacken, FX = LX.FX, E = LX.Effekte, B = LX.Battle, ID = 'mon_erizir';

/* ---------- Ruheanimation: zusammenhängende Teile einzeln bewegen ---------- */
const istEr = art => String(art || '').replace(/_k$/, '') === ID, cache = {};
function teile(src) {
  const w = src.width, h = src.height, d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, lab = new Int16Array(w * h), T = [];
  for (let s = 0; s < w * h; s++) { if (lab[s] || d[s * 4 + 3] < 10) continue; const id = T.length + 1, px = [s]; lab[s] = id;
    for (let k = 0; k < px.length; k++) { const x = px[k] % w, y = (px[k] / w) | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j, q = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !lab[q] && d[q * 4 + 3] >= 10) { lab[q] = id; px.push(q); } } }
    T.push(px); }
  T.sort((a, b) => b.length - a.length); return { w, h, d, T };
}
function bilder(src, n, tempo, hub) {
  const { w, h, d, T } = teile(src), mx = w / 2, my = h / 2;
  return Array.from({ length: n }, (_, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), o = g.createImageData(w, h), phi = f / n * Math.PI * 2 * tempo;
    for (let k = T.length - 1; k >= 0; k--) { const px = T[k], m = px[px.length >> 1], x0 = m % w - mx, y0 = ((m / w) | 0) - my, w0 = Math.atan2(y0, x0);
      const dy = k ? Math.round(Math.sin(phi + w0 * 2) * hub) : Math.round(Math.sin(phi) * 0.9), dx = k && hub > 1 ? Math.round(Math.cos(phi + w0 * 2) * 0.8) : 0;
      for (const q of px) { const x = q % w + dx, y = ((q / w) | 0) + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = q * 4, j = (y * w + x) * 4; o.data[j] = d[i]; o.data[j + 1] = d[i + 1]; o.data[j + 2] = d[i + 2]; o.data[j + 3] = d[i + 3]; } }
    g.putImageData(o, 0, 0); return c; });
}
const cv = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0); return c; };
const hatBild = () => A.hatSprite ? A.hatSprite(ID) : true;
const af = A.animFrames; A.animFrames = function (art, stufe, k) { if (!istEr(art) || !hatBild()) return af.apply(this, arguments); const key = [stufe || 1, k || 0].join(':'); return cache[key] || (cache[key] = bilder(cv(A.monsterBild(art, stufe || 1, 0, false, k)), 8, 1, 2)); };
const wf = A.weltFrames; A.weltFrames = function (art, quelle, stufe) { if (!istEr(art)) return wf.apply(this, arguments); const q = cv(quelle); return { idle: bilder(q, 4, 1, 1), lauf: bilder(q, 4, 1, 1) }; };

/* ---------- Attacke ---------- */
if (AT && FX && FX.Muster) {
  const M = FX.Muster, { R, ell, linie, bauen, reg } = M, OUT = '#06162a', STD = AT.STD, hx = FX.hexInt, TK = '#1fb0a8', GO = '#ffc93c', HE = '#8ff0dc';
  // Splitter: dreht sich um die eigene Achse
  reg('splitter47', ({ r = 7, gold = false, n = 6 }) => { const fw = r * 2 + 5, P = gold ? ['#a86a08', '#f0a818', '#ffe28a'] : ['#0b5f78', '#1fa8a0', '#7fe8d4'];
    return bauen(n, fw, fw, (g, i) => { const c = fw / 2, a = i / n * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
      for (const [dick, col] of [[r * 0.62 + 1.2, OUT], [r * 0.62, P[0]], [r * 0.46, P[1]], [r * 0.2, P[2]]]) for (let t = -r; t <= r; t += 0.5) { const b = dick * (1 - Math.abs(t) / (r + 0.6)); if (b > 0.35) ell(g, c + ux * t, c + uy * t, b, b, col); } }); });
  // Endung als Täfelchen: ER / IR
  reg('endung47', ({ t = 'ER' }) => { const tw = A.textWidth ? A.textWidth(t) : 12, fw = tw + 10, fh = 15; return bauen(1, fw, fh, g => { R(g, 0, 0, fw, fh, OUT); R(g, 1, 1, fw - 2, fh - 2, '#f0a818'); R(g, 1, 1, fw - 2, 2, '#ffe28a'); R(g, 3, 3, fw - 6, fh - 6, '#fff4d6'); A.drawText(g, t, 5, 4, '#0b5f78'); }); });
  const sturm = (pl, c, n) => {
    const s = c.s, ux = c.ux, uy = c.uy, T = [700, 760, 820][n - 1], ST = [80, 90, 110][n - 1], z = c.treff, R0 = pl.R, anz = [5, 8, 12][n - 1], wellen = n, takt = [0, 190, 180][n - 1], mi = c.am(0.5, [0.6, 0.55, 0.5][n - 1]), rad = [26, 32, 40][n - 1] * s;
    // 1 steigt auf, die Splitter kreisen schneller
    pl.a(0, 0, 0, 'base').a(220, 0, 0, 'glow', 'out', { h: 8 * s }).a(T - 180, -ux * 5 * s, -uy * 3 * s, 'glow', 'inout', { h: 12 * s }).a(T - 60, ux * 8 * s, uy * 4 * s, 'streck', 'in', { h: 9 * s }).a(T + ST + (wellen - 1) * takt + 60, ux * 6 * s, uy * 3 * s, 'glow', 'lin', { h: 8 * s }).a(T + ST + wellen * takt + 420, 0, 0, 'base', 'inout', { h: 0 });
    STD.sigil(pl, c, 0, T - 60, TK, 22 + n * 4); pl.dim(0, T + 60 + wellen * takt, 0.14 + n * 0.05, 260, 320);
    const mh = { x: mi.x, y: mi.y - 10 * s };
    pl.sammeln({ x: mh.x, y: mh.y, t0: 40, n: 10 + n * 4, r0: 22, r1: 38 + n * 4, cols: [hx(TK), hx(HE), hx(GO)], life: [180, 300], streu: T - 380, seed: 9, add: true });
    for (let k = 0; k < anz; k++) { const w0 = k / anz * Math.PI * 2, gold = k % 3 === 1, r = 5 + (k % 3) + (n === 3 ? 1 : 0), w = Math.min(wellen - 1, Math.floor(k / anz * wellen)), los = T - 170 + w * takt + (k % 4) * 22, trifft = T + w * takt + (k % 4) * 12;
      // Kreisbahn in vier Stücken, dann Schuss
      const p = q => ({ x: mh.x + Math.cos(w0 + q) * rad, y: mh.y + Math.sin(w0 + q) * rad * 0.62 }), t0 = 90 + k * 14, dt = (los - t0) / 4;
      for (let j = 0; j < 4; j++) pl.sp('splitter47', { r, gold }, t0 + j * dt, t0 + (j + 1) * dt + 8, p(j * (0.5 + j * 0.16)), p((j + 1) * (0.5 + (j + 1) * 0.16)), { modus: 'schleife', fps: 12, fin: j ? 0 : 80, fout: 0, d: Math.sin(w0) > 0 ? 8.2 : 5.6 });
      const ab = p(4 * 1.14), an = { x: z.x + (R0() - 0.5) * 26 * s, y: z.y + (R0() - 0.5) * 26 * s };
      pl.sp('splitter47', { r: r + 1, gold }, los, trifft, ab, an, { modus: 'schleife', fps: 24, e: 'in', d: 8.45, fout: 20 });
      pl.spur({ a: ab, b: an, t0: los + 20, t1: trifft, n: 4 + n, cols: gold ? [hx(GO), 0xfff0b0] : [hx(TK), hx(HE)], v: 16, vy0: 0, g: 40, gr: [1, 2], life: [120, 240], streu: 5, seed: 20 + k, add: true }); }
    ['ER', 'IR'].slice(0, n === 1 ? 1 : 2).forEach((t, i) => { const a = { x: mh.x + (i ? 1 : -1) * 13 * s, y: mh.y - (16 + i * 4) * s }, b = { x: z.x - ux * 4 * s, y: z.y - (i ? 10 : 2) * s }; pl.sp('endung47', { t }, 160 + i * 70, T - 190 + i * takt, a, { x: a.x, y: a.y - 8 * s }, { e: 'out', fin: 80, d: 8.5 }); pl.sp('endung47', { t }, T - 190 + i * takt, T + i * takt, { x: a.x, y: a.y - 8 * s }, b, { e: 'in', d: 8.5, fout: 30 }); });
    // 2 Einschläge
    let ende = 0; for (let w = 0; w < wellen; w++) { const t = T + w * takt, stopp = w ? 34 : ST, t2 = t + stopp, letzte = w === wellen - 1, gold = w % 2 === 1, col = gold ? GO : TK;
      pl.hit(t); ende = pl.reaktion(t, stopp, (w ? 0.6 : 0.9) + n * 0.12, { rueck: 7 + n * 2, flackern: [0xffffff, hx(HE)], ende: letzte }); pl.blitz(t, t + 50, w ? hx(HE) : 0xffffff, w ? 0.24 : 0.4);
      if (!w) pl.impact(t, ST - 10, n === 3 ? 'dunkel' : 'weiss', TK, z, { n: 18 + n * 4, r: 56 + n * 10, seed: 8 + n, sc: 2 });
      const q = { x: z.x + (w - (wellen - 1) / 2) * 10 * s, y: z.y - (w % 2) * 8 * s }; pl.sp('stern', { col, r: 11 + n * 3, n: 6 }, t2, t2 + 230, q, null, { d: 8.5, sc: 1.25 });
      pl.sp('ring', { col, r: 28 + n * 5 + w * 8, squash: 0.45, th: 3 }, t2, t2 + 330, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fout: 130 }); if (!w || letzte) STD.welle(pl, c, t2, col, 14 + n * 5);
      for (let k = 0; k < 3 + n; k++) { const a = { x: q.x + (R0() - 0.5) * 14 * s, y: q.y + (R0() - 0.5) * 14 * s }, b = { x: a.x + (R0() - 0.5) * 84 * s, y: a.y + (8 + R0() * 30) * s }; pl.sp('splitter47', { r: 3 + k % 3, gold: k % 2 === 1 }, t2 + k * 14, t2 + 480 + k * 16, a, b, { modus: 'schleife', fps: 14, e: 'out', d: 8.2, fout: 160 }); }
      pl.teile({ x: q.x, y: q.y, t0: t2, n: 12 + n * 5, cols: [hx(col), hx(HE), 0xffffff, hx(GO)], spd: [140, 340], g: 320, life: [280, 600], gr: [2, 3], gEnde: 1, fout: 0.3, add: true, seed: 41 + w });
      pl.wackeln(t2, 170 + n * 30, [2, 3, 5][n - 1], 7 + w); if (!w || letzte) pl.zoom(t2 - 10, 300, [1.03, 1.045, 1.06][n - 1], z); }
    return Math.max(ende, T + ST + wellen * takt + 700);
  };
  AT.CH[ID] = { 1: (pl, c) => sturm(pl, c, 1), 2: (pl, c) => sturm(pl, c, 2), 3: (pl, c) => sturm(pl, c, 3) };
}

/* ---------- Splitterschild ---------- */
if (E && B) {
  const tx = (s, o) => LX.Text.with(s || '', o || {}), pz = c => String(Math.round(c * 100));
  const TXT = { splitterschild: '{p} % Chance, {q} % des Schadens auf den Gegner zurückzuwerfen (er behält mindestens 1 LP).', kSplitter: 'Die Splitter werfen {n} Schaden zurück!', fSplitter: 'ZURÜCK!' };
  const T = () => { const t = LX.Content.effekte || (LX.Content.effekte = {}); Object.keys(TXT).forEach(k => { if (t[k] == null) t[k] = TXT[k]; }); t.titel = Object.assign({ splitterschild: 'Splitterschild' }, t.titel || {}); return t; }; T();
  const COL = { k: '#06162a', t: '#1fa8a0', h: '#8ff0dc', g: '#ffc93c', b: '#0b5f78' }, ROWS = ['.....kk.....', '....khtk....', '.kk.khtk.kk.', 'kggkkttkkhtk', 'kggkkkkkkttk', '.kkkhhttk.k.', '...khtttk...', '.kkkttbbkkk.', 'khtkkkkkkggk', 'kttk.kttkgk.', '.kk..ktbkk..', '......kk....'];
  E.ICON.splitter = `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${ROWS.map((r, y) => r.split('').map((ch, x) => COL[ch] ? `<path fill="${COL[ch]}" d="M${x} ${y}h1v1h-1z"/>` : '').join('')).join('')}</svg>`;
  const sym = E.symbol.bind(E); E.symbol = typ => typ === 'splitterschild' ? 'splitter' : sym(typ);
  const be = E.beschreibung.bind(E); E.beschreibung = e => e.typ === 'splitterschild' ? tx(T().splitterschild, { p: pz(e.chance), q: e.prozent }) : be(e);
  // verlust() läuft in jedem Gegnerzug genau einmal, bevor die Meldung entsteht (logik.js monsterTurn); der Text hängt sich über s31.anhang an
  const ve = E.verlust.bind(E); E.verlust = function (BB, n) {
    const r = ve(BB, n); if (!n || !BB.ally || !BB.fx || BB.mode === 'tutorial' || BB.mode === 'zaehmen' || BB.phase !== 'monster') return r;
    const e = E.hat(BB.fx.eff || [], 'splitterschild'); if (!e || E.z() >= e.chance || BB.foe.lp <= 1) return r;
    const k = Math.min(BB.foe.lp - 1, Math.max(1, Math.round(n * e.prozent / 100))), foe = BB.foe, t = T(), text = tx(t.kSplitter, { n: k });
    if (BB.s31) BB.s31.anhang = [BB.s31.anhang, text].filter(Boolean).join(' ');
    foe.lp -= k;   // sofort rechnen, zeigen, wenn der Treffer zu sehen war
    setTimeout(() => { if (!BB.active || BB.foe !== foe) return; BB.float(t.fSplitter, 'fx-splitter', 'ally'); try { E.partikel('splitter', 'ally'); } catch (x) {} }, 780);
    setTimeout(() => { if (!BB.active || BB.foe !== foe) return; BB.drawHp(); BB.float('−' + k + ' LP', 'big', 'foe'); try { if (BB.scene.fxFoeHit) BB.scene.fxFoeHit(); E.partikel('splitter', 'foe'); } catch (x) {} }, 1080);
    return r;
  };
}
})();
