/* =====================================================================
   lexiGÓ 3.0 – Kern: Daten (daten/v30.json, eselsbruecken.json, saetze.json), Schalter, Spielstand-Erweiterung,
   Lernstand pro Wort (A2) und gewichtete Wortauswahl.
   Spielstand bleibt Schema 5 und wird nur ergänzt (alte Stände laden unverändert):
     woerter[id].ls   Lernpunkte 0…max (fehlt = aus Leitner-Box geschätzt), woerter[id].lsn  Antworten seit 3.0
     notizbuch        { eintraege: [ … ] }                (js/v30-notizbuch.js)
     dojoStufen       { runden, perfekt, geschrieben, saetze, erreicht: { id: Zeitpunkt } }   (js/v30-dojo.js)
     bosse            { bossId: { siege, ohneTipp, zuletzt } }                                 (js/v30-boss.js)
   Schalter (Adresse): #aus-30 schaltet alles ab; einzeln #aus-schreiben, #aus-satz, #aus-notizbuch, #aus-dojostufen, #aus-boss, #aus-lernstand.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Spielstand) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff;
const adresse = (location.hash + ' ' + location.search).toLowerCase();
const ausListe = (() => { const m = /[?&]aus=([^&#]*)/.exec(location.search.toLowerCase()); return m ? decodeURIComponent(m[1]).split(',') : []; })();

const V = LX.V30 = {
  version: '3.0', d: null, esel: {}, saetze: [], geladen: false,
  aus(name) { return adresse.includes('aus-30') || ausListe.includes('30') || adresse.includes('aus-' + name) || ausListe.includes(name); },
  an(name) { return !this.aus(name) && !!this.d; },
  cfg(k) { return (this.d && this.d[k]) || {}; },
  sicher(was, f, alt) { try { return f(); } catch (e) { console.warn('3.0 ·', was, e); return alt; } },
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  esc: s => LX.esc(String(s == null ? '' : s)),
  tx: (s, o) => LX.Text.with(s || '', o || {})
};

/* ---------- Daten laden (vor dem Spielstand, höchstens 6 s) ---------- */
const hol = n => fetch('daten/' + n + '.json?v=3.0').then(r => r.ok ? r.json() : null).catch(e => { console.warn('3.0 · Daten', n, e); return null; });
V.bereit = Promise.all([hol('v30'), hol('eselsbruecken'), hol('saetze')]).then(([d, e, s]) => {
  V.d = d; V.esel = (e && e.woerter) || {}; V.eselGruppe = (e && e.gruppen) || {}; V.saetze = (s && s.saetze) || []; V.geladen = !!d;
  if (d) document.documentElement.classList.add('v30');
  (V.nachLaden || []).forEach(f => V.sicher('nach dem Laden', f));
  return d;
});
V.nachLaden = [];
V.wennGeladen = f => { if (V.geladen) V.sicher('wennGeladen', f); else V.nachLaden.push(f); };
const init = SP().init;
SP().init = function () {
  const warte = Promise.race([V.bereit.catch(() => null), new Promise(ok => setTimeout(ok, 6000))]);
  return warte.then(() => init.apply(this, arguments));
};

/* ---------- Spielstand: neue Felder mit Standardwerten (Schema bleibt 5) ---------- */
const neu = SP().neu;
SP().neu = function () {
  return Object.assign(neu.apply(this, arguments), {
    notizbuch: { eintraege: [] },
    dojoStufen: { runden: 0, perfekt: 0, geschrieben: 0, saetze: 0, erreicht: {} },
    bosse: {}
  });
};
V.dd = () => { const d = SP().daten; if (!d) return null;
  if (!d.notizbuch || !Array.isArray(d.notizbuch.eintraege)) d.notizbuch = { eintraege: [] };
  if (!d.dojoStufen || typeof d.dojoStufen !== 'object') d.dojoStufen = {};
  ['runden', 'perfekt', 'geschrieben', 'saetze'].forEach(k => { if (typeof d.dojoStufen[k] !== 'number') d.dojoStufen[k] = 0; });
  if (!d.dojoStufen.erreicht || typeof d.dojoStufen.erreicht !== 'object') d.dojoStufen.erreicht = {};
  if (!d.bosse || typeof d.bosse !== 'object') d.bosse = {};
  return d; };

