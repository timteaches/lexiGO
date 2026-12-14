/* =====================================================================
   lexiGÓ 4.1 · Zug und Bahnhof (LX.Bhf)
     zugCanvas(k, opt)   Dampfzug (Lok, Tender, zwei Wagen) als Seitenansicht nach links, Radphase k = 0..7
     texturen(scene)     'u3zug0'..'u3zug7' und die Rauchwölkchen 'u3puff0..2'
     puff / dampf        Rauch aus dem Schornstein und Dampf an den Zylindern (Pixelwölkchen, wachsen und verblassen)
   Alles im Code gezeichnet. Stil: Stilbrief – Licht von oben links, 1 px dunkler Umriss, gedämpfte Farben.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A;
const ZW = 312, ZH = 52, TUER = 28;   // Bildgröße; die Wagentür liegt 28 px rechts der Bildmitte (Blick nach links)

/* ---------- kleine Zeichenhelfer ---------- */
const linie = (g, x0, y0, x1, y1, col, d) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); g.fillStyle = col; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d || 1, d || 1); };
const rad = (g, cx, cy, r, th, o) => {   // Speichenrad mit Reifen, Nabe und Kurbelzapfen
  o = o || {}; const reif = o.reif || '#1e1f26', speiche = o.speiche || '#b8402c', hell = o.hell || '#e0644a';
  ell(g, cx, cy, r, r, reif); ell(g, cx, cy, r - 1.4, r - 1.4, speiche);
  ell(g, cx, cy, r - 2.6, r - 2.6, o.scheibe || '#2a2b33');
  for (let k = 0; k < 6; k++) { const a = th + k * Math.PI / 3; linie(g, cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), speiche, 1); if (r > 6) linie(g, cx + 1, cy, cx + 1 + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), hell, 1); }
  if (r > 6) { const a = th + Math.PI; ell(g, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), 2.4, 2.4, '#3a3b44'); }   // Gegengewicht
  ell(g, cx, cy, 1.8, 1.8, o.nabe || '#c9a23a'); g.fillStyle = '#fff0b0'; g.fillRect(Math.round(cx - 1), Math.round(cy - 1), 1, 1);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(Math.round(cx - r + 1), Math.round(cy - 2), 1, 3);
};

