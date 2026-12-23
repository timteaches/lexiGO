/* =====================================================================
   lexiGÓ 4.6 – Überraschungen in der Welt
   GOLDENER BUSCH  Beim Betreten eines Gebiets funkelt selten einer der Büsche golden.
   SCHATZKISTE     Selten steht irgendwo abseits eine kleine Kiste (Platz wird gesucht: erreichbar, frei, weit weg von der Figur).
                   Inhalt: Fortuna, Kampf-Item, seltene Kleidung (gegenstaende.json, nur: "schatz"), Training, Postkarte.
   HÄNDLER         Don Vicente steht jeden Tag an einem anderen Ort, mit anderem Angebot (aus dem Datum berechnet, für alle gleich),
                   nur für Fortuna. Die Anschlagtafeln im Dorf und vor der Schule verraten, wo er heute ist.
   Nichts verfällt, nichts drängt: Wer etwas verpasst, trifft bald das Nächste. Zahlen: daten/v46.json. Schalter #aus-schatz, #aus-haendler.
   ===================================================================== */
(function () {
const V = LX.V46, A = LX.Art; if (!V || !A || !A.LOOKS) return;
const SP = () => LX.Spielstand, G = () => LX.Gegenstaende, INV = () => LX.Inventar, esc = V.esc, tx = V.tx, tp = v => v * 16;
const T = { busch: 'Goldener Busch', kiste: 'Schatzkiste', oeffnen: 'Öffnen', titel: '¡Un tesoro!', sub: 'el tesoro = der Schatz', fort: '+{n} Fortuna', karte: 'Eine Postkarte aus Spanien!', kleid: 'Im Inventar kannst du es anziehen.', item: 'Für deinen nächsten Kampf.', training: 'Im Inventar benutzen: macht dein Monster dauerhaft stärker.',
  hName: 'Don Vicente', hAct: 'Handeln', hGruss: ['¡Hola, {name}! Don Vicente, zu Diensten. Heute hier, morgen dort.', 'Schau dir in Ruhe an, was ich dabeihabe. Morgen habe ich andere Sachen.'], hKurz: ['Da bist du ja wieder, {name}! Sieh dich um.'],
  hTitel: 'Don Vicentes Wagen', hSub: 'Heute in meinem Wagen', hLeer: 'Für heute hast du alles gekauft. ¡Gracias, {name}! Morgen stehe ich woanders.', kaufen: '{n} Fortuna', hat: 'gekauft', voll: 'Tasche voll', zuWenig: 'Dafür reicht deine Fortuna noch nicht. Komm gern später noch einmal.', danke: '¡Gracias! {item} gehört jetzt dir.', statt: 'statt {n}', kartenName: 'la postal', kartenDe: 'die Postkarte aus Spanien', tafel: 'Ein Zettel mit einem gemalten Wagen: „Don Vicente, vendedor ambulante. Heute: {ort}.“' };
LX.Schatz46 = { T };

/* ---------- Platz suchen: Raster 8 px, von der Figur aus erreichbar ---------- */
function raster(scene) {
  const W = Math.ceil(scene.W / 8), H = Math.ceil(scene.H / 8), zu = new Uint8Array(W * H), p = scene.player; if (!p) return null;
  (scene.walls || []).forEach(z => { if (z.body && z.body.enable === false) return; const w = z.width, h = z.height, x = z.x - w / 2, y = z.y - h / 2; for (let j = Math.max(0, Math.floor((y - 4) / 8)); j <= Math.min(H - 1, Math.floor((y + h + 6) / 8)); j++) for (let i = Math.max(0, Math.floor((x - 9) / 8)); i <= Math.min(W - 1, Math.floor((x + w + 5) / 8)); i++) { const cx = i * 8 + 4, cy = j * 8 + 4; if (cx > x - 5 && cx < x + w + 5 && cy > y && cy < y + h + 6) zu[j * W + i] = 1; } });
  const da = new Int32Array(W * H).fill(-1), q = []; let s = Math.floor(p.y / 8) * W + Math.floor(p.x / 8); if (zu[s]) { const n = [1, -1, W, -W].map(d => s + d).find(k => k >= 0 && k < zu.length && !zu[k]); if (n == null) return null; s = n; }
  da[s] = 0; q.push(s); for (let k = 0; k < q.length; k++) { const c = q[k], x = c % W; [[1, x < W - 1], [-1, x > 0], [W, c + W < zu.length], [-W, c >= W]].forEach(([d, ok]) => { const n = c + d; if (ok && !zu[n] && da[n] < 0) { da[n] = da[c] + 1; q.push(n); } }); }
  return { W, H, zu, da };
}
// freies Rechteck bw × bh (px, Unterkante Mitte), min…max Kacheln Laufweg; liefert { x, y } oder null
function platz(scene, bw, bh, rnd, min, max, ruhig) {
  const R = raster(scene); if (!R) return null; const gl = ((((LX.Content.gebiete || {})[V.ort(scene)] || {}).decals29) || []).filter(d => d[0] === 'gleise').map(d => [tp(d[1]), tp(d[2]) - 8, tp(d[1] + d[3]), tp(d[2] + d[4]) + 10]);   // nichts auf die Schienen stellen
  const bilder = scene.children.list.filter(o => o.visible && o.texture && o.depth > 3 && o.depth < 9000 && o.texture.key !== 'gras' && o !== scene.player && !(scene.buddy && (o === scene.buddy.s)) && o.displayWidth < 400).map(o => { const w = o.displayWidth, h = o.displayHeight, x = o.x - w * o.originX, y = o.y - h * o.originY; return [x, y, x + w, y + h]; });
  const ziele = (scene.interactables || []).map(i => scene.pointOf(i)), kand = [], tore = (scene.portale || []).map(q => ({ x: tp(q.r[0] + q.r[2] / 2), y: tp(q.r[1] + q.r[3] / 2) })).concat((scene.portals || []).map(q => ({ x: q.x, y: q.y })));
  for (let j = 4; j < R.H - 2; j++) for (let i = 2; i < R.W - 2; i++) { const d = R.da[j * R.W + i]; if (d < min * 2 || d > max * 2) continue; const x = i * 8 + 4, y = j * 8 + 4; kand.push([x, y]); }
  for (let n = 0; n < 500 && kand.length; n++) { const [x, y] = kand.splice(Math.floor(rnd() * kand.length), 1)[0], a = x - bw / 2, b = y - bh, c = x + bw / 2;
    let ok = true; for (let yy = y - (ruhig ? 12 : 8); ok && yy <= y + 16; yy += 8) for (let xx = a - 12; xx <= c + 12; xx += 8) { const k = Math.floor(yy / 8) * R.W + Math.floor(xx / 8); if (R.da[k] == null || R.da[k] < 0) { ok = false; break; } } if (!ok) continue;
    if (gl.some(r => r[0] < c && r[2] > a && r[1] < y && r[3] > b)) continue; if (bilder.some(r => r[0] < c + 2 && r[2] > a - 2 && r[1] < y + 2 && r[3] > b - 2)) continue; if (ziele.some(q => Math.hypot(q.x - x, q.y - y) < (ruhig ? 40 : 26))) continue; if (tore.some(q => Math.hypot(q.x - x, q.y - y) < 64)) continue; return { x, y }; }
  return null;
}
LX.Schatz46.platz = platz;

/* ---------- Grafik: goldener Busch, Kiste, Wagen, Don Vicente ---------- */
const textur = (scene, key, w, h, n, mal) => { if (scene.textures.exists(key)) return; const c = document.createElement('canvas'); c.width = w * n; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const P = { r: (x, y, ww, hh, f) => { g.fillStyle = f; g.fillRect(i * w + x, y, ww, hh); } }; mal(P.r, i, g); if (A.outline) A.outline(g, i * w, 0, w, h, '#3a2620'); } const t = scene.textures.addCanvas(key, c); for (let i = 0; i < n; i++) t.add(i, 0, i * w, 0, w, h); };
function kisteTex(scene) { textur(scene, 'kiste46', 20, 20, 2, (r, i) => { const o = i ? 0 : 5; if (i) { r(3, 1, 14, 7, '#7a4b29'); r(4, 2, 12, 5, '#4a2c18'); r(3, 1, 14, 1, '#c98a4c'); r(5, 7, 10, 3, '#ffe28a'); r(7, 5, 6, 3, '#ffc93c'); r(8, 4, 2, 1, '#fff6c8'); } else { r(3, o, 14, 5, '#a8673a'); r(4, o - 1, 12, 1, '#c98a4c'); r(3, o, 14, 1, '#c98a4c'); r(3, o + 4, 14, 1, '#6e4022'); } r(2, 10, 16, 8, '#a8673a'); r(2, 10, 16, 1, '#c98a4c'); r(2, 17, 16, 1, '#6e4022'); r(2, 10, 2, 8, '#e8a91a'); r(16, 10, 2, 8, '#e8a91a'); if (!i) { r(3, 5, 2, 5, '#e8a91a'); r(15, 5, 2, 5, '#e8a91a'); } r(8, 9, 4, 5, '#ffc93c'); r(9, 11, 2, 2, '#6e4022'); }); }
function wagenTex(scene) { textur(scene, 'wagen46', 46, 44, 1, (r, i, g) => { for (let k = 0; k < 9; k++) { const x = 3 + k * 4.5; r(Math.round(x), 4, 5, 8, k % 2 ? '#fff7e8' : '#2d63b3'); r(Math.round(x), 12, 4, 2, k % 2 ? '#e2d4b4' : '#1e4580'); } r(3, 3, 41, 2, '#1e4580'); r(5, 14, 2, 14, '#7a4b29'); r(39, 14, 2, 14, '#7a4b29');
  r(8, 15, 9, 8, '#c8432e'); r(9, 16, 2, 6, '#e87a5a'); r(19, 17, 7, 6, '#3f8f6a'); r(20, 15, 5, 2, '#62b58e'); r(28, 14, 4, 9, '#ffc93c'); r(29, 12, 2, 2, '#c98a12'); r(33, 18, 5, 5, '#8a5cc8'); r(34, 16, 3, 2, '#b08ae0');
  r(3, 23, 40, 10, '#a8673a'); r(3, 23, 40, 2, '#d39a5e'); r(3, 28, 40, 1, '#7a4b29'); r(3, 32, 40, 1, '#6e4022'); r(12, 25, 22, 3, '#fff4dc'); for (let x = 14; x < 33; x += 4) r(x, 26, 2, 1, '#c8432e'); A.ell(g, 11, 36, 6, 6, '#5e3a20'); A.ell(g, 11, 36, 4, 4, '#b98a4c'); A.ell(g, 11, 36, 1, 1, '#3a2620'); A.ell(g, 34, 36, 6, 6, '#5e3a20'); A.ell(g, 34, 36, 4, 4, '#b98a4c'); A.ell(g, 34, 36, 1, 1, '#3a2620'); }); }
function goldBusch(scene, frame) { const key = 'busch-gold-' + frame; if (scene.textures.exists(key)) return key; const fr = scene.textures.getFrame('bush', frame), c = document.createElement('canvas'); c.width = fr.cutWidth; c.height = fr.cutHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(fr.source.image, fr.cutX, fr.cutY, c.width, c.height, 0, 0, c.width, c.height);
  const id = g.getImageData(0, 0, c.width, c.height), d = id.data, F = [[94, 58, 8], [176, 116, 14], [232, 169, 26], [255, 208, 74], [255, 244, 190]]; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 10) { const l = d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1; lo = Math.min(lo, l); hi = Math.max(hi, l); }
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 10) { const l = (d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1 - lo) / Math.max(1, hi - lo), f = F[Math.min(4, Math.floor(l * 4.99))]; d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; } g.putImageData(id, 0, 0); scene.textures.addCanvas(key, c); return key; }
A.LOOKS.vicente46 = { skin: '#c98d63', skinS: '#a8714c', style: 'hat', hair: '#8a8680', hairL: '#bdb6aa', hat: '#3f7f5f', hatS: '#2b5a42', hatL: '#62b58e', band: '#ffc93c', shirt: '#c8432e', shirtS: '#97301f', shirtL: '#e87a5a', pants: '#3c4660', pantsS: '#2a3146', shoe: '#3a2a22', shoeS: '#271c17', chest: (r, p, y) => { r(5, y + 1, 6, 5, '#f3ead6'); r(7, y, 2, 2, '#ffc93c'); p(7, y + 4, '#c98a12'); } };

