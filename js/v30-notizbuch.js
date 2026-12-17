/* =====================================================================
   lexiGÓ 3.0 – A3 Vokabel-Notizbuch
   - Jeder Kampf und jede Dojo-Runde wird mitgeschrieben: welche Wörter, wie oft richtig/falsch, Lernstand danach.
   - Nach dem Kampf: Knopf „Notizbuch“ neben „Fertig“. Nach der Dojo-Runde: Liste direkt unter der Auswertung.
   - Bei falschen Wörtern steht eine Eselsbrücke (daten/eselsbruecken.json).
   - Im Menü: „Vokabel-Notizbuch“ mit den letzten Einträgen und allen wackeligen Wörtern.
   Gespeichert additiv: daten.notizbuch.eintraege = [{ t, art: 'kampf'|'dojo'|'boss', titel, woerter: [{ id, r, f, ls, akzent }] }] (höchstens v30.notizbuch.maxEintraege).
   Schalter #aus-notizbuch.
   ===================================================================== */
(function () {
const V = LX.V30, B = LX.Battle, D = LX.Dojo, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, L = () => LX.Lernstand; if (!V || !B) return;
const esc = V.esc, tx = V.tx;
const T = {
  titel: 'Vokabel-Notizbuch', menu: 'Vokabel-Notizbuch', btn: 'Notizbuch', btnN: 'Notizbuch ({n})',
  zuletzt: 'Zuletzt geübt', wackelig: 'Wackelig ({n})', leer: 'Noch nichts geübt. Nach jedem Kampf und jeder Stallrunde steht hier, welche Wörter dran waren.',
  leerWackelig: 'Keine wackeligen Wörter – stark!', kampf: 'Kampf gegen {name}', boss: 'Boss: {name}', dojo: 'Füttern',
  richtig: '{n}× richtig', falsch: '{n}× falsch', merk: 'Eselsbrücke', ueben: 'Im Stall füttern', zu: 'Schließen',
  sub: '{a} Wörter · {b} richtig · {c} falsch', stand: { neu: 'neu', wackelig: 'wackelig', sicher: 'sicher' },
  wackeligInfo: 'Diese Wörter kommen in Kämpfen und im Stall öfter dran, bis sie sicher sitzen.', geuebt: 'Geübt in dieser Runde',
  akzent: 'Akzent vergessen'
};
LX.Notizbuch = { T };
const C = () => Object.assign({ maxEintraege: 30 }, V.cfg('notizbuch'));
const an = () => V.an('notizbuch');
const jetzt = () => new Date().toISOString();
const NB = LX.Notizbuch;

/* ---------- Mitschreiben ---------- */
NB.start = function (art, titel) { return { t: jetzt(), art, titel: titel || '', woerter: [] }; };
NB.merke = function (id, ok, typ, kontext, ls, extra) {
  const s = B.active && B.notiz ? B.notiz : (kontext === 'dojo' && D && D.notiz) ? D.notiz : null; if (!s) return;
  let e = s.woerter.find(x => x.id === id); if (!e) { e = { id, r: 0, f: 0 }; s.woerter.push(e); }
  if (ok) e.r++; else e.f++; if (ls) e.ls = ls.neu; if (extra && extra.akzent) e.akzent = true;
};
NB.ablegen = function (s) {
  if (!s || !s.woerter.length) return; const d = V.dd(); if (!d) return; if (s.abgelegt) return; s.abgelegt = true;
  d.notizbuch.eintraege.unshift({ t: s.t, art: s.art, titel: s.titel, woerter: s.woerter.map(x => Object.assign({}, x)) });
  if (d.notizbuch.eintraege.length > C().maxEintraege) d.notizbuch.eintraege.length = C().maxEintraege;
  SP().speichern();
};

/* ---------- Darstellung ---------- */
const zeile = e => {
  const w = LS().wort(e.id); if (!w) return '';
  const st = L().stand(e.id), bild = V.wortBild(w), esel = e.f ? V.eselsbruecke(w) : '';
  return `<li class="nb-w ${e.f ? 'f' : 'r'}" data-say="${esc(V.sauber(w.es))}">
    <span class="nb-bild">${bild ? `<img src="${bild}" alt="">` : ''}</span>
    <span class="nb-t"><b lang="es">${esc(V.sauber(w.es))}</b><small>${esc(w.de)}</small>${esel ? `<em class="nb-esel"><i>${esc(T.merk)}:</i> ${LX.richText(esel)}</em>` : ''}</span>
    <span class="nb-erg">${e.r ? `<span class="ok">✓ ${e.r}</span>` : ''}${e.f ? `<span class="no">✗ ${e.f}</span>` : ''}${e.akzent ? `<small>${esc(T.akzent)}</small>` : ''}<i class="nb-st ${st}">${esc(T.stand[st])}</i></span></li>`;
};
const liste = ws => `<ul class="nb-liste">${ws.slice().sort((a, b) => (b.f - a.f) || (a.r - b.r)).map(zeile).join('')}</ul>`;
const kopfText = s => { const r = s.woerter.reduce((n, x) => n + x.r, 0), f = s.woerter.reduce((n, x) => n + x.f, 0); return tx(T.sub, { a: s.woerter.length, b: r, c: f }); };
const zeit = iso => { try { const d = new Date(iso); return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' }) + ' · ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
const titel = s => s.art === 'dojo' ? T.dojo : tx(s.art === 'boss' ? T.boss : T.kampf, { name: s.titel });
NB.listeHtml = s => `<div class="nb-sitzung"><div class="nb-sk"><b>${esc(T.geuebt)}</b><small>${esc(kopfText(s))}</small></div>${liste(s.woerter)}</div>`;

let ov = null;
const baueOverlay = () => {
  if (ov) return ov;
  ov = document.createElement('div'); ov.className = 'overlay nb-ov'; ov.id = 'notizbuch'; ov.hidden = true;
  ov.innerHTML = `<div class="nb px" role="dialog" aria-label="${esc(T.titel)}"><header class="nb-head"><h2>${esc(T.titel)}</h2><button class="bk-x nb-x" aria-label="${esc(T.zu)}"></button></header>
    <div class="nb-tabs"><button class="btn nb-tab" data-nb="zuletzt"></button><button class="btn nb-tab" data-nb="wackelig"></button></div><div class="nb-body"></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e => {
    if (e.target === ov || e.target.closest('.nb-x')) { NB.zu(); return; }
    const t = e.target.closest('[data-nb]'); if (t) { NB.tab = t.dataset.nb; NB.zeichne(); return; }
    if (e.target.closest('[data-nb-dojo]')) { NB.zu(); if (!B.active) setTimeout(() => LX.Dojo.open(), 120); return; }
    const s = e.target.closest('[data-say]'); if (s && LX.Speech) LX.Speech.speak(s.dataset.say);
  });
  document.addEventListener('keydown', e => { if (!ov.hidden && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); NB.zu(); } }, true);
  return ov;
};
NB.tab = 'zuletzt';
NB.oeffne = function (sitzung) {
  if (!an()) return; baueOverlay(); this.extra = sitzung && !sitzung.abgelegt ? sitzung : null; this.tab = 'zuletzt';
  ov.hidden = false; ov.classList.toggle('ueber-kampf', !!B.active); this.zeichne();
};
NB.zu = function () { if (ov) ov.hidden = true; if (document.activeElement) document.activeElement.blur(); };
NB.offen = () => !!ov && !ov.hidden;
NB.zeichne = function () {
  const d = V.dd(), ein = (this.extra ? [this.extra] : []).concat((d && d.notizbuch.eintraege) || []), wack = L().wackelige();
  ov.querySelector('[data-nb="zuletzt"]').textContent = T.zuletzt; ov.querySelector('[data-nb="wackelig"]').textContent = tx(T.wackelig, { n: wack.length });
  ov.querySelectorAll('.nb-tab').forEach(b => b.classList.toggle('primary', b.dataset.nb === this.tab));
  const body = ov.querySelector('.nb-body');
  if (this.tab === 'wackelig') {
    body.innerHTML = wack.length ? `<p class="nb-info">${esc(T.wackeligInfo)}</p>${liste(wack.map(id => ({ id, r: 0, f: 1 })))}${B.active ? '' : `<button class="btn primary nb-dojo" data-nb-dojo="1">${esc(T.ueben)}</button>`}` : `<p class="nb-info">${esc(T.leerWackelig)}</p>`;
    // in der Wackelig-Liste kein „✗ 1“: nur Eselsbrücke und Stand
    body.querySelectorAll('.nb-erg .no').forEach(x => x.remove());
  } else {
    body.innerHTML = ein.length ? ein.slice(0, C().maxEintraege).map(s => `<section class="nb-sitzung"><div class="nb-sk"><b>${esc(titel(s))}</b><small>${esc(zeit(s.t))} · ${esc(kopfText(s))}</small></div>${liste(s.woerter)}</section>`).join('') : `<p class="nb-info">${esc(T.leer)}</p>`;
  }
  body.scrollTop = 0;
};

/* ---------- Kampf ---------- */
const open = B.open; B.open = function (data) {
  const r = open.apply(this, arguments);
  this.notiz = an() ? NB.start(this.boss ? 'boss' : 'kampf', (this.gegner && this.gegner.name) || (this.foe && this.foe.name) || '') : null;
  return r;
};
const actions = B.actions; B.actions = function (list) {
  if (this.phase === 'done' && this.notiz && this.notiz.woerter.length && an() && !list.some(x => x[0] === 'notiz')) list = list.concat([['notiz', tx(T.btnN, { n: this.notiz.woerter.length })]]);
  return actions.call(this, list);
};
const doAction = B.doAction; B.doAction = function (a) { if (a === 'notiz') { NB.oeffne(this.notiz); return; } return doAction.apply(this, arguments); };
const leave = B.leave; B.leave = function () { if (this.active) { NB.zu(); NB.ablegen(this.notiz); this.notiz = null; } return leave.apply(this, arguments); };

/* ---------- Dojo ---------- */
if (D) {
  const los = D.los; D.los = function () { this.notiz = an() ? NB.start('dojo', '') : null; return los.apply(this, arguments); };
  const ende = D.ende; D.ende = function () {
    const r = ende.apply(this, arguments), s = this.notiz;
    if (s && s.woerter.length) { NB.ablegen(s); const box = this.el.body.querySelector('.dj2-ende-t') || this.el.body; box.insertAdjacentHTML('beforeend', NB.listeHtml(s)); }
    this.notiz = null; return r;
  };
  document.addEventListener('click', e => { const s = e.target.closest('#djBody .nb-w[data-say]'); if (s && LX.Speech) LX.Speech.speak(s.dataset.say); });
}

/* ---------- Menü ---------- */
const menuKnopf = () => {
  const m = document.querySelector('#menu .panel'); if (!m || m.querySelector('[data-act="notizbuch"]')) return;
  const b = document.createElement('button'); b.className = 'btn'; b.dataset.act = 'notizbuch'; b.textContent = T.menu;
  const nach = m.querySelector('[data-act="words"]'); if (nach) nach.after(b); else m.appendChild(b);
};
V.wennGeladen(() => { if (an()) menuKnopf(); });
const menuAct = LX.UI.menuAct; LX.UI.menuAct = function (a) { if (a === 'notizbuch') { this.closeMenu(); NB.oeffne(); return; } return menuAct.apply(this, arguments); };
})();