/* ---------- Lok ---------- */
function lok(g, th) {
  const { r, p } = pen(g), E = (x, y, rx, ry, c) => ell(g, x, y, rx, ry, c);
  const GR = ['#141d1b', '#1e322e', '#2b4a43', '#3c6a5e', '#5f9a8a'];
  // Rahmen und Pufferbohle
  r(9, 36, 94, 4, '#22222a'); r(9, 36, 94, 1, '#3c3c48'); r(5, 34, 5, 8, '#a8301f'); r(5, 34, 5, 1, '#d4503a'); r(3, 36, 3, 4, '#c9ccd2'); r(2, 37, 2, 2, '#e8ebf0');
  // Schienenräumer
  for (let y = 38; y < 49; y++) { const x = Math.round((y - 38) * 0.45); r(x, y, 8 - x, 1, y % 2 ? '#2e2e38' : '#3c3c48'); } for (let k = 0; k < 4; k++) linie(g, 1 + k * 2, 38, 7, 38 + (3 - k) * 3 + 2, '#14141a', 1);
  // Kessel (Zylinder) mit Verlauf, Messingbändern und Nieten
  for (let y = 14; y < 35; y++) { const t = (y - 14) / 20, c = t < 0.1 ? GR[4] : t < 0.28 ? GR[3] : t < 0.62 ? GR[2] : t < 0.85 ? GR[1] : GR[0]; r(12, y, 62, 1, c); }
  for (let x = 14; x < 72; x += 3) { p(x, 17, GR[4]); p(x + 1, 30, GR[1]); }
  [[24], [46], [66]].forEach(([x]) => { r(x, 14, 3, 21, '#a8842a'); r(x, 14, 1, 21, '#e2c25a'); r(x + 2, 14, 1, 21, '#76591c'); });
  r(12, 14, 62, 1, '#8fbfae'); r(12, 15, 62, 1, GR[4]);
  // Rauchkammer vorn
  r(9, 13, 9, 22, '#11161a'); r(9, 13, 9, 2, '#34404a'); for (let y = 15; y < 33; y += 3) { p(10, y, '#4a5a66'); p(16, y + 1, '#4a5a66'); } r(17, 13, 1, 22, '#05080a');
  // Laterne
  r(8, 8, 8, 6, '#a8842a'); r(8, 8, 8, 1, '#e2c25a'); r(9, 9, 6, 4, '#ffe9a0'); r(9, 9, 2, 2, '#ffffff'); r(10, 6, 4, 2, '#76591c');
  // Schornstein mit Trichter
  r(19, 7, 6, 8, '#15181c'); r(19, 7, 1, 8, '#3c4650'); for (let y = 1; y < 8; y++) { const w = 6 + Math.round((7 - y) * 0.7); r(22 - (w >> 1), y, w, 1, y < 3 ? '#2a2f36' : '#15181c'); } r(16, 1, 12, 1, '#c9a23a'); r(17, 0, 10, 1, '#f3d878'); r(16, 2, 12, 1, '#76591c');
  // Sand- und Dampfdom, Pfeife, Sicherheitsventil
  E(35, 14, 6, 5, '#a8842a'); r(29, 14, 12, 1, '#a8842a'); E(34, 12, 3, 2, '#f3d878'); r(31, 9, 8, 1, '#76591c');
  r(46, 8, 11, 6, '#2b4a43'); r(46, 8, 11, 1, '#5f9a8a'); r(45, 7, 13, 2, '#c9a23a'); r(45, 7, 13, 1, '#f3d878'); r(48, 5, 7, 2, '#a8842a'); r(49, 4, 5, 1, '#f3d878');
  r(61, 9, 3, 6, '#a8842a'); r(61, 8, 3, 1, '#f3d878'); r(62, 5, 1, 4, '#76591c'); p(62, 4, '#f3d878');
  // Dampfleitung zu den Zylindern
  r(26, 24, 2, 12, '#76591c'); r(26, 24, 1, 12, '#a8842a');
  // Zylinder, Gleitbahn
  r(28, 34, 13, 8, '#2e2f38'); r(28, 34, 13, 2, '#555664'); r(28, 41, 13, 1, '#15151a'); r(27, 36, 2, 4, '#a8842a'); r(26, 38, 3, 1, '#c9ccd2');
  // Führerhaus
  r(71, 4, 33, 4, '#2a2b32'); r(70, 5, 35, 1, '#4a4c58'); r(71, 4, 33, 1, '#6a6c7a');
  for (let y = 8; y < 36; y++) r(72, y, 30, 1, y < 14 ? '#2f544b' : y < 26 ? '#27463f' : '#1f3833'); r(72, 8, 1, 28, '#4d8174'); r(101, 8, 1, 28, '#14231f');
  r(76, 11, 14, 14, '#1a1410'); r(77, 12, 12, 12, '#f2a63a'); r(77, 12, 12, 4, '#ffd070'); r(77, 18, 12, 6, '#e0782a'); r(82, 14, 2, 10, '#a84a1a'); r(76, 11, 14, 1, '#76591c'); r(76, 25, 14, 1, '#76591c');
  r(92, 12, 7, 11, '#1a1410'); r(93, 13, 5, 9, '#3a5a72'); r(93, 13, 2, 4, '#9fd0e8');
  E(87, 31, 5, 5, '#76591c'); E(87, 31, 4, 4, '#e2c25a'); A.drawText(g, '07', 84, 29, '#3a2a10');
  r(72, 34, 30, 2, '#14231f'); r(70, 33, 4, 4, '#c9a23a'); r(98, 8, 1, 3, '#c9a23a');
  // Trittbrett mit Geländer und Aschkasten
  r(12, 34, 62, 2, '#3a3b46'); r(12, 34, 62, 1, '#5a5b6a'); for (let x = 14; x < 70; x += 8) r(x, 31, 1, 3, '#a8842a'); r(12, 31, 62, 1, '#c9a23a');
  // Räder: Laufrad (klein), Treibräder und Stangen
  rad(g, 17, 45, 4, th * 1.9, { speiche: '#4a4c5a', hell: '#6a6c7a', nabe: '#a8842a' }); rad(g, 26, 45, 4, th * 1.9 + 0.7, { speiche: '#4a4c5a', hell: '#6a6c7a', nabe: '#a8842a' });
  const cy = 41, c1 = 52, c2 = 76, pr = 4.6, px1 = c1 + Math.cos(th) * pr, py1 = cy + Math.sin(th) * pr, px2 = c2 + Math.cos(th) * pr, py2 = cy + Math.sin(th) * pr;
  rad(g, c1, cy, 8, th); rad(g, c2, cy, 8, th);
  linie(g, px1, py1, px2, py2, '#9aa0aa', 2); linie(g, px1, py1 - 1, px2, py2 - 1, '#e6e9ee', 1);
  const kx = px1 - 19; linie(g, kx, 39, px1, py1, '#b8bcc4', 2); linie(g, 41, 39, kx, 39, '#d8dce2', 1); r(Math.round(kx) - 2, 37, 5, 4, '#c9a23a'); r(Math.round(kx) - 2, 37, 5, 1, '#f3d878');
  ell(g, px1, py1, 1.5, 1.5, '#e8d890'); ell(g, px2, py2, 1.5, 1.5, '#e8d890');
}

