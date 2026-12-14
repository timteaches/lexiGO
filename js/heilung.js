/* =====================================================================
   lexiGÓ · Heilung und Erholung (neu in 1.8, Phase 5a)
   LX.Arzt   Consultorio in Villapalabra: kampfunfähige (und auf Wunsch angeschlagene) Monster gegen Fortuna heilen,
             volle Heilung oder Teilheilung; jeder Heilvorgang wird als Vorgang mit Kontext „arzt“ erfasst (Grundregel 7).
   LX.Zeit   Anzeige von Wartezeiten („in ca. 2 Std. 10 Min.“).
   Natürliche Erholung: LX.Monster.schadenJetzt / erholtIn (logik.js), Rate in lernlogik.heilung.
   Alle Zahlen in daten/lernlogik.json (heilung, fortuna, belohnung), alle Texte in LX.Content (arzt, rast, fortuna).
   ===================================================================== */
(function () {
const L = () => LX.Lernlogik, SP = () => LX.Spielstand, C = () => LX.Content, MO = () => LX.Monster;
const esc = s => LX.esc(s), tx = (s, x) => LX.Text.with(s, x || {}), $ = id => document.getElementById(id);

/* ---------- Wartezeiten ---------- */
LX.Zeit = {
  dauer(ms) {
    const T = C().arzt; if (ms == null) return T.zeitNie; const min = Math.ceil(ms / 60000);
    if (min <= 0) return T.zeitGleich; if (min < 60) return tx(T.zeitMin, { m: min });
    const h = Math.floor(min / 60), m = min % 60; return m ? tx(T.zeitStd, { h, m }) : tx(T.zeitStdGlatt, { h });
  }
};

const A = LX.Arzt = {
  offen: false, npc: null,
  H() { return L().heilung || {}; },
  // Preis und Ziel-LP einer Heilart für ein Exemplar (null = nicht möglich)
  angebot(w, art) {
    const H = this.H(); if (!w || w.lp >= w.lpMax) return null;
    if (!H.auchAngeschlagen && w.lp > 0) return null;
    if (art === 'voll') return { preis: (H.arztVoll || {}).preis || 0, ziel: w.lpMax };
    const T = H.arztTeil || {}, ziel = Math.ceil(w.lpMax * (T.aufAnteil || 0));
    return w.lp < ziel ? { preis: T.preis || 0, ziel } : null;
  },
  // Zusatz in „Meine Monster“ hinter „LP a / b“
  statusZusatz(w) {
    const T = C().arzt; if (!w || w.lp >= w.lpMax) return '';
    if (w.lp <= 0) return tx(T.zusatzKo, { z: LX.Zeit.dauer(MO().erholtIn(w.uid, 1)) });
    return tx(T.zusatzErholt, { z: LX.Zeit.dauer(MO().erholtIn(w.uid)) });
  },
  // Zeilen für die Rastbank
  rastZeilen() {
    const R = C().rast, team = MO().team(), krank = team.filter(w => w.lp < w.lpMax);
    if (!team.length) return [];
    if (!krank.length) return [R.gesund];
    return krank.map(w => w.lp <= 0 ? tx(R.ko, { monster: w.name, z: LX.Zeit.dauer(MO().erholtIn(w.uid, 1)) })
      : tx(R.erholt, { monster: w.name, a: w.lp, b: w.lpMax, z: LX.Zeit.dauer(MO().erholtIn(w.uid)) })).concat([R.hinweis]);
  },

  /* ---------- Gespräch mit der Ärztin, danach das Fenster ---------- */
  sprechen(npcDef, done) {
    const T = C().arzt, team = MO().team(), look = npcDef && npcDef.look, name = (npcDef && npcDef.name) || T.name;
    const ende = () => { if (done) done(); };
    if (!team.length) { LX.UI.openDialog(name, T.keinTeam, ende, look); return; }
    const erst = !SP().flag('arztGesehen'), pages = erst ? T.begruessung : [T.gruss];
    const gesund = team.every(w => w.lp >= w.lpMax);
    LX.UI.openDialog(name, gesund ? pages.concat(T.alleGesund) : pages, complete => {
      if (erst && complete) SP().setFlag('arztGesehen', true);
      ende(); if (!gesund && complete) this.open(npcDef);
    }, look);
  },
  init() {
    if (this.el) return;
    this.el = { root: $('arzt'), body: $('azBody'), stand: $('azStand'), sub: $('azSub'), msg: $('azMsg'), act: $('azAct') };
    this.el.root.addEventListener('click', e => {
      const b = e.target.closest('button[data-heil]'); if (b && !b.disabled) { this.heilen(b.dataset.uid, b.dataset.heil); return; }
      const a = e.target.closest('button[data-a]'); if (a && !a.disabled) { if (a.dataset.a === 'alle') this.alleHeilen(); else this.close(); return; }
      if (e.target === this.el.root) this.close();
    });
  },
  open(npcDef) {
    if (LX.UI.screen !== 'game') return; this.init(); this.npc = npcDef || null;
    LX.UI.closeTalk(true); LX.UI.closeMenu(); LX.UI.closeWords(); LX.UI.closeMonsters();
    this.offen = true; this.el.root.hidden = false; LX.UI.el.hint.hidden = true; this.el.msg.textContent = ''; this.el.msg.className = 'az-msg';
    this.render(); clearInterval(this.timer); this.timer = setInterval(() => { if (this.offen) this.render(); else clearInterval(this.timer); }, 30000);
    const b = this.el.act.querySelector('button'); if (b && !LX.UI.isTouch) b.focus({ preventScroll: true });
  },
  close() {
    if (!this.offen) return; this.offen = false; clearInterval(this.timer); this.el.root.hidden = true;
    if (LX.Game) LX.Game.refreshBuddy(); if (document.activeElement) document.activeElement.blur();
  },
  render() {
    const T = C().arzt, H = this.H(), team = MO().team(), f = SP().fortuna(), mU = C().monsterUi;
    this.el.stand.textContent = tx(T.stand, { n: f });
    this.el.sub.textContent = tx(T.sub, { v: (H.arztVoll || {}).preis || 0, t: (H.arztTeil || {}).preis || 0, a: Math.round(((H.arztTeil || {}).aufAnteil || 0) * 100), p: Math.round(MO().erholRate() * 100) });
    this.el.body.innerHTML = team.map(w => {
      const pct = Math.round(w.lp / w.lpMax * 100), voll = this.angebot(w, 'voll'), teil = this.angebot(w, 'teil'), n = LX.Art.MONSTER_GROESSE(w.art, w.stufe);
      const knopf = (o, art, label) => o ? `<button class="btn small${art === 'voll' ? ' primary' : ''}" data-heil="${art}" data-uid="${esc(w.uid)}"${f < o.preis ? ' disabled' : ''}>${esc(tx(label, { n: o.preis, a: Math.round(((H.arztTeil || {}).aufAnteil || 0) * 100) }))}</button>` : '';
      const status = w.lp >= w.lpMax ? T.gesund : this.statusZusatz(w).replace(/^ · /, '');
      return `<div class="az-row${w.lp <= 0 ? ' ko' : ''}"><canvas data-art="${esc(w.art)}" data-st="${w.stufe}" width="${n}" height="${n}"></canvas>
        <div class="az-info"><b>${esc(w.name)}</b> <span class="barl">Lv ${w.level}</span>
          <div class="bar lp"><i style="width:${pct}%"></i></div>
          <div class="barl">${esc(tx(mU.lp, { a: w.lp, b: w.lpMax }))} · ${esc(status)}</div>
          <div class="mon-acts">${knopf(voll, 'voll', T.btnVoll)}${knopf(teil, 'teil', T.btnTeil)}</div></div></div>`;
    }).join('');
    this.el.body.querySelectorAll('canvas[data-art]').forEach(c => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(LX.Art.monsterBild(c.dataset.art, +c.dataset.st, 0, false), 0, 0); });
    const alle = team.map(w => this.angebot(w, 'voll')).filter(Boolean), summe = alle.reduce((s, o) => s + o.preis, 0);
    this.el.act.innerHTML = (alle.length > 1 ? `<button class="btn primary" data-a="alle"${f < summe ? ' disabled' : ''}>${esc(tx(T.btnAlle, { n: summe }))}</button>` : '') + `<button class="btn" data-a="zu">${esc(T.btnSchliessen)}</button>`;
  },
  meldung(text, ok) { this.el.msg.innerHTML = LX.richText(text); this.el.msg.className = 'az-msg ' + (ok ? 'ok' : 'no'); },
  // ein Exemplar heilen; Kauf und Heilung werden als Vorgang „heilung“ mit Kontext „arzt“ erfasst
  heilen(uid, art, still) {
    const w = MO().werte(uid), o = this.angebot(w, art), T = C().arzt; if (!o) return false;
    if (!SP().fortunaAusgeben(o.preis, 'heilung', 'arzt', { art: w.art, uid, heilart: art, lpVor: w.lp, lpNach: o.ziel, lpMax: w.lpMax })) {
      if (!still) this.meldung(tx(T.zuWenig, { monster: w.name }), false); return false; }
    MO().setLp(uid, o.ziel);
    if (!still) { this.meldung(art === 'voll' ? tx(T.geheilt, { monster: w.name }) : tx(T.teilGeheilt, { monster: w.name, a: o.ziel, b: w.lpMax }), true); this.render(); this.fx(); }
    return true;
  },
  alleHeilen() {
    const T = C().arzt, liste = MO().team().filter(w => this.angebot(w, 'voll')), summe = liste.reduce((s, w) => s + this.angebot(w, 'voll').preis, 0);
    if (SP().fortuna() < summe) { this.meldung(tx(T.zuWenigAlle, {}), false); return; }
    liste.forEach(w => this.heilen(w.uid, 'voll', true));
    this.meldung(T.alleGeheilt, true); this.render(); this.fx();
  },
  fx() { const sc = LX.Game && LX.Game.active; if (sc && sc.buddy && sc.emote) { sc.refreshBuddy(); sc.hop(sc.buddy.s); sc.emote(sc.buddy.s, 'herz', 1400); } }
};
})();
