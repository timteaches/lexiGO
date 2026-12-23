/* =====================================================================
   LX.Art (Teil 14, neu in 4.0) – Unidad 3: Bahnhöfe, Bauernhaus, Scheune, Hofgeräte, Wohnküche, Scheune innen,
   Bodendetails (Gleise, Bahnsteig, Acker, Weizen, Stroh, Matsch, Hufspuren), Wandschmuck (Fotowand …), Figuren der
   Familie und des Dorfs, Kampf-Arenen „granja“ und „scheune“.
   Wie grafik-haus.js: Hier stehen nur Objekttypen fest (LX.TYPES_EXTRA); gezeichnet wird alles erst beim ersten Betreten
   eines Bereichs von Unidad 3 (A.u3Texturen) – nichts im Startpfad.
   Stil: Stilbrief – warmes Licht von oben links, 1 px dunkler Umriss, Putz mit Rauschen, Ziegeldach, Holzmaserung.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A;
const sh = (h, a) => A.shade ? A.shade(h, a) : h;
const OUT = '#3a2620';
const AUS = (LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''));

/* ---------- Objekttypen ---------- */
const M = (frame, coll, extra) => Object.assign({ tex: 'u3obj', frame, coll }, extra || {});
const MA = (names, every, coll, extra) => Object.assign({ tex: 'u3obj', frame: names[0], frames: names.length, names, every, coll }, extra || {});
LX.TYPES_EXTRA = LX.TYPES_EXTRA || {};
Object.assign(LX.TYPES_EXTRA, {
  u3haus: { tex: 'u3-haus', coll: [[-100, -74, 84, 72], [16, -74, 84, 72], [-16, -74, 32, 58]], sw: 104 },
  u3scheune: { tex: 'u3-scheune', coll: [[-84, -80, 66, 78], [18, -80, 66, 78], [-18, -80, 36, 66]], sw: 88 },
  u3bahnhof: { tex: o => 'u3-bahnhof-' + (o.v || 'villa'), coll: o => o.v === 'campo' ? [-72, -46, 144, 44] : [-84, -60, 168, 58], sw: 80 },
  u3huehnerhaus: M('huehnerhaus', [-18, -12, 36, 11], { sw: 20 }), u3hundehuette: M('hundehuette', [-12, -9, 24, 8], { sw: 13 }),
  u3hasenstall: M('hasenstall', [-17, -9, 34, 8], { sw: 18 }), u3meerhaus: M('meerhaus', [-8, -5, 16, 4], { sw: 9 }),
  u3brunnen: M('brunnen', [-12, -9, 24, 8], { sw: 14 }), u3windrad: MA(['windrad0', 'windrad1', 'windrad2', 'windrad3'], 160, [-8, -6, 16, 5], { sw: 10 }),
  u3traktor: M('traktor', [-20, -12, 40, 11], { sw: 22 }), u3heurund: M('heurund', [-10, -8, 20, 7], { sw: 11 }), u3heustapel: M('heustapel', [-16, -12, 32, 11], { sw: 17 }),
  u3scheuche: MA(['scheuche0', 'scheuche1'], 900, [-3, -3, 6, 2], { sw: 5 }), u3sonnenblume: MA(['blume0', 'blume1'], 1100, [-2, -2, 4, 2], { sw: 4 }),
  u3kannen: M('kannen', [-8, -5, 16, 4], { sw: 9 }), u3eimer: M('eimer', null), u3sattel: M('sattel', [-6, -4, 12, 3]),
  u3mast: M('mast', [-2, -3, 4, 2], { sw: 4 }), u3signal: M('signal', [-2, -3, 4, 2], { sw: 3 }), u3uhr: M('uhr', [-2, -3, 4, 2], { sw: 3 }),
  u3fahrplan: M('fahrplan', [-11, -4, 22, 3], { sw: 10 }), u3gepaeck: M('gepaeck', [-14, -6, 28, 5], { sw: 14 }), u3prellbock: M('prellbock', [-10, -6, 20, 5]),
  u3schild: { tex: 'u3obj', frame: o => 'schild_' + (o.v || 'villa'), coll: [[-22, -3, 3, 2], [19, -3, 3, 2]], sw: 0 },
  u3schranke: M('schranke', [-26, -6, 52, 5]), u3kiosk: M('kiosk', [-18, -15, 36, 13], { sw: 20 }), u3tische: M('tische', [-12, -6, 24, 5], { sw: 12 }),
  u3wegweiser: M('wegweiser', [-2, -3, 4, 2], { sw: 3 }), u3koffer: M('koffer', [-13, -6, 26, 5]),
  u3herd: MA(['herd0', 'herd1'], 260, [-16, -10, 32, 9]), u3tisch: M('tisch', [-30, -12, 60, 11]), u3bank: M('bank', [-26, -4, 52, 3]),
  u3anrichte: M('anrichte', [-19, -10, 38, 9]), u3katzenkorb: MA(['korb0', 'korb1'], 900, [-12, -5, 24, 4]),
  u3zaunv: { tex: o => 'u3zaunv-' + o.w, coll: o => [-3, -Math.round(o.w * 16) + 2, 6, Math.round(o.w * 16) - 2], sw: 0 },
  u3leiter: M('leiter', [-8, -4, 16, 3]), u3box: M('box', [-19, -10, 38, 9]), u3saecke: M('saecke', [-12, -6, 24, 5], { sw: 13 }), u3werkbank: M('werkbank', [-17, -8, 34, 7])
});

/* ---------- Bodendetails (flach, ohne Kollision) ---------- */
if (A.BODEN29) Object.assign(A.BODEN29, {
  gleise(g, x, y, w, h) {   // zwei Schienen auf Schwellen im Schotter, waagerecht
    const P = pen(g, x, y), mid = Math.round(h / 2);
    for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) { const n = hash(x + k, y + j, 221); P.p(k, j, n < 0.3 ? '#8d8476' : n < 0.6 ? '#9c9283' : n < 0.85 ? '#a89e8e' : '#7a7266'); }
    for (let k = 2; k < w; k += 7) { P.r(k, 3, 4, h - 6, '#6e4a2c'); P.r(k, 3, 4, 1, '#8a5e38'); P.r(k + 3, 4, 1, h - 7, '#5a3a22'); }
    [mid - 7, mid + 5].forEach(sy => { P.r(0, sy, w, 2, '#b8bcc4'); P.r(0, sy, w, 1, '#e6e9ee'); P.r(0, sy + 2, w, 1, '#55565e'); });
  },
  bahnsteig(g, x, y, w, h) { const P = pen(g, x, y); P.r(0, 0, w, h, '#e7dcc6'); for (let k = 0; k < w; k += 8) P.r(k, 0, 4, 3, '#f0d24a'); P.r(0, 3, w, 1, '#c4b89e'); P.r(0, h - 3, w, 3, '#9a8f7a'); P.r(0, h - 3, w, 1, '#b8ad96'); },
  kies(g, x, y, w, h) { for (let k = 0; k < w * h / 3; k++) { const a = Math.floor(hash(k, x, 222) * w), b = Math.floor(hash(k, y, 223) * h); pen(g).p(x + a, y + b, ['#a89e8e', '#8d8476', '#c2b8a6'][k % 3]); } },
  acker(g, x, y, w, h) { const P = pen(g, x, y); for (let j = 0; j < h; j += 5) { P.r(0, j, w, 2, '#9a6a3e'); P.r(0, j + 2, w, 1, '#b8844e'); for (let k = 2; k < w - 2; k += 6) { P.p(k, j + 1, '#4f9a3c'); P.p(k + 1, j, '#6ab84a'); P.p(k - 1, j, '#6ab84a'); } } },
  weizen(g, x, y, w, h) { const P = pen(g, x, y); P.r(0, 0, w, h, '#d9b04a'); for (let k = 0; k < w * h / 4; k++) { const a = Math.floor(hash(k, x, 224) * w), b = Math.floor(hash(k, y, 225) * h); P.r(a, b, 1, 3, ['#f0cc62', '#c89a3a', '#e8c25a', '#b8862e'][k % 4]); if (k % 5 === 0) P.p(a, b - 1, '#fff0a8'); }
    P.r(0, 0, w, 1, '#c89a3a'); P.r(0, h - 1, w, 1, '#a87a2a'); },
  stroh(g, x, y, w, h) { for (let k = 0; k < w * h / 14; k++) { const a = Math.floor(hash(k, x, 226) * w), b = Math.floor(hash(k, y, 227) * h), d = hash(k, 3, 228) < 0.5; const P = pen(g, x + a, y + b); P.r(0, 0, d ? 4 : 1, d ? 1 : 3, ['#e8c86a', '#d4b050', '#f3dc8a'][k % 3]); } },
  matsch(g, x, y, w, h) { ell(g, x + w / 2, y + h / 2, w / 2, h / 2, '#7a5636'); ell(g, x + w / 2 - 3, y + h / 2 - 2, w / 2 - 5, h / 2 - 4, '#8a6440'); for (let k = 0; k < 8; k++) pen(g).r(x + 6 + Math.floor(hash(k, x, 229) * (w - 12)), y + 4 + Math.floor(hash(k, y, 230) * (h - 8)), 3, 1, '#6a4a2e'); },
  hufe(g, x, y, w, h) { for (let k = 0; k < (w * h) / 90; k++) { const a = Math.floor(hash(k, x, 231) * w), b = Math.floor(hash(k, y, 232) * h), P = pen(g, x + a, y + b); P.r(0, 0, 3, 1, '#b8955e'); P.p(0, 1, '#b8955e'); P.p(2, 1, '#b8955e'); } }
});

