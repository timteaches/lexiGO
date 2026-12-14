/* =====================================================================
   LX.Art (Teil 5) – Emotes, Kampfbühne, Porträt
   1.9.5: Die selbst gezeichneten Monster (Holamander, Serpiente, Amiguzorro, Hablacuervo, Quedagato,
   Chatopo, Artículo) sind entfernt. Alle Monster kommen jetzt aus den Sprite-Bildern in grafik/monster/
   (js/grafik-mons.js, A.registerMonsterSprites).
   ===================================================================== */
(function () {
const A = LX.Art;
const EMO = ['ausruf', 'frage', 'herz', 'sonne', 'zzz', 'wolke', 'note', 'winken', 'daumen', 'smile', 'ok'];
A.EMOTES = EMO;
A.GESTE_EMOTE = { winken: 'winken', nicken: 'ok', daumen: 'daumen', schulterzucken: 'frage', laecheln: 'smile' };
A.emotes = function () {
  const { c, g } = A.cv(16 * EMO.length, 16), frames = [];
  EMO.forEach((k, i) => {
    const o = i * 16, { r, p } = A.pen(g, o, 0), SK = '#eab78f';
    r(1, 1, 14, 11, '#ffffff'); r(3, 12, 3, 1, '#ffffff'); r(3, 13, 1, 1, '#ffffff');
    const I = A.pen(g, o + 3, 2);
    if (k === 'ausruf') { I.r(4, 0, 2, 6, '#c8432e'); I.r(4, 7, 2, 2, '#c8432e'); }
    if (k === 'frage') { I.r(2, 0, 5, 2, '#1f8a86'); I.r(6, 1, 2, 3, '#1f8a86'); I.r(4, 3, 2, 3, '#1f8a86'); I.r(4, 7, 2, 2, '#1f8a86'); I.r(1, 1, 2, 2, '#1f8a86'); }
    if (k === 'herz') { I.r(1, 1, 3, 3, '#e8424a'); I.r(6, 1, 3, 3, '#e8424a'); I.r(1, 3, 8, 2, '#e8424a'); I.r(2, 5, 6, 2, '#e8424a'); I.r(4, 7, 2, 1, '#e8424a'); I.p(2, 2, '#ffb3b3'); }
    if (k === 'sonne') { A.ell(g, 5, 4.5, 2.6, 2.6, '#ffc93c', o + 3, 2); [[5, 0], [5, 8], [1, 4], [9, 4], [2, 1], [8, 1], [2, 7], [8, 7]].forEach(([x, y]) => I.p(x, y, '#f3912b')); }
    if (k === 'zzz') { I.r(0, 5, 4, 1, '#2d63b3'); I.p(2, 6, '#2d63b3'); I.p(1, 7, '#2d63b3'); I.r(0, 8, 4, 1, '#2d63b3'); I.r(5, 1, 4, 1, '#2d63b3'); I.p(7, 2, '#2d63b3'); I.p(6, 3, '#2d63b3'); I.r(5, 4, 4, 1, '#2d63b3'); }
    if (k === 'wolke') { I.r(1, 2, 8, 3, '#8a96a3'); I.r(3, 1, 4, 1, '#8a96a3'); I.r(2, 5, 6, 1, '#6d7884'); I.p(2, 7, '#2d63b3'); I.p(5, 8, '#2d63b3'); I.p(8, 7, '#2d63b3'); }
    if (k === 'note') { I.r(6, 0, 1, 6, '#17393f'); I.r(7, 0, 2, 1, '#17393f'); I.p(8, 1, '#17393f'); I.r(3, 5, 3, 3, '#17393f'); }
    if (k === 'winken') { I.r(2, 3, 5, 5, SK); [2, 3, 4, 5].forEach((x, j) => I.r(x + j % 2 * 0, 0 + (j % 2), 1, 3, SK)); I.r(7, 4, 1, 2, SK); I.p(0, 1, '#1f8a86'); I.p(9, 1, '#1f8a86'); I.p(0, 4, '#1f8a86'); I.p(9, 4, '#1f8a86'); }
    if (k === 'daumen') { I.r(2, 4, 6, 5, SK); I.r(3, 0, 2, 4, SK); I.r(2, 4, 6, 1, '#cf9270'); I.r(1, 5, 1, 4, '#3f86d8'); }
    if (k === 'smile') { A.ell(g, 5, 4.5, 4, 4, '#ffd23f', o + 3, 2); I.p(3, 3, '#17393f'); I.p(7, 3, '#17393f'); I.p(2, 5, '#17393f'); I.r(3, 6, 5, 1, '#17393f'); I.p(8, 5, '#17393f'); }
    if (k === 'ok') { I.p(1, 4, '#3f9a4a'); I.r(2, 5, 2, 2, '#3f9a4a'); I.r(4, 4, 2, 2, '#3f9a4a'); I.r(6, 2, 2, 2, '#3f9a4a'); I.r(8, 0, 2, 2, '#3f9a4a'); }
    A.outline(g, o, 0, 16, 16, '#17393f');
    frames.push([k, o, 0, 16, 16]);
  });
  return { canvas: c, frames };
};

/* ---------- Kampf-Bühne ---------- */
A.battleBg = function () {
  const W = 640, H = 480, { c, g } = A.cv(W, H), { r, p } = A.pen(g);
  for (let y = 0; y < H; y += 8) { const row = y >> 3, off = (row % 4) * 9; r(0, y, W, 8, row % 2 ? '#c98f55' : '#c38a50'); r(0, y, W, 1, '#d9a56c'); r(0, y + 7, W, 1, '#9a6438'); for (let x = -off; x < W; x += 36) r(x, y, 1, 8, '#9a6438'); }
  r(0, 0, W, 132, '#f1e3c6'); r(0, 0, W, 8, '#7a4b2a'); r(0, 104, W, 24, '#a8693a'); r(0, 104, W, 2, '#c4834f'); r(0, 126, W, 6, '#6e4425');
  for (let x = 6; x < W; x += 16) { r(x, 108, 12, 12, x % 32 < 16 ? '#2d63b3' : '#e8f6ff'); r(x + 4, 112, 4, 4, '#ffd23f'); }
  [[120, 0], [440, 1]].forEach(([wx, v]) => { r(wx - 2, 20, 68, 64, '#6e4425'); r(wx, 22, 64, 60, v ? '#7fc7f0' : '#ffd9b0'); A.ell(g, wx + 44, 40, 9, 9, '#fff3b0'); r(wx, 64, 64, 18, '#62c370'); r(wx + 31, 22, 2, 60, '#8a5a34'); r(wx, 50, 64, 2, '#8a5a34'); });
  g.fillStyle = 'rgba(255,236,170,0.28)'; for (let i = 0; i < 120; i++) g.fillRect(150 + i, 132 + i * 2, 90, 2);
  return c;
};
A.battlePlatform = function (kind) {
  const w = kind === 'foe' ? 128 : 144, h = 36, { c, g } = A.cv(w, h);
  if (kind === 'foe') { A.ell(g, w / 2, h / 2, w / 2 - 1, h / 2 - 2, '#f6d27a'); A.ell(g, w / 2, h / 2 - 1, w / 2 - 8, h / 2 - 6, '#ffe7a6'); A.ell(g, w / 2 + 6, h / 2 + 2, w / 4, 4, '#e8b95a'); }
  else { A.ell(g, w / 2, h / 2, w / 2 - 1, h / 2 - 2, '#b8402e'); A.ell(g, w / 2, h / 2, w / 2 - 6, h / 2 - 6, '#e9c46a'); A.ell(g, w / 2, h / 2, w / 2 - 12, h / 2 - 9, '#2a7f7a'); }
  A.outline(g, 0, 0, w, h, '#5a3a2a'); return c;
};

/* ---------- Porträt (16×16 Kopf) für Dialoge und HUD ---------- */
A.portrait = function (canvas, look) {
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16);
  if (look === 'cat') { g.drawImage(A.catSheet(), 0, 0, 16, 14, 0, 1, 16, 14); return; }
  if (A.LOOKS[look]) g.drawImage(A.getChar(look), 0, 0, 16, 16, 0, 0, 16, 16);
};

/* ---------- Registrierung ---------- */
A.registerMonsterArt = function (scene) {
  const add = (key, canvas, frames) => { if (scene.textures.exists && scene.textures.exists(key)) return; const t = scene.textures.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); };
  const em = A.emotes(); add('emote', em.canvas, em.frames);
  add('bt-bg', A.battleBg()); add('bt-foe', A.battlePlatform('foe')); add('bt-ally', A.battlePlatform('ally'));
  if (A.registerMonsterSprites) A.registerMonsterSprites(scene);   // 1.9.5: alle Monster aus grafik/monster/
};
})();

