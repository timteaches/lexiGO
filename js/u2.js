/* =====================================================================
   lexiGÓ · Unidad 2 „En mi casa“ (neu in 2.0) – Schalter, Daten, Zugang, Haus-Logik
   LX.U2  wird als zweites Skript geladen (nach darstellung.js), damit gebiete-u2.js die Schalter kennt.
   SCHALTER  ?aus=u2 bzw. #aus-u2         → Unidad 2 ist komplett aus (Spiel wie 1.9.6.2)
             ?u2=offen bzw. #u2-offen     → Haustür sofort offen (zum Testen, unabhängig vom Fortschritt)
             zusätzlich in daten/lernlogik.json: unidad2.aus, unidad2.offen
   DATEN     daten/lernstoff-u2.json, dialoge-u2.json, quests-u2.json (vom Lader nur geholt, wenn U2 an ist)
   ZUGANG    unidad2.zugangAnteil (vorläufig 0,8) der Wörter von Unidad 1 entdeckt → Señora Luz schickt
             die Figur nach Hause, das Tor „Unidad 2“ im Dorf öffnet sich und leuchtet.
   HAUS      Räume/Gebiete mit u2: true (js/gebiete-u2.js): Gegenstände zeigen nach dem Fund beim
             nächsten E ihre Wortkarte (Wiederansehen), Fundort der Zeitschriften (Auftrag), Treppen,
             Leben im Raum (Fernseher, Radio, Dampf, Lichtstaub, Geräusch-Blasen).
   Alles ist mit try/catch abgesichert: Ein Fehler hier landet in der Fehlerleiste und hält nichts an.
   ===================================================================== */
