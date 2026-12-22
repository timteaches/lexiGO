/* =====================================================================
   lexiGÓ · Lernschleife (neu in 1.6, Phase 4c)
   LX.Kalender   Lerntage: Montag bis Freitag ohne Ferienmodus (Pausentage zählen nie)
   LX.Leitner    fünf Boxen pro Wort, Fälligkeit, Obergrenze pro Tag, Schonfrist, Verblassen, Tagesziel, Serie, Wortkraft
   LX.Dojo       5-Minuten-Runde mit den Aufgabentypen des Kampfs plus Genus/Artikel, XP an das Monster des Wortnetzes
   LX.Netzkarte  Wortnetz-Karte pro Monster (Gruppen, Boxen, verblasste und unentdeckte Knoten)
   LX.Evo        Evolution beider Arten (Wortnetz und Merge) mit Animation
   Alle Zahlen stehen in daten/lernlogik.json (leitner, pause, dojo, werte), alle Texte in LX.Content (dojo, netzKarte, monsterUi).
   ===================================================================== */
(function () {
const L = () => LX.Lernlogik, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, C = () => LX.Content;
const esc = s => LX.esc(s), $ = id => document.getElementById(id), tx = (s, x) => LX.Text.with(s, x || {});
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* ---------------- Kalender ---------------- */
const K = LX.Kalender = {
  versatzTage: 0,                                   // nur für Tests: verschiebt „heute“
  jetzt() { return new Date(Date.now() + this.versatzTage * 86400000); },
  tag(d) { d = d || this.jetzt(); const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); },
  heute() { return this.tag(); },
  datum(t) { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d, 12); },
  plus(t, n) { const d = this.datum(t); d.setDate(d.getDate() + n); return this.tag(d); },
  ausIso(iso) { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? this.tag(d) : this.heute(); },
  wochenende(t) { const w = this.datum(t).getDay(); return w === 0 || w === 6; },
  ferien(t) { const p = (SP().daten && SP().daten.pausen) || []; return p.some(x => t >= x.von && (!x.bis || t <= x.bis)); },
  istPause(t) { return !!(((L().pause || {}).wochenendeFrei && this.wochenende(t)) || this.ferien(t)); },
  // Lerntage nach t1 bis einschließlich t2
  lerntage(t1, t2) { if (!t1 || !t2 || t2 <= t1) return 0; let n = 0, t = t1, g = 0; while (t < t2 && g++ < 3000) { t = this.plus(t, 1); if (!this.istPause(t)) n++; } return n; },
  // Tag nach n Lerntagen (Vorschau; spätere Ferien verschieben ihn)
  nachLerntagen(t, n) { let k = 0, g = 0; while (k < n && g++ < 3000) { t = this.plus(t, 1); if (!this.istPause(t)) k++; } return t; },
  ferienAn() { return ((SP().daten && SP().daten.pausen) || []).some(x => !x.bis); },
  setFerien(an) {
    const S = SP(), h = this.heute(); let p = S.daten.pausen = S.daten.pausen || [];
    if (an && !this.ferienAn()) p.push({ von: h, bis: null });
    if (!an) p.forEach(x => { if (!x.bis) x.bis = this.plus(h, -1); });   // heute ist wieder ein Lerntag
    S.daten.pausen = p.filter(x => !x.bis || x.bis >= x.von); S.speichern();
  }
};

