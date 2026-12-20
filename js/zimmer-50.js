/* =====================================================================
   lexiGÓ 5.0 – Mein Zimmer: Kern (LX.Zimmer50)
   Der Dachboden der Casa (la buhardilla) ist das eigene Zimmer. Hinauf über die Leiter im Flur oben.
   Möbel kauft man im Katalog für Fortuna, stellt sie auf, verschiebt, dreht und lagert sie ein (js/zimmer-edit-50.js).
   Jedes Möbel ist ein spanisches Wort. Gemütlichkeit gibt Sterne (1–5) mit Belohnungen.
   Spielstand: daten.v50.zimmer = { offen, moebel: [{ u, id, x, y, f }], lager: { id: n }, tapete, boden, tapeten: [], boeden: [], belohnt: [], gaeste }
   Raster: Kacheln (16 px). Boden-Möbel und Teppiche: x, y = linke obere Kachel; Wand: x = linke Kachel.
   Schalter: #aus-zimmer
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, ZD = LX.Zimmer50Daten, ZG = LX.Zimmer50Grafik, C = LX.Content, SZ = LX.Szenen;
if (!V50 || !ZD || !ZG || !C || !C.rooms || !SZ || V50.aus('zimmer') || !C.rooms.casa_arriba) return;
const ID = 'casa_mio', W = 20, H = 13, WALL = 4, EX = 10, T = 16, tp = v => v * T;
const esc = V50.esc, SP = () => LX.Spielstand;

/* ---------- Raum ---------- */
C.rooms[ID] = {
  u2: true, u2stil: 'zimmer50', zimmer50: true, abschnitt: 'b1_u2_b', name: 'Casa de {name} · Mein Zimmer (la buhardilla)', w: W, h: H, wall: WALL, floor: 'wood', wand: '#b88654',
  spawn: { x: EX, y: 11.7, dir: 'up' }, spawns: { leiter: { x: EX, y: 11.7, dir: 'up' } },
  exit: { x: EX, name: 'Leiter hinunter', ziel: { szene: 'room', id: 'casa_arriba', spawn: 'leiter' } },
  objects: [], npcs: [], u2leben: [{ k: 'staub', r: [8.6, 4.4, 4, 4], n: 7 }]
};
// Leiter im Flur oben: fest an der linken Wand neben der Tür „TOMI+P“, mit Luke unter der Decke
const LP = { x: 1.35, y: 4.4 };
C.returns = C.returns || {}; C.returns[ID] = { x: LP.x, y: 5.6, dir: 'down', name: 'Mein Zimmer' };
LX.OBJ_TYPES.z50leiter = { tex: 'z50-leiter', coll: [-9, -3, 18, 3] };
{ const R = C.rooms.casa_arriba;
  R.objects.push({ k: 'z50leiter', x: LP.x, y: LP.y, talk: { name: 'Leiter zum Dachboden', at: [LP.x, 5.05], r: 24, bubble: [LP.x, 1.7], pages: ['Eine Leiter führt durch eine Luke nach oben. Von dort scheint warmes Licht herunter.'] }, u2ziel: { szene: 'room', id: ID, spawn: 'leiter' }, u2act: 'Hinaufklettern', kein: true });
  R.spawns = Object.assign({}, R.spawns, { leiter: { x: LP.x, y: 5.6, dir: 'down' } });
  // Platz machen: Wandlampe und Kistenstapel (Versteck) ein Stück nach rechts
  (R.deko || []).forEach(d => { if (d.k === 'k29_wandlampe' && Math.abs(d.x - 2.1) < 0.05) d.x = 2.6; });
  (R.verstecke || []).forEach(v => { if (v.id === 'vs_casa_ogkisten') { v.x = 2.55; v.y = 6.1; } });
}
const rg = LX.Art.roomGround;
LX.Art.roomGround = function (R) { if (R && R.zimmer50) { const z = Z.d(); return ZG.dachboden(R, { tapete: z.tapete, boden: z.boden, zeit: LX.V48 ? LX.V48.tageszeit() : 'tag', regen: !!(LX.V48 && LX.V48.wetter() === 'regen') }); } return rg.apply(this, arguments); };
if (LX.U2 && LX.U2.vorher) { const v0 = LX.U2.vorher; LX.U2.vorher = function (scene, def) { const r = v0.apply(this, arguments); if (def === C.rooms.casa_arriba || def === C.rooms[ID]) V50.sicher('Leiter', () => ZG.leiter(scene)); return r; }; }

