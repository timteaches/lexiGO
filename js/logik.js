/* =====================================================================
   PLATTFORM-SCHICHT: Speicher und Spielstand
   LX.Speicher        Schnittstelle (austauschbar): laden() → Promise<daten|null>, speichern(daten) → Promise
   LX.LokalerSpeicher heutige Umsetzung: localStorage dieses Geräts
   (später) LX.SupabaseSpeicher: gleiche zwei Methoden, Zeile in Tabelle „spielstaende“ je spielerId
   LX.Spielstand      die Daten des Spielers (IDs statt Namen), getrennt von der Spiellogik
   ===================================================================== */
(function () {
LX.LokalerSpeicher = {
  KEY: 'lexigo.spielstand.v1',
  laden() { try { const v = localStorage.getItem(this.KEY); return Promise.resolve(v ? JSON.parse(v) : null); } catch (e) { return Promise.resolve(null); } },
  speichern(d) { try { localStorage.setItem(this.KEY, JSON.stringify(d)); } catch (e) {} return Promise.resolve(); },
  loeschen() { try { localStorage.removeItem(this.KEY); } catch (e) {} return Promise.resolve(); }
};
/* Beispiel für Phase 6 (nicht aktiv, keine Zugangsdaten):
   LX.SupabaseSpeicher = {
     laden:     ()  => supabase.from('spielstaende').select('daten').eq('spieler_id', LX.Spielstand.spielerId).single().then(r => r.data && r.data.daten),
     speichern: (d) => supabase.from('spielstaende').upsert({ spieler_id: d.spielerId, daten: d, geaendert: d.geaendert }) };  */
LX.Speicher = { adapter: LX.LokalerSpeicher, verwende(a) { this.adapter = a; } };

const neuId = () => 'lokal-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const jetzt = () => new Date().toISOString();
const neuUid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const S = LX.Spielstand = {
  SCHEMA: 5, daten: null, timer: null, MAX_ANTWORTEN: 3000, MAX_VORGAENGE: 2000,
  neu() {
    return { schema: this.SCHEMA, spielerId: neuId(), angelegt: jetzt(), geaendert: jetzt(),
      profil: { figur: 'pedro' }, flags: { introGesehen: false },
      woerter: {},            // wortId → { entdecktAm, richtig, falsch, box, maxBox, zuletzt, geuebtAm, faellig }  (Leitner seit 1.6)
      team: [],               // 2.0: ein Eintrag pro Art { uid, art, xp, stufe, gefangenAm, schaden, schadenAm, material, gefangenGesamt }
      begleiter: null,        // uid des Hauptmonsters (läuft mit, kämpft gegen Wildmonster)
      dialoge: {},            // dialogId → { fertig: true }
      antworten: [],          // jede Antwort: { w: wortId, ok, typ: Aufgabentyp, t: Zeitpunkt, k: Kontext } (Grundregel 7)
      kaempfe: 0,             // Zahl der Kämpfe (Multiple Choice für die ersten)
      ort: null,              // wo das Spiel weitergeht: { szene: 'gebiet', id }
      wild: {},               // Versteck-ID → { zuletzt } (Wiederauftauchen)
      dojo: { tage: {} },     // Tag (JJJJ-MM-TT) → { woerter[], faellig[], xp {art: n}, richtig, aufgaben }  (Tagesziel, Serie, XP-Limit)
      pausen: [],             // Ferienmodus: [{ von, bis | null }]
      fortuna: ((LX.Lernlogik || {}).fortuna || {}).start || 0,   // Währung (1.8)
      vorgaenge: [],          // 1.8 (Grundregel 7, Teil 2): Vorgänge ohne Wort, z. B. { typ: 'heilung', t, k: 'arzt', … }
      inventar: {},           // 1.8.1: Gegenstand-ID → { anzahl, am }
      funde: {},              // 1.8.1: Fundstück-ID → Zeitpunkt (jeder Fundort einmal)
      outfit: {},             // 1.8.1: slot (kopf|augen|hals|oberteil) → Gegenstand-ID
      spieler: { xp: 0 },     // 1.8.1: Spielerlevel von P/S
      quests: {}              // 1.9: Quest-ID → { status: 'aktiv'|'erledigt', angenommen, erledigt, fortschritt, gemeldet } (offen = fehlt)
    };
  },
  init() {
    return LX.Speicher.adapter.laden().then(d => {
      if (d && d.schema === 1) d = this.migriere1(d);
      if (d && d.schema === 2) d = this.migriere2(d);
      if (d && d.schema === 3) d = this.migriere3(d);
      if (d && d.schema === 4) d = this.migriere4(d);
      const ohneSpieler = !!(d && d.schema === this.SCHEMA && !d.spieler);
      this.daten = d && d.schema === this.SCHEMA ? Object.assign(this.neu(), d) : this.neu();
      // 1.8.1: Spielstände ohne Spielerlevel bekommen XP für die bisher geführten Kämpfe (lernlogik.spieler.migrationXpProKampf)
      if (ohneSpieler) this.daten.spieler = { xp: (this.daten.kaempfe || 0) * ((((LX.Lernlogik || {}).spieler) || {}).migrationXpProKampf || 0) };
      Object.values(this.daten.woerter).forEach(w => LX.Leitner.init(w, LX.Kalender.ausIso(w.entdecktAm)));   // fehlende Leitner-Felder ergänzen
      this.bereinigeMonster(this.daten);   // 1.9.5: umbenannte und entfernte Monster
      // Übernahme aus Version 1.2 (Sitzungs-Sammlung)
      try { const alt = JSON.parse(sessionStorage.getItem('lexigo.sammlung.v1') || '[]'); alt.forEach(id => { if (!this.daten.woerter[id]) this.daten.woerter[id] = { entdecktAm: jetzt(), richtig: 0, falsch: 0 }; }); } catch (e) {}
      return this.daten;
    });
  },
  // Spielstand aus Version 1.3: Monster je Art → Exemplare im Team
  migriere1(d) {
    const n = Object.assign({}, d, { schema: 2, team: [], begleiter: null, antworten: [], kaempfe: 0, ort: null, wild: {} });
    Object.keys(d.monster || {}).forEach(art => { const m = d.monster[art]; const e = { uid: neuUid(), art, xp: m.xp || 0, stufe: m.stufe || 1, gefangenAm: m.gefangenAm || jetzt(), schaden: 0, schadenAm: null }; n.team.push(e); });
    if (n.team.length) { n.begleiter = n.team[0].uid; n.flags = Object.assign({}, n.flags, { holamanderGezaehmt: true, hinweisMonster: true }); }
    delete n.monster; return n;
  },
  // Spielstand aus Version 1.4/1.5 (Schema 2): Leitner-Daten pro Wort (Box 1, entdeckt = zuletzt geübt), Dojo und Pausen
  migriere2(d) {
    const n = Object.assign({}, d, { schema: 3, dojo: d.dojo || { tage: {} }, pausen: d.pausen || [] });
    n.woerter = {}; Object.keys(d.woerter || {}).forEach(id => { n.woerter[id] = LX.Leitner.init(Object.assign({}, d.woerter[id]), LX.Kalender.ausIso(d.woerter[id].entdecktAm)); });
    return n;
  },
  // Spielstand aus Version 1.6 bis 1.7.1 (Schema 3): Fortuna, Vorgänge; Schaden mit der alten Erholungsrate fortschreiben (1.8)
  migriere3(d) {
    const H = (LX.Lernlogik || {}).heilung || {}, F = (LX.Lernlogik || {}).fortuna || {}, alt = H.migrationAltLpProMinute || 0, now = Date.now();
    const n = Object.assign({}, d, { schema: 4, fortuna: d.fortuna != null ? d.fortuna : (F.migrationStart || 0), vorgaenge: d.vorgaenge || [] });
    n.team = (d.team || []).map(e => { const x = Object.assign({}, e); if (x.schaden) { const min = x.schadenAm ? (now - Date.parse(x.schadenAm)) / 60000 : 0; x.schaden = Math.max(0, x.schaden - Math.floor(min * alt)); x.schadenAm = new Date(now).toISOString(); if (!x.schaden) x.schadenAm = null; } return x; });
    return n;
  },
  // 2.0 (Schema 4 → 5): pro Art nur noch ein Monster. Bleibt: höchste Stufe, dann Begleiter, dann meiste XP;
  // alle weiteren Exemplare derselben Art werden Merge-Material (nichts geht verloren: Level, XP, Stufe des Hauptexemplars bleiben)
  migriere4(d) {
    const n = Object.assign({}, d, { schema: 5 }), arten = {};
    (d.team || []).forEach(e => (arten[e.art] = arten[e.art] || []).push(e));
    n.team = Object.keys(arten).map(art => {
      const g = arten[art].slice().sort((a, b) => ((b.stufe || 1) - (a.stufe || 1)) || ((b.uid === d.begleiter) - (a.uid === d.begleiter)) || (b.xp - a.xp));
      // nichts geht verloren: höchste Stufe, höchste XP der Gruppe; alle weiteren Exemplare werden Merge-Material
      const haupt = Object.assign({}, g[0], { xp: Math.max(...g.map(x => x.xp || 0)), material: g.reduce((s, x) => s + (x.material || 0), 0) + g.length - 1, gefangenGesamt: g.reduce((s, x) => s + (x.gefangenGesamt || 1), 0) });
      if (g.slice(1).some(x => x.uid === d.begleiter)) n.begleiter = haupt.uid;
      return haupt;
    });
    return n;
  },
  // 1.9.5: Monster-Arten an den Lernstoff anpassen (läuft bei jedem Laden, ändert nur, was nicht mehr passt)
  //   monsterAlias  alte ID → neue ID (Team, Begleiter-Art, Dojo-XP, Quests über questAlias)
  //   monsterEntfernt / unbekannte Arten → aus dem Team ins Archiv (d.archiv), nichts wird gelöscht
  //   doppelte Art nach dem Umbenennen → zusammenlegen wie in migriere4 (höchste Stufe, höchste XP, Rest wird Material)
  bereinigeMonster(d) {
    const LS = LX.Lernstoff; if (!LS || !LS.raw) return d;
    const alias = LS.raw.monsterAlias || {}, qa = (LX.Quests && LX.Quests.alias) || {}, gemeldet = [];
    d.team = (d.team || []).map(e => alias[e.art] ? Object.assign({}, e, { art: alias[e.art] }) : e);
    const raus = d.team.filter(e => LS.entfernt(e.art) || !LS.monster(e.art));
    if (raus.length) {
      d.archiv = (d.archiv || []).concat(raus.map(e => Object.assign({}, e, { archiviert: jetzt() })));
      d.team = d.team.filter(e => !raus.includes(e));
      raus.forEach(e => { gemeldet.push(e.art); (d.vorgaenge = d.vorgaenge || []).push({ t: jetzt(), k: 'spielstand', typ: 'monster_entfernt', art: e.art, xp: e.xp || 0, stufe: e.stufe || 1, material: e.material || 0 }); });
    }
    const gruppen = {}; d.team.forEach(e => { const k = e.art + (e.shiny ? '#s' : ''); (gruppen[k] = gruppen[k] || []).push(e); });   // 4.9.1: Shinys sind eigene Monster
    if (Object.values(gruppen).some(g => g.length > 1)) {
      d.team = Object.keys(gruppen).map(art => { const g = gruppen[art]; if (g.length === 1) return g[0];
        g.sort((a, b) => ((b.stufe || 1) - (a.stufe || 1)) || ((b.uid === d.begleiter) - (a.uid === d.begleiter)) || ((b.xp || 0) - (a.xp || 0)));
        const h = Object.assign({}, g[0], { xp: Math.max(...g.map(x => x.xp || 0)), material: g.reduce((s, x) => s + (x.material || 0), 0) + g.length - 1, gefangenGesamt: g.reduce((s, x) => s + (x.gefangenGesamt || 1), 0) });
        if (g.some(x => x.uid === d.begleiter)) d.begleiter = h.uid; return h; });
    }
    // Stufe nie über die Zahl der Stufen im Lernstoff
    d.team.forEach(e => { const m = LS.monster(e.art), max = m && m.stufen ? m.stufen.length : 1; if ((e.stufe || 1) > max) e.stufe = max; });
    if (d.begleiter && !d.team.some(e => e.uid === d.begleiter)) { const b = d.team.slice().sort((a, b) => (b.stufe || 1) - (a.stufe || 1) || (b.xp || 0) - (a.xp || 0))[0]; d.begleiter = b ? b.uid : null; }
    Object.values((d.dojo && d.dojo.tage) || {}).forEach(t => { if (!t || !t.xp) return; Object.keys(t.xp).forEach(a => { const n = alias[a]; if (n) { t.xp[n] = (t.xp[n] || 0) + t.xp[a]; delete t.xp[a]; } }); });
    if (d.quests) Object.keys(qa).forEach(alt => { if (d.quests[alt] && !d.quests[qa[alt]]) d.quests[qa[alt]] = d.quests[alt]; delete d.quests[alt]; });
    this.entferntMeldung = gemeldet;
    return d;
  },
  get spielerId() { return this.daten.spielerId; },
  speichern() { this.daten.geaendert = jetzt(); clearTimeout(this.timer); this.timer = setTimeout(() => LX.Speicher.adapter.speichern(this.daten), 250); },
  jetztSpeichern() { clearTimeout(this.timer); this.daten.geaendert = jetzt(); return LX.Speicher.adapter.speichern(this.daten); },
  // Übertragen zwischen Versionen: Code = Base64 des Spielstands (Schema 1 oder 2 wird beim Laden übernommen)
  alsCode() { try { return btoa(unescape(encodeURIComponent(JSON.stringify(this.daten)))); } catch (e) { return ''; } },
  ausCode(code) {
    let d = null; try { d = JSON.parse(decodeURIComponent(escape(atob(String(code || '').replace(/\s+/g, ''))))); } catch (e) { return Promise.resolve(false); }
    if (!d || typeof d !== 'object' || ![1, 2, 3, 4, 5].includes(d.schema) || !d.woerter) return Promise.resolve(false);
    return LX.Speicher.adapter.speichern(d).then(() => this.init()).then(() => true);
  },
  zuruecksetzen() { const fig = this.daten.profil.figur; this.daten = this.neu(); this.daten.profil.figur = fig; try { sessionStorage.removeItem('lexigo.sammlung.v1'); } catch (e) {} return this.jetztSpeichern(); },
  // Wörter
  hatWort(id) { return !!this.daten.woerter[id]; },
  wortEntdeckt(id) { if (this.daten.woerter[id]) return false; this.daten.woerter[id] = LX.Leitner.init({ entdecktAm: jetzt(), richtig: 0, falsch: 0 }); this.speichern(); if (LX.UI.updateDojoBadge) LX.UI.updateDojoBadge(); return true; },
  wortIds() { return Object.keys(this.daten.woerter).sort((a, b) => this.daten.woerter[a].entdecktAm < this.daten.woerter[b].entdecktAm ? -1 : 1); },
  // Antwortdaten (Grundregel 7): Zähler am Wort + Protokoll mit Aufgabentyp und Zeitpunkt
  antwort(id, richtig, typ, kontext) {
    const w = this.daten.woerter[id]; if (w) w[richtig ? 'richtig' : 'falsch']++;
    const a = this.daten.antworten; a.push({ w: id, ok: !!richtig, typ: typ || 'mc', t: jetzt(), k: kontext || 'kampf' });
    if (a.length > this.MAX_ANTWORTEN) a.splice(0, a.length - this.MAX_ANTWORTEN);
    this.speichern();
  },
  // 1.8: Vorgänge (Antwortdaten ohne Wort: Heilung, Kauf, Quest-Abschluss, Fortuna, Niederlage) mit Zeitpunkt t und Kontext k
  vorgang(v, kontext) {
    const a = this.daten.vorgaenge = this.daten.vorgaenge || []; a.push(Object.assign({ t: jetzt(), k: kontext || 'spiel' }, v));
    if (a.length > this.MAX_VORGAENGE) a.splice(0, a.length - this.MAX_VORGAENGE);
    this.speichern();
  },
  // 1.8: Fortuna
  fortuna() { return this.daten.fortuna || 0; },
  fortunaPlus(n, grund, kontext) { n = Math.max(0, Math.round(n || 0)); if (!n) return 0; this.daten.fortuna = this.fortuna() + n; this.vorgang({ typ: 'fortuna', n, grund, stand: this.daten.fortuna }, kontext); if (LX.UI.updateFortuna) LX.UI.updateFortuna(true); return n; },
  fortunaAusgeben(n, grund, kontext, extra) { n = Math.max(0, Math.round(n || 0)); if (this.fortuna() < n) return false; this.daten.fortuna = this.fortuna() - n; this.vorgang(Object.assign({ typ: grund, preis: n, stand: this.daten.fortuna }, extra || {}), kontext); if (LX.UI.updateFortuna) LX.UI.updateFortuna(); return true; },
  // Monster-Exemplare
  team() { return this.daten.team; },
  eintrag(uid) { return this.daten.team.find(e => e.uid === uid) || null; },
  hatArt(art) { return this.daten.team.some(e => e.art === art); },
  // 2.0: Ist die Art schon im Team, wird das neue Exemplar Merge-Material des vorhandenen Monsters (kein zweites levelbares Monster)
  fangen(art, xp) {
    const da = this.daten.team.find(e => e.art === art);
    if (da) { da.material = (da.material || 0) + 1; da.gefangenGesamt = (da.gefangenGesamt || 1) + 1; this.speichern(); return Object.assign({ material: true }, { e: da, uid: da.uid }); }
    const e = { uid: neuUid(), art, xp: xp || 0, stufe: 1, gefangenAm: jetzt(), schaden: 0, schadenAm: null, material: 0, gefangenGesamt: 1 };
    this.daten.team.push(e); if (!this.daten.begleiter) this.daten.begleiter = e.uid; this.speichern(); return { material: false, e, uid: e.uid };
  },
  material(art) { const e = this.daten.team.find(x => x.art === art); return e ? (e.material || 0) : 0; },
  begleiter() { return this.eintrag(this.daten.begleiter) || this.daten.team[0] || null; },
  setBegleiter(uid) { if (this.eintrag(uid)) { this.daten.begleiter = uid; this.speichern(); } },
  kampfGezaehlt() { this.daten.kaempfe = (this.daten.kaempfe || 0) + 1; this.speichern(); return this.daten.kaempfe; },
  // Ort und Wildmonster-Verstecke
  setOrt(o) { this.daten.ort = o; this.speichern(); },
  wildZuletzt(vid) { const w = this.daten.wild[vid]; return w ? Date.parse(w.zuletzt) : 0; },
  setWildZuletzt(vid) { this.daten.wild[vid] = { zuletzt: jetzt() }; this.speichern(); },
  // Dialoge und Merker
  dialogFertig(id) { return !!(this.daten.dialoge[id] && this.daten.dialoge[id].fertig); },
  setDialogFertig(id) { this.daten.dialoge[id] = { fertig: true, am: jetzt() }; this.speichern(); },
  flag(k) { return !!this.daten.flags[k]; }, setFlag(k, v) { this.daten.flags[k] = v; this.speichern(); }
};
})();