/* ---------------- Leitner ---------------- */
const LT = LX.Leitner = {
  C() { return L().leitner; },
  e(id) { return SP().daten.woerter[id]; },
  // Leitner-Felder ergänzen (neu entdecktes Wort oder Migration aus Schema 2)
  init(w, tag) {
    if (w.box) return w; const C = this.C() || { startBox: 1, intervalleTage: [1] };
    w.box = C.startBox || 1; w.maxBox = w.box; w.zuletzt = tag || K.heute(); w.geuebtAm = null;
    w.faellig = K.nachLerntagen(w.zuletzt, C.intervalleTage[w.box - 1]); return w;
  },
  box(id) { const w = this.e(id); return w ? (w.box || 1) : 0; },
  // überfällig um n Lerntage (≥ 0 = fällig)
  ueber(id) { const w = this.e(id); if (!w || !w.box) return -99; return K.lerntage(w.zuletzt, K.heute()) - this.C().intervalleTage[w.box - 1]; },
  istFaellig(id) { return this.ueber(id) >= 0; },
  inLerntagen(id) { return Math.max(0, -this.ueber(id)); },
  // Verblassen: erst nach der Schonfrist, dann je Lerntag weniger Wirkung, nie unter verblassenMin
  faktor(id) { const C = this.C(), od = this.ueber(id); if (od <= C.schonfristTage) return 1; return Math.max(C.verblassenMin, 1 - C.verblassenProTag * (od - C.schonfristTage)); },
  verblasst(id) { return this.faktor(id) < 1; },
  tage() { const d = SP().daten; d.dojo = d.dojo || { tage: {} }; d.dojo.tage = d.dojo.tage || {}; return d.dojo.tage; },
  heuteTag() {
    const t = this.tage(), h = K.heute();
    if (!t[h]) { t[h] = { woerter: [], faellig: [], xp: {}, richtig: 0, aufgaben: 0 }; const alt = K.plus(h, -120); Object.keys(t).forEach(k => { if (k < alt) delete t[k]; }); }
    return t[h];
  },
  geuebtHeute() { const t = this.tage()[K.heute()]; return t ? t.woerter.length : 0; },
  // fällige Wörter, die heute noch drankommen (meist überfällige zuerst, Obergrenze pro Tag)
  faelligeListe() {
    const T = this.tage()[K.heute()] || { woerter: [], faellig: [] };
    const ids = SP().wortIds().filter(id => LS().wort(id) && !T.woerter.includes(id) && this.istFaellig(id)).sort((a, b) => this.ueber(b) - this.ueber(a));
    return ids.slice(0, Math.max(0, this.C().maxFaelligProTag - T.faellig.length));
  },
  badge() { return this.faelligeListe().length; },
  // Antwort im Dojo: richtig + fällig = eine Box hoch, falsch = zurück; höchstens eine Änderung pro Wort und Tag
  antwort(id, ok) {
    const w = this.e(id); if (!w) return null; this.init(w);
    const C = this.C(), h = K.heute(), T = this.heuteTag();
    // über der Tagesobergrenze zählt ein fälliges Wort heute nur als Übung (es kommt am nächsten Tag dran)
    const faellig = this.istFaellig(id) && (T.faellig.includes(id) || T.faellig.length < C.maxFaelligProTag), r = { alt: w.box, neu: w.box, neuMax: false, faellig };
    if (!T.woerter.includes(id)) { T.woerter.push(id); if (faellig) T.faellig.push(id); }
    if (w.geuebtAm !== h && (!ok || faellig)) {
      w.box = ok ? Math.min(C.boxen, w.box + 1) : Math.max(1, w.box - (C.falschZurueck || 1));
      w.zuletzt = h; w.geuebtAm = h; w.faellig = K.nachLerntagen(h, C.intervalleTage[w.box - 1]);
      if (w.box > (w.maxBox || 1)) { w.maxBox = w.box; r.neuMax = true; }
      r.neu = w.box;
    }
    SP().speichern(); return r;
  },
  zielErreicht(t) { const d = this.tage()[t]; return !!(d && d.woerter.length >= L().dojo.tagesziel); },
  // Serie: Tage in Folge mit erreichtem Tagesziel; Wochenenden und Ferien unterbrechen nicht
  serie() {
    const keys = Object.keys(this.tage()).sort(); if (!keys.length) return 0;
    let n = 0, t = K.heute(), g = 0; if (this.zielErreicht(t)) n++; t = K.plus(t, -1);
    while (t >= keys[0] && g++ < 400) { if (this.zielErreicht(t)) n++; else if (!K.istPause(t)) break; t = K.plus(t, -1); }
    return n;
  },
  // Wortkraft eines Monsters: Punkte der höchsten je erreichten Box aller Wörter seines Netzes (kein Verlust bei Fehlern)
  wortkraft(art) {
    const m = LS().monster(art), V = L().werte, P = V.wortPunkte, B = V.wortBonusMax; if (!m) return { anteil: 0, p: 0, atk: 0, def: 0, lp: 0 };
    const ws = LS().woerterImNetz(m.wortnetz), proWort = Object.values(P).reduce((a, b) => a + b, 0), max = proWort * ws.length;
    let pts = 0; ws.forEach(w => { const e = this.e(w.id); if (!e) return; for (let b = 2; b <= (e.maxBox || 1); b++) pts += P[b] || 0; });
    const anteil = max ? pts / max : 0;
    return { anteil, p: Math.round(anteil * 100), atk: Math.round(anteil * B.atk), def: Math.round(anteil * B.def), lp: Math.round(anteil * B.lp) };
  }
};

/* ---------- Werte eigener Monster: Level + Wortkraft + Evolutionsstufe ---------- */
const werteAlt = LX.Monster.werte.bind(LX.Monster);
LX.Monster.werte = function (uid) {
  const w = werteAlt(uid); if (!w) return w;
  const wk = LT.wortkraft(w.art), sb = (L().werte.stufenBonus || {})[w.stufe] || { atk: 0, def: 0, lp: 0 };
  const b1 = LX.Monster.artWerte(w.art, 1), lb = { atk: w.atk - b1.atk, def: w.def - b1.def, lp: w.lpMax - b1.lpMax };
  w.atk += wk.atk + sb.atk; w.def += wk.def + sb.def; w.lpMax += wk.lp + sb.lp;
  const e = SP().eintrag(uid); w.lp = Math.max(0, w.lpMax - LX.Monster.schadenJetzt(e, w.lpMax));   // 1.8: Erholung als Anteil der vollen LP (mit allen Boni)
  w.angeschlagen = w.lp < w.lpMax * 0.5; w.bonus = { wort: wk, stufe: sb, level: lb };
  return w;
};
// 2.0: Evolution nur noch durch Verschmelzen (LX.Monster.evoStatus / verschmelzen in logik.js, Oberfläche im Monsterbuch js/sammlung.js)