/* =====================================================================
   LX.Art (Teil 6, neu in 1.4) – Tutorial und Kampfkern
   1.9.5: Serpiente-Zeichnung entfernt (Ser-piente kommt aus grafik/monster/, die korrumpierte Fassung
   berechnet js/grafik-mons.js).
   Leuchtende Tür, Durchgang, Schule, Kampfbühne draußen, Figuren grauer Herr und Señora Luz.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, pen, ell, outline } = A;
const OUT = '#1c1530';

/* ---------- Figuren ---------- */
Object.assign(A.LOOKS, {
  grauer: { skin: '#d9c3b0', skinS: '#b8a090', style: 'hat', hair: '#55555c', hairL: '#77777e', hat: '#5d6068', hatS: '#43464d', hatL: '#80838b', band: '#c0392b',
    shirt: '#7c8089', shirtS: '#5e626a', shirtL: '#9a9ea7', pants: '#5a5d65', pantsS: '#43464d', shoe: '#26252a', shoeS: '#151418',
    chest: (r, p, y) => { r(7, y, 2, 1, '#eceff3'); r(7, y + 1, 2, 4, '#c0392b'); p(7, y + 5, '#8e2a20'); } },
  luz: { skin: '#c98d63', skinS: '#a8714c', style: 'bun', hair: '#5a4b48', hairL: '#8a7a76', shirt: '#2e8b6e', shirtS: '#226b54', shirtL: '#4fb08f',
    pants: '#4f4566', pantsS: '#3b3350', shoe: '#3a2a22', shoeS: '#271c17',
    chest: (r, p, y) => { r(7, y, 2, 5, '#f3ead2'); p(6, y + 3, '#ffd23f'); } }
});

