/* =====================================================================
   lexiGÓ · Unidad 3 „Mi familia“ (neu in 4.0) – Schalter, Daten, Bahnhof in Villapalabra, Haken für die Bereiche
   LX.U3  wird direkt nach js/u2.js geladen. Unidad 3 braucht Unidad 2 (ohne U2 ist auch U3 aus).
   SCHALTER  #aus-u3 bzw. ?aus=u3          → Unidad 3 und die neue Story sind aus (Spiel wie 3.2)
             #u3-offen bzw. ?u3=offen       → Fahrkarte sofort (zum Testen, ohne Postkarte 3)
             daten/lernlogik.json → unidad3.aus, unidad3.offen
   DATEN     daten/lernstoff-u3.json, dialoge-u3.json, quests-u3.json (Lader holt sie nur, wenn U3 an ist)
   BAHNHOF   Der Südweg in Villapalabra führt durch eine Lücke im Waldrand hinunter zum Bahnhof. Bis zur Fahrkarte
             (Flag u3Reise, js/story-40.js) steht dort eine Schranke.
   BEREICHE  Teilkarten und Räume mit u3: true (js/gebiete-u3.js). Sie tragen auch u2: true und nutzen die Haus-Logik von
             js/u2.js. Hier kommen dazu: Texturen und Figuren (js/grafik-u3.js), Scheunentor, Fotowand, Zug-Personen,
             Scheunen-Boss, Tiere (js/tiere-40.js) und die Story-Momente (js/story-40.js).
   ===================================================================== */
