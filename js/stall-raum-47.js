/* =====================================================================
   lexiGÓ 4.7 – Monsterstall, Teil 4: das Gebäude im Dorf und der begehbare Raum „stall“
   Das frühere Dojo-Gebäude ist die Tür. Drinnen laufen die gefangenen Monster frei herum (6, mit Ausbau 10 oder 16 Plätze); wer fällige Wörter mag,
   zeigt eine Blase. Antippen oder E: füttern. Ausbau-Stücke stehen sichtbar im Raum. Zustand je Szene: scene.stall47.
   ===================================================================== */
(function () {
const ST = LX.Stall, C = LX.Content, SZ = LX.Szenen; if (!ST || !C) return;
const V = LX.V46, B16 = 16, tp = v => v * B16;
// Symbol für Kopfzeile und Fenster: Scheune mit Heuboden
const ROWS = ['......kkkk......', '....kkrrrrkk....', '..kkrrrrrrrrkk..', 'kkrrrrwwwwrrrrkk', 'krrrrwhwwhwrrrrk', 'kdrrrwhhhhwrrrdk', 'kddrrrwhhwrrrddk', 'kbbbbbbwwbbbbbbk', 'kbssssssssssssbk', 'kbssbbbbbbbbssbk', 'kbssbttttttbssbk', 'kbssbtttttTbssbk', 'kbssbttttttbssbk', 'kbssbTTttTTbssbk', 'kkkkkkkkkkkkkkkk', '................'], F = { k: '#1b1c20', r: '#d4603a', d: '#a8402a', w: '#fff4dc', h: '#ecc968', b: '#8a4a30', s: '#c8603e', t: '#4a2c1a', T: '#ecc968' };
ST.icon = `<svg class="hic" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${ROWS.map((z, y) => z.split('').map((c, x) => F[c] ? `<path fill="${F[c]}" d="M${x} ${y}h1v1h-1z"/>` : '').join('')).join('')}</svg>`;
if (!ST.an || !SZ || !ST.Grafik) return; const G = ST.Grafik;

/* ---------- Texte im Dorf, Knopf, Menü ---------- */
const haus = C.objects.find(o => o.k === 'dojo'); if (haus) { haus.ziel = { szene: 'room', id: 'stall' }; haus.talk = Object.assign({}, haus.talk, { name: 'Monsterstall', act: 'Hineingehen', pages: ['Über dem Tor steht: [[ESTABLO]]. Es riecht nach frischem Heu.', 'Noch ist der Stall leer. Wenn du eigene Monster hast, wohnen sie hier.'] }); }
const ar = C.areas.find(a => a.name === 'Dojo'); if (ar) ar.name = 'Monsterstall'; C.returns.stall = { x: 26.5, y: 10, dir: 'down', name: 'Monsterstall' };
C.objects.filter(o => o.k === 'signpost' && o.talk).forEach(o => { o.talk.pages = o.talk.pages.map(p => p.replace('↑ Dojo', '↑ Monsterstall')); });
const lu = C.npcs.find(n => n.id === 'lucia'); if (lu) lu.pages = ['[[¡Bienvenid{o|a}, {name}!]] Das hier war früher mein Dojo. Aber die Monster haben so gern darin geschlafen, dass wir Stroh hineingelegt haben.', 'Jetzt ist es ein [[establo]], ein Stall. Jedes Monster frisst am liebsten die Wörter aus seinem eigenen Wortnetz.', 'Ein Wort, das man oft füttert, kann einem niemand so leicht stehlen.'];
{ const b = document.getElementById('dojoBtn'); if (b) { b.setAttribute('aria-label', 'Monsterstall'); const ic = b.querySelector('.hb-ic'); if (ic) ic.innerHTML = ST.icon; const l = b.querySelector('.lbl'); if (l) l.textContent = 'Stall'; } const m = document.querySelector('#menu [data-act="dojo"]'); if (m) m.textContent = 'Monsterstall'; }

/* ---------- Raum ---------- */
const W = 26, H = 15, WALL = 4, PL = [[4.4, 7.6], [21.6, 7.6], [8.4, 8.6], [17.6, 8.6], [4, 11.6], [22, 11.6], [9, 12.2], [17, 12.2], [2.6, 9.6], [23.4, 9.6], [6.6, 10.2], [19.4, 10.2], [3, 13.6], [23, 13.6], [6.8, 13.6], [19.2, 13.6]];
C.rooms.stall = { name: 'Monsterstall', w: W, h: H, wall: WALL, floor: 'wood', wand: '#8a5030', stall47: true, spawn: { x: 13, y: 12.4, dir: 'up' }, exit: { x: 13, name: 'Hinaus ins Dorf', ziel: { szene: 'world', from: 'stall' } }, objects: [], npcs: [] };
const rg = LX.Art.roomGround; LX.Art.roomGround = function (R) { return R && R.stall47 ? G.raum(R.w * 16, R.h * 16, R.wall * 16) : rg.apply(this, arguments); };
// feste und gekaufte Stücke: [id, x, y (Unterkante), Kollision [b, h] oder 0, flach/Wand]
const FEST = [['trog', 13, 5.9, [56, 10]], ['buch', 9.6, 5.7, [20, 8]], ['kiste', 16.4, 5.6, [24, 8]], ['zaun', 6.4, 6.5, [6, 34]], ['zaun', 19.6, 6.5, [6, 34]]];
const KAUF = { heno: [2.2, 6.6, [30, 10]], cubo: [18, 5.6, [14, 7]], pelota: [10.6, 10.6, 0], manta: [5.4, 13.2, 0, 'flach'], carteles: 0, lampara: [13, 2.4, 0, 'wand'], flores: [24.4, 6.1, [16, 8]], reloj: [13, 3.6, 0, 'wand'], alfombra: [13, 11.4, 0, 'flach'], guitarra: [7.7, 5.2, [12, 5]] };
KAUF.lampara = [16.4, 2.6, 0, 'wand'];
const TEXT = { heno: 'Frisches Heu: [[el heno]]. Jemand hat sich eine Kuhle hineingelegen.', cubo: '[[El cubo]], der Eimer. Das Wasser ist ganz klar.', pelota: '[[La pelota]]! Ein paar Zahnabdrücke sind schon drin.', flores: '[[Las flores]]. Ein Wunder, dass sie noch niemand gefressen hat.', guitarra: '[[La guitarra]]. Wenn man leise spielt, schlafen die Kleinen ein.' };
function stelle(scene, id, x, y, coll, art) {
  const key = 'st47-' + id; if (id === 'reloj' && scene.textures.exists(key)) scene.textures.remove(key); if (!scene.textures.exists(key)) scene.textures.addCanvas(key, G.ding(id));
  const im = scene.add.image(tp(x), tp(y), key).setOrigin(0.5, 1).setDepth(art === 'flach' ? 2 : art === 'wand' ? 3 : tp(y)); if (coll) scene.addWall(tp(x) - coll[0] / 2, tp(y) - coll[1], coll[0], coll[1]); return im;
}
const dazu = (scene, it) => { scene.interactables.push(it); scene.stall47.its.push(it); return it; };
function tier(scene, b, i) {
  const [x, y] = PL[i], art = b.art, st = (b.e && b.e.stufe) || 1, A = LX.Art, k = LX.Shiny && LX.Shiny.zeigt(art), key = scene.buddyKey(art, st), wa = V.sicher('Stall-Animation', () => A.weltAnim(scene, art, st, k ? 's' : false), null);
  const s = scene.add.sprite(tp(x), tp(y), key, 0).setOrigin(0.5, 1).setDepth(tp(y)); s.play(wa ? wa.ruhe : key); const sh = scene.add.image(tp(x), tp(y) - 1, 'misc', 'shadow').setDepth(2.5);
  const m = { b, s, sh, wa, hx: tp(x), hy: tp(y), zx: tp(x), zy: tp(y), t: 800 + Math.random() * 4000, e: 2000 + Math.random() * 9000, blase: null, schild: null };
  m.it = dazu(scene, { name: b.name, act: 'Füttern', x: tp(x), y: tp(y), r: 20, noBubble: false, bx: tp(x), by: tp(y) - 30, onUse: (t, done) => { done(); scene.hop(s); LX.Dojo.open(art); } });
  s.setInteractive({ useHandCursor: true }); s.on('pointerdown', () => { if (!LX.UI.isBlocking()) scene.tapTo(m.it); }); schmuck(scene, m); return m;
}
const ZIFFER = ['111101101101111', '010110010010111', '111001111100111', '111001011001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];   // 3 × 5 Pixel
function schmuck(scene, m) {   // Wunschblase und Namensschild
  if (m.blase) { m.blase.destroy(); m.blase = null; } if (m.schild) { m.schild.destroy(); m.schild = null; }
  if (m.b.due) { const key = 'st47-blase' + Math.min(99, m.b.due); if (!scene.textures.exists(key)) { const { c, g } = LX.Art.cv(21, 17), t = String(Math.min(99, m.b.due)), tw = t.length * 4 - 1; g.fillStyle = '#3a2620'; g.fillRect(1, 0, 19, 14); g.fillRect(0, 1, 21, 12); g.fillRect(8, 14, 4, 1); g.fillRect(9, 15, 2, 1); g.fillStyle = '#fffdf4'; g.fillRect(1, 1, 19, 12); g.fillRect(9, 13, 2, 2); g.drawImage(G.herz, 1, 3, 9, 8); g.fillStyle = '#8f2a1a'; t.split('').forEach((z, i) => ZIFFER[z].split('').forEach((b, k) => { if (b === '1') g.fillRect(15 - Math.floor(tw / 2) + i * 4 + k % 3, 5 + Math.floor(k / 3), 1, 1); })); scene.textures.addCanvas(key, c); } m.blase = scene.add.image(m.s.x, m.s.y - 28, key).setOrigin(0.5, 1).setDepth(9000); }
  if (ST.hat('carteles')) { const key = 'st47-n-' + m.b.art; if (!scene.textures.exists(key)) { const n = m.b.name.toUpperCase(), tw = LX.Art.textWidth(n), { c, g } = LX.Art.cv(tw + 6, 13); g.fillStyle = '#5a3420'; g.fillRect(0, 0, tw + 6, 13); g.fillStyle = '#fff4d6'; g.fillRect(1, 1, tw + 4, 11); LX.Art.drawText(g, n, 3, 4, '#5a3420'); scene.textures.addCanvas(key, c); } m.schild = scene.add.image(m.s.x, m.s.y + 2, key).setOrigin(0.5, 0).setDepth(m.hy + 1); }
}
function baue(scene) {
  scene.stall47 = { tiere: [], its: [], dinge: {} }; const S = scene.stall47; FEST.forEach(f => stelle(scene, ...f));
  dazu(scene, { name: 'Der große Trog', act: 'Füttern', x: tp(13), y: tp(6.3), r: 24, bx: tp(13), by: tp(4.2), onUse: (t, done) => { done(); if (ST.boxen().some(b => b.art === ST.TROG && b.ids.length)) LX.Dojo.open(ST.TROG); else LX.Dojo.open(); } });
  dazu(scene, { name: 'Stallbuch', act: 'Aufschlagen', x: tp(9.6), y: tp(6.1), r: 18, bx: tp(9.6), by: tp(3.8), onUse: (t, done) => { done(); LX.Dojo.open(); } });
  dazu(scene, { name: 'Futterkiste', act: 'Ansehen', x: tp(16.4), y: tp(6), r: 18, bx: tp(16.4), by: tp(4.2), onUse: (t, done) => LX.UI.openDialog('Futterkiste', ['Äpfel, Karotten, Trauben. Auf jedem Stück klebt ein kleiner Zettel mit einem Wort.', 'Das ist das Futter: Du gibst das richtige Wort, dein Monster bekommt den Happen.'], done) });
  neu(scene); const N = { nacht: [0x0c1440, 0.34], abend: [0x4a1c50, 0.15], morgen: [0xffb060, 0.07] }[ST.licht()]; if (N) scene.add.rectangle(0, 0, scene.W, scene.H, N[0], ST.hat('lampara') ? N[1] * 0.5 : N[1]).setOrigin(0).setDepth(8900);
  if (!ST.d().gruss && LX.Spielstand.team().length) { ST.d().gruss = true; LX.Spielstand.speichern(); scene.time.delayedCall(600, () => LX.UI.openDialog('Maestra Lucía', ['[[¡Hola, {name}!]] Das ist jetzt der Monsterstall. Hier wohnen alle Monster, die du gefangen hast.', 'Siehst du die Blasen mit dem Herz? Diese Monster freuen sich auf Wörter, die du wiederholen solltest.', 'Geh zu einem Monster und füttere es. Drei Happen reichen. Je öfter du kommst, desto mehr mag es dich.'], null, 'lucia')); }
}
// nach dem Füttern, Kaufen oder Fangen: Blasen, Ausbau und Bewohner angleichen
function neu(scene) {
  const S = scene.stall47; if (!S) return; Object.keys(KAUF).forEach(id => { if (!KAUF[id] || !ST.hat(id) || S.dinge[id]) return; const [x, y, coll, art] = KAUF[id]; S.dinge[id] = stelle(scene, id, x, y, coll, art); if (TEXT[id]) dazu(scene, { name: ST.Z.ausbau.find(a => a.id === id).de.replace(/^(der|die|das) /, ''), act: 'Ansehen', x: tp(x), y: tp(y) + 4, r: 15, bx: tp(x), by: tp(y) - 30, onUse: (t, done) => { if (id === 'pelota') scene.hop(S.dinge[id]); LX.UI.openDialog('', [TEXT[id]], done); } }); });
  const L = ST.boxen().filter(b => b.e).slice().sort((a, b) => (S.tiere.some(m => m.b.art === b.art) ? 1 : 0) - (S.tiere.some(m => m.b.art === a.art) ? 1 : 0)).slice(0, ST.plaetze()); L.forEach(b => { const m = S.tiere.find(x => x.b.art === b.art); if (m) { m.b = b; schmuck(scene, m); } else if (S.tiere.length < PL.length) S.tiere.push(tier(scene, b, S.tiere.length)); });
}
ST.raumNeu = () => { const a = LX.Game && LX.Game.active; if (a && a.stall47 && a.roomId === 'stall') neu(a); };
// Aus dem Dorf in einen Raum: Das Dorf schläft nur (goTo der Teilkarten würde es beenden)
const W0 = SZ.WorldScene.prototype, gt = W0.goTo; W0.goTo = function (ziel) { if (ziel && ziel.szene !== 'world' && !this.transitioning) { this.enterRoom(null, ziel); return; } return gt.apply(this, arguments); };
const R = SZ.RoomScene.prototype, cr = R.create; R.create = function (d) { this.stall47 = null; const r = cr.apply(this, arguments); if (this.roomId === 'stall') V.sicher('Monsterstall', () => baue(this)); return r; };
const sb = R.spawnBuddy; R.spawnBuddy = function () { if (this.roomId === 'stall') { this.removeBuddy(); return; } return sb.apply(this, arguments); };   // im Stall läuft der Begleiter selbst herum
const up = R.update; R.update = function (time, dt) {
  up.apply(this, arguments); const S = this.roomId === 'stall' && this.stall47; if (!S || !this.player) return; const ruht = LX.UI.isBlocking(), nacht = ST.licht() === 'nacht';
  for (const m of S.tiere) { const s = m.s;
    if (!ruht) { m.t -= dt; m.e -= dt; if (m.t <= 0) { m.t = (nacht ? 9000 : 2600) + Math.random() * 5000; const a = Math.random() * 6.28; m.zx = m.hx + Math.cos(a) * 22; m.zy = m.hy + Math.sin(a) * 9; } if (m.e <= 0) { m.e = 7000 + Math.random() * 12000; if (!m.blase) this.emote(s, nacht ? 'zzz' : ST.stufe(m.b.art) ? 'herz' : 'note', 1500); } }
    const dx = m.zx - s.x, dy = m.zy - s.y, l = Math.hypot(dx, dy), geht = !ruht && l > 1 && Math.hypot(this.player.x - s.x, this.player.y - s.y) > 20; if (geht) { const v = Math.min(l, 18 * dt / 1000); s.x += dx / l * v; s.y += dy / l * v; if (Math.abs(dx) > 2) s.setFlipX(dx > 0); }
    if (m.wa && m.geht !== geht) { m.geht = geht; s.play(geht ? m.wa.lauf : m.wa.ruhe, true); } s.setDepth(s.y); m.sh.setPosition(s.x, s.y - 1); m.it.x = s.x; m.it.y = s.y; m.it.bx = s.x; m.it.by = s.y - (m.blase ? 46 : 30); if (m.blase) m.blase.setPosition(Math.round(s.x), Math.round(s.y - 27 + Math.sin(time / 260 + m.hx) * 1.5)); if (m.schild) m.schild.setPosition(Math.round(s.x), Math.round(s.y + 2)).setDepth(s.y); }
};
})();