/* =====================================================================
   LX.initInhalte(lernstoff, lernlogik, dialoge) – wird vom Lader (index.html) aufgerufen,
   sobald die drei JSON-Dateien aus daten/ geladen sind.
   LX.Lernstoff – Abfragen auf daten/lernstoff.json (Wörter, Netze, Abschnitte, Monster).
   LX.Lernlogik – Zahlen für Kampf, Level, Evolution, Wildmonster (daten/lernlogik.json).
   LX.Dialoge   – Gespräche (daten/dialoge.json).
   LX.Sammlung  – entdeckte Wörter (über LX.Spielstand gespeichert).
   LX.Monster   – Level, XP, Werte und Evolutionsbedingungen gefangener Monster (Game-Engine).
   Neu in 1.5: Alle Schwellen (Fangen, Erscheinen, Evolution, Wortzähler) werden aus den Daten
   berechnet, nicht aus festen Zahlen. Gemeinsame Netze (ser, Kleine Helfer, Fragen) zählen einmal.
   ===================================================================== */
(function () {
// {{w_id}} Wort aus dem Lernstoff (farbig, schaltet frei), {{w_id:k}} klein geschrieben, {{w_id|Text}} anderer Anzeigetext
LX.WORT_RE = /\{\{(\w+)(:k)?(?:\|([^}]*))?\}\}/g;
// alle Wort-IDs, die in Texten stecken (für Wortzähler und Datenprüfung)
LX.wortIdsIn = function (texte) {
  const out = []; (texte || []).forEach(t => String(t || '').replace(LX.WORT_RE, (m, id) => { if (!out.includes(id)) out.push(id); return m; }));
  return out;
};

LX.initInhalte = function (raw, logik, dlg) {
  raw = Object.assign({ lehrwerke: [], wortnetze: [], monster: [], woerter: [] }, raw || {});
  const idx = { woerter: {}, netze: {}, abschnitte: {}, einheiten: {}, monster: {} };
  raw.woerter.forEach(w => idx.woerter[w.id] = w);
  raw.wortnetze.forEach(n => idx.netze[n.id] = n);
  raw.monster.forEach(m => idx.monster[m.id] = m);
  raw.lehrwerke.forEach(lw => lw.baende.forEach(bd => bd.einheiten.forEach(e => {
    idx.einheiten[e.id] = Object.assign({}, e, { band: bd.id, lehrwerk: lw.id });
    (e.abschnitte || []).forEach(a => idx.abschnitte[a.id] = Object.assign({}, a, { einheit: e.id }));
  })));
  const L = LX.Lernstoff = {
    raw,
    wort: id => idx.woerter[id], netz: id => idx.netze[id], abschnitt: id => idx.abschnitte[id], einheit: id => idx.einheiten[id],
    // 1.9.5: umbenannte Monster (monsterAlias) werden auch unter der alten ID gefunden
    monster: id => idx.monster[id] || idx.monster[(raw.monsterAlias || {})[id]],
    artId: id => idx.monster[id] ? id : ((raw.monsterAlias || {})[id] || id),
    entfernt: id => (raw.monsterEntfernt || []).includes(id),
    woerterImNetz: nid => raw.woerter.filter(w => w.wortnetz === nid),
    woerterImAbschnitt: aid => { const a = idx.abschnitte[aid]; return a ? a.wortnetze.flatMap(n => L.woerterImNetz(n)) : []; },
    abschnittVonWort: wid => { const w = idx.woerter[wid], n = w && idx.netze[w.wortnetz]; return n && n.abschnitte ? idx.abschnitte[n.abschnitte[0]] : null; },
    abschnitteDerEinheit: eid => Object.values(idx.abschnitte).filter(a => a.einheit === eid),
    spielbareAbschnitte: () => Object.values(idx.abschnitte).filter(a => a.spielbar),
    // Netze der spielbaren Abschnitte, jedes nur einmal (beim ersten Abschnitt, in dem es vorkommt)
    spielbareNetze() { const seen = new Set(), out = []; L.spielbareAbschnitte().forEach(a => a.wortnetze.forEach(n => { if (!seen.has(n)) { seen.add(n); out.push({ netz: n, abschnitt: a.id }); } })); return out; },
    // „Unidad 1 · ¡Acércate!“ bzw. „Unidad 1 · A – En el recreo“
    label(aid) {
      const a = idx.abschnitte[aid]; if (!a) return ''; const e = idx.einheiten[a.einheit];
      const head = (e.typ === 'unidad' ? 'Unidad ' : 'Módulo ') + e.nummer;
      return head + ' · ' + (a.typ === 'acercate' ? a.titel : a.typ + ' – ' + a.titel);
    },
    einheitLabel(eid) { const e = idx.einheiten[eid]; return e ? (e.typ === 'unidad' ? 'Unidad ' : 'Módulo ') + e.nummer + ' · ' + e.titel : ''; },
    // Zahl aller Wörter der spielbaren Abschnitte, gemeinsame Netze nur einmal
    gesamt() { return L.spielbareNetze().reduce((s, x) => s + L.woerterImNetz(x.netz).length, 0); }
  };
  // Datenprüfung: jede Referenz muss existieren (Hinweise nur in der Konsole)
  raw.woerter.forEach(w => { if (!idx.netze[w.wortnetz]) console.warn('Wort ohne gültiges Wortnetz:', w.id); });
  raw.wortnetze.forEach(n => { if (n.monster && !idx.monster[n.monster]) console.warn('Wortnetz mit unbekanntem Monster:', n.id); (n.abschnitte || []).forEach(a => { if (!idx.abschnitte[a]) console.warn('Wortnetz mit unbekanntem Abschnitt:', n.id, a); }); });

  LX.Lernlogik = logik || {};
  LX.Dialoge = (dlg && dlg.dialoge) || {};
  // Prüfung: alle Wort-IDs in Dialogen müssen im Lernstoff stehen
  Object.entries(LX.Dialoge).forEach(([did, d]) => LX.wortIdsIn((d.zeilen || []).concat(d.danach || []).map(z => z.text)).forEach(id => { if (!idx.woerter[id]) console.warn('Unbekanntes Wort im Dialog', did, id); }));
};

// Sammlung: dünne Schicht über dem Spielstand
LX.Sammlung = {
  has(id) { return LX.Spielstand.hatWort(id); },
  add(id) { return LX.Lernstoff.wort(id) ? LX.Spielstand.wortEntdeckt(id) : false; },
  count() { return LX.Spielstand.wortIds().filter(id => LX.Lernstoff.wort(id)).length; },
  countIn(ids) { return ids.filter(id => LX.Spielstand.hatWort(id)).length; }
};

// Monster: Werte, Level, XP, LP, Evolution – je gefangenem Exemplar (uid). Alle Zahlen aus LX.Lernlogik.
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff;
const M = LX.Monster = {
  cfg() { return LX.Lernlogik; },
  gefangen(art) { return SP().hatArt(art); },
  material(art) { return SP().material(art); },
  level(xp) { let lv = 1; this.cfg().level.xpFuerLevel.forEach((v, i) => { if (xp >= v) lv = i + 1; }); return lv; },
  xpFuerLevel(lv) { return this.cfg().level.xpFuerLevel[Math.max(0, lv - 1)] || 0; },
  woerter(art) { const m = LS().monster(art), alle = m ? LS().woerterImNetz(m.wortnetz) : []; return { gefunden: alle.filter(w => LX.Sammlung.has(w.id)).length, gesamt: alle.length }; },
  // Fangschwelle aus den Daten: kampf.fangNetzMin × Größe des Wortnetzes (aufgerundet)
  fangSchwelle(art) { return Math.ceil(this.woerter(art).gesamt * this.cfg().kampf.fangNetzMin); },
  // ab so vielen entdeckten Wörtern taucht ein Monster im Tutorial auf: mindestens kampf.minWoerter, aber nie unter der Fangschwelle
  erscheintAb(art) { return Math.max(this.cfg().kampf.minWoerter || 0, this.fangSchwelle(art)); },
  // Grundwerte einer Art auf einem Level (für Wildmonster und eigene Exemplare)
  artWerte(art, lv) {
    const m = LS().monster(art), Lv = this.cfg().level, b = m.basis; let atk = b.atk, def = b.def, lp = b.lp;
    for (let l = 2; l <= lv; l++) { lp += Lv.bonusLp; if (l % 2 === 0) atk += Lv.bonusAtkOderDef; else def += Lv.bonusAtkOderDef; }
    return { art, name: m.name, level: lv, atk, def, lp, lpMax: lp };
  },
  // 1.8: natürliche Erholung in echter Zeit – heilung.erholungProStunde × volle LP pro Stunde seit dem letzten Schaden (Zeitstempel schadenAm)
  zeitVersatzMs: 0,                                  // nur für Tests: verschiebt „jetzt“
  jetzt() { return Date.now() + this.zeitVersatzMs; },
  erholRate() { const H = this.cfg().heilung || {}; return H.erholungProStunde || 0; },
  schadenJetzt(e, lpMax) {
    if (!e.schaden) return 0; const H = this.cfg().heilung || {}, r = this.erholRate(), M = lpMax || 0;
    if (H.erholungAuchBeiNull === false && e.schaden >= M) return e.schaden;
    const h = e.schadenAm ? Math.max(0, this.jetzt() - Date.parse(e.schadenAm)) / 3600000 : 0;
    return Math.max(0, e.schaden - Math.floor(h * r * M));
  },
  // Millisekunden, bis ein Exemplar wieder lpZiel LP hat (Standard: volle LP); 0 = schon erreicht, null = keine Erholung
  erholtIn(uid, lpZiel) {
    const e = SP().eintrag(uid), w = this.werte(uid); if (!e || !w) return 0;
    const ziel = lpZiel == null ? w.lpMax : Math.min(w.lpMax, lpZiel); if (w.lp >= ziel) return 0;
    const r = this.erholRate(); if (!r || !w.lpMax) return null;
    const noetig = e.schaden - (w.lpMax - ziel), h = noetig / (r * w.lpMax);
    return Math.max(0, Date.parse(e.schadenAm) + h * 3600000 - this.jetzt());
  },
  kampfbereit(uid) { const w = this.werte(uid); return !!w && w.lp > 0; },
  werte(uid) {
    const e = SP().eintrag(uid); if (!e) return null;
    const Lv = this.cfg().level, lv = this.lvVon(e), w = this.artWerte(e.art, lv), amLimit = this.amLimit(e);
    const unten = Lv.xpFuerLevel[lv - 1] || 0, oben = Lv.xpFuerLevel[lv];
    const lpJetzt = Math.max(0, w.lpMax - this.schadenJetzt(e, w.lpMax));
    return Object.assign(w, { uid, xp: e.xp, stufe: e.stufe || 1, lp: lpJetzt, angeschlagen: lpJetzt < w.lpMax * 0.5, grenze: amLimit && oben != null, levelGrenze: this.grenze(e),
      xpIn: amLimit && oben != null ? oben - unten : e.xp - unten, xpSpanne: oben != null ? oben - unten : null, xpNaechst: oben != null ? oben : null });
  },
  setLp(uid, lp) { const e = SP().eintrag(uid); if (!e) return; const w = this.werte(uid); e.schaden = Math.max(0, w.lpMax - Math.max(0, Math.round(lp))); e.schadenAm = e.schaden ? new Date(this.jetzt()).toISOString() : null; SP().speichern(); },
  begleiter() { const e = SP().begleiter(); return e ? this.werte(e.uid) : null; },
  team() { return SP().team().map(e => this.werte(e.uid)); },
  // 2.0.2: Level-Grenze je Stufe (lernlogik.balance.levelGrenze) – darüber erst nach dem Verschmelzen
  grenze(e) { const G = ((this.cfg().balance || {}).levelGrenze) || {}, g = G[(e && e.stufe) || 1]; return g ? +g : Infinity; },
  lvVon(e) { return Math.min(this.level(e.xp), this.grenze(e)); },
  amLimit(e) { return this.level(e.xp) >= this.grenze(e); },
  xpGeben(uid, n) {
    const e = SP().eintrag(uid); if (!e || !n) return null;
    const alt = this.lvVon(e), tab = this.cfg().level.xpFuerLevel, g = this.grenze(e);
    const decke = isFinite(g) && tab[g] != null ? tab[g] - 1 : Infinity;              // knapp unter der Schwelle zum nächsten Level
    const vorher = e.xp, gekappt = e.xp + n > decke;
    if (e.xp < decke) e.xp = Math.min(e.xp + n, decke); SP().speichern();
    return { alt, neu: this.lvVon(e), xp: e.xp, n: Math.max(0, e.xp - vorher), gekappt };
  },
  // 2.0: Evolution ausschließlich durch Verschmelzen – Level UND Wörter UND Merge-Material (Werte zentral in lernlogik.evolution)
  maxStufe(art) { const m = LS().monster(art); return m && m.stufen ? m.stufen.length : 1; },
  stufenRegel(art, stufe) {
    const E = this.cfg().evolution || {}, s = (E.stufen || {})[stufe]; if (!s || stufe > this.maxStufe(art)) return null;
    const z = (E.zusatz || {})[art] || {}, zs = z[stufe] || {};
    return { stufe, minLevel: s.minLevel, anteilWoerter: s.anteilWoerter, material: s.material, woerterNoetig: zs.woerterNoetig || z.woerterNoetig || [], abEinheit: zs.abEinheit || z.abEinheit || E.standardEinheit };
  },
  woerterFuerStufe(art, s) { return Math.ceil(this.woerter(art).gesamt * (s.anteilWoerter || 0)); },
  evoStatus(uid) {
    const w = this.werte(uid), e = SP().eintrag(uid), next = this.stufenRegel(w.art, w.stufe + 1);
    const alle = [2, 3].map(st => this.stufenRegel(w.art, st)).filter(Boolean);
    if (!next) return { stufe: w.stufe, next: null, moeglich: false, alle };
    const wo = this.woerter(w.art), soll = this.woerterFuerStufe(w.art, next), fehlend = next.woerterNoetig.filter(id => !LX.Sammlung.has(id));
    const ein = LS().einheit(next.abEinheit), mat = (e && e.material) || 0;
    const req = {
      level: { soll: next.minLevel, ist: w.level, ok: w.level >= next.minLevel },
      woerter: { soll, ist: wo.gefunden, gesamt: wo.gesamt, fehlend, ok: wo.gefunden >= soll && !fehlend.length },
      material: { soll: next.material, ist: mat, ok: mat >= next.material },
      einheit: { id: next.abEinheit, label: ein ? LS().einheitLabel(ein.id) : next.abEinheit, ok: !next.abEinheit || !!(ein && ein.spielbar) }
    };
    return { stufe: w.stufe, next, req, moeglich: req.level.ok && req.woerter.ok && req.material.ok && req.einheit.ok, alle };
  },
  // Verschmelzen: verbraucht das Material, Stufe +1, kleiner XP-Bonus (merge.bonusXp); bewusst ausgelöst in der Monstersammlung
  verschmelzen(uid) {
    const st = this.evoStatus(uid), e = SP().eintrag(uid); if (!st.moeglich || !e) return false;
    e.material -= st.next.material; e.stufe = st.next.stufe; e.xp += ((this.cfg().merge || {}).bonusXp || 0);
    SP().vorgang({ typ: 'merge', art: e.art, stufe: e.stufe, material: st.next.material }, 'sammlung'); SP().speichern(); return true;
  },
  entwickeln(uid) { return this.verschmelzen(uid); }
};

  LX.Speech = {
    ok: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window, voice: null,
    init() {
      if (!this.ok) return;
      const pick = () => { const vs = speechSynthesis.getVoices() || []; this.voice = vs.find(v => /^es[-_]ES/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null; };
      pick(); try { speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; }
    },
    speak(text) {
      if (!this.ok) return false;
      try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; if (this.voice) u.voice = this.voice; u.rate = 0.85; speechSynthesis.speak(u); return true; }
      catch (e) { return false; }
    }
  };
  LX.Speech.init();
})();