/* ---------- Leuchtende Tür im Zwischenraum (32×48, Frame 0 verschlossen, 1–3 leuchtend) ---------- */
A.tuerLeuchtend = function () {
  const { c, g } = cv(128, 48);
  for (let f = 0; f < 4; f++) {
    const o = f * 32, { r, p } = pen(g, o, 0), lit = f > 0;
    r(1, 6, 30, 42, '#5e3a20'); r(3, 8, 26, 40, '#3a2418'); ell(g, 16, 10, 13, 7, '#5e3a20', o, 0); ell(g, 16, 11, 11, 6, '#3a2418', o, 0);
    // Innenfläche: Licht oder dunkles Schimmern
    for (let y = 6; y < 47; y++) for (let x = 5; x < 27; x++) { const dx = (x - 16) / 11, dy = Math.max(0, (11 - y)) / 6; if (dx * dx + dy * dy > 1 && y < 11) continue;
      const w = 1 - Math.abs(dx) * 0.8; let col;
      if (lit) col = w > 0.75 ? '#fffbe6' : w > 0.5 ? '#ffe9a0' : w > 0.3 ? '#ffd23f' : '#f3a22b';
      else col = ((x + y) >> 1) % 3 ? '#1f4a52' : '#24565f';
      p(x, y, col); }
    if (lit) { const R = A.rng(40 + f); for (let k = 0; k < 7; k++) { const x = 6 + Math.floor(R() * 20), y = 10 + Math.floor((R() * 36 + f * 5) % 36); p(x, y, '#ffffff'); if (k % 2) { p(x + 1, y, '#fff6c8'); p(x, y + 1, '#fff6c8'); } } }
    else { [[10, 20], [20, 30], [14, 38]].forEach(([x, y]) => p(x, y, '#5fb8b8')); }
    // Holzrahmen mit Kacheln
    r(1, 46, 30, 2, '#2a1a10'); [[0, 6], [28, 6]].forEach(([x, y]) => { r(x, y, 4, 40, '#8a5a34'); r(x, y, 1, 40, '#b07a4c'); for (let k = 0; k < 4; k++) { r(x, y + 6 + k * 9, 4, 4, k % 2 ? '#2d63b3' : '#e8f6ff'); p(x + 1, y + 7 + k * 9, '#ffd23f'); } });
    r(8, 0, 16, 4, '#8a5a34'); r(9, 1, 14, 2, lit ? '#ffd23f' : '#6b6050');
    outline(g, o, 0, 32, 48, '#2b1d1f');
  }
  return c;
};
/* ---------- Ausgang des Durchgangs in der großen Welt (64×48; 0 geschlossen, 1–2 leuchtend) ---------- */
A.durchgang = function () {
  const { c, g } = cv(192, 48);
  for (let f = 0; f < 3; f++) {
    const o = f * 64, { r, p } = pen(g, o, 0), lit = f > 0;
    // Steinbogen in einer Hecke
    ell(g, 32, 30, 31, 20, '#3f7d3a', o, 0); ell(g, 30, 27, 27, 15, '#4f9a44', o, 0); for (let k = 0; k < 40; k++) { const R = A.hash(k, f, 61); p(4 + Math.floor(R * 56), 12 + Math.floor(A.hash(k, 3, 61) * 30), '#6fbd5a'); }
    r(14, 12, 36, 36, '#9b9184'); ell(g, 32, 13, 18, 9, '#9b9184', o, 0);
    for (let y = 14; y < 48; y += 6) for (let x = 14 + ((y / 6) % 2) * 4; x < 50; x += 8) { r(x, y, 7, 5, '#b4aa9b'); r(x, y, 7, 1, '#c9c0b2'); }
    ell(g, 32, 18, 11, 8, '#1d1820', o, 0); r(21, 18, 22, 30, '#1d1820');
    if (lit) { for (let y = 12; y < 48; y++) for (let x = 22; x < 43; x++) { const dx = (x - 32) / 10, inArch = y > 18 || dx * dx + ((18 - y) / 7) ** 2 <= 1; if (!inArch) continue;
        const w = 1 - Math.abs(dx); p(x, y, w > 0.7 ? '#fffbe6' : w > 0.4 ? '#ffe9a0' : '#ffd23f'); }
      const R = A.rng(70 + f); for (let k = 0; k < 6; k++) p(23 + Math.floor(R() * 18), 16 + Math.floor(R() * 30), '#ffffff'); }
    else { r(26, 30, 12, 1, '#2e2a33'); p(31, 24, '#4a6a6a'); }
    outline(g, o, 0, 64, 48, '#2b2a2c');
  }
  return c;
};
/* ---------- Schule (176×112) ---------- */
A.escuela = function () {
  const W = 176, H = 112, { c, g } = cv(W, H), { r, p } = pen(g);
  r(6, 44, 164, 66, '#f0dcb0'); for (let k = 0; k < 140; k++) p(8 + Math.floor(A.hash(k, 1, 81) * 160), 46 + Math.floor(A.hash(k, 2, 81) * 60), '#e2c996');
  r(6, 104, 164, 6, '#c9a97a'); r(6, 104, 164, 1, '#b39268');
  for (let y = 24; y < 46; y += 4) { const ins = (46 - y) * 0.9; r(Math.round(2 + ins * 0.2), y, Math.round(W - 4 - ins * 0.4), 4, (y >> 2) % 2 ? '#c8553a' : '#b8482f'); r(Math.round(2 + ins * 0.2), y + 3, Math.round(W - 4 - ins * 0.4), 1, '#8e3422'); }
  r(0, 44, W, 3, '#8e3422');
  // Glockenturm
  r(70, 2, 36, 44, '#f0dcb0'); r(70, 2, 36, 3, '#c8553a'); r(66, 0, 44, 4, '#b8482f'); ell(g, 88, 18, 7, 7, '#fff6e0'); ell(g, 88, 18, 6, 6, '#ffffff');
  r(88, 13, 1, 6, '#2b1d1f'); r(88, 18, 4, 1, '#2b1d1f'); r(80, 30, 16, 12, '#3a2a22'); ell(g, 88, 30, 8, 4, '#3a2a22'); ell(g, 88, 33, 3, 3, '#e9b941');
  // Schild
  const t = 'ESCUELA', tw = A.textWidth(t, 2), sx = 88 - (tw >> 1) - 6; r(sx, 48, tw + 12, 16, '#5a2a1e'); r(sx, 48, tw + 12, 1, '#e9b941'); r(sx, 63, tw + 12, 1, '#e9b941'); A.drawText(g, t, sx + 6, 51, '#f4cc57', 2);
  // Fenster mit Kachel-Läden
  [[18, 56], [44, 56], [120, 56], [146, 56], [18, 80], [146, 80]].forEach(([x, y]) => { r(x - 4, y, 4, 18, '#2d63b3'); r(x + 12, y, 4, 18, '#2d63b3'); p(x - 3, y + 4, '#e8f6ff'); p(x + 13, y + 4, '#e8f6ff'); p(x - 3, y + 12, '#e8f6ff'); p(x + 13, y + 12, '#e8f6ff');
    r(x, y, 12, 18, '#7fc7f0'); r(x, y, 12, 6, '#bfe6f8'); r(x + 5, y, 2, 18, '#8a5a34'); r(x, y + 8, 12, 2, '#8a5a34'); r(x - 1, y + 18, 14, 2, '#c4a777'); });
  // Doppeltür
  r(72, 70, 32, 36, '#6e4425'); ell(g, 88, 70, 16, 8, '#6e4425'); r(75, 72, 12, 34, '#8a4a2a'); r(89, 72, 12, 34, '#8a4a2a'); r(87, 66, 2, 40, '#5e3a20');
  for (let y = 78; y < 104; y += 9) { r(77, y, 8, 6, '#9c5a36'); r(91, y, 8, 6, '#9c5a36'); } p(85, 90, '#e9b941'); p(91, 90, '#e9b941');
  r(66, 106, 44, 4, '#d9cdb2'); r(66, 106, 44, 1, '#efe5cf');
  // Sonnenfleck an der rechten Mauer (Holamanders Platz)
  g.fillStyle = 'rgba(255,236,160,0.35)'; for (let y = 80; y < 104; y++) g.fillRect(118 + Math.round((y - 80) * 0.4), y, 24, 1);
  // Efeu
  for (let k = 0; k < 26; k++) { const x = 160 + Math.floor(A.hash(k, 5, 82) * 10), y = 60 + Math.floor(A.hash(k, 6, 82) * 44); r(x, y, 2, 2, k % 3 ? '#4f9a44' : '#6fbd5a'); }
  outline(g, 0, 0, W, H, '#4a2e22');
  return c;
};
/* ---------- Kampfbühne draußen (640×480) ---------- */
A.battleBgOut = function () {
  const W = 640, H = 480, { c, g } = cv(W, H), { r, p } = pen(g);
  for (let y = 0; y < 120; y += 4) r(0, y, W, 4, y < 40 ? '#9fd8f0' : y < 80 ? '#b6e2f2' : '#cdebf2');
  [[90, 30], [300, 18], [520, 40]].forEach(([x, y]) => { ell(g, x, y, 34, 9, '#ffffff'); ell(g, x + 20, y - 6, 18, 8, '#ffffff'); ell(g, x - 4, y + 2, 26, 5, '#e9f6fb'); });
  for (let x = -20; x < W + 20; x += 26) { const h = 22 + Math.floor(A.hash(x, 1, 91) * 16); ell(g, x, 128 - h / 2, 22, h, '#3f7d3a'); ell(g, x - 4, 124 - h / 2, 16, h - 6, '#4f9a44'); }
  for (let y = 128; y < H; y++) for (let x = 0; x < W; x += 2) { const hh = A.hash(x >> 3, y >> 3, 92); g.fillStyle = hh < 0.5 ? '#7cc35a' : '#79bf57'; g.fillRect(x, y, 2, 1); }
  for (let k = 0; k < 500; k++) { const x = Math.floor(A.hash(k, 7, 93) * W), y = 132 + Math.floor(A.hash(k, 8, 93) * (H - 132)); p(x, y, '#57a042'); p(x + 1, y - 1, '#57a042'); p(x + 2, y, '#57a042'); }
  r(0, 128, W, 2, '#5ea646');
  return c;
};
/* ---------- Kette für die Kampfbühne (40×6) ---------- */
A.kette = function () { const { c, g } = cv(40, 6); for (let x = 0, i = 0; x < 40; x += 5, i++) { g.fillStyle = OUT; g.fillRect(x, i % 2 ? 1 : 0, 6, i % 2 ? 4 : 6); g.fillStyle = i % 2 ? '#cfd4dc' : '#8d939d'; g.fillRect(x + 1, i % 2 ? 2 : 1, 4, i % 2 ? 2 : 4); if (!(i % 2)) { g.fillStyle = OUT; g.fillRect(x + 2, 2, 2, 2); } } return c; };

