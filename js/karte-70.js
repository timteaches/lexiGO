/* =====================================================================
   lexiGÓ 7.0 – Reisekarte (LX.Karte70): gemalte Karte mit Leben und Reiseanimation
   Über dem Bild (karte-bild-70.js) liegt eine zweite Leinwand: Wellen, Wolken mit Schatten, Rauch, Zug, Windmühle, Vögel, nachts Mond
   und erleuchtete Fenster. Orte, an denen man noch nicht war, liegen unter Wolken. Tippen wählt einen Ort, „Hinreisen“ lässt die Figur
   über die Wege laufen (mit dem Zug über den Fluss), ein Tipp kürzt ab. markiere(id) zeigt einen Ort mit Stern (Auftragsbuch).
   Schalter: #aus-karte70 (dann die Karte aus 6.0)
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V70 = LX.V70, V = LX.V46, C = LX.Content, B = LX.KarteBild70, K6 = LX.Karte60; if (!V70 || !B || !K6 || V70.aus('karte70')) return;
const esc = V60.esc, { W, H, P, WEGE } = B, A = LX.Art, SP = () => LX.Spielstand, MEHR = {}; K6.PL.forEach(q => { MEHR[q[0]] = q[3] || []; }); MEHR.world = ['raum_b1_u1_acercate', 'cafe81'];
// Marken sitzen über dem Gebäude (Lage des Orts minus Höhe)
const M = { u1_park: [48, 74], u1_eingang: [101, 72], schule_flur: [142, 30], stall: [64, 122], world: [134, 154], casa_calle: [212, 140], casa_flur: [252, 82], casa_jardin: [288, 150], casa_mio: [300, 80], u3_estacion: [152, 216], u3_pueblo: [364, 176], u3_granja: [428, 164], u3_casa: [460, 94], u3_granero: [390, 104] };
const T = { u1_park: [40, 88], u1_eingang: [101, 90], schule_flur: [142, 64], stall: [64, 144], world: [134, 170], casa_calle: [212, 164], casa_flur: [252, 116], casa_jardin: [288, 164], casa_mio: [298, 102], u3_estacion: [152, 240], u3_pueblo: [364, 224], u3_granja: [428, 190], u3_casa: [456, 124], u3_granero: [396, 130] };
if (B.mehr80) { Object.assign(M, B.mehr80.M); Object.assign(T, B.mehr80.T); Object.assign(MEHR, B.mehr80.MEHR); }
const IDS = Object.keys(P), da = id => !!V60.d().orte[id] || (MEHR[id] || []).some(i => V60.d().orte[i]);
const def = id => C.rooms[id] || C.gebiete[id] || (id === 'world' ? C : null);
const haupt = id => IDS.find(i => i === id || (MEHR[i] || []).includes(id)) || null;
const auftraege = id => V60.sicher('Karte Aufträge', () => { const N = id === 'world' ? C.npcs : (def(id) || {}).npcs || []; return N.map(n => { const q = LX.Quests.fuerNpc(n.id, id); return q && LX.Quests.marker(q) ? n.name : null; }).filter(Boolean); }, []);
const monster = id => V60.sicher('Karte Monster', () => { const o = new Set(); [id].concat(MEHR[id] || []).forEach(i => { const d = def(i); if (!d) return; (d.verstecke || []).concat(d.gras || []).forEach(v => { if (v && v.monster) [].concat(v.monster).forEach(m => o.add(m)); }); if (d.holamander) o.add(d.holamander.monster); }); return [...o].filter(a => LX.Lernstoff.monster(a)); }, []);

/* ---------- Route über das Wegenetz ---------- */
function route(a, b) {
  const q = [[a, []]], war = new Set([a]); while (q.length) { const [n, w] = q.shift(); if (n === b) return w; WEGE.forEach((e, i) => [[e[0], e[1], 1], [e[1], e[0], -1]].forEach(([x, y, r]) => { if (x === n && !war.has(y)) { war.add(y); q.push([y, w.concat([[i, r]])]); } })); } return null;
}
const punkte = r => { const o = []; r.forEach(([i, d]) => { const w = WEGE[i], k = B.kurve(B.linie(w)); (d < 0 ? k.slice().reverse() : k).forEach(([x, y]) => o.push([x, y + (w[3] ? 6 : 0) - (w[3] === 'bus' ? 6 : 0), w[3] || 'fuss'])); }); return o; };