/* ---------- Texte vergleichen (Schreibfragen) ---------- */
const ART = /^(el|la|los|las|un|una|unos|unas)\s+/;
V.norm = s => String(s || '').toLowerCase().replace(/[¿?¡!.,;:«»"“”„'’()…\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
V.ohneAkzent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
V.sauber = es => String(es || '').replace(/\s*\([^)]*\)/g, '').replace(/\s*\+\s*(sust|Satz)\.?/gi, '').replace(/\s+algo\b/g, '').replace(/\s+/g, ' ').trim();
// zulässige Schreibweisen eines Worts („mi, mis“ und „este es / esta es“ → beide)
V.formen = w => { if (!w || /[…=]/.test(V.sauber(w.es))) return []; return V.sauber(w.es).split(/\s*\/\s*|,\s+/).map(x => x.trim()).filter(Boolean); };
V.schreibbar = w => { const f = V.formen(w), C = V.cfg('schreiben'); return f.length > 0 && f.every(x => x.length <= (C.maxLaenge || 22) && /^[\p{L}\s¿?¡!.,']+$/u.test(x)); };
// Ergebnis: { ok, akzent, ohneArtikel, falscherArtikel, loesung }
V.vergleiche = (eingabe, w) => {
  const e = V.norm(eingabe), formen = V.formen(w), r = { ok: false, akzent: false, ohneArtikel: false, falscherArtikel: false, loesung: formen[0] || V.sauber(w.es) };
  if (!e) return r;
  for (const f of formen) {
    const z = V.norm(f), zA = (ART.exec(z) || [])[1], zOhne = z.replace(ART, '');
    const eA = (ART.exec(e) || [])[1], eOhne = e.replace(ART, '');
    const gleich = (a, b) => a === b ? 'genau' : V.ohneAkzent(a) === V.ohneAkzent(b) ? 'akzent' : '';
    let g = gleich(e, z);
    if (g) return Object.assign(r, { ok: true, akzent: g === 'akzent', loesung: f });
    if (zA && !eA) { g = gleich(e, zOhne); if (g) return Object.assign(r, { ok: true, akzent: g === 'akzent', ohneArtikel: true, loesung: f }); }
    if (zA && eA && eA !== zA && gleich(eOhne, zOhne)) return Object.assign(r, { falscherArtikel: true, loesung: f });
  }
  return r;
};

/* ---------- A2: Lernstand pro Wort ---------- */
const L = LX.Lernstand = {
  C() { return Object.assign({ max: 6, sicherAb: 4, plusRichtig: 1, plusGeschrieben: 2, plusMitTipp: 1, minusFalsch: 2, kennenAb: 1, gewicht: { neu: 2, wackelig: 3, sicher: 1 }, startAusBox: { 1: 1, 2: 2, 3: 4, 4: 5, 5: 6 } }, V.cfg('lernstand')); },
  e(id) { const d = SP().daten; return d && d.woerter ? d.woerter[id] : null; },
  beantwortet(id) { const e = this.e(id); return !!e && ((e.richtig || 0) + (e.falsch || 0) + (e.lsn || 0)) > 0; },
  punkte(id) {
    const e = this.e(id); if (!e) return 0;
    if (typeof e.ls === 'number') return e.ls;
    if (!this.beantwortet(id)) return 0;
    const b = Math.max(1, Math.min(5, e.box || 1)); return this.C().startAusBox[b] != null ? this.C().startAusBox[b] : 1;
  },
  stand(id) { if (!this.beantwortet(id)) return 'neu'; return this.punkte(id) >= this.C().sicherAb ? 'sicher' : 'wackelig'; },
  kennt(id) { return this.beantwortet(id) && this.punkte(id) >= this.C().kennenAb; },
  gewicht(id) { const g = this.C().gewicht || {}; return g[this.stand(id)] != null ? g[this.stand(id)] : 1; },
  // gewichtete Wahl aus einer Wortliste (Wort-Objekte)
  waehle(liste) { if (!liste || !liste.length) return null; if (V.aus('lernstand')) return V.pick(liste);
    const gw = liste.map(w => Math.max(0.01, this.gewicht(w.id))), s = gw.reduce((a, b) => a + b, 0); let r = Math.random() * s;
    for (let i = 0; i < liste.length; i++) { r -= gw[i]; if (r <= 0) return liste[i]; } return liste[liste.length - 1]; },
  // Reihenfolge fürs Dojo: wackelig vor neu vor sicher (stabil)
  rang(id) { return { wackelig: 0, neu: 1, sicher: 2 }[this.stand(id)]; },
  aendere(id, ok, typ, mitTipp, vor) {
    const e = this.e(id); if (!e || V.aus('lernstand')) return null;
    const C = this.C(), alt = vor ? vor.stand : this.stand(id), p0 = vor ? vor.punkte : this.punkte(id);
    const plus = typ === 'schreib' ? (mitTipp ? C.plusMitTipp : C.plusGeschrieben) : C.plusRichtig;
    e.ls = Math.max(0, Math.min(C.max, p0 + (ok ? plus : -C.minusFalsch))); e.lsn = (e.lsn || 0) + 1;
    return { alt, neu: this.stand(id), punkte: e.ls };
  },
  zaehle() { const d = SP().daten, z = { neu: 0, wackelig: 0, sicher: 0 }; if (!d) return z;
    Object.keys(d.woerter || {}).forEach(id => { if (LS() && LS().wort(id) && LX.Sammlung.has(id)) z[this.stand(id)]++; }); return z; },
  wackelige() { const d = SP().daten; return Object.keys((d && d.woerter) || {}).filter(id => LS().wort(id) && LX.Sammlung.has(id) && this.stand(id) === 'wackelig'); },
  name(st) { return { neu: 'neu', wackelig: 'wackelig', sicher: 'sicher' }[st] || st; }
};

// jede Antwort (Kampf, Fangen, Dojo, Teamkampf): Lernstand + Notizbuch
const antwort = SP().antwort;
SP().antwort = function (id, ok, typ, kontext) {
  const vor = V.sicher('Lernstand vorher', () => ({ stand: L.stand(id), punkte: L.punkte(id) }), null);
  const r = antwort.apply(this, arguments);
  V.sicher('Lernstand', () => {
    const mitTipp = !!V.tippJetzt, ls = L.aendere(id, ok, typ, mitTipp, vor);
    const dd = V.dd(); if (ok && dd && typeof typ === 'string') { if (typ === 'schreib') dd.dojoStufen.geschrieben++; if (/^satz|dialogluecke/.test(typ)) dd.dojoStufen.saetze++; }
    if (LX.Notizbuch && LX.Notizbuch.merke) LX.Notizbuch.merke(id, ok, typ, kontext, ls, V.extraJetzt || null);
    V.extraJetzt = null;
  });
  return r;
};

/* ---------- Gewichtete Wortauswahl im Kampf und im Dojo ---------- */
const B = LX.Battle;
if (B) {
  B.nextWord = function (avoid, filter) {
    const ok = w => w.id !== avoid && (!filter || filter(w));
    const qi = this.wrongQ.findIndex(ok); if (qi >= 0 && Math.random() < 0.6) return this.wrongQ.splice(qi, 1)[0];
    const cand = this.pool.filter(ok); return L.waehle(cand.length ? cand : this.pool) || V.pick(this.pool);
  };
}
if (LX.Fragetypen) {
  const wahl = LX.Fragetypen.wahl;
  LX.Fragetypen.wahl = function () {
    const r = wahl.apply(this, arguments); if (!r || !r.kandidaten || V.aus('lernstand')) return r;
    // wackelige Wörter mehrfach in die Liste – die Auswahl danach ist zufällig
    const k = []; r.kandidaten.forEach(w => { for (let i = 0; i < Math.max(1, Math.round(L.gewicht(w.id))); i++) k.push(w); }); r.kandidaten = k; return r;
  };
}
if (LX.Dojo) {
  const ws = LX.Dojo.warteschlange;
  LX.Dojo.warteschlange = function () {
    const q = ws.apply(this, arguments); if (V.aus('lernstand')) return q;
    const n = V.sicher('fällig', () => LX.Leitner.faelligeListe().length, 0), vorn = q.slice(0, n), rest = q.slice(n);
    const idx = new Map(rest.map((w, i) => [w, i]));
    rest.sort((a, b) => (L.rang(a.id) - L.rang(b.id)) || (idx.get(a) - idx.get(b)));
    return vorn.concat(rest);
  };
}

/* ---------- Bild zu einem Wort: Gegenstand mit gleichem Namen, sonst Monster des Wortnetzes ---------- */
const bildCache = {};
V.wortBild = w => V.sicher('Wortbild', () => {
  if (!w) return '';
  const G = LX.Gegenstaende, g = G && G.raw && (G.raw.gegenstaende || []).find(x => V.sauber(x.es) === V.sauber(w.es));
  if (g && LX.Art && LX.Art.itemIconUrl) return LX.Art.itemIconUrl(g.id, 3);
  const n = LS().netz(w.wortnetz), art = n && n.monster; if (!art) return '';
  if (!bildCache[art]) bildCache[art] = LX.Art.monsterBild(art, 1, 0, false).toDataURL();
  return bildCache[art];
}, '');
// Eselsbrücke: eigene Datei, sonst Merkhilfe des Worts, sonst Tipp der Gruppe
V.eselsbruecke = w => { if (!w) return ''; return V.esel[w.id] || w.hinweis || (V.eselGruppe || {})[w.gruppe] || ''; };
})();