/* =====================================================================
   LX.State, LX.Text, LX.Input, LX.UI
   ===================================================================== */
(function () {
/* ---------- Spielerzustand der Sitzung (Figurwahl) ---------- */
const S = LX.State = {
  figur: 'pedro',
  get name() { return this.figur === 'sofia' ? 'Sofía' : 'Pedro'; },
  load() {
    try { const v = LX.Spielstand.daten.profil.figur; if (v === 'pedro' || v === 'sofia') this.figur = v; } catch (e) {}
    try { const q = new URLSearchParams(location.search).get('figur') || location.hash.slice(1); if (q === 'sofia' || q === 'pedro') this.figur = q; } catch (e) {}
  },
  set(f) { this.figur = f; LX.Spielstand.daten.profil.figur = f; LX.Spielstand.speichern(); }
};

/* ---------- Texte: {name}, {tip} und Genus {o|a} ---------- */
LX.Text = {
  fmt(s) {
    // Wort-Platzhalter {{w_id|Text}} vor der Genus-Regel {a|b} schützen
    const keep = []; s = String(s).replace(/\{\{[^}]*\}\}/g, m => { keep.push(m); return '\u0001' + (keep.length - 1) + '\u0001'; });
    return s.replace(/\{name\}/g, S.name)
      .replace(/\{tip\}/g, LX.Content.tips[LX.UI && LX.UI.isTouch ? 'touch' : 'keys'])
      .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => S.figur === 'sofia' ? b : a)
      .replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
  },
  with(s, extra) { return this.fmt(Object.keys(extra || {}).reduce((t, k) => t.split('{' + k + '}').join(extra[k]), s)); }
};