/* ---------- Wandschmuck in den Räumen ---------- */
const D = A.DEKO || (A.DEKO = {});
Object.assign(D, {
  // Fotowand als Familienbaum: Äste und Rahmen; der Rahmen rechts unten bleibt leer (Bild kommt per Sprite, js/u3.js)
  u3stammbaum(g, x) { const P = pen(g, x - 40, 6);
    P.r(38, 14, 4, 34, '#6e4425'); P.r(39, 14, 1, 34, '#8a5a34');
    [[38, 20, -22, 4], [42, 20, 22, 4], [38, 32, -30, 3], [42, 32, 30, 3]].forEach(([a, b, l]) => { const s = Math.sign(l); for (let i = 0; i < Math.abs(l); i++) P.r(a + i * s, b - Math.round(i * 0.25), 1, 2, '#6e4425'); });
    for (let k = 0; k < 40; k++) { const a = Math.floor(hash(k, 3, 240) * 80), b = Math.floor(hash(k, 4, 240) * 14); P.r(a, b + 2, 2, 2, ['#5aa84a', '#3f8f3c', '#7cc35a'][k % 3]); }
    const rahmen = (a, b, w, h, bg, leer) => { P.r(a, b, w, h, '#c9a03a'); P.r(a, b, w, 1, '#ecc861'); P.r(a + 1, b + 1, w - 2, h - 2, leer ? '#efe6d6' : bg);
      if (!leer) { ell(g, x - 40 + a + w / 2, 6 + b + h * 0.42, w * 0.18, h * 0.2, '#a8714c'); P.r(a + 2, b + h - 5, w - 4, 3, sh(bg, -40)); } else { P.r(a + 3, b + 3, w - 6, h - 6, '#e2d6c0'); } };
    rahmen(30, 2, 9, 11, '#ffd9b0'); rahmen(41, 2, 9, 11, '#cde8c0');
    rahmen(8, 16, 9, 11, '#bfe6f8'); rahmen(18, 18, 9, 11, '#f6d8e8'); rahmen(53, 18, 9, 11, '#ffe8a0'); rahmen(63, 16, 9, 11, '#bfe6f8');
    rahmen(2, 30, 9, 11, '#cde8c0'); rahmen(12, 32, 9, 11, '#ffd9b0'); rahmen(58, 32, 9, 11, '#f6d8e8'); rahmen(68, 30, 9, 11, '#efe6d6', true); },
  u3knoblauch(g, x) { const P = pen(g, x - 4, 10); P.r(3, 0, 2, 4, '#8a5a34'); for (let i = 0; i < 6; i++) { ell(g, x - 4 + 4 + (i % 2 ? 2 : -1), 10 + 6 + i * 3.6, 3, 2.4, '#f3ead6'); P.p(4 + (i % 2 ? 2 : -1), 6 + i * 3.6, '#c4b89e'); } },
  u3hufeisen(g, x) { const P = pen(g, x - 6, 14); for (let a = 0; a <= 12; a++) { const t = a / 12 * Math.PI, px = Math.round(6 + Math.cos(t) * 5), py = Math.round(8 - Math.sin(t) * 6); P.r(px - 1, py, 2, 2, '#8a8f99'); } P.r(0, 8, 2, 4, '#8a8f99'); P.r(10, 8, 2, 4, '#8a8f99'); P.p(6, 1, '#c9ccd2'); },
  u3zeichnungen(g, x) { const P = pen(g, x - 16, 14); [[0, 2, '#fff7e8'], [12, 0, '#fffbd0'], [24, 3, '#eef6ff']].forEach(([a, b, col], i) => { P.r(a, b, 10, 12, col); P.p(a + 5, b, '#c8432e');
    if (i === 0) { P.r(a + 2, b + 6, 6, 4, '#c8843a'); P.r(a + 1, b + 4, 3, 3, '#c8843a'); P.p(a + 2, b + 5, '#1c1418'); } if (i === 1) { P.r(a + 2, b + 5, 6, 3, '#8a5a34'); P.r(a + 2, b + 3, 2, 2, '#8a5a34'); P.r(a + 2, b + 8, 1, 2, '#5a3a22'); P.r(a + 7, b + 8, 1, 2, '#5a3a22'); }
    if (i === 2) { P.r(a + 1, b + 8, 8, 3, '#c4403a'); P.r(a + 2, b + 5, 6, 3, '#c4403a'); P.r(a + 4, b + 3, 2, 2, '#ffffff'); } }); },
  u3kalender(g, x) { const P = pen(g, x - 8, 14); P.r(0, 0, 16, 20, '#fff7e8'); P.r(0, 0, 16, 5, '#c8432e'); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) P.r(2 + a * 3, 7 + b * 4, 2, 2, '#9a8f8f'); P.r(11, 11, 2, 2, '#e8424a'); P.p(10, 10, '#e8424a'); P.p(13, 13, '#e8424a'); },
  u3werkzeugwand(g, x) { const P = pen(g, x - 16, 12); P.r(0, 0, 32, 22, '#8a5a34'); for (let a = 2; a < 32; a += 4) for (let b = 2; b < 22; b += 4) P.p(a, b, '#5a3a22');
    P.r(4, 3, 2, 14, '#c9ccd2'); P.r(2, 3, 6, 3, '#8a8f99'); P.r(12, 4, 2, 12, '#6e4425'); P.r(10, 14, 6, 4, '#8a8f99'); P.r(20, 3, 8, 2, '#c9ccd2'); P.r(23, 5, 2, 10, '#6e4425'); }
});

/* ---------- Gebäude ---------- */
const putz = (p, x0, y0, w, h, c0, c1, c2, seed) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const n = A.vnoise ? A.vnoise(x, y, 5, seed) + A.dith(x, y) * 0.2 : hash(x, y, seed); p(x, y, n < 0.22 ? c1 : n > 0.82 ? c2 : c0); } };
const ziegel = (p, W, y0, y1, ins) => { for (let y = y0; y < y1; y++) { const i = Math.max(0, Math.round((y1 - 4 - y) * ins)); for (let x = i; x < W - i; x++) { const t = ((x + (y & 4 ? 3 : 0)) % 7); p(x, y, t < 1 ? '#8e3a1f' : t < 3 ? '#c4603a' : t < 5 ? '#d4703f' : '#b4502e'); } } };
const fenster = (r, x, y, w, h, offen, laden) => { r(x - 2, y - 2, w + 4, h + 4, '#d8c8a8'); r(x, y, w, h, '#2b3a55'); r(x + 2, y + 2, w - 4, h - 4, '#4a6a8a'); r(x + 3, y + 3, 3, 3, '#9fc8e8'); r(x + (w >> 1), y, 1, h, '#d8c8a8');
  if (offen) { r(x + 2, y + 2, 4, h - 5, '#f6e3c8'); r(x + w - 6, y + 2, 4, h - 5, '#f6e3c8'); }
  const L = laden || '#3f8f6a', LS = sh(L, -30); r(x - 9, y, 7, h, L); r(x + w + 2, y, 7, h, L); for (let k = y + 2; k < y + h; k += 3) { r(x - 8, k, 5, 1, LS); r(x + w + 3, k, 5, 1, LS); } };
const kasten = (r, p, x, y, w) => { r(x, y, w, 4, '#c4603a'); r(x, y, w, 1, '#d9774e'); for (let k = x + 1; k < x + w - 1; k += 3) { p(k + 1, y - 1, '#3f8f3c'); p(k + 1, y - 2, ['#e8424a', '#ffd23f', '#ff8fb1'][k % 3]); p(k, y - 1, '#5fae4c'); } };

