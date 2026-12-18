/* =====================================================================
   lexiGÓ 4.9 „Zuhause“ – Kern (LX.V49)
   Spielstand bleibt Schema 5, nur additiv:
     daten.v49 = { namenU: { uid: 'Paco' }, offen: [uid, …]  (Monster, die noch auf einen Namen warten),
                   gefragt: { uid: true }, streichel: { art: { tag, n } }, namen: { art } (alt, 4.9), u491: true }
   Hier: Schalter, Spitznamen der Monster (4.9.1: je Exemplar; erst ab 2 Herzen Vertrautheit im Stall), Bereinigung der Eingabe,
         Anzeigename für alle Fenster (LX.Monster.werte liefert den Spitznamen als name, die Art steht in artName).
   Schalter: #aus-49 (alles), einzeln #aus-namen, #aus-mercado, #aus-questfenster, #aus-stall49.
   Leitplanke: Ein Name ist ein Geschenk an das Monster, kein Pflichtprogramm. „Später“ und „Art behalten“ sind immer erlaubt.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V || !LX.Spielstand || !LX.Monster) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff;
const ADR = (LX.Darstellung && LX.Darstellung.adresse) || new Set(), H = (location.hash || '') + (location.search || '');
const V49 = LX.V49 = {
  version: '4.9.1', MAX: 12,
  aus(n) { return ADR.has('49') || /aus-49\b/.test(H) || (n ? (ADR.has(n) || new RegExp('aus-' + n + '\\b').test(H)) : false); },
  an(n) { return !this.aus(n); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('4.9 ·', was, e); try { if (window.lxFehler) window.lxFehler('4.9 · ' + was + ': ' + (e && e.message), 'v49'); } catch (x) {} return ers; } },
  esc: s => LX.esc(String(s == null ? '' : s)),
  d() {
    const s = SP().daten; if (!s) return { namen: {}, namenU: {}, offen: [], gefragt: {}, streichel: {} };
    const v = s.v49 = s.v49 && typeof s.v49 === 'object' ? s.v49 : {};
    ['namen', 'namenU', 'gefragt', 'streichel'].forEach(k => { if (!v[k] || typeof v[k] !== 'object' || Array.isArray(v[k])) v[k] = {}; }); if (!Array.isArray(v.offen)) v.offen = [];
    // 4.9.1: Namen aus 4.9 (je Art) gehören dem normalen Monster der Art; die alte Warteliste (Arten) entfällt
    if (!v.u491) { v.u491 = true; Object.keys(v.namen).forEach(art => { const l = (s.team || []).filter(e => e.art === art), e = l.find(x => !x.shiny) || l[0]; if (e && v.namen[art] && !v.namenU[e.uid]) v.namenU[e.uid] = v.namen[art]; }); v.offen = []; }
    return v;
  },
  speichern() { try { SP().speichern(); } catch (e) {} },

  /* ---------- Namen (4.9.1: je Monster-Exemplar, uid; Shinys sind eigene Monster) ---------- */
  SCHWELLE: 2,   // Herzen im Stall, ab denen ein Monster einen Spitznamen bekommen und gestreichelt werden kann
  // bereinigen: nur Buchstaben, Ziffern, Leerzeichen, Bindestrich, Apostroph, Punkt und Ausrufezeichen; höchstens MAX Zeichen
  bereinige(t) { return String(t == null ? '' : t).normalize('NFC').replace(/[^\p{L}\p{N} '’\-.!]/gu, '').replace(/\s+/g, ' ').trim().slice(0, this.MAX).trim(); },
  // uid oder Art → Team-Eintrag (bei einer Art: Begleiter, sonst das normale Exemplar, sonst das Shiny)
  eintrag(x) { if (!x) return null; const S = SP(), e = S.eintrag && S.eintrag(x); if (e) return e; if (LX.Shiny && LX.Shiny.vertreter) return LX.Shiny.vertreter(x); const l = S.team().filter(m => m.art === x); return l.find(m => !m.shiny) || l[0] || null; },
  spitzname(x) { if (!this.an('namen')) return ''; const e = this.eintrag(x), n = e && this.d().namenU[e.uid]; return n ? this.bereinige(n) : ''; },
  artName(x) { const e = SP().eintrag && SP().eintrag(x), art = e ? e.art : x, m = LS().monster(art); return m ? m.name : String(art).replace(/^mon_/, ''); },
  // Anzeigename: Spitzname, sonst Name der Art
  anzeige(x) { return this.spitzname(x) || this.artName(x); },
  // Vertrautheit: erst ab SCHWELLE Herzen im Stall (gilt für die ganze Art, auch für das Shiny)
  vertraut(x) { const e = this.eintrag(x), ST = LX.Stall; if (!e) return false; if (!ST || !ST.an || !ST.stufe) return true; return ST.stufe(e.art) >= this.SCHWELLE; },
  setName(x, text) {
    const e = this.eintrag(x); if (!e) return ''; const n = this.bereinige(text), v = this.d();
    if (n) v.namenU[e.uid] = n; else delete v.namenU[e.uid];
    v.gefragt[e.uid] = true; v.offen = v.offen.filter(a => a !== e.uid); this.speichern();
    V.sicher('Orden', () => { if (LX.Orden48 && LX.Orden48.pruefen) LX.Orden48.pruefen(); });
    return n;
  },
  anzahlNamen() { const u = this.d().namenU; return Object.keys(u).filter(k => u[k]).length; },
  heissen(x) { return this.spitzname(x) ? this.spitzname(x) + ' (' + this.artName(x) + ')' : this.artName(x); }
};

/* ---------- LX.Monster.werte: name = Spitzname, artName = Name der Art ---------- */
{
  const M = LX.Monster, we = M.werte;
  M.werte = function () { const w = we.apply(this, arguments); if (w && V49.an('namen')) { const n = V49.spitzname(w.uid); if (n) { w.artName = w.name; w.name = n; } } return w; };
}

/* ---------- 4.9.1: Ein Name wartet, sobald ein Monster dir vertraut (SCHWELLE Herzen im Stall) ---------- */
V49.sicher('Vertrauen', () => {
  const ST = LX.Stall; if (!ST || !ST.aufstiege) return; const au = ST.aufstiege;
  ST.aufstiege = function () { const l = au.apply(this, arguments); V49.sicher('Aufstieg', () => { if (!V49.an('namen')) return; const v = V49.d(); let neu = false;
    l.filter(a => a.stufe === V49.SCHWELLE).forEach(a => SP().team().filter(e => e.art === a.art).forEach(e => { if (!v.namenU[e.uid] && !v.gefragt[e.uid] && !v.offen.includes(e.uid)) { v.offen.push(e.uid); neu = true; } }));
    if (neu) V49.speichern(); }); return l; };
});
// alte Spielstände: Vertraut dir der Begleiter schon, wird er beim Start einmal gefragt
V.nachLaden.push(() => V49.sicher('Vertrauen-Start', () => { const v = V49.d(), b = SP().begleiter && SP().begleiter(); if (!b || !V49.an('namen') || v.namenU[b.uid] || v.gefragt[b.uid] || v.offen.includes(b.uid) || !V49.vertraut(b.uid)) return; v.offen.push(b.uid); V49.speichern(); }));
})();
