/* =====================================================================
   lexiGÓ 2.5 – LX.Teamkampf: Kampf gegen ein Gegnerteam (Trainer, graue Herren)
   Regeln (Nutzer 09.12.): immer 1 gegen 1; Wechseln kostet die ganze Runde, danach greift der Gegner an;
   ausgewechselte Monster bleiben im Team; besiegte Monster sind bis zur Erholung (bestehendes System) gesperrt;
   sonst gelten die bisherigen Kampfregeln. Kein Fangen im Teamkampf.
   Belohnung (lernlogik.teamkampf): je besiegtem Gegner ein XP-Topf, geteilt unter den beteiligten Monstern (mit Teamwork-Bonus),
   die übrigen Team-Monster bekommen einen kleinen Anteil (mitXpAnteil – gilt auch in normalen Kämpfen, solange Teams frei sind).
   Fortuna je besiegtem Gegner, Trainer-Bonus beim ersten Sieg. Ausgleich (aufholen/überlevel) und Level-Grenzen wie bisher.
   Haken in js/logik.js (LX.Battle): open, Etikett/Starttext, fluchtKnoepfe, doAction 'wechseln', ko, win, giveXp → mitXp.
   ===================================================================== */
(function () {
const LX = window.LX = window.LX || {};
const MO = () => LX.Monster, SP = () => LX.Spielstand, esc = s => LX.esc(String(s == null ? '' : s));
const tx = (s, o) => LX.Text.with(s || '', o || {});
const STD = {
  btnWechseln: 'Wechseln', btnAufgeben: 'Aufgeben', btnZurueck: 'Zurück',
  etikett: 'TEAM',
  start: '{gegner} fordert dich heraus: ein Teamkampf, {n} Monster gegen dein Team! {gegner} schickt {monster}.',
  wahlFrage: 'Wechseln · Wen schickst du in den Kampf?',
  wahlKo: 'Wechseln · {ally} kann nicht mehr. Wen schickst du?',
  wechselHinweis: 'Ein Wechsel kostet diese Runde – danach greift der Gegner an.',
  wechsel: '{alt}, komm zurück! Los, {neu}!', los: 'Los, {neu}!',
  ko: '{ally} kann nicht mehr kämpfen und ruht sich aus.',
  gegnerBesiegt: '{monster} ist besiegt!', schickt: '{gegner} schickt {monster} in den Kampf!',
  sieg: 'Gewonnen! Du hast das ganze Team {von} besiegt.', grenze: '{name} (Level-Grenze)',
  xp: 'XP: {liste}.', mitXp: 'Team +{n} XP.', fortuna: '+{n} Fortuna.', bonus: 'Siegprämie: +{n} Fortuna!',
  erschoepft: 'erschöpft', aktiv: 'kämpft gerade',
  niederlage: 'Dein ganzes Team ist erschöpft … Ihr zieht euch zum Rastpunkt zurück. Wörter, Boxen und Fortuna bleiben. Doctora Paz in Villapalabra heilt sofort, sonst erholen sich deine Monster von selbst ({p} % LP pro Stunde).'
};
const TIPPS = {
  team: 'Teamkampf! Der Gegner hat mehrere Monster. Mit „Wechseln“ schickst du ein anderes Monster aus deinem Team – das kostet aber die ganze Runde.',
  teamKo: 'Ein besiegtes Monster ruht sich aus, bis es sich erholt hat. Wähle jetzt ein anderes Monster aus deinem Team – das kostet keine Runde.'
};
const T = () => Object.assign({}, STD, (LX.Content && LX.Content.teamkampf) || {});

// gekettete Fassung (graue Herren) bei Bedarf als Textur anlegen – registerMonsterSprites legt sie nur für Ser-piente an
if (LX.Art) LX.Art.sicherKampfTextur = function (scene, art, stufe, korrupt) {
  const A = LX.Art, key = A.kampfKey(art, stufe, korrupt); if (!scene || scene.textures.exists(key)) return key;
  try {
    const b = [A.monsterBild(art, stufe, 0, false, korrupt), A.monsterBild(art, stufe, 1, false, korrupt), A.monsterBild(art, stufe, 0, true, korrupt)];
    const w = b[0].width, h = b[0].height, c = document.createElement('canvas'); c.width = w * 3; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; b.forEach((x, i) => g.drawImage(x, i * w, 0));
    const t = scene.textures.addCanvas(key, c); b.forEach((_, i) => t.add(i, 0, i * w, 0, w, h));
    if (!scene.anims.exists(key + '-idle')) scene.anims.create({ key: key + '-idle', frames: [0, 1, 0, 1, 0, 2, 0, 1].map(f => ({ key, frame: f })), frameRate: 3, repeat: -1 });
  } catch (e) { console.warn('Teamkampf: Textur', key, e); }
  return key;
};

const TK = LX.Teamkampf = {
  cfg() { return (LX.Lernlogik && LX.Lernlogik.teamkampf) || {}; },
  txt(k) { return T()[k] || k; },
  bild(art, stufe, uid) { const f = () => { try { return LX.Art.monsterBild(art, stufe, 0, false).toDataURL(); } catch (e) { return ''; } }; return uid && LX.Shiny && LX.Shiny.mit ? LX.Shiny.mit(uid, f) : f(); },
  normal(f) { return { monster: f.monster, level: f.level || 1, stufe: f.stufe || 1, korrupt: !!f.korrupt, bonus: !!f.bonus, anteil: f.anteil || 0 }; },
  gegnerName(B) { return (B.gegner && B.gegner.name) || 'Der Gegner'; },
  // erstes eigenes Monster im Teamkampf: Platz 1, sonst das nächste kampfbereite im Team, sonst der Begleiter
  startUid() { const b = LX.Team && LX.Team.frei() ? LX.Team.bereit() : [], bg = SP().begleiter(); return b[0] || (bg && bg.uid) || null; },

  /* ---------- Start ---------- */
  open(B, data) {
    B.teamKampf = true; B.gegnerTeam = data.team.map(f => this.normal(f)); B.gegnerIdx = 0; B.gegner = data.gegner || {};
    const frei = LX.Team && LX.Team.frei(), start = this.startUid();
    if (start && (!B.ally || B.ally.uid !== start)) { const w = MO().werte(start); if (w) B.ally = Object.assign({}, w); }
    if (B.ally) { B.mode = 'team'; } else { B.teamKampf = false; return; }
    B.teamUids = (frei ? LX.Team.aktiv() : []).filter(u => SP().eintrag(u)); if (!B.teamUids.includes(B.ally.uid)) B.teamUids.unshift(B.ally.uid);
    if (LX.Steigerung) LX.Steigerung.staerken(B.foe, B.gegnerTeam[0]);
    B.beteiligt = [new Set([B.ally.uid])]; B.richtigStart = 0; B.wahlOffen = false; B.teamXpSumme = 0;
  },
  etikett(B) {
    const n = B.gegnerTeam.length, d = B.gegnerTeam.map((_, i) => `<i class="${i < B.gegnerIdx ? 'weg' : ''}"></i>`).join('');
    return `<span class="wild team">${esc(this.txt('etikett'))}</span><span class="bt-teamleiste" aria-label="${B.gegnerIdx + 1} von ${n}">${d}</span>`;
  },
  startText(B) { return tx(this.txt('start'), { gegner: this.gegnerName(B), n: B.gegnerTeam.length, monster: B.foe.name }); },
  startTipp(B) { if (!LX.Content.tutorial.team) Object.assign(LX.Content.tutorial, TIPPS); if (!SP().flag('tip_team')) setTimeout(() => { if (B.active) B.tip('team', {}, true); }, 1600); },

  /* ---------- Wechseln ---------- */
  kannWechseln(B) { return (B.teamUids || []).some(u => u !== B.ally.uid && MO().kampfbereit(u)); },
  zeigeWahl(B, erzwungen) {
    if (!B.active || !B.teamKampf) return;
    const e = B.el; B.phase = 'wahl'; B.wahlOffen = true; B.wahlErzwungen = !!erzwungen;
    B.clearQ(); e.q.hidden = false; B.setQs(erzwungen ? tx(this.txt('wahlKo'), { ally: B.ally.name }) : this.txt('wahlFrage'));
    e.qw.textContent = ''; e.qc.textContent = ''; e.speak.hidden = true;
    e.ans.className = 'ansgrid wahl';
    e.ans.innerHTML = B.teamUids.map(uid => {
      const w = MO().werte(uid); if (!w) return '';
      const jetzt = uid === B.ally.uid, lp = jetzt ? B.ally.lp : w.lp, max = jetzt ? B.ally.lpMax : w.lpMax, ko = lp <= 0;
      const info = jetzt ? this.txt('aktiv') : ko ? this.txt('erschoepft') : 'LP ' + lp + ' / ' + max;
      return `<button class="ans tm-w" data-wechsel="${esc(uid)}"${jetzt || ko ? ' disabled' : ''}><img alt="" src="${this.bild(w.art, w.stufe, uid)}"><span><b>${esc(w.name)} · Lv ${w.level}</b><small>${esc(info)}</small></span></button>`;
    }).join('');
    B.actions(erzwungen ? [] : [['wahlZurueck', this.txt('btnZurueck')]]);
    B.say(erzwungen ? '' : this.txt('wechselHinweis'));
    B.turn(B.T('zug'));
  },
  waehle(B, uid) {
    if (!B.wahlOffen || !B.active) return; const w = MO().werte(uid); if (!w || w.lp <= 0 || uid === B.ally.uid) return;
    const erzwungen = B.wahlErzwungen; B.wahlOffen = false;
    const alt = B.ally; MO().setLp(alt.uid, Math.max(0, alt.lp));          // altes Monster: LP bleiben gespeichert (Erholung wie immer)
    if (B.themenBonus) { B.themenBonus = 0; B.themenDef = 0; }
    B.ally = Object.assign({}, w); B.allyBetaeubt = false; this.themen(B);
    (B.beteiligt[B.gegnerIdx] = B.beteiligt[B.gegnerIdx] || new Set()).add(uid);
    const LS = LX.Lernstoff; B.netzWoerter = LS.woerterImNetz(LS.monster(B.ally.art).wortnetz);
    B.pool = B.netzWoerter.filter(x => LX.Sammlung.has(x.id)); if (B.pool.length < 2) B.pool = B.netzWoerter.slice(0, Math.max(2, B.pool.length));
    B.wrongQ = []; B.serie = 0;
    B.fx = null; if (LX.Effekte) try { LX.Effekte.start(B); } catch (x) { B.fx = null; }
    B.phase = 'wechsel'; B.clearQ(); B.actions([]); B.drawAlly();
    B.say(erzwungen ? tx(this.txt('los'), { neu: B.ally.name }) : tx(this.txt('wechsel'), { alt: alt.name, neu: B.ally.name }));
    if (B.scene && B.scene.wechselAlly) B.scene.wechselAlly(B.ally.art, B.ally.stufe);
    B.wait(1800, () => { if (erzwungen) B.playerTurn(); else B.monsterTurn(); });   // Wechsel kostet die Runde
  },
  themen(B) {
    const a = B.ally; if (!a) return;
    B.themenBonus = LX.Thema && LX.Thema.passt(a.art, B.foe.art) ? LX.Thema.bonus() : 0;
    B.themenDef = B.themenBonus && LX.Thema.bonusDef ? LX.Thema.bonusDef() : 0;
    if (B.themenBonus) { a.atk += B.themenBonus; a.def += B.themenDef; }
  },
  ko(B) {
    const andere = B.teamUids.filter(u => u !== B.ally.uid && MO().kampfbereit(u)); if (!andere.length) return false;
    B.phase = 'ko'; B.turn(''); B.actions([]); MO().setLp(B.ally.uid, 0);
    if (B.scene && B.scene.fxAllyFaint) B.scene.fxAllyFaint();
    B.say(tx(this.txt('ko'), { ally: B.ally.name }));
    if (!LX.Content.tutorial.teamKo) Object.assign(LX.Content.tutorial, TIPPS);
    B.wait(1800, () => { B.tip('teamKo', {}, true); this.zeigeWahl(B, true); });
    return true;
  },

  /* ---------- Sieg über einen Gegner bzw. das ganze Team ---------- */
  win(B) {
    const idx = B.gegnerIdx, foe = B.foe, xpText = this.verteileXp(B, idx);
    if (B.scene && B.scene.fxFlee) B.scene.fxFlee();
    if (idx + 1 < B.gegnerTeam.length) {
      B.phase = 'wechsel'; B.turn(''); B.actions([]);
      B.say(tx(this.txt('gegnerBesiegt'), { monster: foe.name }) + ' ' + xpText);
      B.wait(2800, () => this.naechster(B));
      return;
    }
    B.phase = 'done'; B.turn('');
    let t = tx(this.txt('sieg'), { gegner: this.gegnerName(B), von: (B.gegner && B.gegner.von) || 'von ' + this.gegnerName(B) }) + ' ' + xpText + this.belohnung(B);
    B.say(t.trim()); B.result = 'besiegt';
    B.actions([['fertig', B.T('btnFertig'), 'primary']]);
  },
  naechster(B) {
    if (!B.active) return;
    const i = ++B.gegnerIdx, f = B.gegnerTeam[i], m = LX.Lernstoff.monster(f.monster), fw = MO().artWerte(f.monster, f.level);
    if (B.themenBonus) { B.ally.atk -= B.themenBonus; B.ally.def -= B.themenDef || 0; }
    B.foe = Object.assign(fw, { lp: fw.lpMax, korrupt: f.korrupt, stufe: f.stufe, angriff: m.angriff || 'greift an', netz: m.wortnetz });
    if (LX.Steigerung) LX.Steigerung.staerken(B.foe, f);
    this.themen(B); B.drawAlly();
    B.foeWoerter = LX.Lernstoff.woerterImNetz(B.foe.netz); B.foeBetaeubt = false; if (B.fx) B.fx.brand = false;
    B.beteiligt[i] = new Set([B.ally.uid]); B.richtigStart = B.richtig;
    B.el.name.innerHTML = esc(B.foe.name) + this.etikett(B); B.el.lv.textContent = 'Lv ' + B.foe.level; B.drawHp();
    B.say(tx(this.txt('schickt'), { gegner: this.gegnerName(B), monster: B.foe.name }));
    if (B.scene && B.scene.wechselFoe) B.scene.wechselFoe(f.monster, f.stufe, f.korrupt);
    B.wait(1700, () => B.playerTurn());
  },
  // XP-Topf je besiegtem Gegner: Grundwert + Level des Gegners + richtige Antworten gegen ihn; geteilt unter den Beteiligten
  verteileXp(B, idx) {
    const C = this.cfg(), foe = B.foe, R = (LX.Lernlogik.belohnung || {}).richtigeAntwort || {};
    const topf = Math.round(((C.xpProGegner || 10) + foe.level * (C.xpProLevel || 2) + Math.max(0, B.richtig - (B.richtigStart || 0)) * (R.xp || 1)) * (C.xpFaktor || 1));
    B.richtigStart = B.richtig;
    const teil = [...(B.beteiligt[idx] || new Set([B.ally.uid]))].filter(u => SP().eintrag(u));
    const je = teil.length > 1 ? Math.round(topf / teil.length * (C.teilenBonus || 1.25)) : topf;
    const liste = [], ups = [];
    teil.forEach(uid => {
      const w = MO().werte(uid), f = this.ausgleich(w, foe.level), n = Math.max(1, Math.round(je * f)), r = MO().xpGeben(uid, n);
      if (!w || !r) return; liste.push(r.n ? w.name + ' +' + r.n : tx(this.txt('grenze'), { name: w.name })); if (r.neu > r.alt) ups.push(B.T('levelUp', { n: r.neu, ally: w.name }));
    });
    const rest = (B.teamUids || []).filter(u => !teil.includes(u)), m = Math.max(1, Math.round(topf * (C.mitXpAnteil || 0.2)));
    rest.forEach(uid => { const r = MO().xpGeben(uid, m); const w = MO().werte(uid); if (r && w && r.neu > r.alt) ups.push(B.T('levelUp', { n: r.neu, ally: w.name })); });
    let t = liste.length ? tx(this.txt('xp'), { liste: liste.join(', ') }) : '';
    if (rest.length) t += ' ' + tx(this.txt('mitXp'), { n: m });
    if (ups.length) t += ' ' + ups.join(' ');
    return t.trim();
  },
  // Ausgleich wie LX.Battle.xpFaktor, aber für jedes Monster einzeln
  ausgleich(w, foeLv) {
    const Bc = LX.Lernlogik.balance || {}, A = Bc.aufholen, U = Bc.ueberlevel; if (!w) return 1;
    const top = Math.max(w.level, ...SP().team().map(e => MO().lvVon(e)));
    if (U && w.level >= foeLv + U.abstand) return U.faktor;
    if (A && top - w.level >= A.abstand) return A.faktor;
    return 1;
  },
  belohnung(B) {
    const C = this.cfg(), n = B.gegnerTeam.length, g = B.gegner || {}, fk = g.fortunaFaktor != null ? g.fortunaFaktor : 1;
    let t = '';
    const f = Math.round((C.fortunaProGegner || 15) * n * fk) + Math.round(g.fortunaBonus || 0);
    if (f) { SP().fortunaPlus(f, 'teamkampf', B.kontext()); t += ' ' + tx(this.txt('fortuna'), { n: f }); }
    if (LX.Spieler) { const sx = ((LX.Spieler.cfg().xp || {}).sieg || 0) * n, r = LX.Spieler.xpGeben(sx, 'teamkampf', B.kontext()); if (r) { const S = LX.Content.spieler; t += ' ' + tx(S.xp, { n: sx }); if (r.neu > r.alt) t += ' ' + tx(S.levelUp, { n: r.neu }); } }
    return t;
  },
  // normale Kämpfe: kleiner Anteil für die übrigen Monster im aktiven Team (Nutzerwunsch 09.12., gegen das Level-Gefälle)
  mitXp(B, n) {
    if (!LX.Team || !LX.Team.frei() || B.teamKampf || !B.ally || !n) return '';
    const rest = LX.Team.aktiv().filter(u => u !== B.ally.uid); if (!rest.length) return '';
    const m = Math.max(1, Math.round(n * (this.cfg().mitXpAnteil || 0.2))), ups = [];
    rest.forEach(uid => { const r = MO().xpGeben(uid, m), w = MO().werte(uid); if (r && w && r.neu > r.alt) ups.push(B.T('levelUp', { n: r.neu, ally: w.name })); });
    return ' ' + tx(this.txt('mitXp'), { n: m }) + (ups.length ? ' ' + ups.join(' ') : '');
  }
};
})();