function bauernhaus() {
  const W = 208, H = 150, { c, g } = cv(W, H), { r, p } = pen(g);
  putz(p, 8, 46, 192, 92, '#f6efe2', '#e6dac4', '#fffaf0', 61);
  r(8, 130, 192, 12, '#b8a47c'); for (let x = 8; x < 200; x += 10) r(x, 130, 1, 12, '#9a8862'); r(8, 130, 192, 1, '#d8c8a8');
  ziegel(p, W, 18, 46, 1.4); for (let x = 0; x < W; x += 7) r(x, 44, 6, 3, '#a84a2a'); r(0, 47, W, 2, 'rgba(60,30,10,0.35)');
  r(150, 2, 14, 20, '#e6dac4'); r(148, 0, 18, 4, '#b4502e'); r(152, 6, 10, 1, '#c9b48e'); r(40, 8, 12, 14, '#e6dac4'); r(38, 6, 16, 3, '#b4502e');
  // Holzbalken (Fachwerk-Andeutung) und Fenster
  r(8, 84, 192, 3, '#8a5a34'); r(8, 84, 192, 1, '#a8774a');
  fenster(r, 30, 56, 22, 22, false, '#3f7a8a'); fenster(r, 156, 56, 22, 22, true, '#3f7a8a'); fenster(r, 92, 54, 24, 22, true, '#3f7a8a');
  fenster(r, 26, 96, 24, 26, true, '#3f7a8a'); kasten(r, p, 23, 122, 30); fenster(r, 158, 96, 24, 26, false, '#3f7a8a'); kasten(r, p, 155, 122, 30);
  // Tür mit Vordach und Hufeisen
  r(80, 86, 48, 4, '#8a5a34'); r(76, 82, 56, 4, '#b4502e'); r(76, 82, 56, 1, '#d4703f'); r(82, 90, 2, 42, '#6e4425'); r(124, 90, 2, 42, '#6e4425');
  r(88, 94, 32, 38, '#7a4b29'); for (let x = 89; x < 120; x += 5) r(x, 95, 1, 37, '#6a3f22'); r(88, 94, 32, 2, '#9a6438'); r(103, 94, 2, 38, '#5a3a20'); p(100, 114, '#e9b941'); p(107, 114, '#e9b941');
  for (let a = 0; a <= 10; a++) { const t = a / 10 * Math.PI; p(Math.round(104 + Math.cos(t) * 5), Math.round(102 - Math.sin(t) * 5), '#8a8f99'); }
  r(84, 132, 40, 3, '#d8c8a8'); r(80, 135, 48, 4, '#c9b48e'); r(76, 139, 56, 5, '#b8a47c');
  // Bank am Haus, Weinranke, Glocke
  r(136, 122, 18, 3, '#8a5a34'); r(137, 125, 2, 6, '#6e4425'); r(151, 125, 2, 6, '#6e4425');
  for (let k = 0; k < 160; k++) { const y = 50 + Math.floor(hash(k, 9, 62) * 80), x = 186 + Math.floor(hash(k, 8, 62) * 14) - Math.floor((130 - y) * 0.05); p(x, y, ['#3f8f3c', '#2f7a34', '#5fae4c', '#7a3a6a'][k % 4]); }
  r(66, 92, 2, 6, '#2b2a30'); ell(g, 67, 100, 3, 3, '#e9b941'); p(66, 99, '#fff0bd');
  g.fillStyle = 'rgba(60,30,10,0.18)'; g.fillRect(8, 49, 192, 4);
  outline(g, 0, 0, W, H, '#4a3028'); return c;
}
function scheune() {
  const W = 176, H = 150, { c, g } = cv(W, H), { r, p } = pen(g), ROT = '#b8402e';
  // Bretterwand
  for (let y = 40; y < 140; y++) for (let x = 6; x < 170; x++) { const b = (x - 6) % 8, n = hash(x >> 3, y >> 2, 71); p(x, y, b === 0 ? '#7a2a20' : n < 0.15 ? '#a83a2a' : n > 0.85 ? '#c85040' : ROT); }
  // Mansarddach
  const dach = (y0, y1, ins0, ins1) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), i = Math.round(ins0 + (ins1 - ins0) * t); for (let x = i; x < W - i; x++) { const k = (x + (y & 2)) % 6; p(x, y, k === 0 ? '#3a2a2a' : (y & 1) ? '#5a4a48' : '#6a5654'); } } };
  dach(4, 20, 52, 30); dach(20, 42, 30, 0); r(0, 40, W, 3, '#3a2a2a'); r(58, 2, 60, 3, '#3a2a2a');
  // weiße Kanten
  r(6, 40, 3, 100, '#f3ead6'); r(167, 40, 3, 100, '#f3ead6'); r(6, 137, 164, 3, '#f3ead6');
  // Heuluke oben mit Heu
  r(72, 48, 32, 24, '#f3ead6'); r(75, 51, 26, 21, '#3a2416'); for (let k = 0; k < 60; k++) { const a = 75 + Math.floor(hash(k, 1, 72) * 26), b = 60 + Math.floor(hash(k, 2, 72) * 14); r(a, b, 2, 1, ['#e8c86a', '#d4b050', '#f3dc8a'][k % 3]); }
  r(86, 40, 4, 10, '#6e4425'); r(80, 40, 16, 2, '#6e4425'); r(87, 50, 2, 6, '#2b2a30');
  // großes Tor mit X-Streben
  r(58, 84, 60, 56, '#f3ead6'); r(61, 87, 54, 53, '#9a3226');
  [[61, 87, 27], [88, 87, 27]].forEach(([x0, y0, w]) => { for (let i = 0; i < 52; i++) { p(x0 + Math.round(i * w / 52), y0 + i, '#f3ead6'); p(x0 + w - Math.round(i * w / 52), y0 + i, '#f3ead6'); p(x0 + 1 + Math.round(i * w / 52), y0 + i, '#f3ead6'); } r(x0, y0 + 26, w, 2, '#f3ead6'); });
  r(87, 87, 2, 53, '#f3ead6'); r(82, 108, 3, 8, '#2b2a30'); r(91, 108, 3, 8, '#2b2a30'); r(83, 111, 10, 2, '#5a5a62');
  // Fenster
  [[22, 70], [136, 70]].forEach(([x, y]) => { r(x - 2, y - 2, 22, 20, '#f3ead6'); r(x, y, 18, 16, '#2b3a55'); r(x + 2, y + 2, 6, 5, '#4a6a8a'); r(x + 9, y, 1, 16, '#f3ead6'); r(x, y + 8, 18, 1, '#f3ead6'); });
  // Wetterhahn
  r(87, 0, 1, 4, '#2b2a30'); r(84, 0, 6, 2, '#2b2a30');
  g.fillStyle = 'rgba(40,20,10,0.22)'; g.fillRect(6, 43, 164, 3);
  outline(g, 0, 0, W, H, '#3a1e18'); return c;
}
function bahnhof(v) {
  const campo = v === 'campo', W = campo ? 128 : 176, H = campo ? 104 : 120, { c, g } = cv(W, H), { r, p } = pen(g);
  const wand = campo ? '#f6efe2' : '#f2d27a', wS = campo ? '#e6dac4' : '#e0bc5e', wL = campo ? '#fffaf0' : '#fbe4a2';
  putz(p, 6, 34, W - 12, H - 44, wand, wS, wL, campo ? 81 : 82);
  r(6, H - 12, W - 12, 10, '#a89470'); for (let x = 6; x < W - 6; x += 10) r(x, H - 12, 1, 10, '#8a7a5a'); r(6, H - 12, W - 12, 1, '#c9b48e');
  ziegel(p, W, 12, 34, 1.2); for (let x = 0; x < W; x += 7) r(x, 32, 6, 3, '#a84a2a'); r(0, 35, W, 2, 'rgba(60,30,10,0.3)');
  // Uhr im Giebel
  const ux = W >> 1; ell(g, ux, 22, 7, 7, '#3a2620'); ell(g, ux, 22, 6, 6, '#fff7e8'); r(ux, 17, 1, 5, '#3a2620'); r(ux, 22, 4, 1, '#3a2620'); for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2; p(Math.round(ux + Math.cos(t) * 5), Math.round(22 + Math.sin(t) * 5), '#9a8f8f'); }
  // Schild
  const txt = campo ? 'CAMPOLINDO' : 'ESTACIÓN', tw = A.textWidth(txt), bx = ux - (tw >> 1) - 5;
  r(bx - 1, 38, tw + 12, 11, '#1f4a8a'); r(bx, 39, tw + 10, 9, '#eef6ff'); r(bx, 47, tw + 10, 1, '#2d63b3'); A.drawText(g, txt, bx + 5, 41, '#1f4a8a');
  // Türen und Fenster (Rundbögen)
  const bogen = (x, y, w, h, tuer) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { const inB = yy > y + w / 2 || Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) < w / 2; if (!inB) continue; const rand = xx < x + 2 || xx > x + w - 3 || (yy < y + w / 2 && Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) > w / 2 - 2);
      p(xx, yy, rand ? '#c9b48e' : tuer ? '#3f6a8a' : '#2b3a55'); } if (tuer) { r(x + (w >> 1), y + w / 2, 1, h - w / 2, '#2f5068'); p(x + (w >> 1) - 2, y + h - 12, '#e9b941'); } else { r(x + 3, y + w / 2 + 1, 3, 3, '#9fc8e8'); r(x + 2, y + h - 2, w - 4, 2, '#c9b48e'); } };
  if (campo) { bogen(ux - 9, H - 46, 18, 34, true); bogen(22, H - 50, 16, 26, false); bogen(W - 38, H - 50, 16, 26, false); }
  else { bogen(ux - 10, H - 52, 20, 40, true); bogen(28, H - 56, 18, 30, false); bogen(W - 46, H - 56, 18, 30, false); bogen(ux - 52, H - 56, 18, 30, false); bogen(ux + 34, H - 56, 18, 30, false);
    // Fahrkartenschalter-Schild
    r(ux + 14, H - 30, 22, 8, '#fff1cf'); A.drawText(g, 'BILLETES', ux + 15, H - 28, '#b8402e'); }
  // Bank und Blumentöpfe
  r(10, H - 18, 16, 2, '#8a5a34'); r(11, H - 16, 2, 4, '#6e4425'); r(23, H - 16, 2, 4, '#6e4425');
  [[W - 16, H - 16], [ux + (campo ? 14 : 18), H - 16]].forEach(([x, y]) => { r(x - 3, y, 7, 5, '#c4603a'); ell(g, x, y - 1, 4, 3, '#3f8f3c'); p(x - 1, y - 3, '#e8424a'); p(x + 2, y - 2, '#ffd23f'); });
  g.fillStyle = 'rgba(60,30,10,0.18)'; g.fillRect(6, 37, W - 12, 3);
  outline(g, 0, 0, W, H, '#4a3028'); return c;
}

