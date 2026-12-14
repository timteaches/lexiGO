/* =====================================================================
   lexiGÓ 3.0 – B10 Gebietsbosse
   Jeder Boss ersetzt den letzten Trainer seines Gebiets (Schule: Coach Moreno, Park: Iván) bzw. steht am Ende des Gebiets
   (Casa: Rocío im Garten). Teams, Steigerung je Sieg und Belohnung laufen wie bei den Trainern (js/teamkampf.js, js/trainer-29.js).
   Dazu hat jeder Boss eine eigene Regel (daten/v30.json → bosse[].regel, Zahlen in werte) und eine zweite Phase:
     doppel  „Doppelpass“: zwei Gegner gleichzeitig. Das hintere Monster greift jede Runde mit an (partnerSchaden),
             eigene Treffer streifen es (streif). Fällt das vordere, rückt das hintere mit seinen LP nach vorn.
     schild  „Wortschild“: Jeder Gegner trägt Schildsteine. Solange einer steht, wirken Auswahl-Antworten nur zu schutz.
             Eine geschriebene Antwort oder ein gebauter Satz bricht einen Stein (und trifft voll). Jede auswahlBrichtJede-te
             richtige Auswahl-Antwort bricht auch einen. Schreibfragen kommen dann öfter (70 %).
     parade  „Satz-Angriff“: Jeder jede-te Angriff ist ein Satz-Angriff. Satz richtig gebaut: abgewehrt und Gegenschlag (konter),
             falsch: der Treffer wird härter (hart).
   Zweite Phase (phase2), sobald das letzte Monster (das Ass) unter ab LP fällt: heilen (Anteil LP), schild (neue Steine) oder
   wut (ATK × wert, beim Satz-Angriff dann jeder Angriff).
   Fortuna-Bonus bonusOhneTipp, wenn der Boss ohne Tipp besiegt wird (Tipp-Knopf: js/v30-schreiben.js).
   Gespeichert additiv: daten.bosse[id] = { siege, ohneTipp, zuletzt }. Schalter #aus-boss (Trainer wie in 2.9.1).
   ===================================================================== */