/* ---------------- Dojo ---------------- */
const artikelVon = w => { const m = /^(el|la|los|las) (.+)$/.exec(w.es); return m ? { art: m[1], nomen: m[2] } : null; };
const D = LX.Dojo = {
  offen: false,
  T() { return C().dojo; },
  init() {
    if (this.el) return;
    this.el = { root: $('dojo'), body: $('djBody'), act: $('djAct'), serie: $('djSerie'), ziel: $('djZiel'), bar: $('djZielBar'), steps: $('djSteps') };
    // 2.0.2: Schließen-Knopf oben rechts (während einer Runde: Runde beenden mit Zusammenfassung)
    this.el.root.addEventListener('click', e => { if (e.target.closest('.dj2-x')) this.aktion(this.phase === 'start' || this.phase === 'ende' ? 'schliessen' : 'beenden'); });
    this.el.act.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled) this.aktion(b.dataset.a); });
    this.el.body.addEventListener('click', e => {
      const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
      const m = e.target.closest('button[data-side]'); if (m && !m.disabled) { this.tapMatch(m.dataset.side, +m.dataset.i); return; }
      const b = e.target.closest('button[data-i]'); if (b && !b.disabled) { this.antwort(+b.dataset.i); return; }
      if (e.target.closest('.dj-fb') && this.weiterFn) this.weiter();
    });
    this.el.root.addEventListener('click', e => { if (e.target === this.el.root && this.phase !== 'q') this.close(); });
    document.addEventListener('keydown', e => {
      if (!this.offen) return; const k = e.key;
      if (/^[1-4]$/.test(k)) { e.preventDefault(); if (this.phase === 'match') this.keyMatch(+k - 1); else { const b = this.el.body.querySelector(`button[data-i="${+k - 1}"]`); if (b && !b.disabled) this.antwort(+k - 1); } }
      else if (k === 'Enter' || k === 'e' || k === 'E') { e.preventDefault(); if (this.weiterFn) this.weiter(); else { const b = this.el.act.querySelector('button.primary:not([disabled])'); if (b) this.aktion(b.dataset.a); } }
    });
  },
  entdeckt() { return SP().wortIds().filter(id => LS().wort(id)); },
  open() {
    if (LX.UI.screen !== 'game') return; this.init(); LX.UI.closeTalk(); LX.UI.closeMenu(); LX.UI.closeWords(); LX.UI.closeMonsters();
    this.offen = true; this.el.root.hidden = false; LX.UI.el.hint.hidden = true; this.start();
  },
  close() {
    if (!this.offen) return; this.offen = false; clearTimeout(this.timer); this.weiterFn = null; this.el.root.hidden = true;
    LX.UI.updateDojoBadge(); if (document.activeElement) document.activeElement.blur(); setTimeout(() => LX.Evo.hinweis(), 300);
  },
  kopf() {
    const T = this.T(), n = LT.geuebtHeute(), z = L().dojo.tagesziel, s = LT.serie();
    this.el.serie.textContent = s === 0 ? T.serie0 : s === 1 ? T.serie1 : tx(T.serie, { n: s });
    this.el.ziel.textContent = n >= z ? T.zielErreicht + ' (' + n + ')' : (this.el.steps ? n + ' / ' + z : tx(T.ziel, { a: n, b: z }));
    this.el.bar.style.width = Math.min(100, Math.round(n / z * 100)) + '%';
    this.el.bar.parentNode.classList.toggle('voll', n >= z);
    this.schritte();
  },
  // 2.0.2: Fortschritt der Runde als Felder (grün richtig, rot falsch, hell = aktuelle Aufgabe)
  schritte() {
    const R = this.runde, st = this.el.steps; if (!st) return;
    if (!R || this.phase === 'start') { st.hidden = true; st.innerHTML = ''; return; }
    st.hidden = false; const erg = R.erg || [];
    st.innerHTML = Array.from({ length: R.n }, (_, i) => `<i class="${erg[i] === true ? 'ok' : erg[i] === false ? 'no' : i === R.i - 1 && this.phase !== 'ende' ? 'cur' : ''}"></i>`).join('') + `<span>${esc(tx(this.T().aufgabe, { i: Math.min(R.i, R.n), n: R.n }))}</span>`;
  },
  verteilung() { const b = [0, 0, 0, 0, 0]; this.entdeckt().forEach(id => { const x = Math.max(1, Math.min(5, LT.box(id) || 1)); b[x - 1]++; }); return b; },
  actions(list) { this.el.act.innerHTML = list.map(([a, label, cls, dis]) => `<button class="btn ${cls || ''}" data-a="${a}"${dis ? ' disabled' : ''}>${esc(label)}</button>`).join(''); },
  // Startseite: Fälligkeit, Tagesziel, Serie, Ferienhinweis
  start() {
    const T = this.T(); this.phase = 'start'; this.weiterFn = null; this.kopf();
    if (this.entdeckt().length < L().dojo.minWoerter) { this.el.body.innerHTML = `<p class="dj-info">${esc(T.zuWenig)}</p>`; this.actions([['schliessen', T.schliessen, 'primary']]); return; }
    const f = LT.badge(), n = LT.geuebtHeute(), z = L().dojo.tagesziel, s = LT.serie(), ent = this.entdeckt().length, v = this.verteilung(), mx = Math.max(1, ...v);
    const R = 30, U = 2 * Math.PI * R, ant = Math.min(1, n / z);
    this.el.body.innerHTML = `<div class="dj2-start">
      <div class="dj2-tiles">
        <div class="dj2-tile ${f ? 'warm' : ''}"><small>${esc(T.kachelFaellig || 'Heute fällig')}</small><b>${f}</b><span>${esc(f ? T.kachelFaelligSub || 'kommen zuerst dran' : T.keinFaellig)}</span></div>
        <div class="dj2-tile ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${R}" class="bg"/><circle cx="36" cy="36" r="${R}" class="fg${n >= z ? ' voll' : ''}" stroke-dasharray="${(U * ant).toFixed(1)} ${U.toFixed(1)}"/></svg><div><small>${esc(T.kachelZiel || 'Tagesziel')}</small><b>${Math.min(n, z)}<em>/${z}</em></b><span>${esc(n >= z ? T.zielErreicht : T.kachelZielSub || 'Wörter heute')}</span></div></div>
        <div class="dj2-tile"><small>${esc(T.kachelSerie || 'Serie')}</small><b class="flamme">${s}</b><span>${esc(s === 1 ? T.kachelTag || 'Tag' : T.kachelTage || 'Tage')}</span></div>
      </div>
      <div class="dj2-boxen"><div class="dj2-bh"><b>${esc(T.kachelBoxen || 'Deine Wörter in den Leitner-Boxen')}</b><small>${ent} ${esc(T.kachelEntdeckt || 'entdeckt')}</small></div>
        <div class="dj2-bcols">${v.map((x, i) => `<div class="dj2-bc b${i + 1}"><b>${x}</b><i style="height:${Math.max(4, Math.round(x / mx * 100))}%"></i><small>Box ${i + 1}</small></div>`).join('')}</div>
        <p>${esc(T.sub)}${K.ferienAn() ? ' ' + esc(T.pause) : ''}</p></div>
    </div>`;
    this.actions([['los', T.starten || 'Runde starten', 'primary big'], ['schliessen', T.schliessen]]);
  },
  // Reihenfolge der Wörter: fällige zuerst, dann noch nicht gefestigte (Box 1–2), dann der Rest (niedrige Box, lange nicht geübt)
  warteschlange() {
    const all = this.entdeckt(), due = LT.faelligeListe(), T = LT.tage()[K.heute()] || { woerter: [] };
    const rest = all.filter(id => !due.includes(id) && !LT.istFaellig(id)), zul = id => LT.e(id).zuletzt || '';   // fällige über der Obergrenze warten bis morgen
    const sort = (a, b) => (T.woerter.includes(a) - T.woerter.includes(b)) || (LT.box(a) - LT.box(b)) || (zul(a) < zul(b) ? -1 : 1);
    const weich = rest.filter(id => LT.box(id) <= 2).sort(sort), fest = rest.filter(id => LT.box(id) > 2).sort(sort);
    return due.concat(weich, fest).map(id => LS().wort(id));
  },
  los() {
    const cfg = L().dojo;
    this.runde = { i: 0, n: cfg.aufgaben, q: this.warteschlange(), richtig: 0, antworten: 0, hoch: 0, xp: {}, level: [], kraft: [], t0: Date.now(), zeitUm: false, erg: [] };
    this.naechste();
  },
  // nächstes Wort aus der Warteschlange, optional mit Bedingung (sucht in den ersten Plätzen)
  nimm(filter, weit) {
    const q = this.runde.q, lim = weit ? q.length : Math.min(q.length, 5);
    for (let i = 0; i < lim; i++) if (!filter || filter(q[i])) return q.splice(i, 1)[0];
    if (filter) return null;
    const alle = this.entdeckt().map(id => LS().wort(id)); return pick(alle);
  },
  naechste() {
    const R = this.runde, cfg = L().dojo;
    if (R.i >= R.n || (Date.now() - R.t0 > cfg.minuten * 60000 && R.i > 0 && (R.zeitUm = true))) return this.ende();
    let typ = cfg.aufgabenFolge[R.i % cfg.aufgabenFolge.length]; R.i++; this.weiterFn = null; this.neuQ = null;
    if (LX.Fragetypen && LX.Fragetypen.dojoAufgabe(this, typ)) return;   // 2.5: neue Fragetypen für Wörter aus Unidad 2
    if (typ === 'zuordnung') { if (this.askMatch()) return; typ = 'de_es'; }
    let w = null;
    if (typ === 'genus') { w = this.nimm(x => !!artikelVon(x)); if (!w) typ = 'de_es'; }
    if (typ === 'luecke') { w = this.nimm(x => !!x.luecke); if (!w) typ = 'es_de'; }
    if (!w) w = this.nimm();
    this.askSingle(typ, w);
  },
  kopfFrage(sub) { this.schritte(); return `<div class="bt-q dj2-q"><div><small>${esc(sub)}</small>`; },
  ablenker(w, field, n) {
    const net = LS().woerterImNetz(w.wortnetz), disc = this.entdeckt().map(id => LS().wort(id));
    const seen = new Set([w[field]]), out = [];
    shuffle(disc.filter(x => x.wortnetz === w.wortnetz)).concat(shuffle(disc), shuffle(net)).forEach(x => { if (out.length < n && x.id !== w.id && !(LX.gleichBedeutend && LX.gleichBedeutend(w, x)) && !seen.has(x[field])) { seen.add(x[field]); out.push(x); } });
    return out;
  },
  askSingle(typ, w) {
    const T = this.T(), n = L().dojo.antworten; this.cur = w; this.typ = typ; this.phase = 'single';
    let show = w.de, lang = 'de', ctx = '', opts, labels;
    if (typ === 'genus') {
      const a = artikelVon(w); show = '___ ' + a.nomen; lang = 'es'; ctx = w.de;
      opts = ['el', 'la', 'los', 'las']; labels = opts; this.richtigIdx = opts.indexOf(a.art);
    } else {
      const field = typ === 'es_de' ? 'de' : 'es';
      if (typ === 'es_de') { show = w.es; lang = 'es'; }
      if (typ === 'luecke') { show = w.luecke.replace(/___/g, '_____'); lang = 'es'; ctx = w.kontext || ''; }
      const list = shuffle([w].concat(this.ablenker(w, field, n - 1))); opts = list; labels = list.map(x => x[field]); this.richtigIdx = list.indexOf(w);
    }
    this.opts = opts;
    const sp = (typ === 'es_de' && LX.Speech.ok) ? `<button class="speak" data-say="${esc(w.es)}" aria-label="Aussprache">${LX.UI.speakerSvg}</button>` : '';
    this.el.body.innerHTML = this.kopfFrage(T.frage[typ]) + `<b lang="${lang}">${esc(show)}</b>${ctx ? `<span class="ctx">${esc(ctx)}</span>` : ''}</div>${sp}</div>
      <div class="ansgrid">${labels.map((l, i) => `<button class="ans" data-i="${i}" data-n="${i + 1}"${typ !== 'es_de' ? ' lang="es"' : ''}>${esc(l)}</button>`).join('')}</div><p class="dj-fb"></p>`;
    if (typ === 'es_de') LX.Speech.speak(w.es);
    this.actions([['beenden', T.beenden]]);
  },
  antwort(i) {
    if (this.phase !== 'single') return; this.phase = 'fb';
    const w = this.cur, ok = i === this.richtigIdx, btns = [...this.el.body.querySelectorAll('.ans')];
    btns.forEach((b, j) => { b.disabled = true; if (j === this.richtigIdx) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    const zeilen = [this.werte(w, ok, this.typ)];
    const richtig = this.neuQ ? this.neuQ.loesung : this.typ === 'genus' ? '[[' + w.es + ']] (' + w.de + ')' : '[[' + w.es + ']] = ' + w.de;
    this.feedback(ok, ok ? pick(this.T().richtig) : tx(this.T().falsch, { antwort: richtig }) + (w.hinweis ? ' ' + w.hinweis : ''), zeilen);
  },
  /* ---------- Zuordnung ---------- */
  askMatch() {
    const n = L().dojo.paare, ws = [];
    while (ws.length < n) { const w = this.nimm(x => !ws.some(c => c.id === x.id || c.de === x.de || c.es === x.es || (LX.gleichBedeutend && LX.gleichBedeutend(c, x))), ws.length < 2); if (!w) break; ws.push(w); }
    while (ws.length < n) { const w = shuffle(this.entdeckt().map(id => LS().wort(id))).find(x => !ws.some(c => c.id === x.id || c.de === x.de || c.es === x.es || (LX.gleichBedeutend && LX.gleichBedeutend(c, x)))); if (!w) break; ws.push(w); }
    if (ws.length < 2) { ws.forEach(w => this.runde.q.unshift(w)); return false; }
    this.match = { left: shuffle(ws), right: shuffle(ws), sel: null, pairs: {} }; this.phase = 'match'; this.typ = 'zuordnung';
    this.renderMatch(); return true;
  },
  renderMatch(res) {
    const M = this.match, F = ['p0', 'p1', 'p2', 'p3'], col = i => M.pairs[i] != null ? F[Object.keys(M.pairs).map(Number).sort((a, b) => a - b).indexOf(i) % 4] : '';
    const owner = j => { const k = Object.keys(M.pairs).find(l => M.pairs[l] === j); return k != null ? +k : null; };
    let h = this.kopfFrage(this.T().frage.zuordnung) + '</div></div><div class="ansgrid match"><div class="mcol">';
    M.left.forEach((w, i) => { h += `<button class="mt ${col(i)}${M.sel === i ? ' sel' : ''}${res ? (res[i] ? ' right' : ' wrong') : ''}" data-side="l" data-i="${i}" lang="es"${res ? ' disabled' : ''}><i>${i + 1}</i>${esc(w.es)}</button>`; });
    h += '</div><div class="mcol">';
    M.right.forEach((w, j) => { const o = owner(j); h += `<button class="mt ${o != null ? col(o) : ''}${res && o != null ? (res[o] ? ' right' : ' wrong') : ''}" data-side="r" data-i="${j}"${res ? ' disabled' : ''}>${esc(w.de)}</button>`; });
    h += '</div></div><p class="dj-fb"></p>';
    this.el.body.innerHTML = h;
    if (!res) this.actions([['pruefen', this.T().pruefen, 'primary', Object.keys(M.pairs).length < M.left.length], ['beenden', this.T().beenden]]);
  },
  tapMatch(side, i) {
    if (this.phase !== 'match') return; const M = this.match;
    if (side === 'l') { if (M.pairs[i] != null) delete M.pairs[i]; M.sel = i; LX.Speech.speak(M.left[i].es); }
    else { const o = Object.keys(M.pairs).find(l => M.pairs[l] === i);
      if (M.sel == null) { if (o != null) { delete M.pairs[o]; M.sel = +o; } }
      else { if (o != null) delete M.pairs[o]; M.pairs[M.sel] = i; M.sel = M.left.findIndex((w, k) => M.pairs[k] == null && k !== M.sel); if (M.sel < 0) M.sel = null; } }
    this.renderMatch();
  },
  keyMatch(i) { const M = this.match; if (i >= M.left.length) return; this.tapMatch(M.sel == null ? 'l' : 'r', i); },
  pruefen() {
    if (this.phase !== 'match') return; const M = this.match; if (Object.keys(M.pairs).length < M.left.length) return;
    this.phase = 'fb'; const ok = M.left.map((w, i) => M.right[M.pairs[i]].id === w.id);
    this.renderMatch(ok);
    const zeilen = M.left.map((w, i) => this.werte(w, ok[i], 'zuordnung'));
    const falsch = M.left.filter((w, i) => !ok[i]), alle = falsch.length === 0;
    this.feedback(alle, alle ? pick(this.T().richtig) : tx(this.T().falsch, { antwort: falsch.map(w => '[[' + w.es + ']] = ' + w.de).join(' · ') }), zeilen);
  },
  /* ---------- Auswertung einer Antwort: Antwortdaten, Leitner, Tagesziel, XP ---------- */
  werte(w, ok, typ) {
    const R = this.runde, T = this.T(), Tg = LT.heuteTag();
    SP().antwort(w.id, ok, typ, 'dojo'); const r = LT.antwort(w.id, ok);
    R.antworten++; Tg.aufgaben++; if (ok) { R.richtig++; Tg.richtig++; }
    let z = '';
    if (r && r.neu > r.alt) { R.hoch++; z = tx(T.boxHoch, { wort: '[[' + w.es + ']]', a: r.alt, b: r.neu }); }
    else if (r && r.neu < r.alt) z = tx(T.boxRunter, { wort: '[[' + w.es + ']]', b: r.neu });
    const art = (LS().netz(w.wortnetz) || {}).monster;
    if (r && r.neuMax && art && LX.Monster.gefangen(art)) { const nm = LS().monster(art).name; if (!R.kraft.includes(nm)) R.kraft.push(nm); z += (z ? ' · ' : '') + tx(T.wortkraft, { monster: nm }); }
    if (ok && art) this.xp(art);
    this.kopf(); return z;
  },
  // XP an das Monster des Wortnetzes: Begleiter, sonst Exemplar mit den meisten XP; Tageslimit pro Art
  xp(art) {
    const S = SP(), team = S.team().filter(e => e.art === art); if (!team.length) return;
    const cfg = L().dojo, Tg = LT.heuteTag(), schon = Tg.xp[art] || 0, n = Math.min(cfg.xpProRichtig, cfg.xpTageslimitProMonster - schon);
    const R = this.runde; if (n <= 0) { R.xp[art] = R.xp[art] || 0; R.limit = R.limit || []; if (!R.limit.includes(art)) R.limit.push(art); return; }
    const bg = S.begleiter(), ziel = bg && bg.art === art ? bg : team.slice().sort((a, b) => b.xp - a.xp)[0];
    const r = LX.Monster.xpGeben(ziel.uid, n); Tg.xp[art] = schon + n; R.xp[art] = (R.xp[art] || 0) + n;
    if (r && r.neu > r.alt) R.level.push([art, r.neu]); S.speichern();
  },
  feedback(ok, text, zeilen) {
    const fb = this.el.body.querySelector('.dj-fb'), extra = zeilen.filter(Boolean);
    if (this.runde) { this.runde.erg[this.runde.i - 1] = !!ok; this.schritte(); }
    fb.className = 'dj-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<b class="dj2-fbi"></b><span>${LX.richText(text)}${extra.map(z => `<small>${LX.richText(z)}</small>`).join('')}</span>`;
    this.weiterFn = () => this.naechste();
    this.actions([['weiter', this.T().weiter, 'primary'], ['beenden', this.T().beenden]]);
    if (ok) { clearTimeout(this.timer); this.timer = setTimeout(() => { if (this.weiterFn && this.offen) this.weiter(); }, extra.length ? 1700 : 1000); }
  },
  weiter() { const f = this.weiterFn; this.weiterFn = null; clearTimeout(this.timer); if (f) f(); },
  ende() {
    const R = this.runde, T = this.T(); this.phase = 'ende'; this.weiterFn = null; this.kopf();
    const li = [];
    Object.keys(R.xp).forEach(art => { if (R.xp[art]) li.push(['xp', tx(T.xp, { monster: LS().monster(art).name, n: R.xp[art] })]); });
    (R.limit || []).forEach(art => li.push(['info', tx(T.xpLimit, { monster: LS().monster(art).name })]));
    R.level.forEach(([art, n]) => li.push(['lv', tx(T.level, { monster: LS().monster(art).name, n })]));
    R.kraft.forEach(nm => li.push(['kraft', tx(T.wortkraft, { monster: nm })]));
    if (LT.zielErreicht(K.heute())) li.push(['ziel', T.zielErreicht + ' ' + this.el.serie.textContent]);
    const q = R.antworten ? R.richtig / R.antworten : 0, Rr = 34, U = 2 * Math.PI * Rr;
    this.el.body.innerHTML = `<div class="dj2-ende"><div class="dj2-score"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${Rr}" class="bg"/><circle cx="40" cy="40" r="${Rr}" class="fg" stroke-dasharray="${(U * q).toFixed(1)} ${U.toFixed(1)}"/></svg><div><b>${R.richtig}<em>/${R.antworten}</em></b><small>${esc(T.richtigKurz || 'richtig')}</small></div></div>
      <div class="dj2-ende-t"><h3>${esc(R.zeitUm ? T.zeit : T.ende)}</h3><div class="dj2-stats"><span><b>${R.hoch}</b>${esc(T.boxHochKurz || 'Box höher')}</span><span><b>${Math.round(q * 100)} %</b>${esc(T.quoteKurz || 'Trefferquote')}</span></div>
      ${li.length ? `<ul class="dj-sum">${li.map(([k, l]) => `<li class="${k}"><i></i><span>${LX.richText(l)}</span></li>`).join('')}</ul>` : ''}</div></div>`;
    this.actions([['nochmal', T.nochmal, 'primary'], ['schliessen', T.schliessen]]);
    LX.UI.updateDojoBadge();
  },
  aktion(a) {
    if (a === 'los' || a === 'nochmal') this.los();
    else if (a === 'pruefen') this.pruefen();
    else if (a === 'bauPruefen' || a === 'bauZurueck') { if (LX.Fragetypen) LX.Fragetypen.dojoAktion(this, a); }   // 2.5
    else if (a === 'weiter') this.weiter();
    else if (a === 'beenden') { clearTimeout(this.timer); if (this.runde && this.runde.antworten) this.ende(); else this.close(); }
    else if (a === 'schliessen') this.close();
  }
};

/* ---------------- Wortnetz-Karte ---------------- */
const NK = LX.Netzkarte = {
  offen: false,
  init() {
    if (this.el) return;
    this.el = { root: $('netz'), titel: $('nzTitel'), sub: $('nzSub'), map: $('nzMap'), info: $('nzInfo'), leg: $('nzLeg') };
    this.el.root.addEventListener('click', e => {
      const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
      const nd = e.target.closest('[data-w]'); if (nd) { this.zeige(nd.dataset.w); return; }
      if (e.target.closest('[data-act]') || e.target === this.el.root) this.close();
    });
    window.addEventListener('resize', () => { if (this.offen) this.linien(); });
  },
  open(art) {
    this.init(); const m = LS().monster(art), T = C().netzKarte, G = C().gruppen; if (!m) return;
    const ws = LS().woerterImNetz(m.wortnetz), gr = []; ws.forEach(w => { let g = gr.find(x => x.id === w.gruppe); if (!g) gr.push(g = { id: w.gruppe, ws: [] }); g.ws.push(w); });
    const wk = LT.wortkraft(art), gef = ws.filter(w => LX.Sammlung.has(w.id)).length;
    this.el.titel.textContent = tx(T.titel, { monster: m.name });
    this.el.sub.textContent = tx(T.sub, { a: gef, b: ws.length, p: wk.p });
    const node = w => LX.Sammlung.has(w.id)
      ? `<button class="nd b${LT.box(w.id)}${LT.verblasst(w.id) ? ' fade' : ''}" data-w="${esc(w.id)}" aria-label="${esc(w.es)}"><i>${LT.box(w.id)}</i><span lang="es">${esc(w.es)}</span></button>`
      : `<span class="nd leer" aria-label="${esc(T.leer)}"><i></i>?</span>`;
    this.el.map.innerHTML = `<svg aria-hidden="true"></svg><div class="nz-hub"><canvas width="${LX.Art.MONSTER_GROESSE(art, 1)}" height="${LX.Art.MONSTER_GROESSE(art, 1)}"></canvas>${esc(m.name)}</div>
      <div class="nz-gruppen">${gr.map(g => `<div class="nz-gr"><span class="nz-gk">${esc(G[g.id] || g.id)}</span><div class="nz-nodes">${g.ws.map(node).join('')}</div></div>`).join('')}</div>`;
    const cv = this.el.map.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const st = (SP().team().filter(e => e.art === art).sort((a, b) => (b.stufe || 1) - (a.stufe || 1))[0] || {}).stufe || 1;
    const img = LX.Art.monsterBild(art, st, 0, false); cv.width = img.width; cv.height = img.height; g.drawImage(img, 0, 0);
    this.el.info.innerHTML = `<div class="t"><small>${esc(T.tippen)}</small></div>`;
    this.el.leg.textContent = T.legende;
    this.offen = true; this.el.root.hidden = false;
    requestAnimationFrame(() => this.linien());
  },
  // Verbindungslinien Monster → Gruppe (die Gruppen sind deckende Felder, Linien zu tieferen Gruppen laufen dahinter)
  linien() {
    const map = this.el.map, svg = map.querySelector('svg'), box = map.getBoundingClientRect(); if (!box.width) return;
    const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, t: r.top - box.top, b: r.bottom - box.top }; };
    const hub = mid(map.querySelector('.nz-hub')); let h = '';
    map.querySelectorAll('.nz-gr').forEach(gr => {
      const k = mid(gr.querySelector('.nz-gk'));
      h += `<path d="M${hub.x} ${hub.b} C ${hub.x} ${(hub.b + k.t) / 2}, ${k.x} ${(hub.b + k.t) / 2}, ${k.x} ${k.t}" fill="none" stroke="#17393f" stroke-width="3"/>`;
    });
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); svg.innerHTML = h;
  },
  zeige(id) {
    const w = LS().wort(id), T = C().netzKarte; if (!w) return;
    this.el.map.querySelectorAll('.nd.sel').forEach(n => n.classList.remove('sel'));
    const nd = this.el.map.querySelector(`[data-w="${id}"]`); if (nd) nd.classList.add('sel');
    const ue = LT.ueber(id), status = LT.verblasst(id) ? T.verblasst : ue >= 0 ? T.faellig : (-ue === 1 ? T.faelligIn1 : tx(T.faelligIn, { n: -ue }));
    this.el.info.innerHTML = `<div class="t"><b lang="es">${esc(w.es)}</b> = ${esc(w.de)}${w.hinweis ? `<small>${esc(w.hinweis)}</small>` : ''}<small>${esc(tx(T.box, { b: LT.box(id) }))} · ${esc(status)}</small></div>${LX.Speech.ok ? `<button class="speak" data-say="${esc(w.es)}" aria-label="Aussprache">${LX.UI.speakerSvg}</button>` : ''}`;
    LX.Speech.speak(w.es);
  },
  close() { if (!this.offen) return; this.offen = false; this.el.root.hidden = true; }
};

