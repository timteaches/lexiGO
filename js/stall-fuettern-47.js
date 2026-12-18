/* =====================================================================
   lexiGÓ 4.7 – Monsterstall, Teil 3: Fenster (Boxen, Ausbau, Gürtel) und Füttern
   Hängt sich an LX.Dojo (Aufgaben, Auswertung, Schreiben, Sätze, Notizbuch bleiben dort). Neu: Boxen statt Kacheln, Futterbühne mit dem
   Monster, Näpfe el/la mit Ziehen oder Tippen, kurze Mahlzeit (3 Happen) je Monster, Stallrunde (10 Happen), Bindung (Pfoten) und Geschenke am Ende.
   D.fuettern(art)  eine Mahlzeit · D.ansicht47 = 'stall' | 'ausbau' | 'guertel' · R.nur = Monster der Mahlzeit (undefined = Stallrunde)
   ===================================================================== */
(function () {
const ST = LX.Stall, D = LX.Dojo; if (!ST || !ST.an || !D || !ST.Grafik) return;
const V = LX.V46, G = ST.Grafik, A = LX.Art, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, LT = LX.Leitner, esc = V.esc, tx = V.tx, DS = () => LX.DojoStufen;
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }, pick = a => a[Math.floor(Math.random() * a.length)];
const shiny = art => LX.Shiny && LX.Shiny.zeigt(art) ? 's' : false, rich = t => LX.richText ? LX.richText(t) : esc(t);

/* ---------- Texte ---------- */
Object.assign(LX.Content.dojo, { titel: 'Monsterstall', ziel: 'Heute gefüttert: {a} von {b}', zielErreicht: 'Alle satt und zufrieden!', aufgabe: 'Happen {i} von {n}', beenden: 'Aufhören', ende: 'Stallrunde geschafft!', zeit: 'Stallrunde geschafft!',
  frage: { es_de: 'Hm, was gibst du mir da? Was bedeutet das?', de_es: 'Darauf habe ich Appetit:', luecke: 'In meinem Satz fehlt ein Happen:', genus: 'In welchen Napf gehört das Futter?', zuordnung: 'Sortiere das Futter: Was gehört zusammen?' },
  richtig: ['¡Qué rico!', '¡Ñam, ñam!', '¡Muy bien!', '¡Delicioso!'], falsch: 'Das war es noch nicht. Richtig ist: {antwort}', zuWenig: 'Der Futtersack ist noch leer. Entdecke erst ein paar Wörter, dann kannst du hier Monster füttern.' });

/* ---------- gezeichnete Monster in Boxen ---------- */
let malen = [], raf = 0, letzt = 0;
const takt = t => { raf = requestAnimationFrame(takt); if (t - letzt < 120) return; letzt = t; const f = Math.floor(t / 190); malen = malen.filter(m => m.c.isConnected); malen.forEach(m => V.sicher('Stallbild', () => m.mal(f, t))); if (!malen.length) { cancelAnimationFrame(raf); raf = 0; } };
const anmelden = (c, mal) => { malen.push({ c, mal }); mal(0, performance.now()); if (!raf) raf = requestAnimationFrame(takt); };
function boxBild(c, b, i) {
  const W = 104, H = 92, g = c.getContext('2d'); c.width = W; c.height = H; g.imageSmoothingEnabled = false; const hg = document.createElement('canvas'); hg.width = W; hg.height = H; const q = hg.getContext('2d'), r = (x, y, w, h, f) => { q.fillStyle = f; q.fillRect(x, y, w, h); };
  for (let x = 0; x < W; x += 13) { r(x, 0, 13, 58, (x / 13) % 2 ? '#8a5030' : '#94583a'); r(x, 0, 1, 58, '#5c3220'); } r(0, 58, W, 34, '#c49a50'); for (let k = 0; k < 70; k++) { const z = (k * 37 + i * 11) % 101; r(z, 60 + (k * 53 + i * 7) % 30, 4, 1, ['#a8802c', '#ecc968', '#fbe8a0'][k % 3]); } r(0, 57, W, 2, '#5c3220'); r(0, 0, W, 5, '#5a3420');
  if (b.art === ST.TROG) { const t = G.ding('trog'); anmelden(c, () => { g.drawImage(hg, 0, 0); g.drawImage(G.ding('kiste'), 8, 46); g.drawImage(t, 22, 58); }); return; }
  const fr = A.animFrames(b.art, (b.e && b.e.stufe) || 1, shiny(b.art)), m = fr[0], nacht = ST.licht() === 'nacht' && !b.due;
  anmelden(c, f => { g.drawImage(hg, 0, 0); g.fillStyle = 'rgba(60,30,10,.28)'; g.fillRect(W / 2 - 24, 84, 48, 4); g.drawImage(fr[nacht ? 0 : (f + i * 3) % 8], Math.round(W / 2 - m.width / 2), 88 - m.height); if (nacht) { g.fillStyle = '#e8f0ff'; const y = 20 - f % 6; [[70, y, 5], [78, y - 8, 4]].forEach(([x, z, s]) => { g.fillRect(x, z, s, 1); g.fillRect(x, z + s, s, 1); for (let k = 0; k < s; k++) g.fillRect(x + s - 1 - k, z + k, 1, 1); }); } });
}

/* ---------- Futterbühne ---------- */
const B = { el: null, art: null, st: null, teile: [] };
function buehneAn() {
  const root = D.el.root.querySelector('.dj2'); if (!B.el || !B.el.isConnected) { B.el = document.createElement('div'); B.el.className = 's47-buehne'; B.el.innerHTML = '<canvas></canvas><div class="s47-schild"></div><div class="s47-ruf" hidden></div>'; D.el.body.before(B.el); B.cv = B.el.querySelector('canvas'); }
  root.classList.add('s47-f'); B.el.hidden = false;
}
const buehneAus = () => { if (!D.el) return; D.el.root.querySelector('.dj2').classList.remove('s47-f'); if (B.el) B.el.hidden = true; B.art = null; };
function buehneZeige(art) {
  buehneAn(); const neu = B.art !== art; B.art = art; const bg = SP().begleiter(), zeig = art === ST.TROG ? (bg ? bg.art : null) : art, e = zeig && ST.eintrag(zeig), L = art !== ST.TROG && ST.liebling(art);
  B.el.querySelector('.s47-schild').innerHTML = art === ST.TROG ? `<b>Der große Trog</b><small>${zeig ? esc((LX.V49 ? LX.V49.anzeige(zeig) : LS().monster(zeig).name)) + ' isst heute mit' : 'Futter für alle'}</small>` : `<b>${esc((LX.V49 ? LX.V49.anzeige(art) : LS().monster(art).name))}</b>${ST.herzen(ST.stufe(art))}<small>${ST.kenntLiebling(art) && L ? 'Lieblingswort: <span lang="es">' + esc(L.es) + '</span>' : 'Lieblingswort: ???'}</small>`;
  if (!neu && malen.some(m => m.c === B.cv)) return; malen = malen.filter(m => m.c !== B.cv); B.st = null; B.teile = [];
  const fr = zeig ? A.animFrames(zeig, (e && e.stufe) || 1, shiny(zeig)) : null, trog = G.ding('trog'); let hg = null, W = 0, H = 0, ein = performance.now();
  anmelden(B.cv, (f, t) => {
    const R = B.el.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1), s = Math.max(1, Math.floor(R.height * dpr / 104)), w = Math.ceil(R.width * dpr / s), h = Math.ceil(R.height * dpr / s); if (w < 8 || h < 8) return;
    if (w !== W || h !== H) { W = w; H = h; B.cv.width = w; B.cv.height = h; hg = G.buehne(w, h); } const g = B.cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(hg, 0, 0);
    const bo = Math.min(H - 12, Math.round(H * 0.62) + 40), mx = Math.round(W / 2); let dx = 0, dy = 0, k = f % 8; const a = B.st && t - B.st.t;
    if (t - ein < 420) dx = Math.round((1 - (t - ein) / 420) * -40); if (B.st && B.st.ok && a > 260 && a < 1300) dy = -Math.abs(Math.round(Math.sin((a - 260) / 170 * Math.PI / 2) * 9)); if (B.st && !B.st.ok && a > 200 && a < 1000) dx = Math.round(Math.sin((a - 200) / 60) * 3);
    if (fr) { const m = fr[k]; g.fillStyle = 'rgba(60,30,10,.3)'; g.fillRect(mx - 26 + dx, bo - 3, 52, 4); g.drawImage(m, Math.round(mx - m.width / 2 + dx), bo - m.height + dy); }
    g.drawImage(trog, Math.round(mx - trog.width / 2), Math.min(H - trog.height, bo - 2)); B.teile = B.teile.filter(p => t - p.t < 1300); B.teile.forEach(p => { const z = (t - p.t) / 1300; if (z < 0) return; g.globalAlpha = z > 0.7 ? (1 - z) / 0.3 : 1; g.drawImage(G.funke, Math.round(mx + p.x + Math.sin(z * 7 + p.x) * 3), Math.round(bo - 40 - z * 60 + p.y)); g.globalAlpha = 1; });
  });
}
function reaktion(ok, von, stark) {
  const t = performance.now(); B.st = { t, ok }; const ruf = B.el && B.el.querySelector('.s47-ruf'); if (!ruf) return;
  ruf.hidden = true; setTimeout(() => { if (!D.offen) return; ruf.textContent = ok ? pick(['¡Ñam!', '¡Qué rico!', '¡Mmm!', '¡Gracias!']) : pick(['¿Mmm?', '¿Eh?']); ruf.className = 's47-ruf ' + (ok ? 'ok' : 'no'); ruf.hidden = false; }, 260); clearTimeout(B.rufT); B.rufT = setTimeout(() => { ruf.hidden = true; }, 1700);
  if (ok) { for (let i = 0; i < (stark ? 12 : 5); i++) B.teile.push({ t: t + 280 + i * 70, x: (i % 2 ? 1 : -1) * (8 + (i * 13) % 30), y: (i * 7) % 12 }); V.klang([[660, 0.22, 0.06, 0.05, 'square'], [880, 0.3, 0.06, 0.05, 'square'], [990, 0.4, 0.12, 0.05]]); } else V.klang([[300, 0.15, 0.1, 0.04], [250, 0.28, 0.14, 0.04]]);
  // das Futter fliegt zum Maul
  if (von && !V.ruhig()) { const z = B.el.getBoundingClientRect(), i = document.createElement('i'); i.className = 's47-flug'; i.style.backgroundImage = `url(${G.futter(Math.floor(Math.random() * 8)).toDataURL()})`; i.style.left = von.left + Math.min(26, von.width / 2) + 'px'; i.style.top = von.top + von.height / 2 + 'px'; document.body.appendChild(i);
    requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transform = `translate(${Math.round(z.left + z.width / 2 - von.left - Math.min(26, von.width / 2))}px,${Math.round(z.top + z.height * 0.62 - von.top - von.height / 2)}px) scale(${ok ? 0.7 : 1})`; })); setTimeout(() => i.remove(), ok ? 360 : 620); }
}