(function () {
const LX = window.LX = window.LX || {};
function adresse() {
  const aus = new Set(); let offen = false;
  try {
    const q = new URLSearchParams(location.search || '');
    q.getAll('aus').forEach(v => String(v).toLowerCase().split(/[\s,+;]+/).forEach(t => t && aus.add(t)));
    if (String(q.get('u2') || '').toLowerCase() === 'offen') offen = true;
    String(location.hash || '').replace(/^#/, '').toLowerCase().split(/[&#]/).forEach(teil => {
      const m = teil.match(/^aus[-=](.+)$/); if (m) m[1].split(/[-,+]+/).forEach(t => t && aus.add(t));
      if (/^u2[-=]offen$/.test(teil)) offen = true; });
  } catch (e) {}
  return { aus, offen };
}
const ADR = adresse();
const sicher = (was, fn, ers) => { try { return fn(); } catch (e) { console.warn('U2', was, e); try { if (window.lxFehler) window.lxFehler('Unidad 2 · ' + was + ': ' + (e && e.message), 'u2.js'); } catch (x) {} return ers; } };
const SP = () => LX.Spielstand, C = () => LX.Content;

const U = LX.U2 = {
  ausAdresse: ADR.aus.has('u2'), offenAdresse: ADR.offen, geladen: false, sicher,
  cfg() { return (LX.Lernlogik && LX.Lernlogik.unidad2) || {}; },
  // Unidad 2 ist an: Daten geladen und nicht abgeschaltet
  an() { return this.geladen && !this.ausAdresse && this.cfg().aus !== true; },
  // vor dem Laden: soll der Lader die U2-Dateien überhaupt holen?
  sollLaden() { return !this.ausAdresse; },

  /* ---------- Daten zusammenführen (Lader, vor LX.initInhalte). d: { lernstoff, lernlogik, dialoge, quests }, u: { lernstoff, dialoge, quests } ---------- */
  merge(d, u) {
    if (!u || !u.lernstoff || !d || !d.lernstoff) return false;
    if (((d.lernlogik || {}).unidad2 || {}).aus === true) return false;
    const L = d.lernstoff, N = u.lernstoff, has = (arr, id) => arr.some(x => x.id === id);
    // Einheit b1_u2 ersetzen (Platzhalter „nicht spielbar“ → Abschnitte und Netze)
    (L.lehrwerke || []).forEach(lw => (lw.baende || []).forEach(bd => { const i = bd.einheiten.findIndex(e => e.id === N.einheit.id);
      if (i >= 0) bd.einheiten[i] = Object.assign({}, bd.einheiten[i], N.einheit); else if (bd.id === 'apuntate_b1') bd.einheiten.push(N.einheit); }));
    (N.wortnetze || []).forEach(n => { if (!has(L.wortnetze, n.id)) L.wortnetze.push(n); });
    (N.monster || []).forEach(m => { if (!has(L.monster, m.id)) L.monster.push(m); });
    (N.woerter || []).forEach(w => { if (!has(L.woerter, w.id)) L.woerter.push(w); else console.warn('U2: Wort-ID schon vorhanden', w.id); });
    // Zahlen-Ergänzungen (nur mit U2): Wildlevel, Themen, Kampf-Hintergründe
    const LL = d.lernlogik || {}, E = (LL.unidad2 || {}).ergaenzung || {};
    if (E.wildLevel && LL.kampf) LL.kampf.wildLevel = Object.assign({}, LL.kampf.wildLevel || {}, E.wildLevel);
    if (E.themen && LL.begleiterBonus) LL.begleiterBonus.themen = Object.assign({}, LL.begleiterBonus.themen || {}, E.themen);
    if (E.hintergrund && LL.darstellung && LL.darstellung.kampfLayout) LL.darstellung.kampfLayout.hintergrund = E.hintergrund.concat(LL.darstellung.kampfLayout.hintergrund || []);
    if (E.evolutionZusatz && LL.evolution) LL.evolution.zusatz = Object.assign({}, LL.evolution.zusatz || {}, E.evolutionZusatz);
    // Dialoge und Aufträge
    if (u.dialoge && d.dialoge) { d.dialoge.dialoge = d.dialoge.dialoge || {}; Object.keys(u.dialoge.dialoge || {}).forEach(k => { if (!d.dialoge.dialoge[k]) d.dialoge.dialoge[k] = u.dialoge.dialoge[k]; }); }
    if (u.quests && d.quests) { d.quests.quests = d.quests.quests || []; (u.quests.quests || []).forEach(q => { if (!has(d.quests.quests, q.id)) d.quests.quests.push(q); }); }
    this.geladen = true;
    return true;
  },

  /* ---------- nach Daten und Spielstand ---------- */
  init() {
    if (!this.an()) { this.entferneInhalte(); return; }
    sicher('Haken', () => {
      const Q = LX.Quests; if (Q && !Q._u2) { const alt = Q.pruefe.bind(Q); Q.pruefe = function () { alt(); U.pruefeZugang(); }; Q._u2 = true; }
    });
    setTimeout(() => this.pruefeZugang(), 1500);
  },
  // U2 aus (Schalter in lernlogik): Räume und Gebiete aus dem Content nehmen, damit nichts darauf zeigt
  entferneInhalte() {
    const Cn = C(); if (!Cn || !Cn.u2) return;
    (Cn.u2.raeume || []).forEach(id => { delete Cn.rooms[id]; delete Cn.gebiete[id]; });
  },

  /* ---------- Spielstand: Monster von Unidad 2 ruhen, solange Unidad 2 aus ist (nie Archiv, keine Meldung) ---------- */
  vorSpielstand() {
    const S = LX.Spielstand; if (!S || S._u2) return; S._u2 = true;
    const alt = S.bereinigeMonster.bind(S);
    S.bereinigeMonster = function (d) {
      sicher('Spielstand', () => {
        const ids = ((LX.Lernlogik || {}).unidad2 || {}).monster || []; if (!ids.length || !d) return;
        if (!U.an()) {
          const ruhe = (d.team || []).filter(e => ids.includes(e.art));
          if (ruhe.length) { d.u2Ruhe = (d.u2Ruhe || []).concat(ruhe); d.team = d.team.filter(e => !ids.includes(e.art)); }
        } else {
          const zurueck = (d.u2Ruhe || []).concat((d.archiv || []).filter(e => ids.includes(e.art)));
          if (zurueck.length) { d.team = d.team || []; zurueck.forEach(e => { if (!d.team.some(x => x.art === e.art)) { const k = Object.assign({}, e); delete k.archiviert; d.team.push(k); } });
            d.u2Ruhe = []; if (d.archiv) d.archiv = d.archiv.filter(e => !ids.includes(e.art)); }
        }
      });
      return alt(d);
    };
  },

  /* ---------- Zugang ---------- */
  u1Woerter() { const LS = LX.Lernstoff; if (!LS) return []; const netze = new Set(); LS.abschnitteDerEinheit('b1_u1').forEach(a => (a.wortnetze || []).forEach(n => netze.add(n))); return [...netze].flatMap(n => LS.woerterImNetz(n).map(w => w.id)); },
  anteilU1() { const ids = this.u1Woerter(); return ids.length ? LX.Sammlung.countIn(ids) / ids.length : 0; },
  noetig() { const ids = this.u1Woerter(); return Math.ceil(ids.length * (this.cfg().zugangAnteil || 0.8)); },
  torOffen() {
    if (!this.an()) return false;
    if (this.offenAdresse || this.cfg().offen === true) return true;
    if (SP() && SP().daten && SP().flag('u2Offen')) return true;
    return LX.Sammlung.countIn(this.u1Woerter()) >= this.noetig();
  },
  pruefeZugang() {
    sicher('Zugang', () => {
      if (!this.an() || !SP() || !SP().daten || SP().flag('u2Gerufen')) return;
      if (!this.torOffen()) return;
      SP().setFlag('u2Offen', true); SP().setFlag('u2Gerufen', true);
      this.rufNachHause();
    });
  },
  // Señora Luz meldet sich, sobald nichts anderes offen ist
  rufNachHause() {
    let n = 0; const T = C().u2 && C().u2.ruf; if (!T) return;
    const tick = () => {
      if (n++ > 400) return;
      if (!LX.UI || LX.UI.screen !== 'game' || LX.UI.isBlocking() || (LX.Battle && LX.Battle.active)) { setTimeout(tick, 700); return; }
      const z = T.zeilen.map(t => ({ name: T.name, look: T.look, text: LX.Text.with(t, {}) }));
      LX.UI.openTalk(z, { onClose: () => { LX.UI.toast(LX.Text.with(T.toast, {}), 5000); const w = LX.Game && LX.Game.world; if (w && w.sys && w.sys.isActive && (w.sys.isActive() || w.sys.isSleeping())) this.welt(w); } });
    };
    setTimeout(tick, 900);
  },

  /* ---------- Villapalabra: Tor „Unidad 2“ (WorldScene: create und wake) ---------- */
  welt(scene) {
    if (!this.an()) return;
    sicher('Tor im Dorf', () => {
      const Cn = C(), T = Cn.u2.tor, def = Cn.objects.find(o => o.k === 'gate' && o.v === 'u2'); if (!def) return;
      const x = def.x * 16, y = def.y * 16, it = scene.interactables.find(i => i.o === def);
      // Text am Tor: immer der aktuelle Stand (Fortschritt bzw. offen)
      if (it && !it._u2) { it._u2 = true; it.name = T.name;
        it.onUse = (t, done) => LX.UI.openDialog(T.name, this.torOffen() ? T.offen : [T.zu[0], LX.Text.with(T.zu[1], { a: LX.Sammlung.countIn(this.u1Woerter()), b: this.noetig() })], done); }
      if (!this.torOffen()) return;
      if (scene._u2Tor) return; scene._u2Tor = true;
      const img = scene.children.list.find(c => c.texture && c.texture.key === 'gate-u2');
      if (!scene.textures.exists('gate-u2-offen')) { const cvs = LX.Art.gateOpen(def.label), t = scene.textures.addCanvas('gate-u2-offen', cvs); for (let i = 0; i < 4; i++) t.add(i, 0, (i % Math.floor(cvs.width / 64)) * 64, Math.floor(i / Math.floor(cvs.width / 64)) * 64, 64, 64); }
      if (img) img.setTexture('gate-u2-offen', 0);
      // Querbalken weg, zwei Pfeiler (wie bei offenen Toren)
      (scene.walls || []).forEach(z => { if (Math.abs(z.x - x) < 1.5 && Math.abs(z.y - (y - 11.5)) < 1.5 && z.body) { z.body.enable = false; z._u2weg = true; } });
      scene.addWall(x - 31, y - 50, 15, 49); scene.addWall(x + 16, y - 50, 15, 49);
      scene.portals.push({ x, y, ziel: Cn.u2.torZiel });
      // Leuchten
      if (LX.Art.u2Glow) { const gl = scene.add.image(x, y - 24, LX.Art.u2Glow(scene)).setDepth(y - 30).setAlpha(0.45);
        scene.tweens.add({ targets: gl, alpha: 0.9, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
    });
  },

  /* ---------- Szenen-Haken (RoomScene/GebietScene): vorher = Texturen, nachher = Interaktion und Leben ---------- */
  vorher(scene, def) {
    if (!def || !def.u2 || !this.an()) return;
    sicher('Grafik', () => { if (LX.Art.u2Texturen) LX.Art.u2Texturen(scene); if (LX.Art.u2Looks) LX.Art.u2Looks(scene, (def.npcs || []).map(n => n.look)); });
  },
  nachher(scene, def) {
    scene.u2 = null; if (!def || !def.u2 || !this.an()) return;
    sicher('Raum', () => {
      const ctl = scene.u2 = { def, t: 0, emoteT: 1500 + Math.random() * 2000, staub: [], flimmer: [] };
      LX.UI.setLocation(LX.Text.fmt(def.name || ''), true);
      // Interaktionen: Treppen, Wiederansehen, Fundort des Auftrags
      scene.interactables.forEach(it => {
        const o = it.o; if (!o) return;
        if (o.u2ziel) { it.act = o.u2act || 'Gehen'; it.onUse = (t, done) => { done(); scene.goTo(o.u2ziel); }; return; }
        if (o.u2begegnung) { const Bd = o.u2begegnung; it.act = o.u2act || 'Ansehen'; it.onUse = (t, done) => this.begegnung(scene, it, Bd, done); this.begegnungZeichen(scene, o, Bd); return; }
        if (o.u2quest) { const Qd = o.u2quest; it.onUse = (t, done) => this.questFund(scene, it, Qd, done); if (scene.addQuelle) scene.addQuelle(o.x, o.y, Qd.fund); return; }
        const ids = LX.wortIdsIn(it.pages || []); if (!ids.length || it.onUse) return;
        const pages = it.pages;
        it.onUse = (t, done) => { if (ids.every(id => LX.Sammlung.has(id))) { done(); this.wiederansehen(ids); return; } LX.UI.openDialog(it.name, pages, done); };
      });
      // Leben: Geräusch-Blasen an Gegenständen und Personen, Lichtstaub, Fernseherlicht, Dampf
      (def.u2leben || []).forEach(L => this.lebenBauen(scene, ctl, L));
      // Vorhänge an den Fenstern bewegen sich leicht (über den gemalten Vorhängen)
      (def.windows || []).forEach((w, i) => { const wx = Math.round(w.x * 16); [[wx - 20, false], [wx + 13, true]].forEach(([x, rechts]) => { const s = scene.add.sprite(x, 6, 'u2moebel', 'vorhang0').setOrigin(0, 0).setDepth(1).setFlipX(rechts);
        (ctl.vorhang = ctl.vorhang || []).push({ s, t: Math.random() * 3000 + i * 700, f: 0 }); }); });
      // erster Besuch: kurze Erzählzeile
      if (def.ankunft && SP() && !SP().flag('u2an_' + (scene.roomId || scene.gebietId))) {
        SP().setFlag('u2an_' + (scene.roomId || scene.gebietId), true);
        scene.cutscene = true; scene.time.delayedCall(450, () => LX.UI.openDialog('', def.ankunft.map(s => LX.Text.fmt(s)), () => { scene.cutscene = false; }));
      }
    });
  },
  update(scene, time, dt) {
    const ctl = scene.u2; if (!ctl) return;
    sicher('Leben', () => {
      ctl.t += dt;
      (ctl.staub || []).forEach(s => { s.ph += dt * 0.001 * s.v; s.img.x = s.x0 + Math.sin(s.ph) * s.ax; s.img.y = s.y0 - ((ctl.t * s.v * 0.004) % s.h); s.img.setAlpha(0.25 + 0.35 * Math.abs(Math.sin(s.ph * 0.7))); });
      (ctl.flimmer || []).forEach(f => { if ((f.t -= dt) <= 0) { f.t = 90 + Math.random() * 260; f.img.setAlpha(f.min + Math.random() * (f.max - f.min)); if (f.farben) f.img.setTint(f.farben[Math.floor(Math.random() * f.farben.length)]); } });
      (ctl.blasen || []).forEach(b => { if ((b.t -= dt) <= 0) { b.t = b.min + Math.random() * (b.max - b.min); const n = b.npc ? scene.byId[b.npc] : null, s = n ? n.sprite : b.punkt; if (s && (!n || (!n.talking && !(n.qicon && n.qicon.visible && n.qicon.alpha > 0)))) scene.emote(s, b.emote, b.dauer || 1400); } });
      (ctl.wipp || []).forEach(w => { if (w.img.active) w.img.y = w.y0 + Math.round(Math.sin(ctl.t / w.p + w.ph) * w.a); });
      (ctl.vorhang || []).forEach(v => { if ((v.t -= dt) <= 0) { v.f = 1 - v.f; v.t = v.f ? 700 + Math.random() * 900 : 1800 + Math.random() * 3500; if (v.s.active) v.s.setFrame('vorhang' + v.f); } });
    });
  },
  lebenBauen(scene, ctl, L) {
    const tp = v => v * 16;
    if (L.k === 'blase') { (ctl.blasen = ctl.blasen || []).push({ npc: L.npc, punkt: L.x != null ? { x: tp(L.x) - 6, y: tp(L.y) + 24 - (L.hoch || 0) } : null, emote: L.emote || 'note', min: L.min || 2600, max: L.max || 6000, t: 800 + Math.random() * 2500, dauer: L.dauer }); return; }
    if (L.k === 'staub') { const [x, y, w, h] = L.r.map(tp); for (let i = 0; i < (L.n || 6); i++) { const img = scene.add.image(x + Math.random() * w, y + Math.random() * h, LX.Art.u2Punkt(scene, L.farbe || '#fff6d0')).setDepth(8200).setAlpha(0.4);
        ctl.staub.push({ img, x0: img.x, y0: y + h, h, ax: 3 + Math.random() * 4, v: 0.5 + Math.random() * 0.8, ph: Math.random() * 6 }); } return; }
    if (L.k === 'flimmer') { const img = scene.add.image(tp(L.x), tp(L.y), LX.Art.u2Licht(scene, L.w || 40, L.h || 22, L.farbe || '#9fd3ff')).setOrigin(0.5, 0).setDepth(L.tiefe != null ? tp(L.tiefe) : 3).setAlpha(0.2);
      ctl.flimmer.push({ img, t: 0, min: L.min || 0.08, max: L.max || 0.32, farben: L.farben }); return; }
    if (L.k === 'dampf') { const s = scene.add.sprite(tp(L.x), tp(L.y), 'rauch', 0).setOrigin(0.5, 1).setDepth(tp(L.y) + 40).setAlpha(L.alpha || 0.7); if (s.play) s.play('rauch'); if (s.anims) s.anims.timeScale = L.tempo || 1.2; return; }
    if (L.k === 'wipp') { const img = scene.children.list.find(c => c.texture && c.texture.key === 'u2moebel' && Math.abs(c.x - tp(L.x)) < 2 && Math.abs(c.y - tp(L.y)) < 2); if (img) (ctl.wipp = ctl.wipp || []).push({ img, y0: img.y, a: L.a || 1, p: L.p || 500, ph: Math.random() * 6 }); }
  },

  /* ---------- Wiederansehen: Wortkarte(n) eines schon entdeckten Gegenstands ---------- */
  wiederansehen(ids) {
    const T = (C().u2 && C().u2.wieder) || 'Schon entdeckt', q = ids.slice();
    const zeige = () => { const id = q.shift(); if (!id) return; LX.UI.showWord(id, false, T);
      if (q.length) { const warte = () => { if (LX.UI.card) setTimeout(warte, 200); else setTimeout(zeige, 120); }; setTimeout(warte, 300); } };
    zeige();
  },

  /* ---------- 3.2: Finale der Questreihe – Prepositum an der Dachkante (nur über den Auftrag zu treffen, Fang nötig) ---------- */
  begegnungAktiv(Bd) { const Q = LX.Quests; return !!Q && Q.status(Bd.quest) === 'aktiv' && !Q.fortschritt(Q.get(Bd.quest)).fertig; },
  // Ausrufezeichen über der Dachkante, solange der Auftrag auf die Begegnung wartet
  begegnungZeichen(scene, o, Bd) {
    const img = scene.add.image(o.x * 16, (Bd.y || o.y) * 16 - 4, 'emote', 'ausruf').setOrigin(0.5, 1).setDepth(9400);
    const tw = scene.tweens.add({ targets: img, y: img.y - 3, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const upd = () => { if (img.active) img.setVisible(this.begegnungAktiv(Bd)); };
    upd(); const u0 = scene.updateQuestIcons; scene.updateQuestIcons = function () { if (u0) u0.apply(this, arguments); upd(); };
    scene.events.once('shutdown', () => { try { tw.stop(); } catch (e) {} });
  },
  begegnung(scene, it, Bd, done) {
    if (!this.begegnungAktiv(Bd)) { LX.UI.openDialog(it.name, it.pages, done); return; }
    if (!scene.kampfbereit()) { scene.nichtBereit(Bd.monster, done); return; }
    done(); scene.cutscene = true; if (scene.flash) scene.flash();
    const art = Bd.monster, key = LX.Art.weltKey(art), y = (Bd.y || it.o.y) * 16, x = it.o.x * 16;
    const wa = scene.weltAn && scene.weltAn() ? LX.Darstellung.sicher('Welt-Animation', () => LX.Art.weltAnim(scene, art, 1, false), null) : null;
    const s = scene.add.sprite(x, y - 70, key, 0).setOrigin(0.5, 1).setDepth(y + 40).setAlpha(0);
    if (wa) s.play(wa.lauf);
    scene.tweens.add({ targets: s, y: y + 12, alpha: 1, duration: 520, ease: 'Quad.easeIn', onComplete: () => { if (wa && s.active) s.play(wa.ruhe, true); } });
    scene.time.delayedCall(700, () => LX.UI.openDialog('', Bd.auftritt.map(t => LX.Text.fmt(t)), () => {
      scene.cutscene = false;
      const p = LX.Quests.get(Bd.quest);
      scene.enterBattle({ monster: art, mode: SP().begleiter() ? 'wild' : 'zaehmen', sprite: s, outdoor: true,
        nachKampf: (r, sc) => {
          if (s.active) s.destroy();
          // ohne Begleiter (Zähmen) zählt der Kampf nicht von selbst – hier nachtragen, aber nie doppelt
          if (r === 'caught' && LX.Quests.status(Bd.quest) === 'aktiv' && !LX.Quests.fortschritt(p).fertig) { const m = LX.Quests.kampfErfolg(Bd.quest, 'caught'); if (m) LX.UI.toast(m.trim(), 4000); }
          if (sc.updateQuestIcons) sc.updateQuestIcons();
          if (r === 'caught') return;
          sc.cutscene = true; sc.time.delayedCall(500, () => LX.UI.openDialog('', (r === 'besiegt' ? Bd.rueckzug : Bd.flucht).map(t => LX.Text.fmt(t)), () => { sc.cutscene = false; }));
        } });
    }));
  },

  /* ---------- Auftrag „¿Dónde están mis revistas?“: Fundort ---------- */
  questFund(scene, it, Qd, done) {
    const Q = LX.Quests, st = Q ? Q.status(Qd.quest) : 'offen', gef = SP().flag(Qd.flag);
    if (st === 'aktiv' && !gef) {
      LX.UI.openDialog(it.name, Qd.fund, () => { done(); SP().setFlag(Qd.flag, true); if (Qd.flash !== false && scene.flash) scene.flash(); if (Q) Q.pruefe(); if (scene.updateQuestIcons) scene.updateQuestIcons(); });
      return;
    }
    LX.UI.openDialog(it.name, gef ? Qd.danach : Qd.vorher, done);
  }
};
})();
