/* =====================================================================
   lexiGÓ · Gegenstände, Inventar, Mercado, Spielerlevel (neu in 1.8.1, Phase 5c/5d)
   LX.Gegenstaende  Daten aus daten/gegenstaende.json (Fundstücke, Kleidung, Trainingsitems – alle sind Vokabeln)
   LX.Inventar      Funde in der Welt (Text + Karte „Neuer Gegenstand!“), Inventar-Fenster mit Aussprache, Anziehen/Ablegen
   LX.Shop          Mercado bei Señora Carmen: Kleidung gegen Fortuna (Vorgang „kauf“ mit Kontext „shop“), Trainingsitems sichtbar
   LX.Spieler       Spielerlevel von P/S: XP aus Kämpfen (und ab 5b aus Quests), Freischaltung der Trainer-Kämpfe
   LX.Thema         Begleiter-Bonus, wenn das Thema des Begleiters zum Gegner passt
   Zahlen in daten/lernlogik.json (spieler, begleiterBonus) und daten/gegenstaende.json (preis), Texte in LX.Content.
   ===================================================================== */
(function () {
const L = () => LX.Lernlogik, SP = () => LX.Spielstand, C = () => LX.Content;
const esc = s => LX.esc(s), tx = (s, x) => LX.Text.with(s, x || {}), $ = id => document.getElementById(id);
// Zeile: Farbfeld (optional), Spanisch groß, darunter Deutsch und Zusatz, rechts Aussprache und Knopf
const icon = (id, k) => LX.Art && LX.Art.itemIconUrl ? `<img class="iv-ic" src="${LX.Art.itemIconUrl(id, k || 3)}" alt="">` : '';
const zeile = (g, unten, rechts, sw, cls) => `<div class="wrow iv${cls ? ' ' + cls : ''}">${icon(g.id) || (sw ? `<i class="sw" style="background:${esc(sw)}"></i>` : '')}<div class="iv-t"><b lang="es">${esc(g.es)}</b><small>${unten}</small></div>${LX.Speech.ok ? sprech(g.es) : ''}${rechts || ''}</div>`;
const sprech = es => `<button class="speak" data-say="${esc(es)}" aria-label="Aussprache ${esc(es)}">${LX.UI.speakerSvg}</button>`;

/* ---------------- Daten ---------------- */
const G = LX.Gegenstaende = {
  liste: [], idx: {},
  init(raw) { this.liste = (raw && raw.gegenstaende) || []; this.idx = {}; this.liste.forEach(g => this.idx[g.id] = g); },
  get(id) { return this.idx[id] || null; },
  art(a) { return this.liste.filter(g => g.art === a); }
};

/* ---------------- Spielerlevel ---------------- */
const P = LX.Spieler = {
  cfg() { return L().spieler || { xpFuerLevel: [0], xp: {} }; },
  xp() { return (SP().daten.spieler || {}).xp || 0; },
  level(xp) { xp = xp == null ? this.xp() : xp; let lv = 1; this.cfg().xpFuerLevel.forEach((v, i) => { if (xp >= v) lv = i + 1; }); return lv; },
  // XP an P/S; grund = sieg | gefangen | tutorial | quest; Level-Aufstieg wird als Vorgang erfasst
  xpGeben(n, grund, kontext) {
    n = Math.max(0, Math.round(n || 0)); if (!n) return null;
    const d = SP().daten; d.spieler = d.spieler || { xp: 0 }; const alt = this.level(); d.spieler.xp += n; const neu = this.level();
    if (neu > alt) SP().vorgang({ typ: 'spielerlevel', level: neu, grund }, kontext); else SP().speichern();
    if (LX.UI.updateSpieler) LX.UI.updateSpieler();
    if (neu > alt && alt < this.cfg().trainerAbLevel && neu >= this.cfg().trainerAbLevel) setTimeout(() => LX.UI.toast(tx(C().spieler.trainerToast, { n: neu }), 5000), 1200);
    return { alt, neu, n };
  },
  trainerFrei() { return this.level() >= (this.cfg().trainerAbLevel || 1); },
  trainerSeiten() { const T = C().trainer, x = { n: this.cfg().trainerAbLevel, lv: this.level() }; return (this.trainerFrei() ? T.bereit : T.pages).map(s => tx(s, x)); },
  zeile() {
    const S = C().spieler, lv = this.level(), st = this.cfg().xpFuerLevel, oben = st[lv], unten = st[lv - 1] || 0, ab = this.cfg().trainerAbLevel;
    const a = oben != null ? tx(S.menu, { n: lv, a: this.xp() - unten, b: oben - unten, m: lv + 1 }) : tx(S.menuMax, { n: lv });
    return a + ' · ' + tx(this.trainerFrei() ? S.trainerFrei : S.trainerZu, { n: ab });
  }
};

/* ---------------- Thema und Begleiter-Bonus ---------------- */
LX.Thema = {
  von(art) { return ((L().begleiterBonus || {}).themen || {})[art] || null; },
  passt(a, b) { const t = this.von(a); return !!t && t === this.von(b); },
  bonus() { return (L().begleiterBonus || {}).atk || 0; },
  bonusDef() { return (L().begleiterBonus || {}).def || 0; },
  zeile(art) {
    const t = this.von(art); if (!t) return ''; const T = C(), andere = LX.Lernstoff.raw.monster.filter(m => m.implementiert && m.id !== art && this.von(m.id) === t).map(m => m.name);
    return andere.length ? tx(T.themaZeile, { t: T.themen[t] || t, liste: andere.join(', ') }) : tx(T.themaZeileAllein, { t: T.themen[t] || t });
  }
};

/* ---------------- Inventar ---------------- */
const INV = LX.Inventar = {
  offen: false,
  d() { const s = SP().daten; s.inventar = s.inventar || {}; s.funde = s.funde || {}; s.outfit = s.outfit || {}; return s; },
  anzahl(id) { const e = this.d().inventar[id]; return e ? e.anzahl : 0; },
  hat(id) { return this.anzahl(id) > 0; },
  dazu(id, n) { const inv = this.d().inventar, e = inv[id] || (inv[id] = { anzahl: 0, am: new Date().toISOString() }); e.anzahl += n || 1; SP().speichern(); },
  findbar(id) { return !!G.get(id) && !this.d().funde[id]; },
  // Fund an einem Objekt: Text mit dem Wort, danach die Karte „Neuer Gegenstand!“
  finden(id, name, done) {
    const g = G.get(id); if (!g) { if (done) done(); return; }
    this.d().funde[id] = new Date().toISOString(); this.dazu(id, 1);
    SP().vorgang({ typ: 'fund', item: id }, 'erkunden');
    LX.UI.openDialog(name, [g.fundText], () => { if (done) done(); this.karte(id); });
  },
  karte(id) {
    const g = G.get(id), e = LX.UI.el, T = C().inventar; if (!g) return;
    LX.UI.card = id; e.wcEs.textContent = g.es; e.wcDe.textContent = g.de; e.wcCtx.textContent = T.karteCtx;
    e.wcNew.textContent = T.neu; e.wcNew.hidden = false; e.wordcard.classList.add('isnew'); e.wordcard.classList.add('solo'); e.wcSpeak.hidden = !LX.Speech.ok;
    const fs = G.art('fund'); e.wcCount.textContent = tx(T.zaehler, { a: fs.filter(x => this.d().funde[x.id]).length, b: fs.length });
    const ic = $('wcIcon'); if (ic && LX.Art.itemIconUrl) { ic.src = LX.Art.itemIconUrl(id, 3); ic.hidden = false; }
    e.wordcard.hidden = false; LX.Speech.speak(g.es); LX.UI.bumpInvBtn();
  },
  // 2.0: echtes RPG-Inventar – Ausrüstung (Figur + 4 Plätze), Reiter, Platz-Raster mit Seiten, Detailfeld
  tab: 'alle', seite: 0, sel: null,
  init() {
    if (this.el) return;
    this.el = { root: $('inventar'), grid: $('ivGrid'), sub: $('ivSub'), cv: $('ivFigur'), tabs: $('ivTabs'), det: $('ivDet'), equip: $('ivEquip'), pager: $('ivPager'), info: $('ivInfo') };
    this.el.root.addEventListener('click', e => {
      const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
      const an = e.target.closest('[data-anziehen]'); if (an) { this.anziehen(an.dataset.anziehen); return; }
      const ab = e.target.closest('[data-ablegen]'); if (ab) { this.ablegen(ab.dataset.ablegen); return; }
      const sl = e.target.closest('[data-item]'); if (sl) { this.waehle(sl.dataset.item); return; }
      const tb = e.target.closest('[data-ivtab]'); if (tb) { this.tab = tb.dataset.ivtab; this.seite = 0; this.render(); return; }
      const pg = e.target.closest('[data-seite]'); if (pg) { this.seite += +pg.dataset.seite; this.render(); return; }
      if (e.target.closest('[data-act]') || e.target === this.el.root) this.close();
    });
    document.addEventListener('keydown', e => {
      if (!this.offen) return;
      const k = e.key, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -this.spalten(), ArrowDown: this.spalten() }[k]; if (!d) return;
      e.preventDefault(); const l = this.liste(), i = l.findIndex(g => g.id === this.sel), n = Math.max(0, Math.min(l.length - 1, (i < 0 ? 0 : i + d)));
      if (l[n]) { this.seite = Math.floor(n / this.PRO_SEITE); this.waehle(l[n].id); }
    });
  },
  PRO_SEITE: 24,
  spalten() { const g = this.el.grid; if (!g) return 6; return (getComputedStyle(g).gridTemplateColumns || '').split(' ').filter(Boolean).length || 6; },
  liste(tab) {
    tab = tab || this.tab; const arten = tab === 'alle' ? ['kleidung', 'fund', 'belohnung', 'training'] : [tab];
    return arten.flatMap(a => G.art(a).filter(g => this.hat(g.id)));
  },
  open() {
    if (LX.UI.screen !== 'game') return; this.init(); LX.UI.closeTalk(); LX.UI.closeMenu(); LX.UI.closeWords(); LX.UI.closeMonsters();
    this.offen = true; this.el.root.hidden = false; LX.UI.el.hint.hidden = true;
    if (!this.sel || !this.hat(this.sel)) { const l = this.liste(); this.sel = l[0] ? l[0].id : null; }
    this.render();
    const b = this.el.grid.querySelector('.iv-slot.sel') || this.el.root.querySelector('[data-act]'); if (b && !LX.UI.isTouch) b.focus({ preventScroll: true });
  },
  close() { if (!this.offen) return; this.offen = false; this.el.root.hidden = true; if (document.activeElement) document.activeElement.blur(); },
  waehle(id) { this.sel = id; this.render(); const b = this.el.grid.querySelector(`[data-item="${id}"]`); if (b && !LX.UI.isTouch) b.focus({ preventScroll: true }); },
  render() {
    const T = C().inventar, d = this.d(), fs = G.art('fund'), kl = G.art('kleidung').filter(g => this.hat(g.id));
    const gefunden = fs.filter(g => d.funde[g.id]).length, rest = fs.length - gefunden;
    this.el.sub.textContent = tx(T.sub, { a: gefunden, b: fs.length, c: kl.length });
    // Reiter
    const tabs = [['alle', T.alle], ['fund', T.fund], ['kleidung', T.kleidung], ['belohnung', T.belohnung], ['training', T.training]];
    this.el.tabs.innerHTML = tabs.map(([k, n]) => `<button class="${this.tab === k ? 'on' : ''}" data-ivtab="${k}">${esc(n)}<small>${this.liste(k).length}</small></button>`).join('');
    // Raster mit Seiten: immer volle Seiten, leere Plätze sichtbar
    const l = this.liste(), seiten = Math.max(1, Math.ceil(l.length / this.PRO_SEITE)); this.seite = Math.max(0, Math.min(seiten - 1, this.seite));
    const teil = l.slice(this.seite * this.PRO_SEITE, (this.seite + 1) * this.PRO_SEITE);
    let h = teil.map(g => { const n = this.anzahl(g.id), an = g.slot && d.outfit[g.slot] === g.id;
      return `<button class="iv-slot r-${esc(g.art)}${this.sel === g.id ? ' sel' : ''}" data-item="${esc(g.id)}" aria-label="${esc(g.es)} – ${esc(g.de)}">${icon(g.id)}${n > 1 ? `<b class="iv-n">${n}</b>` : ''}${an ? `<b class="iv-e">E</b>` : ''}</button>`; }).join('');
    for (let i = teil.length; i < this.PRO_SEITE; i++) h += '<span class="iv-slot leer"></span>';
    this.el.grid.innerHTML = h;
    this.el.pager.hidden = seiten < 2;
    this.el.pager.innerHTML = `<button data-seite="-1"${this.seite ? '' : ' disabled'} aria-label="${esc(T.zurueck)}">‹</button><span>${esc(tx(T.seite, { a: this.seite + 1, b: seiten }))}</span><button data-seite="1"${this.seite < seiten - 1 ? '' : ' disabled'} aria-label="${esc(T.weiter)}">›</button>`;
    this.el.info.textContent = rest ? tx(T.versteckt, { n: rest }) : '';
    // Ausrüstung: vier Plätze um die Figur
    const slots = ['kopf', 'augen', 'hals', 'oberteil'];
    this.el.equip.innerHTML = slots.map(sl => { const id = d.outfit[sl], g = id && G.get(id);
      return g ? `<button class="iv-eq${this.sel === id ? ' sel' : ''}" data-item="${esc(id)}" aria-label="${esc((T.slots || {})[sl] || sl)}: ${esc(g.es)}">${icon(id)}<small>${esc((T.slots || {})[sl] || sl)}</small></button>`
        : `<span class="iv-eq leer s-${sl}"><i></i><small>${esc((T.slots || {})[sl] || sl)}</small></span>`; }).join('');
    figur(this.el.cv);
    this.renderDetail();
  },
  renderDetail() {
    const T = C().inventar, g = this.sel && G.get(this.sel), d = this.d();
    if (!g || !this.hat(g.id)) { this.el.det.innerHTML = `<p class="iv-leer">${esc(this.liste().length ? T.waehlen : T.leerAlles)}</p>`; return; }
    const n = this.anzahl(g.id), an = g.slot && d.outfit[g.slot] === g.id, art = { fund: T.fund, kleidung: T.kleidung, training: T.training, belohnung: T.belohnung }[g.art] || '';
    let akt = '';
    if (g.art === 'kleidung') akt = `<button class="btn small${an ? '' : ' primary'}" data-${an ? 'ablegen' : 'anziehen'}="${esc(g.id)}">${esc(an ? T.ablegen : T.anziehen)}</button>`;
    this.el.det.innerHTML = `<div class="iv-big r-${esc(g.art)}">${icon(g.id, 4)}</div>
      <div class="iv-dt"><span class="iv-art">${esc(art)}${an ? ' · ' + esc(T.angezogen) : ''}${n > 1 ? ' · ' + esc(tx(T.anzahl, { n })) : ''}</span>
        <div class="iv-es"><b lang="es">${esc(g.es)}</b>${LX.Speech.ok ? sprech(g.es) : ''}</div><p class="iv-de">${esc(g.de)}</p>
        ${g.hinweis ? `<p class="iv-hw">${esc(g.hinweis)}</p>` : ''}${g.art === 'training' ? `<p class="iv-hw">${esc(T.trainingBald)}</p>` : ''}${akt}</div>`;
  },
  anziehen(id) { const g = G.get(id); if (!g || !this.hat(id)) return; this.d().outfit[g.slot] = id; SP().speichern(); this.nachOutfit(); },
  ablegen(id) { const g = G.get(id), o = this.d().outfit; if (g && o[g.slot] === id) { o[g.slot] = null; SP().speichern(); } this.nachOutfit(); },
  nachOutfit() { if (this.offen) this.render(); if (LX.Shop.offen) LX.Shop.render(); const sc = LX.Game && LX.Game.active; if (sc && sc.refreshLook) sc.refreshLook(); }
};
// Vorschau der Figur mit Outfit (Blick nach unten, Pose 0)
function figur(c) {
  if (!c) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  const sheet = LX.Art.outfitSheet(LX.State.figur, INV.d().outfit, id => G.get(id)); g.drawImage(sheet, 0, 0, 16, 24, 0, 0, 16, 24);
}
LX.Inventar.figur = figur;

/* ---------------- Mercado ---------------- */
const SH = LX.Shop = {
  offen: false,
  sprechen(npcDef, done) {
    const T = C().shop; LX.UI.openDialog(npcDef.name, (npcDef.pages || []).concat([T.gruss]), complete => { if (done) done(); if (complete) this.open(); }, npcDef.look);
  },
  init() {
    if (this.el) return;
    this.el = { root: $('shop'), body: $('shBody'), stand: $('shStand'), sub: $('shSub'), msg: $('shMsg'), cv: $('shFigur') };
    this.el.root.addEventListener('click', e => {
      const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
      const k = e.target.closest('[data-kaufen]'); if (k && !k.disabled) { this.kaufen(k.dataset.kaufen); return; }
      const an = e.target.closest('[data-anziehen]'); if (an) { INV.anziehen(an.dataset.anziehen); return; }
      const ab = e.target.closest('[data-ablegen]'); if (ab) { INV.ablegen(ab.dataset.ablegen); return; }
      if (e.target.closest('[data-act]') || e.target === this.el.root) this.close();
    });
  },
  open() {
    if (LX.UI.screen !== 'game') return; this.init(); LX.UI.closeTalk(true); LX.UI.closeMenu();
    this.offen = true; this.el.root.hidden = false; LX.UI.el.hint.hidden = true; this.el.msg.textContent = ''; this.el.msg.className = 'az-msg'; this.render();
  },
  close() { if (!this.offen) return; this.offen = false; this.el.root.hidden = true; if (document.activeElement) document.activeElement.blur(); },
  render() {
    const T = C().shop, TI = C().inventar, f = SP().fortuna(), o = INV.d().outfit;
    this.el.stand.textContent = tx(T.stand, { n: f }); this.el.sub.textContent = T.sub;
    let h = `<div class="wgroup">${esc(TI.kleidung)}</div>`;
    h += G.art('kleidung').filter(g => !g.nur || INV.hat(g.id)).map(g => {   // 4.6: seltene Stücke (nur) verkauft Carmen nicht
      const hat = INV.hat(g.id), an = o[g.slot] === g.id;
      const knopf = !hat ? `<button class="btn small primary" data-kaufen="${esc(g.id)}"${f < g.preis ? ' disabled' : ''}>${esc(tx(T.kaufen, { n: g.preis }))}</button>`
        : `<button class="btn small" data-${an ? 'ablegen' : 'anziehen'}="${esc(g.id)}">${esc(an ? TI.ablegen : TI.anziehen)}</button>`;
      return zeile(g, esc(g.de) + (an ? ' · ' + esc(TI.angezogen) : ''), knopf, g.farbe);
    }).join('');
    h += `<div class="wgroup">${esc(TI.training)}</div><p class="wsoon">${esc(T.trainingInfo)}</p>`;
    h += G.art('training').map(g => zeile(g, esc(g.de) + ' · ' + esc(T.wirkung[g.wirkt] || ''), `<span class="bdg">${esc(g.verkauf ? tx(T.kaufen, { n: g.preis }) : T.bald + ' · ' + g.preis + ' F')}</span>`, null, 'locked-soft')).join('');
    this.el.body.innerHTML = h; figur(this.el.cv);
  },
  // Kauf: Fortuna abziehen, Vorgang „kauf“ mit Kontext „shop“, ins Inventar, gleich anziehen
  kaufen(id) {
    const g = G.get(id), T = C().shop; if (!g || g.art !== 'kleidung' || INV.hat(id)) return false;
    if (!SP().fortunaAusgeben(g.preis, 'kauf', 'shop', { item: id, slot: g.slot })) { this.meldung(T.zuWenig, false); return false; }
    INV.dazu(id, 1); INV.d().outfit[g.slot] = id; SP().speichern();
    this.meldung(tx(T.danke, { item: '[[' + g.es + ']]' }), true); LX.Speech.speak(g.es); INV.nachOutfit(); LX.UI.bumpInvBtn(); return true;
  },
  meldung(t, ok) { this.el.msg.innerHTML = LX.richText(t); this.el.msg.className = 'az-msg ' + (ok ? 'ok' : 'no'); }
};

// Aussprache-Knopf der Karte auch für Gegenstände
const wcs = $('wcSpeak'); if (wcs) wcs.addEventListener('click', () => { const g = G.get(LX.UI.card); if (g) LX.Speech.speak(g.es); });
})();
