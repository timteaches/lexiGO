/* =====================================================================
   lexiGÓ 3.0 – A1 „Abrufen statt Wiedererkennen“: Schreibfragen im Kampf und im Dojo, dazu der Tipp-Knopf.
   - Nur bekannte Wörter (LX.Lernstand.kennt) kommen als Schreibfrage, unbekannte bleiben Auswahl.
   - Deutsch steht da, das spanische Wort wird getippt. Fehlende Akzente (á é í ó ú ñ ü) zählen als richtig, mit Hinweis.
     Der Artikel darf fehlen (Hinweis), ein falscher Artikel ist ein Fehler. Satzzeichen und Großschreibung sind egal.
   - Richtig geschrieben trifft stärker (v30.schreiben.schadenFaktor) und zählt im Lernstand doppelt.
   - Tipp (LX.Tipp): in Bosskämpfen bei jeder Aufgabe, sonst bei Schreibfragen und Puzzles. Höchstens einer je Aufgabe.
   Anteile: daten/v30.json → schreiben. Schalter #aus-schreiben.
   ===================================================================== */
(function () {
const V = LX.V30, B = LX.Battle, D = LX.Dojo, SP = () => LX.Spielstand; if (!V || !B) return;
const esc = V.esc, tx = V.tx;
const T = {
  kopf: 'Schreib-Angriff · Schreib das spanische Wort', dojoKopf: 'Schreiben: Deutsch → Spanisch',
  platz: 'auf Spanisch …', pruefen: 'Prüfen', tipp: 'Tipp', tippGenutzt: 'Tipp ✓',
  nomen: 'Nomen – am besten mit Artikel (el, la …)',
  akzent: 'Richtig! Achte auf die Schreibweise: [[{w}]].', ohneArtikel: 'Mit Artikel heißt es: [[{w}]].',
  falscherArtikel: 'Fast – aber der Artikel stimmt nicht: [[{w}]].', richtigStark: 'Geschrieben – das trifft stärker!',
  tippSchreib: 'Tipp: Es beginnt mit „{a}“ und hat {n} Zeichen.', tippAuswahl: 'Tipp: Zwei falsche Antworten sind weg.',
  tippPaar: 'Tipp: Ein Paar steht schon.', tippStein: 'Tipp: Der erste Stein liegt.', leer: 'Tippe zuerst etwas ein.'
};
LX.Schreiben = { T };
const C = () => Object.assign({ kampf: 0.35, dojo: 0.4, schadenFaktor: 1.25, tasten: ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'] }, V.cfg('schreiben'));
const an = () => V.an('schreiben');
const ART = /^(el|la|los|las)\s/i;
const istNomen = w => ART.test(V.sauber(w.es));
const kandidaten = ws => (ws || []).filter(w => w && LX.Lernstand.kennt(w.id) && V.schreibbar(w));

/* ---------- Eingabefeld (Kampf und Dojo) ---------- */
const feld = q => `<div class="sw-feld${q.erg ? (q.erg.ok ? ' ok' : ' no') : ''}">
  <input class="sw-in" type="text" lang="es" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"
    aria-label="Antwort auf Spanisch" placeholder="${esc(T.platz)}" value="${esc(q.eingabe || '')}"${q.erg ? ' disabled' : ''}>
  <div class="sw-tasten">${C().tasten.map(k => `<button class="sw-k" data-k="${esc(k)}" lang="es"${q.erg ? ' disabled' : ''}>${esc(k)}</button>`).join('')}</div>
  ${q.erg ? `<div class="sw-loes" lang="es">${esc(q.erg.loesung)}</div>` : q.tippText ? `<div class="sw-tipp">${esc(q.tippText)}</div>` : ''}</div>`;
const inputVon = q => q && q.el ? q.el.querySelector('.sw-in') : null;
const kb = an => { try { const K = LX.Game && LX.Game.game && LX.Game.game.input && LX.Game.game.input.keyboard; if (K) K.preventDefault = an; } catch (e) {} };
// Fokus nur mit Tastatur (auf Touch-Geräten öffnet erst das Antippen die Bildschirmtastatur)
const fokus = el => { if (el && !(LX.UI && LX.UI.isTouch)) setTimeout(() => { try { el.focus({ preventScroll: true }); } catch (e) {} }, 60); };
const baue = w => ({ kind: 'schreib', typ: 'schreib', w, show: w.de, ctx: istNomen(w) ? T.nomen : '', eingabe: '', loesung: '[[' + V.formen(w)[0] + ']] = ' + w.de });

/* ---------- Kampf ---------- */
LX.Schreiben.anteil = function (BB) { const c = C().kampf; return BB.v30SchreibAnteil != null ? BB.v30SchreibAnteil(c) : c; };
LX.Schreiben.kampf = function (BB, w) {
  const q = baue(w), e = BB.el; BB.cur = w; BB.last = w; BB.neuQ = q; BB.typ = 'schreib'; BB.opts = null;
  e.q.hidden = false; BB.setQs(T.kopf); e.qw.textContent = q.show; e.qw.lang = 'de'; e.qw.classList.toggle('ft-lang', String(q.show).length > 24);
  e.qc.textContent = q.ctx; e.speak.hidden = true; BB.phase = 'single';
  e.ans.className = 'ansgrid schreib'; e.ans.innerHTML = feld(q); q.el = e.ans;
  BB.actions([['swPruefen', T.pruefen, 'primary']].concat(BB.fluchtKnoepfe()));
  LX.Tipp.zeige(BB); fokus(inputVon(q));
};
const ergebnisText = (BB, r, w, ok, mitTipp) => {
  if (!ok) return BB.T('falsch', { antwort: '[[' + r.loesung + ']] = ' + w.de }) + (r.falscherArtikel ? ' ' + tx(T.falscherArtikel, { w: r.loesung }) : '');
  let t = r.akzent ? tx(T.akzent, { w: r.loesung }) : ''; if (r.ohneArtikel) t = (t + ' ' + tx(T.ohneArtikel, { w: r.loesung })).trim();
  if (!mitTipp && !t) t = T.richtigStark; return t;
};
LX.Schreiben.pruefeKampf = function (BB) {
  const q = BB.neuQ; if (!q || q.kind !== 'schreib' || BB.phase !== 'single') return;
  const inp = inputVon(q), val = inp ? inp.value : ''; if (!V.norm(val)) { BB.say(T.leer); return; }
  const w = q.w, r = V.vergleiche(val, w), ok = r.ok; q.eingabe = val; q.erg = r; if (inp) inp.blur(); kb(true);
  BB.phase = 'resolve'; q.el.innerHTML = feld(q); BB.actions(BB.fluchtKnoepfe());
  V.extraJetzt = { eingabe: val, akzent: r.akzent };
  SP().antwort(w.id, ok, 'schreib', BB.kontext());
  if (ok) BB.richtig++; else BB.wrongQ.push(w);
  const fk = BB.verblassFaktor([w]), vg = !ok && BB.fxRuf('vergeben', 1);
  let fb = ergebnisText(BB, r, w, ok, q.tipp); if (ok && fk < 1) fb = (fb + ' ' + BB.T('verblasst')).trim(); if (vg) fb = (fb + ' ' + BB.fx.vergebenText).trim();
  const K = BB.K(), staerke = ok ? K.einzelAufgabe * fk * (q.tipp ? 1 : C().schadenFaktor) : vg ? K.einzelAufgabe : 0;
  BB.resolveAttack(staerke, V.sauber(w.es), fb, ok || vg ? 1 : 0, 1);
};
// vor dem normalen Angriff: mit Anteil eine Schreibfrage (nicht beim Fangen, nicht in den ersten Kämpfen)
const attack = B.attack;
B.attack = function () {
  if (an() && !this.mcOnly && this.mode !== 'tutorial' && this.mode !== 'zaehmen') {
    const ws = kandidaten(this.pool);
    if (ws.length && Math.random() < LX.Schreiben.anteil(this)) {
      const w = (() => { const qi = this.wrongQ.findIndex(x => ws.includes(x) && x.id !== (this.last && this.last.id)); if (qi >= 0 && Math.random() < 0.5) return this.wrongQ.splice(qi, 1)[0];
        return LX.Lernstand.waehle(ws.filter(x => x.id !== (this.last && this.last.id))) || ws[0]; })();
      this.fleeBtn(); this.say(''); LX.Schreiben.kampf(this, w); return;
    }
  }
  return attack.apply(this, arguments);
};
const doAction = B.doAction;
B.doAction = function (a) {
  if (a === 'swPruefen') { LX.Schreiben.pruefeKampf(this); return; }
  if (a === 'tipp') { LX.Tipp.geben(this); return; }
  return doAction.apply(this, arguments);
};

/* ---------- Dojo ---------- */
if (D) {
  const naechste = D.naechste;
  D.naechste = function () {
    const R = this.runde, cfg = LX.Lernlogik.dojo; this.tippFuer = null; this.tippMarke = null;
    if (!R || !an() || R.i >= R.n || (Date.now() - R.t0 > cfg.minuten * 60000 && R.i > 0) || Math.random() >= C().dojo) return naechste.apply(this, arguments);
    const w = this.nimm(x => kandidaten([x]).length > 0); if (!w) return naechste.apply(this, arguments);
    R.i++; this.weiterFn = null; this.neuQ = null; LX.Schreiben.dojo(this, w);
  };
  LX.Schreiben.dojo = function (DD, w) {
    const q = baue(w); DD.cur = w; DD.typ = 'schreib'; DD.neuQ = q; DD.phase = 'single';
    DD.el.body.innerHTML = DD.kopfFrage(T.dojoKopf) + `<b lang="de">${esc(q.show)}</b>${q.ctx ? `<span class="ctx">${esc(q.ctx)}</span>` : ''}</div></div><div class="ansgrid schreib" id="djSchreib">${feld(q)}</div><p class="dj-fb"></p>`;
    q.el = DD.el.body.querySelector('#djSchreib');
    DD.actions([['swPruefen', T.pruefen, 'primary'], ['beenden', DD.T().beenden]]); LX.Tipp.zeige(DD); fokus(inputVon(q));
  };
  LX.Schreiben.pruefeDojo = function (DD) {
    const q = DD.neuQ; if (!q || q.kind !== 'schreib' || DD.phase !== 'single') return;
    const inp = inputVon(q), val = inp ? inp.value : ''; if (!V.norm(val)) { const fb = DD.el.body.querySelector('.dj-fb'); if (fb) fb.textContent = T.leer; return; }
    const w = q.w, r = V.vergleiche(val, w), ok = r.ok; q.eingabe = val; q.erg = r; if (inp) inp.blur(); kb(true);
    DD.phase = 'fb'; q.el.innerHTML = feld(q);
    V.extraJetzt = { eingabe: val, akzent: r.akzent };
    const zeilen = [DD.werte(w, ok, 'schreib')];
    const text = ok ? ((ergebnisText(B, r, w, ok, q.tipp) === T.richtigStark ? V.pick(DD.T().richtig) : ergebnisText(B, r, w, ok, q.tipp))) : tx(DD.T().falsch, { antwort: '[[' + r.loesung + ']] = ' + w.de }) + (r.falscherArtikel ? ' ' + tx(T.falscherArtikel, { w: r.loesung }) : '');
    DD.feedback(ok, text, zeilen);
  };
  const aktion = D.aktion;
  D.aktion = function (a) {
    if (a === 'swPruefen') { LX.Schreiben.pruefeDojo(this); return; }
    if (a === 'tipp') { LX.Tipp.geben(this); return; }
    return aktion.apply(this, arguments);
  };
}

/* ---------- Eingabe: Sondertasten, Enter, Phaser-Tastaturfang aus ---------- */
document.addEventListener('click', e => {
  const k = e.target.closest('button.sw-k'); if (!k || k.disabled) return;
  const f = k.closest('.sw-feld'), inp = f && f.querySelector('.sw-in'); if (!inp || inp.disabled) return;
  const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a;
  inp.value = inp.value.slice(0, a) + k.dataset.k + inp.value.slice(b); try { inp.setSelectionRange(a + 1, a + 1); } catch (x) {}
  if (!(LX.UI && LX.UI.isTouch)) inp.focus({ preventScroll: true });
});
document.addEventListener('click', e => { const t = e.target.closest('button.tipp-q'); if (t && !t.disabled && B.active) LX.Tipp.geben(B); });
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('sw-in')) kb(false); });
document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('sw-in')) kb(true); });
document.addEventListener('keydown', e => {
  const t = e.target; if (!(t && t.classList && t.classList.contains('sw-in'))) return;
  e.stopPropagation();   // Kampf- und Dojo-Tasten (1–4, E, Enter) gelten nicht im Eingabefeld
  if (e.key === 'Enter') { e.preventDefault(); if (B.active && B.neuQ && B.neuQ.kind === 'schreib') LX.Schreiben.pruefeKampf(B); else if (D && D.offen) LX.Schreiben.pruefeDojo(D); }
}, true);