/* ---------- Lebendige Schicht ---------- */
let lauf = null;   // { cv, raf, reise }
const wolke = (g, x, y, s, a) => { g.globalAlpha = a; [[0, 0, 13, 6], [-10, 2, 9, 5], [10, 2, 10, 5], [-3, -5, 8, 5], [6, -4, 7, 4]].forEach(([dx, dy, w, h]) => A.ell(g, x + dx * s, y + dy * s + 1.5, w * s, h * s, '#c4d4e8')); [[0, 0, 13, 6], [-10, 2, 9, 5], [10, 2, 10, 5], [-3, -5, 8, 5], [6, -4, 7, 4]].forEach(([dx, dy, w, h]) => A.ell(g, x + dx * s, y + dy * s, w * s * 0.94, h * s * 0.9, '#ffffff')); g.globalAlpha = 1; };
function male(g, t, R) {
  const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); }, nacht = R.zeit === 'nacht', abend = R.zeit === 'abend' || R.zeit === 'morgen';
  g.clearRect(0, 0, W, H);
  // Wasser: Fluss und Meer glitzern
  for (let i = 0; i < 26; i++) { const y = 56 + ((i * 37 + t * 0.02) % 200), x = B.fluss(y) + Math.sin(i * 7) * B.breit(y) * 0.6; r(x, y, 1, 3, 'rgba(255,255,255,.75)'); }
  for (let i = 0; i < 34; i++) { const f = Math.sin(t / 500 + i * 2.1); if (f < 0.1) continue; const x = (i * 61 + 13) % W, y = B.kueste(x) + 5 + (i * 7) % 12; r(x + f * 3, y, 4, 1, 'rgba(255,255,255,.7)'); }
  // Wellensaum
  for (let x = 0; x < W; x += 2) { const y = B.kueste(x) - 1 - Math.round((Math.sin(t / 900 + x / 60) + 1) * 1.2); r(x, y, 2, 1, 'rgba(255,255,255,.85)'); }
  // Boot und Vögel
  { const x = (t * 0.006) % (W + 60) - 30, y = 291 + Math.round(Math.sin(t / 700)); r(x - 7, y, 15, 3, '#8a4a28'); r(x - 5, y + 3, 11, 1, '#5a2a18'); r(x, y - 12, 1, 12, '#5a4030'); for (let i = 0; i < 10; i++) r(x + 2, y - 11 + i, Math.max(1, i * 0.8 | 0) + 1, 1, '#fff6e4'); }
  if (!nacht) for (let k = 0; k < 2; k++) { const bx = (t * (0.016 + k * 0.006) + k * 260) % (W + 80) - 40, by = 62 + k * 74 + Math.sin(t / 900 + k) * 8, f = (t / 180 | 0) % 2; for (let i = 0; i < 3; i++) { const x = bx - i * 7, y = by + (i % 2) * 5; r(x - 2, y - (f ? 1 : 0), 2, 1, '#22303a'); r(x, y, 1, 1, '#22303a'); r(x + 1, y - (f ? 1 : 0), 2, 1, '#22303a'); } }
  // Rauch aus Schornsteinen
  [[265, 80], [116, 131], [469, 94], [398, 212], [174, 164]].forEach(([x, y], k) => { for (let i = 0; i < 4; i++) { const z = ((t / 1500 + i / 4 + k * 0.3) % 1); g.globalAlpha = (1 - z) * 0.6; A.ell(g, x + Math.sin(z * 4 + k) * 3 + z * 5, y - z * 20, 1.4 + z * 2.6, 1.2 + z * 2.2, '#f0f0f4'); } g.globalAlpha = 1; });
  // Windmühle, Leuchtturm
  { const x = 356, y = 70, w = t / 1300; for (let k = 0; k < 4; k++) { const a = w + k * Math.PI / 2; for (let i = 2; i < 17; i++) { r(x + Math.cos(a) * i, y + Math.sin(a) * i, 1, 1, '#4a3020'); if (i > 4) r(x + Math.cos(a) * i - Math.sin(a) * 2, y + Math.sin(a) * i + Math.cos(a) * 2, 2, 2, '#fff6e4'); } } r(x - 1, y - 1, 3, 3, '#4a3020'); }
  if (nacht || abend) { const a = t / 1600, x = 482, y = 252; g.fillStyle = 'rgba(255,240,170,.20)'; [0, Math.PI].forEach(o => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + o - 0.13) * 90, y + Math.sin(a + o - 0.13) * 45); g.lineTo(x + Math.cos(a + o + 0.13) * 90, y + Math.sin(a + o + 0.13) * 45); g.fill(); }); }
  // Zug fährt im Takt über die Strecke
  if (!R.reise || R.reise.art !== 'zug') { const k = R.bahn, p = (t / 26000) % 1, z = p < 0.45 ? p / 0.45 : p < 0.5 ? 1 : p < 0.95 ? 1 - (p - 0.5) / 0.45 : 0; zug(g, k, 0.04 + z * 0.92, p < 0.5 ? 1 : -1, t, r); }
  // Tageszeit
  if (nacht) { g.fillStyle = 'rgba(14,20,66,.46)'; g.fillRect(0, 0, W, H); R.lichter.forEach(([x, y], i) => { if ((i * 7) % 5 === 0 && Math.sin(t / 2000 + i) < -0.6) return; g.globalAlpha = 0.25; A.ell(g, x + 1, y + 2, 5, 4, '#ffd36b'); g.globalAlpha = 1; r(x, y, 3, 4, '#ffe9a0'); }); A.ell(g, 446, 15, 9, 9, '#fff6d0'); A.ell(g, 450, 12, 8, 8, '#4a68a0'); for (let i = 0; i < 40; i++) if (Math.sin(t / 600 + i * 3) > -0.4) r((i * 71) % W, (i * 13) % 24, 1, 1, '#ffffff'); }
  else if (abend) { g.fillStyle = R.zeit === 'abend' ? 'rgba(255,110,60,.17)' : 'rgba(255,200,130,.14)'; g.fillRect(0, 0, W, H); }
  // Wolken mit Schatten; Regen
  for (let k = 0; k < 4; k++) { const x = (t * (0.004 + k * 0.0012) + k * 151) % (W + 120) - 60, y = [26, 116, 60, 206][k]; g.globalAlpha = 0.13; A.ell(g, x + 14, y + 34, 24, 8, '#0c2418'); g.globalAlpha = 1; wolke(g, x, y, 1.05 + k * 0.1, nacht ? 0.35 : 0.78); }
  if (R.wetter === 'regen') { g.fillStyle = 'rgba(40,60,90,.2)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const y = (i * 53 + t * 0.22) % H, x = (i * 97 - t * 0.05) % W; r(x < 0 ? x + W : x, y, 1, 5, 'rgba(210,230,250,.55)'); } }
  // Nebelwolken über Unbekanntem
  R.zu.forEach((id, k) => { const [x, y] = T[id], a = Math.sin(t / 1700 + k) * 2.5; wolke(g, x - 15 + a, y + 5, 1.25, 0.97); wolke(g, x + 15 - a, y - 2, 1.3, 0.97); wolke(g, x + a * 0.6, y - 14, 1.2, 0.97); wolke(g, x + 2, y + 15, 1.35, 0.97); });
  // Reise: gepunktete Spur und Figur
  const Z = R.reise; if (Z) {
    const n = Z.pt.length, i = Math.min(n - 1, Math.floor((t - Z.t0) / Z.dauer * n)); for (let k = 0; k < n; k += 6) { const v = k <= i, [x, y] = Z.pt[k]; r(x - 1, y - 1, 3, 3, '#17393f'); r(x, y, 1, 1, v ? '#ffc93c' : '#fff6e0'); }
    const [x, y, art] = Z.pt[Math.max(0, i)], vor = Z.pt[Math.max(0, i - 3)], rechts = x >= vor[0]; Z.art = art;
    if (art === 'zug') { let bi = 0, bd = 1e9; R.bahn.forEach((q, j) => { const d = Math.abs(q[0] - x); if (d < bd) { bd = d; bi = j; } }); zug(g, R.bahn, bi / R.bahn.length, rechts ? 1 : -1, t, r); }
    else if (art === 'bus') { const h = Math.floor(t / 110) % 2, q = Math.round(x), z = Math.round(y) - h; g.globalAlpha = 0.3; A.ell(g, x, y + 3, 12, 2, '#0c1c14'); g.globalAlpha = 1; r(q - 12, z - 12, 25, 13, '#17393f'); r(q - 11, z - 11, 23, 6, '#fff6e2'); r(q - 11, z - 5, 23, 5, '#e8443a'); for (let i = 0; i < 4; i++) r(q - 9 + i * 5, z - 10, 4, 4, '#6fb4e0'); r(rechts ? q + 11 : q - 12, z - 3, 2, 2, '#ffe9a0'); [-7, 7].forEach(o => A.ell(g, q + o, z + 1, 2.6, 2.6, '#17171e')); }
    else { const h = Math.abs(Math.sin((t - Z.t0) / 90)) * 2.4; g.globalAlpha = 0.3; A.ell(g, x, y + 2, 6, 2, '#0c1c14'); g.globalAlpha = 1; if (R.figur) { const s = R.figur, f = ((t / 130) | 0) % 2; g.save(); g.imageSmoothingEnabled = false; if (!rechts) { g.translate(Math.round(x) * 2, 0); g.scale(-1, 1); } g.drawImage(s, Math.round(x - 9), Math.round(y - 17 - h), 18, 18); void f; g.restore(); } }
    if (t - Z.t0 > Z.dauer + 180 && !Z.fertig) { Z.fertig = true; Z.dann(); }
  }
}
function zug(g, k, z, d, t, r) {
  const L = k.length, at = q => k[Math.max(0, Math.min(L - 1, Math.round(z * L - q * d)))];
  [[24, 'w', '#e8c14a'], [12, 'w', '#5a9ad8'], [0, 'l', '#d8432e']].forEach(([o, a, f]) => { const [x, y0] = at(o), y = y0 + 8; r(x - 6, y - 9, 12, 9, '#1c1a24'); r(x - 5, y - 8, 10, 6, f); if (a === 'w') { [-4, -1, 2].forEach(q => r(x + q, y - 7, 2, 3, '#e8f6ff')); } else { r(x + (d > 0 ? -5 : 1), y - 13, 5, 6, '#1c1a24'); r(x + (d > 0 ? -4 : 2), y - 12, 3, 3, '#ffe9a0'); r(x + (d > 0 ? 2 : -4), y - 13, 2, 5, '#1c1a24'); r(x + (d > 0 ? 5 : -7), y - 4, 2, 2, '#ffd23f'); for (let i = 0; i < 5; i++) { const q = (t / 900 + i / 5) % 1; g.globalAlpha = (1 - q) * 0.8; A.ell(g, x + (d > 0 ? 3 : -3) - d * q * 20, y - 15 - q * 9, 1.6 + q * 3, 1.4 + q * 2.6, '#ffffff'); g.globalAlpha = 1; } } r(x - 4, y - 1, 3, 2, '#5a5a66'); r(x + 2, y - 1, 3, 2, '#5a5a66'); });
}
const LICHT = (B.mehr80 ? B.mehr80.licht : []).concat([[125, 84], [157, 84], [125, 60], [157, 60], [104, 147], [128, 138], [153, 146], [195, 151], [214, 146], [235, 103], [245, 103], [257, 103], [266, 103], [235, 114], [266, 114], [295, 86], [140, 234], [164, 234], [338, 214], [387, 226], [371, 244], [342, 240], [439, 119], [464, 119], [98, 178], [164, 180], [228, 183], [202, 184]]);
function starte(cv) {
  const R = lauf = { cv, reise: null, zeit: LX.V48 ? LX.V48.tageszeit() : 'tag', wetter: LX.V48 ? LX.V48.wetter() : 'sonne', zu: IDS.filter(i => !da(i)), bahn: B.kurve(B.linie(WEGE.find(w => w[3]))), lichter: LICHT, figur: null }, g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const q = document.getElementById('hudFace'); if (q) { const c = V60.cv(18, 18); c.g.fillStyle = '#17393f'; c.g.fillRect(0, 0, 18, 18); c.g.fillStyle = '#ffe9b0'; c.g.fillRect(1, 1, 16, 16); c.g.drawImage(q, 0, 0, q.width, q.height, 1, 1, 16, 16); R.figur = c.c; }
  let letzt = 0; const takt = t => { if (lauf !== R || !cv.isConnected) return; R.raf = requestAnimationFrame(takt); if (t - letzt < (R.reise ? 30 : V60.ruhig() ? 900 : 66)) return; letzt = t; V70.sicher('Karte zeichnen', () => male(g, t, R)); }; male(g, performance.now(), R); R.raf = requestAnimationFrame(takt); return R;
}
let grund = null; const bild = () => grund || (grund = B.malen().toDataURL());
let stern = null;

