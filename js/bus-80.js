/* =====================================================================
   lexiGÓ 8.0 – Bus Línea 4: Villapalabra – Colegio – Centro (LX.Bus80)
   An jeder Haltestelle: „Wohin?“ mit den freigeschalteten Zielen. Der Bus fährt ein, die Figur steigt ein, dann ein kurzer Film
   (320 × 180, gemalt, mit Parallaxe: Sierra, Dorf, Küste, Stadt), Überspringen jederzeit. Schon gefahrene Strecken sind kürzer.
   Schalter: #aus-busfilm (nur Abblende)
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, V60 = LX.V60, A = LX.Art; if (!V80 || !A || !LX.U4) return;
const SP = () => LX.Spielstand, tx = s => LX.Text.fmt(s), tp = v => v * 16, flag = f => !!SP().flag(f), sicher = V80.sicher, OHNE = /aus-busfilm/.test((location.hash || '') + (location.search || ''));
const HALT = [
  { id: 'u3_estacion', name: 'Villapalabra', de: 'nach Hause', spawn: { x: 8.6, y: 8.6, dir: 'down' }, frei: () => true },
  { id: 'u4_patio', name: 'Colegio Pablo Picasso', de: 'zur Schule in Villamar', spawn: 'bus', y: 34, x: 11, frei: () => LX.U4.reiseFrei() },
  { id: 'u5_centro', name: 'Centro', de: 'in die Stadt und ans Meer', spawn: 'bus', y: 19.6, x: 9, frei: () => LX.U5.reiseFrei() },
  { id: 'u7_camp', name: 'Campamento Escarrilla', de: 'in die Berge, zum Sommercamp', spawn: 'bus', frei: () => !!LX.U7 && LX.U7.reiseFrei() }
];
const KL = () => LX.Klang60, ton = l => { if (KL()) KL().ton(l); };

/* ---------- Film ---------- */
const FW = 320, FH = 180; let film = null;
function schichten(ziel) {
  const cv = (w, h, f) => { const { c, g } = A.cv(w, h); f(g, (x, y, w2, h2, c2) => { g.fillStyle = c2; g.fillRect(Math.round(x), Math.round(y), Math.round(w2), Math.round(h2)); }, (x, y, rx, ry, c2) => A.ell(g, x, y, rx, ry, c2)); return c; }, H = A.hash, stadt = ziel === 'u5_centro', heim = ziel === 'u3_estacion', berg = ziel === 'u7_camp';
  const himmel = cv(FW, 112, (g, r, e) => { const F = ['#4fa8e8', '#6dbaee', '#8dccf2', '#aedcf4', '#cfeaf4', '#ecf4ea', '#fdf3d8']; for (let y = 0; y < 112; y++) { const t = y / 112 * 6, k = Math.floor(t); for (let x = 0; x < FW; x++) r(x, y, 1, 1, H(x, y, 61) < t - k ? F[k + 1] : F[k]); } e(258, 26, 15, 15, '#fff6c8'); e(258, 26, 11, 11, '#fffbe6'); });
  const wolken = cv(480, 60, (g, r, e) => { [[40, 26, 1], [150, 14, 0.7], [262, 32, 1.2], [398, 18, 0.9]].forEach(([x, y, s]) => { [[0, 2, 22, 7], [-14, 4, 13, 6], [15, 4, 15, 6], [-5, -5, 12, 8], [8, -4, 11, 7]].forEach(([a, b, w, h]) => e(x + a * s, y + b * s + 2, w * s, h * s, '#c2dcec')); [[0, 2, 22, 6], [-14, 4, 13, 5], [15, 4, 15, 5], [-5, -6, 12, 8], [8, -5, 11, 7]].forEach(([a, b, w, h]) => e(x + a * s, y + b * s, w * s, h * s, '#ffffff')); }); });
  const berge = cv(640, 60, (g, r) => { for (let x = 0; x < 640; x++) { const a = x / 640 * Math.PI * 2, y = 26 - Math.sin(a * 2) * 9 - Math.sin(a * 5 + 1) * 5 - Math.sin(a * 11) * 2; r(x, y, 1, 60, '#8ca4c8'); r(x, y, 1, 3, '#b4c4de'); const y2 = 42 - Math.sin(a * 3 + 2) * 7 - Math.sin(a * 7) * 3; r(x, y2, 1, 60, '#7a9ab0'); if (H(x, 0, 62) < 0.4) r(x, y2 + 2 + H(x, 1, 62) * 8, 1, 2, '#6a8aa2'); } });
  // Mitte: Felder bzw. Meer mit Segeln, in der Stadt Häuserreihe
  const mitte = cv(640, 64, (g, r, e) => {
    for (let x = 0; x < 640; x++) { const a = x / 640 * Math.PI * 2, y = 16 - Math.sin(a * 2 + 1) * 6 - Math.sin(a * 6) * 2; if (berg) { r(x, y, 1, 64, '#5c9a5a'); r(x, y, 1, 2, '#9cd07c'); if (H(x, 4, 63) < 0.16) { const s = 9 + H(x, 5, 63) * 14, b = y + 8 + H(x, 6, 63) * 26; for (let k = 0; k < s; k++) r(x - k * 0.24, b - s + k, k * 0.48 + 1, 1, k % 4 === 3 ? '#285a40' : '#34704c'); } } else if (heim) { r(x, y, 1, 64, '#8cc05a'); r(x, y, 1, 2, '#b4dc78'); for (let k = 0; k < 6; k++) if ((x + k * 3) % 9 === 0) r(x, y + 6 + k * 6, 2, 3, '#ffd23f'); } else { r(x, 14, 1, 50, '#2f9cc4'); r(x, 14, 1, 1, '#c8f0f4'); r(x, 15 + H(x, 3, 63) * 40, 3, 1, '#7fd0e0'); r(x, 40 - Math.sin(a * 4) * 6, 1, 60, '#e8cf94'); r(x, 40 - Math.sin(a * 4) * 6, 1, 2, '#fff6dc'); r(x, 50 - Math.sin(a * 4 + 0.4) * 4, 1, 60, '#79b84e'); } }
    if (!heim && !berg) [70, 230, 470, 560].forEach((x, i) => { r(x, 16, 1, 12, '#5a4030'); for (let k = 0; k < 10; k++) r(x + 1, 17 + k, k * 0.8, 1, i % 2 ? '#ff8a5a' : '#ffffff'); r(x - 5, 28, 12, 3, '#8a4a28'); });
    if (stadt) for (let i = 0; i < 26; i++) { const x = i * 25 + H(i, 1, 64) * 6, h = 20 + H(i, 2, 64) * 26, f = ['#fbe8c4', '#f6c9a0', '#fff6e8', '#f4b8a0', '#cfe6ee'][i % 5]; r(x, 58 - h, 22, h + 8, f); r(x + 18, 58 - h, 4, h + 8, A.shade(f, -28)); r(x - 1, 56 - h, 24, 3, '#c4603a'); for (let q = 0; q < 2; q++) for (let z = 0; z * 9 < h - 12; z++) { r(x + 4 + q * 8, 62 - h + z * 9, 4, 5, '#4a6a94'); r(x + 4 + q * 8, 62 - h + z * 9, 4, 1, '#9fd0f0'); } }
  });
  // Vorn: Zaun, Palmen bzw. Zypressen, Laternen, Blumen
  const vorn = cv(720, 96, (g, r, e) => {
    for (let x = 0; x < 720; x += 90) { const px = x + 30, d = H(x, 1, 65) * 14; if (berg) { const T = 52 + d; for (let k = 0; k < T; k++) { const w = 4 + (k % 13) * 0.9 + k * 0.24; r(px - w / 2, 88 - T + k, w, 1, k % 13 > 9 ? '#1f4f3a' : '#2f6e4c'); r(px - w / 2, 88 - T + k, w * 0.35, 1, k % 13 > 9 ? '#2a6246' : '#458a5e'); } r(px - 2, 88, 4, 8, '#5a3e2a'); } else if (heim) { for (let k = 0; k < 56; k++) { const w = Math.sin(k / 56 * Math.PI) * 9; r(px - w / 2, 30 + k, w, 1, k % 3 ? '#2f6a3a' : '#3f8a48'); } r(px - 1, 84, 3, 10, '#5a3e2a'); } else { for (let k = 0; k < 58; k++) r(px + Math.sin(k / 26) * 4 + d * 0.1, 92 - k, 4, 1, k % 5 ? '#9a6a3a' : '#7a4e28'); const kx = px + 5, ky = 34; [[-1, 0.3], [-0.9, -0.3], [-0.4, -0.7], [0.4, -0.7], [0.9, -0.3], [1, 0.3], [0, 0.6]].forEach(([dx, dy], i) => { for (let k = 0; k < 20; k++) r(kx + dx * k, ky + dy * k + k * k * 0.03, 4, 3 - (k > 14 ? 1 : 0), i % 2 ? '#3f9a48' : '#2f7a3c'); }); e(kx - 1, ky + 3, 2, 2, '#c8843a'); e(kx + 4, ky + 3, 2, 2, '#c8843a'); }
      const l = x + 74; r(l, 44, 2, 50, '#3a3a48'); r(l - 3, 38, 8, 7, '#3a3a48'); r(l - 2, 39, 6, 5, '#fff0b0'); }
    for (let x = 0; x < 720; x += 12) { r(x, 80, 3, 14, '#fff8ea'); r(x, 80, 1, 14, '#ffffff'); } r(0, 83, 720, 2, '#fff8ea'); r(0, 89, 720, 2, '#e4d8c0'); for (let i = 0; i < 160; i++) r(H(i, 1, 66) * 720, 90 + H(i, 2, 66) * 5, 2, 2, ['#ff7a9a', '#ffd23f', '#ffffff', '#5fae4c'][i % 4]);
  });
  const bus = cv(150, 72, (g, r, e) => { r(4, 12, 138, 44, '#1c2434'); r(2, 16, 142, 36, '#1c2434'); r(5, 13, 136, 20, '#fff6e2'); r(3, 33, 140, 18, '#e8443a'); r(3, 33, 140, 2, '#ff8a70'); r(3, 48, 140, 3, '#a82a28'); r(5, 13, 136, 2, '#ffffff'); r(12, 9, 60, 4, '#c8ccd6'); r(12, 9, 60, 1, '#eef0f4');
    for (let k = 0; k < 5; k++) { const x = 9 + k * 20; r(x, 17, 17, 14, '#1c2434'); r(x + 1, 18, 15, 12, '#7fc4e8'); r(x + 1, 18, 15, 3, '#b8e4f8'); r(x + 3, 21, 2, 8, '#a4d8f2'); } r(110, 16, 14, 34, '#1c2434'); r(111, 17, 6, 32, '#8fcff0'); r(118, 17, 5, 32, '#8fcff0'); r(127, 16, 14, 17, '#1c2434'); r(128, 17, 13, 15, '#9fdcf6'); r(128, 17, 13, 4, '#d0f0fc'); r(138, 40, 5, 5, '#fff0a0'); r(2, 40, 3, 5, '#ff5a4a');
    r(30, 37, 46, 9, '#fff6e2'); const zn = berg ? 'ESCARRILLA' : 'VILLAMAR'; A.drawText(g, zn, Math.round(53 - A.textWidth(zn) / 2), 39, '#a82a28'); [30, 116].forEach(x => { e(x, 55, 11, 11, '#1c2434'); }); });
  const rad = [0, 1].map(v => cv(20, 20, (g, r, e) => { e(9.5, 9.5, 9, 9, '#17171e'); e(9.5, 9.5, 5, 5, '#c4c8d2'); e(9.5, 9.5, 2, 2, '#5a5e6a'); if (v) { r(9, 4, 2, 11, '#7a7e8a'); } else r(4, 9, 11, 2, '#7a7e8a'); }));
  return { himmel, wolken, berge: berg && A.U7BAU ? A.U7BAU.berge() : berge, hoch: berg && A.U7BAU ? 90 : 0, mitte, vorn, bus, rad };
}
function zeigeFilm(ziel, texte, lang, fertig) {
  if (OHNE) { fertig(); return; } const o = document.createElement('div'); o.className = 'bus80'; o.innerHTML = `<canvas width="${FW}" height="${FH}"></canvas><p lang="de"></p><button class="btn" type="button">Überspringen</button>`; document.body.appendChild(o);
  const g = o.querySelector('canvas').getContext('2d'), S = schichten(ziel), kopf = document.createElement('canvas'); g.imageSmoothingEnabled = false; kopf.width = kopf.height = 16; A.portrait(kopf, LX.State.figur); const e = SP().begleiter(), mon = e ? sicher('Bus Monster', () => A.animFrames(e.art, e.stufe || 1, LX.Shiny ? LX.Shiny.k(e.art) : false), null) : null;
  let zwei = null; if (ziel === 'u7_camp' && flag('u6Finale')) { zwei = document.createElement('canvas'); zwei.width = zwei.height = 16; A.portrait(zwei, LX.State.figur === 'sofia' ? 'pedro' : 'sofia'); }
  const t0 = performance.now(), dauer = lang ? 3400 * texte.length : 3200; let aus = false, letzt = -1, brumm = 0;
  const ende = () => { if (aus) return; aus = true; cancelAnimationFrame(film); film = null; document.removeEventListener('keydown', taste, true); o.classList.add('weg'); fertig(); setTimeout(() => o.remove(), 450); }, taste = ev => { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); ende(); } };
  o.querySelector('button').addEventListener('click', ev => { ev.stopPropagation(); ende(); }); document.addEventListener('keydown', taste, true);
  const zieh = (c, y, v, t) => { const x = -((t * v) % c.width); for (let k = x; k < FW; k += c.width) g.drawImage(c, Math.round(k), y); };
  const bild = () => {
    if (aus) return; const t = performance.now() - t0; if (t > dauer) { ende(); return; } film = requestAnimationFrame(bild); g.drawImage(S.himmel, 0, 0); zieh(S.wolken, 8, 0.006, t); zieh(S.berge, S.hoch ? -44 : 54, 0.012, t); zieh(S.mitte, 82, 0.034, t);
    g.fillStyle = '#4a4e5a'; g.fillRect(0, 140, FW, 40); g.fillStyle = '#6a6e7a'; g.fillRect(0, 140, FW, 2); g.fillStyle = '#f4ead0'; for (let x = -((t * 0.19) % 36); x < FW; x += 36) g.fillRect(Math.round(x), 160, 18, 2); zieh(S.vorn, 48, 0.1, t);
    const wip = Math.round(Math.sin(t / 95) * 0.7 + Math.sin(t / 310) * 0.8), bx = Math.round(86 + Math.sin(t / 1700) * 7), by = 88 + wip; g.fillStyle = 'rgba(12,20,34,.35)'; g.fillRect(bx + 8, 156, 134, 4); g.drawImage(S.bus, bx, by);
    const w = (k, c, s) => g.drawImage(c, 0, 0, c.width, Math.round(c.height * 0.8), bx + 10 + k * 20, by + 19 - (s || 0), 13, 11); w(3, kopf); if (zwei) w(4, zwei); if (mon) { const f = mon[Math.floor(t / 150) % mon.length], h = 11, b = Math.min(14, Math.round(f.width / f.height * h)); g.drawImage(f, bx + 10 + 2 * 20 + Math.round((13 - b) / 2), by + 19, b, h); }
    const rd = S.rad[Math.floor(t / 80) % 2]; g.drawImage(rd, bx + 20, 134); g.drawImage(rd, bx + 106, 134); for (let i = 0; i < 4; i++) { const z = (t / 900 + i / 4) % 1; g.globalAlpha = (1 - z) * 0.5; A.ell(g, bx - 4 - z * 30, 150 - z * 8, 2 + z * 4, 2 + z * 3, '#e8e8ee'); g.globalAlpha = 1; }
    const k = lang ? Math.min(texte.length - 1, Math.floor(t / 3400)) : 0; if (k !== letzt) { letzt = k; const p = o.querySelector('p'); p.innerHTML = LX.richText(tx(texte[k])); p.classList.remove('da'); void p.offsetWidth; p.classList.add('da'); } if (t > brumm) { brumm = t + 420; ton([[58, 0, 0.4, 0.022, 'triangle', 62]]); }
  }; bild();
}
const TEXTE = {
  u4_patio: ['Línea 4. Der Bus schaukelt die Küste entlang. In deiner Tasche knistert die Einladung.', 'Palmen, Segelboote, und hinter der letzten Kurve eine Stadt am Meer: [[Villamar.]]', 'Irgendwo dort vorn ist {zw}.'],
  u5_centro: ['Der Bus fährt am Wasser entlang. Die Möwen fliegen mit.', 'Zwischen den Häusern blinkt schon ein Schild: [[CINE LUNA.]]'],
  u7_camp: ['Der Bus klettert. Kurve um Kurve, immer höher. {zw} zählt die Kühe: vierzehn. Fünfzehn.', 'Unten wird das Meer ganz klein. Oben wird der Schnee ganz groß.', '[[¡Los Pirineos!]] Und irgendwo dort oben wartet ein Mann mit einer Rose.'],
  u3_estacion: ['Zurück durch die Sonnenblumen. [[Villapalabra]] duftet nach Brot.']
};

