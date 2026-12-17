/* =====================================================================
   lexiGÓ 3.0 – B15 „Dojo sichtbar machen“: Gürtel-Abzeichen je Dojo-Stufe und Fortschritt „Dojo 3 von 8“.
   - Stufen, Namen, Farben und Bedingungen: daten/v30.json → dojoStufen (Anzahl kommt aus den Daten).
     Bedingungen: runden (beendete Dojo-Runden), sicher (sichere Wörter), geschrieben (richtig geschriebene Wörter),
     saetze (richtige Satz-Aufgaben), perfekt (Runden ohne Fehler), serie (Tage in Folge mit Tagesziel).
   - Stufen werden der Reihe nach erreicht. Anzeige: Startseite und Kopf des Dojo, Dojo-Knopf im Menü.
   - Neue Stufe: Abzeichen am Ende der Runde, Klang, Meldung.
   Gespeichert additiv: daten.dojoStufen = { runden, perfekt, geschrieben, saetze, erreicht: { id: Zeitpunkt } }. Schalter #aus-dojostufen.
   ===================================================================== */
(function () {
const V = LX.V30, D = LX.Dojo, SP = () => LX.Spielstand; if (!V || !D) return;
const esc = V.esc, tx = V.tx;
const T = {
  fortschritt: 'Gürtel {a} von {b}', weg: 'Dein Gürtel-Weg', naechste: 'Nächstes Abzeichen: {name}', fertig: 'Alle Gürtel geschafft – du bist ein Stallmeister!',
  neu: 'Neues Abzeichen: {name}!', neuEs: '[[{es}]]', b: { runden: 'Runden', sicher: 'sichere Wörter', geschrieben: 'geschrieben', saetze: 'Sätze', perfekt: 'Runden ohne Fehler', serie: 'Tage Serie' },
  menu: 'Monsterstall · Gürtel {a} von {b}'
};
LX.DojoStufen = { T };
const an = () => V.an('dojostufen');
const DS = LX.DojoStufen;
DS.liste = () => (V.d && V.d.dojoStufen) || [];
DS.werte = function () {
  const d = V.dd(), s = (d && d.dojoStufen) || {};
  return { runden: s.runden || 0, perfekt: s.perfekt || 0, geschrieben: s.geschrieben || 0, saetze: s.saetze || 0,
    sicher: V.sicher('sicher', () => LX.Lernstand.zaehle().sicher, 0), serie: V.sicher('serie', () => LX.Leitner.serie(), 0) };
};
DS.erfuellt = (st, w) => Object.keys(st.bedingung || {}).every(k => (w[k] || 0) >= st.bedingung[k]);
// Zahl der erreichten Stufen (der Reihe nach); trägt neue Stufen mit Zeitpunkt ein und gibt sie zurück
DS.pruefe = function () {
  const d = V.dd(); if (!d) return { n: 0, neu: [] };
  const w = this.werte(), L = this.liste(), neu = []; let n = 0;
  for (const st of L) { if (d.dojoStufen.erreicht[st.id] || this.erfuellt(st, w)) { if (!d.dojoStufen.erreicht[st.id]) { d.dojoStufen.erreicht[st.id] = new Date().toISOString(); neu.push(st); } n++; } else break; }
  if (neu.length) SP().speichern();
  return { n, neu, w };
};
DS.stand = function () { const d = V.dd(); let n = 0; if (!d) return 0; for (const st of this.liste()) { if (d.dojoStufen.erreicht[st.id]) n++; else break; } return n; };

/* ---------- Abzeichen (Gürtel mit Knoten, 16 × 16 Pixel) ---------- */
DS.svg = function (st, an, gross) {
  const f = an ? st.farbe : '#5b5e66', r = an ? st.rand : '#3a3c42', h = an ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.12)';
  const px = (x, y, w, hh, c) => `<path fill="${c}" d="M${x} ${y}h${w}v${hh}h-${w}z"/>`;
  return `<svg class="ds-gurt${gross ? ' gross' : ''}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">`
    + px(0, 5, 16, 4, r) + px(0, 6, 16, 2, f) + px(0, 6, 16, 1, h)
    + px(5, 3, 6, 8, r) + px(6, 4, 4, 6, f) + px(6, 4, 4, 1, h)
    + px(4, 10, 3, 5, r) + px(5, 10, 1, 4, f) + px(9, 10, 3, 5, r) + px(10, 10, 1, 4, f) + '</svg>';
};
const bedingungText = (st, w) => Object.keys(st.bedingung || {}).map(k => `<span class="${(w[k] || 0) >= st.bedingung[k] ? 'ok' : ''}">${esc(T.b[k] || k)} ${Math.min(w[k] || 0, st.bedingung[k])}/${st.bedingung[k]}</span>`).join('');
DS.wegHtml = function () {
  const P = this.pruefe(), L = this.liste(), n = P.n, w = P.w, next = L[n];
  return `<div class="ds-weg"><div class="ds-k"><b>${esc(T.weg)}</b><span class="ds-n">${esc(tx(T.fortschritt, { a: n, b: L.length }))}</span></div>
    <div class="ds-reihe">${L.map((st, i) => `<span class="ds-st${i < n ? ' an' : ''}${i === n ? ' next' : ''}" title="${esc(st.name)}">${this.svg(st, i < n)}</span>`).join('')}</div>
    <p class="ds-info">${next ? `${esc(tx(T.naechste, { name: next.name }))} <i lang="es">${esc(next.es)}</i></p><div class="ds-bed">${bedingungText(next, w)}</div>` : esc(T.fertig) + '</p>'}</div>`;
};
DS.chip = function () { const L = this.liste(), n = this.stand(); return `<span class="ds-chip">${L[Math.max(0, n - 1)] ? this.svg(L[Math.max(0, n - 1)], n > 0) : ''}<span>${esc(tx(T.fortschritt, { a: n, b: L.length }))}</span></span>`; };

/* ---------- Dojo: Startseite, Kopf, Rundenende ---------- */
const kopfChip = () => { const h = D.el && D.el.root.querySelector('.dj2-head'); if (!h) return; let c = h.querySelector('.ds-chip'); if (c) c.remove(); if (!an()) return;
  const s = h.querySelector('.dj-serie'); (s || h.lastElementChild).insertAdjacentHTML('beforebegin', DS.chip()); };
const start = D.start;
D.start = function () {
  const r = start.apply(this, arguments);
  V.sicher('Dojo-Weg', () => { if (!an()) return; const P = DS.pruefe(); if (P.neu.length) LX.UI.toast(tx(T.neu, { name: P.neu[P.neu.length - 1].name }), 4500); kopfChip(); const t = this.el.body.querySelector('.dj2-boxen') || this.el.body.querySelector('.dj2-start'); if (t) t.insertAdjacentHTML('beforebegin', DS.wegHtml()); });
  return r;
};
const ende = D.ende;
D.ende = function () {
  const R = this.runde, d = V.dd();
  if (d && R && R.antworten && an()) { d.dojoStufen.runden++; if (R.antworten >= Math.min(5, LX.Lernlogik.dojo.aufgaben) && R.richtig === R.antworten) d.dojoStufen.perfekt++; }
  const r = ende.apply(this, arguments);
  V.sicher('Dojo-Abzeichen', () => {
    if (!an()) return; const P = DS.pruefe(); kopfChip();
    const box = this.el.body.querySelector('.dj2-ende-t') || this.el.body;
    if (P.neu.length) {
      const st = P.neu[P.neu.length - 1];
      box.insertAdjacentHTML('afterbegin', `<div class="ds-neu">${DS.svg(st, true, true)}<div><b>${esc(tx(T.neu, { name: st.name }))}</b><small lang="es">${esc(st.es)}</small><span>${esc(tx(T.fortschritt, { a: P.n, b: DS.liste().length }))}</span></div></div>`);
      try { if (LX.Audio && LX.Audio.spiele) LX.Audio.spiele('levelup'); } catch (e) {}
      LX.UI.toast(tx(T.neu, { name: st.name }), 4500);
    } else {
      box.insertAdjacentHTML('beforeend', DS.wegHtml());
    }
    menuKnopf();
  });
  return r;
};

/* ---------- Menü: „Dojo · 3 von 8“ ---------- */
const menuKnopf = () => {
  const b = document.querySelector('#menu [data-act="dojo"]'); if (!b || !an()) return;
  const L = DS.liste(), n = DS.stand(), st = L[Math.max(0, n - 1)];
  b.innerHTML = `<span class="ds-mb">${st ? DS.svg(st, n > 0) : ''}<span>${esc(tx(T.menu, { a: n, b: L.length }))}</span></span>`;
};
const openMenu = LX.UI.openMenu;
LX.UI.openMenu = function () { const r = openMenu.apply(this, arguments); V.sicher('Dojo-Menü', () => { if (V.geladen && an()) { DS.pruefe(); menuKnopf(); } }); return r; };
})();
