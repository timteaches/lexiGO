/* =====================================================================
   lexiGÓ 7.0 – Choreografien je Wortart (LX.Attacken.WA[art](pl, c, n)); n = 1 normal, 2 = Meisterattacke
     verb      Bewegung: das Monster rast mit Nachbildern durch das Ziel, Schnitte im Zickzack
     nomen     Dinge: Kisten, Bücher und Häuschen fallen vom Himmel
     adj       Farbe: ein Farbkreis steigt auf und zerplatzt bunt auf dem Ziel
     klein     Schwarm: viele kleine Funken und Zeichen kreisen das Ziel ein und stoßen zu
     ausdruck  Ausruf: Schallwellen mit ¡! und ¿? aus dem Maul
   Die eigene Attacke (Platz 1) behält die Choreografie des Monsters aus 2.6.
   ===================================================================== */
(function () {
'use strict';
const A = LX.Attacken, FX = LX.FX, W = LX.Wortarten; if (!A || !FX || !W) return;
const hx = FX.hexInt, STD = A.STD, F = k => W.ART[k].f;
/* fallende Dinge: 0 Kiste, 1 Buch, 2 Haus, 3 Topf */
FX.registriere('ding70', ({ v = 0, z = 2 }) => {
  const B = [
    ['kkkkkkkkkk', 'kbBbbbbBbk', 'kbbBbbBbbk', 'kbbbBBbbbk', 'kbbbBBbbbk', 'kbbBbbBbbk', 'kbBbbbbBbk', 'kkkkkkkkkk'],
    ['.kkkkkkkk.', 'krrrrrrrrk', 'krwwwwwrrk', 'krrrrrrrrk', 'krrrrrrrrk', 'krrrrrrrrk', 'kwwwwwwwwk', '.kkkkkkkk.'],
    ['....kk....', '...koOk...', '..koOOOk..', '.koOOOOOk.', 'kkkkkkkkkk', '.kwwlwwwk.', '.kwwlkkwk.', '.kkkkkkkk.'],
    ['.gg.gg.gg.', '..ggggggg.', '...gggg...', 'kkkkkkkkkk', '.kttttttk.', '.ktTttttk.', '..kttttk..', '..kkkkkk..']][v % 4], P = { k: '#1c1530', b: '#a8703a', B: '#d8a060', r: '#d8432e', w: '#fff4dc', o: '#c8523a', O: '#e8764a', l: '#7fb0d8', g: '#5fb04a', t: '#c8703a', T: '#f0a060' };
  const n = 4, w = 10 * z, h = 8 * z, fw = Math.ceil(Math.hypot(w, h)) + 2, c = document.createElement('canvas'); c.width = fw * n; c.height = fw; const g = c.getContext('2d');
  for (let i = 0; i < n; i++) { const dreh = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]][i]; B.forEach((zl, y) => [...zl].forEach((q, x) => { if (!P[q]) return; const px = (x - 5) * z, py = (y - 4) * z, X = px * dreh[0] + py * dreh[2], Y = px * dreh[1] + py * dreh[3]; g.fillStyle = P[q]; g.fillRect(Math.round(fw * i + fw / 2 + X - (dreh[0] < 0 || dreh[2] < 0 ? z : 0)), Math.round(fw / 2 + Y - (dreh[1] < 0 || dreh[3] < 0 ? z : 0)), z, z); })); }
  return { c, n, fw, fh: fw };
});
const staub = (pl, c, x, y, t, r) => pl.sp('rauch', { pal: ['#a39478', '#cdbf9e', '#efe6cc'], r: r || 11, seed: 1 }, t, t + 400, { x, y }, null, { d: 2.8, sc: 0.9, sc1: 1.4, e: 'out', fout: 160 });
function anlauf(pl, c, T, tief) { const s = c.s, ux = c.ux, uy = c.uy; pl.a(0, 0, 0, 'base').a(150, -ux * 4 * s, 0, 'duck', 'out').a(T - 130, -ux * 7 * s, -uy * 2 * s, tief || 'glow', 'inout'); }