/* ---------- Haltestelle: Ziel wählen, einsteigen, fahren ---------- */
const B80 = LX.Bus80 = {
  HALT, faehrt: false,
  halt(scene, it) { it.act = 'Bus nehmen'; const alt = it.pages; it.onUse = (t, done) => { const hier = scene.gebietId, L = HALT.filter(h => h.id !== hier && h.frei() && (h.id !== 'u3_estacion' || hier !== 'u3_estacion')), auch = L.some(h => h.id !== 'u3_estacion'); if (hier === 'u3_estacion' && !auch) { LX.UI.openDialog(it.name, alt, done); return; } done(); this.frage(scene, L); }; },
  frage(scene, L) { const S = LX.Story; S._wahl = a => { const h = HALT.find(x => x.id === a); if (h) this.abfahrt(scene, h); }; S._zeigen(`<div class="sy-frage bus80-f"><b>${scene.gebietId === 'u7_camp' ? 'Autocar' : 'Línea 4'}</b>${LX.richText('Wohin? [[¿Adónde vas?]]')}</div>`, L.map(h => ['w:' + h.id, h.name, true]).concat([['zu', 'Hierbleiben']]), 'zu', null); },
  abfahrt(scene, h) {
    if (this.faehrt || scene.transitioning) return; this.faehrt = true; scene.cutscene = true; LX.UI.setHint(null); const hier = HALT.find(x => x.id === scene.gebietId) || {}, p = scene.player, ohne = !hier.y || !p;
    const los = () => { const erst = !flag('bus80_' + h.id); SP().setFlag('bus80_' + h.id, true); scene.cameras.main.fadeOut(400, 10, 20, 30); scene.time.delayedCall(430, () => zeigeFilm(h.id, TEXTE[h.id], erst, () => { this.faehrt = false; scene.cutscene = false; scene.transitioning = false; scene.removePlayer(); LX.UI.setZaehler(null); scene.scene.restart({ id: h.id, spawn: h.spawn }); })); };
    if (ohne) { ton([[330, 0, 0.12, 0.05, 'square'], [262, 0.14, 0.2, 0.05, 'square']]); los(); return; }
    sicher('Bus Abfahrt', () => {
      const y = tp(hier.y), bus = scene.add.image(-90, y, 'u4obj', 'bus').setOrigin(0.5, 1).setDepth(y + 2), sh = scene.add.ellipse(-90, y - 1, 86, 8, 0x0c1c22, 0.35).setDepth(1), xh = tp(hier.x), mit = () => { sh.x = bus.x; }; ton([[70, 0, 1.4, 0.04, 'triangle', 90]]);
      const wip = scene.time.addEvent({ delay: 110, loop: true, callback: () => { bus.y = y - (bus.y === y ? 1 : 0); } });
      scene.tweens.add({ targets: bus, x: xh, duration: 2100, ease: 'Cubic.easeOut', onUpdate: mit, onComplete: () => { ton([[1400, 0, 0.35, 0.02, 'sawtooth', 700], [330, 0.4, 0.1, 0.05, 'square'], [440, 0.52, 0.14, 0.05, 'square']]); const b = scene.buddy, zx = xh + 14, zy = y - 4;
        p.anims.play(`${scene.look}-walk-${Math.abs(zx - p.x) > Math.abs(zy - p.y) ? (zx < p.x ? 'left' : 'right') : zy < p.y ? 'up' : 'down'}`, true);
        scene.tweens.add({ targets: [p].concat(b ? [b.s] : []), x: zx, y: zy, duration: Math.min(1100, 200 + Math.hypot(p.x - zx, p.y - zy) * 11), onComplete: () => { [p].concat(b ? [b.s, b.sh] : []).concat(scene.pshadow || []).forEach(q => q && q.setVisible && q.setVisible(false)); ton([[90, 0, 1.6, 0.04, 'triangle', 150]]); scene.tweens.add({ targets: bus, x: scene.W + 110, duration: 2600, ease: 'Cubic.easeIn', onUpdate: mit, onComplete: () => wip.remove() }); scene.time.delayedCall(1300, los); } }); } });
    });
  }
};
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || B80.faehrt; };
B80.film = zeigeFilm;
void V60;
})();