/* ---------- Inhalt ---------- */
function inhalt() {
  const t81 = LX.Tragen81 && LX.Tragen81.schatz(); if (t81) return { art: 'tragen', g: t81 };   // 8.1
  const C = V.cfg('schatz'), g = Object.assign({}, C.inhalt), kl = G().art('kleidung').filter(x => x.nur && !INV().hat(x.id)), max = ((G().raw && G().raw.kampfItems) || {}).maxImBesitz || 5, it = G().art('kampf').filter(x => INV().anzahl(x.id) < max), PK = LX.Postkarten46;
  if (!kl.length) g.kleidung = 0; if (!it.length) g.item = 0; if (!PK || !PK.offen().length) g.karte = 0; const w = V.los(g), [a, b] = C.fortuna;
  if (w === 'item') return { art: w, g: V.pick(it) }; if (w === 'kleidung') return { art: w, g: V.pick(kl) }; if (w === 'training') return { art: w, g: V.pick(G().art('training')) }; if (w === 'karte') return { art: w };
  return { art: 'fortuna', n: a + Math.floor(V.zufall() * (b - a + 1)) };
}
function geben(i) {
  const v = V.d(); v.schatzAm = Date.now(); v.schaetze = (v.schaetze || 0) + 1; if (i.g) { INV().dazu(i.g.id, 1); LX.UI.bumpInvBtn(); } else if (i.art === 'fortuna') SP().fortunaPlus(i.n, 'schatz', 'erkunden'); SP().vorgang({ typ: 'fund', item: i.g ? i.g.id : i.art }, 'schatz');
  const bild = id => `<img class="s46-ic" alt="" src="${A.itemIconUrl(id, 6)}">`, g = i.g; let h = '';
  if (g) h = bild(g.id) + `<b class="s46-es" lang="es">${esc(g.es)}</b><span>${esc(g.de)}</span><p>${esc(i.art === 'tragen' ? 'Ein Monster kann es tragen: ' + g.wirk : i.art === 'kleidung' ? T.kleid : i.art === 'training' ? T.training : T.item)}</p>`; else if (i.art === 'fortuna') h = bild('fortuna') + `<b class="s46-es">${esc(tx(T.fort, { n: i.n }))}</b>`; else h = `<b class="s46-es">${esc(T.karte)}</b>`;
  V.zeige({ name: 'Schatz', klasse: 'v46-schatz', html: `<div class="panel px s46-fund"><h2 lang="es">${T.titel}</h2><p class="sub">${T.sub}</p>${h}</div>`, knoepfe: [['zu', i.art === 'karte' ? 'Ansehen' : 'Einstecken', true]], auf: () => { V.klang(V.KL.kiste); V.funken(innerWidth / 2, innerHeight / 2 - 60, 'gold', 30, 200); if (g) LX.Speech.speak(g.es); }, zu: () => { if (i.art === 'karte') LX.Postkarten46.geben(null, true); } });
}
LX.Schatz46.inhalt = inhalt; LX.Schatz46.geben = geben;

