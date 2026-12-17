/* =====================================================================
   lexiGÓ 2.0.2 – „Meine Wörter“ neu: Wörterbuch mit Navigation
   Kopf: Fortschritt aller Wörter · Unidad-Reiter · Suche · Filter (Alle, Entdeckt, Noch offen, Heute fällig)
   Links: Wortnetze der Unidad (Monster-Bild bzw. Symbol, Name, Zähler, Balken), oben „Alle Wortnetze“
   Rechts: Wörter als Kacheln (Leitner-Box als Farbstreifen und Leiter), nach Gruppen; unentdeckt „???“.
   Antippen: Aussprache + Detail (Übersetzung, Merkhilfe, Beispiel, Box, Fälligkeit).
   Ersetzt LX.UI.openWords / closeWords (gleiches Fenster #words). Texte: LX.Content.woerterbuch (Vorgaben unten).
   ===================================================================== */
(function () {
const V = {
  titel: 'Meine Wörter', summe: '{a} von {b} Wörtern entdeckt', alleNetze: 'Alle Wortnetze', suche: 'Suchen – Spanisch oder Deutsch',
  filter: { alle: 'Alle', entdeckt: 'Entdeckt', offen: 'Noch offen', faellig: 'Heute fällig' },
  leer: 'Hier ist (noch) nichts.', leerSuche: 'Kein entdecktes Wort passt zu „{q}“.', unbekannt: 'noch nicht entdeckt',
  tipp: 'Tippe auf ein Wort: Aussprache, Merkhilfe, Box.', box: 'Box {b} von 5', beispiel: 'Beispiel', netz: 'Wortnetz', ohneMonster: 'ohne Monster',
  gesperrt: 'Noch nicht freigeschaltet: {liste}', ueben: 'Im Stall füttern'
};
const T = () => { const t = LX.Content.woerterbuch || (LX.Content.woerterbuch = {}); Object.keys(V).forEach(k => { if (t[k] == null) t[k] = V[k]; }); return t; };
const esc = s => LX.esc(String(s == null ? '' : s)), tx = (s, o) => LX.Text.with(s || '', o || {}), LS = () => LX.Lernstoff, $ = id => document.getElementById(id);
const pct = (a, b) => Math.max(0, Math.min(100, Math.round(a / Math.max(1, b) * 100)));
const LUPE = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M5 1h5v1H5zM3 2h2v1H3zM10 2h2v1h-2zM2 3h1v2H2zM12 3h1v2h-1zM1 5h1v5H1zM13 5h1v5h-1zM2 10h1v2H2zM12 10h1v2h-1zM3 12h2v1H3zM10 12h3v1h-3zM5 13h5v1H5zM12 12h1v1h-1zM13 13h1v1h-1zM14 14h1v1h-1z"/></svg>';

const WB = LX.Woerterbuch = {
  einheit: null, netz: 'alle', filter: 'alle', q: '', wort: null, gebunden: false,

  box(id) { try { return Math.max(1, Math.min(5, LX.Leitner.box(id) || 1)); } catch (x) { return 1; } },
  faellig(id) { try { return LX.Leitner.ueber(id) >= 0; } catch (x) { return false; } },
  fade(id) { try { return !!LX.Leitner.verblasst(id); } catch (x) { return false; } },
  has(id) { return LX.Sammlung.has(id); },

  // Netze je Unidad (in Spielreihenfolge)
  struktur() {
    const L = LS(), out = [];
    L.spielbareNetze().forEach(({ netz, abschnitt }) => {
      const ab = L.abschnitt(abschnitt), eid = ab.einheit, n = L.netz(netz); if (!n) return;
      let u = out.find(x => x.id === eid); if (!u) { const e = L.einheit(eid); out.push(u = { id: eid, nr: e ? e.nummer : out.length + 1, titel: e ? e.titel : '', netze: [] }); }
      u.netze.push({ id: netz, titel: n.titel, monster: n.monster || null, woerter: L.woerterImNetz(netz) });
    });
    return out;
  },

  open() {
    const UI = LX.UI; if (UI.screen !== 'game') return;
    UI.closeTalk(); UI.closeMenu(); UI.closeMonsters(); if (LX.Inventar) LX.Inventar.close();
    this.bind(); const S = this.struktur();
    if (!this.einheit || !S.some(u => u.id === this.einheit)) { const loc = LX.U2 && LX.U2.an && LX.U2.an() && S.length > 1 && /casa/.test((LX.Spielstand.daten.ort || {}).szene || '') ? S[1] : S[0]; this.einheit = loc ? loc.id : null; }
    this.q = ''; $('wbSearch').value = ''; this.wort = null;
    UI.wordsOpen = true; UI.el.words.hidden = false; UI.el.hint.hidden = true;
    this.render();
    try { $('wbMain').scrollTop = 0; } catch (x) {}
  },
  close() { const UI = LX.UI; if (!UI.wordsOpen) return; UI.wordsOpen = false; UI.el.words.hidden = true; if (document.activeElement) document.activeElement.blur(); },

  render() {
    const t = T(), S = this.struktur(), alleW = S.flatMap(u => u.netze.flatMap(n => n.woerter)), gef = alleW.filter(w => this.has(w.id)).length;
    $('wordsSum').textContent = tx(t.summe, { a: gef, b: alleW.length }); $('wbSumBar').style.width = pct(gef, alleW.length) + '%';
    const U = S.find(u => u.id === this.einheit) || S[0]; if (!U) { $('wordsList').innerHTML = `<p class="wb-leer">${esc(t.leer)}</p>`; return; }
    if (this.netz !== 'alle' && !U.netze.some(n => n.id === this.netz)) this.netz = 'alle';
    // Unidad-Reiter
    $('wbUnits').innerHTML = S.map(u => { const ws = u.netze.flatMap(n => n.woerter), k = ws.filter(w => this.has(w.id)).length;
      return `<button role="tab" class="wb-unit${u.id === U.id ? ' on' : ''}" data-u="${esc(u.id)}" aria-selected="${u.id === U.id}"><b>Unidad ${esc(u.nr)}</b><small>${esc(u.titel)} · ${k}/${ws.length}</small></button>`; }).join('');
    // Filter mit Zahlen (für die gewählte Unidad bzw. das Netz)
    const basis = (this.netz === 'alle' ? U.netze : U.netze.filter(n => n.id === this.netz)).flatMap(n => n.woerter);
    const zahl = { alle: basis.length, entdeckt: basis.filter(w => this.has(w.id)).length, offen: basis.filter(w => !this.has(w.id)).length, faellig: basis.filter(w => this.has(w.id) && this.faellig(w.id)).length };
    $('wbFilter').innerHTML = Object.keys(t.filter).map(k => `<button class="wb-chip${this.filter === k ? ' on' : ''}${k === 'faellig' && zahl.faellig ? ' warm' : ''}" data-f="${k}" aria-pressed="${this.filter === k}">${esc(t.filter[k])}<b>${zahl[k]}</b></button>`).join('');
    // Navigation: Netze
    const navItem = (id, titel, ws, art) => { const k = ws.filter(w => this.has(w.id)).length, voll = k === ws.length && ws.length;
      return `<button class="wb-nv${this.netz === id ? ' on' : ''}${voll ? ' voll' : ''}" data-n="${esc(id)}">${art !== undefined ? `<span class="wb-nv-ic">${art ? `<canvas data-art="${esc(art)}" width="1" height="1"></canvas>` : '<i class="wb-nv-dot"></i>'}</span>` : '<span class="wb-nv-ic alle"><i></i><i></i><i></i><i></i></span>'}
        <span class="wb-nv-t"><b>${esc(titel)}</b><span class="wb-nv-bar"><i style="width:${pct(k, ws.length)}%"></i></span></span><small>${k}/${ws.length}</small></button>`; };
    $('wbNav').innerHTML = navItem('alle', t.alleNetze, U.netze.flatMap(n => n.woerter)) + U.netze.map(n => navItem(n.id, n.titel, n.woerter, n.monster)).join('');
    $('wbNav').querySelectorAll('canvas[data-art]').forEach(cv => this.mini(cv, cv.dataset.art));
    // Wörter
    const q = this.q.trim().toLowerCase(), norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const passt = w => { const h = this.has(w.id);
      if (this.filter === 'entdeckt' && !h) return false; if (this.filter === 'offen' && h) return false; if (this.filter === 'faellig' && !(h && this.faellig(w.id))) return false;
      if (q) { if (!h) return false; return norm(w.es).includes(norm(q)) || norm(w.de).includes(norm(q)); } return true; };
    const G = LX.Content.gruppen || {};
    const kachel = w => this.has(w.id)
      ? `<button class="wb-w b${this.box(w.id)}${this.fade(w.id) ? ' fade' : ''}${this.wort === w.id ? ' sel' : ''}" data-w="${esc(w.id)}"><span class="wb-w-t"><b lang="es">${esc(w.es)}</b><small>${esc(w.de)}</small></span><span class="wb-lad">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= this.box(w.id) ? 'on' : ''}"></i>`).join('')}</span>${this.faellig(w.id) ? '<em class="wb-due"></em>' : ''}</button>`
      : `<span class="wb-w leer"><span class="wb-w-t"><b>???</b><small>${esc(t.unbekannt)}</small></span></span>`;
    const netze = this.netz === 'alle' ? U.netze : U.netze.filter(n => n.id === this.netz);
    let html = '', treffer = 0;
    netze.forEach(n => {
      const ws = n.woerter.filter(passt); if (!ws.length) return; treffer += ws.length;
      const k = n.woerter.filter(w => this.has(w.id)).length;
      let inner = '';
      if (this.netz !== 'alle' && !q) { const gr = []; ws.forEach(w => { let g = gr.find(x => x.id === w.gruppe); if (!g) gr.push(g = { id: w.gruppe, ws: [] }); g.ws.push(w); });
        inner = gr.map(g => `<div class="wb-gr"><h4>${esc(G[g.id] || g.id || '')}<small>${g.ws.filter(w => this.has(w.id)).length}/${g.ws.length}</small></h4><div class="wb-grid">${g.ws.map(kachel).join('')}</div></div>`).join('');
      } else inner = `<div class="wb-grid">${ws.map(kachel).join('')}</div>`;
      const mon = n.monster && LS().monster(n.monster), monName = mon ? (LX.Monster.gefangen(n.monster) ? mon.name : '???') : t.ohneMonster;
      html += `<section class="wb-sec"><header class="wb-sec-h"><h3>${esc(n.titel)}</h3><span class="wb-sec-m">${esc(monName)}</span><span class="wb-sec-n">${k}/${n.woerter.length}</span><span class="wb-sec-bar"><i style="width:${pct(k, n.woerter.length)}%"></i></span></header>${inner}</section>`;
    });
    if (!treffer) html = `<p class="wb-leer">${esc(q ? tx(t.leerSuche, { q: this.q.trim() }) : t.leer)}</p>`;
    const L = LS(), rest = [...new Set(L.spielbareAbschnitte().map(a => a.einheit))].flatMap(e => L.abschnitteDerEinheit(e)).filter(a => !a.spielbar && a.einheit === U.id);
    if (rest.length && !q) html += `<p class="wb-soon">${esc(tx(t.gesperrt, { liste: rest.map(a => L.label(a.id)).join(', ') }))}</p>`;
    $('wordsList').innerHTML = html;
    this.detail();
  },
  // Detail unten (bleibt beim Scrollen sichtbar)
  detail() {
    const t = T(), d = $('wbDetail'), w = this.wort && LS().wort(this.wort);
    if (!w || !this.has(w.id)) { d.className = 'wb-detail tipp'; d.innerHTML = `<p>${esc(t.tipp)}</p>`; return; }
    const K = LX.Content.netzKarte || {}, b = this.box(w.id); let status = '';
    try { const ue = LX.Leitner.ueber(w.id); status = LX.Leitner.verblasst(w.id) ? K.verblasst : ue >= 0 ? K.faellig : (-ue === 1 ? K.faelligIn1 : tx(K.faelligIn, { n: -ue })); } catch (x) {}
    const n = LS().netz(w.wortnetz), bsp = w.luecke ? w.luecke.replace(/___/g, w.es) : (w.kontext || '');
    d.className = 'wb-detail an b' + b;
    d.innerHTML = `<div class="wb-d-t"><div class="wb-d-k"><b lang="es">${esc(w.es)}</b><span>${esc(w.de)}</span></div>
        ${w.hinweis ? `<p class="wb-d-m">${esc(w.hinweis)}</p>` : ''}${bsp ? `<p class="wb-d-b"><small>${esc(t.beispiel)}</small> <i lang="es">${esc(bsp)}</i></p>` : ''}
        <p class="wb-d-s"><span class="wb-d-box">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'on' : ''}"></i>`).join('')}</span>${esc(tx(t.box, { b }))}${status ? ' · ' + esc(status) : ''}${n ? ' · ' + esc(n.titel) : ''}</p></div>
      ${LX.Speech && LX.Speech.ok ? `<button class="wb-say" data-say="${esc(w.es)}" aria-label="Aussprache">${LX.UI.speakerSvg || ''}</button>` : ''}`;
  },
  waehleWort(id) {
    this.wort = id; const w = LS().wort(id); if (w && LX.Speech && LX.Speech.speak) LX.Speech.speak(w.es);
    $('wordsList').querySelectorAll('.wb-w.sel').forEach(x => x.classList.remove('sel'));
    const el = $('wordsList').querySelector(`.wb-w[data-w="${window.CSS && CSS.escape ? CSS.escape(id) : id}"]`); if (el) { el.classList.add('sel', 'hop'); setTimeout(() => el.classList.remove('hop'), 360); }
    this.detail();
  },
  // kleines Monsterbild in der Navigation (Schattenriss, solange nicht gefangen)
  mini(cv, art) {
    try { const e = LX.Spielstand.team().find(x => x.art === art), f = LX.Art.animFrames(art, (e && e.stufe) || 1)[0]; cv.width = f.width; cv.height = f.height; const g = cv.getContext('2d'); g.drawImage(f, 0, 0);
      if (!e) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a4d54'; g.fillRect(0, 0, cv.width, cv.height); } } catch (x) {}
  },
  bind() {
    if (this.gebunden) return; this.gebunden = true; const root = $('words');
    root.addEventListener('click', ev => {
      if (ev.target === root) { this.close(); return; }
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.act === 'close') { this.close(); return; }
      if (b.dataset.say) { if (LX.Speech && LX.Speech.speak) LX.Speech.speak(b.dataset.say); return; }
      if (b.dataset.u) { this.einheit = b.dataset.u; this.netz = 'alle'; this.wort = null; this.render(); $('wbMain').scrollTop = 0; return; }
      if (b.dataset.n) { this.netz = b.dataset.n; this.render(); $('wbMain').scrollTop = 0; return; }
      if (b.dataset.f) { this.filter = b.dataset.f; this.render(); return; }
      if (b.dataset.w) this.waehleWort(b.dataset.w);
    });
    $('wbSearch').addEventListener('input', ev => { this.q = ev.target.value; this.render(); });
    $('wbSearch').addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape') { if (this.q) { this.q = ''; ev.target.value = ''; this.render(); } else this.close(); } });
  }
};
// in die Oberfläche einhängen
LX.UI.openWords = function () { WB.open(); };
LX.UI.closeWords = function () { WB.close(); };
})();