/* ---------- Daten ---------- */
const KAT_IDX = {}; ZD.liste.forEach(m => { KAT_IDX[m.id] = m; });
const Z = LX.Zimmer50 = {
  ID, W, H, WALL, EX, LEITER: LP,
  d() { return V50.d().zimmer; },
  offen() { return !!this.d().offen; },
  // erreichbar: die Casa wurde schon betreten (Unidad 2)
  erreichbar() { const f = (SP().daten && SP().daten.flags) || {}; return this.offen() || !!f.u2Gerufen || Object.keys(f).some(k => /^u2an_casa/.test(k)) || !!(LX.V48 && V50.sicher('Besucht', () => LX.V48.besucht()[2], false)); },
  def(id) {
    if (KAT_IDX[id]) return KAT_IDX[id];
    if (/^mon:/.test(id)) { const art = id.slice(4), m = LX.Lernstoff.monster(art); if (!m) return null;
      return { id, es: 'el peluche de ' + m.name, de: 'Plüsch-' + m.name, kat: 'monstruos', preis: ZD.MONSTER_PREIS, bild: id, fp: [1, 1], art: 'b', pkt: 8, tut: 'schlafen', sagt: 'Ein weiches Plüsch-' + m.name + '. Es sieht dich treu an.' }; }
    return null;
  },
  // alles, was der Katalog gerade anbietet (Plüschtiere nur für gefangene Monster, Belohnungen nur wenn freigeschaltet)
  katalog() {
    const team = (SP().daten && SP().daten.team) || [], arten = [...new Set(team.map(e => e.art))];
    return ZD.liste.filter(m => !m.nur).concat(arten.map(a => this.def('mon:' + a)).filter(Boolean));
  },
  belohnungen() { return ZD.liste.filter(m => m.nur && this.besitz(m.id) > 0); },
  lager(id) { return this.d().lager[id] || 0; },
  besitz(id) { return this.lager(id) + this.d().moebel.filter(m => m.id === id).length; },
  lagerListe() { const l = this.d().lager; return Object.keys(l).filter(id => l[id] > 0 && this.def(id)).map(id => ({ id, n: l[id], def: this.def(id) })); },
  lagerZahl() { return this.lagerListe().reduce((s, x) => s + x.n, 0); },
  kaufen(id) { const m = this.def(id); if (!m || m.nur) return false; if (!SP().fortunaAusgeben(m.preis, 'zimmer_kauf', 'zimmer', { moebel: id })) return false; this.dazu(id, 1); V50.klang('kauf'); return true; },
  dazu(id, n) { const l = this.d().lager; l[id] = (l[id] || 0) + (n || 1); V50.speichern(); },
  neuU: () => 'z' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  // Platz prüfen: Boden/Teppich in den Bodenkacheln, nicht vor der Luke (nur Boden-Möbel), keine Überschneidung mit gleicher Ebene
  passt(def, x, y, ohneU) {
    const [fw, fh] = def.fp, art = def.art;
    if (art === 'w') { if (x < 4 || x + fw > W - 4) return false; if (!(x + fw <= 9 || x >= 11)) return false; }
    else { if (x < 1 || x + fw > W - 1 || y < WALL || y + fh > H - 1) return false;
      if (art === 'b' && x < EX + 1 && x + fw > EX - 1 && y + fh > H - 3) return false; }
    return !this.d().moebel.some(m => { if (m.u === ohneU) return false; const d = this.def(m.id); if (!d || d.art !== art) return false;
      const [w2, h2] = d.fp; return art === 'w' ? (x < m.x + w2 && m.x < x + fw) : (x < m.x + w2 && m.x < x + fw && y < m.y + h2 && m.y < y + fh); });
  },
  freierPlatz(def, wunsch) {
    const kand = []; const [fw, fh] = def.fp;
    if (wunsch && this.passt(def, wunsch.x, wunsch.y)) return wunsch;
    if (def.art === 'w') { for (let x = 4; x <= W - 4 - fw; x++) kand.push({ x, y: 0 }); }
    else for (let y = WALL; y <= H - 1 - fh; y++) for (let x = 1; x <= W - 1 - fw; x++) kand.push({ x, y });
    const mx = W / 2 - fw / 2, my = def.art === 'w' ? 0 : WALL + 3;
    kand.sort((a, b) => Math.hypot(a.x - mx, (a.y - my) * 1.3) - Math.hypot(b.x - mx, (b.y - my) * 1.3));
    return kand.find(k => this.passt(def, k.x, k.y)) || null;
  },
  aufstellen(id, wunsch) {
    const def = this.def(id); if (!def || this.lager(id) < 1) return null; const pos = this.freierPlatz(def, wunsch); if (!pos) return null;
    const m = { u: this.neuU(), id, x: pos.x, y: pos.y, f: 0 }; this.d().moebel.push(m); this.d().lager[id]--; V50.speichern(); return m;
  },
  einlagern(u) { const z = this.d(), i = z.moebel.findIndex(m => m.u === u); if (i < 0) return; const m = z.moebel.splice(i, 1)[0]; this.dazu(m.id, 1); },
  bewegen(u, x, y) { const m = this.d().moebel.find(m => m.u === u); if (!m) return false; const def = this.def(m.id); if (!this.passt(def, x, y, u)) return false; m.x = x; m.y = y; V50.speichern(); return true; },
  spiegeln(u) { const m = this.d().moebel.find(m => m.u === u); if (m) { m.f = m.f ? 0 : 1; V50.speichern(); } },
  // Gemütlichkeit und Sterne
  wertung() {
    const z = this.d(), zahl = {}, kats = new Set(); let pkt = 0;
    z.moebel.forEach(m => { const d = this.def(m.id); if (!d) return; const n = zahl[m.id] = (zahl[m.id] || 0) + 1; pkt += n === 1 ? d.pkt : n === 2 ? d.pkt / 2 : 0; kats.add(d.kat); });
    if (z.tapete && z.tapete !== 'madera') pkt += 8; if (z.boden && z.boden !== 'madera') pkt += 8;
    pkt = Math.round(pkt); let sterne = 0; for (const s of ZD.STERNE) { if (pkt >= s.pkt && kats.size >= s.kat) sterne++; else break; }
    const naechster = ZD.STERNE[sterne] || null;
    return { pkt, kat: kats.size, sterne, naechster, fehltPkt: naechster ? Math.max(0, naechster.pkt - pkt) : 0, fehltKat: naechster ? Math.max(0, naechster.kat - kats.size) : 0 };
  },
  sterneHtml(n, gross) { let s = ''; for (let i = 0; i < 5; i++) s += `<i class="z50-stern${i < n ? ' an' : ''}${gross ? ' gross' : ''}"></i>`; return `<span class="z50-sterne" aria-label="${n} von 5 Sternen">${s}</span>`; },
  // neue Sterne belohnen (einmal je Stern), Feier mit Mamá
  pruefeSterne() {
    const z = this.d(), w = this.wertung(), neu = [];
    for (let i = 0; i < w.sterne; i++) if (!z.belohnt.includes(i)) { z.belohnt.push(i); neu.push(i); }
    if (!neu.length) return; V50.speichern();
    neu.forEach(i => { const L = ZD.STERNE[i].lohn || {}; if (L.fortuna) SP().fortunaPlus(L.fortuna, 'zimmer_stern', 'zimmer'); if (L.moebel) this.dazu(L.moebel, 1); });
    const i = neu[neu.length - 1], L = ZD.STERNE[i].lohn || {}, md = L.moebel && this.def(L.moebel);
    const S = ['¡Qué bonito!', '¡Muy bien!', '¡Fantástico!', '¡Increíble!', '¡Es el cuarto más bonito del mundo!'];
    V50.fenster({ name: 'Neuer Stern', klasse: 'v50-ov z50-feier', html: `<div class="z50-feier-k"><div class="z50-feier-s">${this.sterneHtml(i + 1, true)}</div><h2>${V50.es(S[i])}</h2>
      <p>Mamá schaut herein und staunt: „Dein Zimmer hat jetzt <b>${i + 1} ${i ? 'Sterne' : 'Stern'}</b>!“</p>
      <p class="z50-lohn">Belohnung: <span class="v50-preis">${neu.reduce((s, k) => s + ((ZD.STERNE[k].lohn || {}).fortuna || 0), 0)}</span>${md ? ` und ${V50.es(md.es)} (${esc(md.de)}) im Lager` : ''}</p></div>`,
      knoepfe: [['zu', '¡Gracias!', true]], auf: el => V50.funken(el.querySelector('.z50-feier-s'), 'konfetti', 24) });
  },

  /* ---------- im Raum bauen (Spiel- und Einrichtmodus) ---------- */
  bauen(scene) {
    const S = scene.z50 = scene.z50 || { teile: [], zonen: [], its: [], anim: [] };
    this.abbauen(scene);
    const z = this.d();
    z.moebel.forEach(m => V50.sicher('Möbel ' + m.id, () => this.teil(scene, m)));
    if (Z.Monster && Z.Monster.bauen) V50.sicher('Gäste', () => Z.Monster.bauen(scene));
    return S;
  },
  abbauen(scene) {
    const S = scene.z50; if (!S) return;
    S.teile.forEach(t => { if (t.s && t.s.active) t.s.destroy(); if (t.extra) t.extra.forEach(e => e.active && e.destroy()); });
    S.zonen.forEach(zn => { const i = scene.walls.indexOf(zn); if (i >= 0) scene.walls.splice(i, 1); zn.destroy(); });
    S.its.forEach(it => { const i = scene.interactables.indexOf(it); if (i >= 0) scene.interactables.splice(i, 1); });
    S.teile = []; S.zonen = []; S.its = []; S.anim = [];
    if (Z.Monster && Z.Monster.abbauen) Z.Monster.abbauen(scene);
  },
  // Textur und Bild eines Möbels
  bildVon(scene, def) {
    const b = def.bild;
    if (/^mon:/.test(b)) return { key: ZG.pluesch(scene, b.slice(4)) };
    if (/^z50:/.test(b)) { const n = b.slice(4); if (n === 'pecera') return { key: ZG.textur(scene, 'pecera', (LX.Angeln50 && LX.Angeln50.glasFarben()) || []) }; return { key: ZG.textur(scene, n) }; }
    const [atlas, frame] = b.split(':'); if (scene.textures.exists(atlas)) return { key: atlas, frame };
    return { key: ZG.textur(scene, 'cajas') || 'misc', frame: undefined };
  },
  lage(def, x, y) {
    const [fw, fh] = def.fp;
    if (def.art === 'w') return { x: tp(x + fw / 2), y: tp(WALL) - 7, ox: 0.5, oy: 1, tiefe: 3 };
    if (def.art === 't') return { x: tp(x), y: tp(y), ox: 0, oy: 0, tiefe: 2 + y * 0.001 };
    return { x: tp(x + fw / 2), y: tp(y + fh) - 1, ox: 0.5, oy: 1, tiefe: tp(y + fh) - 1 };
  },
  teil(scene, m) {
    const S = scene.z50, def = this.def(m.id); if (!def) return null;
    const b = this.bildVon(scene, def), L = this.lage(def, m.x, m.y);
    const s = scene.add.image(L.x, L.y, b.key, b.frame).setOrigin(L.ox, L.oy).setDepth(L.tiefe).setFlipX(!!m.f);
    if (def.art === 't') s.setDisplaySize(def.fp[0] * T, def.fp[1] * T);
    const t = { m, def, s, extra: [] }; S.teile.push(t);
    if (def.anim) { const z50 = /^z50:/.test(def.bild); S.anim.push({ s, namen: def.anim, every: def.every || 600, z50, ph: Math.random() * 3 }); }
    if (def.art === 'b') { const [fw, fh] = def.fp; const zn = scene.add.zone(tp(m.x) + tp(fw) / 2, tp(m.y) + tp(fh) / 2 + 1, tp(fw) - 3, tp(fh) - 4); scene.physics.add.existing(zn, true); scene.walls.push(zn); S.zonen.push(zn); }
    if (def.art !== 't') {
      const it = { name: def.es, act: 'Ansehen', x: L.x, y: def.art === 'w' ? tp(WALL) + 8 : L.y + 5, r: def.art === 'w' ? 18 : 14 + def.fp[0] * 3, bx: L.x, by: L.y - Math.min(s.height, 40) - 2, onUse: (it2, done) => this.ansehen(scene, t, done), z50: t };
      scene.interactables.push(it); S.its.push(it);
    }
    return t;
  },
  ansehen(scene, t, done) {
    const def = t.def, w = def.wort && LX.Lernstoff.wort(def.wort);
    const zeile = w ? `{{${def.wort}}} – ${def.de.replace(/ \(.*\)$/, '')}.` : `[[${def.es}]] – ${def.de.replace(/ \(.*\)$/, '')}.`;
    const seiten = [zeile]; if (def.sagt) seiten.push(V50.tx(def.sagt, { name: LX.State && LX.State.name })); else if (def.tut === 'schlafen') seiten.push('Sieht gemütlich aus. Deine Monster mögen das.');
    if (def.art !== 'w' && scene.hop && !t.s._wackelt && def.fp[0] === 1) scene.wackel(t.s);
    V50.sag(def.es);
    LX.UI.openDialog(def.es, seiten, done);
  },
  // Bodenstück (Tapete/Boden) sofort neu zeichnen
  bodenNeu(scene) {
    if (!scene || scene.roomId !== ID) return; const R = C.rooms[ID], z = this.d();
    const key = 'z50-raum-' + Date.now().toString(36); scene.textures.addCanvas(key, ZG.dachboden(R, { tapete: z.tapete, boden: z.boden, zeit: LX.V48 ? LX.V48.tageszeit() : 'tag', regen: !!(LX.V48 && LX.V48.wetter() === 'regen') }));
    const img = scene.z50 && scene.z50.boden; if (img) { const alt = img.texture.key; img.setTexture(key); if (/^z50-raum-/.test(alt)) scene.textures.remove(alt); }
  },
  inRaum() { const a = V50.szene(); return !!(a && a.sceneKey === 'room' && a.roomId === ID); },
  szene() { return this.inRaum() ? V50.szene() : null; }
};