/* ---------- Ankunft in einem Gebiet ---------- */
const funkeln = (scene, x, y, h, da) => { const f = () => { if (!scene.sys || !da() ) return; if (scene.sys.isActive()) { const i = scene.add.image(x - 8 + Math.random() * 16, y - Math.random() * h, 'f29', 'glitzer' + Math.floor(Math.random() * 3)).setDepth(y + 14); scene.tweens.add({ targets: i, y: i.y - 5, alpha: 0, duration: 620, onComplete: () => i.destroy() }); } scene.time.delayedCall(260, f); }; f(); };
function busch(scene) {
  const n = LX.Content.versteck.busch.name, l = scene.interactables.filter(i => i.name === n && i.onUse && !i.gold46), kand = l.map(i => ({ i, img: scene.children.list.find(o => o.texture && o.texture.key === 'bush' && Math.abs(o.x - i.x) < 1.5 && Math.abs(o.y - (i.y - 4)) < 1.5) })).filter(k => k.img && !scene.verstecke.some(v => v.img === k.img)); if (!kand.length) return false;
  const p = scene.player, weit = kand.filter(k => Math.hypot(k.i.x - p.x, k.i.y - p.y) > 70), k = V.pick(weit.length ? weit : kand), fr = k.img.frame.name, alt = { name: k.i.name, onUse: k.i.onUse }; k.img.setTexture(goldBusch(scene, fr)); k.i.gold46 = true; k.i.name = T.busch; let da = true; funkeln(scene, k.img.x, k.img.y, 15, () => da && k.img.active);
  k.i.onUse = (t, done) => { da = false; scene.wackel(k.img); done(); k.i.name = alt.name; k.i.onUse = alt.onUse; k.i.gold46 = false; scene.schatz46 = false; scene.time.delayedCall(420, () => { if (k.img.active) k.img.setTexture('bush', fr); geben(inhalt()); }); }; return true;
}
function kiste(scene) {
  const o = platz(scene, 18, 14, V.zufall, 9, 60, true); if (!o) return false; kisteTex(scene); const img = scene.add.image(o.x, o.y, 'kiste46', 0).setOrigin(0.5, 1).setDepth(o.y), sh = scene.add.image(o.x, o.y - 1, 'misc', 'shadow').setDepth(1); let da = true; funkeln(scene, o.x, o.y, 12, () => da && img.active);
  const it = { name: T.kiste, act: T.oeffnen, x: o.x, y: o.y + 3, r: 20, bx: o.x, by: o.y - 18 }; it.onUse = (t, done) => { da = false; scene.schatz46 = false; done(); scene.interactables = scene.interactables.filter(x => x !== it); img.setFrame(1); scene.wackel(img); scene.time.delayedCall(450, () => geben(inhalt())); scene.tweens.add({ targets: [img, sh], alpha: 0, delay: 1600, duration: 500, onComplete: () => { img.destroy(); sh.destroy(); } }); };
  scene.interactables.push(it); img.setInteractive(); img.on('pointerdown', () => scene.tapTo(it)); return true;
}
LX.Schatz46.busch = busch; LX.Schatz46.kiste = kiste;

