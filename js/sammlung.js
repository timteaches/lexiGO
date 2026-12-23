/* =====================================================================
   lexiGÓ – Monsterbuch (Neugestaltung 2.0.1 nach der Skizze vom 07.12.)
   Aufbau:  [‹]  Bühne links (Monster groß, Nº, Name, Stufen, Level mit XP-Balken, Schlagwörter, Begleiter)
                 Seite rechts mit Reitern  Entwicklung · Wortnetz · Werte
            [›]  Knopf oben rechts: Übersicht aller Monster (Raster nach Unidad, antippen = öffnen)
   Wortnetz: Fortschrittsring, Wortkraft, Verteilung auf die Leitner-Boxen, Wörter nach Gruppen mit Box-Farbe;
             Antippen spricht das Wort und zeigt Übersetzung, Merkhilfe, Box und Fälligkeit.
   Bedienung: Tippen, Pfeile ‹ ›, Tasten ←/→, 1–3 Reiter, G Übersicht, Wischen auf der Bühne.
   Alle Texte in LX.Content.sammelbuch (fehlende Schlüssel: Vorgaben unten), Zahlen in daten/lernlogik.json.
   Öffentlich wie bisher: LX.Sammelbuch.open(art) / close() / render() / verschmelzen(uid).
   ===================================================================== */