/* ---------- Fenster: Kopf, Boxen, Ausbau, Gürtel ---------- */
const init = D.init; D.init = function () {
  const neu = !this.el, r = init.apply(this, arguments); if (!neu) return r; const root = this.el.root; root.classList.add('stall47'); root.querySelector('.dj2').setAttribute('aria-label', 'Monsterstall'); root.querySelector('.dj2-head h2 span:last-child').textContent = 'Monsterstall'; const ic = root.querySelector('.dj2-head .hb-ic'); if (ic) ic.innerHTML = ST.icon; root.querySelector('.dj2-zl').textContent = 'Heute gefüttert';
  const hs = document.documentElement; for (let i = 0; i < 8; i++) hs.style.setProperty('--f' + i, `url(${G.futter(i).toDataURL()})`); hs.style.setProperty('--wort', `url(${G.wort.toDataURL()})`); hs.style.setProperty('--herz', `url(${G.herz.toDataURL()})`); hs.style.setProperty('--hohl', `url(${G.hohl.toDataURL()})`);
  this.el.body.addEventListener('click', e => { const b = e.target.closest('[data-box]'); if (b && !b.disabled) { this.fuettern(b.dataset.box); return; } const k = e.target.closest('[data-kauf]'); if (k && !k.disabled) this.kaufe47(k.dataset.kauf); }); return r;
};
const kopf = D.kopf; D.kopf = function () { const r = kopf.apply(this, arguments), Z = ST.ziel(); this.el.ziel.textContent = Z.voll ? LX.Content.dojo.zielErreicht : Z.ist + ' von ' + Z.soll; this.el.bar.style.width = (Z.soll ? Math.min(100, Math.round(Z.ist / Z.soll * 100)) : 0) + '%'; this.el.bar.parentNode.classList.toggle('voll', Z.voll); return r; };
const chip = () => { const h = D.el.root.querySelector('.dj2-head'), c = h.querySelector('.ds-chip'); if (c) c.remove(); if (DS() && LX.V30 && LX.V30.an('dojostufen')) h.querySelector('.dj-serie').insertAdjacentHTML('beforebegin', DS().chip()); };
const open = D.open; D.open = function (art) { this.ansicht47 = 'stall'; const r = open.call(this); if (art && this.offen) this.fuettern(art); return r; };
const close = D.close; D.close = function () { const war = this.offen, r = close.apply(this, arguments); if (war) { buehneAus(); this.runde = null; if (ST.raumNeu) V.sicher('Stall', () => ST.raumNeu()); } return r; };
D.start = function () {
  this.phase = 'start'; this.weiterFn = null; this.runde = null; this._nur = undefined; buehneAus(); this.kopf(); V.sicher('Gürtel', () => { if (DS()) { const P = DS().pruefe(); if (P.neu.length) LX.UI.toast(tx(DS().T.neu, { name: P.neu[P.neu.length - 1].name }), 4500); } chip(); });
  const T = LX.Content.dojo, boxen = ST.boxen(), los = boxen.filter(b => b.ids.length); this.el.body.scrollTop = 0;
  if (this.ansicht47 === 'ausbau') return this.ausbau47(); if (this.ansicht47 === 'guertel') { this.el.body.innerHTML = (DS() ? DS().wegHtml() : '') + this.boxen47(); this.actions([['stall', 'Zurück zum Stall', 'primary']]); return; }
  if (this.entdeckt().length < LX.Lernlogik.dojo.minWoerter || !los.length) { this.el.body.innerHTML = `<p class="dj-info">${esc(T.zuWenig)}</p>`; this.actions([['schliessen', T.schliessen, 'primary']]); return; }
  const M = ST.mahlzeit(), due = LT.badge(), n = ST.naechste(), zeit = String(new Date().getHours()).padStart(2, '0') + ':' + String(new Date().getMinutes()).padStart(2, '0'), v = ST.d();
  const status = b => b.art === ST.TROG ? (b.due ? `${b.due} ${b.due === 1 ? 'Wort liegt' : 'Wörter liegen'} bereit` : 'gemischtes Futter') : b.due ? (b.fed ? 'hätte gern Nachschlag' : 'freut sich auf dich') : b.fed ? 'satt und zufrieden' : b.ids.length ? 'nimmt gern einen Happen' : 'noch keine Wörter entdeckt';
  this.el.body.innerHTML = `<div class="s47-mahl"><b lang="es">${esc(M.es)}</b><span>${zeit} Uhr · ${esc(M.de)}${LX.Kalender.ferienAn() ? ' · Ferienmodus an' : ''}</span></div>
    <div class="s47-gitter">${boxen.map(b => `<button class="s47-box${b.due ? ' lust' : ''}${b.fed ? ' fed' : ''}${b.stufe >= 5 ? ' best' : ''}" data-box="${esc(b.art)}"${b.ids.length ? '' : ' disabled'}><span class="s47-bild"><canvas></canvas>${b.due ? `<em class="s47-blase">${b.due}</em>` : ''}${(v.mahl[M.id] || []).includes(b.art) ? '<em class="s47-ok" aria-label="gefüttert"></em>' : ''}</span><b>${esc(b.name)}</b>${b.art === ST.TROG ? '' : ST.herzen(b.stufe)}<small>${status(b)}</small></button>`).join('')}</div>
    <p class="s47-fuss">${due ? `${due} ${due === 1 ? 'Wort möchte' : 'Wörter möchten'} heute wiederholt werden. Die Zahl in der Blase zeigt, wer sie mag.` : 'Heute ist nichts fällig. Deine Monster freuen sich trotzdem über Besuch.'}</p>`;
  [...this.el.body.querySelectorAll('.s47-box canvas')].forEach((c, i) => V.sicher('Box', () => boxBild(c, boxen[i], i)));
  this.actions([['los', 'Stallrunde', n ? '' : 'primary']].concat(n ? [['naechst47', (n.art === ST.TROG ? 'Trog füllen' : n.name + ' füttern'), 'primary big']] : []).reverse().concat([['ausbau', 'Ausbauen']], DS() ? [['guertel', 'Gürtel']] : []));
};
D.boxen47 = function () { const v = this.verteilung(), mx = Math.max(1, ...v); return `<div class="dj2-boxen"><div class="dj2-bh"><b>So gut sitzen deine Wörter</b><small>${this.entdeckt().length} entdeckt</small></div><div class="dj2-bcols">${v.map((x, i) => `<div class="dj2-bc b${i + 1}"><b>${x}</b><i style="height:${Math.max(4, Math.round(x / mx * 100))}%"></i><small>Stufe ${i + 1}</small></div>`).join('')}</div><p>Wer ein fälliges Wort richtig füttert, schiebt es eine Stufe höher. Auf Stufe 5 kommt es nur noch einmal im Monat.</p></div>`; };
D.ausbau47 = function (meldung, ok) {
  const f = SP().fortuna(); this.el.body.innerHTML = `<div class="s47-mahl"><b lang="es">El establo</b><span>Stall ausbauen · du hast ${f} Fortuna</span></div><p class="az-msg ${ok ? 'ok' : 'no'}" aria-live="polite">${meldung ? rich(meldung) : ''}</p><div class="s47-laden">${ST.Z.ausbau.map(a => { const hat = ST.hat(a.id), zu = a.nach && !ST.hat(a.nach); return `<div class="s47-ding${hat ? ' hat' : ''}"><span class="s47-dbild"><img alt="" src="${G.url(a.id)}"></span><b lang="es">${esc(a.es)}</b><small>${esc(a.de)}${a.info ? ' · ' + esc(a.info) : ''}</small>${hat ? '<em>steht im Stall</em>' : `<button class="btn small" data-kauf="${esc(a.id)}"${zu || f < a.preis ? ' disabled' : ''}>${zu ? 'später' : a.preis + ' Fortuna'}</button>`}</div>`; }).join('')}</div>`;
  this.actions([['stall', 'Zurück zum Stall', 'primary']]);
};
D.kaufe47 = function (id) { const a = ST.Z.ausbau.find(x => x.id === id), o = this.el.body.scrollTop; if (!ST.kaufen(id)) { this.ausbau47('Dafür reicht dein Fortuna noch nicht.', false); return; } V.klang(V.KL.kiste); LX.Speech.speak(a.es); this.ausbau47(`[[${a.es}]] steht jetzt im Stall. Alle Monster freuen sich!`, true); this.el.body.scrollTop = o; const l = ST.aufstiege(); SP().speichern(); if (l.length) ST.geschenke(l); };