// senkrechter weißer Koppelzaun (w Kacheln lang, Unterkante = y)
function zaunV(w) { const H = Math.round(w * 16) + 8, { c, g } = cv(8, H), { r, p } = pen(g);
  r(2, 4, 1, H - 6, '#e6dfd0'); r(5, 4, 1, H - 6, '#e6dfd0'); for (let y = 2; y < H - 2; y += 8) { r(1, y, 6, 4, '#f6f2ea'); r(1, y + 3, 6, 1, '#cfc6b4'); }
  outline(g, 0, 0, 8, H, '#6b6458'); return c; }

/* ---------- Atlas „u3obj“ ---------- */
function atlas() {
  const W = 512, { c, g } = cv(W, 384), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y); fn(P.r, P.p, (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y), x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const holz = (r, x, y, w, h, b) => { const B = b || '#9a6438'; r(x, y, w, h, B); r(x, y, w, 1, sh(B, 26)); r(x, y + h - 1, w, 1, sh(B, -30)); };
  F('huehnerhaus', 40, 40, (r, p) => { r(4, 30, 2, 10, '#6e4425'); r(34, 30, 2, 10, '#6e4425'); holz(r, 3, 14, 34, 17, '#c8843a'); for (let x = 3; x < 37; x += 5) r(x, 14, 1, 17, '#a8683a');
    for (let y = 2; y < 15; y++) { const i = Math.max(0, 14 - y); r(i, y, 40 - i * 2, 1, (y & 1) ? '#b4502e' : '#c4603a'); } r(15, 20, 10, 11, '#3a2416'); r(17, 31, 2, 9, '#8a5a34'); r(16, 32, 4, 1, '#8a5a34'); r(16, 35, 4, 1, '#8a5a34'); r(16, 38, 4, 1, '#8a5a34');
    r(6, 18, 6, 5, '#fff7e8'); r(28, 18, 6, 5, '#fff7e8'); p(9, 20, '#e8424a'); });
  F('hundehuette', 28, 24, (r, p) => { holz(r, 3, 10, 22, 13, '#c4843a'); for (let y = 1; y < 11; y++) { const i = Math.max(0, 10 - y) + 1; r(i, y, 28 - i * 2, 1, (y & 1) ? '#8a3a28' : '#a84a32'); }
    for (let yy = 13; yy < 23; yy++) for (let xx = 9; xx < 19; xx++) if (yy > 17 || Math.hypot(xx - 13.5, yy - 17) < 5) p(xx, yy, '#2a1a12'); r(8, 11, 12, 2, '#f3ead6'); });
  F('hasenstall', 36, 26, (r, p) => { r(2, 18, 2, 8, '#6e4425'); r(32, 18, 2, 8, '#6e4425'); holz(r, 1, 6, 34, 13, '#b8844e'); r(0, 3, 36, 4, '#7a5a3a'); r(0, 3, 36, 1, '#9a7a5a');
    r(4, 8, 16, 9, '#3a2416'); for (let x = 5; x < 20; x += 2) r(x, 8, 1, 9, '#c9ccd2'); for (let y = 9; y < 17; y += 3) r(4, y, 16, 1, '#c9ccd2'); r(22, 8, 11, 9, '#9a6438'); r(23, 9, 9, 7, '#a8744a'); p(30, 12, '#e9b941');
    r(8, 13, 4, 3, '#f3efe4'); r(9, 11, 1, 2, '#f3efe4'); r(11, 11, 1, 2, '#f3efe4'); r(14, 14, 4, 2, '#8a6a4a'); });
  F('meerhaus', 18, 14, (r, p, E) => { holz(r, 1, 5, 16, 8, '#c8a06a'); for (let y = 0; y < 6; y++) r(Math.max(0, 5 - y), y, 18 - Math.max(0, 5 - y) * 2, 1, '#8a5a34'); E(9, 10, 3, 3, '#2a1a12'); r(6, 12, 6, 1, '#2a1a12'); });
  F('brunnen', 28, 36, (r, p, E) => { r(4, 4, 2, 22, '#6e4425'); r(22, 4, 2, 22, '#6e4425'); for (let y = 0; y < 7; y++) r(Math.max(0, 6 - y) - 1 + 1, y, 28 - (Math.max(0, 6 - y)) * 2, 1, (y & 1) ? '#8a3a28' : '#a84a32');
    r(7, 8, 14, 1, '#5a3a22'); r(13, 8, 1, 10, '#8a8f99'); r(11, 18, 5, 4, '#8a6a4a'); E(14, 26, 12, 4, '#8a8478'); r(2, 26, 24, 9, '#a89e8e'); for (let x = 2; x < 26; x += 5) r(x, 26, 1, 9, '#7a7266'); r(2, 30, 24, 1, '#7a7266'); E(14, 26, 10, 3, '#3a5a7a'); E(12, 25, 3, 1, '#9fc8e8'); });
  for (let f = 0; f < 4; f++) F('windrad' + f, 32, 60, (r, p) => { r(13, 22, 6, 38, '#8a8f99'); for (let y = 22; y < 60; y += 6) { r(10 + Math.floor((y - 22) / 10), y, 12 - Math.floor((y - 22) / 5), 1, '#6a6f79'); } r(12, 56, 8, 4, '#6a6f79');
    for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2 + f * Math.PI / 16; for (let s = 3; s < 13; s++) { const x = Math.round(16 + Math.cos(t) * s), y = Math.round(14 + Math.sin(t) * s); p(x, y, s > 10 ? '#c8432e' : '#e8e2d6'); p(x + 1, y, '#e8e2d6'); } }
    r(14, 12, 4, 4, '#5a5a62'); r(20, 13, 10, 2, '#8a8f99'); r(28, 10, 3, 8, '#e8e2d6'); });
  F('traktor', 44, 34, (r, p, E) => { r(14, 8, 16, 14, '#c8432e'); r(15, 9, 14, 6, '#9fc8e8'); r(14, 8, 16, 2, '#e8564a'); r(4, 16, 28, 9, '#d8483a'); r(4, 16, 28, 2, '#f06a5a'); r(30, 18, 10, 7, '#d8483a'); r(32, 10, 2, 8, '#3a3a44');
    E(10, 26, 8, 8, '#2b2a30'); E(10, 26, 5, 5, '#e9b941'); E(10, 26, 2, 2, '#2b2a30'); E(35, 28, 5, 5, '#2b2a30'); E(35, 28, 3, 3, '#e9b941'); r(20, 14, 6, 2, '#2b2a30'); r(37, 20, 3, 2, '#ffd23f'); });
  F('heurund', 22, 18, (r, p, E) => { E(11, 10, 10, 7, '#d4b050'); for (let k = 0; k < 6; k++) { E(11, 10, 10 - k * 1.6, 7 - k * 1.1, k % 2 ? '#e8c86a' : '#c8a040'); } E(9, 8, 3, 2, '#f3dc8a'); r(1, 14, 20, 1, '#a88030'); });
  F('heustapel', 34, 28, (r, p) => { const ballen = (x, y) => { r(x, y, 14, 9, '#d4b050'); r(x, y, 14, 2, '#f0d070'); r(x, y + 8, 14, 1, '#a88030'); r(x + 4, y, 1, 9, '#8a6a2a'); r(x + 9, y, 1, 9, '#8a6a2a'); for (let k = 0; k < 6; k++) p(x + 1 + ((k * 5) % 12), y + 3 + (k % 4), '#f3dc8a'); };
    ballen(2, 18); ballen(18, 18); ballen(10, 9); });
  for (let f = 0; f < 2; f++) F('scheuche' + f, 20, 34, (r, p) => { r(9, 8, 2, 26, '#6e4425'); r(2 + f, 13, 16, 2, '#6e4425'); r(5, 11, 10, 12, '#3f6aa8'); r(5, 11, 10, 2, '#5a84c4'); r(8, 15, 4, 4, '#c8432e');
    for (let k = 0; k < 5; k++) { p(1 + f + k, 15 + (k % 2), '#e8c86a'); p(17 + f - k, 15 + (k % 2), '#e8c86a'); } r(6, 2, 8, 8, '#e8c86a'); r(4, 4, 12, 2, '#9a6438'); r(6, 1, 8, 3, '#9a6438'); p(8, 6, '#2a1a12'); p(11, 6, '#2a1a12'); r(8, 8, 4, 1, '#2a1a12'); });
  for (let f = 0; f < 2; f++) F('blume' + f, 12, 30, (r, p, E) => { r(5 + f, 10, 2, 20, '#4f9a3c'); r(1 + f, 18, 5, 2, '#5fae4c'); r(7 + f, 22, 4, 2, '#5fae4c'); for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2; E(6 + f + Math.cos(t) * 4, 6 + Math.sin(t) * 4, 2, 2, '#ffd23f'); } E(6 + f, 6, 3, 3, '#6e4425'); p(5 + f, 5, '#8a5a34'); });
  F('kannen', 18, 16, (r, p) => { [[1, '#c9ccd2'], [9, '#b4b8c0']].forEach(([x, col]) => { r(x, 4, 8, 12, col); r(x + 1, 2, 6, 2, col); r(x + 2, 0, 4, 2, '#8a8f99'); r(x, 4, 8, 1, '#e6e9ee'); r(x + 1, 6, 1, 8, '#e6e9ee'); }); });
  F('eimer', 10, 10, (r, p) => { r(1, 3, 8, 7, '#9aa0aa'); r(1, 3, 8, 1, '#c9ccd2'); r(2, 4, 6, 1, '#3a5a7a'); for (let k = 0; k < 8; k++) p(1 + k, 2 - Math.round(Math.sin(k / 7 * Math.PI) * 2), '#5a5a62'); });
  F('sattel', 18, 18, (r, p) => { r(3, 6, 2, 12, '#8a5a34'); r(13, 6, 2, 12, '#8a5a34'); r(1, 6, 16, 2, '#a8774a'); r(2, 2, 14, 6, '#7a3a20'); r(2, 2, 14, 1, '#9a5a30'); r(5, 7, 8, 5, '#6a3018'); r(6, 8, 6, 3, '#8a4a28'); p(9, 9, '#e9b941'); });
  F('mast', 10, 50, (r) => { r(4, 4, 3, 46, '#7a5a3a'); r(4, 4, 1, 46, '#9a7a5a'); r(0, 6, 10, 2, '#6e4425'); r(1, 12, 8, 2, '#6e4425'); r(1, 4, 1, 2, '#e8e2d6'); r(8, 4, 1, 2, '#e8e2d6'); r(2, 10, 1, 2, '#e8e2d6'); r(7, 10, 1, 2, '#e8e2d6'); });
  F('signal', 10, 36, (r, p, E) => { r(4, 10, 2, 26, '#5a5a62'); r(1, 0, 8, 14, '#2b2a30'); E(5, 4, 2, 2, '#3a3a44'); E(5, 9, 2, 2, '#62e070'); p(4, 8, '#c8ffc8'); r(2, 34, 6, 2, '#5a5a62'); });
  F('uhr', 12, 40, (r, p, E) => { r(5, 12, 2, 28, '#3a3a44'); E(6, 7, 6, 6, '#2b2a30'); E(6, 7, 5, 5, '#fff7e8'); r(6, 3, 1, 4, '#2b2a30'); r(6, 7, 3, 1, '#2b2a30'); r(3, 38, 6, 2, '#3a3a44'); });
  F('fahrplan', 26, 32, (r, p) => { r(3, 16, 2, 16, '#3a3a44'); r(21, 16, 2, 16, '#3a3a44'); r(0, 0, 26, 18, '#1f4a8a'); r(2, 2, 22, 14, '#eef6ff'); r(3, 3, 20, 2, '#c8432e'); for (let y = 7; y < 15; y += 2) { r(3, y, 8, 1, '#5a5a62'); r(14, y, 8, 1, '#5a5a62'); } });
  F('gepaeck', 30, 20, (r, p, E) => { r(2, 10, 26, 3, '#6e4425'); r(2, 10, 26, 1, '#8a5a34'); r(1, 4, 2, 9, '#5a5a62'); E(6, 16, 3, 3, '#2b2a30'); E(24, 16, 3, 3, '#2b2a30');
    r(6, 3, 10, 7, '#c8432e'); r(6, 3, 10, 1, '#e8564a'); r(10, 1, 3, 2, '#5a3a22'); r(17, 5, 8, 5, '#3f6aa8'); r(17, 5, 8, 1, '#5a84c4'); });
  F('prellbock', 22, 16, (r, p) => { r(2, 4, 18, 8, '#c8432e'); for (let x = 2; x < 20; x += 6) r(x, 4, 3, 8, '#f3ead6'); r(1, 12, 20, 4, '#5a5a62'); r(4, 6, 3, 3, '#2b2a30'); r(15, 6, 3, 3, '#2b2a30'); });
  ['villa', 'campo'].forEach(v => F('schild_' + v, 52, 24, (r, p) => { const t = v === 'villa' ? 'VILLAPALABRA' : 'CAMPOLINDO', tw = A.textWidth(t);
    r(3, 10, 2, 14, '#3a3a44'); r(47, 10, 2, 14, '#3a3a44'); r(0, 0, 52, 12, '#1f4a8a'); r(1, 1, 50, 10, '#eef6ff'); r(1, 1, 50, 1, '#ffffff'); A.drawText(g, t, cx + 26 - (tw >> 1), cy + 4, '#1f4a8a'); }));
  F('schranke', 52, 24, (r, p) => { r(2, 8, 4, 16, '#5a5a62'); r(1, 20, 6, 4, '#3a3a44'); for (let x = 6; x < 52; x++) { const k = Math.floor((x - 6) / 5) % 2; r(x, 10, 1, 4, k ? '#f3ead6' : '#c8432e'); } r(46, 6, 2, 18, '#5a5a62'); r(44, 2, 6, 6, '#f3ead6'); r(45, 3, 4, 4, '#c8432e'); });
  F('kiosk', 40, 42, (r, p) => { r(2, 14, 36, 26, '#3f8f6a'); r(2, 14, 36, 2, '#5aa884'); r(5, 18, 30, 12, '#2b3a55'); r(6, 19, 28, 10, '#4a6a8a'); for (let x = 7; x < 33; x += 5) { r(x, 21, 3, 6, ['#e8424a', '#ffd23f', '#f3ead6', '#62c370', '#2d63b3', '#ff8fb1'][(x / 5) % 6 | 0]); }
    r(4, 30, 32, 3, '#c9a06a'); for (let x = 0; x < 40; x += 4) { r(x, 6, 4, 9, (x / 4) % 2 ? '#f3ead6' : '#c8432e'); } r(0, 14, 40, 1, '#8a2a20'); r(0, 4, 40, 3, '#3a6a52'); const t = 'KIOSKO', kw = A.textWidth(t); r(20 - (kw >> 1) - 3, 0, kw + 6, 9, '#17393f'); r(20 - (kw >> 1) - 2, 1, kw + 4, 7, '#1f5a62'); A.drawText(g, t, cx + 20 - (kw >> 1), cy + 2, '#ffe9a8'); r(14, 34, 12, 6, '#2a5a44'); });
  F('tische', 30, 22, (r, p, E) => { E(15, 9, 9, 4, '#f3ead6'); E(15, 8, 8, 3, '#ffffff'); r(14, 11, 2, 9, '#5a5a62'); r(11, 19, 8, 2, '#5a5a62'); [[3, '#c8432e'], [27, '#c8432e']].forEach(([x, col]) => { r(x - 2, 6, 4, 8, col); r(x - 2, 14, 1, 6, '#3a3a44'); r(x + 1, 14, 1, 6, '#3a3a44'); r(x - 3, 12, 6, 2, sh(col, 20)); }); p(13, 7, '#8a5a34'); p(17, 8, '#e9b941'); });
  F('wegweiser', 16, 30, (r) => { r(7, 6, 2, 24, '#6e4425'); r(0, 4, 15, 5, '#c8a06a'); r(14, 5, 2, 3, '#c8a06a'); r(1, 6, 10, 1, '#6e4425'); r(1, 12, 13, 5, '#b8904e'); r(0, 13, 1, 3, '#b8904e'); r(4, 14, 8, 1, '#6e4425'); });
  F('koffer', 30, 20, (r, p) => { r(1, 6, 28, 13, '#3f6aa8'); r(1, 6, 28, 2, '#5a84c4'); r(1, 2, 28, 5, '#2d4f80'); r(3, 7, 24, 3, '#fff7e8'); r(5, 8, 6, 1, '#62c370'); r(14, 8, 5, 2, '#e8424a'); r(12, 0, 6, 3, '#5a3a22'); r(4, 12, 4, 4, '#ffd23f'); r(22, 12, 4, 4, '#f3ead6'); p(23, 13, '#c8432e'); });
  for (let f = 0; f < 2; f++) F('herd' + f, 36, 32, (r, p) => { r(2, 8, 32, 22, '#3a3a44'); r(2, 8, 32, 2, '#5a5a62'); r(0, 6, 36, 3, '#2b2a30'); r(26, 0, 6, 8, '#5a5a62'); r(5, 13, 12, 10, '#2b2a30'); r(6, 15, 10, 7, f ? '#ffb02e' : '#ff7a2a'); r(8, 17, 6, 4, f ? '#ffe27a' : '#ffd23f');
    r(20, 13, 11, 6, '#2b2a30'); r(21, 14, 9, 4, '#4a4a52'); r(22, 3, 10, 4, '#c4603a'); r(23, 2, 8, 1, '#e8794e'); r(2, 28, 4, 4, '#2b2a30'); r(30, 28, 4, 4, '#2b2a30'); r(6, 23, 10, 1, '#c9a03a'); });
  F('tisch', 64, 26, (r, p) => { r(0, 2, 64, 12, '#a8744a'); r(0, 2, 64, 2, '#c8945a'); for (let x = 0; x < 64; x += 9) r(x, 4, 1, 10, '#8a5a34'); r(2, 14, 4, 12, '#6e4425'); r(58, 14, 4, 12, '#6e4425');
    [[8, '#fff7e8'], [22, '#fff7e8'], [38, '#fff7e8'], [52, '#fff7e8']].forEach(([x, col]) => { r(x, 5, 7, 4, col); r(x + 1, 6, 5, 2, '#c8843a'); }); r(29, 3, 6, 5, '#c4603a'); r(30, 2, 4, 1, '#e8794e'); r(44, 4, 3, 5, '#9fc8e8'); });
  F('bank', 56, 10, (r) => { r(0, 1, 56, 4, '#8a5a34'); r(0, 1, 56, 1, '#a8774a'); r(3, 5, 3, 5, '#6e4425'); r(50, 5, 3, 5, '#6e4425'); });
  F('anrichte', 40, 34, (r, p, E) => { r(1, 14, 38, 20, '#8a5a34'); r(1, 14, 38, 2, '#a8774a'); r(3, 18, 16, 14, '#7a4b29'); r(21, 18, 16, 14, '#7a4b29'); p(17, 25, '#e9b941'); p(23, 25, '#e9b941');
    r(2, 0, 36, 14, '#a8774a'); r(4, 2, 32, 10, '#6e4425'); for (let k = 0; k < 4; k++) { E(9 + k * 8, 7, 3.4, 3.4, '#eef6ff'); E(9 + k * 8, 7, 2, 2, '#2d63b3'); } r(4, 12, 32, 1, '#c8945a'); });
  for (let f = 0; f < 2; f++) F('korb' + f, 28, 16, (r, p, E) => { E(14, 10, 13, 6, '#b8844e'); E(14, 9, 11, 4, '#7a4b29'); for (let x = 2; x < 26; x += 3) p(x, 13, '#8a5a34');
    E(10, 8, 6, 3, '#9a9aa4'); E(7, 6, 3, 2.6, '#9a9aa4'); p(6, 5, '#2a1a12'); r(5, 3, 1, 2, '#9a9aa4'); r(8, 3, 1, 2, '#9a9aa4');
    [[17, 8, '#e8a060'], [21, 9, '#f3efe4'], [19, 6, '#5a5a62']].forEach(([x, y, col], i) => { E(x, y - (f && i === 1 ? 1 : 0), 2.4, 2, col); p(x - 1, y - 1 - (f && i === 1 ? 1 : 0), '#2a1a12'); }); });
  F('leiter', 18, 60, (r) => { r(2, 0, 3, 60, '#a8744a'); r(13, 0, 3, 60, '#a8744a'); r(2, 0, 1, 60, '#c8945a'); r(13, 0, 1, 60, '#c8945a'); for (let y = 4; y < 60; y += 7) { r(5, y, 8, 2, '#8a5a34'); r(5, y, 8, 1, '#a8774a'); } });
  F('box', 40, 34, (r, p) => { r(0, 8, 40, 24, '#8a5a34'); for (let x = 0; x < 40; x += 6) r(x, 8, 1, 24, '#6e4425'); r(0, 8, 40, 2, '#a8774a'); r(0, 18, 40, 2, '#6e4425'); for (let x = 2; x < 38; x += 4) r(x, 0, 2, 9, '#6e4425'); r(0, 0, 40, 2, '#8a5a34'); r(15, 2, 10, 5, '#c8a06a'); });
  F('saecke', 28, 18, (r, p, E) => { [[8, 10, '#e8dcc0'], [19, 11, '#d8cca8'], [14, 6, '#eee4cc']].forEach(([x, y, col]) => { E(x, y, 7, 6, col); r(x - 2, y - 6, 4, 2, sh(col, -40)); p(x - 2, y, sh(col, -50)); p(x + 2, y + 1, sh(col, -50)); }); });
  F('werkbank', 36, 26, (r, p) => { r(0, 6, 36, 5, '#8a5a34'); r(0, 6, 36, 1, '#a8774a'); r(2, 11, 3, 15, '#6e4425'); r(31, 11, 3, 15, '#6e4425'); r(2, 20, 32, 2, '#6e4425');
    r(4, 1, 10, 5, '#9aa0aa'); r(5, 0, 8, 2, '#5a5a62'); r(18, 2, 7, 4, '#c8b48e'); r(19, 1, 7, 4, '#d8c8a8'); r(27, 3, 6, 3, '#9aa0aa'); });
  return { canvas: c, frames };
}