(function () {
const VORGABE = {
  uebersicht: 'Alle Monster', uebersichtSub: 'Tippe auf ein Monster', zurueckDetail: 'Zurück zum Monster',
  einheit1: 'Unidad 1 · Villapalabra', einheit2: 'Unidad 2 · En mi casa', einheit3: 'Unidad 3 · Mi familia', einheit4: 'Kommt später', spaeter: 'Kommt später', einheitAnzahl: '{a} / {b}',
  tabs: { evo: 'Entwicklung', netz: 'Wortnetz', werte: 'Werte' },
  stufeVon: 'Stufe {a} von {b}', xpZeile: '{a} / {b} XP', xpBis: 'noch {n} XP bis Level {l}',
  netzEntdeckt: 'entdeckt', netzKraft: 'Wortkraft', netzKraftSub: 'wächst, wenn du im Stall fütterst', netzBoxen: 'Leitner-Boxen',
  netzFaellig: '{n} heute fällig', netzKeinFaellig: 'nichts fällig', netzTippen: 'Tippe auf ein Wort: Aussprache, Merkhilfe und Box.',
  netzVerblasst: 'verblasst', netzFaelligTag: 'fällig', netzBox: 'Box {b}', netzNeu: 'neu', netzGruppe: '{a} / {b}',
  netzUnbekannt: 'Noch nicht entdeckt – sprich mit Leuten und sieh dir Dinge an.', btnKarte: 'Als Karte ansehen',
  fangTitel: 'So findest du es', fangBalken: 'Wörter für den Fang', fangKurz: 'Wörter für den Fang', gesperrtWerte: 'Fange {monster}, dann siehst du hier seine Werte.',
  gesperrtEvo: 'Noch nicht gefangen', stufeNext: 'nächste Stufe', material: 'Material', reserveKurz: '{n} Reserve',
  legendaer: 'Legendär', xpGrenze: 'Level-Grenze – verschmelzen', begleiterWahl: 'Als Begleiter wählen', begleiterIst: 'Läuft mit dir', gefangenX: '{n}× gefangen', selten: 'selten',
  zusammensetzung: 'Grund · Level · Wortkraft · Stufe', lpTitel: 'Lebenspunkte'
};
const T0 = () => LX.Content.sammelbuch || {};
const SB_T = () => { const t = T0(); if (!t.__v201) { Object.keys(VORGABE).forEach(k => { if (t[k] == null || (k === 'tabs')) t[k] = k === 'tabs' ? Object.assign({}, VORGABE.tabs, t.tabs || {}) : VORGABE[k]; }); t.__v201 = true; } return t; };
const U = () => LX.Content.monsterUi || {}, tx = (s, o) => LX.Text.with(s || '', o || {}), esc = s => LX.esc(String(s == null ? '' : s));
const SP = () => LX.Spielstand, MO = () => LX.Monster, LS = () => LX.Lernstoff, A = () => LX.Art, LT = () => LX.Leitner;
const $ = id => document.getElementById(id);
const FPS = 6, TABS = ['evo', 'netz', 'werte'];

/* ---------- Farben je Monster (Signalfarbe aus angriffAnim.farbe) ---------- */
const hex2 = h => { const n = parseInt(String(h || '#888888').replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (h, z, f) => { const a = hex2(h), b = hex2(z); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
function farben(art, gefangen) {
  const m = LS().monster(art), acc = gefangen ? ((m && m.angriffAnim && m.angriffAnim.farbe) || '#ffc93c') : '#6e7279';
  return `--acc:${acc};--acc-l:${mix(acc, '#ffffff', 0.55)};--acc-d:${mix(acc, '#1d1f23', 0.55)};--acc-dd:${mix(acc, '#16171a', 0.78)}`;
}

// Schattenriss eines Frames (nicht gefangene Arten, noch nicht erreichte Stufen)
const schattenCache = new WeakMap();
function schatten(fr) {
  let c = schattenCache.get(fr); if (c) return c;
  c = document.createElement('canvas'); c.width = fr.width; c.height = fr.height; const g = c.getContext('2d');
  g.drawImage(fr, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b1c20'; g.fillRect(0, 0, c.width, c.height);
  schattenCache.set(fr, c); return c;
}
const pct = (a, b) => Math.max(0, Math.min(100, Math.round(a / Math.max(1, b) * 100)));

const SB = LX.Sammelbuch = {
  offen: false, sel: null, tab: 'evo', ansicht: 'detail', wort: null, busy: false, fx: null, sprites: [], raf: 0, gebunden: false,

  arten() { return LS().raw.monster.filter(m => m.implementiert); },
  eintrag(art) { return SP().team().find(e => e.art === art) || null; },
  nr(art) { return String(this.arten().findIndex(m => m.id === art) + 1).padStart(2, '0'); },
  // 4.4: Unidad 3 und Monster, die noch nirgends zu treffen sind (Lernstoff: spaeter)
  einheit(art) { const m = LS().monster(art) || {}; if (m.spaeter && !MO().gefangen(art)) return 4; const l3 = (LX.Lernlogik && LX.Lernlogik.unidad3 && LX.Lernlogik.unidad3.monster) || []; if (l3.includes(art)) return 3; return this.einheit12(art); },
  einheit12(art) { const U2 = LX.U2, l = (LX.Lernlogik && LX.Lernlogik.unidad2 && LX.Lernlogik.unidad2.monster) || []; return U2 && U2.an && U2.an() && l.includes(art) ? 2 : 1; },

  open(art) {
    this.bind(); this.offen = true; $('monsters').hidden = false; this.ansicht = 'detail';
    const ids = this.arten().map(m => m.id);
    if (art && ids.includes(art)) this.sel = art;
    if (!this.sel || !ids.includes(this.sel)) { const b = SP().begleiter(); this.sel = b ? b.art : ids[0]; }
    this.render(); this.start();
  },
  close() { this.offen = false; $('monsters').hidden = true; this.stop(); },

  /* ---------- Darstellung ---------- */
  render() {
    if (!this.offen) return;
    this.sprites = [];
    this.renderKopf();
    if (this.ansicht === 'grid') this.renderGrid(); else this.renderDetail();
  },
  renderKopf() {
    const T = SB_T(), arten = this.arten(), team = SP().team();
    const zaehlt = arten.filter(m => !m.spaeter || MO().gefangen(m.id)), gef = zaehlt.filter(m => MO().gefangen(m.id)).length, faenge = team.reduce((s, e) => s + (e.gefangenGesamt || 1), 0);
    const bereit = team.filter(e => { try { return MO().evoStatus(e.uid).moeglich; } catch (x) { return false; } }).length;
    $('mbProg').textContent = tx(T.fortschritt, { a: gef, b: zaehlt.length });
    $('mbProgBar').style.width = pct(gef, zaehlt.length) + '%';
    $('mbMeta').innerHTML = `<span>${esc(tx(T.faenge, { n: faenge }))}</span>` + (bereit ? `<span class="bk-evo-n">${esc(tx(T.evoBereit, { n: bereit }))}</span>` : '');
    const gb = $('mbGridBtn'); gb.classList.toggle('on', this.ansicht === 'grid'); gb.setAttribute('aria-label', this.ansicht === 'grid' ? T.zurueckDetail : T.uebersicht); gb.setAttribute('aria-pressed', this.ansicht === 'grid' ? 'true' : 'false');
  },

  /* ---------- Übersicht aller Monster ---------- */
  renderGrid() {
    const T = SB_T(), bg = SP().begleiter(), arten = this.arten(), gruppen = [1, 2, 3, 4].map(n => ({ n, arten: arten.filter(m => this.einheit(m.id) === n) })).filter(g => g.arten.length);
    const kachel = m => {
      const e = this.eintrag(m.id), w = e && MO().werte(e.uid), max = MO().maxStufe(m.id), evo = e && MO().evoStatus(e.uid);
      const pips = Array.from({ length: max }, (_, i) => `<i class="${e && i < w.stufe ? 'on' : ''}"></i>`).join('');
      let unten;
      if (e) unten = `<span class="bk-lvchip">${esc(T.lv)} ${w.level}</span><span class="bk-pips">${pips}</span>`;
      else if (m.spaeter) unten = `<span class="bk-lvchip">${esc(T.spaeter)}</span>`;
      else { const wo = MO().woerter(m.id), f = MO().fangSchwelle(m.id); unten = `<span class="bk-fangbar"><i style="width:${pct(wo.gefunden, f)}%"></i></span>`; }
      const badges = (m.legendaer && e ? `<b class="bk-b-leg" title="${esc(T.legendaer)}"><b class="bk-krone mini"></b></b>` : '') + (e && bg && bg.uid === e.uid ? `<b class="bk-stern" title="${esc(T.begleiter)}"></b>` : '') + (evo && evo.moeglich ? `<b class="bk-b-evo">${esc(T.bereit)}</b>` : '') + (e && e.material ? `<b class="bk-b-mat"><i></i>${e.material}</b>` : '');
      return `<button class="bk-tile${e ? '' : ' leer'}${m.id === this.sel ? ' sel' : ''}" style="${farben(m.id, !!e)}" data-art="${esc(m.id)}" aria-label="${esc(e ? m.name : T.unbekannt)}">
        <span class="bk-tile-st"><span class="bk-no">${esc(this.nr(m.id))}</span><canvas data-spr="${esc(m.id)}" data-st="${e ? w.stufe : 1}"${e ? '' : ' data-schatten="1"'}></canvas><span class="bk-badges">${badges}</span></span>
        <span class="bk-tile-tx"><b>${esc(e ? m.name : T.unbekannt)}</b><span class="bk-tile-u">${unten}</span></span></button>`;
    };
    $('mbBody').className = 'bk-body grid';
    $('mbBody').innerHTML = `<div class="bk-gridwrap" id="mbGrid">${gruppen.map(g => {
      const n = g.arten.filter(m => MO().gefangen(m.id)).length;
      return `<section class="bk-gsec"><h3><span>${esc(T['einheit' + g.n])}</span>${g.n === 4 ? '' : `<small>${esc(tx(T.einheitAnzahl, { a: n, b: g.arten.length }))}</small>`}</h3><div class="bk-grid">${g.arten.map(kachel).join('')}</div></section>`;
    }).join('')}<p class="bk-gridhint">${esc(T.uebersichtSub)}</p></div>`;
    $('mbBody').querySelectorAll('canvas[data-spr]').forEach((cv, i) => this.sprite(cv, cv.dataset.spr, +cv.dataset.st, !!cv.dataset.schatten, i * 1.7));
    const s = $('mbBody').querySelector('.bk-tile.sel'); if (s) { try { s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'nearest' }); } catch (x) {} }
  },

  /* ---------- Einzelansicht: Bühne links, Seite rechts ---------- */
  renderDetail() {
    const T = SB_T(), m = LS().monster(this.sel), e = this.eintrag(this.sel), w = e && MO().werte(e.uid), bg = SP().begleiter(), istB = !!(e && bg && bg.uid === e.uid);
    const max = MO().maxStufe(this.sel), thema = (LX.Thema && LX.Thema.von(this.sel)) || '', themaName = thema ? (LX.Content.themen || {})[thema] || thema : '';
    const pips = Array.from({ length: max }, (_, i) => `<i class="${e && i < w.stufe ? 'on' : ''}"></i>`).join('');
    if (!e && this.tab === 'werte') this.tab = 'evo';
    let unten;
    if (e) {
      const xpPct = w.xpNaechst != null && w.xpSpanne ? pct(w.xpIn, w.xpSpanne) : 100;
      unten = `<div class="bk-lvrow"><span class="bk-lv"><small>${esc(T.lv)}</small>${w.level}</span>
          <div class="bk-xp"><div class="bk-xpbar${w.grenze ? ' grenze' : ''}"><i style="width:${xpPct}%"></i></div><span>${w.grenze ? esc(T.xpGrenze) : w.xpNaechst != null ? esc(tx(T.xpZeile, { a: w.xpIn, b: w.xpSpanne })) : esc(T.xpMax)}</span></div></div>
        <div class="bk-tags">${themaName ? `<span class="bk-tag acc">${esc(themaName)}</span>` : ''}<span class="bk-tag">${esc(tx(T.stufeVon, { a: w.stufe, b: max }))}</span><span class="bk-tag">${esc(tx(T.gefangenX, { n: e.gefangenGesamt || 1 }))}</span>${m.legendaer ? `<span class="bk-tag leg"><b class="bk-krone mini"></b>${esc(T.legendaer)}</span>` : m.selten ? `<span class="bk-tag gold">${esc(T.selten)}</span>` : ''}${e.material ? `<span class="bk-tag mat"><b class="gem on mini"></b>${esc(e.material)} ${esc(T.material)}</span>` : ''}</div>
        ${istB ? `<div class="bk-bgl is"><b class="bk-stern"></b>${esc(T.begleiterIst)}</div>` : `<button class="bk-bgl" data-begleiter="${esc(e.uid)}"><b class="bk-stern"></b>${esc(T.begleiterWahl)}</button>`}`;
    } else {
      const wo = MO().woerter(m.id), f = MO().fangSchwelle(m.id);
      unten = `<div class="bk-lvrow"><span class="bk-lv leer"><small>${esc(T.lv)}</small>?</span>
          <div class="bk-xp"><div class="bk-xpbar fang"><i style="width:${m.spaeter ? 0 : pct(wo.gefunden, f)}%"></i></div><span>${m.spaeter ? esc(T.spaeter) : `${Math.min(wo.gefunden, f)} / ${f} ${esc(T.fangKurz)}`}</span></div></div>
        <div class="bk-tags"><span class="bk-tag">${esc(T.ungefangen)}</span>${m.legendaer ? `<span class="bk-tag leg"><b class="bk-krone mini"></b>${esc(T.legendaer)}</span>` : m.selten ? `<span class="bk-tag gold">${esc(T.selten)}</span>` : ''}</div>`;
    }
    const motes = Array.from({ length: 9 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 92 + 4}%;--d:${(i * 0.9).toFixed(1)}s;--s:${5 + (i % 3) * 1.5}s"></i>`).join('');
    const hero = `<section class="bk-hero${e ? '' : ' leer'}${e && m.legendaer ? ' leg' : ''}" id="mbHero">
        <div class="bk-stage${this.fx === 'neu' ? ' neu' : ''}" id="mbStage">
          <div class="bk-rays"></div><div class="bk-motes">${motes}</div><div class="bk-plat"></div>
          <span class="bk-nr">${esc(tx(T.nr, { n: this.nr(this.sel) }))}</span>
          ${istB ? `<span class="bk-stage-bgl"><b class="bk-stern"></b></span>` : ''}
          <canvas id="mbBig" class="${e ? '' : 'schatten'}"></canvas>
          <button class="bk-arrow in prev" data-nav="-1" aria-label="${esc(T.zurueck)}"></button><button class="bk-arrow in next" data-nav="1" aria-label="${esc(T.weiter)}"></button>
        </div>
        <div class="bk-id"><div class="bk-name"><h3>${esc(e ? m.name : T.unbekannt)}</h3><span class="bk-pips big">${pips}</span></div>${unten}</div>
      </section>`;
    const tabs = `<div class="bk-tabs" role="tablist">${TABS.map((k, i) => { const zu = !e && k === 'werte'; const dot = k === 'evo' && e && MO().evoStatus(e.uid).moeglich;
      return `<button role="tab" aria-selected="${this.tab === k}" class="${this.tab === k ? 'on' : ''}${zu ? ' zu' : ''}" data-tab="${k}"${zu ? ' disabled' : ''}><span class="kb">${i + 1}</span><span>${esc(T.tabs[k])}</span>${dot ? '<b class="bk-dot"></b>' : ''}</button>`; }).join('')}</div>`;
    const pane = this.tab === 'netz' ? this.htmlNetz(m) : this.tab === 'werte' ? this.htmlWerte(e, w) : (e ? this.htmlEvo(e, w) : this.htmlUngefangen(m));
    $('mbBody').className = 'bk-body detail';
    $('mbBody').setAttribute('style', farben(this.sel, !!e));
    $('mbBody').innerHTML = `<button class="bk-arrow out prev" data-nav="-1" aria-label="${esc(T.zurueck)}"></button>${hero}
      <section class="bk-page" id="mbDet">${tabs}<div class="bk-pane tab-${this.tab}" id="mbPane">${pane}</div></section>
      <button class="bk-arrow out next" data-nav="1" aria-label="${esc(T.weiter)}"></button>`;
    this.grossesBild(e ? w.stufe : 1, !e);
    $('mbDet').querySelectorAll('canvas[data-spr]').forEach((cv, i) => this.sprite(cv, cv.dataset.spr, +cv.dataset.st, !!cv.dataset.schatten, i * 2.3, !!cv.dataset.still));
    if (this.tab === 'netz' && this.wort) this.zeigeWort(this.wort, true);
    if (this.fx === 'neu') { this.fx = null; this.funken(); }
  },
  // großes Sprite ganzzahlig vergrößert (scharfe Pixel), passend zur Bühne
  grossesBild(st, dunkel) {
    const big = $('mbBig'), stage = $('mbStage'); if (!big || !stage) return;
    const frames = A().animFrames(this.sel, st), fw = frames[0].width, fh = frames[0].height;
    big.width = fw; big.height = fh;
    const sw = stage.clientWidth || 360, sh = stage.clientHeight || 300;
    // 8.2: Das Bild steht 16 % über dem unteren Rand, nur der Platz darüber zählt (vorher ragte der Kopf auf niedrigen Bildschirmen oben hinaus)
    let k = Math.floor(Math.min((sw - 96) / fw, (sh * 0.84 - 8) / fh) * 2) / 2; k = Math.max(1, Math.min(5, k)); if (k > 2) k = Math.floor(k); big.style.bottom = fh * k > sh * 0.84 - 2 ? Math.max(0, Math.round((sh - fh * k) / 2)) + 'px' : ''; this._sh82 = sh;
    big.style.width = Math.round(fw * k) + 'px'; big.style.height = Math.round(fh * k) + 'px';
    this.sprites = this.sprites.filter(s => s.cv !== big);
    this.sprite(big, this.sel, st, dunkel, 0);
  },

  htmlUngefangen(m) {
    const T = SB_T(), wo = MO().woerter(m.id), f = MO().fangSchwelle(m.id), hw = (U().hinweis || {})[m.id] || (T.hinweis || {})[m.id] || '', ok = wo.gefunden >= f, max = MO().maxStufe(m.id);
    let kette = ''; for (let s = 1; s <= max; s++) { if (s > 1) kette += `<span class="bk-pfeil"><i></i></span>`; kette += `<span class="bk-st lock"><span class="bk-st-c"><canvas data-spr="${esc(m.id)}" data-st="${s}" data-schatten="1" data-still="1"></canvas></span><small>${esc(tx(T.stufe, { n: s }))}</small></span>`; }
    return `<div class="bk-card bk-hinw"><h4><b class="bk-ico lupe"></b>${esc(T.fangTitel)}</h4><p>${esc(tx(hw, { n: MO().erscheintAb(m.id), f, g: wo.gesamt }))}</p></div>
      ${m.spaeter ? '' : `<div class="bk-card${ok ? ' ok' : ''}"><h4><b class="bk-ico wort"></b>${esc(T.fangWoerter)}<span class="bk-num">${Math.min(wo.gefunden, f)} / ${f}</span></h4>
        <div class="bk-bar"><i style="width:${pct(wo.gefunden, f)}%"></i></div>${ok ? `<p class="bk-ok">${esc(T.fangBereit)}</p>` : ''}</div>`}
      <div class="bk-chain dim">${kette}</div>${LX.Effekte ? LX.Effekte.faehigkeitenHtml(m.id, 0) : ''}`;
  },

  htmlEvo(e, w) {
    const T = SB_T(), st = MO().evoStatus(e.uid), max = MO().maxStufe(e.art), name = w.name;
    let kette = '';
    for (let s = 1; s <= max; s++) {
      if (s > 1) { const r = MO().stufenRegel(e.art, s); kette += `<span class="bk-pfeil${s <= w.stufe ? ' done' : s === w.stufe + 1 ? ' next' : ''}"><i></i><small><b class="gem on mini"></b>${r ? r.material : '?'}</small></span>`; }
      const hat = s <= w.stufe;
      kette += `<span class="bk-st${s === w.stufe ? ' cur' : ''}${hat ? '' : ' lock'}"><span class="bk-st-c"><canvas data-spr="${esc(e.art)}" data-st="${s}"${hat ? '' : ' data-schatten="1"'}${s === w.stufe ? '' : ' data-still="1"'}></canvas></span><small>${esc(tx(T.stufe, { n: s }))}</small></span>`;
    }
    let html = `<div class="bk-chain">${kette}</div>`;
    if (LX.Effekte) html += LX.Effekte.faehigkeitenHtml(e.art, w.stufe);
    if (!st.next) return html + `<div class="bk-max"><b class="bk-krone"></b><div><h4>${esc(T.max)}</h4><p>${esc(T.maxSub)}${e.material ? ' · ' + esc(tx(T.reserve, { n: e.material })) : ''}</p></div></div>`;
    const r = st.req;
    const karte = (ok, kl, titel, ist, soll, sub, inner) => `<div class="bk-req ${kl}${ok ? ' ok' : ''}"><div class="bk-req-h"><b class="bk-ico ${kl}"></b><span>${esc(titel)}</span>${ok ? `<b class="bk-check" title="${esc(T.erfuellt)}"></b>` : ''}</div><div class="bk-req-n">${ist}<small>/ ${soll}</small></div>${inner}<p>${esc(sub)}</p></div>`;
    const slots = Math.max(r.material.soll, Math.min(r.material.ist, r.material.soll));
    const gems = Array.from({ length: slots }, (_, i) => `<b class="gem${i < r.material.ist ? ' on' : ''}" style="--d:${i * 70}ms"></b>`).join('') + (r.material.ist > r.material.soll ? `<span class="gem-plus">+${r.material.ist - r.material.soll}</span>` : '');
    html += `<h4 class="bk-h">${esc(tx(T.reqTitel, { n: st.next.stufe }))}</h4><div class="bk-reqs">
      ${karte(r.level.ok, 'lvl', T.reqLevel, Math.min(w.level, r.level.soll), r.level.soll, tx(T.reqLevelSub, { soll: r.level.soll }), `<div class="bk-bar"><i style="width:${pct(w.level, r.level.soll)}%"></i></div>`)}
      ${karte(r.woerter.ok, 'wort', T.reqWoerter, Math.min(r.woerter.ist, r.woerter.soll), r.woerter.soll, tx(T.reqWoerterSub, { soll: r.woerter.soll, gesamt: r.woerter.gesamt }), `<div class="bk-bar"><i style="width:${pct(r.woerter.ist, r.woerter.soll)}%"></i></div>`)}
      ${karte(r.material.ok, 'mat', T.reqMaterial, Math.min(r.material.ist, r.material.soll), r.material.soll, tx(T.reqMaterialSub, { soll: r.material.soll, monster: name }), `<div class="bk-gems mb-gems">${gems}</div>`)}
    </div>`;
    if (!r.einheit.ok) html += `<div class="bk-zusatz lock"><b class="bk-ico schloss"></b><div><h4>${esc(tx(T.reqEinheit, { e: r.einheit.label }))}</h4><p>${esc(T.reqEinheitSub)}</p></div></div>`;
    if (r.woerter.fehlend.length) html += `<div class="bk-zusatz"><b class="bk-ico wort"></b><div><h4>${esc(T.reqBestimmt)}</h4><p>${r.woerter.fehlend.map(id => { const wd = LS().wort(id); return `<span class="bk-wchip">${esc(wd ? wd.es : id)}</span>`; }).join(' ')}</p></div></div>`;
    const fehlt = [];
    if (!r.level.ok) fehlt.push(tx(T.fehltLevel, { n: r.level.soll - w.level }));
    if (!r.woerter.ok) fehlt.push(tx(T.fehltWoerter, { n: Math.max(r.woerter.soll - r.woerter.ist, r.woerter.fehlend.length) }));
    if (!r.material.ok) fehlt.push(tx(T.fehltMaterial, { n: r.material.soll - r.material.ist }));
    if (!r.einheit.ok) fehlt.push(tx(T.fehltEinheit, { e: r.einheit.label }));
    const xp = (LX.Lernlogik.merge || {}).bonusXp || 0;
    html += `<button class="bk-merge${st.moeglich ? ' bereit' : ''}" data-merge="${esc(e.uid)}"${st.moeglich ? '' : ' disabled'}><span>${esc(T.btnMerge)}</span>${st.moeglich ? '' : `<small>${esc(fehlt.join(' · '))}</small>`}</button>
      <p class="bk-note">${esc(st.moeglich ? tx(T.mergeInfo, { n: r.material.soll, monster: name, s: st.next.stufe, xp }) : tx(T.mergeHinweis, { monster: name }))}</p>`;
    return html;
  },

  htmlWerte(e, w) {
    const T = SB_T(); if (!e) return `<div class="bk-card"><p>${esc(tx(T.gesperrtWerte, { monster: '???' }))}</p></div>`;
    const m = LS().monster(e.art), B = w.bonus || {}, wk = B.wort || { p: 0, atk: 0, def: 0, lp: 0 }, lb = B.level || { atk: 0, def: 0, lp: 0 }, sb = B.stufe || { atk: 0, def: 0, lp: 0 }, b = m.basis;
    const lpPct = pct(w.lp, w.lpMax), zusatz = LX.Arzt ? LX.Arzt.statusZusatz(w) : '';
    const stat = (k, v, teile) => { const sum = teile.reduce((s, x) => s + Math.max(0, x), 0) || 1;
      return `<div class="bk-stat"><div class="bk-stat-h"><span>${k}</span><b>${v}</b></div><div class="bk-seg">${teile.map((x, i) => x > 0 ? `<i class="s${i}" style="width:${x / sum * 100}%"></i>` : '').join('')}</div><small>${esc(tx(T.herkunft, { b: teile[0], l: teile[1], w: teile[2], s: teile[3] }))}</small></div>`; };
    let d = ''; try { d = new Date(e.gefangenAm).toLocaleDateString('de-DE'); } catch (x) {}
    return `<div class="bk-card"><h4><b class="bk-ico herz"></b>${esc(T.lpTitel)}<span class="bk-num">${w.lp} / ${w.lpMax}</span></h4><div class="bk-bar lp${lpPct < 50 ? ' tief' : ''}"><i style="width:${lpPct}%"></i></div>
        ${zusatz ? `<p class="bk-note${w.lp <= 0 ? ' ko' : ''}">${esc(zusatz.replace(/^\s*·\s*/, ''))}</p>` : ''}</div>
      <div class="bk-card"><h4><b class="bk-ico wort"></b>${esc(T.kraft)}<span class="bk-num">${wk.p} %</span></h4><div class="bk-bar kraft"><i style="width:${wk.p}%"></i></div><p class="bk-note">${esc(T.kraftSub)}</p></div>
      <div class="bk-stats">${stat('ATK', w.atk, [b.atk, lb.atk, wk.atk, sb.atk])}${stat('DEF', w.def, [b.def, lb.def, wk.def, sb.def])}${stat('LP', w.lpMax, [b.lp, lb.lp, wk.lp, sb.lp])}</div>
      <p class="bk-legende"><i class="s0"></i>Grund <i class="s1"></i>Level <i class="s2"></i>Wortkraft <i class="s3"></i>Stufe</p>
      <div class="bk-card"><h4><b class="bk-ico blitz"></b>${esc(T.angriff)}</h4><p>${esc(m.name)} ${esc(m.angriff || '')}.</p>${LX.Thema && LX.Thema.zeile(e.art) ? `<p class="bk-note">${esc(LX.Thema.zeile(e.art))}</p>` : ''}${d ? `<p class="bk-note">${esc(tx(T.seit, { d }))}</p>` : ''}</div>`;
  },

  /* ---------- Wortnetz ---------- */
  htmlNetz(m) {
    const T = SB_T(), G = LX.Content.gruppen || {}, L = LT(), ws = LS().woerterImNetz(m.wortnetz), has = id => LX.Sammlung.has(id);
    const gef = ws.filter(w => has(w.id)), n = gef.length, wk = L && L.wortkraft ? L.wortkraft(m.id) : { p: 0 };
    const box = id => { try { return Math.max(1, Math.min(5, L.box(id) || 1)); } catch (x) { return 1; } };
    const fade = id => { try { return !!L.verblasst(id); } catch (x) { return false; } };
    const faellig = id => { try { return L.ueber(id) >= 0; } catch (x) { return false; } };
    const verteilung = [1, 2, 3, 4, 5].map(b => gef.filter(w => box(w.id) === b).length), maxV = Math.max(1, ...verteilung), nF = gef.filter(w => faellig(w.id)).length;
    const R = 34, U = 2 * Math.PI * R, anteil = n / Math.max(1, ws.length);
    const gr = []; ws.forEach(w => { let g = gr.find(x => x.id === w.gruppe); if (!g) gr.push(g = { id: w.gruppe, ws: [] }); g.ws.push(w); });
    const kachel = w => has(w.id)
      ? `<button class="bk-w b${box(w.id)}${fade(w.id) ? ' fade' : ''}${this.wort === w.id ? ' sel' : ''}" data-wort="${esc(w.id)}"><span class="bk-w-t"><b lang="es">${esc(w.es)}</b><small>${esc(w.de)}</small></span><span class="bk-w-box" aria-label="${esc(tx(T.netzBox, { b: box(w.id) }))}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= box(w.id) ? 'on' : ''}"></i>`).join('')}</span>${faellig(w.id) ? `<em class="bk-w-due">${esc(T.netzFaelligTag)}</em>` : ''}</button>`
      : `<span class="bk-w leer"><span class="bk-w-t"><b>???</b><small>&nbsp;</small></span></span>`;
    return `<div class="bk-netzkopf">
        <div class="bk-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" class="bg"/><circle cx="40" cy="40" r="${R}" class="fg" stroke-dasharray="${(U * anteil).toFixed(1)} ${U.toFixed(1)}"/></svg><span><b>${n}</b><small>/ ${ws.length}</small></span><em>${esc(T.netzEntdeckt)}</em></div>
        <div class="bk-netzinfo">
          <div class="bk-nk"><span>${esc(T.netzKraft)}</span><div class="bk-bar kraft"><i style="width:${wk.p}%"></i></div><b>${wk.p} %</b></div>
          <div class="bk-boxen"><span>${esc(T.netzBoxen)}</span><div class="bk-boxcols">${verteilung.map((v, i) => `<div class="bk-bc b${i + 1}"><i style="height:${Math.round(v / maxV * 100)}%"></i><b>${v}</b><small>${i + 1}</small></div>`).join('')}</div></div>
          <div class="bk-faellig${nF ? ' an' : ''}">${esc(nF ? tx(T.netzFaellig, { n: nF }) : T.netzKeinFaellig)}</div>
        </div></div>
      ${gr.map(g => { const k = g.ws.filter(w => has(w.id)).length; return `<section class="bk-gr"><h5><span>${esc(G[g.id] || g.id)}</span><small>${esc(tx(T.netzGruppe, { a: k, b: g.ws.length }))}</small><i style="--p:${pct(k, g.ws.length)}%"></i></h5><div class="bk-words">${g.ws.map(kachel).join('')}</div></section>`; }).join('')}
      <div class="bk-winfo" id="mbWInfo"><p class="bk-tip">${esc(n ? T.netzTippen : T.netzUnbekannt)}</p></div>
      <button class="bk-sbtn" data-karte="${esc(m.id)}">${esc(T.btnKarte)}</button>`;
  },
  zeigeWort(id, still) {
    const T = SB_T(), K = LX.Content.netzKarte || {}, w = LS().wort(id), info = $('mbWInfo'), L = LT(); if (!w || !info || !LX.Sammlung.has(id)) return;
    this.wort = id;
    $('mbPane').querySelectorAll('.bk-w.sel').forEach(x => x.classList.remove('sel'));
    const el = $('mbPane').querySelector(`.bk-w[data-wort="${CSS && CSS.escape ? CSS.escape(id) : id}"]`); if (el) el.classList.add('sel');
    let b = 1, status = ''; try { b = L.box(id) || 1; const ue = L.ueber(id); status = L.verblasst(id) ? K.verblasst : ue >= 0 ? K.faellig : (-ue === 1 ? K.faelligIn1 : tx(K.faelligIn, { n: -ue })); } catch (x) {}
    info.classList.add('an');
    info.innerHTML = `<div class="bk-wi b${b}"><div class="bk-wi-t"><b lang="es">${esc(w.es)}</b><span>${esc(w.de)}</span>${w.hinweis ? `<small>${esc(w.hinweis)}</small>` : ''}<em>${esc(tx(K.box || 'Box {b} von 5', { b }))}${status ? ' · ' + esc(status) : ''}</em></div>${LX.Speech && LX.Speech.ok ? `<button class="bk-say" data-say="${esc(w.es)}" aria-label="Aussprache">${LX.UI.speakerSvg || ''}</button>` : ''}</div>`;
    if (!still) { if (LX.Speech && LX.Speech.speak) LX.Speech.speak(w.es); if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
      try { const pr = $('mbPane').getBoundingClientRect(), ir = info.getBoundingClientRect(); if (ir.bottom > pr.bottom) info.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }
  },

  /* ---------- lebende Sprites: eine Schleife für alle Leinwände ---------- */
  sprite(cv, art, st, dunkel, off, still) {
    let frames; try { frames = A().animFrames(art, st || 1); } catch (x) { console.warn('Monsterbuch-Sprite', art, x); return; }
    cv.width = frames[0].width; cv.height = frames[0].height;
    this.sprites.push({ cv, g: cv.getContext('2d'), frames, dunkel, off: off || 0, still, f: -1 });
  },
  start() { if (this.raf) return; const loop = t => { this.tick(t); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); },
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; },
  tick(t) {
    this.sprites.forEach(s => {
      if (!s.cv.isConnected) return;
      const f = s.still ? 0 : Math.floor(t / 1000 * FPS + s.off) % s.frames.length; if (f === s.f) return; s.f = f;
      const fr = s.dunkel ? schatten(s.frames[f]) : s.frames[f]; s.g.clearRect(0, 0, s.cv.width, s.cv.height); s.g.drawImage(fr, 0, 0);
    });
  },

  /* ---------- Bedienung ---------- */
  waehle(art, tab) { if (this.busy) return; if (art !== this.sel) this.wort = null; this.sel = art; if (tab) this.tab = tab; this.ansicht = 'detail'; this.render(); },
  blaettern(d) { if (this.ansicht === 'grid') return; const ids = this.arten().map(m => m.id), i = ids.indexOf(this.sel); this.waehle(ids[(i + d + ids.length) % ids.length]); },
  uebersicht(an) { if (this.busy) return; this.ansicht = an == null ? (this.ansicht === 'grid' ? 'detail' : 'grid') : (an ? 'grid' : 'detail'); this.render(); },
  setTab(k) { if (!TABS.includes(k)) return; if (k === 'werte' && !this.eintrag(this.sel)) return; this.tab = k; this.render(); const b = $('mbDet') && $('mbDet').querySelector(`[data-tab="${k}"]`); if (b) b.focus({ preventScroll: true }); },
  bind() {
    if (this.gebunden) return; this.gebunden = true; const root = $('monsters');
    root.addEventListener('click', ev => {
      const t = ev.target.closest('button'); if (!t || this.busy) return;
      if (t.dataset.act === 'close') { LX.UI.closeMonsters(); return; }
      if (t.dataset.act === 'grid') { this.uebersicht(); return; }
      if (t.dataset.art) { this.waehle(t.dataset.art); return; }
      if (t.dataset.nav) { this.blaettern(+t.dataset.nav); return; }
      if (t.dataset.tab) { this.setTab(t.dataset.tab); return; }
      if (t.dataset.begleiter) { LX.UI.setBegleiter(t.dataset.begleiter); this.render(); return; }
      if (t.dataset.karte) { LX.Netzkarte.open(t.dataset.karte); return; }
      if (t.dataset.say) { if (LX.Speech && LX.Speech.speak) LX.Speech.speak(t.dataset.say); return; }
      if (t.dataset.wort) { this.zeigeWort(t.dataset.wort); return; }
      if (t.dataset.merge) this.verschmelzen(t.dataset.merge);
    });
    document.addEventListener('keydown', ev => {
      if (!this.offen || this.busy || (LX.Netzkarte && LX.Netzkarte.offen) || (LX.Evo && LX.Evo.offen)) return;
      const k = ev.key;
      if (k === 'g' || k === 'G') { ev.preventDefault(); this.uebersicht(); return; }
      if (this.ansicht === 'grid') return;
      if (k === 'ArrowLeft' || k === 'a') { ev.preventDefault(); this.blaettern(-1); }
      else if (k === 'ArrowRight' || k === 'd') { ev.preventDefault(); this.blaettern(1); }
      else if (k === '1' || k === '2' || k === '3') this.setTab(TABS[+k - 1]);
    });
    window.addEventListener('resize', () => { if (this.offen && this.ansicht === 'detail' && $('mbBig')) { const e = this.eintrag(this.sel), w = e && MO().werte(e.uid); this.grossesBild(e ? w.stufe : 1, !e); } });
    // Wischen auf der Bühne: nächstes oder vorheriges Monster
    let x0 = null, y0 = 0;
    root.addEventListener('pointerdown', ev => { if (ev.target.closest('#mbStage') && !ev.target.closest('button')) { x0 = ev.clientX; y0 = ev.clientY; } });
    root.addEventListener('pointerup', ev => { if (x0 == null) return; const dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) this.blaettern(dx < 0 ? 1 : -1); });
  },

  /* ---------- Verschmelzen: Edelsteine fliegen ins Monster, dann die Evolution ---------- */
  verschmelzen(uid) {
    const e = SP().eintrag(uid), st = e && MO().evoStatus(uid); if (!st || !st.moeglich || this.busy) return;
    this.busy = true; const von = e.stufe || 1, nach = st.next.stufe, art = e.art, zielEl = $('mbDet').querySelector('.bk-st.cur') || $('mbBig'), ziel = (zielEl || $('mbStage')).getBoundingClientRect();
    const zx = ziel.left + ziel.width / 2, zy = ziel.top + ziel.height / 2, reduziert = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const btn = $('mbDet').querySelector('.bk-merge'); if (btn) btn.disabled = true;
    [...$('mbDet').querySelectorAll('.bk-gems .gem.on')].slice(0, st.next.material).forEach((g, i) => {
      const r = g.getBoundingClientRect(), f = document.createElement('b'); f.className = 'gem on fly';
      f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.appendChild(f); g.classList.remove('on');
      if (!f.animate || reduziert) { setTimeout(() => f.remove(), 200); return; }
      const dx = zx - r.left - r.width / 2, dy = zy - r.top - r.height / 2;
      f.animate([{ transform: 'translate(0,0) rotate(45deg) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.35}px,${dy * 0.35 - 60}px) rotate(225deg) scale(1.3)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) rotate(405deg) scale(.3)`, opacity: 0.4 }],
        { duration: 650 + i * 70, delay: i * 50, easing: 'ease-in', fill: 'forwards' }).onfinish = () => f.remove();
    });
    const stage = $('mbStage'); if (stage) stage.classList.add('laden'); if (zielEl) zielEl.classList.add('laden');
    setTimeout(() => {
      if (stage) stage.classList.remove('laden'); if (zielEl) zielEl.classList.remove('laden'); MO().verschmelzen(uid);
      const fertig = () => { this.busy = false; this.fx = 'neu'; this.tab = 'evo'; this.render(); if (LX.Game) LX.Game.refreshBuddy(); LX.UI.toast(tx(SB_T().mergeFertig, { monster: LS().monster(art).name, n: nach }), 3500); };
      if (LX.Evo && LX.Evo.play) LX.Evo.play(art, von, nach, fertig); else fertig();
    }, reduziert ? 200 : 1100);
  },
  // Funkenregen über der Bühne nach der Evolution
  funken() {
    const stage = $('mbStage'); if (!stage) return;
    for (let i = 0; i < 22; i++) { const s = document.createElement('i'); s.className = 'bk-funke'; s.style.left = (8 + Math.random() * 84) + '%'; s.style.setProperty('--d', (Math.random() * 500 | 0) + 'ms'); s.style.setProperty('--x', ((Math.random() - 0.5) * 90 | 0) + 'px'); stage.appendChild(s); setTimeout(() => s.remove(), 1900); }
  }
};
})();