/* ---------- Don Vicente ---------- */
const ORTE = ['world', 'u1_eingang', 'u1_park', 'casa_calle', 'casa_jardin', 'u3_pueblo'];
const HV = LX.Haendler46 = {
  ort() { const l = ORTE.filter(o => LX.Ziele ? LX.Ziele.frei(o) : o === 'world'); const r = V.saat('ort' + V.tag()); r(); r(); return l[Math.floor(r() * l.length)] || 'world'; },
  stand() { const v = V.d(); if (!v.haendler || v.haendler.tag !== V.tag()) v.haendler = { tag: V.tag(), gekauft: [], plan: null }; return v.haendler; },
  angebot() { const h = this.stand(); if (!h.plan) { const r = V.saat('angebot' + V.tag()), mix = l => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), C = V.cfg('haendler'), p = [], kl = mix(G().art('kleidung').filter(x => x.nur)).find(x => !INV().hat(x.id)), ka = mix(G().art('kampf')), tr = mix(G().art('training'));
      if (kl) p.push({ id: kl.id, preis: kl.preis }); p.push({ id: ka[0].id, preis: Math.round(ka[0].preis * (1 - C.rabatt) / 5) * 5, statt: ka[0].preis }); const z = r() < 0.4 ? tr[0] : ka[1]; p.push({ id: z.id, preis: Math.round(z.preis * (1 - C.rabatt) / 5) * 5, statt: z.preis }); if (LX.Postkarten46 && LX.Postkarten46.offen().length) p.push({ id: 'karte', preis: C.kartenPreis }); h.plan = p; SP().speichern(); } return h.plan; },
  baue(scene) {
    const o = platz(scene, 62, 46, V.saat('platz' + V.tag() + V.ort(scene)), 5, 34); if (!o) return; wagenTex(scene); scene.haendler46 = { tag: V.tag() }; const x = o.x - 10, y = o.y, w = scene.add.image(x, y, 'wagen46', 0).setOrigin(0.5, 1).setDepth(y); scene.addWall(x - 20, y - 12, 40, 11); const wand = scene.walls[scene.walls.length - 1];
    const def = { id: 'npc_vicente46', name: T.hName, look: 'vicente46', x: (x + 31) / 16, y: y / 16, dir: 'down', fixed: false, looks: ['down', 'down', 'left'], zaehltNicht: true }; const { npc, it } = scene.buildNpc(def, { act: T.hAct, onUse: (t, done) => this.sprechen(done) }); if (scene.player && scene.sceneKey === 'gebiet') scene.colliders.push(scene.physics.add.collider(scene.player, npc.sprite)); w.setInteractive(); w.on('pointerdown', () => scene.tapTo(it)); Object.assign(scene.haendler46, { w, wand, npc, it });
  },
  weg(scene) { const h = scene.haendler46; if (!h || !h.w) return; h.w.destroy(); if (h.wand && h.wand.body) h.wand.body.enable = false; h.npc.sprite.destroy(); if (h.npc.shadow) h.npc.shadow.destroy(); scene.npcs = scene.npcs.filter(n => n !== h.npc); scene.interactables = scene.interactables.filter(i => i !== h.it); scene.haendler46 = null; },
  sprechen(done) { const v = V.d(), erst = !v.vicente; v.vicente = true; LX.UI.openDialog(T.hName, (erst ? T.hGruss : T.hKurz).map(s => tx(s)), k => { done(); if (k) this.oeffnen(); }, 'vicente46'); },
  html(msg, ok) { const h = this.stand(), f = SP().fortuna(), max = ((G().raw && G().raw.kampfItems) || {}).maxImBesitz || 5, pl = this.angebot(), alles = pl.every(p => h.gekauft.includes(p.id));
    return `<div class="panel wide px hv46"><div class="dj-head"><h2>${T.hTitel}</h2><span class="dj-serie">${f} Fortuna</span></div><p class="sub">${esc(alles ? tx(T.hLeer) : T.hSub)}</p><p class="az-msg ${ok ? 'ok' : 'no'}" aria-live="polite">${msg ? LX.richText(msg) : ''}</p>${pl.map(p => { const g = G().get(p.id), k = h.gekauft.includes(p.id), voll = g && g.art !== 'kleidung' && INV().anzahl(g.id) >= max || (g && g.art === 'kleidung' && INV().hat(g.id)), es = g ? g.es : T.kartenName, de = g ? g.de : T.kartenDe;
      return `<div class="wrow iv">${g ? `<img class="iv-ic" alt="" src="${A.itemIconUrl(g.id, 3)}">` : '<i class="iv-ic hv46-k"></i>'}<div class="iv-t"><b lang="es">${esc(es)}</b><small>${esc(de)}${p.statt ? ' · ' + esc(tx(T.statt, { n: p.statt })) : ''}</small></div><button class="btn small primary" data-v46="k:${esc(p.id)}"${k || voll || f < p.preis ? ' disabled' : ''}>${esc(k ? T.hat : voll ? T.voll : tx(T.kaufen, { n: p.preis }))}</button></div>`; }).join('')}</div>`; },
  oeffnen() { const kn = [['zu', 'Schließen', true]], neu = (m, ok) => V.male({ html: this.html(m, ok), knoepfe: kn }); V.zeige({ name: T.hTitel, klasse: 'v46-hv', html: this.html(), knoepfe: kn, bei: a => { if (a.slice(0, 2) !== 'k:') return; const id = a.slice(2), p = this.angebot().find(x => x.id === id), h = this.stand(); if (!p || h.gekauft.includes(id)) return; if (!SP().fortunaAusgeben(p.preis, 'kauf', 'haendler', { item: id })) { neu(T.zuWenig, false); return; } h.gekauft.push(id);
      if (id === 'karte') { SP().speichern(); V.zu(); setTimeout(() => LX.Postkarten46.geben(null, true), 100); return; } const g = G().get(id); INV().dazu(id, 1); LX.UI.bumpInvBtn(); LX.Speech.speak(g.es); V.klang(V.KL.kiste); neu(tx(T.danke, { item: '[[' + g.es + ']]' }), true); } }); }
};
// Anschlagtafel verrät den Ort des Tages
if (V.an('haendler')) V.sicher('Tafel', () => { const Q = LX.Content.requisiten.tablon, alt = Q.pages; Object.defineProperty(Q, 'pages', { configurable: true, enumerable: true, get: () => { try { if (SP().daten && SP().flag('tutorialFertig')) { const z = tx(T.tafel, { ort: V.ortName(HV.ort()) }); return alt.flatMap(a => [z, a]); } } catch (e) {} return alt; } }); });