/* ---------------- Evolution (Animation, Merge-Rückfrage, Hinweis) ---------------- */
const EV = LX.Evo = {
  offen: false, gemeldet: {},
  silhouette(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); return c; },
  play(art, von, nach, done) {
    const T = C().monsterUi, name = LS().monster(art).name, cv = $('evoCv'), g = cv.getContext('2d'), ok = $('evoOk');
    const a = LX.Art.monsterBild(art, von, 0, false), b = LX.Art.monsterBild(art, nach, 0, false), sa = this.silhouette(a), sb = this.silhouette(b), N = 96;
    const draw = (img) => { g.clearRect(0, 0, N, N); g.imageSmoothingEnabled = false; g.drawImage(img, Math.round((N - img.width) / 2), N - img.height); };
    this.offen = true; $('evofx').hidden = false; ok.hidden = true; $('evoTxt').textContent = tx(T.evoText, { monster: name }); draw(a);
    const seq = [500, 320, 260, 220, 180, 150, 120, 100, 90, 80, 70, 60, 60, 60]; let i = 0;
    const step = () => {
      if (i < seq.length) { draw(i % 2 ? sb : sa); setTimeout(step, seq[i++]); return; }
      draw(b); cv.animate && cv.animate([{ filter: 'brightness(3)' }, { filter: 'brightness(1)' }], { duration: 500 });
      $('evoTxt').textContent = tx(T.evoFertig, { monster: name, n: nach }); ok.textContent = T.evoWeiter; ok.hidden = false; ok.focus();
      ok.onclick = () => { $('evofx').hidden = true; this.offen = false; ok.onclick = null; if (done) done(); };
    };
    setTimeout(step, 400);
  },
  // nach Kampf und Dojo: einmal melden, wenn eine Evolution möglich ist
  hinweis() {
    if (LX.UI.screen !== 'game') return;
    SP().team().forEach(e => { const st = LX.Monster.evoStatus(e.uid), k = e.uid + ':' + (e.stufe || 1);
      if (st.moeglich && !this.gemeldet[k]) { this.gemeldet[k] = true; LX.UI.toast(tx(C().monsterUi.evoMoeglich, { monster: LS().monster(e.art).name }), 5000); if (LX.UI.bumpMonBtn) LX.UI.bumpMonBtn(); } });
  },
  danach() { if (LX.Game) LX.Game.refreshBuddy(); if (LX.Sammelbuch) LX.Sammelbuch.render(); }
};

})();