/* ---------- Tender ---------- */
function tender(g, ox, th) {
  const { r, p } = pen(g, ox, 0);
  r(0, 38, 42, 3, '#22222a'); r(0, 38, 42, 1, '#3c3c48');
  for (let y = 22; y < 38; y++) r(1, y, 40, 1, y < 26 ? '#2f544b' : y < 32 ? '#27463f' : '#1f3833'); r(1, 22, 40, 1, '#5f9a8a'); r(1, 22, 1, 16, '#4d8174'); r(40, 22, 1, 16, '#14231f');
  r(0, 20, 42, 3, '#2a2b32'); r(0, 20, 42, 1, '#6a6c7a'); r(1, 21, 40, 1, '#14141a');
  for (let k = 0; k < 90; k++) { const x = 3 + Math.floor(hash(k, ox, 71) * 36), y = 13 + Math.floor(hash(k, ox, 72) * 8), h = 21 - Math.abs(x - 22) * 0.35; if (y > h - 6) p(x, y, ['#12120f', '#22201a', '#3a362c', '#5a5446'][k % 4]); }
  for (let x = 4; x < 38; x++) { const h = 14 + Math.round(Math.abs(x - 21) * 0.28); r(x, h, 1, 21 - h, hash(x, 2, 5) < 0.35 ? '#2a261e' : '#16140f'); p(x, h, '#6a6454'); }
  r(5, 27, 14, 7, '#1a2c28'); r(6, 28, 12, 5, '#2b4a43'); r(22, 27, 14, 7, '#1a2c28'); r(23, 28, 12, 5, '#2b4a43'); r(19, 24, 3, 12, '#a8842a'); r(19, 24, 1, 12, '#e2c25a');
  r(36, 27, 1, 7, '#c9a23a'); r(2, 30, 2, 2, '#c9a23a');
  [[9, 5], [31, 5]].forEach(([x]) => rad(g, ox + x, 45, 5, th * 2.4, { speiche: '#4a4c5a', hell: '#6a6c7a', nabe: '#a8842a' }));
}