/* =====================================================================
   Tipp (für Boss-Bonus „ohne Tipp“ wichtig): ctx = LX.Battle oder LX.Dojo
   ===================================================================== */
const TP = LX.Tipp = {
  frage(ctx) { return ctx.neuQ || null; },
  imKampf: ctx => ctx === B,
  erlaubt(ctx) {
    if (V.aus('30') || !V.geladen) return false;
    if (this.imKampf(ctx) && !(ctx.phase === 'single' || ctx.phase === 'catch' || ctx.phase === 'match')) return false;
    if (!this.imKampf(ctx) && !(ctx.phase === 'single' || ctx.phase === 'match')) return false;
    const q = this.frage(ctx), kind = q && q.kind;
    if (kind === 'schreib' || kind === 'satzbau' || kind === 'bau') return true;
    return this.imKampf(ctx) && !!ctx.boss;   // Bosskampf: jede Aufgabe
  },
  marke(ctx) { return ctx.neuQ || (ctx.phase === 'match' ? ctx.match : ctx.cur); },
  zeige(ctx) {
    // Kampf: kleiner Knopf oben rechts in der Aufgabe (die Knopfleiste bleibt wie bisher), Dojo: in der Knopfleiste
    const imK = this.imKampf(ctx), wo = imK ? ctx.el.q : ctx.el.act; if (!wo) return;
    let b = wo.querySelector(imK ? 'button.tipp-q' : 'button[data-a="tipp"]');
    if (!this.erlaubt(ctx)) { if (b && imK) b.hidden = true; return; }
    const dis = !!this.aktuellGenutzt(ctx);
    if (!b) { b = document.createElement('button'); b.dataset.a = 'tipp';
      if (imK) { b.className = 'tipp-q'; b.setAttribute('aria-label', 'Tipp'); wo.appendChild(b); }
      else { b.className = 'btn tipp-btn'; const p = wo.querySelector('button.primary'); wo.insertBefore(b, p ? p.nextSibling : wo.firstChild); } }
    b.hidden = false; b.textContent = dis ? T.tippGenutzt : T.tipp; b.disabled = dis;
  },
  aktuellGenutzt(ctx) { return !!ctx.tippMarke && ctx.tippMarke === this.marke(ctx); },
  geben(ctx) {
    if (!this.erlaubt(ctx) || this.aktuellGenutzt(ctx)) return;
    const q = this.frage(ctx), btns = [...ctx.el[this.imKampf(ctx) ? 'ans' : 'body'].querySelectorAll('button.ans[data-i]')];
    let text = '', ok = false;
    if (q && q.kind === 'schreib') {
      const f = V.formen(q.w)[0] || '', ohne = f.replace(/^(el|la|los|las)\s+/i, ''), art = f.length > ohne.length ? f.slice(0, f.length - ohne.length) : '';
      const inp = inputVon(q); if (inp) { inp.value = art + ohne.charAt(0); q.eingabe = inp.value; }
      q.tippText = tx(T.tippSchreib, { a: (art + ohne.charAt(0)), n: f.length }); const ex = q.el.querySelector('.sw-tipp, .sw-loes');
      if (ex) ex.remove(); q.el.querySelector('.sw-feld').insertAdjacentHTML('beforeend', `<div class="sw-tipp">${esc(q.tippText)}</div>`); fokus(inp); ok = true;
    } else if (q && (q.kind === 'bau' || q.kind === 'satzbau')) {
      ok = LX.Tipp.stein(ctx, q); text = T.tippStein;
    } else if (ctx.phase === 'match' && ctx.match) {
      const M = ctx.match, i = M.left.findIndex((w, k) => M.right[M.pairs[k]] !== w);
      if (i >= 0) { Object.keys(M.pairs).forEach(k => { if (M.pairs[k] === M.right.indexOf(M.left[i])) delete M.pairs[k]; }); M.pairs[i] = M.right.indexOf(M.left[i]); M.sel = null; ctx.renderMatch(); ok = true; text = T.tippPaar; }
    } else if (btns.length > 2) {
      const richtig = j => q && q.opts ? !!q.opts[j].ok : ctx.richtigIdx != null && !this.imKampf(ctx) ? j === ctx.richtigIdx : ctx.opts && ctx.cur ? ctx.opts[j].id === ctx.cur.id : false;
      V.shuffle(btns.map((b, j) => j).filter(j => !richtig(j) && !btns[j].disabled)).slice(0, 2).forEach(j => { btns[j].disabled = true; btns[j].classList.add('tipp-weg'); });
      ok = true; text = T.tippAuswahl;
    }
    if (!ok) return;
    if (q) q.tipp = true; ctx.tippMarke = this.marke(ctx); ctx.tippFuer = ctx.cur; ctx.hinweise = (ctx.hinweise || 0) + 1;
    if (text) { if (this.imKampf(ctx)) ctx.say(text); else { const fb = ctx.el.body.querySelector('.dj-fb'); if (fb) { fb.className = 'dj-fb'; fb.textContent = text; } } }
    this.zeige(ctx);
    if (this.nachTipp) this.nachTipp(ctx);
  },
  // nächsten richtigen Stein legen (Baukasten aus 2.5 und Satz-Puzzle aus 3.0)
  stein(ctx, q) {
    const ziel = q.teile; let k = 0; while (k < q.gelegt.length && q.steine[q.gelegt[k]].t === ziel[k]) k++;
    q.gelegt.length = k; if (k >= ziel.length) return false;
    const s = q.steine.findIndex((x, i) => x.t === ziel[k] && !q.gelegt.includes(i)); if (s < 0) return false;
    q.gelegt.push(s);
    if (q.kind === 'bau' && LX.Fragetypen) { const el = this.imKampf(ctx) ? ctx.el.ans : ctx.el.body.querySelector('#djBau'); LX.Fragetypen.renderBau(ctx, el, q); if (this.imKampf(ctx)) LX.Fragetypen.bauKnoepfe(ctx); else LX.Fragetypen.dojoBauKnoepfe(ctx); }
    if (q.kind === 'satzbau' && LX.Satz) LX.Satz.neuZeichnen(ctx, q);
    return true;
  }
};
// Tipp-Knopf nach jeder neuen Aufgabe und wenn die Knopfleiste neu gezeichnet wird
const nach = (obj, name) => { const o = obj[name]; if (!o) return; obj[name] = function () { const r = o.apply(this, arguments); V.sicher('Tipp-Knopf', () => TP.zeige(this === LX.Fragetypen ? arguments[0] : this)); return r; }; };
nach(B, 'askSingle'); nach(B, 'askMatch'); nach(B, 'actions');
if (LX.Fragetypen) { nach(LX.Fragetypen, 'kampfFrage'); const df = LX.Fragetypen.dojoFrage; LX.Fragetypen.dojoFrage = function (DD) { const r = df.apply(this, arguments); V.sicher('Tipp', () => TP.zeige(DD)); return r; };
  const dbk = LX.Fragetypen.dojoBauKnoepfe; LX.Fragetypen.dojoBauKnoepfe = function (DD) { const r = dbk.apply(this, arguments); V.sicher('Tipp', () => TP.zeige(DD)); return r; }; }