/* ---------- Wächter: neuer Ort betreten? ---------- */
const im = LX.Szenen.MapScene.prototype.initMap; LX.Szenen.MapScene.prototype.initMap = function () { this.schatz46 = false; this.haendler46 = null; return im.apply(this, arguments); };   // Szenen-Objekte werden wiederverwendet
let letzte = null;
function ankunft(scene) {
  const id = V.ort(scene), v = V.d(); if (V.an('haendler')) V.sicher('Händler', () => { if (scene.haendler46 && scene.haendler46.tag !== V.tag()) HV.weg(scene); if (!scene.haendler46 && SP().flag('tutorialFertig') && HV.ort() === id) HV.baue(scene); });
  if (V.aus('schatz') || !SP().flag('tutorialFertig') || scene.sceneKey === 'room' || scene.schatz46) return; const C = V.cfg('schatz'); if (Date.now() - (v.schatzAm || 0) < C.pauseMin * 60000 || Date.now() - (v.schatzWurf || 0) < 45000) return; v.schatzWurf = Date.now(); const f = v.schaetze ? 1 : 3;   // der erste Schatz kommt etwas eher
  V.sicher('Schatz', () => { if (V.zufall() < C.kisteChance * f) scene.schatz46 = kiste(scene); if (!scene.schatz46 && V.zufall() < C.buschChance * f) scene.schatz46 = busch(scene); });
}
LX.Schatz46.ankunft = ankunft;
setInterval(() => { const a = LX.Game && LX.Game.active; if (!a || !a.player || !a.sceneKey || !SP().daten || (LX.Battle && LX.Battle.active) || a.transitioning) return; const key = a.sceneKey + ':' + V.ort(a), p = a.player; if (letzte && letzte.key === key && letzte.p === p) return; letzte = { key, p }; ankunft(a); }, 600);
})();
