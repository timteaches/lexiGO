/* =====================================================================
   lexiGÓ 4.9 „Zuhause“ – Kern (LX.V49)
   Spielstand bleibt Schema 5, nur additiv:
     daten.v49 = { namen: { art: 'Paco' }, offen: [art, …]  (Monster, die noch auf einen Namen warten),
                   gefragt: { art: true }, init: true, streichel: { Tag: n } }
   Hier: Schalter, Spitznamen der Monster (je Art, es gibt pro Art nur ein levelbares Exemplar), Bereinigung der Eingabe,
         Anzeigename für alle Fenster (LX.Monster.werte liefert den Spitznamen als name, die Art steht in artName).
   Schalter: #aus-49 (alles), einzeln #aus-namen, #aus-mercado, #aus-questfenster, #aus-stall49.
   Leitplanke: Ein Name ist ein Geschenk an das Monster, kein Pflichtprogramm. „Später“ und „Art behalten“ sind immer erlaubt.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V || !LX.Spielstand || !LX.Monster) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff;
const ADR = (LX.Darstellung && LX.Darstellung.adresse) || new Set(), H = (location.hash || '') + (location.search || '');
const V49 = LX.V49 = {
  version: '4.9', MAX: 12,
  aus(n) { return ADR.has('49') || /aus-49\b/.test(H) || (n ? (ADR.has(n) || new RegExp('aus-' + n + '\\b').test(H)) : false); },
  an(n) { return !this.aus(n); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('4.9 ·', was, e); try { if (window.lxFehler) window.lxFehler('4.9 · ' + was + ': ' + (e && e.message), 'v49'); } catch (x) {} return ers; } },
  esc: s => LX.esc(String(s == null ? '' : s)),
  d() {
    const s = SP().daten; if (!s) return { namen: {}, offen: [], gefragt: {}, streichel: {} };
    const v = s.v49 = s.v49 && typeof s.v49 === 'object' ? s.v49 : {};
    ['namen', 'gefragt', 'streichel'].forEach(k => { if (!v[k] || typeof v[k] !== 'object' || Array.isArray(v[k])) v[k] = {}; }); if (!Array.isArray(v.offen)) v.offen = []; return v;
  },
  speichern() { try { SP().speichern(); } catch (e) {} },

  /* ---------- Namen ---------- */
  // nur Buchstaben, Ziffern, Leerzeichen, Bindestrich, Apostroph, Punkt und Ausrufezeichen; höchstens MAX Zeichen
  bereinige(t) { return String(t == null ? '' : t).normalize('NFC').replace(/[^\p{L}\p{N} '’\-.!]/gu, '').replace(/\s+/g, ' ').trim().slice(0, this.MAX).trim(); },
  spitzname(art) { if (!this.an('namen')) return ''; const n = this.d().namen[art]; return n ? this.bereinige(n) : ''; },
  artName(art) { const m = LS().monster(art); return m ? m.name : String(art).replace(/^mon_/, ''); },
  // Anzeigename: Spitzname, sonst Name der Art
  anzeige(art) { return this.spitzname(art) || this.artName(art); },
  setName(art, text) {
    const n = this.bereinige(text), v = this.d(); if (!art) return '';
    if (n) v.namen[art] = n; else delete v.namen[art];
    v.gefragt[art] = true; v.offen = v.offen.filter(a => a !== art); this.speichern();
    V.sicher('Orden', () => { if (LX.Orden48 && LX.Orden48.pruefen) LX.Orden48.pruefen(); });
    return n;
  },
  anzahlNamen() { return Object.keys(this.d().namen || {}).filter(a => this.d().namen[a]).length; },
  heissen(art) { return this.spitzname(art) ? this.spitzname(art) + ' (' + this.artName(art) + ')' : this.artName(art); }
};

/* ---------- LX.Monster.werte: name = Spitzname, artName = Name der Art ---------- */
{
  const M = LX.Monster, we = M.werte;
  M.werte = function () { const w = we.apply(this, arguments); if (w && V49.an('namen')) { const n = V49.spitzname(w.art); if (n) { w.artName = w.name; w.name = n; } } return w; };
}

/* ---------- Neue Fänge merken (ein Name wartet) ---------- */
{
  const S = SP(), fa = S.fangen;
  S.fangen = function (art) { const r = fa.apply(this, arguments); V49.sicher('Fang', () => { if (r && !r.material && V49.an('namen')) { const v = V49.d(); if (!v.gefragt[art] && !v.offen.includes(art)) { v.offen.push(art); V49.speichern(); } } }); return r; };
  // alte Spielstände: nur der Begleiter wird beim ersten Start einmal gefragt, alle anderen im Monsterbuch oder im Stall
  V.nachLaden.push(() => V49.sicher('Init', () => {
    const v = V49.d(); if (v.init || !V49.an('namen')) return; v.init = true;
    const b = SP().begleiter && SP().begleiter(); if (b && !v.gefragt[b.art] && !v.offen.includes(b.art)) v.offen.push(b.art); V49.speichern();
  }));
}
})();