/* ---------- Figuren von Unidad 3 ---------- */
const SK = [{ skin: '#eab78f', skinS: '#cf9270' }, { skin: '#dca47b', skinS: '#bd8460' }, { skin: '#c98d63', skinS: '#a8714c' }, { skin: '#f0c6a2', skinS: '#d6a27e' }, { skin: '#a8714c', skinS: '#8a5a3a' }];
const LK = (sk, style, hair, shirt, pants, extra) => Object.assign({ ...SK[sk], style, hair, hairL: sh(hair, 40), shirt, shirtS: sh(shirt, -40), shirtL: sh(shirt, 45), pants, pantsS: sh(pants, -30), shoe: '#3a2a22', shoeS: '#271c17' }, extra || {});
const U3_LOOKS = {
  u3anselmo: LK(0, 'cap', '#bdb6aa', '#2d3f7a', '#2b2f45', { cap: '#2d3f7a', capS: '#1f2b55', chest: (r, p, y) => { p(7, y + 1, '#e9b941'); p(7, y + 3, '#e9b941'); r(4, y, 1, 5, '#c9a03a'); } }),
  u3paula: LK(3, 'pigtails', '#6b4226', '#ffd23f', '#3e70aa', { rib: '#e8424a' }),
  u3remedios: LK(2, 'bun', '#8a8680', '#3f8f6a', '#5b4a3a', { chest: (r, p, y) => { r(4, y + 2, 8, 4, '#f3ead6'); } }),
  u3chelo: LK(1, 'bob', '#1f1512', '#f08a3a', '#2a7f7a', { chest: (r, p, y) => { r(4, y + 1, 8, 1, '#ffffff'); r(4, y + 3, 8, 1, '#ffffff'); } }),
  u3marga: LK(0, 'bun', '#ece8e0', '#7a4fb0', '#4c4c5a'),
  u3jordi: LK(3, 'curlyShort', '#1f1512', '#eef6ff', '#c8b48e', { chest: (r, p, y) => { r(4, y + 1, 8, 1, '#2d63b3'); r(4, y + 3, 8, 1, '#2d63b3'); r(4, y + 5, 8, 1, '#2d63b3'); } }),
  u3eusebio: LK(4, 'hat', '#2b1b16', '#8a6a48', '#3e4a3e', { hat: '#d8b870', hatS: '#b8984e', hatL: '#f0d890', band: '#5e3a20' }),
  u3reme: LK(1, 'bun', '#d8d4cc', '#c4403a', '#3c3a4a', { chest: (r, p, y) => { r(4, y + 2, 8, 5, '#fff7e8'); p(6, y + 3, '#e8424a'); p(9, y + 5, '#62c370'); } }),
  u3joaquin: LK(0, 'cap', '#efece6', '#7fa8d8', '#6b4a32', { cap: '#3a3a44', capS: '#26262e' }),
  u3ramiro: LK(2, 'short', '#1f1512', '#c8432e', '#3e5a8a', { chest: (r, p, y) => { for (let k = 0; k < 4; k++) { r(4 + k * 2, y, 1, 6, '#8a2a20'); } r(4, y + 3, 8, 1, '#8a2a20'); } }),
  u3lupe: LK(1, 'scarf', '#5a3a2a', '#e9b941', '#3a5a3a', { sc: '#3f8f3c', scS: '#2f6a2c' }),
  u3alba: LK(1, 'band', '#5a3424', '#2ec4b6', '#2c3e6b', { band: '#ff5f87' }),
  u3ruben: LK(1, 'short', '#3b2419', '#9be564', '#e8424a'),
  u3polilla: LK(0, 'hat', '#55555c', '#6c7079', '#4a4d55', { hat: '#4d5058', hatS: '#36393f', hatL: '#70737b', band: '#c9a03a',
    chest: (r, p, y) => { r(7, y, 2, 1, '#eceff3'); r(7, y + 1, 2, 4, '#c9a03a'); r(9, y + 1, 2, 2, '#e8424a'); p(10, y, '#3f8f3c'); } })
};
A.U2_LOOKS = A.U2_LOOKS || {};
Object.keys(U3_LOOKS).forEach(k => { if (!A.U2_LOOKS[k]) A.U2_LOOKS[k] = U3_LOOKS[k]; if (!A.LOOKS[k]) A.LOOKS[k] = U3_LOOKS[k]; });
A.U3_LOOKS = U3_LOOKS;