const K = LX.Karte70 = {
  haupt, da, MEHR, M,
  markiere(id) { this.auf(haupt(id) || id, true); },
  auf(ziel, mitStern) {
    const hier = haupt(V.ort()) || 'world', frei = SP().flag('tutorialFertig'); let wahl = ziel && P[ziel] ? ziel : hier, reist = false; stern = mitStern ? ziel : null;
    const info = () => {
      const n = V60.ORTE[wahl], b = da(wahl), ich = wahl === hier, orte = [wahl].concat(MEHR[wahl]).filter(i => V60.d().orte[i]), wer = [...new Set(orte.flatMap(auftraege))], mon = b ? monster(wahl) : [];
      return `<div class="kt70-n"><b lang="es">${b ? esc(n[0]) : '¿Dónde?'}</b><small>${b ? esc(n[1]) : 'Hier warst du noch nicht. Finde den Weg dorthin zu Fuß.'}</small></div>
        ${mon.length ? `<div class="kt70-m" aria-label="Hier leben">${mon.slice(0, 5).map(a => `<canvas width="80" height="80" data-mon="${esc(a)}" title="${LX.Monster.gefangen(a) ? esc(LX.Lernstoff.monster(a).name) : '???'}"></canvas>`).join('')}</div>` : ''}
        ${wer.length ? `<span class="kt70-q"><i>!</i>${esc(wer.slice(0, 2).join(', '))}${wer.length > 2 ? ' …' : ''}</span>` : ''}
        <button class="btn primary" data-v46="los"${b && !ich && frei ? '' : ' disabled'}>${ich ? 'Du bist hier' : 'Hinreisen'}</button>`;
    };
    const fuelle = el => { const I = el.querySelector('.kt70-i'); I.innerHTML = info(); I.querySelectorAll('canvas[data-mon]').forEach(c => V70.sicher('Kartenmonster', () => { const a = c.dataset.mon, m = A.monsterBild(a, 1, 0, false), g = c.getContext('2d'); c.width = m.width; c.height = m.height; g.drawImage(m, 0, 0); if (!LX.Monster.gefangen(a)) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5a7a78'; g.fillRect(0, 0, c.width, c.height); } })); };
    V50.fenster({ name: 'Karte', klasse: 'f60-ov kt70-ov', html: `<div class="kt70"><div class="kt70-b"><img src="${bild()}" alt="Karte von Villapalabra bis Campolindo" draggable="false"><canvas class="kt70-l" width="${W}" height="${H}"></canvas>
      <span class="kt70-band" style="left:${B.mehr80 ? 33 : 26}%;top:93.5%">Villapalabra</span>${B.mehr80 && ['u4_patio', 'u5_centro'].some(da) ? '<span class="kt70-band" style="left:11%;top:97%">Villamar</span>' : ''}${(B.baender90 || []).filter(b => da(b[0])).map(b => `<span class="kt70-band" style="left:${b[2]}%;top:${b[3]}%">${b[1]}</span>`).join('')}${IDS.some(i => /^u3_(p|g|c)/.test(i) && da(i)) ? '<span class="kt70-band" style="left:78%;top:93.5%">Campolindo</span>' : ''}
      ${IDS.map(id => { const b = da(id), [x, y] = M[id], q = b && [id].concat(MEHR[id]).some(i => V60.d().orte[i] && auftraege(i).length); return `<button type="button" class="kt70-o${b ? '' : ' zu'}${id === hier ? ' ich' : ''}${id === wahl ? ' an' : ''}" data-v46="o:${id}" style="left:${(x / W * 100).toFixed(2)}%;top:${((b ? y : T[id][1]) / H * 100).toFixed(2)}%" aria-label="${b ? esc(V60.ORTE[id][0]) : 'unbekannter Ort'}"><s></s>${b ? '' : '<em>?</em>'}${q ? '<i>!</i>' : ''}${stern === id ? '<u>★</u>' : ''}</button>`; }).join('')}</div><div class="kt70-i"></div></div>`, knoepfe: [['zu', 'Schließen']],
      auf: el => {
        fuelle(el); starte(el.querySelector('.kt70-l')); const kb = el.querySelector('.kt70-b');
        kb.addEventListener('click', e => { if (reist) { if (lauf && lauf.reise) lauf.reise.dauer = 1; return; } if (e.target.closest('.kt70-o')) return; const r = kb.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * W, Y = (e.clientY - r.top) / r.height * H; let n = null, m = 42; IDS.forEach(id => { const d = Math.hypot(T[id][0] - X, T[id][1] - Y); if (d < m) { m = d; n = id; } }); if (n) kb.querySelector(`[data-v46="o:${n}"]`).click(); });
        const b = el.querySelector('.kt70-o.ich'); if (b && lauf.figur) { const c = document.createElement('canvas'); c.width = c.height = 18; c.getContext('2d').drawImage(lauf.figur, 0, 0); b.appendChild(c); }
      },
      zu: () => { lauf = null; stern = null; },
      bei: a => {
        const el = V.el(); if (reist) return;
        if (a.startsWith('o:')) { wahl = a.slice(2); V50.klang('klick'); el.querySelectorAll('.kt70-o').forEach(b => b.classList.toggle('an', b.dataset.v46 === a)); fuelle(el); if (da(wahl)) V50.sag(V60.ORTE[wahl][0]); return; }
        if (a !== 'los') return; const z = wahl, w = route(hier, z), los = () => { V.zu(); setTimeout(() => K6.reisen(z), 120); }; if (!w || !w.length || V60.ruhig() || !lauf) { los(); return; }
        reist = true; const pt = punkte(w); el.classList.add('reist'); el.querySelector('.kt70-i').innerHTML = `<div class="kt70-n"><b lang="es">¡Vamos!</b><small>Unterwegs nach ${esc(V60.ORTE[z][0])} … Tippen kürzt ab.</small></div>`;
        if (LX.Klang60 && LX.Klang60.ton) V70.sicher('Reiseklang', () => LX.Klang60.ton([[523, 0, 0.09, 0.045, 'square'], [659, 0.1, 0.09, 0.045, 'square'], [784, 0.2, 0.09, 0.045, 'square'], [1047, 0.3, 0.2, 0.045, 'square']]));
        lauf.reise = { t0: performance.now(), pt, dauer: Math.max(900, Math.min(2800, pt.length * 9)), art: pt[0][2], dann: los };
      } });
  }
};
K6.auf = function () { K.auf(); };
})();
