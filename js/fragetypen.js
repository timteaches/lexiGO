/* lexiGÓ – Welt 1 · 2.5 · Neue Fragetypen für Wörter aus Unidad 2
   ------------------------------------------------------------------
   Typen (gemeinsam festgelegt):
     luecke    Lückensatz – das passende Wort im spanischen Satz (Artikel und Form passen zur Lücke)
     de_es     Umgekehrt – deutsches Wort, das spanische wählen
     raetsel   Rätsel – eine deutsche Beschreibung, das spanische Wort wählen
     baukasten Wortbaukasten – das Wort aus Buchstaben (kurze Wörter) oder Silben (lange Wörter) legen
     verbform  Verbform – die richtige Präsensform (nur Verben und Formen aus Unidad 2)
   Gleicher Schaden wie jede Einzelaufgabe. Im Kampf, beim Fangen und im Dojo zufällig gemischt.
   DATEN   lernstoff-u2.json (raetsel, konj, konjVon, lueckeLoesung, lueckeOptionen), lernlogik.json → fragetypen
   TEXTE   STD unten, überschreibbar über LX.Content.fragetypen */
(function () {
  'use strict';
  const LX = window.LX = window.LX || {};
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const STD = {
    kopf: {
      luecke: 'Wort-Angriff · Welches Wort passt in die Lücke?', de_es: 'Wort-Angriff · Wie heißt das auf Spanisch?',
      raetsel: 'Wort-Rätsel · Welches Wort ist gemeint?', baukasten: 'Wortbaukasten · Lege das spanische Wort',
      verbform: 'Verbform · Welche Form passt?'
    },
    fangKopf: 'Fangen · {i} von {n}',
    dojo: { luecke: 'Lückensatz', de_es: 'Umgekehrt: Deutsch → Spanisch', raetsel: 'Rätsel', baukasten: 'Wortbaukasten', verbform: 'Verbform' },
    bauBuchstaben: 'Tippe die Buchstaben der Reihe nach.', bauSilben: 'Tippe die Silben der Reihe nach. Eine Silbe gehört nicht dazu.',
    btnPruefen: 'Prüfen', btnZurueck: '← Zurück',
    personen: ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'],
    personenDe: ['ich', 'du', 'er / sie', 'wir', 'ihr', 'sie'],
    tipp: 'Neu in Unidad 2: Mal fehlt ein Wort im Satz, mal ist es ein Rätsel, mal baust du das Wort selbst – oder du suchst die richtige Verbform.'
  };
  const T = () => Object.assign({}, STD, (LX.Content && LX.Content.fragetypen) || {});
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);
  const cfg = () => Object.assign({ typen: ['luecke', 'de_es', 'raetsel', 'baukasten', 'verbform'], kampfU2: 0.9, kampfMisch: 0.5, fang: 0.5, dojo: 0.6, kurzBis: 6, ablenkSilben: 1, maxLaenge: 14 }, (LX.Lernlogik && LX.Lernlogik.fragetypen) || {});
  const LS = () => LX.Lernstoff;
  const has = id => LX.Sammlung && LX.Sammlung.has(id);

  /* ---------- Hilfen für Wortformen ---------- */
  const ART = /^(el|la|los|las)\s+/i;
  // „la habitación (Pl. …)“ → „la habitación“, „comer algo“ → „comer“, „después de + sust.“ → „después de“
  const sauber = es => String(es).replace(/\s*\([^)]*\)/g, '').replace(/\s*\+\s*(sust|Satz)\.?/gi, '').replace(/\s+algo\b/g, '').replace(/\s+/g, ' ').trim();
  const ohneZeichen = s => s.replace(/[¿?¡!]/g, '').trim();
  const ohneArtikel = s => s.replace(ART, '');
  const unbestimmt = s => s.replace(/^el\s+/i, 'un ').replace(/^la\s+/i, 'una ').replace(/^los\s+/i, 'unos ').replace(/^las\s+/i, 'unas ');
  const istNomen = w => ART.test(sauber(w.es));
  const istVerb = w => /^(verb|verben_er|verben_ir)$/.test(w.gruppe || '');
  const art = w => { const m = ART.exec(sauber(w.es)); return m ? m[1].toLowerCase() : ''; };
  // Wortart grob: Nomen / Verb / Rest – Ablenker kommen aus derselben Art
  const klasse = w => istNomen(w) ? 'n' : (istVerb(w) || /^(tomar|preguntar)/.test(sauber(w.es))) ? 'v' : 'r';

  const API = LX.Fragetypen = {
    T, cfg, sauber,
    istU2(w) { if (!w) return false; if (w._u2 != null) return w._u2; const a = LS().abschnittVonWort(w.id); return (w._u2 = !!(a && a.einheit === 'b1_u2')); },
    istU2Monster(art) { const m = LS().monster(art), n = m && LS().netz(m.wortnetz), a = n && n.abschnitte && LS().abschnitt(n.abschnitte[0]); return !!(a && a.einheit === 'b1_u2'); },
    alleU2() { return this._alle || (this._alle = LS().raw.woerter.filter(w => this.istU2(w))); },
    konj(w) { if (w.konj) return w.konj; const v = w.konjVon && LS().wort(w.konjVon); return v && v.konj || null; },

    /* ---------- Eignung eines Worts für einen Typ ---------- */
    geeignet(typ, w) {
      if (!w || !this.istU2(w)) return false;
      if (typ === 'luecke') return !!w.luecke;
      if (typ === 'raetsel') return !!w.raetsel;
      if (typ === 'verbform') return !!this.konj(w);
      if (typ === 'baukasten') { const z = this.bauZiel(w); return !!z && z.wort.length >= 4 && z.wort.length <= cfg().maxLaenge; }
      return typ === 'de_es';
    },
    // Ziel für den Baukasten: ein einzelnes Wort ohne Zeichen, der Artikel steht fest davor
    bauZiel(w) {
      const s = ohneZeichen(sauber(w.es)), a = (ART.exec(s) || [])[1] || '', wort = ohneArtikel(s);
      if (!/^[a-záéíóúñü]+$/i.test(wort)) return null;
      return { art: a, wort: wort.toLowerCase() };
    },

    /* ---------- Ablenker: bekannte U2-Wörter derselben Art, sonst alle U2-Wörter ---------- */
    ablenker(w, n, filter) {
      const k = klasse(w), alle = this.alleU2().filter(x => x.id !== w.id && !(LX.gleichBedeutend && LX.gleichBedeutend(w, x)) && (!filter || filter(x)));
      const reihen = [alle.filter(x => has(x.id) && klasse(x) === k && x.gruppe !== w.gruppe), alle.filter(x => has(x.id) && klasse(x) === k), alle.filter(x => klasse(x) === k), alle];
      const out = [], seen = new Set();
      reihen.forEach(r => shuffle(r).forEach(x => { if (out.length < n && !seen.has(x.id)) { seen.add(x.id); out.push(x); } }));
      return out;
    },

    /* ---------- Frage bauen: { typ, w, show, lang, ctx, opts:[{t, ok}] } oder Baukasten { kind:'bau', … } ---------- */
    bauen(typ, w, n) {
      n = n || 4; const q = { typ, w, lang: 'es', ctx: '', loesung: '[[' + sauber(w.es) + ']] = ' + w.de };
      const mc = (richtig, falsche) => { const seen = new Set([richtig.toLowerCase()]), f = falsche.filter(t => t && !/[,…=]/.test(t) && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())).slice(0, n - 1);
        q.opts = shuffle([{ t: richtig, ok: true }].concat(f.map(t => ({ t, ok: false })))); return q; };
      if (typ === 'luecke') {
        const satz = w.luecke, vor = (/(\S+)\s+___/.exec(satz) || [])[1] || '', K = this.konj(w);
        q.show = satz.replace(/___/g, '_____'); q.ctx = w.kontext || '';
        if (w.lueckeOptionen) { q.loesung = '[[' + satz.replace('___', w.lueckeLoesung) + ']]'; return mc(w.lueckeLoesung, w.lueckeOptionen.filter(t => t !== w.lueckeLoesung)); }
        if (w.lueckeLoesung && K && K.es.includes(w.lueckeLoesung)) {   // Verb in gebeugter Form: andere Formen desselben Verbs
          q.loesung = '[[' + satz.replace('___', w.lueckeLoesung) + ']]'; return mc(w.lueckeLoesung, shuffle(K.es.filter(t => t !== w.lueckeLoesung)));
        }
        // Artikel passend zur Lücke: nach Begleiter ohne Artikel, bei „un …“-Lösung unbestimmt, sonst wie im Wort
        const begleiter = /^(el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|del|al|este|esta)$/i.test(vor), LL = w.lueckeLoesung || '';
        let form = x => ohneZeichen(sauber(x.es));
        if (begleiter || (LL && istNomen(w) && !ART.test(LL) && !/^un/.test(LL))) form = x => ohneArtikel(ohneZeichen(sauber(x.es)));
        else if (/^una?\s/.test(LL)) form = x => unbestimmt(ohneZeichen(sauber(x.es)));
        const gross = /^\s*[¿¡]?___/.test(satz), G = t => gross ? t.charAt(0).toUpperCase() + t.slice(1) : t;
        const richtig = LL || form(w);
        q.loesung = '[[' + satz.replace('___', G(richtig)) + ']]';
        if (klasse(w) !== 'n') q.ctx = w.de;   // Verben und kleine Wörter passen oft mehrdeutig: Bedeutung als Hilfe
        const ab = this.ablenker(w, n + 2, istNomen(w) ? (x => istNomen(x)) : (x => klasse(x) === klasse(w)));
        const r = mc(G(richtig), ab.map(x => G(form(x))));
        return r;
      }
      if (typ === 'raetsel') { q.show = w.raetsel; q.lang = 'de'; return mc(sauber(w.es), this.ablenker(w, n + 2).map(x => sauber(x.es))); }
      if (typ === 'de_es') { q.show = w.de; q.lang = 'de'; return mc(sauber(w.es), this.ablenker(w, n + 2).map(x => sauber(x.es))); }
      if (typ === 'verbform') {
        const K = this.konj(w), p = Math.floor(Math.random() * 6), t = T(), inf = w.konjVon ? sauber(LS().wort(w.konjVon).es) : sauber(w.es);
        q.show = t.personen[p] + ' _____'; q.ctx = t.personenDe[p] + ' ' + K.de[p] + ' · ' + inf;
        q.loesung = '[[' + t.personen[p].split(' / ')[0] + ' ' + K.es[p] + ']] = ' + t.personenDe[p].split(' / ')[0] + ' ' + K.de[p];
        return mc(K.es[p], shuffle(K.es.filter((f, i) => i !== p && f !== K.es[p])));
      }
      if (typ === 'baukasten') {
        const z = this.bauZiel(w), C = cfg(), kurz = z.wort.length <= C.kurzBis;
        let teile = kurz ? z.wort.split('') : API.silben(z.wort);
        if (!kurz && teile.length < 2) teile = z.wort.split('');
        let extra = [];
        if (!kurz) { const fremd = shuffle(this.alleU2().filter(x => x.id !== w.id).map(x => this.bauZiel(x)).filter(Boolean)).flatMap(x => API.silben(x.wort)); extra = fremd.filter(s => s.length >= 2 && !teile.includes(s)).slice(0, C.ablenkSilben); }
        Object.assign(q, { kind: 'bau', kurz, show: w.de, lang: 'de', ziel: z.wort, art: z.art, teile, steine: shuffle(teile.concat(extra).map((t, i) => ({ t, i }))), gelegt: [] });
        q.ctx = kurz ? T().bauBuchstaben : T().bauSilben;
        return q;
      }
      return null;
    },

    // Spanische Silbentrennung (einfach): Konsonantengruppen bl, br, cl, cr, dr, fl, fr, gl, gr, pl, pr, tr, ch, ll, rr bleiben zusammen
    silben(wort) {
      const V = 'aeiouáéíóúü', stark = 'aeoáéíóú', w = wort.toLowerCase(), isV = c => V.includes(c);
      const paar = /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|tr|ch|ll|rr)$/;
      const out = []; let cur = '', i = 0;
      // in Kerne (Vokalgruppen) und Konsonantenketten zerlegen
      const teile = []; while (i < w.length) { let j = i; const v = isV(w[i]); while (j < w.length && isV(w[j]) === v) j++; teile.push({ v, s: w.slice(i, j) }); i = j; }
      // Vokalgruppen mit zwei starken Vokalen trennen (Hiatus)
      const kerne = []; teile.forEach(t => { if (!t.v) { kerne.push(t); return; } let s = ''; for (const c of t.s) { if (s && stark.includes(c) && stark.includes(s[s.length - 1])) { kerne.push({ v: true, s }); kerne.push({ v: false, s: '' }); s = c; } else s += c; } kerne.push({ v: true, s }); });
      kerne.forEach((t, k) => {
        if (t.v) { cur += t.s; return; }
        const naechsterV = kerne.slice(k + 1).some(x => x.v), hatV = /[aeiouáéíóúü]/.test(cur);
        if (!hatV || !naechsterV) { cur += t.s; return; }
        const c = t.s; let links = '', rechts = c;
        if (c.length === 2) { if (!paar.test(c)) { links = c[0]; rechts = c[1]; } }
        else if (c.length === 3) { if (paar.test(c.slice(1))) { links = c[0]; rechts = c.slice(1); } else { links = c.slice(0, 2); rechts = c[2]; } }
        else if (c.length >= 4) { links = c.slice(0, c.length - 2); rechts = c.slice(-2); }
        else if (c.length === 1) { links = ''; rechts = c; }
        if (c.length >= 2 && (c === 'ch' || c === 'll' || c === 'rr')) { links = ''; rechts = c; }
        out.push(cur + links); cur = rechts;
      });
      if (cur) out.push(cur);
      return out.filter(Boolean);
    },

    /* ---------- Auswahl ---------- */
    // Typ zufällig aus denen, für die es ein passendes Wort gibt
    wahl(woerter, avoid) {
      const typen = shuffle(cfg().typen);
      for (const typ of typen) { const c = woerter.filter(w => w.id !== avoid && this.geeignet(typ, w)); if (c.length) return { typ, w: null, kandidaten: c }; }
      return null;
    },

    /* ---------- Kampf ---------- */
    // Wörter für neue Typen: U2-Wörter des eigenen Monsters, sonst die entdeckten des U2-Gegners
    kampfWoerter(B) {
      const eigen = B.pool.filter(w => this.istU2(w));
      if (eigen.length) return eigen;
      if (this.istU2Monster(B.foe.art)) return B.foeWoerter.filter(w => has(w.id) && this.istU2(w));
      return [];
    },
    kampfAnteil(B) { const C = cfg(); if (this.istU2Monster(B.foe.art)) return C.kampfU2; return B.pool.some(w => this.istU2(w)) ? C.kampfMisch : 0; },
    // Wird vor dem normalen Angriff gefragt; true = neue Aufgabe gestellt
    angriff(B) {
      if (B.mcOnly || Math.random() >= this.kampfAnteil(B)) return false;
      const ws = this.kampfWoerter(B); if (!ws.length) return false;
      const a = this.wahl(ws, B.last && B.last.id); if (!a) return false;
      const qi = B.wrongQ.findIndex(w => a.kandidaten.includes(w) && w.id !== (B.last && B.last.id));
      const w = qi >= 0 && Math.random() < 0.6 ? B.wrongQ.splice(qi, 1)[0] : pick(a.kandidaten);
      this.kampfFrage(B, this.bauen(a.typ, w, B.antworten), false);
      const TU = LX.Content.tutorial; if (TU && !TU.fragetypen) TU.fragetypen = T().tipp;
      if (!B.tipsSeen.fragetypen && !LX.Spielstand.flag('tip_fragetypen')) B.tip('fragetypen', null, true);
      return true;
    },
    // Fangen eines U2-Monsters: gemischt
    fangen(B) {
      if (!this.istU2Monster(B.foe.art) || Math.random() >= cfg().fang) return false;
      const known = B.foeKnown().filter(w => this.istU2(w)); if (!known.length) return false;
      const a = this.wahl(known, B.last && B.last.id); if (!a) return false;
      this.kampfFrage(B, this.bauen(a.typ, pick(a.kandidaten), LX.Lernlogik.kampf.antworten), true);
      return true;
    },
    // alter Typ „luecke“ mit einem U2-Wort → neue Lückensatz-Logik (Artikel/Form passend)
    lueckeErsatz(B, w) { if (!this.geeignet('luecke', w)) return false; this.kampfFrage(B, this.bauen('luecke', w, B.antworten), false); return true; },

    kampfFrage(B, q, fang) {
      const e = B.el, t = T(); B.cur = q.w; B.last = q.w; B.neuQ = q; B.typ = q.typ; B.opts = null;
      e.q.hidden = false; e.ans.className = 'ansgrid';
      const kopf = t.kopf[q.typ];
      B.setQs(fang ? fmt(t.fangKopf, { i: B.fang + 1, n: B.fangSoll }) + ' · ' + kopf.split(' · ').pop() : kopf);
      e.qw.textContent = q.show; e.qw.lang = q.lang; e.qc.textContent = q.ctx || '';
      e.qw.classList.toggle('ft-lang', String(q.show).length > 24);
      e.speak.hidden = true;
      B.phase = fang ? 'catch' : 'single';
      if (q.kind === 'bau') { this.renderBau(B, e.ans, q); this.bauKnoepfe(B); }
      else {
        e.ans.innerHTML = q.opts.map((o, i) => `<button class="ans" data-i="${i}" data-n="${i + 1}" lang="es">${esc(o.t)}</button>`).join('');
        const b = e.ans.querySelector('button'); if (b && !LX.UI.isTouch) b.focus({ preventScroll: true });
      }
    },
    bauKnoepfe(B) {
      const q = B.neuQ, t = T(), voll = q.gelegt.length === q.teile.length;
      B.actions([['bauPruefen', t.btnPruefen, 'primary', !voll], ['bauZurueck', t.btnZurueck, '', !q.gelegt.length]].concat(B.fluchtKnoepfe()));
    },
    // Auswertung im Kampf (Multiple Choice): true = behandelt
    kampfAntwort(B, i) {
      const q = B.neuQ; if (!q) return false;
      if (q.kind === 'bau') { this.bauTap(B, i, B.el.ans); return true; }
      const ok = !!q.opts[i].ok, btns = [...B.el.ans.querySelectorAll('button')];
      btns.forEach((b, j) => { b.disabled = true; if (q.opts[j].ok) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
      this.kampfErgebnis(B, ok);
      return true;
    },
    kampfErgebnis(B, ok) {
      const q = B.neuQ, w = q.w;
      LX.Spielstand.antwort(w.id, ok, B.phase === 'catch' ? 'fang_' + q.typ : q.typ, B.kontext());
      if (B.phase === 'catch') return B.answerCatch(ok, w, q.loesung);
      B.phase = 'resolve';
      if (ok) B.richtig++; else B.wrongQ.push(w);
      let fb = ok ? '' : B.T('falsch', { antwort: q.loesung }) + (w.hinweis ? ' ' + w.hinweis : '');
      const fk = B.verblassFaktor([w]); if (ok && fk < 1) fb = B.T('verblasst');
      const vg = !ok && B.fxRuf('vergeben', 1);
      if (vg) fb = (fb + ' ' + B.fx.vergebenText).trim();
      B.resolveAttack(ok || vg ? B.K().einzelAufgabe * (ok ? fk : 1) : 0, sauber(w.es), fb, ok || vg ? 1 : 0, 1);
    },
    kampfAktion(B, a) {
      const q = B.neuQ; if (!q || q.kind !== 'bau' || (B.phase !== 'single' && B.phase !== 'catch')) return;
      if (a === 'bauZurueck') { q.gelegt.pop(); this.renderBau(B, B.el.ans, q); this.bauKnoepfe(B); }
      if (a === 'bauPruefen') { const ok = this.bauPruefen(q, B.el.ans); B.actions(B.fluchtKnoepfe()); this.kampfErgebnis(B, ok); }
    },

    /* ---------- Baukasten (gemeinsam für Kampf und Dojo) ---------- */
    renderBau(ctx, el, q, res) {
      const slots = q.teile.map((t, i) => { const k = q.gelegt[i]; return k != null ? `<button class="ft-g" data-weg="${i}"${res != null ? ' disabled' : ''}>${esc(q.steine[k].t)}</button>` : `<i class="ft-l">${q.kurz ? '' : '…'}</i>`; }).join('');
      el.className = 'ansgrid bau' + (res === true ? ' ok' : res === false ? ' no' : '');
      el.innerHTML = `<div class="ft-zeile" lang="es">${q.art ? `<b class="ft-art">${esc(q.art)}</b>` : ''}<span class="ft-slots${q.kurz ? ' kurz' : ''}">${slots}</span></div>`
        + `<div class="ft-steine">${q.steine.map((s, k) => `<button class="ft-s${q.kurz ? ' kurz' : ''}" data-bau="${k}" lang="es"${q.gelegt.includes(k) || res != null ? ' disabled' : ''}>${esc(s.t)}</button>`).join('')}</div>`
        + (res === false ? `<div class="ft-loes" lang="es">${esc((q.art ? q.art + ' ' : '') + q.ziel)}</div>` : '');
    },
    bauTap(ctx, k, el) {
      const q = ctx.neuQ; if (!q || q.kind !== 'bau' || q.gelegt.includes(k) || k >= q.steine.length || q.gelegt.length >= q.teile.length) return;
      q.gelegt.push(k);
      this.renderBau(ctx, el, q); if (ctx === LX.Battle) this.bauKnoepfe(ctx); else this.dojoBauKnoepfe(ctx);
    },
    bauWeg(ctx, i, el) { const q = ctx.neuQ; if (!q || q.kind !== 'bau') return; q.gelegt.splice(i, 1); this.renderBau(ctx, el, q); if (ctx === LX.Battle) this.bauKnoepfe(ctx); else this.dojoBauKnoepfe(ctx); },
    bauPruefen(q, el) {
      const ok = q.gelegt.map(k => q.steine[k].t).join('').toLowerCase() === q.ziel.toLowerCase();
      this.renderBau(null, el, q, ok); if (LX.Speech) LX.Speech.speak((q.art ? q.art + ' ' : '') + q.ziel);
      return ok;
    },
    // Tastatur: Buchstaben legen (kurze Wörter), Rücktaste nimmt den letzten Stein
    taste(ctx, e, el) {
      const q = ctx && ctx.neuQ; if (!q || q.kind !== 'bau') return false;
      if (e.key === 'Enter') { e.preventDefault(); if (q.gelegt.length === q.teile.length) ctx === LX.Battle ? this.kampfAktion(ctx, 'bauPruefen') : this.dojoAktion(ctx, 'bauPruefen'); return true; }
      if (e.key === 'Backspace') { e.preventDefault(); q.gelegt.pop(); this.renderBau(ctx, el, q); ctx === LX.Battle ? this.bauKnoepfe(ctx) : this.dojoBauKnoepfe(ctx); return true; }
      if (e.key.length === 1 && /\S/.test(e.key) && !/^[1-9]$/.test(e.key)) {
        const naechst = q.teile[q.gelegt.length]; if (!naechst) return true;
        const k = q.steine.findIndex((s, i) => !q.gelegt.includes(i) && s.t.toLowerCase().startsWith(e.key.toLowerCase()) && (q.kurz || s.t.toLowerCase() === naechst.toLowerCase()));
        const k2 = k >= 0 ? k : q.steine.findIndex((s, i) => !q.gelegt.includes(i) && s.t.toLowerCase().startsWith(e.key.toLowerCase()));
        if (k2 >= 0) { e.preventDefault(); this.bauTap(ctx, k2, el); }
        return true;
      }
      return false;
    },

    /* ---------- Dojo ---------- */
    // vor einer normalen Dojo-Aufgabe: mit Anteil „dojo“ ein U2-Wort aus der Warteschlange mit neuem Typ
    dojoAufgabe(D, typAlt) {
      if (typAlt === 'zuordnung' || Math.random() >= cfg().dojo) return false;
      const typen = shuffle(cfg().typen);
      for (const typ of typen) {
        const w = D.nimm(x => this.geeignet(typ, x) && has(x.id)); if (!w) continue;
        this.dojoFrage(D, this.bauen(typ, w, LX.Lernlogik.dojo.antworten || 4)); return true;
      }
      return false;
    },
    dojoFrage(D, q) {
      const t = T(), Tg = D.T(); D.cur = q.w; D.typ = q.typ; D.neuQ = q; D.phase = 'single';
      let h = D.kopfFrage(t.dojo[q.typ] || q.typ) + `<b lang="${q.lang}"${String(q.show).length > 24 ? ' class="ft-lang"' : ''}>${esc(q.show)}</b>${q.ctx ? `<span class="ctx">${esc(q.ctx)}</span>` : ''}</div></div>`;
      if (q.kind === 'bau') { D.el.body.innerHTML = h + '<div class="ansgrid bau" id="djBau"></div><p class="dj-fb"></p>'; this.renderBau(D, D.el.body.querySelector('#djBau'), q); this.dojoBauKnoepfe(D); return; }
      D.richtigIdx = q.opts.findIndex(o => o.ok); D.opts = q.opts;
      D.el.body.innerHTML = h + `<div class="ansgrid">${q.opts.map((o, i) => `<button class="ans" data-i="${i}" data-n="${i + 1}" lang="es">${esc(o.t)}</button>`).join('')}</div><p class="dj-fb"></p>`;
      D.actions([['beenden', Tg.beenden]]);
    },
    dojoBauKnoepfe(D) { const q = D.neuQ, t = T(); D.actions([['bauPruefen', t.btnPruefen, 'primary', q.gelegt.length < q.teile.length], ['bauZurueck', t.btnZurueck, '', !q.gelegt.length], ['beenden', D.T().beenden]]); },
    dojoAktion(D, a) {
      const q = D.neuQ; if (!q || q.kind !== 'bau' || D.phase !== 'single') return false;
      const el = D.el.body.querySelector('#djBau');
      if (a === 'bauZurueck') { q.gelegt.pop(); this.renderBau(D, el, q); this.dojoBauKnoepfe(D); return true; }
      if (a === 'bauPruefen') {
        D.phase = 'fb'; const ok = this.bauPruefen(q, el), w = q.w;
        D.feedback(ok, ok ? pick(D.T().richtig) : fmt(D.T().falsch, { antwort: q.loesung }) + (w.hinweis ? ' ' + w.hinweis : ''), [D.werte(w, ok, q.typ)]);
        return true;
      }
      return false;
    }
  };

  // Klicks auf Bausteine (Kampf und Dojo) und Tastatur – einmal angehängt, sobald die Elemente da sind
  document.addEventListener('click', e => {
    const s = e.target.closest('button[data-bau], button[data-weg]'); if (!s || s.disabled) return;
    const imKampf = !!s.closest('#btAns'), ctx = imKampf ? LX.Battle : LX.Dojo, el = s.closest('.ansgrid.bau');
    if (!ctx || !ctx.neuQ || (imKampf && ctx.phase !== 'single' && ctx.phase !== 'catch') || (!imKampf && ctx.phase !== 'single')) return;
    if (s.dataset.bau != null) API.bauTap(ctx, +s.dataset.bau, el); else API.bauWeg(ctx, +s.dataset.weg, el);
  });
  document.addEventListener('keydown', e => {
    const B = LX.Battle, D = LX.Dojo;
    if (B && B.active && B.neuQ && B.neuQ.kind === 'bau' && (B.phase === 'single' || B.phase === 'catch')) { if (API.taste(B, e, B.el.ans)) e.stopImmediatePropagation(); return; }
    if (D && D.offen && D.neuQ && D.neuQ.kind === 'bau' && D.phase === 'single') { if (API.taste(D, e, D.el.body.querySelector('#djBau'))) e.stopImmediatePropagation(); }
  }, true);
})();