/* ---------- Mann mit der Stiermaske (4.5: Entwurf 3 „Mantel“, 27×50): Bild 0 vorn mit Rose, Bild 1 von hinten ---------- */
// Pixeldaten: js/grafik-stier-45.js (automatisch aus werkzeuge/maske_vorschlaege.png). Von hinten: Maske und Knöpfe weg, Naht in der Mitte, gespiegelt (Rose auf der anderen Seite).
A.u3Maske = function () {
  const D = A.STIER_45, B = D ? D.b : 27, Hh = D ? D.h : 50, { c, g } = cv(B * 2, Hh);
  if (!D) { g.fillStyle = '#151418'; g.fillRect(8, 8, 12, 40); g.fillRect(B + 8, 8, 12, 40); return c; }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const creme = new Set(['#fffaf0', '#e8e0cc', '#fff0a8', '#fff4b0']), gold = new Set(['#e9b941', '#b8862a', '#ffc83c', '#7a4a10']);
  const id = g.createImageData(B * 2, Hh), put = (x, y, col) => { const [r, gg, b] = hex(col), k = (y * B * 2 + x) * 4; id.data[k] = r; id.data[k + 1] = gg; id.data[k + 2] = b; id.data[k + 3] = 255; };
  D.zeilen.forEach((z, y) => { for (let x = 0; x < B; x++) { const ch = z[x]; if (!ch || ch === '.') continue; const col = D.farben[ch];
    put(x, y, col);                                           // vorn
    const sx = B - 1 - x; let rk = col;                        // hinten (gespiegelt)
    if (creme.has(col)) rk = (x + y) % 5 === 0 ? '#34343f' : '#2c2c38';
    else if (gold.has(col)) rk = (y < 14 && (x < 7 || x > 19)) ? col : (y < 17 ? '#2c2c38' : '#1e1e27');
    put(B + sx, y, rk); } });
  for (let y = 19; y < Hh - 6; y++) { const x = B + 13; put(x, y, '#0c0b10'); }   // Rückennaht
  g.putImageData(id, 0, 0); return c;
};

