/* =====================================================================
   lexiGÓ 4.7 – Monsterstall, Teil 1: Spielstand, Bindung (Pfoten, intern „herz“), Lieblingswort, Mahlzeiten, Geschenke, Ausbau
   Der Stall ersetzt das Dojo. Die Lernlogik darunter (Leitner-Boxen, Wortkraft, XP, Serie, Gürtel) bleibt genau gleich; jedes Monster mag die Wörter
   seines Wortnetzes, Füttern ist die Übung. Wörter ohne eigenes Monster (oder noch nicht gefangen) liegen im großen Trog ("trog").
   Leitplanke: Kein Monster wird krank, traurig oder verliert Bindung. Wer wegbleibt, wird erwartet, nicht bestraft.
   Spielstand (additiv, Schema 5): daten.v47 = { herz: { art: Punkte }, geschenk: { art: Stufe }, lieb: { art: true (entdeckt) }, ausbau: [id],
     tag, fed: { art: Happen }, punkte: { art: n }, mahl: { mahlzeit: [art] }, teil: Happen bis zur nächsten Gürtel-Runde, gruss }
   Tagesziel erreicht: daten.dojo.tage[Tag].stall = true (zählt für die Serie wie das alte Wörter-Ziel).
   Schalter: #aus-stall = altes Dojo. Zahlen: daten/v47.json.
   ===================================================================== */