(function () {
const LX = window.LX = window.LX || {};
const ADR = (() => { const aus = new Set(); let offen = false; try {
  const q = new URLSearchParams(location.search || ''); q.getAll('aus').forEach(v => String(v).toLowerCase().split(/[\s,+;]+/).forEach(t => t && aus.add(t)));
  if (String(q.get('u3') || '').toLowerCase() === 'offen') offen = true;
  String(location.hash || '').replace(/^#/, '').toLowerCase().split(/[&#]/).forEach(teil => { const m = teil.match(/^aus[-=](.+)$/); if (m) m[1].split(/[-,+]+/).forEach(t => t && aus.add(t)); if (/^u3[-=]offen$/.test(teil)) offen = true; });
} catch (e) {} return { aus, offen }; })();
const sicher = (was, fn, ers) => { try { return fn(); } catch (e) { console.warn('U3', was, e); try { if (window.lxFehler) window.lxFehler('Unidad 3 · ' + was + ': ' + (e && e.message), 'u3.js'); } catch (x) {} return ers; } };
const SP = () => LX.Spielstand, C = () => LX.Content, tp = v => v * 16;

const U = LX.U3 = {
  ausAdresse: ADR.aus.has('u3') || ADR.aus.has('u2'), offenAdresse: ADR.offen, geladen: false, sicher,
  cfg() { return (LX.Lernlogik && LX.Lernlogik.unidad3) || {}; },
  an() { return this.geladen && !this.ausAdresse && this.cfg().aus !== true && !!(LX.U2 && LX.U2.an()); },
  sollLaden() { return !this.ausAdresse && !!(LX.U2 && LX.U2.sollLaden()); },

  /* ---------- Daten (Lader, nach U2.merge und vor LX.initInhalte) ---------- */
  merge(d, u) {
    if (!u || !u.lernstoff || !d || !d.lernstoff) return false;
    if (((d.lernlogik || {}).unidad3 || {}).aus === true) return false;
    if (!(LX.U2 && LX.U2.geladen)) return false;
    const L = d.lernstoff, N = u.lernstoff, has = (arr, id) => arr.some(x => x.id === id);
    (L.lehrwerke || []).forEach(lw => (lw.baende || []).forEach(bd => { const i = bd.einheiten.findIndex(e => e.id === N.einheit.id);
      if (i >= 0) bd.einheiten[i] = Object.assign({}, bd.einheiten[i], N.einheit); else if (bd.id === 'apuntate_b1') bd.einheiten.push(N.einheit); }));
    (N.wortnetze || []).forEach(n => { if (!has(L.wortnetze, n.id)) L.wortnetze.push(n); });
    L.monsterAlias = Object.assign({}, L.monsterAlias || {}, N.monsterAlias || {});   // 4.4: Platzhalter-Monster aus 4.0 → neue Namen
    (N.monster || []).forEach(m => { if (!has(L.monster, m.id)) L.monster.push(m); });
    (N.woerter || []).forEach(w => { if (!has(L.woerter, w.id)) L.woerter.push(w); else console.warn('U3: Wort-ID schon vorhanden', w.id); });
    const LL = d.lernlogik || {}, E = (LL.unidad3 || {}).ergaenzung || {};
    if (E.wildLevel && LL.kampf) LL.kampf.wildLevel = Object.assign({}, LL.kampf.wildLevel || {}, E.wildLevel);
    if (E.themen && LL.begleiterBonus) LL.begleiterBonus.themen = Object.assign({}, LL.begleiterBonus.themen || {}, E.themen);
    if (E.hintergrund && LL.darstellung && LL.darstellung.kampfLayout) LL.darstellung.kampfLayout.hintergrund = E.hintergrund.concat(LL.darstellung.kampfLayout.hintergrund || []);
    if (E.trainer && LL.teamkampf) LL.teamkampf.trainer = Object.assign({}, LL.teamkampf.trainer || {}, E.trainer);
    if (u.dialoge && d.dialoge) { d.dialoge.dialoge = d.dialoge.dialoge || {}; Object.keys(u.dialoge.dialoge || {}).forEach(k => { if (!d.dialoge.dialoge[k]) d.dialoge.dialoge[k] = u.dialoge.dialoge[k]; }); }
    if (u.quests && d.quests) { d.quests.quests = d.quests.quests || []; (u.quests.quests || []).forEach(q => {
      // Titel und Kurztext mit {zw} erst beim Anzeigen einsetzen (die Figur steht beim Laden noch nicht fest)
      ['titel', 'kurz'].forEach(k => { const roh = q[k]; if (typeof roh === 'string' && roh.indexOf('{') >= 0) Object.defineProperty(q, k, { get: () => LX.Text.fmt(roh), enumerable: true, configurable: true }); });
      if (!has(d.quests.quests, q.id)) d.quests.quests.push(q); }); }
    this.geladen = true;
    return true;
  },
  init() {
    if (!this.an()) { this.entferneInhalte(); return; }
    // Gesten, die in den neuen Gesprächen vorkommen
    sicher('Gesten', () => { Object.assign(C().gesten, { kopfschuetteln: 'schüttelt den Kopf', staunen: 'staunt', zeigen: 'zeigt auf sich', lachen: 'lacht' });
      Object.assign(LX.Art.GESTE_EMOTE, { kopfschuetteln: 'wolke', staunen: 'ausruf', zeigen: 'smile', lachen: 'smile' }); });
    // Fragetypen (Lückensatz, Rätsel, Baukasten, Verbform) gelten auch für die Wörter von Unidad 3
    sicher('Fragetypen', () => { const F = LX.Fragetypen; if (!F || F._u3) return; F._u3 = true; const LS = () => LX.Lernstoff;
      F.istU2 = function (w) { if (!w) return false; if (w._u2 != null) return w._u2; const a = LS().abschnittVonWort(w.id); return (w._u2 = !!(a && (a.einheit === 'b1_u2' || a.einheit === 'b1_u3'))); };
      const m0 = F.istU2Monster.bind(F); F.istU2Monster = function (art) { if (m0(art)) return true; const m = LS().monster(art), n = m && LS().netz(m.wortnetz), a = n && n.abschnitte && LS().abschnitt(n.abschnitte[0]); return !!(a && a.einheit === 'b1_u3'); };
      F._alle = null; });
  },
  entferneInhalte() { const Cn = C(); if (!Cn || !Cn.u3) return; (Cn.u3.raeume || []).forEach(id => { delete Cn.rooms[id]; delete Cn.gebiete[id]; }); },
  reiseFrei() { return this.an() && (this.offenAdresse || this.cfg().offen === true || !!(SP() && SP().daten && SP().flag('u3Reise'))); },

  /* ---------- Villapalabra: Südweg hinunter zum Bahnhof ---------- */
  welt(scene) {
    if (!this.an() || scene._u3) return; scene._u3 = true;
    sicher('Bahnhofsweg', () => {
      const D = C().u3.dorf, [x0, x1] = D.lueckeX.map(tp), H = scene.H;
      if (LX.Art.u3Atlas) LX.Art.u3Atlas(scene);
      // Waldrand unten öffnen: Bäume in der Lücke weg, Wandstreifen teilen
      scene.trees = scene.trees.filter(t => { const weg = t.x > x0 - 10 && t.x < x1 + 10 && t.y > H - 60; if (weg) t.destroy(); return !weg; });
      scene.children.list.filter(o => o.texture && /^tree-/.test(o.texture.key) && o.x > x0 - 10 && o.x < x1 + 10 && o.y > H - 60).forEach(o => o.destroy());
      scene.walls.filter(z => z.body && z.y > H - 70 && z.x > x0 - 14 && z.x < x1 + 14 && z.width < 30).forEach(z => { z.body.enable = false; });
      const boden = scene.walls.find(z => z.body && z.width >= scene.W - 2 && z.y > H - 40);
      if (boden) { boden.body.enable = false; scene.addWall(0, H - 62, x0, 62); scene.addWall(x1, H - 62, scene.W - x1, 62); scene.addWall(x0 - 4, H - 8, x1 - x0 + 8, 8); }
      // Weg (Boden) in der Lücke nachmalen
      const P = scene.add.graphics().setDepth(0.2);
      for (let y = tp(D.portalY) - 6; y < H; y += 2) for (let x = x0 + 2; x < x1 - 2; x += 2) { const n = LX.Art.hash(x, y, 2); P.fillStyle(n < 0.08 ? 0xd5b77b : n > 0.93 ? 0xf3e2b4 : 0xe7cd93, 1); P.fillRect(x, y, 2, 2); }
      // Schild und Schranke
      const sx = tp(D.schild.x), sy = tp(D.schild.y);
      scene.add.image(sx, sy, 'u3obj', 'wegweiser').setOrigin(0.5, 1).setDepth(sy);
      scene.interactables.push({ name: 'Wegweiser', x: sx, y: sy + 4, r: 16, bx: sx, by: sy - 30, onUse: (t, done) => LX.UI.openDialog('Wegweiser', D.schildText, done) });
      const bx = tp(D.schranke.x), by = tp(D.schranke.y);
      const schranke = scene.add.image(bx, by, 'u3obj', 'schranke').setOrigin(0.5, 1).setDepth(by);
      scene.addWall(bx - 26, by - 6, 52, 5); const sWand = scene.walls[scene.walls.length - 1];
      const it = { name: 'Schranke', x: bx, y: by - 10, r: 22, bx, by: by - 26, onUse: (t, done) => LX.UI.openDialog('Schranke', D.zu, done) };
      scene.interactables.push(it);
      scene.u3Bahn = { schranke, sWand, it, offen: false };
      this.weltAuf(scene);
      scene.events.on('update', () => sicher('Bahnhofsweg', () => {
        const p = scene.player; if (!p || scene.transitioning || LX.UI.isBlocking() || !scene.u3Bahn.offen) return;
        if (p.x > x0 && p.x < x1 && p.y > tp(D.portalY)) scene.enterRoom(null, C().u3.bahnhofZiel);
      }));
    });
  },
  // Schranke offen, sobald die Fahrkarte da ist (auch beim Zurückkehren ins Dorf)
  weltAuf(scene) {
    const B = scene && scene.u3Bahn; if (!B || B.offen || !this.reiseFrei()) return;
    B.offen = true; if (B.sWand && B.sWand.body) B.sWand.body.enable = false; scene.interactables = scene.interactables.filter(i => i !== B.it);
    scene.tweens.add({ targets: B.schranke, alpha: 0.0, y: B.schranke.y + 2, duration: 500, onComplete: () => B.schranke.setVisible(false) });
  },

  /* ---------- Bereiche von Unidad 3 ---------- */
  vorher(scene, def) {
    if (!def || !def.u3 || !this.an()) return;
    sicher('Grafik', () => { if (LX.Art.u3Texturen) LX.Art.u3Texturen(scene); if (LX.Tiere) LX.Tiere.texturen(scene); });
  },
  nachher(scene, def) {
    scene.u3 = null; if (!def || !this.an()) return;
    // Story-Gegenstände gibt es auch in Unidad 2 (Rucksack des Zwillings in der Casa)
    sicher('Story-Gegenstände', () => scene.interactables.forEach(it => { const o = it.o; if (o && o.story && LX.Story) { it.act = o.storyAct || 'Ansehen'; if (it.name) it.name = LX.Text.fmt(it.name); it.onUse = (t, done) => LX.Story.objekt(o.story, scene, it, done); } }));
    if (!def.u3) return;
    sicher('Bereich', () => {
      const ctl = scene.u3 = { def, t: 0 };
      scene.interactables.forEach(it => {
        const o = it.o; if (!o) return;
        if (o.u3scheunentor) { it.act = 'Öffnen'; it.onUse = (t, done) => this.scheunentor(scene, it, done); }
      });
      // Zug-Personen: nach dem Gespräch die Frage „Einsteigen?“
      (scene.npcs || []).forEach(n => { if (!n.def.zug) return; const it = scene.interactables.find(i => i.npc === n); if (!it) return; const alt = it.onUse;
        it.onUse = (t, done) => alt(t, () => { done(); if (LX.Zug) LX.Zug.frage(scene, n.def.zug); }); });
      // Scheunen-Boss: nur bis zum ersten Sieg da (danach ist er geflohen)
      if (scene.roomId === 'u3_granero' && LX.Story) LX.Story.scheuneVorbereiten(scene);
      if (def.stammbaum && LX.Story) LX.Story.fotowand(scene, def.stammbaum);
      if (LX.Tiere) LX.Tiere.bauen(scene, def);
      if (LX.Story) LX.Story.bereich(scene, def);
    });
  },
  update(scene, time, dt) { if (!scene.u3) return; sicher('Leben', () => { scene.u3.t += dt; if (LX.Tiere) LX.Tiere.update(scene, time, dt); }); },

  scheunentor(scene, it, done) {
    const Q = LX.Quests, frei = Q && Q.status('q3_spuren') === 'erledigt';
    if (!frei) { LX.UI.openDialog(it.name, it.pages, done); return; }
    done(); scene.goTo({ szene: 'room', id: 'u3_granero', spawn: 'hof' });
  }
};

/* ---------- Haken in die Szenen (über die U2-Haken, die alle Räume/Gebiete schon aufrufen) ---------- */
if (LX.U2 && !U.ausAdresse) {
  const v0 = LX.U2.vorher, n0 = LX.U2.nachher, u0 = LX.U2.update, w0 = LX.U2.welt;
  LX.U2.vorher = function (scene, def) { v0.apply(this, arguments); U.vorher(scene, def); };
  LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); U.nachher(scene, def); };
  LX.U2.update = function (scene, time, dt) { u0.apply(this, arguments); U.update(scene, time, dt); };
  LX.U2.welt = function (scene) { w0.apply(this, arguments); U.welt(scene); U.weltAuf(scene); };
}
})();