A.WA = {
  verb(pl, c, n) {
    const s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * 1.02, col = F('verb'), z = c.treff, m = n > 1 ? 4 : 2; let t = 420; anlauf(pl, c, t, 'rueck');
    pl.dim(0, t + m * 150 + 60, 0.16 + n * 0.05, 200, 220); STD.sigil(pl, c, 0, t, col, 22 + n * 4);
    for (let k = 0; k < m; k++) {   // hin und her durch das Ziel, jedes Mal ein Schnitt
      const vor = k % 2 === 0, tt = t + 130 + k * 150; pl.a(tt - 20, ux * L * (vor ? 1 : 0.62), uy * L * (vor ? 1 : 0.62) + (k % 2 ? 8 : -6) * s, 'streck', 'in'); pl.geist('a', tt - 120, tt, { tint: hx(k % 2 ? '#ffb08a' : col), a: 0.45, leben: 200, schritt: 26 });
      pl.sp('sichel', { col: k % 2 ? '#ffd0a8' : '#ffffff', h: 36 + n * 6, n: 6, dick: 6, umriss: true }, tt - 60, tt + 180, { x: z.x + (k % 2 ? 6 : -6) * s, y: z.y - 4 * s }, null, { fx: (k % 2 ? -ux : ux) < 0, fy: k % 2 === 1, d: 8.4, sc: 1.15 });
      pl.teile({ x: z.x, y: z.y, t0: tt, n: 8 + n * 4, cols: [0xffffff, hx(col), 0xffc080], spd: [160, 360], g: 220, life: [200, 420], gr: [1, 2], hor: true, len: 4, seed: 11 + k }); pl.wackeln(tt, 110, 1.4 + k * 0.4, 3 + k); pl.hit(tt);
    }
    const T = t + 130 + (m - 1) * 150; pl.reaktion(T, 70 + n * 20, 0.9 + n * 0.2, { rueck: 9 + n * 3 }); pl.impact(T, 70, 'weiss', col, z, { n: 20, r: 60 + n * 14, seed: 5, sc: 2 }); STD.boden(pl, c, T + 80, col, 30 + n * 8); STD.welle(pl, c, T + 80, '#ffffff', 20 + n * 6);
    pl.a(T + 160, ux * L * 0.8, uy * L * 0.8, 'base', 'out').a(T + 430, 0, 0, 'base', 'inout');
  },
  nomen(pl, c, n) {
    const s = c.s, col = F('nomen'), z = c.treff, T = 640, m = n > 1 ? 7 : 3, B = c.B; pl.a(0, 0, 0, 'base').a(170, 0, 0, 'duck', 'out').a(330, 0, -16 * s, 'streck', 'out').a(450, 0, 0, 'duck', 'in').a(520, 0, 0, 'glow', 'lin');
    pl.wackeln(450, 130, 1.6, 2); STD.sigil(pl, c, 60, T, col, 24 + n * 3); staub(pl, c, c.fuss.x - 14 * s, c.fuss.y - 6 * s, 450); staub(pl, c, c.fuss.x + 14 * s, c.fuss.y - 6 * s, 460);
    pl.sp('ring', { col: '#17304f', r: 20 + n * 6, squash: 0.4 }, 380, T + 40, { x: c.zfuss.x, y: c.zfuss.y - 2 * s }, null, { d: 2.7, fin: 160 });
    for (let k = 0; k < m; k++) { const tt = T + k * (n > 1 ? 85 : 120), dx = [0, -13, 12, -6, 17, -18, 4][k] * s, ziel = { x: z.x + dx, y: c.zfuss.y - (k ? 9 : c.th / s * 0.55) * s };
      pl.sp('ding70', { v: k === m - 1 ? 2 : k, z: k === m - 1 ? 3 : 2 }, tt - 330, tt, { x: ziel.x - c.ux * 20 * s, y: B.y - 24 * s }, ziel, { modus: 'schleife', fps: 9, e: 'in', d: 8.3, sc: k === m - 1 ? 1.25 : 1 });
      pl.hit(tt); staub(pl, c, ziel.x, c.zfuss.y - 5 * s, tt, 10 + n * 2); pl.teile({ x: ziel.x, y: ziel.y, t0: tt, n: 9, cols: ['#d8a060', '#a8703a', '#fff4dc', col], spd: [110, 280], g: 620, life: [320, 620], gr: [2, 3], seed: 20 + k }); pl.wackeln(tt, 120, 1.6 + k * 0.3, k + 4); }
    const E = T + (m - 1) * (n > 1 ? 85 : 120); pl.reaktion(E, 90, 1 + n * 0.15, { rueck: 6 }); pl.impact(E, 70, 'weiss', col, z, { n: 18, r: 56 + n * 10, seed: 3, sc: 2 }); STD.boden(pl, c, E + 60, col, 34 + n * 10, { th: 4 }); if (n > 1) pl.blitz(E, E + 80, 0xffffff, 0.4);
    pl.a(E + 60, 0, 0, 'base', 'out');
  },
  adj(pl, c, n) {
    const s = c.s, z = c.treff, T = 760, BU = ['#e8443a', '#ff9a2e', '#ffd23f', '#5fc05a', '#3f8ae0', '#a05fd8'], o = { x: c.von.x, y: c.von.y - c.ah * 1.02 }; anlauf(pl, c, 500);
    pl.dim(0, T + 40, 0.2 + n * 0.05, 260, 260);
    BU.forEach((f, i) => { const w = i / 6 * Math.PI * 2, r = (15 + n * 4) * s, p = { x: o.x + Math.cos(w) * r, y: o.y + Math.sin(w) * r * 0.7 }; pl.sp('orb', { col: f, r: 3 + n }, 60 + i * 45, 520 + i * 26, c.mitte, p, { e: 'out', fin: 60, d: 8.2, modus: 'schleife', fps: 10 });
      const q = { x: z.x + Math.cos(w) * 7 * s, y: z.y + Math.sin(w) * 7 * s }; pl.sp('orb', { col: f, r: 4 + n }, 520 + i * 26, T - 30 + i * 30, p, q, { e: 'in', d: 8.3, modus: 'schleife', fps: 12 });
      const tt = T + i * 30; pl.teile({ x: q.x, y: q.y, t0: tt, n: 7 + n * 3, cols: [f, f, '#ffffff'], spd: [130, 330], g: 380, life: [340, 700], gr: [2, 3], gEnde: 1, seed: 40 + i }); pl.sp('ring', { col: f, r: 14 + i * 4 + n * 3, squash: 1, th: 3 }, tt, tt + 340, z, null, { d: 8.35, fout: 160 }); });
    pl.a(560, c.ux * 6 * s, c.uy * 6 * s, 'streck', 'kick'); pl.hit(T); pl.reaktion(T + 90, 80, 0.9 + n * 0.2); pl.impact(T, 80, 'weiss', '#ffd23f', z, { n: 22, r: 60 + n * 12, seed: 8, sc: 2 }); pl.wackeln(T, 260, 1.8 + n, 5); if (n > 1) { pl.sp('sonne', { col: '#ffc93c', r: 14 }, T + 40, T + 420, z, null, { add: true, d: 8.1, sc: 1, sc1: 2.4, fout: 240, modus: 'schleife', fps: 10 }); pl.blitz(T, T + 90, 0xffffff, 0.45); }
    pl.a(T + 200, 0, 0, 'base', 'inout');
  },
  klein(pl, c, n) {
    const s = c.s, z = c.treff, col = F('klein'), m = 10 + n * 6, T = 760; anlauf(pl, c, 420); STD.sigil(pl, c, 0, 520, col, 22 + n * 3); pl.dim(0, T, 0.14 + n * 0.05, 240, 240);
    pl.sammeln({ x: c.mitte.x, y: c.mitte.y, t0: 20, n: 12 + n * 6, r0: 18, r1: 34, cols: [0xffffff, hx(col), 0xb8f0a0], life: [180, 300], streu: 260, add: true });
    for (let k = 0; k < m; k++) { const w = k / m * Math.PI * 2, r = (30 + (k % 3) * 5) * s, p = { x: z.x + Math.cos(w) * r, y: z.y + Math.sin(w) * r * 0.75 }, t0 = 330 + k * 12, t1 = t0 + 210, t2 = T + (k % 5) * 28, zeichen = k % 4 === 0;
      const par = zeichen ? { ch: ['¡', '?', '!', '¿'][(k / 4) % 4 | 0], col: '#d8f8c8', z: 2 } : { col: k % 2 ? '#5fc05a' : '#d8f8c8', r: 6 }, name = zeichen ? 'glyph' : 'funkel';
      pl.sp(name, par, t0, t1, c.mitte, p, { e: 'out', d: 8.3, modus: 'schleife', fps: 10 }); pl.sp(name, par, t1, t2 - 110, p, { x: z.x + Math.cos(w + 1.1) * r, y: z.y + Math.sin(w + 1.1) * r * 0.75 }, { e: 'inout', d: 8.3, modus: 'schleife', fps: 10 }); pl.sp(name, par, t2 - 110, t2, { x: z.x + Math.cos(w + 1.1) * r, y: z.y + Math.sin(w + 1.1) * r * 0.75 }, z, { e: 'in', d: 8.35, modus: 'schleife', fps: 12 }); }
    [0, 60, 120].slice(0, 1 + n).forEach((d, i) => { STD.welle(pl, c, T + d, i % 2 ? '#ffffff' : '#8fe070', 18 + i * 8 + n * 4); pl.teile({ x: z.x, y: z.y, t0: T + d, n: 12 + n * 4, cols: ['#ffffff', '#8fe070', col], spd: [120, 340], g: 200, life: [220, 480], gr: [1, 2], seed: 60 + i }); pl.wackeln(T + d, 110, 1.4 + n * 0.5, i + 2); });
    pl.hit(T); pl.reaktion(T + 60, 70, 0.8 + n * 0.25); pl.impact(T, 70, 'weiss', '#8fe070', z, { n: 18, r: 54 + n * 12, seed: 6, sc: 2 }); STD.boden(pl, c, T + 90, col, 28 + n * 8); pl.a(T - 60, 0, 0, 'glow', 'lin').a(T + 160, 0, 0, 'base', 'inout');
  },
  ausdruck(pl, c, n) {
    const s = c.s, ux = c.ux, uy = c.uy, col = F('ausdruck'), HE = '#d8b0ff', z = c.treff, m = c.mund, T = 700, k0 = n > 1 ? 5 : 3; pl.a(0, 0, 0, 'base').a(260, -ux * 6 * s, 0, 'rueck', 'out').a(400, ux * 7 * s, 0, 'streck', 'kick').a(T + 60, ux * 5 * s, 0, 'glow', 'lin');
    pl.sammeln({ x: m.x, y: m.y, t0: 20, n: 10 + n * 6, r0: 16, r1: 30, cols: [0xffffff, hx(HE), hx(col)], life: [170, 280], streu: 180, add: true }); pl.dim(0, T + 40, 0.12 + n * 0.05, 260, 240);
    for (let i = 0; i < k0; i++) { const t0 = 390 + i * 55; pl.sp('schall', { col: i % 2 ? '#ffffff' : HE, r: 18 + i * 4 + n * 3, th: 3, umriss: true }, t0, t0 + 300, { x: m.x + ux * 8 * s, y: m.y }, { x: z.x - ux * 6 * s, y: z.y }, { fx: ux < 0, e: 'in', d: 8.2, fin: 30, fout: 60, sc: 0.8, sc1: 1.35 }); }
    ['¡', '!', '¿', '?', '!'].slice(0, k0).forEach((ch, i) => pl.sp('glyph', { ch, col: i % 2 ? '#ffe27a' : '#ffffff', z: 3 }, 400 + i * 50, T - 20 + i * 35, m, { x: z.x + (i - (k0 - 1) / 2) * 11 * s, y: z.y - (i % 2 ? 9 : 0) * s }, { modus: 'schleife', fps: 10, e: 'in', d: 8.4, sc: 1.1 }));
    for (let i = 0; i < 1 + n; i++) { const tt = T + i * 90; STD.welle(pl, c, tt, i % 2 ? '#ffffff' : HE, 20 + i * 9 + n * 3); pl.teile({ x: z.x, y: z.y, t0: tt, n: 12 + n * 3, cols: ['#ffffff', HE, col, '#ffe27a'], spd: [140, 340], g: 160, life: [240, 500], gr: [1, 3], seed: 80 + i }); pl.wackeln(tt, 150, 1.8 + n * 0.6, 7 + i); }
    pl.hit(T); pl.reaktion(T, 90, 0.9 + n * 0.2); pl.impact(T, 80, 'weiss', col, z, { n: 22, r: 60 + n * 12, seed: 4, sc: 2 }); if (n > 1) pl.blitz(T, T + 80, 0xffffff, 0.4); STD.boden(pl, c, T + 80, col, 30 + n * 8); pl.a(T + 300, 0, 0, 'base', 'inout');
  }
};
})();