/* ---------- Szenen-Haken ---------- */
const RP = SZ.RoomScene.prototype, cr = RP.create;
RP.create = function (d) {
  this.z50 = null;
  if (d && d.room === ID && this.textures.exists('room-' + ID)) this.textures.remove('room-' + ID);   // Tapete, Boden und Himmel immer frisch
  const r = cr.apply(this, arguments);
  if (this.roomId === ID) V50.sicher('Mein Zimmer', () => {
    const z = Z.d();
    this.z50 = { teile: [], zonen: [], its: [], anim: [], boden: this.children.list.find(o => o.texture && o.texture.key === 'room-' + ID) };
    if (!z.offen) { z.offen = new Date().toISOString(); ZD.START.forEach(([id, x, y, f]) => { const def = Z.def(id); if (def && Z.passt(def, x, def.art === 'w' ? 0 : y)) z.moebel.push({ u: Z.neuU(), id, x, y: def.art === 'w' ? 0 : y, f: f ? 1 : 0 }); }); V50.speichern(); this.z50.ersterBesuch = true; }
    Z.bauen(this);
    if (this.z50.ersterBesuch) { this.cutscene = true; this.time.delayedCall(650, () => LX.UI.openDialog('Ein Zettel von Mamá', ['Auf dem Bett liegt ein Zettel: „[[¡Sorpresa!]] Das ist ab heute dein Zimmer – [[la buhardilla]], der Dachboden.', 'Richte es ein, wie du willst! Neue Möbel bekommst du im Katalog.' + (LX.Dach501 ? ' Im Lager wartet schon ein Karton mit ersten Sachen.' : '') + ' Jedes Möbelstück ist ein spanisches Wort. [[Besos]], Mamá.“'], () => { this.cutscene = false; Z.hud(); if (LX.Tutorial50) LX.Tutorial50.ausloesen('zimmer'); })); }
    else if (LX.Tutorial50) this.time.delayedCall(900, () => { LX.Tutorial50.ausloesen('zimmer'); LX.Tutorial50.ausloesen('gaeste'); });
  });
  Z.hud();
  return r;
};
const up = RP.update;
RP.update = function (time, dt) {
  up.apply(this, arguments);
  const S = this.roomId === ID && this.z50; if (!S) return;
  for (const a of S.anim) { const f = Math.floor(time / a.every + a.ph) % a.namen.length; if (a.f === f || !a.s.active) continue; a.f = f; if (a.z50) a.s.setTexture(ZG.textur(this, a.namen[f])); else a.s.setFrame(a.namen[f]); }
  if (Z.Monster && Z.Monster.update) Z.Monster.update(this, time, dt);
};