/* ---------- Wagen ---------- */
function wagen(g, ox, nr, th) {
  const { r, p } = pen(g, ox, 0), E = (x, y, rx, ry, c) => ell(g, ox + x, y, rx, ry, c);
  // Untergestell, Puffer, Kupplung
  r(0, 40, 80, 3, '#22222a'); r(0, 40, 80, 1, '#3c3c48'); r(-3, 36, 4, 3, '#2a2a32'); r(-4, 35, 2, 5, '#c9ccd2'); r(79, 36, 4, 3, '#2a2a32'); r(82, 35, 2, 5, '#c9ccd2'); r(-2, 41, 4, 1, '#14141a'); r(78, 41, 4, 1, '#14141a');
  // Dach: gewölbt mit Aufsatz, Lüftern
  for (let x = 0; x < 80; x++) { const t = Math.abs(x - 39.5) / 40, h = Math.round(5 - t * t * 4); r(x, 13 - h, 1, h + 1, x < 8 ? '#b9b6a8' : '#d4d1c2'); p(x, 13 - h, '#eeece0'); }
  r(8, 6, 64, 3, '#cdc9b8'); r(8, 6, 64, 1, '#f4f2e8'); r(8, 9, 64, 1, '#8d8a7c'); for (let x = 10; x < 70; x += 4) p(x, 7, '#a8a596');
  [[18], [38], [58]].forEach(([x]) => { r(x, 3, 4, 3, '#6a6c76'); r(x, 3, 4, 1, '#a0a2ac'); r(x - 1, 2, 6, 1, '#4a4c56'); });
  r(0, 13, 80, 2, '#8d8a7c'); r(0, 13, 80, 1, '#b9b6a8'); r(0, 15, 80, 1, '#4a2a1c');
  // Oberer Wandstreifen (creme), Fensterband
  for (let y = 16; y < 31; y++) r(0, y, 80, 1, y < 18 ? '#fbf2dc' : '#efe2c2'); r(0, 16, 1, 25, '#fff8e8'); r(79, 16, 1, 25, '#b89e70');
  // Gürtelleiste in Gold, unterer Teil in Terrakotta mit Brettern
  r(0, 30, 80, 1, '#6e3a1e'); r(0, 31, 80, 2, '#e0b040'); r(0, 31, 80, 1, '#ffe27a');
  for (let y = 33; y < 40; y++) r(0, y, 80, 1, y < 35 ? '#c8603a' : y < 38 ? '#b9502f' : '#9c4026'); for (let x = 5; x < 80; x += 7) r(x, 33, 1, 7, '#8a3a22'); r(0, 33, 80, 1, '#e8794e'); r(0, 39, 80, 1, '#5a2414');
  // Wagenzeichen: Klasse links der Tür, goldene Sonne rechts
  r(18, 34, 7, 4, '#8a3a22'); A.drawText(g, String(nr), ox + 20, 34, '#f3d878'); E(60, 36, 3, 3, '#e0b040'); E(60, 36, 1.4, 1.4, '#fff0a0'); [[56, 36], [64, 36], [60, 32], [60, 40]].forEach(([x, y]) => p(x, y, '#e0b040'));
  // Fenster: je zwei links und rechts, Tür in der Mitte
  const fenster = (x, vor) => {
    r(x - 1, 17, 11, 13, '#8a6a4a'); r(x - 1, 17, 11, 1, '#c8a070'); r(x, 18, 9, 11, '#16283a');
    for (let y = 18; y < 29; y++) r(x, y, 9, 1, y < 22 ? '#2e4a63' : y < 26 ? '#27405a' : '#1f344a');
    // Insasse oder Vorhang
    const k = Math.floor(hash(x, nr, 99) * 6);
    if (k < 3) { const sh = ['#c8432e', '#3f6aa8', '#e9b941'][k], kopf = ['#e8b890', '#c68a5e', '#f0c8a0'][k], hr = ['#2a1a12', '#5a3a22', '#c8a050'][k]; r(x + 2, 26, 5, 3, sh); r(x + 3, 23, 3, 3, kopf); r(x + 3, 22, 3, 1, hr); p(x + 3, 24, '#1a1410'); p(x + 5, 24, '#1a1410'); if (k === 1) r(x + 6, 24, 2, 3, '#f0c8a0'); }
    else if (k === 3) { r(x, 18, 9, 5, '#f3d9a8'); r(x, 22, 9, 1, '#c8a070'); for (let xx = x + 1; xx < x + 9; xx += 2) r(xx, 18, 1, 4, '#e8c890'); }
    linie(g, ox + x + 6, 18, ox + x + 2, 28, 'rgba(190,230,250,0.38)', 2);
    r(x - 1, 29, 11, 1, '#6a4a30');
  };
  [8, 19].forEach(x => fenster(x, 0)); [52, 63].forEach(x => fenster(x, 1));
  // Tür mit Fenster, Griff und Trittbrett
  r(32, 16, 16, 24, '#6e3a1e'); r(33, 17, 14, 22, '#b9502f'); r(33, 17, 14, 1, '#e8794e'); r(39, 17, 2, 22, '#5a2414'); r(34, 19, 4, 8, '#16283a'); r(42, 19, 4, 8, '#16283a'); r(34, 19, 2, 3, '#9fd0e8'); r(43, 19, 2, 3, '#9fd0e8');
  r(37, 29, 1, 4, '#e2c25a'); r(42, 29, 1, 4, '#e2c25a'); r(33, 35, 14, 1, '#8a3a22'); r(31, 40, 18, 2, '#3a3b46'); r(31, 40, 18, 1, '#5a5b6a'); r(30, 17, 1, 22, '#e2c25a'); r(49, 17, 1, 22, '#c9a23a');
  // Lampe im Dachrand, Wagenschild
  r(38, 14, 4, 1, '#ffe9a0');
  // Plattformgeländer an den Enden
  [[-1], [76]].forEach(([x]) => { r(x, 28, 5, 1, '#c9a23a'); r(x, 28, 1, 12, '#a8842a'); r(x + 3, 28, 1, 12, '#a8842a'); });
  // Drehgestelle
  [[10], [58]].forEach(([x]) => { r(x - 2, 42, 24, 3, '#1c1c24'); r(x - 2, 42, 24, 1, '#3c3c48'); [x + 3, x + 17].forEach(cx => rad(g, ox + cx, 45, 4, th * 2 + cx, { speiche: '#4a4c5a', hell: '#6a6c7a', nabe: '#a8842a', scheibe: '#2a2b33' })); });
}