/* ---------- Eingabe: liefert nur eine Richtung ---------- */
const I = LX.Input = {
  touch: { x: 0, y: 0 },
  isTouch() { return (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window || (window.matchMedia && matchMedia('(pointer: coarse)').matches); },
  vector(k) {
    let x = 0, y = 0;
    if (k) { if (k.A.isDown || k.LEFT.isDown) x -= 1; if (k.D.isDown || k.RIGHT.isDown) x += 1; if (k.W.isDown || k.UP.isDown) y -= 1; if (k.S.isDown || k.DOWN.isDown) y += 1; }
    if (x || y) { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }   // diagonal nicht schneller
    return { x: this.touch.x, y: this.touch.y };
  },
  initTouch(onAction) {
    const stick = document.getElementById('stick'), knob = document.getElementById('knob'), ab = document.getElementById('abtn'), RAD = 46;
    let id = null;
    const upd = e => { const b = stick.getBoundingClientRect(); let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2); const l = Math.hypot(dx, dy);
      if (l > RAD) { dx = dx / l * RAD; dy = dy / l * RAD; } knob.style.transform = `translate(${Math.round(dx / 4) * 4}px,${Math.round(dy / 4) * 4}px)`;
      let vx = dx / RAD, vy = dy / RAD; if (Math.hypot(vx, vy) < 0.18) { vx = 0; vy = 0; } this.touch = { x: vx, y: vy }; };
    const end = e => { if (e.pointerId !== id) return; id = null; this.touch = { x: 0, y: 0 }; knob.style.transform = ''; };
    stick.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { stick.setPointerCapture(id); } catch (_) {} upd(e); });
    stick.addEventListener('pointermove', e => { if (e.pointerId === id) upd(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => stick.addEventListener(ev, end));
    ab.addEventListener('pointerdown', e => { e.preventDefault(); ab.classList.add('down'); onAction(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => ab.addEventListener(ev, () => ab.classList.remove('down')));
  }
};

/* ---------- Text-Bausteine ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
LX.esc = esc;
// [[…]] = Spanisch (farbig), {{w_id}} = Wort aus dem Lernstoff (farbig + freischalten), {{w_id:k}} klein geschrieben
function tokens(s) {
  const out = [], re = /\[\[(.+?)\]\]|\{\{(\w+)(:k)?(?:\|([^}]*))?\}\}/g; let i = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > i) out.push({ t: s.slice(i, m.index) });
    if (m[1] != null) out.push({ t: m[1], es: true });
    else { const w = LX.Lernstoff.wort(m[2]); let t = m[4] != null ? m[4] : (w ? w.es : m[2]); if (m[3]) t = t.charAt(0).toLowerCase() + t.slice(1);
      // 2.5: im Fließtext ohne Zusätze wie „(Pl. …)“, „(= …)“, „+ sust.“; nach deutschem Artikel ohne spanischen Artikel („die Küche“ → „die cocina“ statt „die la cocina“)
      if (m[4] == null && w) { t = t.replace(/\s*\([^)]*\)/g, '').replace(/\s*\+\s*(sust|Satz)\.?$/i, '').trim();
        if (/(?:^|\s)(der|die|das|den|dem|des|ein|eine|einen|einem|mein|meine|dein|deine|sein|seine|ihr|ihre|euer|eure|unser|unsere|kein|keine)\s$/i.test(s.slice(0, m.index))) t = t.replace(/^(el|la|los|las|un|una)\s+/i, ''); }
      out.push({ t, es: true, word: m[2] }); }
    i = re.lastIndex;
  }
  if (i < s.length) out.push({ t: s.slice(i) });
  return out;
}
LX.richText = s => tokens(LX.Text.fmt(s)).map(k => k.es ? `<em class="es">${esc(k.t)}</em>` : esc(k.t)).join('');
function renderTokens(tk, n, neu) {
  let html = '', left = n;
  const wrap = (t, k) => t ? (k.es ? `<em class="es${k.word && neu.includes(k.word) ? ' neu' : ''}">${esc(t)}</em>` : esc(t)) : '';
  for (const k of tk) { const a = k.t.slice(0, Math.max(0, left)), b = k.t.slice(Math.max(0, left)); left -= k.t.length; html += wrap(a, k) + (b ? `<span class="ghost">${wrap(b, k)}</span>` : ''); }
  return html;
}

const UI = LX.UI = {
  screen: 'start', talk: null, menu: false, pending: false, isTouch: false, card: null, wordsOpen: false, monOpen: false,
  isBlocking() { return this.screen !== 'game' || !!this.talk || this.menu || !!this.card || this.wordsOpen || this.monOpen || !!(LX.Dojo && LX.Dojo.offen) || !!(LX.Netzkarte && LX.Netzkarte.offen) || !!(LX.Evo && LX.Evo.offen) || !!(LX.Arzt && LX.Arzt.offen) || !!(LX.Inventar && LX.Inventar.offen) || !!(LX.Shop && LX.Shop.offen) || !!(LX.Quests && LX.Quests.offen) || !!(LX.Team && LX.Team.offen); },
  init() {
    const ids = ['start', 'hud', 'hint', 'hintName', 'hintAct', 'dialog', 'dlgName', 'dlgText', 'dlgMore', 'dlgFace', 'dlgFaceBox', 'menu', 'touch', 'hudName', 'hudLoc', 'hudFace', 'toast', 'ctrlBox', 'resetBox', 'menuWho',
      'wordcard', 'wcNew', 'wcEs', 'wcDe', 'wcCtx', 'wcCount', 'wcSpeak', 'words', 'wordsList', 'wordsSum', 'wordsCount', 'wordsBtn', 'monsters', 'monBtn', 'hudCount', 'dojoBtn', 'dojoBadge', 'ferienBtn', 'hudFortuna', 'hudLv', 'invBtn', 'menuLv'];
    this.el = {}; ids.forEach(i => this.el[i] = document.getElementById(i));
    this.speakerSvg = this.el.wcSpeak.innerHTML; this.neuWortText = this.el.wcNew.textContent;
    this.isTouch = I.isTouch(); document.body.classList.toggle('touch-on', this.isTouch);
    document.querySelectorAll('.k-keys').forEach(e => e.hidden = this.isTouch);
    document.querySelectorAll('.k-touch').forEach(e => e.hidden = !this.isTouch);
    this.cards = [...document.querySelectorAll('.card')];
    this.cards.forEach(cd => cd.addEventListener('click', () => this.select(cd.dataset.figur)));
    $('#goBtn').addEventListener('click', () => this.start());
    this.select(S.figur);
    this.animateCards();
    document.addEventListener('keydown', e => this.onKey(e));
    this.el.dialog.addEventListener('pointerdown', e => { e.preventDefault(); this.advance(); });
    this.el.wordcard.addEventListener('pointerdown', e => { if (e.target.closest('.speak')) return; e.preventDefault(); this.advance(); });
    this.el.wcSpeak.addEventListener('click', () => { const w = LX.Lernstoff.wort(this.card); if (w) LX.Speech.speak(w.es); });
    $('#menuBtn').addEventListener('click', () => this.toggleMenu());
    this.el.wordsBtn.addEventListener('click', () => this.openWords());
    this.el.monBtn.addEventListener('click', () => this.openMonsters());
    this.el.dojoBtn.addEventListener('click', () => LX.Dojo.open());
    if (this.el.invBtn) this.el.invBtn.addEventListener('click', () => LX.Inventar.open());
    setInterval(() => this.updateDojoBadge(), 60000);
    this.el.menu.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) this.menuAct(b.dataset.act); else if (e.target === this.el.menu) this.closeMenu(); });
    this.el.words.addEventListener('click', e => {
      const say = e.target.closest('[data-say]'); if (say) { const w = LX.Lernstoff.wort(say.dataset.say); if (w) LX.Speech.speak(w.es); return; }
      if (e.target.closest('[data-act]') || e.target === this.el.words) this.closeWords();
    });
    I.initTouch(() => this.action());
    ['gesturestart', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
    this.updateWordsBtn(false);
  },
  onKey(e) {
    const k = e.key;
    if (this.screen === 'battle') return;                      // Kampf hat eigene Tasten (LX.Battle)
    if (this.screen === 'start') {
      if (['ArrowLeft', 'a', 'A'].includes(k)) { e.preventDefault(); this.select('pedro'); }
      else if (['ArrowRight', 'd', 'D'].includes(k)) { e.preventDefault(); this.select('sofia'); }
      else if (['Enter', ' ', 'e', 'E'].includes(k)) { e.preventDefault(); this.start(); }
      return;
    }
    if (k === 'Escape' && LX.Evo && LX.Evo.offen) { e.preventDefault(); return; }
    if (k === 'Escape' && LX.Netzkarte && LX.Netzkarte.offen) { e.preventDefault(); LX.Netzkarte.close(); return; }
    if (k === 'Escape' && LX.Dojo && LX.Dojo.offen) { e.preventDefault(); LX.Dojo.close(); return; }
    if (k === 'Escape' && LX.Arzt && LX.Arzt.offen) { e.preventDefault(); LX.Arzt.close(); return; }
    if (k === 'Escape' && LX.Inventar && LX.Inventar.offen) { e.preventDefault(); LX.Inventar.close(); return; }
    if (k === 'Escape' && LX.Shop && LX.Shop.offen) { e.preventDefault(); LX.Shop.close(); return; }
    if (k === 'Escape' && LX.Team && LX.Team.offen) { e.preventDefault(); LX.Team.close(); return; }
    if (k === 'Escape' && LX.Quests && LX.Quests.offen) { e.preventDefault(); if (!LX.Quests.lauf) LX.Quests.close(); return; }
    if (k === 'Escape') { e.preventDefault(); if (this.talk || this.card) this.closeTalk(); else if (this.wordsOpen) this.closeWords(); else if (this.monOpen) { if (!(LX.Evo && LX.Evo.offen) && !(LX.Sammelbuch && LX.Sammelbuch.busy)) this.closeMonsters(); } else if (this.menu) this.closeMenu(); else this.openMenu(); return; }
    if (this.menu || this.wordsOpen || this.monOpen || (LX.Dojo && LX.Dojo.offen) || (LX.Netzkarte && LX.Netzkarte.offen) || (LX.Evo && LX.Evo.offen) || (LX.Arzt && LX.Arzt.offen) || (LX.Inventar && LX.Inventar.offen) || (LX.Shop && LX.Shop.offen) || (LX.Team && LX.Team.offen) || (LX.Quests && LX.Quests.offen)) return;
    if (k === 'e' || k === 'E' || k === 'Enter') { e.preventDefault(); if (!e.repeat) this.action(); }
  },
  action() {
    if (this.screen !== 'game' || this.menu || this.wordsOpen || this.monOpen || (LX.Dojo && LX.Dojo.offen) || (LX.Arzt && LX.Arzt.offen) || (LX.Inventar && LX.Inventar.offen) || (LX.Shop && LX.Shop.offen) || (LX.Team && LX.Team.offen) || (LX.Quests && LX.Quests.offen)) return;
    if (this.talk || this.card) this.advance(); else if (LX.Game) LX.Game.interact();
  },
  select(f) { S.set(f); this.cards.forEach(cd => cd.setAttribute('aria-pressed', cd.dataset.figur === f ? 'true' : 'false')); },
  animateCards() {
    const items = this.cards.map(cd => { const g = cd.querySelector('canvas').getContext('2d'); g.imageSmoothingEnabled = false; return { cd, g, sheet: LX.Art.getChar(cd.dataset.figur) }; });
    const t0 = performance.now();
    const loop = t => {
      if (this.screen === 'start') { const step = Math.floor((t - t0) / 150);
        items.forEach(o => { const sel = o.cd.getAttribute('aria-pressed') === 'true', neu = o.sheet.height > 96 && LX.Art.GANG;
          const f = neu ? (sel ? LX.Art.GANG.bild[Math.floor((t - t0) / 70) % 8] : [0, 0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 10][step % 12]) : (sel ? [1, 0, 2, 0][step % 4] : [0, 0, 0, 0, 3, 3, 3, 3][step % 8]);
          o.g.clearRect(0, 0, 16, 24); o.g.drawImage(o.sheet, (f & 3) * 16, (f >> 2) * 96, 16, 24, 0, 0, 16, 24); }); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  start() {
    if (this.screen !== 'start') return;
    if (!window.Phaser) { this.toast('Die Spiel-Engine ist nicht geladen.'); return; }
    // 1.9.6.1: Welt noch nicht fertig → Startbild bleibt, es geht automatisch los, sobald sie bereit ist
    if (!(LX.Game && LX.Game.scene)) { this.startWunsch = true; this.toast('Einen Moment – das Spiel lädt noch. Es geht gleich los.', 6000); return; }
    this.screen = 'game';
    this.el.start.hidden = true; this.el.hud.hidden = false; this.el.touch.hidden = !this.isTouch;
    this.el.hudName.textContent = S.name; LX.Art.portrait(this.el.hudFace, S.figur); this.updateWordsBtn(false); this.updateDojoBadge(); this.updateFortuna(); this.updateSpieler(); if (LX.Quests) LX.Quests.updateHud();
    if (document.activeElement) document.activeElement.blur();
    if (LX.Game && LX.Game.scene) this.go(); else this.pending = true;
  },
  sceneReady() { if (this.pending) { this.pending = false; this.go(); } else if (this.startWunsch && this.screen === 'start') { this.startWunsch = false; this.start(); } },
  go() {
    LX.Game.start(S.figur);
    if (!LX.Spielstand.flag('introGesehen')) { LX.Spielstand.setFlag('introGesehen', true); setTimeout(() => { if (this.screen === 'game') this.openDialog(LX.Content.intro.name, LX.Content.intro.pages); }, 450); }
  },
  backToStart() { this.ringLv = null;
    this.closeMenu(); this.closeTalk(); this.closeWords(); this.closeMonsters(); this.screen = 'start';
    this.el.hud.hidden = true; this.el.touch.hidden = true; this.el.hint.hidden = true; this.el.start.hidden = false;
    I.touch = { x: 0, y: 0 }; LX.Game.toStart();
    const sel = this.cards.find(c => c.dataset.figur === S.figur); if (sel) sel.focus();
  },
  showHud(on) { const qt = document.getElementById('qTrack'); if (qt) { if (!on) qt.hidden = true; else if (LX.Quests) setTimeout(() => LX.Quests.updateHud(), 0); } this.el.hud.hidden = !on; this.el.touch.hidden = !on || !this.isTouch; if (!on) this.el.hint.hidden = true; },
  setHint(name, act) { if (!name || this.isBlocking()) { this.el.hint.hidden = true; return; } this.el.hintAct.textContent = act || 'Sprechen'; this.el.hintName.textContent = '· ' + name; this.el.hint.hidden = false; },
  // Wortzähler pro Raum/Bereich (1.5): verrät nur die Zahl, nicht den Ort
  setZaehler(a, b) {
    const e = this.el && this.el.hudCount; if (!e) return;
    if (a == null || !b) { e.hidden = true; return; }
    const T = LX.Content.zaehler; e.textContent = LX.Text.with(a >= b ? T.voll : T.text, { a, b }); e.classList.toggle('voll', a >= b); e.hidden = false;
  },
  setLocation(name, full) { const t = full ? name : LX.Content.village + ' · ' + name; if (this.el.hudLoc.textContent !== t) this.el.hudLoc.textContent = t; this.lastLoc = t; },

  /* ---------- Gespräche ----------
     zeilen: [{ name, look, text } | { name, look, geste, spieler:true }]  – Callback onLine(zeile) für Emotes/Gesten in der Welt */
  openTalk(zeilen, opts) {
    this.closeTalk(true);
    this.talk = { zeilen, i: -1, opts: opts || {}, queue: [] };
    this.el.dialog.hidden = false; this.el.hint.hidden = true;
    this.nextLine();
  },
  // einfache Form für Schilder und Personen auf der Hub-Map
  openDialog(name, pages, onClose, look) { this.openTalk(pages.map(t => ({ name, look, text: t })), { onClose }); },
  nextLine() {
    const T = this.talk; T.i++;
    if (T.i >= T.zeilen.length) { this.closeTalk(); return; }
    const z = T.zeilen[T.i], e = this.el;
    e.dlgName.textContent = LX.Text.fmt(z.name || ''); e.dlgName.hidden = !z.name; e.dlgName.classList.toggle('player', !!z.spieler);
    e.dlgFaceBox.hidden = !z.look; if (z.look) LX.Art.portrait(e.dlgFace, z.look);
    e.dlgText.classList.toggle('geste', !!z.geste);
    const text = z.geste ? '( ' + (LX.Content.gesten[z.geste] || z.geste) + ' )' : z.text;
    T.tk = tokens(LX.Text.fmt(text)); T.len = T.tk.reduce((a, t) => a + t.t.length, 0); T.n = 0;
    T.neu = T.tk.filter(t => t.word && !LX.Sammlung.has(t.word)).map(t => t.word).filter((v, i, a) => a.indexOf(v) === i);
    e.dlgMore.hidden = true; clearInterval(this.typer);
    const ms = LX.V60 ? LX.V60.textMs() : 24;   // 6.0: Text-Tempo aus den Optionen, Stimmen-Piepser
    if (ms) this.typer = setInterval(() => { T.n += 1; this.renderLine(); if (LX.Klang60 && !z.geste && T.n % 3 === 1) LX.Klang60.piep(z.look || z.name); if (T.n >= T.len) this.finishLine(); }, ms); else T.n = T.len;
    this.renderLine();
    if (T.opts.onLine) T.opts.onLine(z);
    if (!ms && this.talk === T) this.finishLine();
  },
  renderLine() { const T = this.talk; if (T) this.el.dlgText.innerHTML = renderTokens(T.tk, T.n, T.neu); },
  finishLine() {
    clearInterval(this.typer); this.typer = null; const T = this.talk; if (!T) return;
    T.n = T.len; this.renderLine(); this.el.dlgMore.hidden = false;
    this.el.dlgMore.textContent = T.i < T.zeilen.length - 1 ? '▼' : '■';
    // Wörter dieser Zeile: neue freischalten und zeigen, das erste Wort aussprechen
    const words = T.tk.filter(t => t.word).map(t => t.word);
    T.neu.forEach(id => { if (LX.Sammlung.add(id)) T.queue.push(id); });
    if (T.queue.length) this.showWord(T.queue.shift(), true);
    else if (words.length) { const w = LX.Lernstoff.wort(words[0]); if (w) LX.Speech.speak(w.es); }
    if (T.neu.length && T.opts.onNewWord) T.opts.onNewWord(T.neu);
  },
  advance() {
    const T = this.talk;
    if (!T) { if (this.card) this.closeWord(); return; }
    if (this.typer) { this.finishLine(); return; }
    if (T.queue.length) { this.showWord(T.queue.shift(), true); return; }
    this.closeWord(); this.nextLine();
  },
  closeTalk(silent) {
    clearInterval(this.typer); this.typer = null; this.closeWord();
    const T = this.talk; this.talk = null; this.el.dialog.hidden = true;
    if (T && !silent && T.opts.onClose) T.opts.onClose(T.i >= T.zeilen.length);
  },

  /* ---------- Wortkarte ---------- */
  showWord(id, isNew, label) {
    const LS = LX.Lernstoff, w = LS.wort(id); if (!w) return;
    const e = this.el, n = LS.netz(w.wortnetz), ab = LS.abschnittVonWort(id);
    this.card = id;
    e.wcEs.textContent = w.es; e.wcDe.textContent = w.de;
    e.wcCtx.textContent = (ab ? LS.label(ab.id) + ' · ' : '') + (n ? n.titel : '');
    // 2.0: label = „Schon entdeckt“ beim Wiederansehen; Merkhilfe auf der Karte, solange Unidad 2 an ist
    e.wcNew.textContent = isNew ? this.neuWortText : (label || this.neuWortText); e.wcNew.hidden = !isNew && !label; e.wordcard.classList.toggle('isnew', !!isNew); e.wordcard.classList.toggle('wieder', !isNew && !!label); e.wcSpeak.hidden = !LX.Speech.ok;
    { const mk = document.getElementById('wcMerk'); if (mk) { const an = !!(w.hinweis && LX.U2 && LX.U2.an()); mk.hidden = !an; mk.textContent = an ? w.hinweis : ''; } }
    e.wcCount.textContent = LX.Sammlung.count() + ' von ' + LS.gesamt() + ' Wörtern entdeckt';
    e.wordcard.classList.toggle('solo', !this.talk);
    { const ic = document.getElementById('wcIcon'); if (ic) ic.hidden = true; }
    e.wordcard.hidden = false; this.updateWordsBtn(isNew); LX.Speech.speak(w.es);
  },
  closeWord() { if (!this.card) return; this.card = null; this.el.wordcard.hidden = true; },
  updateWordsBtn(bump) {
    const b = this.el.wordsBtn; this.el.wordsCount.textContent = LX.Sammlung.count() + '/' + LX.Lernstoff.gesamt();
    if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); if (LX.Quests) LX.Quests.pruefe(); }
  },
  // 1.8: Fortuna in der Kopfzeile
  updateFortuna(bump) {
    const e = this.el && this.el.hudFortuna; if (!e || !LX.Spielstand.daten) return;
    const n = LX.Spielstand.fortuna(); e.setAttribute('aria-label', LX.Text.with(LX.Content.fortuna.hud, { n }));
    let ic = ''; try { if (LX.Art && LX.Art.itemIconUrl) ic = `<img src="${LX.Art.itemIconUrl('fortuna', 2)}" alt="">`; } catch (x) { console.warn(x); }
    e.innerHTML = ic + `<span>${n}</span>`;
    if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  },
  // 1.8.1: Spielerlevel in der Kopfzeile und im Menü
  updateSpieler() {
    if (!this.el || !LX.Spieler || !LX.Spielstand.daten) return; const lv = LX.Spieler.level();
    if (this.el.hudLv) this.el.hudLv.textContent = LX.Text.with(LX.Content.spieler.hud, { n: lv });
    try { this.xpRing(lv); } catch (x) { console.warn(x); }
    if (this.el.menuLv) this.el.menuLv.textContent = LX.Spieler.zeile();
  },
  // 2.0: XP-Ring um das Spielerbild – füllt sich mit den Spieler-XP, beim Aufstieg läuft er voll und beginnt von vorn
  xpRing(lv) {
    const c = document.getElementById('xpRing'), ava = document.getElementById('hudAva'); if (!c || !LX.Spieler) return;
    const U = 2 * Math.PI * 31, off = v => (U * (1 - v)).toFixed(2);
    const anteil = () => { const L = LX.Spieler.level(), st = LX.Spieler.cfg().xpFuerLevel || [0], unten = st[L - 1] || 0, oben = st[L], xp = LX.Spieler.xp();
      ava.title = oben == null ? '' : (xp - unten) + ' / ' + (oben - unten) + ' XP'; return oben == null ? 1 : Math.max(0, Math.min(1, (xp - unten) / Math.max(1, oben - unten))); };
    c.style.strokeDasharray = U.toFixed(2);
    if (this.ringLv == null) { c.style.transition = 'none'; c.style.strokeDashoffset = off(anteil()); void c.getBoundingClientRect(); c.style.transition = ''; }
    else if (lv > this.ringLv) {
      // Aufstieg: Ring läuft voll, blitzt auf, springt auf leer und füllt sich bis zum neuen Stand
      this.ringBusy = true; c.style.strokeDashoffset = off(1); clearTimeout(this.ringT);
      this.ringT = setTimeout(() => { ava.classList.add('flash', 'lvup'); c.style.transition = 'none'; c.style.strokeDashoffset = off(0); void c.getBoundingClientRect();
        setTimeout(() => { ava.classList.remove('flash'); c.style.transition = ''; c.style.strokeDashoffset = off(anteil()); this.ringBusy = false; }, 140);
        setTimeout(() => ava.classList.remove('lvup'), 1000); }, 950);
    } else if (!this.ringBusy) c.style.strokeDashoffset = off(anteil());
    this.ringLv = lv;
  },
  bumpInvBtn() { const b = this.el.invBtn; if (!b) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); },
  bumpMonBtn() { const b = this.el.monBtn; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); },

  /* ---------- Meine Wörter ---------- */
  openWords() {
    if (this.screen !== 'game') return; this.closeTalk(); this.closeMenu(); this.closeMonsters();
    const LS = LX.Lernstoff, svg = this.speakerSvg; let html = '';
    // jedes Wortnetz einmal (gemeinsame Netze von A und B stehen beim ersten Abschnitt), mit Zähler je Netz
    LS.spielbareNetze().forEach(({ netz: nid, abschnitt }) => {
      const n = LS.netz(nid), alle = LS.woerterImNetz(nid), ab = LS.abschnitt(abschnitt);
      const abs = (n && n.abschnitte && n.abschnitte.length > 1) ? 'Unidad ' + LS.einheit(ab.einheit).nummer + ' · ' + n.abschnitte.map(a => LS.abschnitt(a).typ).join(' und ') : LS.label(abschnitt);
      html += `<div class="wgroup">${esc(abs)} · ${esc(n ? n.titel : '')} <small>(${LX.Sammlung.countIn(alle.map(w => w.id))}/${alle.length})</small></div>`;
      alle.forEach(w => {
        html += LX.Sammlung.has(w.id)
          ? `<div class="wrow"><b lang="es">${esc(w.es)}</b><span>${esc(w.de)}</span>${LX.Speech.ok ? `<button class="speak" data-say="${esc(w.id)}" aria-label="Aussprache ${esc(w.es)}">${svg}</button>` : ''}</div>`
          : `<div class="wrow locked"><b>· · ·</b><span>noch nicht entdeckt</span></div>`;
      });
    });
    const rest = [...new Set(LS.spielbareAbschnitte().map(a => a.einheit))].flatMap(e => LS.abschnitteDerEinheit(e)).filter(a => !a.spielbar);
    if (rest.length) html += `<p class="wsoon">Noch nicht freigeschaltet: ${rest.map(a => esc(LS.label(a.id))).join(', ')}</p>`;
    this.el.wordsList.innerHTML = html;
    this.el.wordsSum.textContent = LX.Sammlung.count() + ' von ' + LS.gesamt() + ' Wörtern entdeckt';
    this.wordsOpen = true; this.el.words.hidden = false; this.el.hint.hidden = true;
    const b = this.el.words.querySelector('.btn'); if (b) b.focus();
  },
  closeWords() { if (!this.wordsOpen) return; this.wordsOpen = false; this.el.words.hidden = true; if (document.activeElement) document.activeElement.blur(); },

  /* ---------- Meine Monster: seit 2.0 das Monsterbuch (js/sammlung.js, LX.Sammelbuch) ---------- */
  openMonsters(art) { if (this.screen !== 'game') return; this.closeTalk(); this.closeMenu(); this.closeWords(); if (LX.Inventar) LX.Inventar.close(); LX.Sammelbuch.open(art); this.monOpen = true; this.el.hint.hidden = true; },
  closeMonsters() { if (!this.monOpen) return; this.monOpen = false; LX.Sammelbuch.close(); if (document.activeElement) document.activeElement.blur(); },
  setBegleiter(uid) { LX.Spielstand.setBegleiter(uid); if (LX.Team) LX.Team.nachBegleiter(uid); const w = LX.Monster.werte(uid); if (LX.Game) LX.Game.refreshBuddy(); this.toast(LX.Text.with(LX.Content.monsterUi.gewechselt, { monster: w ? w.name : '' }), 2500); },

  /* ---------- Menü ---------- */
  // Dojo-Badge: Zahl der heute fälligen Wörter (mit Obergrenze)
  updateDojoBadge() { if (!this.el || !this.el.dojoBadge || !LX.Leitner || !LX.Spielstand.daten) return; const n = LX.Leitner.badge(); this.el.dojoBadge.textContent = n > 99 ? '99+' : String(n); this.el.dojoBadge.hidden = !n; },
  updateFerienBtn() { if (this.el.ferienBtn) this.el.ferienBtn.textContent = LX.Kalender.ferienAn() ? LX.Content.ferien.an : LX.Content.ferien.aus; },
  openMenu() {
    if (this.screen !== 'game') return; this.closeTalk(); this.menu = true; this.el.hint.hidden = true; this.updateFerienBtn();
    const tb = document.getElementById('teamMenuBtn'); if (tb) tb.hidden = !(LX.Team && LX.Team.frei());   // 2.5: erst nach der Passierschein-Szene
    this.el.menuWho.textContent = S.name + ' · ' + (this.lastLoc || LX.Content.village); this.updateSpieler();
    this.el.menu.hidden = false; const b = this.el.menu.querySelector('.btn'); if (b) b.focus();
  },
  closeMenu() { if (!this.menu) return; this.menu = false; this.el.menu.hidden = true; this.el.ctrlBox.hidden = true; this.el.resetBox.hidden = true; $('#transferBox').hidden = true; if (document.activeElement) document.activeElement.blur(); },
  toggleMenu() { if (this.menu) this.closeMenu(); else this.openMenu(); },
  menuAct(a) {
    if (a === 'resume') this.closeMenu();
    else if (a === 'controls') this.el.ctrlBox.hidden = !this.el.ctrlBox.hidden;
    else if (a === 'switch') this.backToStart();
    else if (a === 'words') this.openWords();
    else if (a === 'monsters') this.openMonsters();
    else if (a === 'dojo') { this.closeMenu(); LX.Dojo.open(); }
    else if (a === 'inventar') { this.closeMenu(); LX.Inventar.open(); }
    else if (a === 'auftraege') { this.closeMenu(); LX.Quests.liste_open(); }
    else if (a === 'team') { this.closeMenu(); if (LX.Team) LX.Team.open(); }   // 2.5
    else if (a === 'ferien') { const an = !LX.Kalender.ferienAn(); LX.Kalender.setFerien(an); this.updateFerienBtn(); this.updateDojoBadge(); this.toast(an ? LX.Content.ferien.toastAn : LX.Content.ferien.toastAus); }
    else if (a === 'reset') this.el.resetBox.hidden = !this.el.resetBox.hidden;
    // Spielstand als Code übertragen (jede veröffentlichte Version hat ihren eigenen Browser-Speicher)
    else if (a === 'transfer') { const box = $('#transferBox'); box.hidden = !box.hidden; if (!box.hidden) $('#trOut').value = LX.Spielstand.alsCode(); }
    else if (a === 'tr-copy') { const t = $('#trOut'); t.focus(); t.select(); try { navigator.clipboard.writeText(t.value).then(() => this.toast('Code kopiert.'), () => this.toast('Bitte den markierten Code selbst kopieren.')); } catch (e) { this.toast('Bitte den markierten Code selbst kopieren.'); } }
    else if (a === 'tr-load') { LX.Spielstand.ausCode($('#trIn').value).then(ok => { if (!ok) { this.toast('Der Code ist ungültig.'); return; } $('#trIn').value = ''; LX.State.load(); this.updateWordsBtn(false); this.updateFortuna(); this.updateSpieler(); this.toast('Spielstand geladen.'); this.backToStart(); }); }
    else if (a === 'reset-yes') { LX.Spielstand.zuruecksetzen().then(() => { this.updateWordsBtn(false); this.updateFortuna(); this.updateSpieler(); this.toast('Spielstand zurückgesetzt.'); this.backToStart(); }); }
  },
  toast(msg, ms = 4000) { const t = this.el.toast; t.innerHTML = LX.richText(msg); t.hidden = false; clearTimeout(this.tt); this.tt = setTimeout(() => t.hidden = true, ms); },
  engineMissing() { document.getElementById('engineErr').hidden = false; document.getElementById('goBtn').disabled = true; }
};
})();

