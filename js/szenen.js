/* =====================================================================
   LX.World – Phaser-Szenen
   MapScene  gemeinsame Grundlage (Spielfigur, Kollision, NPCs, Interaktion)
   WorldScene  Hub-Map „Villapalabra“ (aus Version 1.1)
   RoomScene   Tutorial-Zwischenraum (Unidad 1 · ¡Acércate!): NPC-Gespräche, Holamander zähmen, leuchtende Tür
   GebietScene große Welt nach der Tür (Teilkarten, 1.4: Eingang vor der Schule mit Serpiente-Tutorial)
   BattleScene Kampfbühne (Animationen); Ablauf und Oberfläche in LX.Battle
   Neu in 1.4: Begleiter-Monster läuft in allen Szenen mit (MapScene.spawnBuddy/updateBuddy).
   Neu in 1.5: Übergänge zwischen Teilkarten und Räumen (goTo, portale, tueren), Schule als Dungeon (RoomScene mit
     Türen, Wandschmuck, Hof), Park mit Teich, Wildmonster-Verstecke (Büsche, Nischen, Baumstumpf) mit Wartezeit und
     Höchstzahl pro Besuch (lernlogik.wild), Wortzähler pro Raum oder Bereich, Trainer-NPCs („noch zu stark“).
   ===================================================================== */