/* ---------- ganzer Zug ---------- */
let cache = {};
function zugCanvas(k) {
  k = ((k % 8) + 8) % 8; if (cache[k]) return cache[k];
  const { c, g } = cv(ZW, ZH), th = k / 8 * Math.PI * 2;
  g.save(); g.translate(1, 1); lok(g, th); tender(g, 103, th); wagen(g, 148, 1, th); wagen(g, 230, 2, th + 1); g.restore();
  // Kupplungsketten zwischen den Wagen
  [[145, 38], [227, 38], [309, 38]].forEach(([x, y]) => { if (x < ZW - 2) { g.fillStyle = '#1a1a20'; g.fillRect(x - 3, y + 2, 6, 1); g.fillStyle = '#6a6c7a'; g.fillRect(x - 3, y + 1, 6, 1); } });
  outline(g, 0, 0, ZW, ZH, '#150f12');
  // weicher Schatten unter dem Zug (nach dem Umriss, damit er nicht umrandet wird)
  g.fillStyle = 'rgba(20,16,30,0.30)'; g.fillRect(8, ZH - 3, ZW - 16, 2); g.fillStyle = 'rgba(20,16,30,0.16)'; g.fillRect(4, ZH - 1, ZW - 8, 1);
  return (cache[k] = c);
}