/* =====================================================================
   LX.Battle – rundenbasierter Kampf (Logik + HTML-Oberfläche), neu in 1.4
   Modi:  zaehmen   erster Kampf ohne eigenes Monster (Holamander): P/S greift mit Wörtern an, kein Schaden für P/S
          wild      Begleiter gegen Wildmonster: Schaden in beide Richtungen, Fangen, Niederlage möglich
          tutorial  Begleiter gegen die gekettete Serpiente: Hinweise, Fangversuch scheitert, Serpiente entkommt
   Reihenfolge: das eigene Monster beginnt, danach wechseln sich die Seiten ab.
   Angriff: Aufgabentypen im Wechsel (Zuordnung mit Teilschaden, Lückensatz, Deutsch → Spanisch, Spanisch → Deutsch),
            in den ersten Kämpfen nur Multiple Choice. Wörter: nur entdeckte Wörter des angreifenden Monsters.
   Schaden: LX.Battle.schaden(atk, def, wirkung, faktor) – Formel und alle Zahlen in LX.Lernlogik.kampf.
   Alle Texte aus LX.Content.battle / LX.Content.tutorial. Die Phaser-Szene „battle“ liefert Bühne und Animationen.
   ===================================================================== */
(function () {
const $ = id => document.getElementById(id), esc = s => LX.esc(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const PAAR_FARBEN = ['p0', 'p1', 'p2', 'p3'];

const B = LX.Battle = {
  active: false,
  // Schadensformel (Opus): ATK² / (ATK + DEF) × Wirkung × Serienfaktor, gerundet, mindestens kampf.schaden.min
  schaden(atk, def, wirkung, faktor) {
    if (!(wirkung > 0)) return 0;
    const K = LX.Lernlogik.kampf, roh = atk * atk / Math.max(1, atk + def) * wirkung * (faktor || 1);
    return Math.max(K.schaden.min || 1, Math.round(roh));
  },
  init() {
    if (this.el) return;
    this.el = { root: $('battle'), name: $('btName'), lv: $('btLv'), hp: $('btHp'), hpl: $('btHpl'), turn: $('btTurn'), ally: $('btAlly'), msg: $('btMsg'), q: $('btQ'), qs: $('btQs'), qw: $('btQw'), qc: $('btQc'),
      speak: $('btSpeak'), seal: $('btSeal'), ans: $('btAns'), act: $('btAct'), tip: $('btTip'), panel: $('btPanel') };
    this.el.ans.addEventListener('click', e => {
      const w = e.target.closest('button[data-wechsel]'); if (w) { if (!w.disabled && LX.Teamkampf) LX.Teamkampf.waehle(this, w.dataset.wechsel); return; }   // 2.5
      const m = e.target.closest('button[data-side]'); if (m && !m.disabled) { this.tapMatch(m.dataset.side, +m.dataset.i); return; }
      const b = e.target.closest('button[data-i]'); if (b && !b.disabled) this.answer(+b.dataset.i);
    });
    this.el.act.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled) this.doAction(b.dataset.a); });
    this.el.speak.addEventListener('click', () => { if (this.cur) LX.Speech.speak(this.cur.es); });
    this.el.tip.addEventListener('click', () => { this.el.tip.hidden = true; });
    // Antippen des Textfelds überspringt die Wartezeit (Rückmeldung blockiert den Kampf nicht)
    this.el.msg.addEventListener('click', () => this.skip());
    document.addEventListener('keydown', e => {
      if (!this.active) return;
      const k = e.key;
      if (this.phase === 'match' && /^[1-4]$/.test(k)) { e.preventDefault(); this.keyMatch(+k - 1); return; }
      if (/^[1-4]$/.test(k)) { const b = this.el.ans.querySelector(`button[data-i="${+k - 1}"]`); if (b && !b.disabled) { e.preventDefault(); this.answer(+k - 1); } }
      else if (k === 'Enter' || k === 'e' || k === 'E') { e.preventDefault(); if (this.pending) { this.skip(); return; } const b = this.el.act.querySelector('button:not([disabled])'); if (b) this.doAction(b.dataset.a); }
      else if (k === 'Escape') { e.preventDefault(); if (this.phase === 'done') this.doAction('fertig'); else if (this.mode !== 'tutorial') this.doAction('rueckzug'); }
    });
  },
  K() { return LX.Lernlogik.kampf; },
  T(k, extra) {
    let v = LX.Content.battle[k]; if (v && typeof v === 'object' && !Array.isArray(v)) v = v[extra && extra.sub];
    return LX.Text.with(Array.isArray(v) ? pick(v) : (v || ''), Object.assign({ monster: this.foe ? this.foe.name : '', ally: this.ally ? this.ally.name : LX.State.name }, extra || {}));
  },
  tip(k, extra, force) {
    if (this.mode !== 'tutorial' && !force) return;
    const flag = 'tip_' + k; if (this.tipsSeen[k]) return; this.tipsSeen[k] = true;
    const t = LX.Content.tutorial[k]; if (!t) return;
    this.el.tip.innerHTML = '<b>Tutorial</b> ' + LX.richText(LX.Text.with(t, Object.assign({ ally: this.ally ? this.ally.name : '' }, extra || {}))) + '<span class="tip-x">' + esc(LX.Content.tutorial.ok) + '</span>';
    this.el.tip.hidden = false; this.el.tip.classList.remove('pop'); void this.el.tip.offsetWidth; this.el.tip.classList.add('pop');
    LX.Spielstand.setFlag(flag, true);
  },

  // data: { monster: art, mode, scene, level }
  open(data) {
    this.init();
    const LS = LX.Lernstoff, K = this.K(), MO = LX.Monster, m = LS.monster(data.monster);
    const lv = data.level || (K.wildLevel || {})[data.monster] || 1;   // 2.5: Trainer geben das Level vor
    const fw = MO.artWerte(data.monster, lv);
    this.foe = Object.assign(fw, { lp: fw.lpMax, korrupt: data.korrupt != null ? !!data.korrupt : data.mode === 'tutorial', stufe: data.stufe || 1, angriff: m.angriff || 'greift an', netz: m.wortnetz });
    this.mode = data.mode; this.scene = data.scene; this.data = data; this.active = true;
    this.ally = null;
    if (this.mode !== 'zaehmen') { const a = MO.begleiter(); if (a) this.ally = Object.assign({}, a); else this.mode = 'zaehmen'; }
    this.teamKampf = false; if (data.team && LX.Teamkampf) LX.Teamkampf.open(this, data);   // 2.5: Teamkampf (Gegnerteam, eigenes Team bis 3, Wechsel)
    if (this.ally && this.ally.lp <= 0) this.ally.lp = 1;            // Sicherheitsnetz (Tutorial): nie mit 0 LP starten; sonst verhindert MapScene.kampfbereit den Kampf
    this.allyStartLp = this.ally ? this.ally.lp : 0;
    // 1.8.1: Begleiter-Bonus, wenn das Thema des Begleiters zum Gegner passt (lernlogik.begleiterBonus)
    this.quest = this.ally && LX.Quests ? LX.Quests.kampfQuest(this.foe.art, this.ally.art) : null;   // 1.9: zählt dieser Kampf für eine Monsterquest?
    this.themenBonus = this.ally && LX.Thema && LX.Thema.passt(this.ally.art, this.foe.art) ? LX.Thema.bonus() : 0;
    this.themenDef = this.themenBonus && LX.Thema.bonusDef ? LX.Thema.bonusDef() : 0;   // 2.0.2: Heimvorteil auch DEF
    if (this.themenBonus) { this.ally.atk += this.themenBonus; this.ally.def += this.themenDef; }
    this.foeBetaeubt = false; this.allyBetaeubt = false;
    this.fx = null; if (LX.Effekte) try { LX.Effekte.start(this); } catch (x) { console.warn('Effekte', x); this.fx = null; }   // 2.3: Statuseffekte der Evolutionsstufen
    Object.assign(this, { phase: 'start', serie: 0, fehlerFolge: 0, paare: K.paare, antworten: K.antworten, aufgabe: 0, richtig: 0, fang: 0, wrongQ: [], last: null, cur: null, result: null, pending: null, notedNoDamage: false, tipsSeen: {} });
    Object.keys(LX.Content.tutorial).forEach(k => { if (LX.Spielstand.flag('tip_' + k) && this.mode !== 'tutorial') this.tipsSeen[k] = true; });
    this.mcOnly = (LX.Spielstand.daten.kaempfe || 0) < K.mcKaempfe;
    // Angriffswörter: entdeckte Wörter des angreifenden Monsters (ohne eigenes Monster: die des Gegners)
    const angreiferNetz = this.ally ? LS.monster(this.ally.art).wortnetz : this.foe.netz;
    this.netzWoerter = LS.woerterImNetz(angreiferNetz);
    this.pool = this.netzWoerter.filter(w => LX.Sammlung.has(w.id));
    if (this.pool.length < 2) this.pool = this.netzWoerter.slice(0, Math.max(2, this.pool.length));   // Notfall: sollte nicht vorkommen
    this.foeWoerter = LS.woerterImNetz(this.foe.netz);
    const UI = LX.UI; UI.screen = 'battle'; UI.showHud(false); LX.Input.touch = { x: 0, y: 0 };
    const e = this.el; e.root.hidden = false; e.tip.hidden = true;
    e.name.innerHTML = esc(this.foe.name) + (this.teamKampf ? LX.Teamkampf.etikett(this) : this.mode === 'tutorial' ? '<span class="wild grey">GEKETTET</span>' : '<span class="wild">WILD</span>');
    e.lv.textContent = 'Lv ' + this.foe.level;
    e.seal.hidden = true; this.clearQ(); e.act.innerHTML = '';
    this.drawHp(); this.drawAlly(); this.turn('');
    this.say((this.teamKampf ? LX.Teamkampf.startText(this) : this.T(this.mode === 'tutorial' ? 'startTutorial' : this.mode === 'zaehmen' ? 'startZaehmen' : 'startWild')) + (this.themenBonus ? ' ' + this.T('themenBonus', { n: this.themenBonus, d: this.themenDef || 0 }) : '') + (this.fx && this.fx.startText ? ' ' + this.fx.startText : ''));
    if (this.mode === 'tutorial') this.tip('start');
    if (this.teamKampf) LX.Teamkampf.startTipp(this);
    this.wait(1500, () => this.playerTurn());
  },
  wait(ms, f) { clearTimeout(this.timer); this.pending = f; this.timer = setTimeout(() => { this.pending = null; if (this.active) f(); }, ms); },
  skip() { if (this.scene && this.scene.fxSkip) this.scene.fxSkip(); if (!this.pending || !this.active) return; const f = this.pending; this.pending = null; clearTimeout(this.timer); f(); },   // 1.9.6: Tippen beendet erst die Animation
  say(t) { this.el.msg.innerHTML = LX.richText(t); },
  turn(t, foe) { const e = this.el.turn; e.hidden = !t; e.textContent = t; e.classList.toggle('foe', !!foe); },
  bar(lp, max, mark) { const pct = Math.max(0, Math.min(100, lp / max * 100)); return `<b style="width:${pct}%" class="${pct < 20 ? 'low' : pct < 50 ? 'mid' : ''}"></b>${mark ? '<s style="left:20%"></s>' : ''}`; },
  drawHp() {
    const f = this.foe, e = this.el, catchZone = this.fangZone();
    e.hp.innerHTML = this.bar(f.lp, f.lpMax, true); e.hp.classList.toggle('low', catchZone);
    e.hpl.innerHTML = '<span class="hpt">LP ' + f.lp + ' / ' + f.lpMax + '<span class="hpx"> · ATK ' + f.atk + ' · DEF ' + f.def + '</span>' + (catchZone ? '<span class="hpw"> · geschwächt</span>' : '') + '</span>' + this.fxIcons('foe');   // 1.9.6: Spans für schmale Schilder
  },
  drawAlly() {
    const e = this.el.ally, a = this.ally;
    if (!a) { e.hidden = true; return; }
    e.hidden = false;
    e.innerHTML = `<div class="bt-row"><b>${esc(a.name)}</b><span>Lv ${a.level}</span></div><div class="hp ally">${this.bar(a.lp, a.lpMax, false)}</div><div class="hpl"><span class="hpt">LP ${a.lp} / ${a.lpMax}<span class="hpx"> · ATK ${a.atk} · DEF ${a.def}</span></span>${this.fxIcons('ally')}</div>`;
  },
  fxIcons(wer) { try { return LX.Effekte && this.fx ? LX.Effekte.icons(this, wer) : ''; } catch (x) { return ''; } },
  fxRuf(fn, ...args) { try { return LX.Effekte && this.fx ? LX.Effekte[fn](this, ...args) : null; } catch (x) { console.warn('Effekte', fn, x); return null; } },
  actions(list) { this.el.act.innerHTML = list.map(([a, label, cls, dis]) => `<button class="btn ${cls || ''}" data-a="${a}"${dis ? ' disabled' : ''}>${esc(label)}</button>`).join(''); },
  clearQ() { this.neuQ = null; this.el.q.hidden = true; this.el.qc.textContent = ''; this.el.ans.innerHTML = ''; this.el.ans.className = 'ansgrid'; },
  fangZone() { return this.foe.lp > 0 && this.foe.lp / this.foe.lpMax < this.K().fangLpUnter; },
  netzOk() { const wo = LX.Monster.woerter(this.foe.art), soll = LX.Monster.fangSchwelle(this.foe.art); return { ok: wo.gefunden >= soll, soll, ist: wo.gefunden, gesamt: wo.gesamt }; },
  // Kontext der Antwortdaten (Grundregel 7): Kampfart, Gegner und Ort, z. B. „wild:mon_actividachs@u1_park“
  kontext() { return (this.quest ? 'quest:' + this.quest + '/' : '') + this.mode + ':' + this.foe.art + '@' + (this.data.ort || ''); },

  /* ---------- Spielerzug ---------- */
  playerTurn() {
    if (!this.active) return;
    this.phase = 'player'; this.turn(this.T('zug')); this.clearQ();
    if (this.fangZone() && !this.teamKampf) {
      this.say(this.fang ? this.T('fangRichtig') + ' ' + this.T('fangbar') : this.T('fangbar'));
      if (this.mode === 'tutorial') { this.tip('fangen'); this.actions([['fangen', this.T('btnFangen'), 'primary']]); return; }
      const a = [['fangen', this.fang ? 'Weiter fangen!' : this.T('btnFangen'), 'primary'], ['angriff', this.T('btnAngreifen')], ['rueckzug', this.T('btnRueckzug')]];
      this.actions(a); return;
    }
    this.attack();
  },
  fleeBtn() { this.actions(this.fluchtKnoepfe()); },
  // 2.5: im Teamkampf zusätzlich „Wechseln“ (kostet die Runde)
  fluchtKnoepfe() { const a = this.mode === 'tutorial' ? [] : [['rueckzug', this.teamKampf ? LX.Teamkampf.txt('btnAufgeben') : this.T('btnRueckzug')]]; if (this.teamKampf && LX.Teamkampf.kannWechseln(this)) a.unshift(['wechseln', LX.Teamkampf.txt('btnWechseln')]); return a; },
  // nächster Aufgabentyp (Wechsel nach Lernlogik), mit Rückfall, wenn die Daten fehlen
  naechsterTyp() {
    if (this.mcOnly) return 'de_es';
    const folge = this.K().aufgabenFolge, typ = folge[this.aufgabe % folge.length]; this.aufgabe++;
    if (typ === 'zuordnung' && this.pool.length < 2) return 'de_es';
    if (typ === 'luecke' && !this.pool.some(w => w.luecke)) return 'de_es';
    return typ;
  },
  nextWord(avoid, filter) {
    const ok = w => w.id !== avoid && (!filter || filter(w));
    const qi = this.wrongQ.findIndex(ok); if (qi >= 0 && Math.random() < 0.6) return this.wrongQ.splice(qi, 1)[0];
    const cand = this.pool.filter(ok); return pick(cand.length ? cand : this.pool);
  },
  // 2.4: Kopf der Aufgabe – „Wort-Angriff · Ordne zu …“ wird zu Etikett (Art) und Anweisung
  setQs(text) { const t = String(text || ''), i = t.indexOf(' · '); this.el.qs.innerHTML = i > 0 ? `<span class="bt-art">${esc(t.slice(0, i))}</span><span class="bt-anw">${esc(t.slice(i + 3))}</span>` : `<span class="bt-anw">${esc(t)}</span>`; },
  attack() {
    this.fleeBtn(); this.say('');
    if (LX.Fragetypen && LX.Fragetypen.angriff(this)) return;   // 2.5: neue Fragetypen für Wörter aus Unidad 2
    const typ = this.naechsterTyp(); this.typ = typ;
    if (typ === 'zuordnung') { this.askMatch(); if (this.aufgabe <= 1 || !this.tipsSeen.zuordnung) this.tip('zuordnung'); return; }
    this.askSingle(typ);
    this.tip('einzel');
  },

  /* ---------- Einzelaufgaben (Multiple Choice) ---------- */
  askSingle(typ, wordList) {
    const pool = wordList || this.pool, filter = typ === 'luecke' ? (w => !!w.luecke) : null;
    this.neuQ = null;
    const w = wordList ? this.nextCatchWord() : this.nextWord(this.last && this.last.id, filter); this.cur = w; this.last = w;
    if (typ === 'luecke' && LX.Fragetypen && LX.Fragetypen.istU2(w) && LX.Fragetypen.lueckeErsatz(this, w)) return;   // 2.5: Artikel und Form passend zur Lücke
    const field = typ === 'es_de' || typ === 'fang' ? 'de' : 'es';
    const base = (typ === 'fang' ? this.foeWoerter : this.netzWoerter).concat(this.pool);
    const seen = new Set([w[field]]), dist = shuffle(base).filter(x => x.id !== w.id && !(LX.gleichBedeutend && LX.gleichBedeutend(w, x)) && !seen.has(x[field]) && seen.add(x[field]));   // 6.0: nie zwei richtige Antworten
    const n = typ === 'fang' ? this.K().antworten : this.antworten;
    const opts = shuffle([w].concat(dist.slice(0, n - 1))); this.opts = opts;
    const e = this.el; e.q.hidden = false; e.ans.className = 'ansgrid';
    this.setQs(typ === 'fang' ? this.T('frage', { sub: 'fang', i: this.fang + 1, n: this.fangSoll }) : this.T('frage', { sub: typ }));
    let show = w.de, lang = 'de';
    if (typ === 'es_de' || typ === 'fang') { show = w.es; lang = 'es'; }
    if (typ === 'luecke') { show = w.luecke.replace(/___/g, '_____'); lang = 'es'; }
    e.qw.textContent = show; e.qw.lang = lang; e.qc.textContent = typ === 'luecke' ? (w.kontext || '') : '';
    e.speak.hidden = !((typ === 'es_de' || typ === 'fang') && LX.Speech.ok);
    if (typ === 'es_de' || typ === 'fang') LX.Speech.speak(w.es);
    e.ans.innerHTML = opts.map((o, i) => `<button class="ans" data-i="${i}" data-n="${i + 1}"${field === 'es' ? ' lang="es"' : ''}>${esc(o[field])}</button>`).join('');
    this.phase = typ === 'fang' ? 'catch' : 'single';
    const b = e.ans.querySelector('button'); if (b && !LX.UI.isTouch) b.focus({ preventScroll: true });
  },
  answer(i) {
    if (this.phase !== 'single' && this.phase !== 'catch') return;
    if (this.neuQ && LX.Fragetypen && LX.Fragetypen.kampfAntwort(this, i)) return;   // 2.5
    const e = this.el, w = this.cur, ok = this.opts[i].id === w.id, btns = [...e.ans.querySelectorAll('button')];
    btns.forEach((b, j) => { b.disabled = true; if (this.opts[j].id === w.id) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    LX.Spielstand.antwort(w.id, ok, this.phase === 'catch' ? 'fang' : this.typ, this.kontext());
    if (this.phase === 'catch') return this.answerCatch(ok, w);
    this.phase = 'resolve';
    if (ok) this.richtig++; else this.wrongQ.push(w);
    let fb = ok ? '' : this.T('falsch', { antwort: '[[' + w.es + ']] = ' + w.de }) + (w.hinweis ? ' ' + w.hinweis : '');
    const fk = this.verblassFaktor([w]); if (ok && fk < 1) fb = this.T('verblasst');
    const vg = !ok && this.fxRuf('vergeben', 1);   // 2.3: Hablarabe verzeiht (Antwortdaten bleiben „falsch“)
    if (vg) fb = (fb + ' ' + this.fx.vergebenText).trim();
    this.resolveAttack(ok || vg ? this.K().einzelAufgabe * (ok ? fk : 1) : 0, w.es, fb, ok || vg ? 1 : 0, 1);
  },

  /* ---------- Zuordnung: spanische Wörter ↔ Übersetzungen ---------- */
  askMatch() {
    this.neuQ = null; const n = Math.min(this.paare, this.pool.length);
    const chosen = [], used = new Set();
    while (chosen.length < n) { const w = this.nextWord(null, x => !used.has(x.id) && !chosen.some(c => c.de === x.de || (LX.gleichBedeutend && LX.gleichBedeutend(c, x)))); if (used.has(w.id)) break; used.add(w.id); chosen.push(w); }
    this.match = { words: chosen, left: shuffle(chosen), right: shuffle(chosen), sel: null, pairs: {} };   // pairs: leftIdx → rightIdx
    const e = this.el; e.q.hidden = false; this.setQs(this.T('frage', { sub: 'zuordnung' })); e.qw.textContent = ''; e.qc.textContent = ''; e.speak.hidden = true;
    this.phase = 'match'; this.renderMatch();
    this.actions([['pruefen', this.T('btnPruefen'), 'primary', true]].concat(this.fluchtKnoepfe()));
  },
  renderMatch(result) {
    const M = this.match, e = this.el, colorOfL = i => M.pairs[i] != null ? PAAR_FARBEN[Object.keys(M.pairs).map(Number).sort((a, b) => a - b).indexOf(i) % 4] : '';
    const rightPairOwner = j => { const k = Object.keys(M.pairs).find(l => M.pairs[l] === j); return k != null ? +k : null; };
    let h = '<div class="mcol">';
    M.left.forEach((w, i) => { const c = colorOfL(i), st = result ? (result.ok[i] ? ' right' : ' wrong') : '';
      h += `<button class="mt ${c}${M.sel === i ? ' sel' : ''}${st}" data-side="l" data-i="${i}" lang="es"${result ? ' disabled' : ''}><i>${i + 1}</i>${esc(w.es)}</button>`; });
    h += '</div><div class="mcol">';
    M.right.forEach((w, j) => { const o = rightPairOwner(j), c = o != null ? colorOfL(o) : '';
      let st = ''; if (result && o != null) st = result.ok[o] ? ' right' : ' wrong';
      h += `<button class="mt ${c}${st}" data-side="r" data-i="${j}"${result ? ' disabled' : ''}>${esc(w.de)}</button>`; });
    h += '</div>';
    e.ans.className = 'ansgrid match'; e.ans.innerHTML = h;
    const pb = this.el.act.querySelector('button[data-a="pruefen"]'); if (pb) pb.disabled = Object.keys(M.pairs).length < M.left.length;
  },
  tapMatch(side, i) {
    if (this.phase !== 'match') return; const M = this.match;
    if (side === 'l') {
      if (M.pairs[i] != null) { delete M.pairs[i]; M.sel = i; }
      else M.sel = i;
      LX.Speech.speak(M.left[i].es);
    } else {
      const owner = Object.keys(M.pairs).find(l => M.pairs[l] === i);
      if (M.sel == null) { if (owner != null) { delete M.pairs[owner]; M.sel = +owner; } }
      else { if (owner != null) delete M.pairs[owner]; M.pairs[M.sel] = i; M.sel = M.left.findIndex((w, k) => M.pairs[k] == null && k !== M.sel); if (M.sel < 0) M.sel = null; }
    }
    this.renderMatch();
  },
  keyMatch(i) { const M = this.match; if (i >= M.left.length) return; if (M.sel == null) this.tapMatch('l', i); else this.tapMatch('r', i); },
  checkMatch() {
    if (this.phase !== 'match') return; const M = this.match;
    if (Object.keys(M.pairs).length < M.left.length) return;
    this.phase = 'resolve';
    const ok = M.left.map((w, i) => M.right[M.pairs[i]].id === w.id), n = M.left.length, richtig = ok.filter(Boolean).length;
    M.left.forEach((w, i) => { LX.Spielstand.antwort(w.id, ok[i], 'zuordnung', this.kontext()); if (!ok[i]) this.wrongQ.push(w); });
    this.richtig += richtig;
    this.renderMatch({ ok }); this.fleeBtn();
    const tab = this.K().teilschaden[String(n)] || [], fk = this.verblassFaktor(M.left.filter((w, i) => ok[i]));
    const vg = this.fxRuf('vergeben', n - richtig) || 0, zaehlt = richtig + vg;   // 2.3: Hablarabe verzeiht Fehler
    const wirkung = (tab[zaehlt] != null ? tab[zaehlt] : (zaehlt === n ? 1 : 0)) * (richtig ? fk : 1);
    const falsche = M.left.filter((w, i) => !ok[i]);
    let fb = falsche.length ? this.T('korrektur') + ' ' + falsche.map(w => '[[' + w.es + ']] = ' + w.de).join(' · ') : '';
    if (vg) fb = (fb + ' ' + this.fx.vergebenText).trim();
    if (fk < 1) fb = (fb ? fb + ' ' : '') + this.T('verblasst');
    const best = M.left.find((w, i) => ok[i]) || M.left[0];
    this.resolveAttack(wirkung, best.es, fb, zaehlt, n);
  },

  // 1.6: verblasste Wörter (lange überfällig im Dojo) wirken schwächer – Mittelwert der Faktoren der richtigen Wörter
  verblassFaktor(ws) { if (!ws.length || !LX.Leitner) return 1; return ws.reduce((s, w) => s + LX.Leitner.faktor(w.id), 0) / ws.length; },
  /* ---------- Auflösung eines Angriffs (Teilschaden, Serie, Anpassung) ---------- */
  resolveAttack(wirkung, word, feedback, richtig, n) {
    const K = this.K(), voll = wirkung > 0 && richtig >= n;   // alle richtig = voller Treffer (Verblassen senkt nur den Schaden)
    this.serie = voll ? this.serie + 1 : 0;
    this.fehlerFolge = wirkung < 0.6 ? this.fehlerFolge + 1 : 0;
    // Schwierigkeitsanpassung (nicht sichtbar): weniger Paare/Ablenker nach Fehlern, wieder mehr nach einer Serie
    if (this.fehlerFolge >= K.anpassung.fehlerInFolge) { this.paare = K.paareMin; this.antworten = K.antwortenMin; }
    else if (this.serie >= K.anpassung.serieZurueck) { this.paare = K.paare; this.antworten = K.antworten; }
    let faktor = 1; if (voll) (K.serie || []).forEach(s => { if (this.serie >= s.ab) faktor = s.faktor; });
    const atk = this.ally ? (this.fx ? this.fxRuf('atk') : this.ally.atk) || this.ally.atk : K.spieler.atk;
    let dmg = this.schaden(atk, this.foe.def, wirkung, faktor);
    const fxr = (dmg > 0 && this.fxRuf('vorTreffer', dmg)) || { dmg, doppel: 0, bonus: 0 }; dmg = fxr.dmg;   // 2.3: Brand-Bonus, Doppelbiss
    let head = '';
    if (n > 1) head = voll ? this.T('wirkung', { sub: 'voll' }) : wirkung > 0 ? this.T('wirkung', { sub: 'teil', a: richtig, b: n }) : this.T('wirkung', { sub: 'miss', a: richtig, b: n });
    else head = wirkung > 0 ? this.T('richtig') : '';
    if (faktor > 1) { head += ' ' + this.T('serie', { n: String(faktor).replace('.', ',') }); this.tip('serie'); }
    if (dmg > 0) {
      LX.Speech.speak(word);
      this.scene.fxAttack(word, () => {
        let lp = this.foe.lp - dmg - (fxr.doppel || 0);
        if (lp <= 0 && K.fangfenster && !this.teamKampf && this.foe.lp / this.foe.lpMax >= K.fangLpUnter) lp = 1;   // Fangfenster (2.5: nicht im Teamkampf)
        if (this.mode === 'tutorial') lp = Math.max(1, lp);
        this.foe.lp = Math.max(0, lp); this.drawHp(); this.scene.fxHit(faktor > 1 || voll);
        this.float('−' + dmg + ' LP', faktor > 1 ? 'big' : '', 'foe');
        let st = '';
        if (this.foe.lp > 0 && this.ally && this.betaeubtJetzt(this.ally.art)) { this.foeBetaeubt = true; st = ' ' + this.T2('betaeubtGegner', { monster: this.foe.name }); setTimeout(() => { if (this.active) { this.float(this.T2('betaeubtFloat'), 'big', 'foe'); if (LX.Effekte) LX.Effekte.partikel('betaeubt', 'foe'); } }, 450); this.drawHp(); }
        const zus = this.fxRuf('nachTreffer', fxr); if (zus) st += ' ' + zus;   // 2.3: Doppelbiss, Verbrennen, Heilen
        this.say((head + (feedback ? ' ' + feedback : '') + st).trim());
      });
    } else {
      this.float('Daneben', 'miss', 'foe');
      this.say((head + ' ' + feedback).trim());
    }
    this.wait(Math.max(feedback ? 3200 : 1700, (this.scene.angriffRest ? this.scene.angriffRest() : 0) + 350), () => {   // 2.6: lange Attacken (Stufe 3) ausspielen lassen
      this.clearQ();
      if (this.foe.lp <= 0) this.win(); else if (this.foeBetaeubt) this.aussetzen('foe'); else this.monsterTurn();
    });
  },
  // 2.0.2: Betäuben (Lernstoff: monster.betaeuben = Chance je Treffer, z. B. Prepositum 0.05) – das betäubte Monster setzt den nächsten Zug aus
  zufall: Math.random,
  betaeubtJetzt(art) { const m = LX.Lernstoff.monster(art), c = m && m.betaeuben; return !!c && this.zufall() < c; },
  T2(k, o) { const D = { betaeubtGegner: '{monster} ist betäubt!', betaeubtAlly: '{ally} ist betäubt!', betaeubtFloat: 'BETÄUBT', aussetzenFoe: '{monster} ist betäubt und kann nicht angreifen.', aussetzenAlly: '{ally} ist betäubt und kann diese Runde nicht angreifen.' };
    const t = (LX.Content.battle || {})[k] || D[k] || k; return LX.Text.with(t, Object.assign({ monster: this.foe ? this.foe.name : '', ally: this.ally ? this.ally.name : '' }, o || {})); },
  aussetzen(wer) {
    if (!this.active) return;
    if (wer === 'foe') { this.foeBetaeubt = false; this.phase = 'monster'; this.turn(this.T('zugMonster'), true); this.actions([]); this.clearQ(); this.drawHp();
      const brand = this.fxRuf('brennen'); if (brand && brand.tot) { this.say(brand.text); this.wait(1600, () => this.win()); return; }
      this.say((brand ? brand.text + ' ' : '') + this.T2('aussetzenFoe')); this.wait(1700, () => this.playerTurn()); }
    else { this.allyBetaeubt = false; this.drawAlly(); this.phase = 'player'; this.turn(this.T('zug')); this.actions([]); this.clearQ(); this.say(this.T2('aussetzenAlly')); this.wait(1900, () => this.monsterTurn()); }
  },

  /* ---------- Zug des Gegners ---------- */
  monsterTurn() {
    if (!this.active) return;
    this.phase = 'monster'; this.turn(this.T('zugMonster'), true); this.actions([]); this.clearQ();
    const brand = this.ally ? this.fxRuf('brennen') : null;   // 2.3: Verbrennen wirkt vor dem Zug des Gegners
    if (brand && brand.tot) { this.say(brand.text); this.wait(1600, () => this.win()); return; }
    let treffer = null;   // 1.9.6: die Animation meldet den Zeitpunkt des Treffers
    const animiert = this.scene.fxMonster(() => { if (treffer) treffer(); });
    if (!this.ally) {
      let t = this.T('monsterZugZaehmen'); if (!this.notedNoDamage) { t += ' ' + this.T('keinSchaden'); this.notedNoDamage = true; }
      this.say(t); this.wait(1700, () => this.playerTurn()); return;
    }
    let dmg = this.schaden(this.foe.atk, this.ally.def, this.K().schaden.gegnerFaktor || 1, 1);
    const aus = this.fxRuf('ausweichen');   // 2.3: Quedagato weicht aus
    if (aus) dmg = 0;
    let lp = this.ally.lp - dmg; if (this.mode === 'tutorial') lp = Math.max(1, lp);
    dmg = this.ally.lp - Math.max(0, lp); this.fxRuf('verlust', dmg);
    clearTimeout(this.time); const ally = this.ally; let erledigt = false;   // 1.9.5: beim schnellen Weitertippen nie auf einen beendeten Kampf zugreifen
    // 1.9.6: Schaden genau einmal anwenden – beim Treffer der Animation bzw. nach 260 ms, spätestens vor der Prüfung auf Niederlage
    treffer = () => {
      if (erledigt || !this.active || this.ally !== ally) return; erledigt = true; clearTimeout(this.time);
      this.ally.lp = Math.max(0, lp); this.drawAlly();
      if (aus) { LX.Effekte.zeigeAusweichen(this); return; }
      this.scene.fxAllyHit(); this.float('−' + dmg + ' LP', '', 'ally');
    };
    if (!animiert) this.time = setTimeout(treffer, 260);
    const stun = !aus && lp > 0 && this.mode !== 'tutorial' && this.betaeubtJetzt(this.foe.art); if (stun) this.allyBetaeubt = true;
    this.say((brand ? brand.text + ' ' : '') + this.T('monsterZug', { angriff: this.foe.angriff }) + ' ' + (aus ? LX.Effekte.ausweichText(this) : this.T('monsterTrifft', { n: dmg })) + (stun ? ' ' + this.T2('betaeubtAlly') : ''));
    if (stun) setTimeout(() => { if (this.active) { this.float(this.T2('betaeubtFloat'), 'big', 'ally'); if (LX.Effekte) LX.Effekte.partikel('betaeubt', 'ally'); this.drawAlly(); } }, 700);
    this.tip('feind');
    this.wait(Math.max(1900, (this.scene.angriffRest ? this.scene.angriffRest() : 0) + 350), () => { treffer(); if (this.ally.lp <= 0) { if (!(this.teamKampf && LX.Teamkampf.ko(this))) this.defeat(); } else if (this.allyBetaeubt) this.aussetzen('ally'); else this.playerTurn(); });
  },

  /* ---------- Fangen ---------- */
  startCatch() {
    const net = this.netzOk();
    if (this.mode === 'tutorial') { this.phase = 'resolve'; this.actions([]); this.tip('netz', { b: net.ist, c: net.gesamt }, true); this.say(this.T('fangNetz', { a: net.soll, b: net.ist })); this.wait(4200, () => this.escape()); return; }
    if (!net.ok) { this.say(this.T('fangNetz', { a: net.soll, b: net.ist })); this.actions([['angriff', this.T('btnAngreifen'), 'primary'], ['rueckzug', this.T('btnRueckzug')]]); return; }
    const K = this.K(); this.fangSoll = this.foe.lp / this.foe.lpMax < K.fangLpLeicht ? K.fangAufgabenLeicht : K.fangAufgaben;
    if (this.fang >= this.fangSoll) { this.caught(); return; }
    this.turn(this.T('zug')); this.drawSeal(); this.el.seal.hidden = false; this.fleeBtn();
    if (!this.fang) this.say(this.T('fangStart', { n: this.fangSoll }));
    this.fangFrage();
  },
  // 2.5: beim Fangen eines U2-Monsters gemischt mit den neuen Fragetypen
  fangFrage() { if (!(LX.Fragetypen && LX.Fragetypen.fangen(this))) this.askSingle('fang', this.foeKnown()); },
  foeKnown() { const k = this.foeWoerter.filter(w => LX.Sammlung.has(w.id)); return k.length ? k : this.foeWoerter; },
  nextCatchWord() {
    const known = this.foeKnown(), avoid = this.last && this.last.id;
    const qi = this.wrongQ.findIndex(w => w.id !== avoid && known.includes(w)); if (qi >= 0 && Math.random() < 0.5) return this.wrongQ.splice(qi, 1)[0];
    const c = known.filter(w => w.id !== avoid); return pick(c.length ? c : known);
  },
  drawSeal() { let h = 'Fangsiegel'; for (let i = 0; i < this.fangSoll; i++) h += `<i class="${i < this.fang ? 'on' : ''}"></i>`; this.el.seal.innerHTML = h; },
  answerCatch(ok, w, loesung) {
    this.phase = 'resolve';
    if (ok) { this.fang++; this.richtig++; this.drawSeal(); this.scene.fxCatchPulse(this.fang); this.say(this.T('fangRichtig')); }
    else { this.scene.fxWriggle(); this.say(this.T('fangFalsch', { antwort: loesung || '[[' + w.es + ']] = ' + w.de })); this.wrongQ.push(w); }
    this.wait(ok ? 1100 : 2600, () => {
      this.clearQ();
      if (ok && this.fang >= this.fangSoll) this.caught();
      else if (ok) { this.phase = 'catch'; this.fangFrage(); }
      else { this.el.seal.hidden = true; this.monsterTurn(); }            // Fehler: der Gegner ist dran, das Siegel bleibt
    });
  },
  caught() {
    this.phase = 'done'; this.turn(''); this.el.seal.hidden = true; this.clearQ();
    const MO = LX.Monster, war = LX.Spielstand.team().length, e = LX.Spielstand.fangen(this.foe.art, MO.xpFuerLevel(this.foe.level));
    this.scene.fxCaught();
    let t;
    if (e.material) { const st = MO.evoStatus(e.uid); t = this.T('gefangenMaterial', { n: e.e.material }) + (st.next ? ' ' + (st.req.material.ok ? this.T('materialGenug', { s: st.next.stufe }) : this.T('materialFehlt', { n: st.req.material.soll - st.req.material.ist, s: st.next.stufe })) : ''); }
    else { t = this.T('gefangen', { n: this.foe.level }) + ' ' + (!war ? this.T('gefangenBegleiter') : this.T('gefangenTeam', { n: war + 1 })); }
    t += this.giveXp(LX.Lernlogik.belohnung.gefangen.xp) + this.giveFortuna('gefangen') + this.giveSpielerXp('gefangen') + (this.quest ? LX.Quests.kampfErfolg(this.quest, 'caught') : '');
    this.say(t); this.result = 'caught'; this.caughtUid = e.uid; LX.UI.bumpMonBtn();
    this.actions([['fertig', this.T('btnFertig'), 'primary'], ['monster', this.T('btnMonster')]]);
  },
  giveXp(base) {
    if (!this.ally) return '';
    const roh = base + this.richtig * LX.Lernlogik.belohnung.richtigeAntwort.xp, f = this.xpFaktor(), n = Math.max(1, Math.round(roh * f.faktor)), r = LX.Monster.xpGeben(this.ally.uid, n);
    const D = { xpAufholen: 'Aufholbonus ×{f}!', xpWenig: 'Der Gegner ist viel schwächer – nur {p} % XP. Nimm ein anderes Monster mit!', xpGrenze: '{ally} ist an der Level-Grenze von Stufe {s} – verschmelze es, damit es weiterwächst.' };
    const T3 = (k, o) => LX.Text.with((LX.Content.battle || {})[k] || D[k], Object.assign({ ally: this.ally.name }, o));
    let t = '';
    if (r && r.gekappt && !r.n) t = ' ' + T3('xpGrenze', { s: this.ally.stufe || 1 });
    else { t = ' ' + this.T('xp', { n: r ? r.n : n }); if (f.art === 'aufholen') t += ' ' + T3('xpAufholen', { f: String(f.faktor).replace('.', ',') }); if (f.art === 'wenig') t += ' ' + T3('xpWenig', { p: Math.round(f.faktor * 100) }); if (r && r.gekappt) t += ' ' + T3('xpGrenze', { s: this.ally.stufe || 1 }); }
    if (r && r.neu > r.alt) t += ' ' + this.T('levelUp', { n: r.neu });
    if (LX.Teamkampf) t += LX.Teamkampf.mitXp(this, r ? r.n || n : n);   // 2.5: kleiner XP-Anteil für die übrigen Team-Monster
    return t;
  },
  // 2.0.2: XP-Ausgleich (lernlogik.balance): Aufholbonus für Monster weit unter dem stärksten, wenig XP gegen viel schwächere Gegner
  xpFaktor() {
    const Bc = LX.Lernlogik.balance || {}, A = Bc.aufholen, U = Bc.ueberlevel, MO = LX.Monster; if (!this.ally) return { faktor: 1 };
    const lv = this.ally.level, top = Math.max(lv, ...LX.Spielstand.team().map(e => MO.lvVon(e)));
    if (U && lv >= this.foe.level + U.abstand) return { faktor: U.faktor, art: 'wenig' };
    if (A && top - lv >= A.abstand) return { faktor: A.faktor, art: 'aufholen' };
    return { faktor: 1 };
  },
  // 1.8: Fortuna als Belohnung (Werte in lernlogik.belohnung.*.fortuna), als Vorgang mit dem Kampfkontext erfasst
  giveFortuna(key) {
    const n = ((LX.Lernlogik.belohnung || {})[key] || {}).fortuna || 0; if (!n) return '';
    LX.Spielstand.fortunaPlus(n, key, this.kontext()); return ' ' + this.T('fortuna', { n });
  },
  // 1.8.1: XP für P/S (lernlogik.spieler.xp)
  giveSpielerXp(key) {
    if (!LX.Spieler) return ''; const n = (LX.Spieler.cfg().xp || {})[key] || 0, r = LX.Spieler.xpGeben(n, key, this.kontext()); if (!r) return '';
    const S = LX.Content.spieler; let t = ' ' + LX.Text.with(S.xp, { n }); if (r.neu > r.alt) t += ' ' + LX.Text.with(S.levelUp, { n: r.neu }); return t;
  },
  win() {
    if (this.teamKampf && LX.Teamkampf) { LX.Teamkampf.win(this); return; }   // 2.5: nächster Gegner oder Teamsieg
    this.phase = 'done'; this.turn(''); this.scene.fxFlee();
    this.say(this.T('besiegt') + this.giveXp(LX.Lernlogik.belohnung.sieg.xp) + this.giveFortuna('sieg') + this.giveSpielerXp('sieg') + (this.quest ? LX.Quests.kampfErfolg(this.quest, 'besiegt') : '')); this.result = 'besiegt';
    this.actions([['fertig', this.T('btnFertig'), 'primary']]);
  },
  defeat() {
    this.phase = 'done'; this.turn(''); this.scene.fxAllyFaint();
    const K = this.K(); LX.Monster.setLp(this.ally.uid, Math.ceil(this.ally.lpMax * (K.niederlage.lpAnteil || 0))); this.allySaved = true;
    LX.Spielstand.vorgang({ typ: 'niederlage', art: this.ally.art, uid: this.ally.uid }, this.kontext());
    const pct = Math.round(LX.Monster.erholRate() * 100);
    this.say(this.teamKampf && LX.Teamkampf ? LX.Text.with(LX.Teamkampf.txt('niederlage'), { p: pct }) : this.T('niederlage') + ' ' + this.T('niederlageInfo', { p: pct })); this.result = 'niederlage';
    this.actions([['fertig', this.T('btnWeiter'), 'primary']]);
  },
  escape() {
    this.phase = 'done'; this.turn(''); this.el.tip.hidden = true; this.scene.fxEscape();
    this.say(this.T('entkommen') + this.giveXp(LX.Lernlogik.belohnung.tutorial.xp) + this.giveFortuna('tutorial') + this.giveSpielerXp('tutorial')); this.result = 'entkommen';
    this.actions([['fertig', this.T('btnWeiter'), 'primary']]);
  },
  doAction(a) {
    if (a === 'fangen') this.startCatch();
    else if (a === 'angriff') { this.phase = 'player'; this.attack(); }
    else if (a === 'pruefen') this.checkMatch();
    else if (a === 'bauPruefen' || a === 'bauZurueck') { if (LX.Fragetypen) LX.Fragetypen.kampfAktion(this, a); }   // 2.5: Wortbaukasten
    else if (a === 'wechseln') { if (LX.Teamkampf) LX.Teamkampf.zeigeWahl(this, false); }
    else if (a === 'wahlZurueck') { this.phase = 'player'; this.attack(); }
    else if (a === 'rueckzug') { if (this.mode !== 'tutorial') this.leave('retreat'); }
    else if (a === 'fertig') this.leave(this.result);
    else if (a === 'monster') { const art = this.foe && this.foe.art; this.leave(this.result); setTimeout(() => LX.UI.openMonsters(art), 450); }
  },
  leave(result) {
    if (!this.active) return; this.active = false; clearTimeout(this.timer); clearTimeout(this.time); this.pending = null;
    try { speechSynthesis.cancel(); } catch (_) {}
    if (this.ally && !this.allySaved) LX.Monster.setLp(this.ally.uid, this.mode === 'tutorial' ? this.allyStartLp : Math.max(1, this.ally.lp));   // Tutorial kostet keine LP
    this.allySaved = false;
    LX.Spielstand.kampfGezaehlt();
    this.el.root.hidden = true; this.el.tip.hidden = true; this.clearQ(); this.el.act.innerHTML = '';
    LX.UI.screen = 'game'; LX.UI.showHud(true); LX.UI.updateFortuna(); LX.UI.updateSpieler();
    this.scene.endBattle(result || 'retreat');
    setTimeout(() => { if (LX.Evo) LX.Evo.hinweis(); }, 900);
  },
  // schwebende Zahlen über einem Monster
  float(text, cls, who) {
    const p = this.scene.screenPos(who || 'foe'), d = document.createElement('div');
    d.className = 'bt-float ' + (cls || ''); d.textContent = text; d.style.left = Math.round(p.x) + 'px'; d.style.top = Math.round(p.y) + 'px'; d.style.transform = 'translateX(-50%)';
    document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
  },
  // das Wort fliegt als Angriff vom eigenen Monster (bzw. der Figur) zum Gegner
  /* ---------- 1.9.6 (Teil A): neues Kampf-Layout – Rechtecke aus LX.KampfLayout (BattleScene.layout2) ---------- */
  platziere(L) {
    this.init(); const e = this.el, r = e.root, foeSchild = r.querySelector('.bt-enemy'), teile = [e.panel, foeSchild, e.ally];
    if (!L || !L.ok) {
      r.classList.remove('lay2', 'quer', 'hoch'); teile.forEach(el => { if (el) el.removeAttribute('style'); }); e.panel.classList.remove('d1', 'd2', 'd3', 'd4');
      if (this.turnHeim && e.turn.parentNode !== r) r.insertBefore(e.turn, e.ally);
      if (this.fitObs) { this.fitObs.disconnect(); this.fitObs = null; }
      return;
    }
    r.classList.add('lay2'); r.classList.toggle('quer', L.quer); r.classList.toggle('hoch', !L.quer);
    const put = (el, R) => { if (!el) return; el.style.left = R.x + 'px'; el.style.top = R.y + 'px'; el.style.width = R.w + 'px'; el.style.height = R.h + 'px'; };
    put(e.panel, L.panel); put(foeSchild, L.schildFoe); put(e.ally, L.schildAlly);
    [foeSchild, e.ally].forEach(el => { if (!el) return; el.classList.toggle('schmal', L.schildFoe.w < 270); el.classList.toggle('mittel', L.schildFoe.w < 340); });   // schmal: ohne WILD, Level neben dem Balken · mittel: ohne ATK/DEF
    // Zug-Anzeige wandert in das Aufgabenfeld (überdeckt so nichts auf der Bühne)
    if (e.turn.parentNode !== e.panel) { this.turnHeim = true; e.panel.insertBefore(e.turn, e.panel.firstChild); }
    if (!this.fitObs && window.MutationObserver) { this.fitObs = new MutationObserver(() => this.einpassenBald()); this.fitObs.observe(e.panel, { childList: true, subtree: true, characterData: true }); }
    this.einpassen();
  },
  einpassenBald() { if (this.fitRaf) return; this.fitRaf = requestAnimationFrame(() => { this.fitRaf = null; this.einpassen(); }); },
  // Aufgabenfeld ohne Scrollen: Dichte-Stufen d1–d3 (Abstände, dann Schrift bis 20 px, Knöpfe bis 44 px)
  einpassen() {
    const p = this.el && this.el.panel; if (!p || !this.el.root.classList.contains('lay2') || this.el.root.hidden) return;
    // d4 (nur wenn eine Frage sichtbar ist): Zug-Anzeige entfällt – die Frage zeigt, wer dran ist
    const frage = !this.el.q.hidden || !!this.el.ans.firstChild, stufen = frage ? ['', 'd1', 'd2', 'd3', 'd3 d4'] : ['', 'd1', 'd2', 'd3'];
    p.classList.remove('d1', 'd2', 'd3', 'd4');
    for (let i = 0; i < stufen.length; i++) { const k = stufen[i] ? stufen[i].split(' ') : []; k.forEach(c => p.classList.add(c)); if (p.scrollHeight <= p.clientHeight + 1) break; if (i < stufen.length - 1) k.forEach(c => p.classList.remove(c)); }
    this.dichte = p.classList.contains('d4') ? 4 : (p.className.match(/\bd(\d)\b/) || [0, 0])[1] | 0;
    // letzter Ausweg (sehr flache Telefone): scrollen, Antworten und Knöpfe ganz sichtbar, Schatten zeigt „mehr oben/unten“
    const zuViel = p.scrollHeight > p.clientHeight + 1; p.classList.toggle('scrollt', zuViel);
    if (zuViel) { const ziel = this.el.act.firstChild ? this.el.act : this.el.ans; p.scrollTop = Math.max(0, ziel.offsetTop + ziel.offsetHeight + 8 - p.clientHeight); }
    else p.scrollTop = 0;
    if (!this.scrollHinweis) { this.scrollHinweis = true; p.addEventListener('scroll', () => this.scrollRand(), { passive: true }); }
    this.scrollRand();
  },
  scrollRand() { const p = this.el.panel; p.classList.toggle('mehr-oben', p.scrollTop > 1); p.classList.toggle('mehr-unten', p.scrollTop + p.clientHeight < p.scrollHeight - 1);
  },
  flyWord(text, done) {
    const a = this.scene.screenPos('ally'), b = this.scene.screenPos('foe'), d = document.createElement('div');
    d.className = 'bt-word'; d.textContent = text; d.style.left = Math.round(a.x) + 'px'; d.style.top = Math.round(a.y) + 'px';
    document.body.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.left = Math.round(b.x - 30) + 'px'; d.style.top = Math.round(b.y) + 'px'; }));
    setTimeout(() => { d.remove(); if (done) done(); }, 420);
  }
};
})();