(function () {
const C = LX.Content, T = C.map.tile, tp = v => v * T;

// Objekttypen: Grafik, Kollisionsrechteck(e) [dx, dy, w, h] relativ zur Unterkante-Mitte, Schattenbreite
const TYPES = {
  house: { tex: 'house', frame: o => o.v, coll: [-46, -52, 92, 50], sw: 50, rauch: true },
  dojo: { tex: 'dojo', coll: [-78, -66, 156, 64], sw: 84 },
  stall: { parts: [{ tex: 'stall', frame: o => o.v, dd: -22 }, { tex: 'stall', frame: o => o.v + 3, dd: 0 }], coll: [-30, -26, 60, 24], sw: 34 },
  fountain: { tex: 'fountain', frames: 3, every: 170, coll: [-22, -28, 44, 26], sw: 26 },
  gate: { tex: o => 'gate-' + o.v, frames: 4, every: 220, sw: 34,
    coll: o => o.open ? [[-31, -50, 15, 49], [16, -50, 15, 49]] : o.v === 'm1' ? [-32, -68, 64, 66] : [-32, -22, 64, 21] },
  tree: { tex: o => 'tree-' + (o.v || 'round'), coll: o => o.v === 'wald' ? [-6, -8, 12, 7] : [-5, -7, 10, 6], sway: true, sw: 13 },
  pinie: { tex: 'pinie', coll: [-4, -6, 8, 5], sway: true, sw: 22 },
  palme: { tex: 'palme', coll: [-3, -5, 6, 4], sway: true, sw: 10 },
  cypress: { tex: 'cypress', coll: [-4, -6, 8, 5], sway: true, sw: 7 },
  bush: { tex: 'bush', frame: o => o.v || 0, coll: [-6, -7, 12, 6], sw: 8 },
  bench: { parts: [{ tex: 'misc', frame: 'benchB', dd: -11 }, { tex: 'misc', frame: 'benchF', dd: 0 }], coll: [-15, -12, 30, 11], sw: 16 },
  lantern: { tex: 'misc', frame: 'lantern', coll: [-3, -4, 6, 3], sw: 4 },
  pot: { tex: 'misc', frame: 'pot', coll: [-5, -6, 10, 5], sw: 6 },
  fence: { tex: 'misc', frame: 'fence', coll: [-8, -5, 16, 4], sw: 0 },
  crate: { tex: 'misc', frame: 'crate', coll: [-7, -9, 14, 8], sw: 8 },
  barrel: { tex: 'misc', frame: 'barrel', coll: [-6, -9, 12, 8], sw: 7 },
  signpost: { tex: 'misc', frame: 'signpost', coll: [-3, -4, 6, 3], sw: 4 },
  marketsign: { tex: 'misc', frame: 'marketsign', coll: [-15, -4, 30, 3], sw: 12 },
  reeds: { tex: 'misc', frame: 'reeds', sw: 0 },
  rock: { tex: 'misc', frame: 'rock', coll: [-6, -5, 12, 4], sw: 0 },
  plant: { tex: 'roomobj', frame: 'plant', coll: [-6, -6, 12, 5] },
  table: { tex: 'roomobj', frame: 'table', coll: [-12, -10, 24, 9] },
  bed: { tex: 'roomobj', frame: 'bed', coll: [-16, -24, 32, 23] },
  coatrack: { tex: 'roomobj', frame: 'coatrack', coll: [-4, -4, 8, 3] },
  escuela: { tex: 'escuela', coll: [-84, -60, 168, 58], sw: 92 },
  // neu in 1.5: Schulmöbel (Atlas „schulobj“) und Baumstumpf (Versteck)
  desk: { tex: 'schulobj', frame: 'desk', coll: [-12, -9, 24, 8] },
  pult: { tex: 'schulobj', frame: 'pult', coll: [-16, -11, 32, 10] },
  shelf: { tex: 'schulobj', frame: 'shelf', coll: [-14, -10, 28, 9] },
  globe: { tex: 'schulobj', frame: 'globe', coll: [-6, -6, 12, 5] },
  locker: { tex: 'schulobj', frame: 'locker', coll: [-8, -9, 16, 8] },
  sofa: { tex: 'schulobj', frame: 'sofa', coll: [-16, -11, 32, 10] },
  coffee: { tex: 'schulobj', frame: 'coffee', coll: [-8, -8, 16, 7] },
  column: { tex: 'schulobj', frame: 'column', coll: [-5, -6, 10, 5] },
  bigtable: { tex: 'schulobj', frame: 'bigtable', coll: [-24, -16, 48, 15] },
  chair: { tex: 'schulobj', frame: 'chair', coll: [-5, -5, 10, 4] },
  vitrine: { tex: 'schulobj', frame: 'vitrine', coll: [-12, -9, 24, 8] },
  stumpf: { tex: 'schulobj', frame: 'stumpf', coll: [-8, -6, 16, 5], sw: 10 },
  arztschild: { tex: 'arztschild', coll: [-12, -4, 24, 3], sw: 12 }   // 1.8: Schild vor dem Consultorio
};
/* ---------- neu in 1.7: Requisiten (Atlas „deko“), Möbel (Atlas „moebel“), Hecken/Mauern/Zäune (Länge w in Kacheln) ---------- */
const DK = (frame, coll, sw, extra) => Object.assign({ tex: 'deko', frame, coll, sw: sw || 0 }, extra || {});
const MB = (frame, coll, extra) => Object.assign({ tex: 'moebel', frame, coll }, extra || {});
const ANI = (tex, a, b, every, coll, sw) => ({ tex, frame: a, frames: 2, names: [a, b], every, coll, sw: sw || 0 });
Object.assign(TYPES, {
  amphore: DK('amphore', [-5, -5, 10, 4], 6), blautopf: DK('blautopf', [-5, -5, 10, 4], 6), agave: DK('agave', [-7, -5, 14, 4], 8),
  brunnen: DK('brunnen', [-12, -10, 24, 9], 14), waesche: ANI('deko', 'waesche0', 'waesche1', 520, [[-24, -4, 4, 3], [20, -4, 4, 3]]),
  rad: DK('rad', [-8, -4, 16, 3], 8), radstaender: DK('radstaender', [-19, -5, 38, 4], 18), briefkasten: DK('briefkasten', [-3, -3, 6, 2], 4),
  karren: DK('karren', [-15, -8, 30, 7], 16), holz: DK('holz', [-12, -6, 24, 5], 12), pilze: DK('pilze', null), fels: DK('fels', [-9, -7, 18, 6], 10),
  steine: DK('steine', null), steinlaterne: DK('steinlaterne', [-5, -4, 10, 3], 6), sonne: ANI('deko', 'sonne0', 'sonne1', 760, [-6, -4, 12, 3], 6),
  tablon: DK('tablon', [-12, -4, 24, 3], 10), muell: DK('muell', [-4, -4, 8, 3], 5), trog: DK('trog', [-12, -6, 24, 5], 12),
  hornacina: DK('hornacina', [-7, -5, 14, 4], 8), vogelbad: DK('vogelbad', [-5, -4, 10, 3], 6), decke: DK('decke', null, 0, { flach: true }),
  schirm: DK('schirm', [-12, -10, 24, 9], 14), kisten: DK('kisten', [-8, -8, 16, 7], 9), pflanzkasten: DK('pflanzkasten', [-16, -6, 32, 5], 16),
  kaktus: DK('kaktus', [-4, -4, 8, 3], 5), baumstamm: DK('baumstamm', [-14, -6, 28, 5], 14), trinkbrunnen: DK('trinkbrunnen', [-4, -3, 8, 2], 4),
  korb: DK('korb', null), kanne: DK('kanne', null), schild: DK('schild', [-3, -3, 6, 2], 4), boot: DK('boot', null, 0, { flach: true }),
  heuballen: DK('heuballen', [-8, -6, 16, 5], 9), bienen: DK('bienen', [-6, -4, 12, 3], 6), laterne2: DK('laterne2', [-3, -4, 6, 3], 4),
  regal2: MB('regal2', [-15, -10, 30, 9]), schrank: MB('schrank', [-13, -10, 26, 9]), kommode: MB('kommode', [-16, -9, 32, 8]), sessel: MB('sessel', [-8, -8, 16, 7]),
  stehlampe: MB('stehlampe', [-4, -3, 8, 2]), kuebelpalme: MB('kuebelpalme', [-5, -5, 10, 4]), pflanze2: MB('pflanze2', [-5, -5, 10, 4]), beistell: MB('beistell', [-5, -4, 10, 3]),
  truhe: MB('truhe', [-10, -8, 20, 7]), hocker: MB('hocker', [-5, -4, 10, 3]), klavier: MB('klavier', [-16, -10, 32, 9]), standuhr: MB('standuhr', [-6, -5, 12, 4]),
  schirmstaender: MB('schirmstaender', [-4, -3, 8, 2]), rucksack: MB('rucksack', null), papierkorb: MB('papierkorb', [-4, -3, 8, 2]), wasserspender: MB('wasserspender', [-5, -4, 10, 3]),
  kopierer: MB('kopierer', [-12, -8, 24, 7]), aktenschrank: MB('aktenschrank', [-7, -5, 14, 4]), garderobe: MB('garderobe', [-15, -6, 30, 5]), tischrund: MB('tischrund', [-11, -8, 22, 7]),
  buecher: MB('buecher', null), ballkorb: MB('ballkorb', [-8, -6, 16, 5]), aquarium: ANI('moebel', 'aquarium0', 'aquarium1', 620, [-12, -9, 24, 8]), sofa2: MB('sofa2', [-16, -11, 32, 10]),
  kamin: ANI('moebel', 'kamin0', 'kamin1', 240, [-17, -12, 34, 11]), nachttisch: MB('nachttisch', [-6, -5, 12, 4]), staffelei: MB('staffelei', [-7, -4, 14, 3]),
  computer: MB('computer', [-12, -8, 24, 7]), tisch2: MB('tisch2', [-14, -9, 28, 8]), kisten2: MB('kisten2', [-8, -7, 16, 6]),
  hecke: { strip: 'hecke', coll: o => [-o.w * 8, -9, o.w * 16, 8] }, mauer: { strip: 'mauer', coll: o => [-o.w * 8, -8, o.w * 16, 7] },
  zaunw: { strip: 'zaunw', coll: o => [-o.w * 8, -5, o.w * 16, 4] }, zaunh: { strip: 'zaunh', coll: o => [-o.w * 8, -5, o.w * 16, 4] }, eisen: { strip: 'eisen', coll: o => [-o.w * 8, -5, o.w * 16, 4] }
});
// 2.0: Erweiterungen (Unidad 2) können eigene Objekttypen beisteuern; Tests lesen die Typen
if (LX.TYPES_EXTRA) Object.assign(TYPES, LX.TYPES_EXTRA);
LX.OBJ_TYPES = TYPES;
const val = (v, o) => typeof v === 'function' ? v(o) : v;
const posOf = o => ({ x: o.px != null ? o.px : tp(o.x), y: o.py != null ? o.py : tp(o.y) });
const dirTo = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');

// Waldrand rund um die Hub-Map (Lücken vor den Toren)
function borderTrees() {
  const W = C.map.w * T, H = C.map.h * T, out = [], R = LX.Art.rng(77), kinds = ['wald', 'wald', 'round', 'wald', 'olive'];
  const gates = C.objects.filter(o => o.k === 'gate').map(posOf);
  const add = (x, y) => { if (gates.some(g => Math.abs(g.x - x) < 40 && y > g.y - 50 && y < g.y + 30)) return; out.push({ k: 'tree', v: kinds[Math.floor(R() * kinds.length)], px: Math.round(x), py: Math.round(y) }); };
  for (let x = -4; x < W + 16; x += 21) { add(x + R() * 6, 24 + R() * 4); add(x + 10 + R() * 6, 48 + R() * 4); add(x + R() * 6, 72 + R() * 4); add(x + R() * 6, H - 22 + R() * 4); add(x + 10 + R() * 6, H + 2); }
  for (let y = 92; y < H - 30; y += 21) { add(6 + R() * 4, y + R() * 5); add(26 + R() * 4, y + 10 + R() * 5); add(W - 6 - R() * 4, y + R() * 5); add(W - 26 - R() * 4, y + 10 + R() * 5); }
  return out;
}

/* ===================== Gemeinsame Grundlage ===================== */
class MapScene extends Phaser.Scene {
  initMap(W, H) {
    this.W = W; this.H = H;
    this.walls = []; this.trees = []; this.animated = []; this.interactables = []; this.npcs = []; this.npcBodies = []; this.colliders = [];
    this.target = null; this.swayTimer = 0; this.transitioning = false; this.player = null; this.buddy = null; this.cutscene = false; this.byId = {}; this.npcDefs = this.npcDefs || []; this.wild = null;
    this.besuch = {}; this.besetzung = {}; this.verstecke = []; this.raschelTimer = 1500; this.zTimer = 0; this.versteckKampf = null;   // pro Besuch (neu bei jedem Betreten)
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.bubble = this.add.image(0, 0, 'misc', 'bubble').setOrigin(0.5, 1).setDepth(9500).setVisible(false);
    this.physics.world.setBounds(0, 0, W, H);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
    this.onResize(this.scale.gameSize);
  }
  zoomFor(w, h) { return Math.max(2, Math.floor(Math.min(w / 300, h / 200))); }
  onResize(gs) { const cam = this.cameras.main; cam.setSize(gs.width, gs.height); cam.setZoom(this.zoomFor(gs.width, gs.height)); }

  addWall(x, y, w, h) { const z = this.add.zone(x + w / 2, y + h / 2, w, h); this.physics.add.existing(z, true); this.walls.push(z); }
  buildObject(o) {
    const ty = TYPES[o.k]; if (!ty) return;
    const { x, y } = posOf(o), rx = Math.round(x), ry = Math.round(y);
    const parts = ty.parts || [{ tex: ty.strip ? LX.Art.stripKey(this, ty.strip, o.w || 1) : ty.tex, frame: ty.frame, dd: 0 }];
    parts.forEach(pt => {
      const img = this.lastImg = this.add.image(rx, ry, val(pt.tex, o) || 'misc', pt.frame != null ? val(pt.frame, o) : undefined).setOrigin(0.5, 1).setDepth(ty.flach ? 2 + y * 0.0001 : y + pt.dd);
      if (ty.sway) { img._f = 0; this.trees.push(img); }
      if (ty.frames) this.animated.push({ img, n: ty.frames, names: ty.names, every: ty.every, phase: Math.random() * 10, f: 0 });
    });
    // 1.7: Rauch aus dem Kamin (Häuser)
    if (ty.rauch && o.rauch !== false) { const kx = ((o.v || 0) % 2 ? 16 : 70) + 5 - 48, s = this.add.sprite(rx + kx, ry - 111, 'rauch', 0).setOrigin(0.5, 1).setDepth(y + 1).setAlpha(0.85); s.play('rauch'); s.anims.timeScale = 0.8 + ((o.v || 0) % 3) * 0.15; }
    const coll = val(ty.coll, o);
    if (coll) (Array.isArray(coll[0]) ? coll : [coll]).forEach(([dx, dy, w, h]) => { this.addWall(x + dx, y + dy, w, h);
      // 2.9: wandnahe Möbel – keine Ritze dahinter, durch die man rutschen kann
      if (this.WALLPX && this.sceneKey === 'room' && y - this.WALLPX > 4 && y - this.WALLPX <= 28) this.addWall(x + dx, this.WALLPX, w, y - this.WALLPX - 1); });
    if (o.talk) { const t = o.talk, it = { name: t.name, pages: t.pages, act: t.act, x: tp(t.at[0]), y: tp(t.at[1]), r: t.r || 20, bx: tp(t.bubble[0]), by: tp(t.bubble[1]), o };
      if (o.rast) it.onUse = (x, done) => this.rasten(t, done);
      // Tür in einen Raum oder ein anderes Gebiet (Schule): erst nach dem Tutorial
      if (o.ziel) it.onUse = (x, done) => { if (!LX.Spielstand.flag('tutorialFertig')) { LX.UI.openDialog(t.name, t.pages, done); return; } done(); this.goTo(o.ziel); };
      this.interactables.push(it); if (this.quellen) this.addQuelle(o.x, o.y, t.pages); }
    // jeder Busch reagiert (Stilbrief 3): Rascheln und ein kurzer Text; Verstecke haben eigene Logik
    else if (o.k === 'bush' && this.buschInteraktiv && !o.kein) {
      const B = C.versteck.busch, img = this.lastImg, it = { name: B.name, act: B.act, x, y: y + 4, r: 16, bx: x, by: y - 16,
        onUse: (t, done) => { this.wackel(img); if (o.fund && LX.Inventar.findbar(o.fund)) { LX.Inventar.finden(o.fund, B.name, done); return; } LX.UI.openDialog(B.name, [B.leer[Math.floor(LX.Art.hash(o.x * 7, o.y * 3, 5) * B.leer.length)]], done); } };
      this.interactables.push(it); img.setInteractive(); img.on('pointerdown', () => this.tapTo(it));
    }
    // 1.7: Requisiten reagieren (Stilbrief 3): kurzer Text, manche wackeln; Texte in LX.Content.requisiten
    else if (!o.kein && !o.still && C.requisiten && C.requisiten[o.k]) {
      const Q = C.requisiten[o.k], img = this.lastImg, h = Math.min(img.height || 16, 44); let n = Math.floor(LX.Art.hash(rx, ry, 7) * Q.pages.length);
      const it = { name: Q.name, act: Q.act || 'Ansehen', x, y: y + 4, r: Q.r || 16, bx: x, by: y - h - 2,
        onUse: (t, done) => { if (Q.wackel) this.wackel(img); if (o.fund && LX.Inventar.findbar(o.fund)) { LX.Inventar.finden(o.fund, Q.name, done); return; } const pg = Q.pages[n++ % Q.pages.length]; LX.UI.openDialog(Q.name, [pg], done); } };
      this.interactables.push(it); img.setInteractive(); img.on('pointerdown', () => this.tapTo(it));
    }
  }
  // NPC: Person aus den Content-Daten; extra = zusätzliche Felder für das Interaktionsobjekt
  buildNpc(n, extra) {
    const x = tp(n.x), y = tp(n.y), cat = n.look === 'cat', key = 'chr-' + n.look;
    const s = n.noBody ? this.add.sprite(x, y, key, 0) : this.physics.add.sprite(x, y, key, 0);
    s.setOrigin(0.5, 1).setDepth(y);
    if (!n.noBody) { s.body.setSize(cat ? 10 : 12, 5, false); s.body.setOffset(cat ? 3 : 2, cat ? 9 : 19); s.body.setImmovable(true); s.body.pushable = false; this.npcBodies.push(s); }
    const shadow = n.noShadow ? null : this.add.image(x, y - 1, 'misc', 'shadow').setDepth(1);
    const npc = { def: n, sprite: s, shadow, cat, dir: n.dir || 'down', hdir: n.dir === 'right' ? 'right' : 'left', path: n.path ? n.path.map(([a, b]) => ({ x: tp(a), y: tp(b) })) : null, wp: 1, wait: 0, talking: false, look: 1500 + Math.random() * 3000 };
    this.npcs.push(npc);
    const it = Object.assign({ name: n.name, pages: n.pages, npc, r: (n.talk && n.talk.r) || 22 }, extra || {});
    // Trainer-NPCs (1.5): stehen als Figuren da und sind „noch zu stark“ – Kämpfe kommen mit dem Spielerlevel (Phase 5)
    // Ärztin (1.8): Herz über dem Kopf, Gespräch und danach das Heil-Fenster (LX.Arzt)
    if (n.arzt) { it.act = C.arzt.act; it.onUse = (t, done) => LX.Arzt.sprechen(n, done);
      npc.icon = this.add.image(x, y - 27, 'emote', 'herz').setOrigin(0.5, 1).setDepth(9400);
      this.tweens.add({ targets: npc.icon, y: y - 30, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
    // Mercado (1.8.1): nach dem Gespräch öffnet sich der Shop
    if (n.shop) it.onUse = (t, done) => LX.Shop.sprechen(n, done);
    // Trainer (1.8.1): Texte je nach Spielerlevel; die Kämpfe selbst kommen später
    if (n.trainer) { it.act = 'Herausfordern'; it.onUse = (t, done) => { this.emote(s, C.trainer.emote, 1400); this.hop(s);
      if (LX.Trainer && LX.Trainer.bereit(n)) { LX.Trainer.herausfordern(this, n, s, done); return; }   // 2.5: nach der Freischaltung Teamkampf
      LX.UI.openDialog(n.name, LX.Spieler.trainerSeiten(), done, n.look); }; }
    if (this.quellen && !n.zaehltNicht && !n.trainer) this.addQuelle(n.x, n.y, n.dialog ? this.dialogTexte(n.dialog) : (n.pages || []));
    if (n.talk) { it.fixedPoint = true; it.x = tp(n.talk.at[0]); it.y = tp(n.talk.at[1]); }
    // 1.9: Auftraggeber – erst das normale Gespräch (Wörter), danach der Auftrag; Zeichen „!“/„?“ über dem Kopf
    const q = LX.Quests && LX.Quests.fuerNpc(n.id, this.ortKey());
    if (q) { npc.quest = q; const base = it.onUse;
      // 3.2: ein Auftraggeber kann mehrere Aufträge nacheinander haben – der aktuelle wird erst beim Ansprechen bestimmt
      it.onUse = (t, done) => { const q = LX.Quests.fuerNpc(n.id, this.ortKey()), d = n.dialog && LX.Dialoge[n.dialog], weiter = () => LX.Quests.sprechen(q, n, () => { done(); this.updateQuestIcons(); });
        if (base && d && !LX.Spielstand.dialogFertig(n.dialog) && LX.Quests.status(q.id) !== 'erledigt') base(t, () => { done(); weiter(); }); else weiter(); };
      npc.qicon = this.add.image(x, y - 27, 'emote', 'ausruf').setOrigin(0.5, 1).setDepth(9400).setVisible(false); this.updateQuestIcons(); }
    // 3.2: Besuchsaufträge – nach jedem Gespräch mit einer Person prüfen, ob ein Auftrag sie braucht
    if (it.onUse && LX.Quests && LX.Quests.gesprochen) { const o2 = it.onUse; it.onUse = (t, done) => o2(t, () => { done(); LX.Quests.gesprochen(n.id, this); }); }
    this.interactables.push(it);
    this.playNpc(npc, false);
    s.setInteractive({ useHandCursor: true }); s.on('pointerdown', () => this.tapTo(it));   // antippen: hinlaufen und ansprechen
    return { npc, it };
  }

  ortKey() { return this.ortId ? this.ortId() : this.sceneKey; }
  updateQuestIcons() { for (const n of this.npcs) if (n.qicon) { n.quest = LX.Quests.fuerNpc(n.def.id, this.ortKey()) || n.quest; const m = LX.Quests.marker(n.quest); n.qicon.setVisible(!!m); if (m) n.qicon.setFrame(m); } }
  /* ---------- Spielfigur ---------- */
  spawnPlayer(x, y, dir) {
    this.removePlayer();
    const figur = LX.State.figur; this.look = this.outfitLook(); this.dir = dir || 'down';
    const p = this.physics.add.sprite(x, y, 'chr-' + this.look, 0).setOrigin(0.5, 1);
    p.body.setSize(10, 6, false); p.body.setOffset(3, 18); p.setCollideWorldBounds(true);
    this.colliders = [this.physics.add.collider(p, this.walls), this.physics.add.collider(p, this.npcBodies)];
    this.pshadow = this.add.image(p.x, p.y - 1, 'misc', 'shadow').setDepth(1);
    this.player = p; p.anims.play(`${figur}-idle-${this.dir}`);
    return p;
  }
  // 1.8.1: Figur mit Kleidung aus dem Mercado (eigene Textur je Outfit)
  outfitLook() { return LX.Art.outfitKey(this, LX.State.figur, (LX.Spielstand.daten || {}).outfit, id => LX.Gegenstaende.get(id)); }
  refreshLook() { const p = this.player; if (!p) return; this.look = this.outfitLook(); p.setTexture('chr-' + this.look, 0); p.anims.play(`${this.look}-idle-${this.dir}`, true); }
  removePlayer() {
    this.colliders.forEach(c => c.destroy()); this.colliders = []; this.removeBuddy();
    if (this.player) { this.player.destroy(); this.pshadow.destroy(); this.player = null; }
    this.target = null; if (this.bubble) this.bubble.setVisible(false);
  }
  stepPlayer() {
    const p = this.player, blocking = LX.UI.isBlocking() || this.transitioning || this.cutscene;
    let v = blocking ? { x: 0, y: 0 } : LX.Input.vector(this.keys);
    if (v.x || v.y || blocking) this.autoTarget = null;
    else if (this.autoTarget) {
      const it = this.autoTarget, q = this.pointOf(it), dx = q.x - p.x, dy = q.y - (p.y - 3), d = Math.hypot(dx, dy);
      if (d < it.r - 4) { this.autoTarget = null; this.use(it); return; }
      v = { x: dx / d, y: dy / d };
      const moved = Math.hypot(p.x - this.autoLast.x, p.y - this.autoLast.y); this.autoLast = { x: p.x, y: p.y };
      this.autoStuck = moved < 0.2 ? this.autoStuck + 1 : 0;
      if (this.autoStuck > 12) { this.autoTarget = null; if (d < it.r + 30) { this.use(it); return; } }   // jemand steht im Weg: nah genug, also ansprechen
    }
    let len = Math.hypot(v.x, v.y); if (len > 1) { v.x /= len; v.y /= len; len = 1; }
    const sp = C.player.speed; p.body.setVelocity(v.x * sp, v.y * sp);
    if (len > 0.12) {
      const ax = Math.abs(v.x), ay = Math.abs(v.y); let d = this.dir;
      const keeps = (d === 'left' && v.x < 0) || (d === 'right' && v.x > 0) || (d === 'up' && v.y < 0) || (d === 'down' && v.y > 0);
      if (ax > ay + 0.1) d = v.x < 0 ? 'left' : 'right'; else if (ay > ax + 0.1) d = v.y < 0 ? 'up' : 'down'; else if (!keeps) d = dirTo(v.x, v.y);
      this.dir = d; p.anims.play(`${this.look}-walk-${d}`, true); p.anims.timeScale = Math.max(0.55, len);
    } else { p.anims.play(`${this.look}-idle-${this.dir}`, true); p.anims.timeScale = 1; }
    p.setDepth(p.y); this.pshadow.setPosition(p.x, p.y - 1);
    this.updateTarget(blocking);
  }

  /* ---------- Interaktion ---------- */
  pointOf(it) { return it.npc && !it.fixedPoint ? { x: it.npc.sprite.x, y: it.npc.sprite.y } : { x: it.x, y: it.y }; }
  hintName(it) { return LX.Text.fmt(it.name); }
  updateTarget(blocking) {
    const p = this.player; let best = null, bd = 1e9;
    if (!blocking) for (const it of this.interactables) { const q = this.pointOf(it), d = Math.hypot(q.x - p.x, q.y - (p.y - 3)); if (d < it.r && d < bd) { bd = d; best = it; } }
    for (const n of this.npcs) if (n.icon) { n.icon.x = Math.round(n.sprite.x); n.icon.setVisible(!best || best.npc !== n); }
    const bob = Math.round(Math.sin(this.time.now / 220) * 1.5);
    for (const n of this.npcs) if (n.qicon) { n.qicon.setPosition(Math.round(n.sprite.x), Math.round(n.sprite.y) - 27 + bob); n.qicon.setAlpha(best && best.npc === n ? 0 : 1); }
    if ((this.qTick = (this.qTick || 0) + 1) % 40 === 0) this.updateQuestIcons();
    if (best !== this.target) { this.target = best; LX.UI.setHint(best ? this.hintName(best) : null, best ? (best.act || (best.npc ? 'Sprechen' : 'Ansehen')) : null); }
    if (best && !best.noBubble) {
      const bx = best.npc ? best.npc.sprite.x : best.bx, by = best.npc ? best.npc.sprite.y - (best.npc.cat ? 14 : 25) : best.by;
      this.bubble.setVisible(true).setPosition(Math.round(bx), Math.round(by + Math.sin(this.time.now / 180) * 1.5));
    } else this.bubble.setVisible(false);
  }
  interact() { const t = this.target; if (t && this.player && !LX.UI.isBlocking() && !this.transitioning && !this.cutscene) this.use(t); }
  tapTo(it) {
    if (LX.UI.isBlocking() || this.transitioning || this.cutscene || !this.player) return;
    const q = this.pointOf(it), p = this.player;
    if (Math.hypot(q.x - p.x, q.y - (p.y - 3)) < it.r) this.use(it); else { this.autoTarget = it; this.autoLast = { x: p.x, y: p.y }; this.autoStuck = 0; }
  }
  // Emote-Bild über einer Figur
  emote(sprite, key, ms) {
    if (!sprite || !key) return; if (sprite._emote) sprite._emote.destroy();
    const e = this.add.image(Math.round(sprite.x + 6), Math.round(sprite.y - 24), 'emote', key).setOrigin(0.5, 1).setDepth(9600);
    sprite._emote = e; e._follow = sprite; this.emotes = (this.emotes || []).concat([e]);
    this.time.delayedCall(ms || 1600, () => { e.destroy(); this.emotes = this.emotes.filter(x => x !== e); if (sprite._emote === e) sprite._emote = null; });
  }
  followEmotes() { (this.emotes || []).forEach(e => { if (e._follow) { e.x = Math.round(e._follow.x + 6); e.y = Math.round(e._follow.y - 24); } }); }
  hop(sprite) { if (!sprite) return; const y = sprite.y; this.tweens.add({ targets: sprite, y: y - 3, duration: 90, yoyo: true, repeat: 1, onComplete: () => { sprite.y = y; } }); }
  use(t) {
    const p = this.player, q = this.pointOf(t);
    if (p) { this.dir = dirTo(q.x - p.x, q.y - p.y); p.anims.play(`${this.look}-idle-${this.dir}`, true); }
    const n = t.npc; if (n) { n.talking = true; if (!n.def.fixed && p) this.faceToward(n, p.x, p.y); }
    this.bubble.setVisible(false); this.target = null; LX.UI.setHint(null);
    const done = () => { if (n) n.talking = false; };
    this.autoTarget = null;
    if (t.onUse) t.onUse(t, done); else LX.UI.openDialog(t.name, t.pages, done, n ? n.def.look : null);
  }

  /* ---------- NPCs ---------- */
  faceToward(n, x, y) { const d = dirTo(x - n.sprite.x, y - n.sprite.y); n.dir = d; if (d === 'left' || d === 'right') n.hdir = d; }
  playNpc(n, walking) {
    const k = n.def.look;
    if (n.cat) n.sprite.anims.play(`cat-${walking ? 'walk' : 'idle'}-${n.hdir}`, true);
    else n.sprite.anims.play(`${k}-${walking ? 'walk' : 'idle'}-${n.dir}`, true);
  }
  updateNpc(n, dt) {
    if (n.scripted) { n.sprite.setDepth(n.sprite.y); if (n.shadow) n.shadow.setPosition(n.sprite.x, n.sprite.y - 1); return; }
    const s = n.sprite, p = this.player, near = p && Math.hypot(s.x - p.x, s.y - p.y) < 30;
    let walking = false, vx = 0, vy = 0;
    if (n.talking || (near && !n.def.fixed)) { if (p && !n.def.fixed) this.faceToward(n, p.x, p.y); }
    else if (n.path) {
      if (n.wait > 0) n.wait -= dt;
      else { const t = n.path[n.wp], dx = t.x - s.x, dy = t.y - s.y, dist = Math.hypot(dx, dy), sp = n.def.speed || 30;
        if (dist < 1.5) { n.wp = (n.wp + 1) % n.path.length; n.wait = n.def.pause || 0; }
        else { vx = dx / dist * sp; vy = dy / dist * sp; walking = true; n.dir = dirTo(dx, dy); if (Math.abs(dx) > 0.5) n.hdir = dx < 0 ? 'left' : 'right'; } }
    } else if (!n.def.fixed) {
      n.look -= dt; if (n.look <= 0) { n.look = 2500 + Math.random() * 4000; const opts = n.def.looks || [n.def.dir || 'down']; n.dir = opts[Math.floor(Math.random() * opts.length)]; }
    }
    if (s.body) s.body.setVelocity(vx, vy);
    this.playNpc(n, walking);
    s.setDepth(s.y); if (n.shadow) n.shadow.setPosition(s.x, s.y - 1);
  }
  animateFrames(time) { for (const a of this.animated) { const f = Math.floor(time / a.every + a.phase) % a.n; if (f !== a.f) { a.f = f; a.img.setFrame(a.names ? a.names[f] : f); } } }
  // weicher Szenenwechsel
  fadeTo(cb) {
    if (this.transitioning) return; this.transitioning = true; if (this.player) this.player.body.setVelocity(0, 0);
    LX.UI.setHint(null); const cam = this.cameras.main; cam.once('camerafadeoutcomplete', cb); cam.fadeOut(220, 20, 14, 12);
  }

  // Rastpunkt (Platzhalter bis Phase 5: Arzt und natürliche Erholung): heilt das Team
  // 1.8: Rastbänke heilen nicht mehr sofort (lernlogik.heilung.rastHeilt), sie zeigen den Stand der Erholung
  rasten(t, done) {
    const heilt = (LX.Lernlogik.heilung || {}).rastHeilt, verletzt = LX.Monster.team().some(w => w.lp < w.lpMax);
    if (heilt && verletzt) { LX.Monster.team().forEach(w => LX.Monster.setLp(w.uid, w.lpMax)); if (this.buddy) { this.hop(this.buddy.s); this.emote(this.buddy.s, 'herz', 1400); } LX.UI.openDialog(t.name, [t.geheilt], done); }
    else { if (this.buddy && verletzt) this.emote(this.buddy.s, 'zzz', 1600); LX.UI.openDialog(t.name, t.pages.concat(LX.Arzt.rastZeilen()), done); }
  }
  // 1.8: Ein kampfunfähiger Begleiter (0 LP) kämpft nicht; ohne Begleiter (Zähmen) ist man immer bereit
  kampfbereit() { const b = LX.Monster.begleiter(); return !b || b.lp > 0; }
  nichtBereit(art, done) {
    const b = LX.Monster.begleiter(), m = LX.Lernstoff.monster(art);
    if (this.buddy) this.emote(this.buddy.s, 'zzz', 1600);
    LX.UI.openDialog('', [LX.Text.with(C.arzt.nichtBereit, { ally: b ? b.name : '', monster: m ? m.name : '', z: LX.Zeit.dauer(b ? LX.Monster.erholtIn(b.uid, 1) : 0) })], done);
  }

  /* ---------- Begleiter-Monster (läuft hinter der Figur her) ---------- */
  buddyKey(art, stufe) { return LX.Art.weltKey(art, false, stufe || 1); }   // 1.9.5: Welt-Bild je Stufe
  spawnBuddy() {
    this.removeBuddy();
    const b = LX.Monster.begleiter(), p = this.player; if (!b || !p) return;
    const key = this.buddyKey(b.art, b.stufe), wa = this.weltAn() ? LX.Darstellung.sicher('Welt-Animation', () => LX.Art.weltAnim(this, b.art, b.stufe || 1, false), null) : null;
    let bx = p.x + 14, by = p.y;
    if (wa) { const st = this.buddyStart(p); bx = st.x; by = st.y; }   // 1.9.6: sofort an der richtigen Stelle neben/hinter der Figur
    const s = this.add.sprite(bx, by, key, 0).setOrigin(0.5, 1).setDepth(by).play(wa ? wa.ruhe : key);
    const sh = this.add.image(bx, by - 1, 'misc', 'shadow').setDepth(1);
    const trail = []; for (let i = 0; i <= 8; i++) trail.push({ x: bx + (p.x - bx) * i / 8, y: by + (p.y - by) * i / 8 });
    this.buddy = { s, sh, trail, uid: b.uid, art: b.art, stufe: b.stufe || 1, tick: 0, wa, laeuft: false, still: 0, off: 0, ziel: { x: bx, y: by } }; this.buddyZustand();
    if (wa) s.setFlipX(bx < p.x);
    s.setInteractive({ useHandCursor: true }); s.on('pointerdown', () => { if (!LX.UI.isBlocking()) { this.hop(s); this.emote(s, 'herz', 1000); } });
  }
  // 1.8: kampfunfähiger Begleiter läuft blass mit (1.9.6: und langsamer animiert)
  buddyZustand() { const B = this.buddy; if (!B) return; const w = LX.Monster.werte(B.uid), ko = !!(w && w.lp <= 0); B.s.setAlpha(ko ? 0.5 : 1); B.ko = ko; if (B.wa && B.s.anims) B.s.anims.timeScale = ko ? 0.5 : 1; }
  removeBuddy() { if (this.buddy) { this.buddy.s.destroy(); this.buddy.sh.destroy(); this.buddy = null; } }
  refreshBuddy() { const b = LX.Spielstand.begleiter(); if (!this.player) return; if (!b) { this.removeBuddy(); return; } if (!this.buddy || this.buddy.uid !== b.uid || this.buddy.art !== b.art || this.buddy.stufe !== (b.stufe || 1)) this.spawnBuddy(); else this.buddyZustand(); }   // 1.9.5: nach der Evolution neues Bild
  updateBuddy() {
    const B = this.buddy, p = this.player; if (!B || !p) return;
    if (B.wa) { this.updateBuddy2(B, p); return; }
    const last = B.trail[B.trail.length - 1];
    if (Math.hypot(last.x - p.x, last.y - p.y) >= 2) { B.trail.push({ x: p.x, y: p.y }); if (B.trail.length > 9) {
      const q = B.trail.shift(), n = B.trail[0]; if (Math.abs(n.x - q.x) > 0.3) B.s.setFlipX(n.x > q.x); B.s.setPosition(Math.round(n.x), Math.round(n.y)); } }
    B.s.setDepth(B.s.y - 0.5); B.sh.setPosition(B.s.x, B.s.y - 1);
    if (++B.tick % 180 === 0) this.buddyZustand();   // Erholung in echter Zeit sichtbar machen
  }
  /* ---------- 1.9.6 (Teil C): Begleiter folgt dem Pfad der Figur ----------
     Pfad = Wegpunkte der Figur (1 px Abstand). Ziel = Punkt in „abstand“ px Weglänge hinter der Figur, seitlich um „seitlich“ px
     versetzt, wenn dort keine Wand ist. Die Position kommt immer aus dem Pfad: nie durch Wände, er blockiert nichts (kein Körper). */
  weltAn() { return !!(LX.Darstellung && LX.Darstellung.an('welt') && LX.Art.weltAnim); }
  weltWerte() { return Object.assign({ abstand: 18, seitlich: 10, sprung: 48, stillMs: 140 }, (LX.Darstellung && LX.Darstellung.werte('welt')) || {}); }
  // frei für die Füße des Begleiters (10×5 px) – Kartenrand und Wände
  buddyFrei(x, y) {
    if (x < 6 || y < 8 || x > (this.W || 1e9) - 6 || y > (this.H || 1e9) - 1) return false;
    const r = { x: x - 5, y: y - 5, w: 10, h: 5 };
    for (const z of this.walls || []) { const w = z.width || 0, h = z.height || 0, zx = z.x - w * (z.originX == null ? 0.5 : z.originX), zy = z.y - h * (z.originY == null ? 0.5 : z.originY);
      if (r.x < zx + w && zx < r.x + r.w && r.y < zy + h && zy < r.y + r.h) return false; }
    return true;
  }
  buddyStart(p) {
    const D = this.weltWerte().abstand, back = { down: [0, -D], up: [0, D], left: [D, 0], right: [-D, 0] }[this.dir || 'down'] || [0, -D];
    const kand = [back, [-14, 0], [14, 0], [0, -D], [0, D]].map(([dx, dy]) => ({ x: Math.round(p.x + dx), y: Math.round(p.y + dy) }));
    return kand.find(q => this.buddyFrei(q.x, q.y)) || { x: Math.round(p.x), y: Math.round(p.y) };
  }
  updateBuddy2(B, p) {
    const V = this.weltWerte(), s = B.s, tr = B.trail, last = tr[tr.length - 1], dd = Math.hypot(p.x - last.x, p.y - last.y);
    if (dd > V.sprung) { const st = this.buddyStart(p); B.trail = [{ x: st.x, y: st.y }, { x: p.x, y: p.y }]; s.setPosition(st.x, st.y); }   // Figur wurde versetzt (Rastpunkt, Szene)
    else if (dd >= 1) { const n = Math.floor(dd); for (let i = 1; i <= n; i++) tr.push({ x: last.x + (p.x - last.x) * i / n, y: last.y + (p.y - last.y) * i / n }); }
    while (tr.length > V.abstand * 3 + 20) tr.shift();
    // Punkt in „abstand“ Weglänge hinter der Figur
    let need = V.abstand, tx = tr[0].x, ty = tr[0].y, ux = 0, uy = 0;
    for (let i = tr.length - 1; i > 0; i--) { const a = tr[i], b = tr[i - 1], l = Math.hypot(a.x - b.x, a.y - b.y); if (!l) continue;
      if (l >= need) { const f = need / l; tx = a.x + (b.x - a.x) * f; ty = a.y + (b.y - a.y) * f; ux = (a.x - b.x) / l; uy = (a.y - b.y) / l; need = 0; break; } need -= l; }
    // seitlich versetzt (damit die Figur ihn nicht verdeckt), aber nur, wo frei ist
    if (!B.init) { B.init = true; B.ziel = { x: tx, y: ty }; B.basis = { x: s.x - tx, y: s.y - ty }; }   // erstes Bild: Startposition behalten
    const nx = -uy, ny = ux, zielBewegt = Math.abs(B.ziel.x - tx) + Math.abs(B.ziel.y - ty) > 0.05; B.ziel = { x: tx, y: ty };
    if (zielBewegt && B.basis) { B.basis.x *= 0.8; B.basis.y *= 0.8; if (Math.abs(B.basis.x) + Math.abs(B.basis.y) < 0.3) B.basis = null; }   // Startversatz gleitet beim Losgehen in den Pfad
    if (zielBewegt) {   // Versatz ändert sich nur, solange die Figur läuft (steht sie, steht auch der Begleiter)
      const soll = (ux || uy) && this.buddyFrei(Math.round(tx + nx * V.seitlich), Math.round(ty + ny * V.seitlich)) ? V.seitlich : 0;
      B.off += (soll - B.off) * 0.2; if (Math.abs(B.off - soll) < 0.2) B.off = soll;
      if (B.off && !this.buddyFrei(Math.round(tx + nx * B.off), Math.round(ty + ny * B.off))) B.off = 0;   // nie in eine Wand
    }
    if (!(ux || uy)) { ux = B.ux || 0; uy = B.uy || 0; } else { B.ux = ux; B.uy = uy; }
    const ox = -uy * B.off + (B.basis ? B.basis.x : 0), oy = ux * B.off + (B.basis ? B.basis.y : 0), x = Math.round(tx + ox), y = Math.round(ty + oy), dx = x - s.x, bew = Math.hypot(dx, y - s.y);
    if (Math.abs(dx) >= 1) s.setFlipX(dx > 0);                      // Monster blicken nach links: nach rechts gespiegelt
    s.setPosition(x, y);
    const dt = this.game && this.game.loop ? this.game.loop.delta || 16 : 16;
    if (bew > 0.3) { B.still = 0; if (!B.laeuft) { B.laeuft = true; s.play(B.wa.lauf, true); } }
    else if ((B.still += dt) > V.stillMs && B.laeuft) { B.laeuft = false; s.play(B.wa.ruhe, true); }
    if (s.anims) s.anims.timeScale = B.ko ? 0.5 : 1;
    s.setDepth(s.y - 0.5); B.sh.setPosition(s.x, s.y - 1);
    if (++B.tick % 180 === 0) this.buddyZustand();
  }
  placeAt(pt) {
    const p = this.player; if (!p) return;
    p.setPosition(tp(pt.x), tp(pt.y)); this.dir = pt.dir || 'down'; p.anims.play(`${this.look}-idle-${this.dir}`, true); p.body.setVelocity(0, 0);
    this.pshadow.setPosition(p.x, p.y - 1); this.spawnBuddy();
  }

  /* ---------- Gespräche (Räume und Gebiete) ---------- */
  npcName(id) { const n = (this.npcDefs || []).find(x => x.id === id); return n ? n.name : id; }
  npcLook(id) { const n = (this.npcDefs || []).find(x => x.id === id); return n ? n.look : null; }
  zeileFuer(z) {
    if (z.wer === 'spieler') return { spieler: true, name: LX.State.name, look: LX.State.figur, geste: z.geste, raw: z };
    const sp = C.sprecher[z.wer]; if (sp) return { name: sp.name, look: sp.look, text: z.text, raw: z };
    return { name: this.npcName(z.wer), look: this.npcLook(z.wer), text: z.text, raw: z };
  }
  startDialog(it, done) {
    const d = LX.Dialoge[it.dialog]; if (!d) { done(); return; }
    const fertig = LX.Spielstand.dialogFertig(it.dialog), src = fertig && d.danach ? d.danach : d.zeilen;
    // alle Beteiligten halten an und schauen zur Figur
    const beteiligte = [...new Set(src.filter(z => z.wer !== 'spieler').map(z => z.wer))].map(w => this.byId[w]).filter(Boolean);
    const p = this.player; beteiligte.forEach(n => { n.talking = true; if (!n.def.fixed) this.faceToward(n, p.x, p.y); });
    LX.UI.openTalk(src.map(z => this.zeileFuer(z)), {
      onLine: z => this.onTalkLine(z),
      onClose: complete => { beteiligte.forEach(n => n.talking = false); if (complete && !fertig) LX.Spielstand.setDialogFertig(it.dialog); done(); this.afterTalk(it.dialog); }
    });
  }
  afterTalk() {}
  onTalkLine(z) {
    if (z.spieler) { this.hop(this.player); this.emote(this.player, LX.Art.GESTE_EMOTE[z.geste], 1500); return; }
    const n = this.byId[z.raw.wer]; if (!n) return;
    if (n.def && !n.def.fixed && this.player) this.faceToward(n, this.player.x, this.player.y);
    if (z.raw.emote) { this.emote(n.sprite, z.raw.emote, 1600); this.hop(n.sprite); }
  }
  // Szenen-Dialog (läuft automatisch ab); onDone wird immer aufgerufen
  talkScene(id, onDone) {
    const d = LX.Dialoge[id]; if (!d) { if (onDone) onDone(false); return; }
    const fertig = LX.Spielstand.dialogFertig(id), src = fertig && d.danach ? d.danach : d.zeilen;
    LX.UI.openTalk(src.map(z => this.zeileFuer(z)), { onLine: z => this.onTalkLine(z),
      onClose: complete => { if (complete && !fertig) LX.Spielstand.setDialogFertig(id); if (onDone) onDone(complete); } });
  }

  /* ---------- Kampf betreten und zurückkehren ---------- */
  flash() { const fl = document.createElement('div'); fl.className = 'bt-flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 600); }
  enterBattle(o) {
    if (o.sprite) this.emote(o.sprite, 'ausruf', 800);
    if (this.player) this.player.body.setVelocity(0, 0); this.transitioning = true; LX.UI.setHint(null);
    this.flash(); this.battleInfo = o;
    this.time.delayedCall(320, () => { this.scene.sleep(); this.scene.run('battle', { monster: o.monster, mode: o.mode, from: this.sceneKey, outdoor: !!o.outdoor, ort: this.ortId ? this.ortId() : this.sceneKey,
      team: o.team || null, gegner: o.gegner || null, stufe: o.stufe || 1, level: o.level || 0, korrupt: o.korrupt, shiny: !!o.shiny });   // 2.5: Teamkampf (Gegnerteam, Trainer)
    });
  }
  onBattleWake(d) {
    this.input.keyboard.resetKeys(); this.transitioning = false; LX.Game.active = this;
    this.cameras.main.fadeIn(220, 20, 14, 12);
    const r = d && d.result, info = this.battleInfo || {}; this.battleInfo = null;
    this.refreshBuddy();
    const nk = typeof info.nachKampf === 'function' ? () => { try { info.nachKampf(r, this); } catch (e) { console.warn('nachKampf', e); } } : null;   // 2.5: Trainer, Passierschein
    if (r === 'niederlage') { this.zumRastpunkt(() => { this.afterBattle(r, info); if (nk) nk(); if (this.buddy) { this.buddyZustand(); this.emote(this.buddy.s, 'zzz', 2000); } }); return; }
    this.afterBattle(r, info); if (nk) nk();
  }
  afterBattle() {}
  rastPunkt() { return null; }
  zumRastpunkt(then) {
    const pt = this.rastPunkt(); if (!pt) { if (then) then(); return; }
    this.transitioning = true; const cam = this.cameras.main;
    cam.once('camerafadeoutcomplete', () => { this.placeAt(pt); if (this.followCam) this.followCam(true); cam.fadeIn(300, 20, 14, 12); this.transitioning = false; if (then) then(); });
    cam.fadeOut(250, 20, 14, 12);
  }
  // Wildmonster an einem Versteck (Holamander): Wiederauftauchen nach kampf.wiederauftauchenMin
  WILD() { return LX.Lernlogik.wild || {}; }
  wildBereit(versteck) { const W = this.WILD(); if ((this.besuch[versteck] || 0) >= (W.maxProBesuch || 1)) return false; return Date.now() - LX.Spielstand.wildZuletzt(versteck) > (W.wartezeitMin || 0) * 60000; }
  K() { return LX.Lernlogik.kampf; }
  spawnWild(H, withEntry, onReady) {
    const x = tp(H.x), y = tp(H.y), key = this.buddyKey(H.monster), wa = this.weltAn() ? LX.Darstellung.sicher('Welt-Animation', () => LX.Art.weltAnim(this, H.monster, 1, false), null) : null;
    const s = this.add.sprite(withEntry ? tp(H.from[0]) : x, withEntry ? tp(H.from[1]) : y, key, 0).setOrigin(0.5, 1).setDepth(y).play(wa ? (withEntry ? wa.lauf : wa.ruhe) : key);
    const shadow = this.add.image(s.x, s.y - 1, 'misc', 'shadow').setDepth(1);
    const name = LX.Text.with(LX.Content.battle.talkName, { monster: LX.Lernstoff.monster(H.monster).name });
    const it = { name, act: 'Kämpfen', x, y, r: 24, bx: x, by: y - 18, onUse: (t, done) => { done(); this.useWild(); } };
    this.wild = { s, shadow, it, H };
    s.setInteractive({ useHandCursor: true }); s.on('pointerdown', () => this.tapTo(it));
    if (withEntry) { s.setFlipX(false); this.tweens.add({ targets: s, x, y, duration: 1600, ease: 'Sine.easeInOut', onComplete: () => { if (wa && s.active) s.play(wa.ruhe, true); this.interactables.push(it); this.emote(s, 'ausruf', 1400); if (onReady) onReady(); } }); }
    else { this.interactables.push(it); if (onReady) onReady(); }
  }
  removeWild() { if (!this.wild) return; const w = this.wild; w.s.destroy(); w.shadow.destroy(); this.interactables = this.interactables.filter(i => i !== w.it); this.wild = null; }
  useWild() { const w = this.wild; if (!w) return; if (!this.kampfbereit()) { this.nichtBereit(w.H.monster, () => {}); return; } this.enterBattle({ monster: w.H.monster, mode: LX.Spielstand.begleiter() ? 'wild' : 'zaehmen', sprite: w.s, outdoor: this.sceneKey === 'gebiet' }); }
  updateWild() { if (this.wild) { this.wild.shadow.setPosition(this.wild.s.x, this.wild.s.y - 1); this.wild.s.setDepth(this.wild.s.y); } }
  // nach Sieg oder Fang verschwindet das Wildmonster, das Versteck wartet auf das Wiederauftauchen
  wildErledigt() { if (!this.wild) return; const id = this.wild.H.versteck; LX.Spielstand.setWildZuletzt(id); this.besuch[id] = (this.besuch[id] || 0) + 1; this.removeWild(); }

  /* ---------- Neu in 1.5: Übergänge zwischen Teilkarten und Räumen ----------
     ziel: { szene: 'gebiet' | 'room', id, spawn } – spawn ist ein Name aus spawns, 'rast' oder { x, y, dir } */
  goTo(ziel) {
    if (!ziel || this.transitioning) return;
    this.fadeTo(() => {
      this.removePlayer(); LX.UI.setZaehler(null);
      if (ziel.szene === 'world') { this.scene.stop(); this.scene.wake('world', { from: ziel.from || this.ortKey() }); return; }   // 2.0: Teilkarte → Villapalabra
      const key = ziel.szene === 'room' ? 'room' : 'gebiet', data = key === 'room' ? { room: ziel.id, spawn: ziel.spawn } : { id: ziel.id, spawn: ziel.spawn };
      if (key === this.sceneKey) this.scene.restart(data); else { this.scene.stop(); this.scene.run(key, data); }
    });
  }
  spawnAus(def, spawn) {
    if (spawn && typeof spawn === 'object') return spawn;
    if (spawn === 'rast' && def.rast) return def.rast;
    return (spawn && def.spawns && def.spawns[spawn]) || def.spawn;
  }
  // kurzes Wackeln (Busch, Baumstumpf)
  wackel(img) {
    if (!img || img._wackelt) return; img._wackelt = true; const x0 = img.x;
    this.tweens.add({ targets: img, x: x0 + 1, duration: 60, yoyo: true, repeat: 3, onComplete: () => { img.x = x0; img._wackelt = false; } });
  }

  /* ---------- Wortzähler pro Raum oder Bereich (GDD 5): aus den Gesprächen und Gegenständen berechnet ---------- */
  addQuelle(x, y, texte) { if (this.quellen) this.quellen.push({ x, y, ids: LX.wortIdsIn(texte) }); }
  dialogTexte(id) { const d = LX.Dialoge[id]; return d ? (d.zeilen || []).map(z => z.text) : []; }
  zaehlerZone() {
    const zs = this.zaehlerZonen, p = this.player; if (!zs || !zs.length) return null; if (!p) return zs[0];
    const tx = p.x / T, ty = p.y / T; return zs.find(z => tx >= z.r[0] && tx < z.r[0] + z.r[2] && ty >= z.r[1] && ty < z.r[1] + z.r[3]) || zs[0];
  }
  zaehlerWoerter() {
    const z = this.zaehlerZone(), ids = [];
    (this.quellen || []).forEach(q => { if (z && !(q.x >= z.r[0] && q.x < z.r[0] + z.r[2] && q.y >= z.r[1] && q.y < z.r[1] + z.r[3])) return; q.ids.forEach(i => { if (!ids.includes(i) && LX.Lernstoff.wort(i)) ids.push(i); }); });
    return ids;
  }
  updateZaehler() { const ids = this.zaehlerWoerter(); if (!ids.length) LX.UI.setZaehler(null); else LX.UI.setZaehler(LX.Sammlung.countIn(ids), ids.length); }

  /* ---------- Wildmonster-Verstecke (1.5): Büsche, Mauernischen, Baumstümpfe ----------
     Regeln zentral in lernlogik.wild: Wartezeit nach Sieg oder Fang, Höchstzahl pro Versteck und Besuch,
     seltene Monster mit seltenAnteil. Ein besetztes Versteck raschelt ab und zu, wenn man in der Nähe ist. */
  buildVerstecke(list) {
    this.verstecke = [];
    (list || []).forEach(V => {
      const v = { V, kind: V.k === 'bush' ? 'busch' : V.k };
      if (V.k === 'nische') { v.x = tp(V.x); v.y = this.WALLPX; v.img = this.add.sprite(v.x, v.y, 'nische', 0).setOrigin(0.5, 1).setDepth(v.y - 2); v.iy = v.y + 9; v.by = v.y - 26; }
      else { v.x = tp(V.x); v.y = tp(V.y); this.buildObject({ k: V.k, x: V.x, y: V.y, v: V.v, kein: true }); v.img = this.lastImg; v.iy = v.y + 4; v.by = v.y - 16; }
      const TX = C.versteck[v.kind];
      v.it = { name: TX.name, act: TX.act, x: v.x, y: v.iy, r: 17, bx: v.x, by: v.by, onUse: (t, done) => this.useVersteck(v, done) };
      this.interactables.push(v.it);
      if (v.img) { v.img.setInteractive(); v.img.on('pointerdown', () => this.tapTo(v.it)); }
      this.verstecke.push(v);
    });
  }
  // welches Monster gerade im Versteck sitzt (null = leer)
  versteckBesetzt(v) {
    const W = this.WILD(), id = v.V.id;
    if (!LX.Spielstand.flag('tutorialFertig')) return null;
    if ((this.besuch[id] || 0) >= (W.maxProBesuch || 1)) return null;
    if (Date.now() - LX.Spielstand.wildZuletzt(id) <= (W.wartezeitMin || 0) * 60000) return null;
    if (this.besetzung[id] == null) this.besetzung[id] = this.wuerfleMonster(v.V.monster);   // einmal pro Besuch auswürfeln
    return this.besetzung[id];
  }
  wuerfleMonster(m) {
    const LS = LX.Lernstoff; let list = (Array.isArray(m) ? m : [m]).map(a => LS.artId(a)).filter(a => LS.monster(a) && !LS.entfernt(a));   // 1.9.5: Alias, entfernte/unbekannte Arten ignorieren
    if (!list.length) return null;
    // 2.0.2: legendäre Arten (Lernstoff legendaer = true) nur mit wild.legendaerAnteil, sonst bleibt das Versteck bei den übrigen
    const leg = list.filter(a => (LS.monster(a) || {}).legendaer);
    if (leg.length) { if (Math.random() < (this.WILD().legendaerAnteil != null ? this.WILD().legendaerAnteil : 0.06)) return leg[Math.floor(Math.random() * leg.length)]; list = list.filter(a => !leg.includes(a)); if (!list.length) return null; }
    const selten = list.filter(a => (LS.monster(a) || {}).selten), haeufig = list.filter(a => !selten.includes(a));
    if (selten.length && (!haeufig.length || Math.random() < (this.WILD().seltenAnteil || 0))) return selten[Math.floor(Math.random() * selten.length)];
    return haeufig[Math.floor(Math.random() * haeufig.length)];
  }
  raschel(v) { if (v.V.k === 'nische') { v.img.setFrame(1); this.time.delayedCall(700, () => { if (v.img.active) v.img.setFrame(0); }); } else this.wackel(v.img); }
  updateVerstecke(dt) {
    this.raschelTimer -= dt; if (this.raschelTimer > 0 || !this.player || !this.verstecke.length) return;
    this.raschelTimer = 2200 + Math.random() * 1600;
    const r = (this.WILD().rascheln || 4) * T, p = this.player;
    this.verstecke.forEach(v => { if (Math.hypot(v.x - p.x, v.y - p.y) < r && this.versteckBesetzt(v)) this.raschel(v); });
  }
  useVersteck(v, done) {
    const art = this.versteckBesetzt(v), TX = C.versteck[v.kind];
    if (!art) { if (v.V.k !== 'nische') this.wackel(v.img); LX.UI.openDialog(TX.name, [TX.leer[Math.floor(Math.random() * TX.leer.length)]], done); return; }
    if (!this.kampfbereit()) { this.raschel(v); this.nichtBereit(art, done); return; }   // 1.8: das Monster bleibt im Versteck
    done(); this.cutscene = true; this.raschel(v);
    const p = this.player, key = LX.Art.weltKey(art), name = LX.Lernstoff.monster(art).name, wa = this.weltAn() ? LX.Darstellung.sicher('Welt-Animation', () => LX.Art.weltAnim(this, art, 1, false), null) : null;
    const s = this.add.sprite(v.x, v.y - 2, key, 0).setOrigin(0.5, 1).setDepth(v.y + 1).play(wa ? wa.lauf : key);
    const zx = v.x + (p.x < v.x ? -12 : 12), zy = v.V.k === 'nische' ? v.y + 14 : v.y + 6;
    s.setFlipX(p.x > v.x);
    this.tweens.add({ targets: s, x: zx, y: zy, duration: 280, ease: 'Quad.easeOut', onComplete: () => { s.setDepth(zy); if (wa && s.active) s.play(wa.ruhe, true); } });
    this.emote(s, 'ausruf', 1100);
    this.versteckKampf = { v, s, art };
    this.time.delayedCall(450, () => LX.UI.openDialog('', [LX.Text.with(C.versteck.raus[v.kind], { monster: name })], () => {
      this.cutscene = false;
      this.enterBattle({ monster: art, mode: LX.Spielstand.begleiter() ? 'wild' : 'zaehmen', sprite: s, outdoor: this.sceneKey === 'gebiet' || !!v.V.draussen });
    }));
  }
  // nach dem Kampf: Sieg oder Fang → Versteck wartet, sonst schlüpft das Monster zurück
  nachVersteckKampf(r) {
    const K = this.versteckKampf; if (!K) return false; this.versteckKampf = null;
    if (K.gras) { K.s.destroy(); return true; }
    const id = K.v.V.id;
    if (r === 'caught' || r === 'besiegt') { LX.Spielstand.setWildZuletzt(id); this.besuch[id] = (this.besuch[id] || 0) + 1; this.besetzung[id] = null; K.s.destroy(); }
    else this.tweens.add({ targets: K.s, x: K.v.x, y: K.v.y - 2, alpha: 0, duration: 300, onComplete: () => K.s.destroy() });
    return true;
  }

  /* ---------- 1.7: Höhenstufen (Kanten) als Hindernis, Treppen bleiben frei ---------- */
  buildKanten(list) {
    (list || []).forEach(K => { const tr = K.treppen || []; let s = null;
      for (let i = 0; i <= K.w; i++) { const tx = K.x + i, frei = i === K.w || tr.includes(tx); if (!frei && s === null) s = tx; if (frei && s !== null) { this.addWall(tp(s), tp(K.y) + 1, tp(tx - s), 14); s = null; } } });
  }
  /* ---------- 1.7: hohes Gras – Kacheln mit Wind, Rascheln, Halme über den Füßen; später Begegnungen ----------
     Zonen: [x, y, w, h] oder { r: [x, y, w, h], monster: Art | [Arten] }. Begegnungen nur mit lernlogik.wild.grasChance > 0. */
  buildGras(list) {
    this.gras = {}; this.grasListe = []; this.grasTile = null; this.grasT = 0; this.tuft = null; this.btuft = null;
    // 2.9: gewachsene Formen statt Rechtecke (dieselbe Liste wie der Boden darunter)
    LX.Art.grasKacheln(list).forEach(({ x: tx, y: ty, z, rand }) => {
      const v = LX.Art.hash(tx, ty, 90) < 0.5 ? 0 : 1, dx = Math.round((LX.Art.hash(tx, ty, 91) - 0.5) * (rand ? 5 : 2));
      const img = this.add.image(tp(tx) + 8 + dx, tp(ty) + 17, 'gras', v * 4).setOrigin(0.5, 1).setDepth(tp(ty) + 6);
      const t = { img, v, tx, ty, z, rust: 0, rustF: 2, f: 0 }; this.gras[tx + ',' + ty] = t; this.grasListe.push(t); });
    if (LX.Gras29) LX.Gras29.neu(this);
    if (LX.Glitzer29) LX.Glitzer29.baue(this);
    if (this.grasListe.length) { this.tuft = this.add.sprite(0, 0, 'grasfuss', 0).setOrigin(0.5, 1).setVisible(false); this.btuft = this.add.sprite(0, 0, 'grasfuss', 0).setOrigin(0.5, 1).setVisible(false); }
  }
  updateGras(time, dt) {
    if (!this.grasListe || !this.grasListe.length) return;
    this.grasT -= dt;
    if (this.grasT <= 0) { this.grasT = 150;
      const cam = this.cameras.main, vw = cam.width / cam.zoom, vh = cam.height / cam.zoom, mx = cam.scrollX + cam.width / 2, my = cam.scrollY + cam.height / 2;
      const x0 = mx - vw / 2 - 20, x1 = mx + vw / 2 + 20, y0 = my - vh / 2 - 30, y1 = my + vh / 2 + 30;
      for (const t of this.grasListe) { const x = t.img.x, y = t.img.y; if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const f = t.rust > time ? t.rustF : (Math.sin(time / 650 - t.tx * 0.55 + t.ty * 0.3) > 0.55 ? 1 : 0);
        if (f !== t.f) { t.f = f; t.img.setFrame(t.v * 4 + f); } } }
    this.grasFuss(this.player, this.tuft, true, time); this.grasFuss(this.buddy && this.buddy.s, this.btuft, false, time);
    if (LX.Gras29) LX.Gras29.update(this, time, dt);
  }
  grasAn(x, y) { return this.gras ? this.gras[Math.floor(x / T) + ',' + Math.floor((y - 2) / T)] : null; }
  grasFuss(s, tuft, isPlayer, time) {
    if (!tuft) return; if (!s || !s.active) { tuft.setVisible(false); return; }
    const t = this.grasAn(s.x, s.y);
    if (!t) { tuft.setVisible(false); if (isPlayer) this.grasTile = null; return; }
    tuft.setVisible(true).setPosition(Math.round(s.x), Math.round(s.y) + 1).setDepth(s.y + 0.3);
    const v = isPlayer && s.body ? s.body.velocity : null, moving = !isPlayer || (v && (Math.abs(v.x) + Math.abs(v.y) > 1));
    tuft.setFrame(moving && Math.floor(time / 170) % 2 ? 1 : 0);
    if (isPlayer && t !== this.grasTile) { this.grasTile = t; if (moving) { this.raschelGras(t, time, s.x); this.grasSchritt(t); } }
  }
  raschelGras(t, time, fromX) {
    t.rust = time + 330; t.rustF = fromX < t.img.x ? 3 : 2; t.f = t.rustF; t.img.setFrame(t.v * 4 + t.rustF);
    for (let k = 0; k < 2; k++) { const b = this.add.image(t.img.x - 4 + Math.random() * 8, t.img.y - 12, 'blatt', k).setDepth(9000);
      this.tweens.add({ targets: b, x: b.x + (Math.random() - 0.5) * 16, y: b.y - 6 - Math.random() * 6, alpha: 0, duration: 520 + k * 120, onComplete: () => b.destroy() }); }
  }
  grasSchritt(t) {
    const W = this.WILD(), ch = W.grasChance || 0, m = t.z && t.z.monster;
    if (!ch || !m || !LX.Spielstand.flag('tutorialFertig') || this.cutscene || this.transitioning || LX.UI.isBlocking() || this.versteckKampf || !this.kampfbereit()) return;
    const c29 = LX.Gras29 ? LX.Gras29.chance(this, t, ch) : ch;   // 2.9: lauernde Monster, Pause nach einem Kampf
    if ((this.grasRuhe || 0) > 0) { this.grasRuhe--; return; }
    if (Math.random() >= c29) return;
    if (LX.Gras29) LX.Gras29.kampf(this);
    this.grasRuhe = W.grasRuhe || 6;
    const art = this.wuerfleMonster(m), p = this.player; if (!art) return; this.cutscene = true; p.body.setVelocity(0, 0);
    const key = LX.Art.weltKey(art), s = this.add.sprite(t.img.x + (p.x < t.img.x ? 6 : -6), t.img.y - 1, key, 0).setOrigin(0.5, 1).setDepth(t.img.y + 1).play(key);
    s.setFlipX(p.x > s.x); this.emote(s, 'ausruf', 1100); this.versteckKampf = { s, art, gras: true };
    const txt = (C.versteck.raus.gras || C.versteck.raus.busch);
    this.time.delayedCall(450, () => LX.UI.openDialog('', [LX.Text.with(txt, { monster: LX.Lernstoff.monster(art).name })], () => {
      this.cutscene = false; this.enterBattle({ monster: art, mode: LX.Spielstand.begleiter() ? 'wild' : 'zaehmen', sprite: s, outdoor: true }); }));
  }
  /* ---------- 1.7: Tiere – Vögel fliegen auf, Frösche springen ins Wasser, Eidechsen flitzen weg, Hühner picken ----------
     leben: { voegel: [[x, y, 'spatz'|'taube']], froesche, eidechsen, huehner, libellen, falter: [[x, y]], fische: true } */
  buildLeben(L) {
    this.tiere = []; this.wolken = null; if (!L) return;
    const mk = (tex, x, y) => this.add.sprite(tp(x), tp(y), tex, 0).setOrigin(0.5, 1).setDepth(tp(y));
    (L.voegel || []).forEach(([x, y, art]) => { const a = art || 'spatz', s = mk('vogel-' + a, x, y), t = { typ: 'vogel', art: a, s, ox: tp(x), oy: tp(y), st: 'sitz', tm: 400 + Math.random() * 2000, f: 0 };
      s.setInteractive(); s.on('pointerdown', () => this.vogelWeg(t)); this.tiere.push(t); });
    (L.froesche || []).forEach(([x, y]) => this.tiere.push({ typ: 'frosch', s: mk('frosch', x, y), ox: tp(x), oy: tp(y), st: 'sitz', tm: 1000 + Math.random() * 3000 }));
    (L.eidechsen || []).forEach(([x, y, z]) => { const s = mk('eidechse', x, y); if (z) s.setDepth(tp(z)); this.tiere.push({ typ: 'eidechse', s, ox: tp(x), oy: tp(y), oz: z ? tp(z) : null, st: 'sitz', tm: 1500 }); });
    (L.huehner || []).forEach(([x, y]) => this.tiere.push({ typ: 'huhn', s: mk('huhn', x, y), ox: tp(x), oy: tp(y), st: 'sitz', tm: 600 + Math.random() * 1500 }));
    (L.libellen || []).forEach(([x, y]) => this.tiere.push({ typ: 'flug', k: 26, s: this.add.sprite(tp(x), tp(y), 'libelle', 0).setDepth(8400).play('libelle'), hx: tp(x), hy: tp(y), a: 0.9, b: 1.6, ph: Math.random() * 6 }));
    (L.falter || []).forEach(([x, y], i) => { const s = this.add.sprite(tp(x), tp(y), 'fly', 0).setDepth(8500).play('fly'); s.setTint([0xffffff, 0xffd34d, 0xff9ec4, 0xa8d8ff, 0xffe2a8][i % 5]);
      this.tiere.push({ typ: 'flug', k: 22, s, hx: tp(x), hy: tp(y), a: 0.5 + Math.random() * 0.5, b: 0.9 + Math.random() * 0.6, ph: Math.random() * 6 }); });
    // Wolkenschatten über den Teilkarten (wie im Dorf)
    if (this.sceneKey === 'gebiet' && L.wolken !== false) this.wolken = [0, 1].map(i => ({ img: this.add.image(Math.random() * this.W, 90 + i * 200, 'cloud').setDepth(9000).setAlpha(0.06).setScale(2), v: 4 + i * 2 }));
    if (L.fische && this.pondInfo) for (let i = 0; i < (L.fische === true ? 1 : L.fische); i++) this.tiere.push({ typ: 'fisch', s: this.add.sprite(0, 0, 'fisch', 0).setOrigin(0.5, 1).setDepth(0.8).setVisible(false), st: 'weg', tm: 2500 + i * 2000 });
  }
  vogelWeg(a) {
    if (a.st !== 'sitz') return; a.st = 'flug'; const s = a.s, p = this.player, sg = p ? (s.x >= p.x ? 1 : -1) : 1;
    s.setFlipX(sg > 0); s.play('vogel-' + a.art + '-flug'); s.setDepth(9000);
    this.tweens.add({ targets: s, x: s.x + sg * (70 + Math.random() * 40), y: s.y - 110, alpha: 0, duration: 1100, onComplete: () => { a.st = 'weg'; a.tm = 12000 + Math.random() * 10000; s.setVisible(false); } });
  }
  updateLeben(time, dt) {
    (this.wolken || []).forEach(c => { c.img.x += c.v * dt / 1000; if (c.img.x > this.W + 140) c.img.x = -140; });
    if (!this.tiere || !this.tiere.length) return; const p = this.player, t0 = time / 1000;
    for (const a of this.tiere) {
      const s = a.s;
      if (a.typ === 'flug') { s.x = a.hx + Math.sin(t0 * a.a + a.ph) * a.k; s.y = a.hy + Math.sin(t0 * a.b * 1.3 + a.ph) * a.k * 0.45 - 6; s.setFlipX(Math.cos(t0 * a.a + a.ph) < 0); continue; }
      a.tm -= dt; const near = p && s.visible && Math.hypot(s.x - p.x, s.y - p.y) < (a.typ === 'vogel' ? 42 : 30);
      const heim = (anim) => { const far = !p || Math.hypot(a.ox - p.x, a.oy - p.y) > 70; if (!far) { a.tm = 2000; return; }
        s.setPosition(a.ox, a.oy - (a.typ === 'vogel' ? 40 : 0)).setVisible(true).setAlpha(0).setDepth(a.oz || a.oy); if (anim) s.play(anim); a.st = 'kommt';
        this.tweens.add({ targets: s, x: a.ox, y: a.oy, alpha: 1, duration: 900, onComplete: () => { if (s.anims && s.anims.stop) s.anims.stop(); s.setFrame(0); a.st = 'sitz'; a.tm = 1500; } }); };
      if (a.typ === 'fisch') { if (a.tm > 0) continue; const P = this.pondInfo; a.tm = 4000 + Math.random() * 6000;
        s.setPosition(P.x + 24 + Math.random() * (P.w - 48), P.y + 24 + Math.random() * (P.h - 40)).setVisible(true).setFrame(0);
        this.time.delayedCall(180, () => s.setFrame(1)); this.time.delayedCall(420, () => s.setFrame(2)); this.time.delayedCall(700, () => s.setVisible(false)); continue; }
      if (a.st === 'weg') { if (a.tm <= 0) heim(a.typ === 'vogel' ? 'vogel-' + a.art + '-flug' : null); continue; }
      if (a.st !== 'sitz') continue;
      if (a.typ === 'vogel') { if (near) { this.vogelWeg(a); continue; }
        if (a.tm <= 0) { a.tm = 300 + Math.random() * 1700; a.f = a.f ? 0 : 1; s.setFrame(a.f);
          if (Math.random() < 0.3) { const nx = Math.max(a.ox - 14, Math.min(a.ox + 14, s.x + (Math.random() - 0.5) * 12)); s.setFlipX(nx > s.x); this.tweens.add({ targets: s, x: nx, duration: 160 }); } } }
      else if (a.typ === 'frosch') { if (near) { a.st = 'flieht'; const dy = 10; this.tweens.add({ targets: s, y: s.y + dy, alpha: 0, duration: 320, onComplete: () => { a.st = 'weg'; a.tm = 9000; s.setVisible(false); } }); continue; }
        if (a.tm <= 0) { a.tm = 1500 + Math.random() * 3000; s.setFrame(1); this.time.delayedCall(350, () => { if (s.active) s.setFrame(0); }); } }
      else if (a.typ === 'eidechse') { if (near) { a.st = 'flieht'; const sg = s.x >= p.x ? 1 : -1; s.setFlipX(sg > 0); s.play('eidechse');
          this.tweens.add({ targets: s, x: s.x + sg * 40, alpha: 0, duration: 450, onComplete: () => { a.st = 'weg'; a.tm = 7000; s.setVisible(false); } }); continue; }
        if (a.tm <= 0) { a.tm = 1200 + Math.random() * 2500; s.setFrame(1); this.time.delayedCall(200, () => { if (s.active) s.setFrame(0); }); } }
      else if (a.typ === 'huhn') { if (a.tm <= 0) { a.tm = 1400 + Math.random() * 2000; const nx = a.ox + (Math.random() - 0.5) * 40, ny = a.oy + (Math.random() - 0.5) * 20;
          s.setFlipX(nx < s.x); s.play('huhn'); a.st = 'geht'; this.tweens.add({ targets: s, x: nx, y: ny, duration: 1100, onComplete: () => { s.anims.stop(); s.setFrame(0); a.st = 'sitz'; } }); }
        s.setDepth(s.y); }
    }
  }
}

/* ===================== Hub-Map ===================== */
class WorldScene extends MapScene {
  constructor() { super('world'); }
  create() {
    const SL = (t, st) => { try { LX.StartLog.schritt('welt', t, st); } catch (e) {} };   // 1.9.6.1: Startprotokoll
    SL('Welt: Grafik', 'laeuft');
    this.sceneKey = 'world';
    const W = C.map.w * T, H = C.map.h * T;
    this.allObjects = C.objects.concat(borderTrees()); this.buschInteraktiv = true;
    LX.Art.register(this, this.allObjects.map(o => ({ ...posOf(o), sw: (TYPES[o.k] || {}).sw || 0 })));
    SL('Welt: Karte', 'laeuft');
    this.initMap(W, H);
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(0);
    const pd = LX.Art.cache.pond;
    this.animated.push({ img: this.add.image(pd.x, pd.y, 'pond', 0).setOrigin(0).setDepth(0.5), n: 3, every: 300, phase: 0, f: 0 });
    this.buildBorders();
    this.allObjects.forEach(o => this.buildObject(o));
    this.pondInfo = pd; this.buildKanten(C.map.kanten); this.buildGras(C.map.gras); this.buildLeben(C.map.leben);   // 1.7
    this.portals = C.objects.filter(o => o.k === 'gate' && o.open && o.room).map(o => ({ ...posOf(o), room: o.room }));
    this.buildGarlands();
    C.npcs.forEach(n => this.buildNpc(n));
    this.buildAmbient();
    const cam = this.cameras.main; cam.setBounds(0, 0, W, H); cam.setRoundPixels(true);
    this.game.events.on('blur', () => this.input.keyboard.resetKeys());
    this.events.on('wake', (sys, data) => this.onWake(data));
    this.areaTimer = 0;
    this.startIntroPan();
    LX.Game.world = this; LX.Game.active = this;
    if (LX.U2) LX.U2.welt(this);   // 2.0: Tor „Unidad 2“
    SL('Welt', 'ok'); try { LX.StartLog.fertig(); } catch (e) {}
    LX.UI.sceneReady();
  }
  onResize(gs) {
    const w = gs.width, h = gs.height, cam = this.cameras.main; cam.setSize(w, h);
    cam.setZoom(Math.max(this.zoomFor(w, h), Math.ceil(w / this.W), Math.ceil(h / this.H)));
  }
  buildBorders() {
    const W = this.W, H = this.H;
    // oberer Rand: Lücken in offenen Toren, damit man hineinlaufen kann
    const open = C.objects.filter(o => o.k === 'gate' && o.open).map(o => tp(o.x));
    let x0 = 0; open.sort((a, b) => a - b).forEach(gx => { this.addWall(x0, 0, gx - 16 - x0, 76); x0 = gx + 16; }); this.addWall(x0, 0, W - x0, 76);
    open.forEach(gx => this.addWall(gx - 16, 0, 32, 40));
    this.addWall(0, H - 62, W, 62); this.addWall(0, 0, 40, H); this.addWall(W - 40, 0, 40, H);
    const grid = LX.Art.buildGrid(C);
    grid.forEach((row, y) => { let s = -1; for (let x = 0; x <= row.length; x++) { const wtr = row[x] === 'water';
      if (wtr && s < 0) s = x; if (!wtr && s >= 0) { this.addWall(tp(s) + 3, tp(y) + 2, tp(x - s) - 6, T - 2); s = -1; } } });
  }
  buildGarlands() {
    (C.map.garlands || []).forEach(([x1, y1, x2], i) => {
      const ax = Math.round(tp(x1)), bx = Math.round(tp(x2)), ay = Math.round(tp(y1)) - 29, w = bx - ax, key = 'garland' + i;
      if (!this.textures.exists || !this.textures.exists(key)) { const t = this.textures.addCanvas(key, LX.Art.garland(w)); t.add(0, 0, 0, 0, w, 16); t.add(1, 0, 0, 16, w, 16); }
      this.animated.push({ img: this.add.image(ax, ay, key, 0).setOrigin(0).setDepth(8000), n: 2, every: 520, phase: i * 0.5, f: 0 });
    });
  }
  buildAmbient() {
    this.flies = [[16.5, 6.5], [20, 16], [33, 27], [12, 26.5], [44, 12]].map(([hx, hy], i) => {
      const s = this.add.sprite(tp(hx), tp(hy), 'fly', 0).setDepth(8500).play('fly'); s.setTint([0xffffff, 0xffd34d, 0xff9ec4, 0xa8d8ff, 0xffe2a8][i]);
      return { s, hx: tp(hx), hy: tp(hy), a: 0.5 + Math.random() * 0.5, b: 0.9 + Math.random() * 0.6, ph: Math.random() * 6 };
    });
    const pd = LX.Art.cache.pond;
    this.ducks = [0, 1].map(i => { const y0 = pd.y + 26 + i * 26, s = this.add.sprite(pd.x + 30 + i * 50, y0, 'duck', 0).setOrigin(0.5, 1).play('duck');
      return { s, y0, vx: i ? 7 : -6, min: pd.x + 16, max: pd.x + pd.w - 16, ph: i * 2 }; });
    this.clouds = [0, 1].map(i => ({ img: this.add.image(Math.random() * this.W, 140 + i * 280, 'cloud').setDepth(9000).setAlpha(0.07).setScale(2), v: 5 + i * 2 }));
  }
  startIntroPan() {
    const cam = this.cameras.main; cam.stopFollow(); cam.centerOn(430, 300);
    if (this.panTween) this.panTween.stop();
    const sx = cam.scrollX;
    this.panTween = this.tweens.add({ targets: cam, scrollX: { from: sx - 110, to: sx + 150 }, duration: 16000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  startPlaying() {
    if (this.panTween) { this.panTween.stop(); this.panTween = null; }
    const s = C.spawn; this.placePlayer(tp(s.x), tp(s.y), s.dir); LX.UI.setZaehler(null);
  }
  placePlayer(x, y, dir) {
    const p = this.spawnPlayer(x, y, dir), cam = this.cameras.main;
    cam.centerOn(p.x, p.y - 12); cam.startFollow(p, true, 0.14, 0.14, 0, 12);
    this.spawnBuddy();
  }
  toStart() { this.removePlayer(); this.startIntroPan(); }
  rastPunkt() { return C.arztRast || C.spawn; }   // 1.8: im Dorf zurück zum Consultorio
  afterBattle(r) { this.nachVersteckKampf(r); }

  update(time, dt) {
    this.updateAmbient(time, dt); this.updateGras(time, dt); this.updateLeben(time, dt);
    this.npcs.forEach(n => this.updateNpc(n, dt));
    if (!this.player) return;
    this.stepPlayer(); this.updateBuddy(); this.followEmotes();
    // durch ein offenes Tor laufen → Lernraum
    const p = this.player;
    if (!this.transitioning) for (const g of this.portals) if (Math.abs(p.x - g.x) < 15 && p.y < g.y - 6) { this.enterRoom(g.room, g.ziel); break; }
    this.areaTimer -= dt; if (this.areaTimer <= 0) { this.areaTimer = 300; this.updateArea(); }
  }
  enterRoom(roomId, ziel) {
    // 2.0: Tore können auch in eine Teilkarte führen (ziel: { szene: 'gebiet', id, spawn })
    if (ziel) { this.fadeTo(() => { this.removePlayer(); this.scene.sleep(); this.scene.run(ziel.szene === 'gebiet' ? 'gebiet' : 'room', ziel.szene === 'gebiet' ? { id: ziel.id, spawn: ziel.spawn } : { room: ziel.id, spawn: ziel.spawn }); }); return; }
    this.fadeTo(() => { this.scene.sleep(); this.scene.run('room', { room: roomId }); });
  }
  onWake(data) {
    if (data && 'result' in data) { this.onBattleWake(data); return; }   // 1.7: Kampf aus dem hohen Gras im Dorf
    const r = data && C.returns[data.from];
    this.input.keyboard.resetKeys(); this.transitioning = false;
    if (r) this.placePlayer(tp(r.x), tp(r.y), r.dir); else this.refreshBuddy();
    if (r && LX.Spielstand.flag('tutorialFertig')) LX.Spielstand.setOrt({ szene: 'world' });   // 1.6: Neustart dann im Dorf
    this.cameras.main.fadeIn(220, 20, 14, 12);
    LX.Game.active = this; this.areaTimer = 0; LX.UI.setZaehler(null);
    if (LX.U2) LX.U2.welt(this);
  }
  updateArea() {
    const p = this.player, tx = p.x / T, ty = p.y / T;
    const a = C.areas.find(({ r: [x, y, w, h] }) => tx >= x && tx < x + w && ty >= y && ty < y + h);
    LX.UI.setLocation(a ? a.name : C.defaultArea);
  }
  updateAmbient(time, dt) {
    const sec = dt / 1000, t = time / 1000;
    this.animateFrames(time);
    this.swayTimer -= dt;
    if (this.swayTimer <= 0) { this.swayTimer = 120; for (const tr of this.trees) { const f = Math.sin(time / 700 - tr.x * 0.012 + tr.y * 0.006) > 0.55 ? 1 : 0; if (f !== tr._f) { tr._f = f; tr.setFrame(f); } } }
    for (const f of this.flies) { f.s.x = f.hx + Math.sin(t * f.a + f.ph) * 22; f.s.y = f.hy + Math.sin(t * f.b * 1.3 + f.ph) * 10 - 6; f.s.setFlipX(Math.cos(t * f.a + f.ph) < 0); }
    for (const d of this.ducks) { d.s.x += d.vx * sec; if (d.s.x < d.min || d.s.x > d.max) { d.vx *= -1; d.s.x = Math.max(d.min, Math.min(d.max, d.s.x)); } d.s.setFlipX(d.vx > 0); d.s.y = d.y0 + Math.sin(t * 0.9 + d.ph) * 3; d.s.setDepth(d.s.y); }
    for (const c of this.clouds) { c.img.x += c.v * sec; if (c.img.x > this.W + 140) c.img.x = -140; }
  }
}

/* ===================== Innenräume: Tutorial-Zwischenraum und (1.5) Schule ===================== */
class RoomScene extends MapScene {
  constructor() { super('room'); }
  create(data) {
    this.sceneKey = 'room';
    const id = (data && data.room) || 'raum_b1_u1_acercate', R = this.R = C.rooms[id], LS = LX.Lernstoff;
    this.roomId = id; this.abschnitt = LS.abschnitt(R.abschnitt); this.npcDefs = R.npcs || [];
    this.quellen = []; this.zaehlerZonen = null; this.buschInteraktiv = true;
    const W = R.w * T, H = R.h * T, WALL = this.WALLPX = R.wall * T;
    this.initMap(W, H);
    if (LX.U2) LX.U2.vorher(this, R);   // 2.0: Grafik der Casa erst beim Betreten
    this.cameras.main.setBackgroundColor('#241a17');
    const key = 'room-' + id;
    if (!this.textures.exists || !this.textures.exists(key)) this.textures.addCanvas(key, LX.Art.roomGround(R, LS));
    this.add.image(0, 0, key).setOrigin(0).setDepth(0);
    const ex = tp(R.exit.x);
    this.addWall(0, 0, W, WALL + 2); this.addWall(0, 0, 10, H); this.addWall(W - 10, 0, 10, H);
    this.addWall(0, H - 10, ex - 18, 10); this.addWall(ex + 18, H - 10, W - ex - 18, 10); this.addWall(ex - 18, H + 6, 36, 10);
    (R.objects || []).forEach(o => this.buildObject(o));
    if (R.treppenloch29) { this.addWall(ex - 25, H - 58, 6, 58); this.addWall(ex + 19, H - 58, 6, 58); }   // 2.9: Geländer am Treppenloch
    // die leuchtende Tür (einziger Weg aus dem Zwischenraum in die große Welt)
    if (R.tuer) {
      const tx = tp(R.tuer.x);
      this.tuer = this.add.sprite(tx, WALL + 1, 'tuer', 0).setOrigin(0.5, 1).setDepth(WALL - 1);
      this.tuerIt = { name: R.tuer.name, x: tx, y: WALL + 8, r: 22, bx: tx, by: WALL - 50, act: 'Ansehen', onUse: (t, done) => this.useTuer(done) };
      this.interactables.push(this.tuerIt); this.updateTuer(false);
      this.tuer.setInteractive({ useHandCursor: true }); this.tuer.on('pointerdown', () => this.tapTo(this.tuerIt));
    } else this.tuer = null;
    // Türen in der oberen Wand zu anderen Räumen (Schule); hineinlaufen oder E
    this.tueren = (R.tueren || []).map(d => {
      const it = { name: d.name, x: tp(d.x), y: WALL + 8, r: 18, bx: tp(d.x), by: WALL - 34, act: 'Eintreten', onUse: (t, done) => { done(); this.goTo(d.ziel); } };
      this.interactables.push(it); return { d, x: tp(d.x) };
    });
    // Wandschmuck mit Text (Pinnwand, Glocke, Tafel …): untersuchen, Wörter finden
    (R.deko || []).forEach(d => { if (!d.talk) return;
      this.interactables.push({ name: d.talk.name, pages: d.talk.pages, act: 'Ansehen', x: tp(d.x), y: WALL + 7, r: 18, bx: tp(d.x), by: WALL - 30, o: d });
      this.addQuelle(d.x, R.wall, d.talk.pages); });
    this.interactables.push({ name: R.exit.name, x: ex, y: H - 8, r: 18, noBubble: true, act: 'Gehen', onUse: () => this.exitRoom() });
    // NPCs mit Gesprächen
    this.byId = {};
    (R.npcs || []).forEach(n => {
      const extra = n.dialog ? { dialog: n.dialog, onUse: (t, done) => this.startDialog(t, done) } : {};
      const { npc } = this.buildNpc(n, extra); this.byId[n.id] = npc;
    });
    this.buildVerstecke(R.verstecke);
    this.buildGras(R.gras); this.buildLeben(R.leben);   // 1.7
    // Spielfigur, Begleiter und Kamera
    const s = this.spawnAus(R, data && data.spawn); this.spawnPlayer(tp(s.x), tp(s.y), s.dir); this.spawnBuddy();
    this.cameras.main.setZoom(this.zoomFor(this.scale.width, this.scale.height)); this.followCam(true);
    this.cameras.main.fadeIn(220, 20, 14, 12);
    this.input.keyboard.resetKeys();
    LX.UI.setLocation(R.name || LS.label(R.abschnitt), true);
    // gezähmt: ein wilder Holamander taucht im Lichtfleck nach der Wartezeit wieder auf (Wiederfangen, Merge-Grundlage)
    if (R.holamander && this.gezaehmt() && this.wildBereit(R.holamander.versteck)) this.spawnWild(R.holamander, false);
    this._wake = (sys, d) => this.onBattleWake(d); this.events.on('wake', this._wake); this.events.once('shutdown', () => this.events.off('wake', this._wake));
    LX.Game.active = this;
    if (LX.U2) LX.U2.nachher(this, R);
    this.updateZaehler();
  }
  ortId() { return this.roomId; }
  gezaehmt() { return LX.Spielstand.flag('holamanderGezaehmt'); }
  rastPunkt() { return this.R.rast || this.R.spawn; }
  followCam(snap) {
    const cam = this.cameras.main, z = cam.zoom, vw = cam.width / z, vh = cam.height / z, p = this.player; if (!p) return;
    const mx = vw >= this.W ? this.W / 2 : Math.max(vw / 2, Math.min(this.W - vw / 2, p.x));
    const my = vh >= this.H ? this.H / 2 : Math.max(vh / 2, Math.min(this.H - vh / 2, p.y - 12));
    const tx = mx - cam.width / 2, ty = my - cam.height / 2, k = snap ? 1 : 0.14;
    cam.scrollX += (tx - cam.scrollX) * k; cam.scrollY += (ty - cam.scrollY) * k;
  }
  /* ---------- leuchtende Tür ---------- */
  updateTuer(neu) {
    if (!this.tuer) return; const offen = this.gezaehmt();
    if (offen) { this.tuer.play('tuer-glow', true); this.tuerIt.act = 'Hindurchgehen'; if (neu) { this.cameras.main.shake(140, 0.002); } }
    else { this.tuer.anims && this.tuer.anims.stop && this.tuer.anims.stop(); this.tuer.setFrame(0); this.tuerIt.act = 'Ansehen'; }
  }
  useTuer(done) {
    const R = this.R;
    if (!this.gezaehmt()) { LX.UI.openDialog(R.tuer.name, R.tuer.zu, done); return; }
    done(); this.fadeTo(() => { this.removePlayer(); this.scene.stop(); this.scene.run('gebiet', { id: R.tuer.ziel }); });
  }
  afterTalk() { this.checkWild(); this.updateZaehler(); }
  /* ---------- Holamander: Pflicht-Hinweis, Zähmung, Wiederauftauchen ---------- */
  checkWild() {
    const H = this.R.holamander; if (!H || this.wild || this.gezaehmt() || this.wildWeg) return;
    if (LX.Sammlung.count() < LX.Monster.erscheintAb(H.monster)) return;   // Schwelle aus den Daten (mindestens Fangschwelle)
    this.cutscene = true;
    this.spawnWild(H, true, () => {
      const m = this.byId[H.hinweisWer]; if (m) { this.faceToward(m, this.wild.s.x, this.wild.s.y); this.emote(m.sprite, 'ausruf', 1200); }
      this.time.delayedCall(500, () => this.zeigeHinweis(() => { this.cutscene = false; }));
    });
  }
  // Pflicht im Tutorial: eine Figur erklärt, dass überall Wortmonster lauern, die man bekämpfen und fangen kann
  zeigeHinweis(then) {
    const H = this.R.holamander;
    if (LX.Spielstand.flag('hinweisMonster')) { LX.UI.openDialog('', [LX.Content.battle.erscheint], then); return; }
    this.talkScene(H.hinweis, complete => { if (complete) LX.Spielstand.setFlag('hinweisMonster', true); if (then) then(); });
  }
  useWild() {
    if (!this.gezaehmt() && !LX.Spielstand.flag('hinweisMonster')) { this.zeigeHinweis(() => {}); return; }   // erst der Hinweis, dann der Kampf
    super.useWild();
  }
  afterBattle(r, info) {
    if (this.nachVersteckKampf(r)) return;
    const H = this.R.holamander; if (!H) return;
    if (r === 'caught' || r === 'besiegt') {
      const ersterFang = r === 'caught' && !this.gezaehmt();
      this.wildErledigt();
      if (ersterFang) {
        LX.Spielstand.setFlag('holamanderGezaehmt', true); this.refreshBuddy(); this.cutscene = true;
        this.time.delayedCall(450, () => { this.updateTuer(true); this.talkScene(H.gezaehmt, () => { this.cutscene = false; }); });
      }
    }
  }
  exitRoom() {
    if (this.R.exit.ziel) { this.goTo(this.R.exit.ziel); return; }
    this.fadeTo(() => { const id = this.roomId; this.removePlayer(); this.scene.stop(); this.scene.wake('world', { from: id }); });
  }
  update(time, dt) {
    this.animateFrames(time);
    this.npcs.forEach(n => this.updateNpc(n, dt));
    this.updateWild(); this.followEmotes(); this.updateLeben(time, dt);
    if (this.u2) LX.U2.update(this, time, dt);
    if (!this.player) return;
    this.stepPlayer(); this.updateBuddy(); this.updateVerstecke(dt); this.updateGras(time, dt);
    this.followCam(false);
    const p = this.player;
    if (this.transitioning || this.cutscene || LX.UI.isBlocking()) return;
    if (p.y > this.H - 12 && Math.abs(p.x - tp(this.R.exit.x)) < 18) { this.exitRoom(); return; }
    for (const d of this.tueren) if (p.y < this.WALLPX + 10 && Math.abs(p.x - d.x) < 9) { this.goTo(d.d.ziel); return; }
    this.zTimer -= dt; if (this.zTimer <= 0) { this.zTimer = 400; this.updateZaehler(); }
  }
}

/* ===================== Große Welt: Teilkarte ===================== */
function gebietTrees(G) {
  const W = G.w * T, H = G.h * T, out = [], R = LX.Art.rng(91), kinds = ['wald', 'round', 'wald', 'wald', 'olive'];
  const frei = G.objects.filter(o => o.k === 'gate').map(posOf).concat(G.durchgang ? [{ x: tp(G.durchgang.x), y: tp(G.durchgang.y) }] : []).concat((G.waldLuecken || []).map(([x, y]) => ({ x: tp(x), y: tp(y) })));   // 2.0: Lücken für Ausgänge
  const add = (x, y) => { if (y < H + 30 && frei.some(g => Math.abs(g.x - x) < 44 && Math.abs(g.y - y) < 60)) return; out.push({ k: 'tree', v: kinds[Math.floor(R() * kinds.length)], px: Math.round(x), py: Math.round(y) }); };
  for (let x = -4; x < W + 16; x += 21) { add(x + R() * 6, 22 + R() * 4); add(x + 10 + R() * 6, 44 + R() * 4); add(x + R() * 6, H - 4 + R() * 4); add(x + 10 + R() * 6, H + 16); add(x + R() * 6, H + 38); add(x + 10 + R() * 6, H + 60); add(x + R() * 6, H + 82); }
  for (let y = 64; y < H - 10; y += 21) { add(6 + R() * 4, y + R() * 5); add(24 + R() * 4, y + 10 + R() * 5); add(W - 6 - R() * 4, y + R() * 5); add(W - 24 - R() * 4, y + 10 + R() * 5); }
  return out;
}
LX.gebietBaeume = gebietTrees;   // 2.0: für Erreichbarkeitstests
class GebietScene extends MapScene {
  constructor() { super('gebiet'); }
  create(data) {
    this.sceneKey = 'gebiet'; this.durchOffen = false;
    const id = (data && data.id) || 'u1_eingang', G = this.G = C.gebiete[id]; this.gebietId = id; this.npcDefs = G.npcs || [];
    this.quellen = []; this.zaehlerZonen = G.zaehler || null; this.buschInteraktiv = true;
    const W = G.w * T, H = G.h * T, fertig = LX.Spielstand.flag('tutorialFertig');
    this.allObjects = G.objects.concat(G.keinWald ? (G.waldUnten ? gebietTrees(G).filter(o => o.py > G.h * T - 8) : []) : gebietTrees(G));   // 2.0: keinWald = eigene Ränder (Straße, Garten), waldUnten = nur Bäume am unteren Rand
    const key = 'ground-' + id, pseudo = { map: { w: G.w, h: G.h, tile: T, ground: G.ground, beds: G.beds || [], gras: G.gras || [], kanten: G.kanten || [], decals29: G.decals29 || [] } };
    if (!this.textures.exists || !this.textures.exists(key)) this.textures.addCanvas(key, LX.Art.ground(pseudo, this.allObjects.map(o => ({ ...posOf(o), sw: (TYPES[o.k] || {}).sw || 0 }))));
    this.initMap(W, H);
    if (LX.U2) LX.U2.vorher(this, G);
    this.cameras.main.setBackgroundColor('#2f5a2c');
    this.add.image(0, 0, key).setOrigin(0).setDepth(0);
    this.addWall(0, 0, W, 34); this.addWall(0, 0, 20, H); this.addWall(W - 20, 0, 20, H); this.addWall(0, H - 6, W, 6);
    this.buildTeich(pseudo);
    this.allObjects.forEach(o => this.buildObject(o));
    this.buildKanten(G.kanten); this.buildGras(G.gras); this.buildLeben(G.leben);   // 1.7
    // Durchgang zurück in den Zwischenraum (schließt sich nach dem Tutorial)
    const D = G.durchgang;
    if (D) { const dx = tp(D.x), dy = tp(D.y);
      this.durch = this.add.sprite(dx, dy, 'durchgang', 0).setOrigin(0.5, 1).setDepth(dy - 120);   // liegt immer hinter der Figur
      this.addWall(dx - 30, dy - 22, 60, 22);
      this.durchIt = { name: D.name, x: dx, y: dy - 26, r: 22, bx: dx, by: dy - 46, act: 'Ansehen', onUse: (t, done) => LX.UI.openDialog(D.name, D.zu, done) };
      this.interactables.push(this.durchIt); }
    else this.durch = null;
    // Übergänge in andere Teilkarten (z. B. durch das Parktor)
    this.portale = (G.portale || []).filter(q => !q.nachTutorial || fertig);
    this.torScharf = false;   // 8.0: Ausgänge lösen erst aus, wenn die Figur nach der Ankunft einmal draußen stand (kein Hin und Her)
    if (fertig) this.oeffneDurchgang();
    // NPCs (Señora Luz und die neuen Figuren stehen erst nach dem Tutorial hier)
    this.byId = {};
    (G.npcs || []).forEach(n => { if (n.nachTutorial && !fertig) return; this.addNpc(n); });
    this.buildVerstecke(G.verstecke);
    // Spielfigur
    const sp = this.spawnAus(G, data && data.spawn);
    this.spawnPlayer(tp(sp.x), tp(sp.y), sp.dir); this.spawnBuddy();
    // Kamera darf unten etwas über den Rand hinaus (Wald), damit die Figur nicht hinter dem Dialogfenster steht
    const cam = this.cameras.main; cam.setBounds(0, 0, W, H + 72); cam.setRoundPixels(true); cam.centerOn(this.player.x, this.player.y - 12); cam.startFollow(this.player, true, 0.14, 0.14, 0, 12);
    cam.fadeIn(300, 20, 14, 12);
    this.input.keyboard.resetKeys(); this.areaTimer = 0;
    this._wake = (sys, d) => this.onBattleWake(d); this.events.on('wake', this._wake); this.events.once('shutdown', () => this.events.off('wake', this._wake));
    LX.Game.active = this; LX.Game.gebiet = this;
    if (!fertig && G.tutorial) { if (this.durch) this.durch.play('durchgang-glow'); this.startTutorial(); }
    else {
      LX.Spielstand.setOrt({ szene: 'gebiet', id: this.gebietId });   // beim nächsten Start geht es am Rastpunkt dieses Gebiets weiter
      if (G.holamander && this.wildBereit(G.holamander.versteck)) this.spawnWild(G.holamander, false);
    }
    if (LX.U2) LX.U2.nachher(this, G);
    if (LX.Passierschein) LX.Passierschein.pruefe(this);   // 2.5: grauer Herr hinter dem Tor (Freischaltung der Teamkämpfe)
    this.updateZaehler();
  }
  ortId() { return this.gebietId; }
  // 1.6: der Durchgang bleibt nach dem Tutorial offen und führt über den Zwischenraum zurück nach Villapalabra
  oeffneDurchgang() {
    const D = this.G.durchgang; if (!D || !D.offen || !this.durch || this.durchOffen) return; this.durchOffen = true;
    this.durch.play('durchgang-glow'); this.durch.anims.timeScale = 0.6;
    Object.assign(this.durchIt, { act: D.offen.act, onUse: (t, done) => { done(); this.goTo(D.offen.ziel); } });
    this.portale.push({ r: D.offen.r, ziel: D.offen.ziel });
  }
  // Teich mit Wasser-Frames, Ufer als Hindernis, Enten und Schmetterlinge (Park)
  buildTeich(pseudo) {
    this.ducks = []; this.flies = [];
    if (!this.G.ground.some(g => g.t === 'water')) return;
    const pk = 'pond-' + this.gebietId; let pd = LX.Art.cache[pk];
    if (!pd) { pd = LX.Art.cache[pk] = LX.Art.pond(pseudo); const t = this.textures.addCanvas(pk, pd.canvas); for (let i = 0; i < 3; i++) t.add(i, 0, i * pd.w, 0, pd.w, pd.h); }
    this.pondInfo = pd; this.animated.push({ img: this.add.image(pd.x, pd.y, pk, 0).setOrigin(0).setDepth(0.5), n: 3, every: 300, phase: 0, f: 0 });
    LX.Art.buildGrid(pseudo).forEach((row, y) => { let s = -1; for (let x = 0; x <= row.length; x++) { const wtr = row[x] === 'water';
      if (wtr && s < 0) s = x; if (!wtr && s >= 0) { this.addWall(tp(s) + 3, tp(y) + 2, tp(x - s) - 6, T - 2); s = -1; } } });
    const n = (this.G.teich && this.G.teich.enten) || 2;
    for (let i = 0; i < n; i++) { const y0 = pd.y + 26 + i * 30, s = this.add.sprite(pd.x + 30 + i * 46, y0, 'duck', 0).setOrigin(0.5, 1).play('duck');
      this.ducks.push({ s, y0, vx: i % 2 ? 7 : -6, min: pd.x + 16, max: pd.x + pd.w - 16, ph: i * 2 }); }
    this.flies = (this.G.beds || []).slice(0, 5).map(([bx, by], i) => {
      const s = this.add.sprite(tp(bx + 1), tp(by), 'fly', 0).setDepth(8500).play('fly'); s.setTint([0xffffff, 0xffd34d, 0xff9ec4, 0xa8d8ff, 0xffe2a8][i % 5]);
      return { s, hx: tp(bx + 1), hy: tp(by), a: 0.5 + Math.random() * 0.5, b: 0.9 + Math.random() * 0.6, ph: Math.random() * 6 };
    });
  }
  updateTeich(time, dt) {
    const sec = dt / 1000, t = time / 1000;
    for (const f of this.flies) { f.s.x = f.hx + Math.sin(t * f.a + f.ph) * 22; f.s.y = f.hy + Math.sin(t * f.b * 1.3 + f.ph) * 10 - 6; f.s.setFlipX(Math.cos(t * f.a + f.ph) < 0); }
    for (const d of this.ducks) { d.s.x += d.vx * sec; if (d.s.x < d.min || d.s.x > d.max) { d.vx *= -1; d.s.x = Math.max(d.min, Math.min(d.max, d.s.x)); } d.s.setFlipX(d.vx > 0); d.s.y = d.y0 + Math.sin(t * 0.9 + d.ph) * 3; d.s.setDepth(d.s.y); }
  }
  onResize(gs) { const cam = this.cameras.main, w = gs.width, h = gs.height; cam.setSize(w, h); cam.setZoom(Math.max(this.zoomFor(w, h), Math.ceil(w / this.W), Math.ceil(h / (this.H + 72)))); }
  addNpc(n, at) {
    const def = at ? Object.assign({}, n, { x: at[0], y: at[1] }) : n;
    const extra = n.dialog ? { dialog: n.dialog, onUse: (t, done) => this.startDialog(t, done) } : {};
    const { npc } = this.buildNpc(def, extra); this.byId[n.id] = npc;
    if (this.player) this.colliders.push(this.physics.add.collider(this.player, npc.sprite));
    return npc;
  }
  rastPunkt() { return this.G.rast; }
  /* ---------- Serpiente-Tutorial: grauer Herr, Angriff, Flucht, Erklär-NPC ---------- */
  startTutorial() {
    const tut = this.G.tutorial; this.cutscene = true;
    const gx = tp(tut.grauer[0]), gy = tp(tut.grauer[1]);
    this.grauer = this.add.sprite(gx, gy, 'chr-grauer', 0).setOrigin(0.5, 1).setDepth(gy).play('grauer-idle-down');
    this.grauerSh = this.add.image(gx, gy - 1, 'misc', 'shadow').setDepth(1);
    this.byId.grauer = { sprite: this.grauer, def: { fixed: true } };
    const sx = tp(tut.serpiente[0]), sy = tp(tut.serpiente[1]);
    this.serp = this.add.sprite(sx, sy, LX.Art.weltKey('mon_serpiente', true, 1), 0).setOrigin(0.5, 1).setDepth(sy).play(LX.Art.weltKey('mon_serpiente', true, 1));
    this.serpSh = this.add.image(sx, sy - 1, 'misc', 'shadow').setDepth(1);
    this.time.delayedCall(700, () => {
      this.emote(this.grauer, 'ausruf', 1000);
      this.talkScene(tut.start, () => {
        const p = this.player;
        this.emote(this.serp, 'ausruf', 700);
        this.tweens.add({ targets: this.serp, y: p.y - 12, duration: 260, ease: 'Quad.easeIn', onComplete: () => {
          this.cameras.main.shake(160, 0.006);
          this.enterBattle({ monster: 'mon_serpiente', mode: 'tutorial', outdoor: true });
        } });
      });
    });
  }
  afterBattle(r, info) {
    if (info && info.mode === 'tutorial') { this.endTutorial(); return; }
    if (this.nachVersteckKampf(r)) return;
    if (r === 'caught' || r === 'besiegt') this.wildErledigt();
  }
  endTutorial() {
    const tut = this.G.tutorial, W = this.W; this.cutscene = true;
    // Serpiente kriecht zurück zum grauen Herrn, beide fliehen
    this.serp.setPosition(tp(tut.serpiente[0]), tp(tut.serpiente[1]) - 8); this.serp.setFlipX(true);
    this.time.delayedCall(400, () => this.talkScene(tut.flucht, () => {
      this.grauer.play('grauer-walk-right'); this.emote(this.grauer, 'wolke', 900);
      const ziel = { x: tp(tut.weg[0]) + 30, y: tp(tut.weg[1]) };
      this.tweens.add({ targets: [this.grauer], x: ziel.x, y: ziel.y, duration: 1500, ease: 'Linear' });
      this.tweens.add({ targets: [this.serp], x: ziel.x - 12, y: ziel.y + 4, duration: 1500, ease: 'Linear', onComplete: () => {
        [this.grauer, this.grauerSh, this.serp, this.serpSh].forEach(o => o.destroy()); delete this.byId.grauer;
        this.luzKommt();
      } });
      this.grauerSh.setVisible(false); this.serpSh.setVisible(false);
    }));
  }
  luzKommt() {
    const tut = this.G.tutorial, def = this.G.npcs.find(n => n.id === 'npc_luz');
    const n = this.addNpc(def, tut.luzVon); n.scripted = true; n.sprite.play('luz-walk-right');
    this.tweens.add({ targets: n.sprite, x: tp(tut.luzNach[0]), y: tp(tut.luzNach[1]), duration: 1700, ease: 'Linear', onComplete: () => {
      n.scripted = false; this.faceToward(n, this.player.x, this.player.y); n.talking = true;
      this.talkScene(tut.erklaerung, () => {
        n.talking = false;
        // der Durchgang schließt sich: P/S sind jetzt im neuen Bereich
        this.durch.anims && this.durch.anims.stop && this.durch.anims.stop(); this.durch.setFrame(0); this.cameras.main.shake(220, 0.003);
        LX.Spielstand.setFlag('tutorialFertig', true); LX.Spielstand.setOrt({ szene: 'gebiet', id: this.gebietId });
        // jetzt kommen die Figuren vor der Schule dazu, und das Parktor ist offen
        (this.G.npcs || []).forEach(m => { if (m.nachTutorial && !this.byId[m.id]) this.addNpc(m); });
        this.portale = (this.G.portale || []).slice();
        LX.UI.openDialog('', [tut.schliesst], () => { this.cutscene = false; this.oeffneDurchgang(); this.updateZaehler(); });
      });
    } });
  }
  updateArea() {
    const p = this.player, tx = p.x / T, ty = p.y / T, G = this.G;
    const a = (G.areas || []).find(({ r: [x, y, w, h] }) => tx >= x && tx < x + w && ty >= y && ty < y + h);
    LX.UI.setLocation(LX.Text.fmt(a ? (G.bereich || 'Unidad 1') + ' · ' + a.name : G.name), true);
  }
  update(time, dt) {
    this.animateFrames(time);
    this.swayTimer -= dt;
    if (this.swayTimer <= 0) { this.swayTimer = 120; for (const tr of this.trees) { const f = Math.sin(time / 700 - tr.x * 0.012 + tr.y * 0.006) > 0.55 ? 1 : 0; if (f !== tr._f) { tr._f = f; tr.setFrame(f); } } }
    this.npcs.forEach(n => this.updateNpc(n, dt));
    this.updateWild(); this.followEmotes(); this.updateTeich(time, dt); this.updateGras(time, dt); this.updateLeben(time, dt);
    if (this.u2) LX.U2.update(this, time, dt);
    if (this.grauer) { this.grauer.setDepth(this.grauer.y); if (this.serp) this.serp.setDepth(this.serp.y); }
    if (!this.player) return;
    this.stepPlayer(); this.updateBuddy(); this.updateVerstecke(dt);
    this.areaTimer -= dt; if (this.areaTimer <= 0) { this.areaTimer = 300; this.updateArea(); this.updateZaehler(); }
    // durch ein Tor in die nächste Teilkarte
    const p = this.player;
    if (!this.transitioning && !this.cutscene && !LX.UI.isBlocking()) { let drin = null; for (const q of this.portale) { let [x, y, w, h] = q.r;
      // 8.0: Ausgänge am Kartenrand liegen hinter der Randmauer (20 px seitlich, 34 px oben). Der Auslöser reicht deshalb bis an die Mauer heran.
      if (x + w >= this.G.w) { const l = Math.min(x, this.G.w - 1.8); w = x + w - l; x = l; } if (x <= 0) w = Math.max(w, 1.8 - x); if (y <= 0) h = Math.max(h, 2.7 - y);
      if (p.x >= tp(x) && p.x < tp(x + w) && p.y >= tp(y) && p.y < tp(y + h)) { drin = q; break; } }
      if (!drin) this.torScharf = true; else if (this.torScharf) this.goTo(drin.ziel); }
  }
  afterTalk() { this.updateZaehler(); }
}

/* ===================== Kampfbühne ===================== */
class BattleScene extends Phaser.Scene {
  constructor() { super('battle'); }
  create(data) {
    this.data0 = data; const mode = data.mode;
    // 1.9.6: Schalter (lernlogik.darstellung.schalter, ?aus= / #aus-) – abgeschaltet wie in 1.9.5
    const D = LX.Darstellung; this.lay2 = !!(D && D.an('kampf') && LX.KampfLayout); this.anim2 = !!(D && D.an('angriff') && LX.AngriffAnim);
    this.cameras.main.setBackgroundColor(data.outdoor ? '#7cc35a' : '#3a2a22');
    let bgKey = data.outdoor ? 'bt-bg-out' : 'bt-bg';
    if (this.lay2) bgKey = D.sicher('Hintergrund', () => LX.Art.kampfHintergrund(this, LX.Art.kampfOrtBild(data.ort, data.outdoor, mode, (D.werte('kampfLayout') || {}).hintergrund)), bgKey);
    this.bg = this.add.image(0, 0, bgKey).setDepth(0);
    // 2.6: neue Arena (Kulisse, Boden, Kampfplatz, Licht, Umgebung) – bei einem Fehler bleibt der alte Hintergrund
    this.arena = null; this.keAn = !!(LX.Kampfeffekte && LX.Darstellung.an('attacken'));   // 2.6: Besiegt/Wechsel/Heilen/Atmen
    if (this.lay2 && LX.Arena && LX.ArenaBild && D.an('arena')) {
      const th = LX.Art.kampfOrtBild(data.ort, data.outdoor, mode, (D.werte('kampfLayout') || {}).hintergrund);
      this.arena = D.sicher('Arena', () => LX.Arena.neu(this, th), null);
    }
    this.platFoe = this.add.image(0, 0, 'bt-foe').setDepth(1);
    this.platAlly = this.add.image(0, 0, 'bt-ally').setDepth(1);
    const fKor = data.shiny ? 's' : data.korrupt != null ? !!data.korrupt : mode === 'tutorial', fSt = data.stufe || 1;   // 4.6: 's' = Shiny-Farben (js/shiny-46.js)
      // 2.5: Gegner mit Stufe (Trainer) und gekettete Monster der grauen Herren
    if (LX.Art.sicherKampfTextur) LX.Art.sicherKampfTextur(this, data.monster, fSt, fKor);
    const fk = LX.Art.kampfKey(data.monster, fSt, fKor);
    if (LX.Art.kampfAnim) LX.Art.kampfAnim(this, data.monster, fSt, fKor);
    this.foe = this.add.sprite(0, 0, fk, 0).setOrigin(0.5, 1).setDepth(5).play(fk + '-idle');
    this.foeInfo = { art: data.monster, stufe: fSt, korrupt: fKor, key: fk };
    const gLook = mode === 'tutorial' ? 'grauer' : (data.gegner && data.gegner.look);   // Gegnerfigur rechts neben dem Monster (grauer Herr, Trainer)
    if (gLook && this.textures.exists('chr-' + gLook)) {
      this.grauer = this.add.image(0, 0, 'chr-' + gLook, 4).setOrigin(0.5, 1).setDepth(4).setScale(2);
      if (fKor === true) this.kette = this.add.image(0, 0, 'kette').setOrigin(0, 0.5).setDepth(4.5);
    }
    const fig = LX.Art.outfitKey(this, LX.State.figur, (LX.Spielstand.daten || {}).outfit, id => LX.Gegenstaende.get(id)), b = mode !== 'zaehmen' ? (data.team && LX.Teamkampf && LX.Teamkampf.startUid() ? LX.Monster.werte(LX.Teamkampf.startUid()) : LX.Monster.begleiter()) : null;
    this.allyInfo = null;
    if (b) {
      const sh = LX.Shiny ? (LX.Shiny.kE ? LX.Shiny.kE(b.uid) : LX.Shiny.k(b.art)) : false, k = LX.Art.kampfKey(b.art, b.stufe, sh);   // 4.6: eigenes Shiny
      if (sh) LX.Art.sicherKampfTextur(this, b.art, b.stufe, sh);
      if (LX.Art.kampfAnim) LX.Art.kampfAnim(this, b.art, b.stufe, sh);
      this.ally = this.add.sprite(0, 0, k, 0).setOrigin(0.5, 1).setDepth(6).setFlipX(true).play(k + '-idle');
      this.allyInfo = { art: b.art, stufe: b.stufe || 1, korrupt: sh, key: k };
      this.kid = this.add.image(0, 0, 'chr-' + fig, 12).setOrigin(0.5, 1).setDepth(7).setScale(2);
    } else { this.ally = this.add.image(0, 0, 'chr-' + fig, 12).setOrigin(0.5, 1).setDepth(6).setScale(2); this.kid = null; }
    if (this.lay2) {
      // Bodenschatten je Monster statt der Plattformen
      this.platFoe.setVisible(false); this.platAlly.setVisible(false);
      this.schFoe = this.add.image(0, 0, D.sicher('Schatten', () => LX.Art.kampfSchatten(this, this.foe.width || 80, this.foeInfo.art, this.foeInfo.stufe), 'bt-foe')).setOrigin(0.5, 0.5).setDepth(2);
      this.schAlly = this.add.image(0, 0, D.sicher('Schatten', () => LX.Art.kampfSchatten(this, this.allyInfo ? (this.ally.width || 80) : 24, this.allyInfo && this.allyInfo.art, this.allyInfo && this.allyInfo.stufe), 'bt-ally')).setOrigin(0.5, 0.5).setDepth(2);
      this.schKid = this.kid ? this.add.image(0, 0, D.sicher('Schatten', () => LX.Art.kampfSchatten(this, 24), 'bt-ally')).setOrigin(0.5, 0.5).setDepth(2) : null;
      // Tippen auf die Bühne überspringt eine laufende Animation
      this.input.on('pointerdown', () => { if (this.fxSkip) this.fxSkip(); });
      const vv = window.visualViewport, onVV = () => this.layout(this.scale.gameSize);
      if (vv) vv.addEventListener('resize', onVV);
      this.events.once('shutdown', () => { if (vv) vv.removeEventListener('resize', onVV); });
    }
    this.scale.on('resize', this.layout, this); this.events.once('shutdown', () => { this.scale.off('resize', this.layout, this); if (this.angriff) this.angriff.abbrechen(); if (this.arena) { try { this.arena.zerstoeren(); } catch (e) {} this.arena = null; } if (LX.Kampfeffekte) { try { LX.Kampfeffekte.weg(this); } catch (e) {} } if (LX.Battle.platziere) LX.Battle.platziere(null); });
    this.layout(this.scale.gameSize);
    LX.Game.active = this;
    LX.Battle.open({ monster: data.monster, mode, scene: this, ort: data.ort, team: data.team, gegner: data.gegner, stufe: fSt, level: data.level, korrupt: data.korrupt, shiny: data.shiny });
    if (this.lay2 && LX.Battle.platziere) LX.Battle.platziere(this.L);
    if (this.keAn) LX.Darstellung.sicher('Kampfauftritt (2.6)', () => LX.Kampfeffekte.intro(this), null);
  }
  layout(gs) {
    if (this.lay2) { const ok = LX.Darstellung.sicher('Kampf-Layout', () => { this.layout2(gs); return true; }, false); if (ok) return; this.lay2 = false; if (LX.Battle.platziere) LX.Battle.platziere(null); [this.schFoe, this.schAlly, this.schKid].forEach(o => o && o.setVisible(false)); this.platFoe.setVisible(true); this.platAlly.setVisible(true); }
    this.layoutAlt(gs);
  }
  layoutAlt(gs) {
    const w = gs.width, h = gs.height, cam = this.cameras.main; cam.setViewport(0, 0, w, h); cam.setSize(w, h);
    const z = Math.max(2, Math.floor(Math.min(w / 260, h / 230))); cam.setZoom(z);
    const vw = w / z, vh = h / z, cx = 320, cy = 240; cam.centerOn(cx, cy);
    const top = cy - vh / 2, left = cx - vw / 2, panel = Math.min(vh * 0.62, 416 / z + 16);   // unten liegt das Kampf-Fenster (höchstens 416 px)
    const usable = vh - panel, portrait = vw < vh;
    this.bg.setPosition(cx, cy);
    const fx = Math.round(left + vw * (portrait ? 0.64 : 0.66)), fy = Math.round(top + usable * (portrait ? 0.50 : 0.54));
    const ax = Math.round(left + vw * (portrait ? 0.30 : 0.28)), ay = Math.round(top + usable * 0.97);
    this.platFoe.setPosition(fx, fy - 4); this.foe.setPosition(fx, fy + 6); this.foeHome = { x: fx, y: fy + 6 };
    if (this.grauer) { this.grauer.setPosition(fx + 62, fy + 4); if (this.kette) this.kette.setPosition(fx + 22, fy - 2); this.grauerHome = { x: fx + 62, y: fy + 4 }; }
    this.platAlly.setPosition(ax, ay - 6);
    if (this.kid) { this.ally.setPosition(ax + 10, ay + 4); this.kid.setPosition(ax - 34, ay + 2); } else this.ally.setPosition(ax, ay + 4);
    this.allyHome = { x: this.ally.x, y: this.ally.y };
    this.buehneWelt = { x: Math.round(left), y: Math.round(top), w: Math.round(vw), h: Math.round(usable + 8) };   // 1.9.6: Spielraum der Angriffsanimation im alten Layout
  }
  // 1.9.6 (Teil A): Bühne links bzw. oben, Aufgabenfeld rechts bzw. unten – alle Maße aus LX.KampfLayout
  layout2(gs) {
    const D = LX.Darstellung, sicht = D.sicht(gs.width, gs.height), cam = this.cameras.main;
    const L = this.L = LX.KampfLayout.berechne(sicht.w, sicht.h, {
      safe: D.safe(), top: sicht.top, werte: D.werte('kampfLayout'),
      foe: { w: this.foe.width || 80, h: this.foe.height || 80 },
      ally: this.allyInfo ? { w: this.ally.width || 80, h: this.ally.height || 80 } : null,
      kid: this.kid ? { w: 16, h: 24, faktor: LX.KampfLayout.figurFaktor(D.werte('kampfLayout')) } : null,   // 2.4: Figur 3 × Skala
      extraFoe: this.grauer ? { w: 16, h: 24, faktor: LX.KampfLayout.figurFaktor(D.werte('kampfLayout')) } : null });
    const B = L.buehne;
    // Kamera zeigt genau die Bühne; Weltkoordinaten = Bildschirmkoordinaten
    cam.setViewport(B.x, B.y, B.w, B.h); cam.setZoom(1); cam.setScroll(B.x, B.y);
    const tw = this.bg.width || 640, th = this.bg.height || 480, k = Math.max(1, Math.ceil(Math.max(B.w / tw, B.h / th)));
    this.bg.setScale(k).setPosition(Math.round(B.x + B.w / 2), Math.round(B.y + B.h / 2));
    if (this.arena) { const ok = LX.Darstellung.sicher('Arena-Layout', () => { this.arena.layout(L); return true; }, false); this.bg.setVisible(!ok); if (!ok) { try { this.arena.zerstoeren(); } catch (e) {} this.arena = null; } }
    const s = L.s;
    this.foe.setScale(s).setPosition(L.foe.x, L.foe.y); this.foeHome = { x: L.foe.x, y: L.foe.y };
    this.ally.setScale(L.ally.s).setPosition(L.ally.x, L.ally.y); this.allyHome = { x: L.ally.x, y: L.ally.y };
    if (this.kid) { if (L.kid) this.kid.setVisible(true).setScale(L.kid.s).setPosition(L.kid.x, L.kid.y).setDepth(5.5); else this.kid.setVisible(false); }   // Figur halb hinter dem Monster
    if (this.schFoe) this.schFoe.setScale(s).setPosition(L.foe.x, L.foe.y - Math.round(s));
    if (this.schAlly) this.schAlly.setScale(L.ally.monster ? s : L.ally.s / 2).setPosition(L.ally.x, L.ally.y - Math.round(s));
    if (this.schKid) { this.schKid.setVisible(!!L.kid); if (L.kid) this.schKid.setScale(L.kid.s / 2).setPosition(L.kid.x, L.kid.y - Math.round(s)); }
    if (this.grauer && L.extra) {
      this.grauer.setScale(L.extra.s).setPosition(L.extra.x, L.extra.y); this.grauerHome = { x: L.extra.x, y: L.extra.y };
      if (this.kette) this.kette.setScale(s).setPosition(Math.round(L.foe.x + L.foe.w * 0.18), Math.round(L.foe.y - L.foe.h * 0.28));
    }
    if (this.angriff) this.angriff.abbrechen();          // laufende Animation endet sauber in der Ruhestellung
    if (LX.Battle.active && LX.Battle.platziere) LX.Battle.platziere(L);
  }
  screenPos(which) {
    if (this.lay2 && this.L && this.L.ok) { const z = which === 'foe' ? this.L.zahlFoe : this.L.zahlAlly; return { x: z.x, y: z.y }; }
    const cam = this.cameras.main, z = cam.zoom, mx = cam.scrollX + cam.width / 2, my = cam.scrollY + cam.height / 2, s = which === 'foe' ? this.foe : this.ally;
    const r = document.querySelector('#game canvas').getBoundingClientRect(), h = (s.height || 48) * (s.scaleY || 1);
    return { x: r.left + (s.x - mx) * z + cam.width / 2, y: r.top + (s.y - h * 0.8 - my) * z + cam.height / 2 };
  }
  blink(s, home, n0) { let n = 0; const sx = Math.max(1, Math.round(s.scaleX || 1)) * 3; const f = () => { if (!s.active) return; if (n % 2 === 0) { if (s.setTintFill) s.setTintFill(0xffffff); } else if (s.clearTint) s.clearTint(); s.x = home.x + (n % 2 ? -sx : sx); n++; if (n < n0) this.time.delayedCall(60, f); else { s.setPosition(home.x, home.y); if (s.clearTint) s.clearTint(); } }; f(); }
  /* ---------- 1.9.6 (Teil B): Angriffsanimationen über LX.AngriffAnim, abgeschaltet wie in 1.9.5 ---------- */
  buehneAnim() { return this.lay2 && this.L && this.L.ok ? this.L.buehne : this.buehneWelt; }
  starteAngriff(wer, onHit, onDone) {
    if (this.angriff) this.angriff.ende();
    const ally = wer === 'ally', att = ally ? this.ally : this.foe, tgt = ally ? this.foe : this.ally;
    const h = LX.Darstellung.sicher('Angriffsanimation', () => LX.AngriffAnim.spiele(this, {
      angreifer: att, ziel: tgt, angreiferInfo: ally ? this.allyInfo : this.foeInfo, zielInfo: ally ? this.foeInfo : this.allyInfo,
      von: ally ? this.allyHome : this.foeHome, zielPos: ally ? this.foeHome : this.allyHome, buehne: this.buehneAnim(),
      mitziehen: [ally ? this.schAlly : this.schFoe].filter(o => o && this.lay2).map(obj => ({ obj, boden: true })).concat(!ally && this.kette ? [this.kette] : []), mitZiel: this.lay2 ? [ally ? this.schFoe : this.schAlly] : [], onHit, onDone }), null);
    if (!h) { if (onHit) onHit(); if (onDone) onDone(); return; }   // Animation fehlgeschlagen: Kampf läuft trotzdem weiter
    this.angriff = h; h.tick();
  }
  fxSkip() { if (this.angriff) this.angriff.skip(); }
  // 2.6: Restzeit der laufenden Attacke (ms); 0 bei der alten Animation – der Kampf wartet mindestens so lange
  angriffRest() { try { return this.angriff && this.angriff.rest ? Math.round(this.angriff.rest()) : 0; } catch (e) { return 0; } }
  // 2.5 Teamkampf: eigenes Monster bzw. Gegner austauschen (neues Bild, Schatten, Layout); done nach dem Einblenden
  wechselAlly(art, stufe, done) { const al = LX.Battle && LX.Battle.ally; this.wechselBild('ally', art, stufe || 1, LX.Shiny ? (LX.Shiny.kE && al && al.art === art ? LX.Shiny.kE(al.uid) : LX.Shiny.k(art)) : false, done); }
  wechselFoe(art, stufe, korrupt, done) { this.wechselBild('foe', art, stufe || 1, !!korrupt, done); }
  wechselBild(wer, art, stufe, korrupt, done) {
    if (this.angriff) this.angriff.ende();
    const alt = wer === 'ally' ? this.ally : this.foe, k = LX.Art.kampfKey(art, stufe, korrupt);
    if (LX.Art.sicherKampfTextur) LX.Art.sicherKampfTextur(this, art, stufe, korrupt);
    if (LX.Art.kampfAnim) LX.Art.kampfAnim(this, art, stufe, korrupt);
    const fertig = () => {
      if (alt && alt.active) alt.destroy();
      const sp = this.add.sprite(0, 0, k, 0).setOrigin(0.5, 1).setDepth(wer === 'ally' ? 6 : 5).play(k + '-idle').setAlpha(0);
      if (wer === 'ally') { sp.setFlipX(true); this.ally = sp; this.allyInfo = { art, stufe, korrupt, key: k }; }
      else { this.foe = sp; this.foeInfo = { art, stufe, korrupt, key: k }; if (this.kette) this.kette.setVisible(korrupt === true); }
      const sch = wer === 'ally' ? this.schAlly : this.schFoe;
      if (sch && this.lay2) { const neu = LX.Darstellung.sicher('Schatten', () => LX.Art.kampfSchatten(this, sp.width || 80, art, stufe), null); if (neu) sch.setTexture(neu); }
      this.layout(this.scale.gameSize);
      if (this.keAn) this.time.delayedCall(30, () => LX.Darstellung.sicher('Wechsel ein', () => LX.Kampfeffekte.ein(this, sp)));
      this.tweens.add({ targets: sp, alpha: 1, duration: 280, onComplete: () => { if (done) done(); } });
      const h = wer === 'ally' ? this.allyHome : this.foeHome; if (h) { const d = Math.max(2, Math.round(3 * (sp.scaleX || 1))); sp.y = h.y - d; this.tweens.add({ targets: sp, y: h.y, duration: 280, ease: 'Bounce.easeOut' }); }
    };
    if (alt && alt.active && alt.alpha > 0.05) { if (this.keAn) LX.Darstellung.sicher('Wechsel aus', () => LX.Kampfeffekte.aus(this, alt)); this.tweens.add({ targets: alt, alpha: 0, duration: 220, onComplete: fertig }); } else fertig();
  }
  fxAttack(word, done) {
    if (this.anim2) { LX.Battle.flyWord(word); this.starteAngriff('ally', done); return; }
    const a = this.ally, h = this.allyHome;
    this.tweens.add({ targets: a, x: h.x + 12, y: h.y - 6, duration: 110, yoyo: true, onComplete: () => { a.setPosition(h.x, h.y); } });
    LX.Battle.flyWord(word, done);
  }
  fxHit(big) { if (this.keAn) LX.Kampfeffekte.platte('foe'); if (this.anim2) { if (big && !(this.angriff && this.angriff.rest)) this.cameras.main.shake(140, 0.004); return; } this.blink(this.foe, this.foeHome, big ? 8 : 6); if (big) this.cameras.main.shake(180, 0.006); }
  // onHit (1.9.6): Zeitpunkt des Treffers – LX.Battle zieht dann die LP ab
  fxMonster(onHit) {
    if (this.anim2) { this.starteAngriff('foe', () => { if (!(this.angriff && this.angriff.rest)) this.cameras.main.shake(120, 0.003); if (onHit) onHit(); }); return true; }
    const f = this.foe, h = this.foeHome;
    this.tweens.add({ targets: f, x: h.x - 22, y: h.y + 10, duration: 140, yoyo: true, onComplete: () => f.setPosition(h.x, h.y) });
    this.time.delayedCall(150, () => this.cameras.main.shake(140, 0.004));
    return false;
  }
  fxAllyHit() { if (this.keAn) LX.Kampfeffekte.platte('ally'); if (this.anim2) return; this.blink(this.ally, this.allyHome, 6); }
  fxAllyFaint() {
    if (this.anim2 && this.allyInfo) { if (this.angriff) this.angriff.ende(); LX.Darstellung.sicher('Umfallen', () => LX.AngriffAnim.besiegt(this, this.ally, this.allyInfo, 0.35)); return; }
    this.tweens.add({ targets: this.ally, y: this.allyHome.y + (this.lay2 ? 0 : 6), alpha: 0.35, duration: 500 });
  }
  fxWeak() { this.foe.anims.timeScale = 0.5; }
  fxWriggle() { const f = this.foe, h = this.foeHome, d = 4 * Math.max(1, Math.round(f.scaleX || 1)); this.tweens.add({ targets: f, x: h.x + d, duration: 60, yoyo: true, repeat: 3, onComplete: () => f.setPosition(h.x, h.y) }); }
  // 1.9.6: Pulsieren relativ zur Monster-Skala (vorher absolut 0,92 – bei Skala > 1 falsch)
  fxCatchPulse() { const f = this.foe, s0 = f.scaleX || 1; if (f.setTintFill) { f.setTintFill(0xffd23f); this.time.delayedCall(120, () => f.clearTint()); }
    if (this.lay2) { const d = Math.max(1, Math.round(2 * s0)); this.tweens.add({ targets: f, y: this.foeHome.y - d, duration: 90, yoyo: true, onComplete: () => f.setPosition(this.foeHome.x, this.foeHome.y) }); return; }
    this.tweens.add({ targets: f, scaleX: 0.92, scaleY: 0.92, duration: 120, yoyo: true }); }
  fxCaught() {
    const f = this.foe, s0 = this.lay2 && this.L ? this.L.s : 1; if (this.angriff) this.angriff.ende(); if (f.setTintFill) f.setTintFill(0xffe28a);
    this.tweens.add({ targets: f, scaleX: 0.1 * s0, scaleY: 0.1 * s0, alpha: 0.2, duration: 500, ease: 'Quad.easeIn', onComplete: () => {
      if (f.clearTint) f.clearTint(); f.setScale(s0); f.setAlpha(1); f.anims.timeScale = 1;
      this.tweens.add({ targets: f, y: this.foeHome.y - 6 * s0, duration: 160, yoyo: true, repeat: 1 });
      const ey = this.lay2 && this.L ? Math.max(this.L.buehne.y + 18 * s0 + 2, f.y - f.height * s0 * 0.8) : f.y - 66;
      const e = this.add.image(f.x + 8 * s0, ey, 'emote', 'herz').setOrigin(0.5, 1).setDepth(9).setScale(2 * s0); this.time.delayedCall(2200, () => e.destroy()); } });
  }
  fxFlee() {
    if (this.angriff) this.angriff.ende();
    if (this.anim2) { LX.Darstellung.sicher('Besiegt', () => LX.AngriffAnim.besiegt(this, this.foe, this.foeInfo, 0)); return; }
    if (this.lay2) { this.tweens.add({ targets: this.foe, alpha: 0, duration: 700 }); return; }   // in der Bühne verblassen statt hinauslaufen
    this.tweens.add({ targets: this.foe, x: this.foeHome.x + 80, alpha: 0, duration: 700 });
  }
  // Tutorial: der graue Herr reißt an der Kette, Ser-piente entkommt mit ihm
  fxEscape() {
    if (this.angriff) this.angriff.ende();
    if (this.grauer) { this.grauer.setFrame(8); this.tweens.add({ targets: this.grauer, x: this.grauerHome.x + 8, duration: 120, yoyo: true }); }
    this.cameras.main.shake(200, 0.006);
    this.time.delayedCall(500, () => {
      const t = [this.foe].concat(this.grauer ? [this.grauer, this.kette].filter(Boolean) : []);
      if (this.lay2 && this.L) { const weit = Math.max(0, this.L.buehne.x + this.L.buehne.w - (this.grauer ? this.grauer.x + 16 * this.L.s : this.foe.x + this.L.foe.w / 2) - 2); this.tweens.add({ targets: t, x: '+=' + Math.round(Math.min(weit, 40 * this.L.s)), alpha: 0, duration: 900, ease: 'Quad.easeIn' }); return; }   // in der Bühne verblassen
      this.tweens.add({ targets: t, x: '+=150', alpha: 0, duration: 900, ease: 'Quad.easeIn' });
    });
  }
  endBattle(result) {
    const from = this.data0.from || 'room';
    const fl = document.createElement('div'); fl.className = 'bt-flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 600);
    if (this.angriff) this.angriff.ende();
    this.scene.stop(); this.scene.wake(from, { result });
  }
  update(time, delta) { if (this.angriff) this.angriff.tick(); if (this.arena) this.arena.zeit(time, Math.min(100, delta || 16)); if (this.keAn) LX.Kampfeffekte.atmen(this, time); }   // 1.9.6: Angriffsanimation · 2.6: Umgebung
}

/* ---------- Start ---------- */
LX.Game = {
  world: null, active: null, gebiet: null,
  get scene() { return this.world; },
  boot() {
    this.game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', backgroundColor: '#3d7340', pixelArt: true, roundPixels: true,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
      scene: [WorldScene, RoomScene, GebietScene, BattleScene]
    });
  },
  // Spielstart: nach dem Tutorial geht es in der großen Welt am Rastpunkt weiter, sonst im Dorf
  start() {
    const w = this.world; if (!w) return;
    const o = LX.Spielstand.daten.ort;
    if (o && o.szene === 'gebiet' && C.gebiete[o.id]) {
      if (w.panTween) { w.panTween.stop(); w.panTween = null; }
      w.scene.sleep(); w.scene.run('gebiet', { id: o.id, spawn: 'rast' });
    } else w.startPlaying();
  },
  toStart() {
    const w = this.world; if (!w) return;
    if (LX.Battle.active) { LX.Battle.active = false; clearTimeout(LX.Battle.timer); LX.Battle.el.root.hidden = true; }
    ['battle', 'room', 'gebiet'].forEach(k => { try { const sc = w.scene.get(k); if (sc && sc.sys && sc.sys.isActive && (sc.sys.isActive() || sc.sys.isSleeping())) { if (sc.removePlayer) sc.removePlayer(); w.scene.stop(k); } } catch (e) {} });
    if (this.active && this.active !== w) { w.scene.wake(); w.transitioning = false; w.cameras.main.fadeIn(1); this.active = w; }
    w.toStart();
  },
  interact() { if (this.active && this.active.interact) this.active.interact(); },
  refreshBuddy() { if (this.active && this.active.refreshBuddy) this.active.refreshBuddy(); }
};
LX.Szenen = { MapScene, WorldScene, RoomScene, GebietScene, BattleScene };   // 2.9.1: für Erweiterungen (js/balance-291.js)
})();