/* ---------- Rauch und Dampf als Pixelwölkchen ---------- */
function puffBild(r, var_) {
  const S = r * 2 + 4, { c, g } = cv(S, S), { p } = pen(g); const cx = S / 2, cy = S / 2;
  const kreise = [[0, 0, r], [-r * 0.45, r * 0.15, r * 0.7], [r * 0.5, r * 0.1, r * 0.65], [r * 0.05, -r * 0.4, r * 0.6]].map(([dx, dy, rr], i) => [dx + (var_ === 1 && i > 0 ? r * 0.15 : 0), dy, rr * (var_ === 2 && i === 1 ? 1.1 : 1)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let inn = false, best = 0; for (const [dx, dy, rr] of kreise) { const d = Math.hypot(x + 0.5 - cx - dx, y + 0.5 - cy - dy); if (d < rr) { inn = true; best = Math.max(best, 1 - d / rr); } }
    if (!inn) continue; const lx = (x - cx) + (y - cy) * 0.8; const kante = best < 0.2;
    if (kante && (x + y) % 2) continue;   // gestippelter Rand
    p(x, y, lx < -r * 0.35 ? '#fbf8f2' : lx < r * 0.25 ? '#e4e1dc' : lx < r * 0.7 ? '#c3c2c8' : '#9e9eaa');
  } return c;
}
const PUFFR = [4, 7, 11];

const Bhf = LX.Bhf = {
  ZW, ZH, TUER, zugCanvas, rad, linie,
  texturen(scene) {
    const tx = scene.textures;
    for (let k = 0; k < 8; k++) if (!tx.exists('u3zug' + k)) tx.addCanvas('u3zug' + k, zugCanvas(k));
    PUFFR.forEach((r, i) => { for (let v = 0; v < 2; v++) if (!tx.exists('u3puff' + i + v)) tx.addCanvas('u3puff' + i + v, puffBild(r, v)); });
  },
  // Wölkchen: steigt auf, wächst in drei Pixelstufen, driftet mit dx (Wind/Fahrtwind) und verblasst
  puff(scene, x, y, o) {
    o = o || {}; this.texturen(scene); const v = Math.random() < 0.5 ? 0 : 1, dauer = o.dauer || 1700, s = scene.add.image(x, y, 'u3puff0' + v).setDepth(o.depth || 9400).setAlpha(o.alpha || 0.9);
    const z = { t: 0 }; scene.tweens.add({ targets: z, t: 1, duration: dauer, ease: 'Sine.easeOut', onUpdate: () => {
      const t = z.t, st = t < 0.22 ? 0 : t < 0.6 ? 1 : 2; s.setTexture('u3puff' + st + v); s.x = x + (o.dx === undefined ? -26 : o.dx) * t; s.y = y - (o.steig === undefined ? 34 : o.steig) * t; s.setAlpha((o.alpha || 0.9) * (t < 0.7 ? 1 - t * 0.25 : (1 - t) / 0.3 * 0.82)); }, onComplete: () => s.destroy() });
    return s;
  },
  // Schornstein einer Lok in der Welt: x = Bildmitte, flip = nach rechts fahrend
  schlot(zug) { const sx = zug.flipX ? 1 : -1; return { x: zug.x + sx * (ZW / 2 - 22), y: zug.y - ZH + 3, dir: sx }; },
  // Dampfstoß an den Zylindern (Anfahren, Bremsen)
  zylinder(scene, zug, n) { const sx = zug.flipX ? 1 : -1; for (let i = 0; i < (n || 4); i++) scene.time.delayedCall(i * 90, () => { if (!zug.active) return; this.puff(scene, zug.x + sx * (ZW / 2 - 40) + (zug.flipX ? 0 : 0), zug.y - 8, { dauer: 700, steig: -4, dx: sx * 18, alpha: 0.8, depth: zug.depth + 1 }); }); }
};
})();