/* ---------- Knopf „Einrichten“ unten in der Mitte (nur im eigenen Zimmer) ---------- */
const ICON = V50.svg(['......##........', '.....#yy#.......', '....#yyyy#......', '.....#yy#.#.....', '......##.#o#....', '........#ooo#...', '.......#ooo#....', '......#ooo#.....', '.....#ooo#......', '....#bbb#.......', '...#bbb#........', '..#bbb#.........', '.#bbb#..........', '.###............'], { '#': '#1b1c20', y: '#ffc93c', o: '#d4603a', b: '#9a6438' });
let knopf = null;
Z.hud = function () {
  if (!knopf) { knopf = document.createElement('button'); knopf.className = 'btn z50-hudknopf'; knopf.type = 'button'; knopf.hidden = true; knopf.innerHTML = ICON + '<span>Einrichten</span>'; knopf.setAttribute('aria-label', 'Zimmer einrichten'); document.body.appendChild(knopf);
    knopf.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (LX.UI.isBlocking() || !Z.Edit) return; Z.Edit.start(); }); }
  const zeig = Z.inRaum() && LX.UI.screen === 'game' && !(Z.Edit && Z.Edit.an) && !(LX.Battle && LX.Battle.active);
  if (knopf.hidden === zeig) knopf.hidden = !zeig;
};
setInterval(() => V50.sicher('Zimmer-Knopf', Z.hud), 500);
})();