(function () {
const V = LX.V30, B = LX.Battle, SP = () => LX.Spielstand, MO = () => LX.Monster, TK = LX.Teamkampf; if (!V || !B || !TK || !LX.Trainer) return;
const esc = V.esc, tx = V.tx;
const T = {
  etikett: 'BOSS', regel: 'Regel: {name}', intro: 'Boss', tippen: 'Tippe zum Starten',
  start: '{titel}! {regelText}', ohneTipp: 'Ohne Tipp: +{n}', mitTipp: 'Tipp benutzt',
  bonus: 'Ohne Tipp besiegt: +{n} Fortuna!', keinBonus: 'Mit Tipp gewonnen – ohne Tipp gibt es +{n} Fortuna extra.',
  partner: '{monster} greift von hinten mit an! −{n} LP', partnerRueckt: '{monster} rückt nach vorn – mit {lp} LP!', partnerNeu: 'Dahinter wartet schon {monster}!',
  streif: 'Streift {monster}: −{n} LP',
  schildHalt: 'Der Wortschild schluckt den Treffer! Schreib das Wort selbst, um ihn zu brechen.', schildBruch: 'Ein Schildstein bricht und fängt einen Teil des Treffers ab!', schildWeg: 'Der Wortschild ist zerbrochen!',
  schildNeu: '{monster} trägt einen Wortschild ({n} Steine).',
  satzAngriff: 'Satz-Angriff! {monster} greift mit einem Satz an – bau ihn richtig, dann wehrst du ab!', paradeKopf: 'Satz-Angriff · Bau den Satz, um abzuwehren',
  parade: 'Parade! {ally} wehrt den Satz ab und schlägt zurück: −{n} LP!', paradeFloat: 'PARADE', paradeFalsch: 'Der Satz war nicht richtig – der Treffer wird härter!',
  phase2: 'PHASE 2', krone: 'Boss'
};
LX.Boss = { T };
const an = () => V.an('boss');
const BO = LX.Boss;
BO.liste = () => (V.d && V.d.bosse) || [];
BO.fuer = id => an() ? BO.liste().find(b => b.trainer === id) || null : null;
BO.stats = id => { const d = V.dd(); if (!d) return {}; return d.bosse[id] = d.bosse[id] || { siege: 0, ohneTipp: 0 }; };
BO.istBoss = BB => !!(BB && BB.boss);

/* ---------- Texte, Trainer-Daten und Rocío in der Welt (nach dem Laden der Daten) ---------- */
V.wennGeladen(() => {
  if (!an()) return;
  const C = LX.Content, tt = C.trainerTeam = C.trainerTeam || {};
  BO.liste().forEach(b => {
    const regel = tx(T.regel, { name: b.regelName }) + ' – ' + b.regelText;
    tt[b.trainer] = Object.assign({}, tt[b.trainer] || {}, { vor: (b.vor || []).concat([regel]), wieder: (b.wieder || []).concat([regel]), sieg: b.sieg }, b.muede ? { muede: b.muede } : {});
    if (b.npc) {
      const g = C.gebiete && C.gebiete[b.npc.gebiet];
      if (g && !(g.npcs || []).some(n => n.id === b.trainer)) (g.npcs = g.npcs || []).push({ id: b.trainer, name: b.npc.name, look: b.npc.look, x: b.npc.x, y: b.npc.y, dir: b.npc.dir || 'down', looks: b.npc.looks, trainer: true, boss: b.id });
    }
  });
});
// Aussehen von Rocío (eigene Figur, aus einer Vorlage der Casa umgefärbt)
if (LX.Art && LX.Art.U2_LOOKS && LX.Art.U2_LOOKS.u2valeria && !LX.Art.U2_LOOKS.u2rocio)
  LX.Art.U2_LOOKS.u2rocio = Object.assign({}, LX.Art.U2_LOOKS.u2valeria, { hair: '#2b1b16', hairL: '#5a4034', shirt: '#e8424a', shirtS: '#a52a2f', shirtL: '#f58a8f', pants: '#2d63b3', pantsS: '#1e4580', rib: '#ffd23f', shoe: '#f4f1e8', shoeS: '#9a9384' });
// Trainer-Daten: Rocío hat ihr Team in v30.json
const def = LX.Trainer.def;
LX.Trainer.def = function (id) { const b = BO.fuer(id); if (b && b.team) return b.team; return def.apply(this, arguments); };

// Boss-Aufstellung: wie beim Trainer (Steigerung je Sieg), dazu werte.levelPlus für das Ass und werte.bonusPlus für alle
const hf = LX.Trainer.herausfordern;
LX.Trainer.herausfordern = function (scene, n) { BO._aktiv = BO.fuer(n && n.id); try { return hf.apply(this, arguments); } finally { BO._aktiv = null; } };
if (LX.Steigerung) {
  const auf = LX.Steigerung.aufstellung;
  LX.Steigerung.aufstellung = function () {
    const r = auf.apply(this, arguments), b = BO._aktiv; if (!b || !r || !r.team) return r;
    const w = b.werte || {}, max = ((((LX.Lernlogik || {}).teamkampf) || {}).steigerung || {}).maxLevel || 14, D = arguments[0] || {};
    if (w.dritter && D.reserve && r.team.length < 3) { const v = r.team[0]; r.team.splice(r.team.length - 1, 0, { monster: D.reserve, level: Math.max(1, (r.team[r.team.length - 1].level || v.level) - 1), stufe: v.stufe || 1, bonus: v.bonus, anteil: v.anteil }); }
    const ass = r.team[r.team.length - 1];
    if (ass && w.levelPlus) ass.level = Math.min(max, ass.level + w.levelPlus);
    if (w.bonusPlus) r.team.forEach(f => { f.bonus = true; f.anteil = Math.min(0.6, (f.anteil || 0) + w.bonusPlus); });
    return r;
  };
}

/* ---------- Krone über Boss-Trainern in der Welt ---------- */
const kroneTextur = scene => {
  const k = 'bs-krone'; if (scene.textures.exists(k)) return k;
  const c = document.createElement('canvas'); c.width = 9; c.height = 7; const g = c.getContext('2d');
  const P = ['0.0.0.0.0', '0#0.0.0#0', '#y#.#.#y#', '#yy#y#yy#', '#yyyyyyy#', '#yrygyry#', '#########'], col = { '#': '#3a2208', y: '#ffd23f', r: '#e8424a', g: '#3f9a4a' };
  P.forEach((z, y) => z.split('').forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } }));
  scene.textures.addCanvas(k, c); return k;
};
const MS = LX.Szenen && LX.Szenen.MapScene;
if (MS && MS.prototype.buildNpc) {
  const bn = MS.prototype.buildNpc;
  MS.prototype.buildNpc = function (n) {
    const r = bn.apply(this, arguments);
    V.sicher('Krone', () => {
      if (!n.trainer || !BO.fuer(n.id)) return;
      const npc = this.npcs[this.npcs.length - 1]; if (!npc || npc.def !== n) return;
      const s = npc.sprite, k = this.add.image(s.x, s.y - 30, kroneTextur(this)).setOrigin(0.5, 1).setDepth(9400).setScale(2);
      this.tweens.add({ targets: k, y: s.y - 33, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      npc.krone = k; const upd = () => { if (s.active && k.active) k.x = s.x; };
      this.events.on('update', upd); this.events.once('shutdown', () => this.events.off('update', upd));
      const it = this.interactables[this.interactables.length - 1]; if (it && it.npc === npc) it.act = 'Boss herausfordern';
    });
    return r;
  };
}

/* ---------- Kampfstart ---------- */
const open = B.open;
B.open = function (data) {
  const b = data && data.gegner && data.mode === 'team' ? BO.fuer(data.gegner.id) : null;
  this.boss = b ? { def: b, regel: b.regel, w: b.werte || {}, phase2: false, partner: null, steine: 0, auswahl: 0, angriffe: 0 } : null;
  this.v30SchreibAnteil = null; this._bsDran = false; this._bsStreif = null;
  const r = open.apply(this, arguments);
  if (this.boss && this.teamKampf) V.sicher('Bossstart', () => BO.start(this)); else this.boss = null;
  return r;
};
const etikett = TK.etikett;
TK.etikett = function (BB) { const h = etikett.apply(this, arguments); return BB.boss ? h.replace(/<span class="wild team">[^<]*<\/span>/, `<span class="wild boss">${esc(T.etikett)}</span>`) : h; };
const startText = TK.startText;
TK.startText = function (BB) { if (!BB.boss) return startText.apply(this, arguments); const d = BB.boss.def; return tx(T.start, { titel: tx(T.regel, { name: d.regelName }), regelText: d.regelText }); };

BO.start = function (BB) {
  const b = BB.boss, d = b.def;
  BB.el.name.innerHTML = esc(BB.foe.name) + TK.etikett(BB);
  BB.el.root.classList.add('bs-kampf');
  if (b.regel === 'doppel') this.partnerSetzen(BB, true);
  if (b.regel === 'schild') { this.schildSetzen(BB, b.w.steine || 2); BB.v30SchreibAnteil = c => BB.boss && BB.boss.steine > 0 ? Math.max(c, 0.7) : c; }
  this.intro(BB);
  BB.drawHp();
};
// Einblendung auf der Bühne: Name, Titel, Regel
BO.intro = function (BB) {
  const d = BB.boss.def, g = BB.gegner || {}, el = document.createElement('div');
  el.className = 'bs-intro';
  el.innerHTML = `<div class="bs-in"><small>${esc(T.intro)} · ${esc(LX.Text.fmt(d.titel))}</small><b>${esc(g.name || '')}</b><span class="bs-regel">${esc(tx(T.regel, { name: d.regelName }))}</span><p>${esc(d.regelText)}</p></div>`;
  BB.el.root.appendChild(el);
  const weg = () => { if (el.parentNode) { el.classList.add('weg'); setTimeout(() => el.remove(), 260); } };
  el.addEventListener('click', weg); setTimeout(weg, 4200); BB._bsIntro = el;
  try { if (LX.Audio && LX.Audio.spiele) LX.Audio.spiele('impact'); } catch (e) {}
};
BO.banner = function (BB, kopf, text) {
  const el = document.createElement('div'); el.className = 'bs-intro kurz';
  el.innerHTML = `<div class="bs-in"><b>${esc(kopf)}</b><p>${LX.richText(text)}</p></div>`;
  BB.el.root.appendChild(el); setTimeout(() => { el.classList.add('weg'); setTimeout(() => el.remove(), 260); }, 2300);
};

/* ---------- Statuszeile im Gegner-Schild ---------- */
const drawHp = B.drawHp;
B.drawHp = function () {
  const r = drawHp.apply(this, arguments);
  if (!this.boss) return r;
  V.sicher('Boss-Status', () => {
    const b = this.boss;
    if (this._bsStreif) { const s = this._bsStreif; this._bsStreif = null; BO.streif(this, s); }
    let h = '';
    if (b.regel === 'doppel' && b.partner) { const p = b.partner.foe, pct = Math.max(0, Math.min(100, p.lp / p.lpMax * 100)); h += `<span class="bs-p"><b>+ ${esc(p.name)} Lv ${p.level}</b><i class="bs-pbar"><i style="width:${pct}%"></i></i><small>${p.lp}/${p.lpMax}</small></span>`; }
    if (b.regel === 'schild') h += `<span class="bs-s" title="Wortschild">${Array.from({ length: Math.max(b.steine, 0) }, () => '<i class="bs-stein"></i>').join('')}${b.steine ? '' : '<i class="bs-stein weg"></i>'}</span>`;
    if (b.regel === 'parade') { const j = b.wut ? 1 : (b.w.jede || 2), rest = j - (b.angriffe % j) - 1; h += `<span class="bs-a">${esc(rest <= 0 ? 'Nächster Angriff: Satz!' : 'Satz-Angriff in ' + (rest + 1))}</span>`; }
    const bonus = b.def.bonusOhneTipp || 0;
    if (bonus) h += `<span class="bs-bonus${this.hinweise ? ' aus' : ''}">${esc(this.hinweise ? T.mitTipp : tx(T.ohneTipp, { n: bonus }))}</span>`;
    let z = this.el.hpl.parentNode.querySelector('.bs-zeile'); if (!z) { z = document.createElement('div'); z.className = 'bs-zeile'; this.el.hpl.after(z); }
    z.innerHTML = h;
    // zweite Phase: das Ass (letztes Monster) fällt unter die Schwelle
    const p2 = b.def.phase2;
    if (p2 && !b.phase2 && this.gegnerIdx === this.gegnerTeam.length - 1 && this.foe.lp > 0 && this.foe.lp / this.foe.lpMax < (p2.ab || 0.5)) { b.phase2 = true; setTimeout(() => { if (this.active && this.boss === b) V.sicher('Phase 2', () => BO.phase2(this)); }, 650); }
  });
  return r;
};
LX.Tipp.nachTipp = ctx => { if (ctx === B && B.boss) B.drawHp(); };

BO.phase2 = function (BB) {
  const b = BB.boss, p = b.def.phase2, foe = BB.foe; let n = 0;
  if (p.art === 'heilen') { n = Math.max(1, Math.round(foe.lpMax * (p.wert || 0.25))); foe.lp = Math.min(foe.lpMax, foe.lp + n); BB.float('+' + n + ' LP', 'heil', 'foe'); }
  if (p.art === 'schild') { n = p.wert || 2; this.schildSetzen(BB, n); }
  if (p.art === 'wut') { b.wut = true; foe.atk = Math.round(foe.atk * (p.wert || 1.2)); n = foe.atk; if (BB.scene && BB.scene.foe && BB.scene.foe.setTint) { BB.scene.foe.setTint(0xffb0a0); } }
  BB.el.root.classList.add('bs-p2');
  this.banner(BB, T.phase2, tx(p.text || '', { monster: foe.name, n }));
  try { if (LX.Audio && LX.Audio.spiele) LX.Audio.spiele('impact'); } catch (e) {}
  if (BB.scene && BB.scene.cameras) try { BB.scene.cameras.main.shake(260, 0.006); } catch (e) {}
  BB.drawHp();
};

/* =====================================================================
   Regel „doppel“: zweites Monster hinter dem ersten
   ===================================================================== */
BO.partnerSetzen = function (BB, sofort) {
  const b = BB.boss, i = BB.gegnerIdx + 1; this.partnerWeg(BB);
  if (i >= BB.gegnerTeam.length) { b.partner = null; return; }
  const f = BB.gegnerTeam[i], m = LX.Lernstoff.monster(f.monster), fw = MO().artWerte(f.monster, f.level);
  const foe = Object.assign(fw, { lp: fw.lpMax, korrupt: false, stufe: f.stufe || 1, angriff: (m && m.angriff) || 'greift an', netz: m && m.wortnetz });
  if (LX.Steigerung) LX.Steigerung.staerken(foe, f);
  b.partner = { idx: i, foe };
  this.partnerBild(BB, sofort);
};
BO.partnerBild = function (BB, sofort) {
  const sc = BB.scene, p = BB.boss && BB.boss.partner; if (!sc || !sc.add || !p) return;
  V.sicher('Partnerbild', () => {
    const A = LX.Art, art = p.foe.art, st = p.foe.stufe || 1;
    if (A.sicherKampfTextur) A.sicherKampfTextur(sc, art, st, false);
    const key = A.kampfKey(art, st, false); if (A.kampfAnim) A.kampfAnim(sc, art, st, false);
    const s = sc.add.sprite(0, 0, key, 0).setOrigin(0.5, 1).setDepth(4);
    try { s.play(key + '-idle'); } catch (e) {}
    sc.bsPartner = s; this.partnerPlatz(sc);
    if (!sofort) { s.setAlpha(0); sc.tweens.add({ targets: s, alpha: 1, duration: 420 }); }
  });
};
BO.partnerPlatz = function (sc) {
  const s = sc && sc.bsPartner, f = sc && sc.foe; if (!s || !f || !sc.foeHome) return;
  const k = (f.scaleX || 1) * 0.78, w = (f.width || 80) * (f.scaleX || 1), h = (f.height || 80) * (f.scaleY || 1);
  s.setScale(k); s.setPosition(Math.round(sc.foeHome.x - w * 0.62), Math.round(sc.foeHome.y - h * 0.2)); sc.bsPartnerHome = { x: s.x, y: s.y };
};
BO.partnerWeg = function (BB) { const sc = BB.scene; if (sc && sc.bsPartner) { const s = sc.bsPartner; sc.bsPartner = null; if (sc.tweens) sc.tweens.add({ targets: s, alpha: 0, duration: 300, onComplete: () => s.destroy() }); else s.destroy(); } };
BO.partnerPos = function (BB) {
  const sc = BB.scene, s = sc && sc.bsPartner; if (!s) return BB.scene.screenPos('foe');
  const r = document.querySelector('#game canvas').getBoundingClientRect(), cam = sc.cameras.main, z = cam.zoom || 1;
  const wx = s.x, wy = s.y - (s.height || 60) * (s.scaleY || 1) * 0.8;
  return { x: r.left + cam.x + (wx - cam.scrollX) * z - (z !== 1 ? (cam.width * (z - 1)) / 2 : 0), y: r.top + cam.y + (wy - cam.scrollY) * z - (z !== 1 ? (cam.height * (z - 1)) / 2 : 0) };
};
BO.floatPartner = function (BB, text, cls) {
  const p = this.partnerPos(BB), d = document.createElement('div');
  d.className = 'bt-float ' + (cls || ''); d.textContent = text; d.style.left = Math.round(p.x) + 'px'; d.style.top = Math.round(p.y) + 'px'; d.style.transform = 'translateX(-50%)';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
};
BO.streif = function (BB, s) {
  const b = BB.boss, p = b && b.partner; if (!p || p.foe.lp <= 0) return;
  const dmg = Math.max(1, Math.round(BB.schaden(s.atk, p.foe.def, s.wirkung, 1) * (b.w.streif || 0.5)));
  p.foe.lp = Math.max(1, p.foe.lp - dmg);   // ein Streiftreffer allein besiegt nie
  this.floatPartner(BB, '−' + dmg + ' LP', '');
  const sp = BB.scene && BB.scene.bsPartner; if (sp && BB.scene.blink && BB.scene.bsPartnerHome) BB.scene.blink(sp, BB.scene.bsPartnerHome, 4);
};
// Angriff des hinteren Monsters: nach dem Zug des vorderen, vor deinem Zug
BO.partnerAngriff = function (BB, weiter) {
  const b = BB.boss, p = b.partner.foe, a = BB.ally;
  let dmg = BB.schaden(p.atk, a.def, (BB.K().schaden.gegnerFaktor || 1) * (b.w.partnerSchaden || 0.45), 1);
  if (BB.schutz291) dmg = Math.max(1, Math.round(dmg * (1 - BB.schutz291)));
  BB.phase = 'monster'; BB.turn(BB.T('zugMonster'), true); BB.actions([]); BB.clearQ();
  const sc = BB.scene, s = sc && sc.bsPartner, home = sc && sc.bsPartnerHome;
  const treffen = () => {
    if (!BB.active || BB.ally !== a) return;
    a.lp = Math.max(0, a.lp - dmg); BB.drawAlly(); if (sc && sc.fxAllyHit) sc.fxAllyHit(); BB.float('−' + dmg + ' LP', '', 'ally');
    try { if (LX.Audio && LX.Audio.punch) LX.Audio.punch([0]); } catch (e) {}
  };
  if (s && home && sc.tweens) sc.tweens.add({ targets: s, x: home.x - 18, y: home.y + 14, duration: 140, yoyo: true, ease: 'Quad.easeIn', onYoyo: treffen, onComplete: () => s.setPosition(home.x, home.y) });
  else setTimeout(treffen, 200);
  BB.say(tx(T.partner, { monster: p.name, n: dmg }));
  BB.wait(1500, () => { if (a.lp <= 0 && BB.ally === a) { if (!(BB.teamKampf && TK.ko(BB))) BB.defeat(); } else weiter(); });
};
const monsterTurn = B.monsterTurn;
B.monsterTurn = function () {
  const b = this.boss;
  if (b && b.regel === 'doppel') this._bsDran = !!(b.partner && b.partner.foe.lp > 0);
  if (b && b.regel === 'parade' && !this._bsParade && this.ally) { if (BO.satzAngriff(this)) return; }
  const hart = this._bsHart; this._bsMonsterHart = hart || 0; this._bsHart = 0;
  try { return monsterTurn.apply(this, arguments); } finally { this._bsMonsterHart = 0; this._bsParade = false; }
};
const playerTurn = B.playerTurn;
B.playerTurn = function () {
  const b = this.boss;
  if (b && b.regel === 'doppel' && this._bsDran && b.partner && b.partner.foe.lp > 0 && this.ally && this.ally.lp > 0 && this.active) { this._bsDran = false; BO.partnerAngriff(this, () => playerTurn.apply(this, arguments)); return; }
  this._bsDran = false;
  return playerTurn.apply(this, arguments);
};
// das vordere Monster fällt: das hintere rückt mit seinen LP nach, dahinter kommt das nächste
const naechster = TK.naechster;
TK.naechster = function (BB) {
  const b = BB.boss, keep = b && b.regel === 'doppel' && b.partner && b.partner.idx === BB.gegnerIdx + 1 ? b.partner.foe : null;
  if (keep) BO.partnerWeg(BB);
  const r = naechster.apply(this, arguments);
  if (b && BB.active) V.sicher('Nachrücken', () => {
    if (keep) { BB.foe.lp = Math.max(1, Math.min(BB.foe.lpMax, keep.lp)); BB.drawHp(); BB.say(tx(T.partnerRueckt, { monster: BB.foe.name, lp: BB.foe.lp })); }
    if (b.regel === 'doppel') { BO.partnerSetzen(BB, false); if (b.partner) setTimeout(() => { if (BB.active) BB.float(tx(T.partnerNeu, { monster: b.partner.foe.name }), '', 'foe'); }, 900); BB.drawHp(); }
    if (b.regel === 'schild') BO.schildSetzen(BB, b.w.steine || 2);
    BB.el.name.innerHTML = esc(BB.foe.name) + TK.etikett(BB);
  });
  return r;
};
// Bühne neu angeordnet (Drehen, Größe): Partner und Schild mitnehmen
const BS = LX.Szenen && LX.Szenen.BattleScene;
if (BS) {
  const lay = BS.prototype.layout; BS.prototype.layout = function () { const r = lay.apply(this, arguments); V.sicher('Boss-Layout', () => { BO.partnerPlatz(this); BO.schildPlatz(this); }); return r; };
}

/* =====================================================================
   Regel „schild“: Wortschild aus Steinen
   ===================================================================== */
BO.schildSetzen = function (BB, n) {
  const b = BB.boss; b.steine = n; b.auswahl = 0;
  const sc = BB.scene; if (!sc || !sc.add) return;
  V.sicher('Schildbild', () => {
    if (sc.bsSchild) sc.bsSchild.destroy();
    const g = sc.add.graphics().setDepth(5.5); sc.bsSchild = g; this.schildPlatz(sc); g.setAlpha(0); sc.tweens.add({ targets: g, alpha: 1, duration: 300 });
  });
  BB.drawHp && setTimeout(() => { if (BB.active) BB.drawHp(); }, 0);
};
BO.schildPlatz = function (sc) {
  const g = sc && sc.bsSchild, f = sc && sc.foe, b = B.boss; if (!g || !f || !sc.foeHome) return;
  const w = (f.width || 80) * (f.scaleX || 1), h = (f.height || 80) * (f.scaleY || 1), n = b ? b.steine : 2, a = Math.min(1, 0.35 + n * 0.25);
  g.clear(); g.setPosition(sc.foeHome.x, sc.foeHome.y - h * 0.48);
  g.fillStyle(0x5fd3c7, 0.12 * a); g.fillEllipse(0, 0, w * 1.15, h * 1.12);
  g.lineStyle(Math.max(2, Math.round((f.scaleX || 1) * 1.5)), 0x2aa39a, 0.85 * a); g.strokeEllipse(0, 0, w * 1.15, h * 1.12);
  g.lineStyle(1, 0xffffff, 0.5 * a); g.strokeEllipse(0, -2, w * 1.0, h * 0.98);
};
BO.schildBruch = function (BB) {
  const b = BB.boss, sc = BB.scene; b.steine = Math.max(0, b.steine - 1); b.auswahl = 0;
  if (sc && sc.bsSchild) {
    const g = sc.bsSchild;
    if (!b.steine) { sc.bsSchild = null; sc.tweens.add({ targets: g, alpha: 0, scaleX: 1.3, scaleY: 1.3, duration: 360, onComplete: () => g.destroy() }); }
    else { this.schildPlatz(sc); sc.tweens.add({ targets: g, alpha: 0.3, duration: 90, yoyo: true, repeat: 2 }); }
  }
  return b.steine ? T.schildBruch : T.schildWeg;
};
const resolve = B.resolveAttack;
B.resolveAttack = function (wirkung, word, feedback, richtig, n) {
  const b = this.boss;
  if (!b) return resolve.apply(this, arguments);
  const voll = wirkung > 0 && richtig >= n, kind = this.neuQ && this.neuQ.kind;
  if (b.regel === 'schild' && b.steine > 0 && wirkung > 0) {
    let bruch = false;
    if (voll && (kind === 'schreib' || kind === 'satzbau' || kind === 'dialogluecke')) bruch = true;
    else if (voll) { b.auswahl++; if (b.auswahl >= (b.w.auswahlBrichtJede || 3)) bruch = true; }
    if (bruch) { this._bsDurch = true; this._bsBruch = b.w.bruchWirkung || 0.6; feedback = ((feedback || '') + ' ' + BO.schildBruch(this)).trim(); }
    else { this._bsBlock = true; feedback = ((feedback || '') + ' ' + T.schildHalt).trim(); }
  }
  if (b.regel === 'doppel' && wirkung > 0 && b.partner && b.partner.foe.lp > 0) this._bsStreif = { wirkung, atk: this.ally ? this.ally.atk : LX.Lernlogik.kampf.spieler.atk };
  this._bsSpieler = true;
  try { return resolve.call(this, wirkung, word, feedback, richtig, n); } finally { this._bsSpieler = false; this._bsDurch = false; this._bsBlock = false; this._bsBruch = 0; }
};
const schaden = B.schaden;
B.schaden = function (atk, def, wirkung, faktor) {
  let d = schaden.apply(this, arguments);
  if (this.boss && d > 0) {
    if (this._bsSpieler && this._bsBlock && !this._bsDurch) d = Math.max(1, Math.round(d * (this.boss.w.schutz || 0.3)));
    if (this._bsSpieler && this._bsBruch) d = Math.max(1, Math.round(d * this._bsBruch));
    if (this._bsMonsterHart && this.foe && atk === this.foe.atk) d = Math.max(1, Math.round(d * this._bsMonsterHart));
  }
  return d;
};

/* =====================================================================
   Regel „parade“: Satz-Angriff
   ===================================================================== */
BO.satzAngriff = function (BB) {
  const b = BB.boss, j = b.wut ? 1 : (b.w.jede || 2); b.angriffe++;
  if (b.angriffe % j !== 0 && !b.wut) { BB.drawHp(); return false; }
  const q = V.sicher('Satz-Angriff', () => LX.Satz && LX.Satz.neu(true), null) || V.sicher('Satz-Angriff', () => LX.Satz && LX.Satz.neu(false), null);
  if (!q) return false;
  q.parade = true; q.kopf = T.paradeKopf;
  BB.turn(T.paradeKopf.split(' · ')[0] + '!', true); BB.clearQ(); BB.actions([]);
  BB.say(tx(T.satzAngriff, { monster: BB.foe.name }));
  if (BB.scene && BB.scene.cameras) try { BB.scene.cameras.main.shake(160, 0.004); } catch (e) {}
  BB.wait(900, () => { if (!BB.active) return; LX.Satz.kampf(BB, q, ok => BO.paradeErgebnis(BB, ok, q)); BB.turn(T.paradeKopf.split(' · ')[0] + '!', true); });
  BB.drawHp();
  return true;
};
BO.paradeErgebnis = function (BB, ok, q) {
  const b = BB.boss, ally = BB.ally;
  if (ok) {
    const dmg = BB.schaden(ally.atk, BB.foe.def, b.w.konter || 0.6, 1);
    BB.float(T.paradeFloat, 'big', 'ally');
    setTimeout(() => { if (!BB.active) return; BB.foe.lp = Math.max(0, BB.foe.lp - dmg); BB.drawHp(); if (BB.scene && BB.scene.fxHit) BB.scene.fxHit(true); BB.float('−' + dmg + ' LP', 'big', 'foe'); try { if (LX.Audio && LX.Audio.punch) LX.Audio.punch([0]); } catch (e) {} }, 380);
    BB.say(tx(T.parade, { ally: ally.name, n: dmg }));
    BB.wait(2400, () => { BB.clearQ(); if (BB.foe.lp <= 0) BB.win(); else BB.playerTurn(); });
  } else {
    BB.say(T.paradeFalsch + ' ' + LX.Satz.falschText(q));
    BB.wait(2600, () => { if (!BB.active) return; BB.clearQ(); BB._bsParade = true; BB._bsHart = b.w.hart || 1.25; BB.monsterTurn(); });
  }
};

/* ---------- Belohnung: Bonus ohne Tipp, Statistik ---------- */
const belohnung = TK.belohnung;
TK.belohnung = function (BB) {
  let t = belohnung.apply(this, arguments);
  if (BB.boss) V.sicher('Bossbelohnung', () => {
    const d = BB.boss.def, st = BO.stats(d.id), n = d.bonusOhneTipp || 0;
    st.siege = (st.siege || 0) + 1; st.zuletzt = new Date().toISOString();
    if (!BB.hinweise && n) { SP().fortunaPlus(n, 'boss', BB.kontext()); st.ohneTipp = (st.ohneTipp || 0) + 1; t += ' ' + tx(T.bonus, { n }); }
    else if (n) t += ' ' + tx(T.keinBonus, { n });
    SP().speichern();
  });
  return t;
};
// aufräumen
const leave = B.leave;
B.leave = function () {
  if (this.active && this.boss) V.sicher('Boss-Ende', () => { const sc = this.scene; if (sc) { if (sc.bsPartner) { sc.bsPartner.destroy(); sc.bsPartner = null; } if (sc.bsSchild) { sc.bsSchild.destroy(); sc.bsSchild = null; } }
    this.el.root.classList.remove('bs-kampf', 'bs-p2'); this.el.root.querySelectorAll('.bs-intro').forEach(x => x.remove()); const z = this.el.root.querySelector('.bs-zeile'); if (z) z.remove(); });
  else V.sicher('Boss-Ende', () => { this.el.root.classList.remove('bs-kampf', 'bs-p2'); const z = this.el.root.querySelector('.bs-zeile'); if (z) z.remove(); });
  this.v30SchreibAnteil = null;
  return leave.apply(this, arguments);
};
})();