(function () {
const V = LX.V46, SP = () => LX.Spielstand, LT = LX.Leitner, LS = () => LX.Lernstoff; if (!V || !LT || !LX.Dojo) return;
const STD = { woerter: 3, zielBoxen: 4, punkte: { richtig: 1, liebling: 3, fertig: 2, puenktlich: 1, ausbau: 2 }, tagesGrenze: 15, stufen: [6, 18, 40, 75, 120], geschenke: [], mahlzeiten: [{ ab: 0, id: 'comida', es: 'la comida', de: 'das Essen' }], plaetze: [6, 10, 16], ausbau: [] };
const ST = LX.Stall = {
  an: !new Set([...((LX.Darstellung && LX.Darstellung.adresse) || [])]).has('stall'), TROG: 'trog', Z: STD,
  d() {
    const s = SP().daten; if (!s) return { herz: {}, geschenk: {}, lieb: {}, ausbau: [], fed: {}, punkte: {}, mahl: {} }; const v = s.v47 = s.v47 && typeof s.v47 === 'object' ? s.v47 : {};
    ['herz', 'geschenk', 'lieb'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); if (!Array.isArray(v.ausbau)) v.ausbau = [];
    if (v.tag !== LX.Kalender.heute() || !v.fed) { v.tag = LX.Kalender.heute(); v.fed = {}; v.punkte = {}; v.mahl = {}; } return v;
  },
  hat(id) { return this.d().ausbau.includes(id); },
  entdeckt() { return SP().wortIds().filter(id => LS().wort(id)); },
  // Wessen Futter ist dieses Wort?
  wessen(w) { const n = LS().netz(w.wortnetz), a = n && n.monster; return a && LX.Monster.gefangen(a) ? a : this.TROG; },
  eintrag(art) { const bg = SP().begleiter(); if (bg && bg.art === art) return bg; return SP().team().filter(e => e.art === art).sort((a, b) => (b.stufe || 1) - (a.stufe || 1) || b.xp - a.xp)[0] || null; },
  boxen() {
    const due = LT.faelligeListe(), v = this.d(), g = {}, arten = [...new Set(SP().team().map(e => e.art))].filter(a => LS().monster(a));
    arten.forEach(a => { g[a] = { art: a, name: (LX.V49 ? LX.V49.anzeige(a) : LS().monster(a).name), e: this.eintrag(a), ids: [], due: 0 }; });
    this.entdeckt().forEach(id => { const a = this.wessen(LS().wort(id)); (g[a] = g[a] || { art: a, name: 'Der große Trog', e: null, ids: [], due: 0 }).ids.push(id); });
    due.forEach(id => { const a = this.wessen(LS().wort(id)); if (g[a]) g[a].due++; });
    const bg = SP().begleiter(), L = Object.values(g); L.forEach(b => { b.fed = v.fed[b.art] || 0; b.p = v.herz[b.art] || 0; b.stufe = this.stufe(b.art); });
    const rang = b => b.art === this.TROG ? 2 : b.due && !b.fed ? 0 : 1;
    return L.filter(b => b.e || b.ids.length).sort((a, b) => rang(a) - rang(b) || ((bg && bg.art === b.art) - (bg && bg.art === a.art)) || b.due - a.due || a.fed - b.fed);
  },
  // das nächste Monster, das sich freut (erst fällige Wörter, dann alle noch nicht gefütterten)
  naechste(ausser) { const B = this.boxen().filter(b => b.ids.length && b.art !== ausser); return B.find(b => b.due && !b.fed) || B.find(b => !b.fed) || B.find(b => b.due) || null; },
  ziel() { const B = this.boxen().filter(b => b.ids.length), soll = Math.min(this.Z.zielBoxen, B.length), ist = B.filter(b => b.fed).length; return { ist, soll, voll: soll > 0 && ist >= soll }; },

  /* ---------- Bindung (4.9: Pfoten statt Herzen; die Schlüssel im Spielstand heißen weiter herz) ---------- */
  stufe(art) { const p = this.d().herz[art] || 0; return this.Z.stufen.filter(x => p >= x).length; },
  fort(art) { const p = this.d().herz[art] || 0, s = this.stufe(art), S = this.Z.stufen, a = s ? S[s - 1] : 0, b = S[s]; return b == null ? { s, anteil: 1, rest: 0 } : { s, anteil: (p - a) / (b - a), rest: b - p }; },
  plus(art, n) { if (art === this.TROG || !LX.Monster.gefangen(art)) return 0; const v = this.d(), frei = Math.max(0, this.Z.tagesGrenze - (v.punkte[art] || 0)), k = Math.min(n, frei); if (k > 0) { v.punkte[art] = (v.punkte[art] || 0) + k; v.herz[art] = (v.herz[art] || 0) + k; } return k; },
  // Lieblingswort: fest je Spielstand; erst bekannt, wenn man es einmal richtig gefüttert hat
  liebling(art) { const m = LS().monster(art); if (!m) return null; const ws = LS().woerterImNetz(m.wortnetz).filter(w => String(w.es).length < 22); if (!ws.length) return null; const r = V.saat('lieb' + (SP().daten.spielerId || '') + art); r(); r(); return ws[Math.floor(r() * ws.length)]; },
  kenntLiebling(art) { return !!this.d().lieb[art]; },

  /* ---------- Mahlzeiten nach echter Uhrzeit ---------- */
  stunde() { return this.testStunde != null ? this.testStunde : new Date().getHours(); },
  mahlzeit() { const h = this.stunde(), M = this.Z.mahlzeiten.slice().sort((a, b) => a.ab - b.ab); return M.filter(m => h >= m.ab).pop() || M[M.length - 1]; },
  licht() { const h = this.stunde(); return h < 6 || h >= 22 ? 'nacht' : h < 9 ? 'morgen' : h < 18 ? 'tag' : 'abend'; },

  /* ---------- ein Happen / eine Mahlzeit ---------- */
  happen(w, ok, R) {
    const art = this.wessen(w), S = R.st47 = R.st47 || {}, s = S[art] = S[art] || { ok: 0, n: 0, p: 0, vor: this.stufe(art), lieb: false, neu: false }; s.n++;
    if (!ok) return s; s.ok++; s.p += this.plus(art, this.Z.punkte.richtig); const v = this.d(); v.fed[art] = (v.fed[art] || 0) + 1;
    const L = art !== this.TROG && this.liebling(art); if (L && L.id === w.id) { s.lieb = true; if (!v.lieb[art]) { v.lieb[art] = true; s.neu = true; } s.p += this.plus(art, this.Z.punkte.liebling); } return s;
  },
  fertig(R) {   // Ende einer Mahlzeit oder Stallrunde: Zuschläge, Tagesziel, Herzstufen
    const v = this.d(), M = this.mahlzeit(), out = { aufstieg: [], ziel: false }; v.mahl[M.id] = v.mahl[M.id] || [];
    Object.keys(R.st47 || {}).forEach(art => { const s = R.st47[art]; if (!s.ok) return; if (s.n >= 2) s.p += this.plus(art, this.Z.punkte.fertig); if (art !== this.TROG && !v.mahl[M.id].includes(art)) { v.mahl[M.id].push(art); s.puenktlich = this.plus(art, this.Z.punkte.puenktlich); s.p += s.puenktlich; } });
    if (this.ziel().voll) { const T = LT.heuteTag(); if (!T.stall) { T.stall = true; out.ziel = true; } }
    out.aufstieg = this.aufstiege(); SP().speichern(); return out;
  },
  aufstiege() { const v = this.d(), l = []; Object.keys(v.herz).forEach(art => { const s = this.stufe(art), g = v.geschenk[art] || 0; for (let k = g + 1; k <= s; k++) l.push({ art, stufe: k }); if (s > g) v.geschenk[art] = s; }); return l; },
  // Geschenk zu einer Herzstufe: gibt es sofort und zeigt es in einem Fenster
  geschenke(l) {   // mehrere auf einmal (z. B. nach einem Ausbau): ein gemeinsames Fenster
    if (l.length < 2) { l.forEach(a => this.geschenk(a)); return; } const z = l.map(a => this.geschenk(a, true)), esc = V.esc;
    V.zeige({ name: 'Geschenke', klasse: 'v46-schatz s47-geschenk', html: `<div class="panel px s46-fund"><h2 lang="es">¡Regalos!</h2><p class="sub">los regalos = die Geschenke</p><p>Deine Monster mögen dich immer mehr:</p><ul class="s47-liste">${z.map(x => `<li><b>${esc(x.name)}</b>${this.herzen(x.stufe)}<span>${esc(x.text)}</span></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Gracias!', true]], auf: () => { V.klang(V.KL.feier); V.funken(innerWidth / 2, innerHeight / 2 - 70, 'glanz', 26, 190); }, zu: () => { if (z.some(x => x.karte)) LX.Postkarten46.geben(null, true); } });
  },
  geschenk(a, still) {
    const G = this.Z.geschenke[a.stufe - 1] || { art: 'fortuna', n: 30 }, m = LS().monster(a.art), GG = LX.Gegenstaende, A = LX.Art, esc = V.esc; let art = G.art, g = null, n = G.n || 40;
    const max = ((GG.raw && GG.raw.kampfItems) || {}).maxImBesitz || 5; if (art === 'item') { g = V.pick(GG.art('kampf').filter(x => LX.Inventar.anzahl(x.id) < max)); } if (art === 'training') g = V.pick(GG.art('training'));
    if (art === 'karte' && !(LX.Postkarten46 && LX.Postkarten46.offen().length)) art = 'fortuna'; if ((art === 'item' || art === 'training') && !g) art = 'fortuna';
    if (g) { LX.Inventar.dazu(g.id, 1); LX.UI.bumpInvBtn(); } else if (art === 'fortuna') SP().fortunaPlus(n, 'stall', a.art); SP().speichern();
    if (still) return { name: m.name, stufe: a.stufe, karte: art === 'karte', text: g ? g.es + ' (' + g.de + ')' : art === 'fortuna' ? n + ' Fortuna' : 'Postkarte aus Spanien' };
    const bild = id => `<img class="s46-ic" alt="" src="${A.itemIconUrl(id, 6)}">`, was = g ? bild(g.id) + `<b class="s46-es" lang="es">${esc(g.es)}</b><span>${esc(g.de)}</span>` : art === 'fortuna' ? bild('fortuna') + `<b class="s46-es">${n} Fortuna</b>` : '<b class="s46-es">Eine Postkarte aus Spanien!</b>';
    V.zeige({ name: 'Geschenk', klasse: 'v46-schatz s47-geschenk', html: `<div class="panel px s46-fund"><div class="s47-gh">${this.herzen(a.stufe, true)}</div><h2 lang="es">¡Un regalo!</h2><p class="sub">el regalo = das Geschenk</p><p>${esc(a.stufe >= 5 ? m.name + ' ist jetzt dein bester Freund. [[¡Mejores amigos!]]'.replace(/\[\[|\]\]/g, '') : m.name + ' mag dich immer mehr und hat etwas für dich gefunden:')}</p>${was}</div>`, knoepfe: [['zu', art === 'karte' ? 'Ansehen' : '¡Gracias!', true]],
      auf: () => { V.klang(V.KL.feier); V.funken(innerWidth / 2, innerHeight / 2 - 70, 'glanz', 26, 190); if (g) LX.Speech.speak(g.es); }, zu: () => { if (art === 'karte') LX.Postkarten46.geben(null, true); } });
  },
  herzen(n, gross) { return `<span class="s47-herzen${gross ? ' gross' : ''}" role="img" aria-label="Bindung ${n} von 5 Pfoten">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'an' : ''}"></i>`).join('')}</span>`; },

  /* ---------- Ausbau ---------- */
  plaetze() { const k = this.Z.ausbau.filter(a => a.platz && this.hat(a.id)).map(a => a.platz); return this.Z.plaetze[Math.max(0, ...k)] || 6; },
  kaufen(id) { const a = this.Z.ausbau.find(x => x.id === id), v = this.d(); if (!a || this.hat(id) || (a.nach && !this.hat(a.nach))) return false; if (!SP().fortunaAusgeben(a.preis, 'kauf', 'stall', { item: id })) return false; v.ausbau.push(id); SP().team().map(e => e.art).filter((x, i, l) => l.indexOf(x) === i).forEach(x => { v.herz[x] = (v.herz[x] || 0) + this.Z.punkte.ausbau; }); SP().speichern(); return true; }
};
ST.bereit = fetch('daten/v47.json?v=4.7').then(r => r.ok ? r.json() : null).then(j => { if (j) ST.Z = Object.assign({}, STD, j); }).catch(() => {});
if (!ST.an) return;
const ze = LT.zielErreicht; LT.zielErreicht = function (t) { const d = this.tage()[t]; return !!(d && d.stall) || ze.call(this, t); };
})();