/* ---------- Füttern: Auswahl der Wörter und Aufgaben ---------- */
D.fuettern = function (art) { const b = ST.boxen().find(x => x.art === art); if (!b || !b.ids.length) return; this._nur = art; this.los(); };
const ws = D.warteschlange; D.warteschlange = function () { const q = ws.apply(this, arguments); return this._nur === undefined ? q : q.filter(w => ST.wessen(w) === this._nur); };
const los = D.los; D.los = function () { this.runde = null; this.weiterFn = null; return los.apply(this, arguments); };
const artikel = w => { const m = /^(el|la|los|las) ([^(/,]+)/.exec(w.es); return m ? { art: m[1], nomen: m[2].trim() } : null; };
const naechste = D.naechste; D.naechste = function () {
  const R = this.runde; if (R && !R.st47) { R.st47 = {}; R.nur = this._nur; R.typen = []; this._nur = undefined; if (R.nur !== undefined) R.n = Math.max(1, Math.min(ST.Z.woerter, R.q.length)); }
  if (!R || R.nur === undefined) return naechste.apply(this, arguments);
  if (R.i >= R.n || !R.q.length) return this.ende(); R.i++; this.weiterFn = null; this.neuQ = null; this.tippFuer = null; this.tippMarke = null;
  const w = R.q.shift(), F = LX.Fragetypen, K = [['de_es', 3], ['es_de', 2]]; if (artikel(w)) K.push(['genus', R.typen.includes('genus') ? 1 : 5]); if (w.luecke) K.push(['luecke', 3]);
  if (F && F.geeignet) ['raetsel', 'baukasten', 'verbform'].forEach(t => { if (V.sicher('Typ', () => F.geeignet(t, w), false)) K.push([t, 2]); });
  if (LX.Schreiben && LX.V30 && LX.V30.an('schreiben') && LX.Lernstand && LX.Lernstand.stand(w.id) !== 'neu' && /^[a-záéíóúñü]+( [a-záéíóúñü]+)?$/i.test(w.es) && w.es.length < 13) K.push(['schreib', 2]);
  const rest = K.filter(k => k[0] !== R.typen[R.typen.length - 1]), L = rest.length ? rest : K, typ = V.los(Object.fromEntries(L)); R.typen.push(typ);
  if (typ === 'schreib') return LX.Schreiben.dojo(this, w); if (['raetsel', 'baukasten', 'verbform'].includes(typ)) { const q = V.sicher('Frage', () => F.bauen(typ, w, LX.Lernlogik.dojo.antworten || 4), null); if (q) return F.dojoFrage(this, q); }
  this.askSingle(['genus', 'luecke', 'es_de'].includes(typ) ? typ : 'de_es', w);
};
// jede Aufgabe beginnt mit kopfFrage: Wer isst gerade?
const kf = D.kopfFrage; D.kopfFrage = function () { const R = this.runde; let art = R && R.nur; if (R && art === undefined) { const w = this.phase === 'match' && this.match ? this.match.left[0] : this.cur; art = w ? ST.wessen(w) : ST.TROG; } V.sicher('Futterbühne', () => buehneZeige(art || ST.TROG)); return kf.apply(this, arguments); };

/* ---------- Genus: zwei Näpfe ---------- */
const as = D.askSingle; D.askSingle = function (typ, w) {
  const a = typ === 'genus' && artikel(w); if (!a) return as.apply(this, arguments); const T = LX.Content.dojo, N = a.art.length === 2 ? ['el', 'la'] : ['los', 'las'];
  this.tippFuer = null; this.tippMarke = null; this.neuQ = null; this.cur = w; this.typ = 'genus'; this.phase = 'single'; this.opts = N; this.richtigIdx = N.indexOf(a.art);
  this.el.body.innerHTML = this.kopfFrage(T.frage.genus) + `<span class="ctx">Zieh es hinein oder tippe auf den Napf.</span></div></div><div class="s47-futterplatz"><div class="s47-futter" id="s47Futter" lang="es"><i style="background-image:var(--f${w.id.length % 8})"></i><span><b>${esc(a.nomen)}</b><small lang="de">${esc(w.de)}</small></span></div></div>
    <div class="s47-naepfe">${N.map((x, i) => `<button class="ans s47-napf" data-i="${i}" data-n="${i + 1}" lang="es"><img alt="" src="${G.napf(i ? 'r' : 'b').toDataURL()}"><b>${x}</b></button>`).join('')}</div><p class="dj-fb"></p>`;
  this.actions([['beenden', T.beenden]]); ziehen(this);
};
function ziehen(DD) {
  const f = document.getElementById('s47Futter'); if (!f) return; let s = null; const napf = e => [...DD.el.body.querySelectorAll('.s47-napf')].find(n => { const r = n.getBoundingClientRect(); return e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; });
  f.addEventListener('pointerdown', e => { if (DD.phase !== 'single') return; e.preventDefault(); s = { x: e.clientX, y: e.clientY }; try { f.setPointerCapture(e.pointerId); } catch (x) {} f.classList.add('zieh'); });
  f.addEventListener('pointermove', e => { if (!s) return; f.style.transform = `translate(${e.clientX - s.x}px,${e.clientY - s.y}px) rotate(-2deg)`; const n = napf(e); DD.el.body.querySelectorAll('.s47-napf').forEach(x => x.classList.toggle('ziel', x === n)); });
  const aus = e => { if (!s) return; const n = e.type === 'pointerup' && napf(e), weit = Math.hypot(e.clientX - s.x, e.clientY - s.y); s = null; f.classList.remove('zieh'); DD.el.body.querySelectorAll('.s47-napf').forEach(x => x.classList.remove('ziel')); if (n && weit > 12) { f.style.visibility = 'hidden'; DD.antwort(+n.dataset.i); } else { f.style.transform = ''; if (weit < 6) LX.Speech.speak(DD.cur.es); } };
  f.addEventListener('pointerup', aus); f.addEventListener('pointercancel', aus);
}

/* ---------- Auswertung ---------- */
const werte = D.werte; D.werte = function (w, ok) { const R = this.runde, z = werte.apply(this, arguments); let s = null; V.sicher('Happen', () => { s = ST.happen(w, ok, R); this.kopf(); }); if (ok && s && s.neu && !s.neuGezeigt) { s.neuGezeigt = true; R.stark = true; return [`Das ist das Lieblingswort von ${(LX.V49 ? LX.V49.anzeige(ST.wessen(w)) : LS().monster(ST.wessen(w)).name)}! +${ST.Z.punkte.liebling} Bindung`, z].filter(Boolean).join(' · '); } return z; };
const fb = D.feedback; D.feedback = function (ok) {
  const R = this.runde, b = this.el.body, q = b.querySelector('.ans.right, .mt.right, .ft-zeile, .sw-feld, #s47Futter') || b.querySelector('.bt-q'), von = q && q.getBoundingClientRect(), r = fb.apply(this, arguments); V.sicher('Reaktion', () => reaktion(ok, von, R && R.stark)); if (R) R.stark = false; const p = b.querySelector('.dj-fb'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest' }); return r;
};
const ende = D.ende; D.ende = function () {
  const R = this.runde, d = SP().daten, St = LX.V30 && LX.V30.dd ? LX.V30.dd() : null, v = ST.d(); if (!R) return this.start();
  // Gürtel: zehn Happen zählen als eine Runde
  const gs = St && St.dojoStufen, alt = gs && gs.runden; if (gs && R.antworten) { v.teil = (v.teil || 0) + R.antworten; const voll = R.nur === undefined && R.antworten >= 8 ? (v.teil = 0, 1) : Math.floor(v.teil / 10); v.teil %= 10; gs.runden = alt - 1 + voll; }
  const aus = V.sicher('Mahlzeit', () => ST.fertig(R), { aufstieg: [], ziel: false }), r = ende.apply(this, arguments); buehneAus(); chip(); this.kopf();
  const S = R.st47 || {}, arten = Object.keys(S).filter(a => S[a].ok), n = ST.naechste(R.nur), t = this.el.body.querySelector('.dj2-ende-t'); if (t) { const h = t.querySelector('h3'); if (h && R.nur !== undefined) h.textContent = !arten.length ? 'Probieren macht hungrig!' : R.nur === ST.TROG ? 'Der Trog ist leer gefuttert!' : (LX.V49 ? LX.V49.anzeige(R.nur) : LS().monster(R.nur).name) + ' ist satt und zufrieden!';
    const zeile = a => { if (a === ST.TROG) return ''; const s = S[a], f = ST.fort(a); return `<div class="s47-freund"><canvas data-a="${esc(a)}"></canvas><div><b>${esc((LX.V49 ? LX.V49.anzeige(a) : LS().monster(a).name))}</b>${ST.herzen(f.s)}<span class="s47-bar"><i style="width:${Math.round(f.anteil * 100)}%"></i></span><small>${s.p ? '+' + s.p + ' Bindung' : 'heute schon ganz viel gekuschelt'}${s.puenktlich ? ' · pünktlich zu: <span lang="es">' + esc(ST.mahlzeit().es) + '</span>' : ''}${f.rest ? ' · noch ' + f.rest + ' bis zur nächsten Pfote' : ' · beste Freunde!'}${s.lieb ? ' · Lieblingswort erwischt' : ''}</small></div></div>`; };
    h.insertAdjacentHTML('afterend', `<div class="s47-freunde">${arten.map(zeile).join('')}</div>${aus.ziel ? '<p class="s47-zielda">Tagesziel erreicht: Alle sind versorgt!</p>' : ''}`);
    t.querySelectorAll('.s47-freund canvas').forEach(c => { const a = c.dataset.a, e = ST.eintrag(a), fr = A.animFrames(a, (e && e.stufe) || 1, shiny(a)); c.width = fr[0].width; c.height = fr[0].height; const g = c.getContext('2d'); anmelden(c, f => { g.clearRect(0, 0, c.width, c.height); g.drawImage(fr[f % 8], 0, 0); }); }); }
  this.actions((n ? [['naechst47', n.art === ST.TROG ? 'Weiter zum Trog' : 'Weiter zu ' + n.name, 'primary']] : []).concat([['stall', 'Zum Stall', n ? '' : 'primary'], ['schliessen', LX.Content.dojo.schliessen]]));
  if (aus.aufstieg.length) setTimeout(() => V.sicher('Geschenk', () => ST.geschenke(aus.aufstieg)), 700); return r;
};
const aktion = D.aktion; D.aktion = function (a) {
  if (a === 'stall') { this.ansicht47 = 'stall'; this.start(); return; } if (a === 'ausbau' || a === 'guertel') { this.ansicht47 = a; this.start(); return; }
  if (a === 'naechst47') { const n = ST.naechste(this.phase === 'ende' && this.runde ? this.runde.nur : undefined); if (n) this.fuettern(n.art); else this.start(); return; }
  if (a === 'beenden' && this.runde && !this.runde.antworten) { clearTimeout(this.timer); this.start(); return; } if (a === 'los' || a === 'nochmal') this._nur = undefined; return aktion.apply(this, arguments);
};
ST.buehneZeige = buehneZeige;
})();
