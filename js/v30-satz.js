/* =====================================================================
   lexiGÓ 3.0 – A5 „Wörter im Satz“
   - Lückensatz aus den Gesprächen (dialogluecke): eine Zeile aus einem schon geführten Gespräch, ein Wort fehlt.
     Wer hat es gesagt, steht dabei. Auswahl aus 4 Wörtern desselben Wortnetzes.
   - Satzbau-Puzzle (satzbau): ein eigener einfacher Satz (daten/saetze.json) liegt in Wörtern durcheinander und wird
     der Reihe nach angetippt. Deutsch steht als Hilfe darüber. Nach einem Fehler wird die richtige Lösung gezeigt.
   - Kommt im Kampf (Anteil v30.satz.kampf) und im Dojo (v30.satz.dojo); Rocíos Satz-Angriff (js/v30-boss.js) nutzt es auch.
   Schalter #aus-satz.
   ===================================================================== */
(function () {
const V = LX.V30, B = LX.Battle, D = LX.Dojo, SP = () => LX.Spielstand, LS = () => LX.Lernstoff; if (!V || !B) return;
const esc = V.esc, tx = V.tx;
const T = {
  kopfBau: 'Satz-Angriff · Bau den Satz', kopfLuecke: 'Satz-Angriff · Welches Wort fehlt im Gespräch?',
  dojoBau: 'Satzbau: Leg die Wörter in die richtige Reihenfolge', dojoLuecke: 'Lückensatz aus einem Gespräch',
  hilfeBau: 'Tippe die Wörter der Reihe nach an.', wer: 'sagt {wer}', pruefen: 'Prüfen', zurueck: '← Zurück',
  richtigBau: '¡Perfecto! Der Satz stimmt.', falschBau: 'Nicht ganz. So heißt der Satz: [[{s}]]', falschLuecke: 'Richtig wäre: [[{w}]]. Der Satz: {satz}'
};
LX.Satz = { T };
const C = () => Object.assign({ kampf: 0.12, dojo: 0.2, schadenFaktor: 1.25, maxSteine: 8 }, V.cfg('satz'));
const an = () => V.an('satz');
const has = id => LX.Sammlung && LX.Sammlung.has(id);
const ART = /^(el|la|los|las|un|una)\s+/i;

/* ---------- Kandidaten ---------- */
LX.Satz.saetze = function () { return (V.saetze || []).filter(s => has(s.wort) && LS().wort(s.wort) && s.es.split(/\s+/).length <= C().maxSteine); };
// Zeilen aus geführten Gesprächen mit einem entdeckten Wort {{w_…}} (ohne |Text-Zusatz), höchstens 140 Zeichen
LX.Satz.zeilen = function () {
  const Dl = LX.Dialoge || {}, out = [], d = SP().daten || {};
  Object.keys(Dl).forEach(id => {
    if (!(d.dialoge && d.dialoge[id] && d.dialoge[id].fertig)) return;
    const z = (Dl[id].zeilen || []).concat(Dl[id].danach || []);
    z.forEach(l => { const t = String(l.text || ''); if (t.length > 140) return;
      const re = /\{\{(w_\w+)(:k)?\}\}/g; let m; while ((m = re.exec(t))) { if (has(m[1]) && LS().wort(m[1])) out.push({ dlg: id, wer: l.wer, text: t, wort: m[1], at: m.index, len: m[0].length }); } });
  });
  return out;
};
const sprecher = wer => { if (!wer || wer === 'erzaehler') return ''; const C2 = LX.Content || {}, n = (C2.namen || {})[wer]; if (n) return n;
  const alle = []; Object.values(C2.gebiete || {}).concat(Object.values(C2.rooms || {})).forEach(g => (g.npcs || []).forEach(x => alle.push(x)));
  const f = alle.find(x => x.id === wer); return f ? LX.Text.fmt(f.name) : wer === 'pedro' || wer === 'sofia' || wer === 'ich' ? LX.State.name : ''; };
// sichtbare Form eines Worts an einer Stelle im Text (z. B. ohne Artikel nach „die“)
const form = (vor, id, k) => { const h = LX.richText(vor + '{{' + id + (k || '') + '}}'), m = /<em class="es">([^<]*)<\/em>\s*$/.exec(h); return m ? m[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') : V.sauber(LS().wort(id).es); };

/* ---------- Aufgaben bauen ---------- */
LX.Satz.puzzle = function (s) {
  const teile = s.es.split(/\s+/); let steine; let n = 0;
  do { steine = V.shuffle(teile.map((t, i) => ({ t, i }))); n++; } while (n < 8 && steine.every((x, i) => x.t === teile[i]));
  return { kind: 'satzbau', typ: 'satzbau', w: LS().wort(s.wort), satz: s, show: s.de, lang: 'de', teile, steine, gelegt: [], loesung: '[[' + s.es + ']]' };
};
LX.Satz.luecke = function (z, n) {
  const w = LS().wort(z.wort), vor = z.text.slice(0, z.at), k = /:k\}\}$/.test(z.text.slice(z.at, z.at + z.len)) ? ':k' : '';
  const richtig = form(vor, z.wort, k), ohneArt = ART.test(V.sauber(w.es)) && !ART.test(richtig);
  const anders = x => { let f = V.sauber(x.es).replace(/\s*\/.*$/, ''); if (ohneArt) f = f.replace(ART, ''); if (k) f = f.charAt(0).toLowerCase() + f.slice(1); return f; };
  const netz = LS().woerterImNetz(w.wortnetz).filter(x => x.id !== w.id), bekannt = netz.filter(x => has(x.id));
  const seen = new Set([richtig.toLowerCase()]), falsche = [];
  V.shuffle(bekannt).concat(V.shuffle(netz)).forEach(x => { const f = anders(x); if (falsche.length < (n || 4) - 1 && f && !/[…=]/.test(f) && !seen.has(f.toLowerCase())) { seen.add(f.toLowerCase()); falsche.push(f); } });
  const html = LX.richText(z.text.slice(0, z.at) + '\u0002' + z.text.slice(z.at + z.len)).replace('\u0002', '<b class="sl-luecke">_____</b>');
  const voll = LX.richText(z.text);
  return { kind: 'dialogluecke', typ: 'dialogluecke', w, html, voll, wer: sprecher(z.wer), opts: V.shuffle([{ t: richtig, ok: true }].concat(falsche.map(t => ({ t, ok: false })))), loesung: '[[' + richtig + ']]', richtig };
};
// eine Satz-Aufgabe: abwechselnd Puzzle und Lückensatz, je nachdem, was es gibt
LX.Satz.neu = function (nurPuzzle) {
  const ps = this.saetze(), zs = nurPuzzle ? [] : this.zeilen();
  const nimmPuzzle = ps.length && (!zs.length || (this._wechsel = !this._wechsel));
  if (nimmPuzzle) { const s = LX.Lernstand.waehle(ps.map(x => Object.assign({ id: x.wort }, { _s: x })))._s; return this.puzzle(s); }
  if (zs.length) return this.luecke(V.pick(zs), 4);
  return null;
};

/* ---------- Darstellung (Kampf und Dojo) ---------- */
const puzzleHtml = (q, res) => {
  const slots = q.teile.map((t, i) => { const k = q.gelegt[i]; return k != null ? `<button class="ft-g sl-g" data-satzweg="${i}"${res != null ? ' disabled' : ''}>${esc(q.steine[k].t)}</button>` : '<i class="ft-l sl-l">…</i>'; }).join('');
  return `<div class="ft-zeile sl-zeile" lang="es"><span class="ft-slots">${slots}</span></div>`
    + `<div class="ft-steine">${q.steine.map((s, k) => `<button class="ft-s sl-s" data-satz="${k}" lang="es"${q.gelegt.includes(k) || res != null ? ' disabled' : ''}>${esc(s.t)}</button>`).join('')}</div>`
    + (res === false ? `<div class="ft-loes" lang="es">${esc(q.satz.es)}</div>` : '');
};
const lueckeHtml = (q, gewaehlt) => q.opts.map((o, i) => `<button class="ans sl-o${gewaehlt != null ? (o.ok ? ' right' : i === gewaehlt ? ' wrong' : '') : ''}" data-sl="${i}" lang="es"${gewaehlt != null ? ' disabled' : ''}>${esc(o.t)}</button>`).join('');
const ziel = ctx => ctx === B ? ctx.el.ans : ctx.el.body.querySelector('#djSatz');
LX.Satz.neuZeichnen = function (ctx, q, res) {
  const el = ziel(ctx); if (!el || !q) return;
  if (q.kind === 'satzbau') { el.className = 'ansgrid bau satz' + (res === true ? ' ok' : res === false ? ' no' : ''); el.innerHTML = puzzleHtml(q, res); if (res == null) this.knoepfe(ctx, q); }
};
LX.Satz.knoepfe = function (ctx, q) {
  const voll = q.gelegt.length === q.teile.length, fl = ctx === B ? ctx.fluchtKnoepfe() : [['beenden', ctx.T().beenden]];
  ctx.actions([['satzPruefen', T.pruefen, 'primary', !voll]].concat(ctx === B ? [] : [['satzZurueck', T.zurueck, '', !q.gelegt.length]]).concat(q.parade ? [] : fl));
  LX.Tipp.zeige(ctx);
};
// Kampf: q darstellen; fertig(ok) ersetzt die normale Auswertung (Rocíos Satz-Angriff)
LX.Satz.kampf = function (BB, q, fertig) {
  const e = BB.el; BB.cur = q.w; BB.last = q.w; BB.neuQ = q; BB.typ = q.typ; BB.opts = null; q.fertig = fertig || null;
  e.q.hidden = false; e.speak.hidden = true; BB.phase = 'single';
  if (q.kind === 'satzbau') {
    BB.setQs(q.kopf || T.kopfBau); e.qw.textContent = q.show; e.qw.lang = 'de'; e.qw.classList.toggle('ft-lang', q.show.length > 24); e.qc.textContent = T.hilfeBau;
    this.neuZeichnen(BB, q);
  } else {
    BB.setQs(q.kopf || T.kopfLuecke); e.qw.innerHTML = q.html; e.qw.lang = 'de'; e.qw.classList.add('ft-lang', 'sl-text'); e.qc.textContent = q.wer ? '— ' + q.wer : '';
    e.ans.className = 'ansgrid sl-wahl'; e.ans.innerHTML = lueckeHtml(q);
    BB.actions(q.parade ? [] : BB.fluchtKnoepfe()); LX.Tipp.zeige(BB);
  }
};
LX.Satz.ergebnisKampf = function (BB, ok) {
  const q = BB.neuQ, w = q.w; BB.phase = 'resolve';
  SP().antwort(w.id, ok, q.typ, BB.kontext());
  if (q.fertig) { q.fertig(ok, q); return; }
  if (ok) BB.richtig++; else BB.wrongQ.push(w);
  const fk = BB.verblassFaktor([w]), vg = !ok && BB.fxRuf('vergeben', 1);
  let fb = ok ? (q.kind === 'satzbau' ? T.richtigBau : '') : this.falschText(q); if (vg) fb = (fb + ' ' + BB.fx.vergebenText).trim();
  const K = BB.K(), staerke = ok ? K.einzelAufgabe * fk * (q.tipp ? 1 : C().schadenFaktor) : vg ? K.einzelAufgabe : 0;
  BB.resolveAttack(staerke, q.kind === 'satzbau' ? q.satz.es.split(/\s+/)[0].replace(/[¿¡,.!?]/g, '') : q.richtig, fb, ok || vg ? 1 : 0, 1);
};
LX.Satz.falschText = q => q.kind === 'satzbau' ? tx(T.falschBau, { s: q.satz.es }) : tx(T.falschLuecke, { w: q.richtig, satz: q.voll.replace(/<[^>]+>/g, '') });
LX.Satz.pruefe = function (ctx) {
  const q = ctx.neuQ; if (!q || q.kind !== 'satzbau' || ctx.phase !== 'single' || q.gelegt.length < q.teile.length) return;
  const ok = q.gelegt.map(k => q.steine[k].t).join(' ') === q.teile.join(' ');
  this.neuZeichnen(ctx, q, ok); if (LX.Speech) LX.Speech.speak(q.satz.es);
  if (ctx === B) { ctx.phase = 'resolve'; ctx.actions(q.parade ? [] : ctx.fluchtKnoepfe()); this.ergebnisKampf(ctx, ok); }
  else { ctx.phase = 'fb'; ctx.feedback(ok, ok ? T.richtigBau : this.falschText(q), [ctx.werte(q.w, ok, 'satzbau')]); }
};
LX.Satz.waehle = function (ctx, i) {
  const q = ctx.neuQ; if (!q || q.kind !== 'dialogluecke' || ctx.phase !== 'single') return;
  const ok = !!q.opts[i].ok, el = ziel(ctx); el.innerHTML = lueckeHtml(q, i);
  if (ctx === B) { ctx.phase = 'resolve'; ctx.actions(q.parade ? [] : ctx.fluchtKnoepfe()); ctx.el.qw.innerHTML = q.voll; this.ergebnisKampf(ctx, ok); }
  else { ctx.phase = 'fb'; const b = ctx.el.body.querySelector('.sl-text'); if (b) b.innerHTML = q.voll; ctx.feedback(ok, ok ? V.pick(ctx.T().richtig) : this.falschText(q), [ctx.werte(q.w, ok, 'dialogluecke')]); }
};
// für Tests: richtige Lösung legen und prüfen
LX.Satz.loese = function (ctx) { const q = ctx.neuQ; if (!q) return; if (q.kind === 'satzbau') { q.gelegt = []; q.teile.forEach(t => q.gelegt.push(q.steine.findIndex((s, j) => s.t === t && !q.gelegt.includes(j)))); this.pruefe(ctx); } else this.waehle(ctx, q.opts.findIndex(o => o.ok)); };

/* ---------- Kampf: vor Schreib- und normalen Fragen mit Anteil ---------- */
const attack = B.attack;
B.attack = function () {
  if (an() && !this.mcOnly && this.mode !== 'tutorial' && this.mode !== 'zaehmen' && Math.random() < C().kampf) {
    const q = V.sicher('Satz', () => LX.Satz.neu(), null);
    if (q) { this.fleeBtn(); this.say(''); LX.Satz.kampf(this, q); return; }
  }
  return attack.apply(this, arguments);
};
const doAction = B.doAction;
B.doAction = function (a) {
  if (a === 'satzPruefen') { LX.Satz.pruefe(this); return; }
  if (a === 'satzZurueck') { const q = this.neuQ; if (q && q.kind === 'satzbau' && this.phase === 'single') { q.gelegt.pop(); LX.Satz.neuZeichnen(this, q); } return; }
  return doAction.apply(this, arguments);
};
const clearQ = B.clearQ; B.clearQ = function () { if (this.el && this.el.qw) this.el.qw.classList.remove('sl-text'); return clearQ.apply(this, arguments); };

/* ---------- Dojo ---------- */
if (D) {
  const naechste = D.naechste;
  D.naechste = function () {
    const R = this.runde, cfg = LX.Lernlogik.dojo;
    if (!R || !an() || R.i >= R.n || (Date.now() - R.t0 > cfg.minuten * 60000 && R.i > 0) || Math.random() >= C().dojo) return naechste.apply(this, arguments);
    const q = V.sicher('Satz', () => LX.Satz.neu(), null); if (!q) return naechste.apply(this, arguments);
    R.i++; this.weiterFn = null; this.tippMarke = null; this.tippFuer = null; LX.Satz.dojo(this, q);
  };
  LX.Satz.dojo = function (DD, q) {
    DD.cur = q.w; DD.typ = q.typ; DD.neuQ = q; DD.phase = 'single';
    if (q.kind === 'satzbau') {
      DD.el.body.innerHTML = DD.kopfFrage(T.dojoBau) + `<b lang="de">${esc(q.show)}</b><span class="ctx">${esc(T.hilfeBau)}</span></div></div><div class="ansgrid bau satz" id="djSatz"></div><p class="dj-fb"></p>`;
      this.neuZeichnen(DD, q);
    } else {
      DD.el.body.innerHTML = DD.kopfFrage(T.dojoLuecke) + `<b class="sl-text ft-lang" lang="de">${q.html}</b>${q.wer ? `<span class="ctx">— ${esc(q.wer)}</span>` : ''}</div></div><div class="ansgrid sl-wahl" id="djSatz">${lueckeHtml(q)}</div><p class="dj-fb"></p>`;
      DD.actions([['beenden', DD.T().beenden]]); LX.Tipp.zeige(DD);
    }
  };
  const aktion = D.aktion;
  D.aktion = function (a) {
    if (a === 'satzPruefen') { LX.Satz.pruefe(this); return; }
    if (a === 'satzZurueck') { const q = this.neuQ; if (q && q.kind === 'satzbau' && this.phase === 'single') { q.gelegt.pop(); LX.Satz.neuZeichnen(this, q); } return; }
    return aktion.apply(this, arguments);
  };
}

/* ---------- Tippen auf Steine und Antworten ---------- */
document.addEventListener('click', e => {
  const s = e.target.closest('button[data-satz], button[data-satzweg], button[data-sl]'); if (!s || s.disabled) return;
  const ctx = s.closest('#btAns') ? B : D; if (!ctx || !ctx.neuQ || ctx.phase !== 'single') return;
  const q = ctx.neuQ;
  if (s.dataset.sl != null) { LX.Satz.waehle(ctx, +s.dataset.sl); return; }
  if (q.kind !== 'satzbau') return;
  if (s.dataset.satz != null) { const k = +s.dataset.satz; if (!q.gelegt.includes(k) && q.gelegt.length < q.teile.length) { q.gelegt.push(k); if (LX.Speech) LX.Speech.speak(q.steine[k].t); } }
  else q.gelegt.splice(+s.dataset.satzweg, 1);
  LX.Satz.neuZeichnen(ctx, q);
});
// Tipp bei Lückensätzen: zwei falsche Wörter weg (wie bei der Auswahl)
const geben = LX.Tipp.geben;
LX.Tipp.geben = function (ctx) {
  const q = ctx.neuQ;
  if (q && q.kind === 'dialogluecke' && this.erlaubt(ctx) && !this.aktuellGenutzt(ctx)) {
    const el = ziel(ctx), btns = [...el.querySelectorAll('button[data-sl]')];
    V.shuffle(btns.map((b, j) => j).filter(j => !q.opts[j].ok)).slice(0, 2).forEach(j => { btns[j].disabled = true; btns[j].classList.add('tipp-weg'); });
    q.tipp = true; ctx.tippMarke = q; ctx.tippFuer = ctx.cur; ctx.hinweise = (ctx.hinweise || 0) + 1; this.zeige(ctx); if (this.nachTipp) this.nachTipp(ctx); return;
  }
  return geben.apply(this, arguments);
};
})();