if (D) { nach(D, 'askSingle'); nach(D, 'askMatch'); const rm = D.renderMatch; D.renderMatch = function (res) { const r = rm.apply(this, arguments); if (!res) V.sicher('Tipp', () => TP.zeige(this)); return r; }; }
// neue Aufgabe = neuer Tipp erlaubt
const clearQ = B.clearQ; B.clearQ = function () { this.tippFuer = null; this.tippMarke = null; return clearQ.apply(this, arguments); };
if (D) { const as = D.askSingle; D.askSingle = function () { this.tippMarke = null; this.tippFuer = null; return as.apply(this, arguments); };
  const am = D.askMatch; D.askMatch = function () { this.tippMarke = null; this.tippFuer = null; return am.apply(this, arguments); }; }
// Antwort mit Tipp: im Lernstand nur einfach (Kern liest V.tippJetzt)
const antw = SP().antwort; SP().antwort = function (id) {
  const ctx = B.active ? B : D && D.offen ? D : null;
  V.tippJetzt = !!(ctx && ctx.tippFuer && ctx.tippFuer.id === id);
  try { return antw.apply(this, arguments); } finally { V.tippJetzt = false; }
};
const open = B.open; B.open = function () { this.hinweise = 0; this.tippFuer = null; this.tippMarke = null; return open.apply(this, arguments); };
})();