/* =====================================================================
   2.5 – Passierschein-Szene (erstes Betreten von Unidad 2, Calle del Sol) und Trainer-Teamkämpfe in Unidad 1
   ===================================================================== */
(function () {
const LX = window.LX, SP = () => LX.Spielstand, MO = () => LX.Monster, TK = LX.Teamkampf;
const tx = (s, o) => LX.Text.with(s || '', o || {}), tp = v => v * 16;
const TRAINER_TEXTE = {
  npc_alex: { vor: ['Endlich jemand mit einem richtigen Team! Ich habe auch zwei Monster dabei.', 'Zwei gegen dein Team. ¡Venga, los geht’s!'],
    wieder: ['Revanche? Gern! Diesmal passe ich besser auf.'], sieg: 'Wow, du bist richtig gut geworden. Trainier weiter – ich tu’s auch!' },
  npc_ivan: { vor: ['Du suchst einen echten Gegner? Mein Quedagato hat sich schon entwickelt.', 'Mal sehen, ob dein Team mithalten kann!'],
    wieder: ['Noch eine Runde im Park? [[¡Vale!]]'], sieg: 'Respekt. Du kämpfst mit dem Kopf – und mit Wörtern.' },
  npc_moreno: { vor: ['Ein Teamkampf gegen den Coach? Mutig.', 'Drei Monster, zwei davon entwickelt. Zeig mir, was du in Villapalabra gelernt hast!'],
    wieder: ['Wieder da? Gut so. Wer trainiert, wird besser.'], sieg: 'Ausgezeichnet! So ein Team sieht man selten. Weiter so!' }
};
const MUEDE = 'Deine Monster sind ja ganz erschöpft. Lass sie erst ausruhen – dann kämpfen wir.';
const texte = id => Object.assign({ vor: ['Lust auf einen Teamkampf?'], wieder: ['Noch einmal?'], sieg: 'Gut gekämpft!', muede: MUEDE }, TRAINER_TEXTE[id] || {}, ((LX.Content && LX.Content.trainerTeam) || {})[id] || {});
const kampfbereit = () => LX.Team && LX.Team.frei() ? LX.Team.bereit().length > 0 : MO().team().some(w => w && w.lp > 0);
const kampf = (scene, D, g, sprite, nach, draussen) => {
  const f = D.team[0]; scene.enterBattle({ monster: f.monster, level: f.level, stufe: f.stufe || 1, korrupt: !!f.korrupt, mode: 'team', team: D.team, gegner: g, outdoor: draussen, sprite, nachKampf: nach });
};

LX.Trainer = {
  def(id) { return ((TK.cfg().trainer) || {})[id] || null; },
  bereit(n) { return !!(LX.Team && LX.Team.frei() && LX.Spieler && LX.Spieler.trainerFrei() && this.def(n.id)); },   // vorher: alte Texte (Level, „noch zu stark“)
  siege(id) { const t = (SP().daten.trainer || {})[id]; return t ? t.siege || 0 : 0; },
  herausfordern(scene, n, sprite, done) {
    const D = this.def(n.id), T = texte(n.id), erst = !this.siege(n.id), W = TK.cfg().trainerWiederholung || {};
    // 2.9: jeder Sieg macht die nächste Runde schwerer
    const St = LX.Steigerung, A = St ? St.aufstellung(D, this.siege(n.id)) : { team: D.team, rang: 0 };
    const lohn = St && !erst ? St.lohn(A.rang, W.fortunaFaktor != null ? W.fortunaFaktor : 0.5) : null, ansage = St && St.ansage(A.rang, A.team);
    LX.UI.openDialog(n.name, (erst ? T.vor : T.wieder).concat(ansage ? [ansage] : []).map(s => tx(s)), complete => {
      if (done) done(); if (complete === false) return;
      if (!kampfbereit()) { LX.UI.openDialog(n.name, [T.muede], null, n.look); return; }
      const g = { name: n.name, look: n.look, id: n.id, fortunaBonus: erst ? D.fortunaBonus || 0 : lohn ? lohn.praemie : 0, fortunaFaktor: erst ? 1 : lohn ? lohn.faktor : (W.fortunaFaktor != null ? W.fortunaFaktor : 0.5) };
      kampf(scene, Object.assign({}, D, { team: A.team }), g, sprite, r => {
        if (r !== 'besiegt') return;
        const d = SP().daten, t = d.trainer = d.trainer || {}, e = t[n.id] = t[n.id] || { siege: 0 };
        e.siege++; e.zuletzt = new Date().toISOString(); SP().speichern();
        setTimeout(() => LX.UI.openDialog(n.name, [tx(T.sieg)], null, n.look), 450);
      }, scene.sceneKey !== 'room');
    }, n.look);
  }
};

LX.Passierschein = {
  pos: { x: 18, y: 17.6, weg: [37, 14.2] },
  aktiv(scene) { return scene.gebietId === 'casa_calle' && LX.U2 && LX.U2.an() && SP().daten && !SP().flag('passierscheinFertig'); },
  pruefe(scene) {
    LX.U2.sicher('Passierschein', () => {
      if (!this.aktiv(scene)) return;
      const x = tp(this.pos.x), y = tp(this.pos.y);
      const s = scene.add.sprite(x, y, 'chr-grauer', 0).setOrigin(0.5, 1).setDepth(y).play('grauer-idle-down');
      const sh = scene.add.image(x, y - 1, 'misc', 'shadow').setDepth(1);
      scene.addWall(x - 7, y - 6, 14, 6); const wand = scene.walls[scene.walls.length - 1];
      const it = { name: 'Grauer Herr', x, y: y - 4, r: 22, bx: x, by: y - 32, act: 'Ansprechen', onUse: (t, done) => { done(); this.start(scene, true); } };
      scene.interactables.push(it); scene.byId.grauer = { sprite: s, def: { fixed: true } };
      scene.passierschein = { s, sh, wand, it };
      this.warte(scene, () => this.start(scene, SP().dialogFertig('dlg_u2_passierschein')));
    });
  },
  warte(scene, f) {
    let n = 0; const tick = () => { if (!scene.sys || !scene.sys.isActive() || !scene.passierschein) return; if (n++ > 300) return;
      if (scene.cutscene || scene.transitioning || LX.UI.isBlocking()) { scene.time.delayedCall(300, tick); return; } f(); };
    scene.time.delayedCall(600, tick);
  },
  start(scene, wieder) {
    const P = scene.passierschein; if (!P || scene._passLaeuft) return; scene._passLaeuft = true; scene.cutscene = true;
    if (scene.player) { scene.player.body.setVelocity(0, 0); if (scene.faceToward) try { scene.player.anims.play(scene.look + '-idle-up', true); } catch (e) {} }
    scene.emote(P.s, 'ausruf', 1000);
    if (!kampfbereit()) { scene.talkScene('dlg_u2_passierschein_muede', () => { scene.cutscene = false; scene._passLaeuft = false; }); return; }
    scene.talkScene(wieder ? 'dlg_u2_passierschein_wieder' : 'dlg_u2_passierschein', () => {
      scene.cutscene = false; scene._passLaeuft = false;
      const neu = LX.Team.freischalten(), C = TK.cfg().passierschein || {};
      kampf(scene, C, { name: C.gegner || 'Der graue Herr', von: C.von, look: C.look || 'grauer', id: 'passierschein', fortunaBonus: C.fortunaBonus || 0 }, P.s, r => { if (neu) setTimeout(() => LX.UI.toast(LX.Text.with(((LX.Content.team || {}).frei) || 'Teamkämpfe freigeschaltet! Im Menü findest du jetzt „Team verwalten“.', {}), 6000), r === 'besiegt' ? 9000 : 1200); this.nachKampf(r, scene); }, true);
    });
  },
  nachKampf(r, scene) {
    if (r !== 'besiegt') return;                     // verloren oder aufgegeben: Er wartet weiter (ansprechen = neuer Versuch)
    SP().setFlag('passierscheinFertig', true);
    const P = scene.passierschein; if (!P) return; scene.cutscene = true;
    scene.time.delayedCall(400, () => scene.talkScene('dlg_u2_passierschein_sieg', () => {
      scene.interactables = scene.interactables.filter(i => i !== P.it); if (P.wand && P.wand.body) P.wand.body.enable = false;
      P.sh.setVisible(false); P.s.play('grauer-walk-right');
      scene.tweens.add({ targets: P.s, x: tp(this.pos.weg[0]), y: tp(this.pos.weg[1]), duration: 2200, ease: 'Linear', onComplete: () => { P.s.destroy(); P.sh.destroy(); delete scene.byId.grauer; scene.passierschein = null; } });
      LX.Inventar.finden('b_permiso', 'Passierschein', () => { scene.cutscene = false; });
    }));
  }
};
})();