/* ---------- Registrierung beim ersten Betreten ---------- */
A.u3Texturen = function (scene) {
  const tx = scene.textures;
  if (!tx.exists('u3obj')) { const at = atlas(), t = tx.addCanvas('u3obj', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); }
  if (!tx.exists('u3-haus')) tx.addCanvas('u3-haus', bauernhaus());
  if (!tx.exists('u3-scheune')) tx.addCanvas('u3-scheune', scheune());
  ['villa', 'campo'].forEach(v => { if (!tx.exists('u3-bahnhof-' + v)) tx.addCanvas('u3-bahnhof-' + v, bahnhof(v)); });
  const C = LX.Content; Object.values(C.gebiete || {}).concat(Object.values(C.rooms || {})).filter(d => d.u3).forEach(d => (d.objects || []).forEach(o => { if (o.k === 'u3zaunv' && !tx.exists('u3zaunv-' + o.w)) tx.addCanvas('u3zaunv-' + o.w, zaunV(o.w)); }));
  if (!tx.exists('u3maske')) { const t = tx.addCanvas('u3maske', A.u3Maske()); const B = A.STIER_45 ? A.STIER_45.b : 16, Hh = A.STIER_45 ? A.STIER_45.h : 28; t.add(0, 0, 0, 0, B, Hh); t.add(1, 0, B, 0, B, Hh); }
};
// Für Villapalabra (Schranke und Schild am Südweg): nur der Atlas
A.u3Atlas = function (scene) { if (!scene.textures.exists('u3obj')) { const at = atlas(), t = scene.textures.addCanvas('u3obj', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); } };