/* ---------- Registrierung ---------- */
A.register4a = function (scene) {
  const tx = scene.textures, add = (key, canvas, frames) => { if (tx.exists && tx.exists(key)) return; const t = tx.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); };
  const strip = (key, canvas, w, h, n) => { const fr = []; for (let i = 0; i < n; i++) fr.push([i, i * w, 0, w, h]); add(key, canvas, fr); };
  strip('tuer', A.tuerLeuchtend(), 32, 48, 4); strip('durchgang', A.durchgang(), 64, 48, 3);
  add('escuela', A.escuela()); add('bt-bg-out', A.battleBgOut()); add('kette', A.kette());
  strip('gate-park', A.gate('PARQUE'), 64, 64, 4);
  const an = scene.anims;
  an.create({ key: 'tuer-glow', frames: [1, 2, 3, 2].map(f => ({ key: 'tuer', frame: f })), frameRate: 4, repeat: -1 });
  an.create({ key: 'durchgang-glow', frames: [1, 2].map(f => ({ key: 'durchgang', frame: f })), frameRate: 3, repeat: -1 });
};
})();

/* =====================================================================
   LX.Art (Teil 7) – offenes Parktor (1.5). Die fünf gezeichneten Monster aus 1.5 sind seit 1.9.5 entfernt.
   ===================================================================== */
(function () {
const A = LX.Art;
A.register7 = function (scene) {
  const tx = scene.textures;
  // offenes Parktor (1.5): Licht statt Buchstaben-Schleier
  if (!(tx.exists && tx.exists('gate-park'))) { const t = tx.addCanvas('gate-park', A.gateOpen('PARQUE')); for (let i = 0; i < 4; i++) t.add(i, 0, i * 64, 0, 64, 64); }
};
})();