/* ---------- Räume: Schild an der Gästezimmertür mit dem Namen des Zwillings, Scheunenwände aus Brettern ---------- */
const roomAlt = A.roomGround;
if (roomAlt && !AUS) A.roomGround = function (R, LS) {
  if (!R || !R.u3) return roomAlt(R, LS);
  const zw = LX.Story && LX.Story.zwName ? LX.Story.zwName().toUpperCase() : 'SOFÍA';
  const R2 = Object.assign({}, R, { tueren: (R.tueren || []).map(t => Object.assign({}, t, { schild: String(t.schild || '').replace('{ZW}', zw) })) });
  const c = roomAlt(R2, LS);
  if (R.scheune) { try {   // Bretterwand statt Putz: nur Pixel in den Putzfarben der Wand werden ersetzt (wie die Raumstile in grafik-haus.js)
    const g = c.getContext('2d'), W = c.width, WALL = R.wall * 16, wc = R.wand, PL = [wc, sh(wc, -16), sh(wc, 8)].map(h => A.rgb ? A.rgb(h).join(',') : h);
    const img = g.getImageData(0, 0, W, WALL), d = img.data;
    for (let y = 9; y < WALL - 2; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (!PL.includes(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) continue;
      const b = x % 10, n = hash(x >> 3, y >> 2, 91), col = b === 0 ? [90, 46, 26] : n < 0.15 ? [138, 74, 42] : n > 0.85 ? [184, 112, 62] : [160, 96, 58]; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; }
    g.putImageData(img, 0, 0); } catch (e) { console.warn('Scheunenwand', e); } }
  return c;
};

/* ---------- Kampf-Arenen: Bauernhof und Scheune ---------- */
const AB = LX.ArenaBild;
if (AB && AB.MUSTER && !AB.MUSTER.granja) {
  const { rect, hash: hs, ell: el, mix } = AB, rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  AB.MUSTER.granja = {
    himmel: ['#8fd0f0', '#d8eef4'], wolken: true, fahnen: null, horizont: 0.30,
    boden: { nearH: 15, nearW: 30, versatz: 0, pal: ['#8cc865', '#86c25e', '#94cf6a', '#80bc58'], fuge: '#5e9e42', hell: '#b4e488', dunst: '#c6e4a0', modus: 'gras' },
    licht: { tint: '#2a2010', warm: '#fff4c0' },
    kulisse(g, cw, yH) {
      // Hügel, Felder, rote Scheune und Sonnenblumen am Horizont
      for (let x = 0; x < cw; x++) { const h1 = 10 + Math.sin(x / 23) * 4 + Math.sin(x / 9) * 1.5; rect(g, x, yH - h1 - 6, 1, h1 + 6, '#a8cc78'); }
      for (let x = 0; x < cw; x++) { const h2 = 4 + Math.sin(x / 15 + 2) * 2; rect(g, x, yH - h2, 1, h2, (Math.floor(x / 6) % 2) ? '#d8b850' : '#c8a840'); }
      const bx = Math.round(cw * 0.68); rect(g, bx - 18, yH - 26, 36, 22, '#b8402e'); for (let k = 0; k < 36; k += 4) rect(g, bx - 18 + k, yH - 26, 1, 22, '#9a3226');
      for (let y = 0; y < 10; y++) rect(g, bx - 20 + y, yH - 36 + y, 40 - y * 2, 1, '#5a4a48'); rect(g, bx - 6, yH - 16, 12, 12, '#f3ead6'); rect(g, bx - 5, yH - 15, 10, 11, '#9a3226');
      const hx = Math.round(cw * 0.24); rect(g, hx - 16, yH - 20, 32, 16, '#f6efe2'); for (let y = 0; y < 8; y++) rect(g, hx - 18 + y, yH - 28 + y, 36 - y * 2, 1, '#c4603a'); rect(g, hx - 3, yH - 12, 6, 8, '#7a4b29'); rect(g, hx - 12, yH - 16, 5, 5, '#4a6a8a'); rect(g, hx + 7, yH - 16, 5, 5, '#4a6a8a');
      for (let x = 2; x < cw; x += 7) if (x < cw * 0.1 || x > cw * 0.86 || (x > cw * 0.38 && x < cw * 0.52)) { const y = yH - 2 - Math.floor(hs(x, 1, 61) * 3); rect(g, x, y - 6, 1, 7, '#4f9a3c'); el(g, x, y - 7, 2, 2, '#ffd23f'); rect(g, x, y - 7, 1, 1, '#6e4425'); }
      rect(g, 0, yH - 1, cw, 2, '#6a9a44');
      for (let x = 0; x < cw; x += 12) { rect(g, x, yH - 5, 1, 6, '#e8e2d6'); } rect(g, 0, yH - 4, cw, 1, '#e8e2d6'); rect(g, 0, yH - 2, cw, 1, '#d8d2c6');
    },
    seiten(g, cw, ch, yH) {
      const heu = (x, y, w) => { el(g, x, y - 6, w, 6, '#d4b050'); el(g, x - 2, y - 7, w * 0.6, 3, '#f0d070'); for (let i = 0; i < 6; i++) rect(g, x - w + 2 + Math.floor(hs(i, x, 63) * (w * 2 - 4)), y - 10 + Math.floor(hs(i, y, 63) * 7), 2, 1, '#f3dc8a'); };
      heu(Math.round(cw * 0.08), yH + 16, 12); heu(Math.round(cw * 0.94), yH + 12, 10);
      const x = Math.round(cw * 0.86), y = yH + 18; rect(g, x - 5, y - 10, 10, 10, '#9aa0aa'); rect(g, x - 5, y - 10, 10, 1, '#c9ccd2'); rect(g, x - 3, y - 13, 6, 3, '#9aa0aa');
    },
    platz: () => ({
      kante: (t, x, y) => rgb(t < 0.2 ? '#c8a878' : (hs(x >> 2, y, 3) < 0.3 ? '#8a6a44' : '#a88458')),
      flaeche(r, a, x, y) {
        if (r > 0.9) return rgb(hs(Math.floor(a * 8), 3, 65) < 0.5 ? '#d8b870' : '#c8a860');
        const n = hs(x, y, 67); let c = (Math.floor(r * 6) % 2) ? '#c8a060' : '#bf9858'; if (n < 0.08) c = '#e8c86a'; else if (n > 0.96) c = '#9a7a48';
        if (hs(Math.floor(x / 3), Math.floor(y / 2), 69) > 0.975) return rgb('#f3dc8a'); return rgb(c);
      }
    })
  };
  AB.MUSTER.scheune = {
    dick: 0.03, himmel: null, wolken: false, fahnen: null, horizont: 0.34,
    boden: { nearH: 12, nearW: 50, versatz: 0.37, pal: ['#a8744a', '#9a6a42', '#b07c50', '#946440'], fuge: '#6e4425', hell: '#c8945a', dunst: '#b8844e', modus: 'diele' },
    licht: { tint: '#1c1008', warm: '#ffe0a0', rand: 1.3 },
    kulisse(g, cw, yH) {
      rect(g, 0, 0, cw, yH, '#8a4a2a'); for (let x = 0; x < cw; x += 9) { rect(g, x, 0, 1, yH, '#5a2e1a'); rect(g, x + 4, 0, 1, yH, '#9a5a32'); }
      rect(g, 0, Math.round(yH * 0.45), cw, 4, '#5a3a22'); rect(g, 0, Math.round(yH * 0.45), cw, 1, '#7a5232');
      for (let x = 4; x < cw; x += 26) { const y = Math.round(yH * 0.45) - 12; rect(g, x, y, 22, 12, '#d4b050'); rect(g, x, y, 22, 2, '#f0d070'); rect(g, x + 7, y, 1, 12, '#a88030'); rect(g, x + 15, y, 1, 12, '#a88030'); }
      const lx = Math.round(cw * 0.5); rect(g, lx - 1, 0, 2, 12, '#2b2a30'); el(g, lx, 16, 5, 5, '#ffd56a'); el(g, lx, 16, 3, 3, '#fff3c0');
      [0.18, 0.82].forEach(f => { const x = Math.round(cw * f) - 9, y = Math.round(yH * 0.58); rect(g, x, y, 18, 14, '#2a1a12'); rect(g, x + 2, y + 2, 14, 10, '#4a6a8a'); rect(g, x + 8, y + 2, 1, 10, '#2a1a12'); });
      rect(g, 0, yH - 3, cw, 3, '#5a3a22');
    },
    seiten(g, cw, ch, yH) { const ballen = (x, y) => { rect(g, x - 10, y - 9, 20, 9, '#d4b050'); rect(g, x - 10, y - 9, 20, 2, '#f0d070'); rect(g, x - 4, y - 9, 1, 9, '#a88030'); rect(g, x + 4, y - 9, 1, 9, '#a88030'); };
      ballen(Math.round(cw * 0.08), yH + 14); ballen(Math.round(cw * 0.08) + 6, yH + 5); ballen(Math.round(cw * 0.92), yH + 12);
      const x = Math.round(cw * 0.8), y = yH + 8; rect(g, x - 1, y - 30, 2, 30, '#a8744a'); rect(g, x + 7, y - 30, 2, 30, '#a8744a'); for (let k = y - 28; k < y; k += 5) rect(g, x, k, 8, 1, '#8a5a34'); },
    platz: () => ({
      kante: (t) => rgb(t < 0.3 ? '#e8c86a' : '#a88030'),
      flaeche(r, a, x, y) { const n = hs(x, y, 71); if (r > 0.92) return rgb('#c8a040'); let c = n < 0.5 ? '#e0bc58' : '#d4b050'; if (hs(Math.floor(x / 2), y, 73) > 0.9) c = '#f3dc8a'; if (n > 0.97) c = '#a88030'; return rgb(c); }
    })
  };
}
if (LX.Arena && LX.Arena.SCHWEB) Object.assign(LX.Arena.SCHWEB, { granja: { farben: ['#f3dc8a', '#ffffff', '#ffd23f'], n: 10, art: 'blatt' }, scheune: { farben: ['#f3dc8a', '#e8c86a', '#fff6c8'], n: 18, art: 'staub' } });
// Ohne neue Arena (#aus-arena): alter Hintergrund – Bauernhof wie Park, Scheune wie Wohnzimmer
const bgAlt = A.kampfHintergrund;
if (bgAlt) A.kampfHintergrund = function (scene, name) { return bgAlt(scene, name === 'granja' ? 'park' : name === 'scheune' ? 'zuhause' : name); };
})();
