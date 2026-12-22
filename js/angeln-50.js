/* =====================================================================
   lexiGÓ 5.0 – Angeln (LX.Angeln50)
   An der Angel am Dorfteich, am Teich vor der Schule (Unidad 1) und am Ententeich der Granja (Unidad 3):
   1. Warten: Fischschatten schwimmen, der Schwimmer zappelt. Taucht er unter („¡Ya!“), schnell tippen.
   2. Einholen: schnell tippen, bis der Balken voll ist.
   3. Das Wort am Fisch: die richtige Bedeutung wählen → gefangen. Falsch: Er springt zurück (kein Verlust, Lösung wird gezeigt).
   Fische (spanische Namen) kommen ins Fischbuch, man kann sie verkaufen. Belohnungen fürs Zimmer: Fischglas, Angeltrophäe.
   Nichts kostet etwas, nichts geht verloren. Spielstand: daten.v50.angeln = { angel, fische: { id: { n, max, gesamt } }, gesamt, wort }
   Schalter: #aus-angeln
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, V = LX.V46, C = LX.Content, SZ = LX.Szenen; if (!V50 || !V || !C || !SZ || V50.aus('angeln')) return;
const esc = V50.esc, SP = () => LX.Spielstand, A = LX.Art;
/* ---------- Fische: id, es, de, Seltenheit, Wert, Farben [Körper, Bauch, Muster], Größe cm, Orte, nachts ---------- */
const FISCHE = [
  ['pez', 'el pez', 'der Fisch', 'comun', 6, ['#6a9ad0', '#cfe4f4', '#3f6a9a'], [8, 20], ['dorf', 'parque', 'granja']],
  ['carpa', 'la carpa', 'der Karpfen', 'comun', 9, ['#c89a4a', '#f4e0a8', '#8a6a2a'], [20, 45], ['dorf', 'parque']],
  ['trucha', 'la trucha', 'die Forelle', 'comun', 10, ['#8aa86a', '#f0e8c8', '#d46a7a'], [18, 40], ['parque', 'granja']],
  ['sardina', 'la sardina', 'die Sardine', 'comun', 5, ['#a8b8c8', '#eef4f8', '#5a6a7a'], [8, 16], ['dorf']],
  ['rana', 'la rana', 'der Frosch', 'comun', 4, ['#5fb84a', '#d8f0a8', '#2f7a2a'], [5, 10], ['dorf', 'parque', 'granja'], { form: 'rana' }],
  ['renacuajo', 'el renacuajo', 'die Kaulquappe', 'comun', 3, ['#4a4a3a', '#8a8a6a', '#2a2a1a'], [2, 4], ['parque', 'granja'], { form: 'kaulquappe' }],
  ['cangrejo', 'el cangrejo', 'der Krebs', 'raro', 18, ['#d4603a', '#f4a888', '#9e412a'], [6, 14], ['granja'], { form: 'krebs' }],
  ['pez_dorado', 'el pez dorado', 'der Goldfisch', 'raro', 25, ['#ff9a2e', '#ffd08a', '#e8642a'], [6, 15], ['dorf', 'parque']],
  ['anguila', 'la anguila', 'der Aal', 'raro', 22, ['#5a5a3a', '#a8a888', '#3a3a2a'], [40, 80], ['granja', 'parque'], { nacht: true, form: 'aal' }],
  ['pez_luna', 'el pez luna', 'der Mondfisch', 'muyraro', 45, ['#c8c8f0', '#ffffff', '#8a8ad8'], [30, 60], ['dorf', 'parque', 'granja'], { nacht: true }],
  ['pez_arcoiris', 'el pez arcoíris', 'der Regenbogenfisch', 'muyraro', 55, ['#62c370', '#fff3b0', '#e8424a'], [10, 22], ['granja', 'parque'], { regenbogen: true }],
  ['pez_oro', 'el pez de oro', 'der goldene Fisch', 'legendaer', 120, ['#ffc93c', '#fff3b0', '#c98a12'], [30, 50], ['dorf', 'parque', 'granja'], { glanz: true }],
  // 6.0: vier neue Arten
  ['perca', 'la perca', 'der Barsch', 'comun', 11, ['#7a9a4a', '#f0e8b8', '#3a5a2a'], [15, 35], ['dorf', 'parque', 'granja'], { streifen: true }],
  ['lucio', 'el lucio', 'der Hecht', 'raro', 28, ['#5f8a4a', '#e8ecc0', '#c8d47a'], [50, 95], ['parque', 'granja'], { form: 'hecht' }],
  ['siluro', 'el siluro', 'der Wels', 'muyraro', 60, ['#4a4a5a', '#a8a8b0', '#2a2a36'], [80, 160], ['granja', 'dorf'], { form: 'wels', nacht: true }],
  ['tortuga', 'la tortuga', 'die Schildkröte', 'raro', 20, ['#4f8a4a', '#d8e0a0', '#2f5a3a'], [12, 28], ['dorf', 'parque', 'granja'], { form: 'schildkroete' }],
  ['bota', 'la bota vieja', 'der alte Stiefel', 'basura', 1, ['#6e4425', '#8a5a34', '#3a2620'], [25, 30], ['dorf', 'parque', 'granja'], { form: 'stiefel' }],
  ['lata', 'la lata', 'die Dose', 'basura', 1, ['#c8432e', '#d8dbe0', '#8a8f99'], [10, 12], ['dorf', 'parque', 'granja'], { form: 'dose' }],
  ['patito', 'el patito de goma', 'die Quietscheente', 'basura', 2, ['#ffd23f', '#ff9a2e', '#ffffff'], [8, 10], ['granja', 'dorf'], { form: 'ente' }]
].map(([id, es, de, rar, wert, farben, groesse, orte, x]) => Object.assign({ id, es, de, rar, wert, farben, groesse, orte }, x || {}));
const FID = {}; FISCHE.forEach(f => { FID[f.id] = f; });
const RAR = { comun: { gew: 60, name: 'häufig' }, basura: { gew: 9, name: 'Müll' }, raro: { gew: 14, name: 'selten' }, muyraro: { gew: 3, name: 'sehr selten' }, legendaer: { gew: 0.7, name: 'legendär' } };
const ORTE = { dorf: 'Dorfteich', parque: 'Teich vor der Schule', granja: 'Ententeich' };

/* ---------- Fischbilder (Pixel, 24×14 bzw. Form) ---------- */
function fischBild(f, gross) {
  const w = 26, h = 16, { c, g } = A.cv(w, h), P = A.pen(g), r = P.r, p = P.p, E = (x, y, rx, ry, col) => A.ell(g, x, y, rx, ry, col), [k, b, m] = f.farben;
  if (f.form === 'rana') { E(13, 10, 7, 5, k); E(13, 11, 5, 3, b); E(9, 5, 2.5, 2.5, k); E(17, 5, 2.5, 2.5, k); p(9, 5, '#1b1c20'); p(17, 5, '#1b1c20'); r(4, 13, 4, 2, k); r(18, 13, 4, 2, k); r(11, 9, 4, 1, m); }
  else if (f.form === 'kaulquappe') { E(9, 8, 5, 4, k); r(13, 7, 8, 2, m); r(20, 6, 3, 1, m); p(7, 7, '#ffffff'); }
  else if (f.form === 'krebs') { E(13, 9, 7, 4, k); E(13, 8, 5, 2, b); E(4, 6, 3, 2.5, k); E(22, 6, 3, 2.5, k); r(6, 12, 2, 3, m); r(10, 12, 2, 3, m); r(15, 12, 2, 3, m); r(19, 12, 2, 3, m); p(11, 5, '#1b1c20'); p(15, 5, '#1b1c20'); r(11, 3, 1, 2, m); r(15, 3, 1, 2, m); }
  else if (f.form === 'aal') { for (let x = 1; x < 25; x++) { const y = 8 + Math.round(Math.sin(x / 3.2) * 3); r(x, y - 1, 1, 3, k); p(x, y + 1, b); } p(3, 7, '#ffffff'); }
  else if (f.form === 'hecht') { E(12, 8, 11, 3.6, k); E(12, 9, 9, 1.8, b); for (let x = 6; x < 20; x += 3) p(x, 6 + (x % 2), m); r(0, 7, 4, 2, k); r(20, 4, 3, 8, m); r(16, 3, 4, 2, m); p(4, 6, '#ffffff'); p(4, 7, '#1b1c20'); }
  else if (f.form === 'wels') { E(11, 8, 10, 5, k); E(10, 11, 7, 2, b); r(20, 5, 4, 6, m); r(0, 9, 4, 1, m); r(0, 11, 5, 1, m); r(1, 13, 5, 1, m); p(5, 6, '#ffffff'); p(6, 6, '#1b1c20'); r(9, 2, 4, 2, m); }
  else if (f.form === 'schildkroete') { E(13, 9, 8, 5, m); E(13, 8, 7, 4, k); r(10, 6, 2, 2, b); r(14, 6, 2, 2, b); r(12, 9, 2, 2, b); E(4, 9, 3, 2.5, '#8fb85a'); p(3, 8, '#1b1c20'); r(8, 13, 3, 2, '#8fb85a'); r(16, 13, 3, 2, '#8fb85a'); r(21, 11, 2, 1, '#8fb85a'); }
  else if (f.form === 'stiefel') { r(8, 1, 8, 10, k); r(8, 10, 14, 5, k); r(9, 2, 6, 1, b); r(8, 14, 14, 1, m); r(16, 11, 5, 1, b); for (let y = 3; y < 9; y += 2) p(12, y, m); }
  else if (f.form === 'dose') { r(8, 2, 10, 12, k); r(8, 2, 10, 2, b); r(8, 12, 10, 2, b); r(10, 6, 6, 3, '#fff7e8'); }
  else if (f.form === 'ente') { E(12, 10, 7, 4.5, k); E(17, 6, 3.5, 3.5, k); r(20, 6, 3, 2, b); p(18, 5, '#1b1c20'); r(8, 9, 4, 2, '#ffe680'); }
  else { // Fisch
    if (f.regenbogen) { E(11, 8, 9, 5, k); ['#e8424a', '#ff9a2e', '#ffd23f', '#62c370', '#3f8fd8'].forEach((col, i) => r(5 + i * 3, 4, 2, 9, col)); }
    else { E(11, 8, 9, 5, k); E(11, 10, 7, 2.5, b); for (let x = 7; x < 17; x += f.streifen ? 3 : 4) r(x, f.streifen ? 4 : 5, 1, f.streifen ? 7 : 4, m); }
    for (let y = 0; y < 8; y++) { const l = Math.max(1, 5 - Math.abs(y - 3.5)); r(19 + (4 - l), 4 + y, l + 1, 1, m); }
    r(9, 2, 5, 2, m); p(5, 7, '#ffffff'); p(5, 8, '#1b1c20'); p(3, 9, m);
    if (f.glanz) { p(8, 5, '#ffffff'); p(14, 6, '#ffffff'); }
  }
  A.outline(g, 0, 0, w, h, '#1b1c20');
  if (!gross) return c; const o = A.cv(w * 3, h * 3); o.g.imageSmoothingEnabled = false; o.g.drawImage(c, 0, 0, w * 3, h * 3); return o.c;
}
const bildCache = {}; const bildUrl = f => bildCache[f.id] || (bildCache[f.id] = fischBild(f).toDataURL());

/* ---------- Daten ---------- */
const AN = LX.Angeln50 = {
  FISCHE, ORTE, FID, RAR, bild: fischBild,   // 6.0: für js/angeln-60.js
  d() { return V50.d().angeln; },
  arten() { return Object.keys(this.d().fische).filter(id => FID[id] && FID[id].rar !== 'basura' && this.d().fische[id].gesamt > 0).length; },
  glasFarben() { const f = this.d().fische; return Object.keys(f).filter(id => FID[id] && FID[id].rar !== 'basura' && f[id].gesamt > 0).slice(-3).map(id => FID[id].farben[0]); },
  wuerfle(ort, plus) {   // plus (6.0, Köder): Faktor je Seltenheit
    const nacht = LX.V48 ? LX.V48.tageszeit() === 'nacht' : false, regen = LX.V48 ? LX.V48.wetter() === 'regen' : false;
    const L = FISCHE.filter(f => f.orte.includes(ort) && (!f.nacht || nacht)); let s = 0; const gw = L.map(f => { let x = RAR[f.rar].gew; if (regen && f.rar !== 'basura') x *= 1.2; if (nacht && f.nacht) x *= 2; if (plus && plus[f.rar] != null) x *= plus[f.rar]; s += x; return x; });
    let z = Math.random() * s; for (let i = 0; i < L.length; i++) { z -= gw[i]; if (z < 0) return L[i]; } return L[0];
  },
  // ein Wort für den Fisch: bevorzugt eigene, noch wackelige Wörter
  wort() {
    const LS = LX.Lernstoff, ids = SP().wortIds().filter(id => LS.wort(id)); let pool = ids.length >= 4 ? ids : LS.raw.woerter.map(w => w.id);
    const wack = pool.filter(id => { const w = SP().daten.woerter[id]; return w && (w.box || 1) <= 2; }); if (wack.length >= 3 && Math.random() < 0.6) pool = wack;
    const id = pool[Math.floor(Math.random() * pool.length)], w = LS.wort(id);
    const gleich = LS.raw.woerter.filter(x => x.id !== id && x.de !== w.de && !(LX.gleichBedeutend && LX.gleichBedeutend(w, x)) && x.wortnetz === w.wortnetz), andere = LS.raw.woerter.filter(x => x.id !== id && x.de !== w.de && !(LX.gleichBedeutend && LX.gleichBedeutend(w, x)));
    const falsch = []; const zieh = l => { while (falsch.length < 2 && l.length) { const x = l.splice(Math.floor(Math.random() * l.length), 1)[0]; if (!falsch.some(f => f.de === x.de)) falsch.push(x); } };
    zieh(gleich.slice()); zieh(andere.slice());
    const opts = [w].concat(falsch).sort(() => Math.random() - 0.5); return { w, opts };
  },
  fang(f, cm) {
    const d = this.d(), e = d.fische[f.id] = d.fische[f.id] || { n: 0, max: 0, gesamt: 0 }, neu = !e.gesamt;
    e.n++; e.gesamt++; const rekord = cm > e.max; if (rekord) e.max = cm; d.gesamt = (d.gesamt || 0) + 1; V50.speichern();
    try { if (LX.V46 && LX.V46.zaehle) LX.V46.zaehle('fang', 0); } catch (x) {}
    // Belohnungen fürs Zimmer
    const Z = LX.Zimmer50; let lohn = null;
    if (Z && f.rar !== 'basura' && !d.glas) { d.glas = true; Z.dazu('pecera', 1); lohn = 'pecera'; }
    if (Z && !d.trophaee && (this.arten() >= 8 || f.id === 'pez_oro')) { d.trophaee = true; Z.dazu('trofeo_pez', 1); lohn = 'trofeo_pez'; }
    V50.speichern(); return { neu, rekord: rekord && !neu, lohn };
  },
  verkaufen() { const d = this.d(); let s = 0; Object.keys(d.fische).forEach(id => { const e = d.fische[id], f = FID[id]; if (f && e.n > 0) { s += e.n * f.wert; e.n = 0; } }); if (s) SP().fortunaPlus(s, 'angeln_verkauf', 'angeln'); V50.speichern(); return s; }
};

/* ---------- Minispiel ---------- */
let ov = null, cv = null, g = null, lauf = false, S = null;
const LW = 240, LH = 150;
function baue() {
  if (ov) return; ov = document.createElement('div'); ov.className = 'an50-ov'; ov.hidden = true;
  ov.innerHTML = `<div class="an50-box"><header class="an50-kopf"><b class="an50-titel"></b><span class="an50-ort"></span><button class="bk-x an50-x" type="button" aria-label="Angeln beenden"></button></header>
    <div class="an50-buehne"><canvas width="${LW}" height="${LH}"></canvas><div class="an50-ruf" hidden></div><div class="an50-balken" hidden><i></i></div></div>
    <div class="an50-unten"><p class="an50-text"></p><div class="an50-wahl"></div><div class="an50-kn"></div></div></div>`;
  document.body.appendChild(ov); cv = ov.querySelector('canvas'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  ov.querySelector('.an50-x').addEventListener('click', e => { e.stopPropagation(); AN.ende(); });
  ov.querySelector('.an50-buehne').addEventListener('pointerdown', e => { e.preventDefault(); tipp(); });
  ov.addEventListener('click', e => { const b = e.target.closest('[data-an]'); if (!b || b.disabled) return; e.stopPropagation(); aktion(b.dataset.an, b); });
  ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => ov.addEventListener(ev, e => e.stopPropagation()));
  window.addEventListener('keydown', e => { if (!S) return; const k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); AN.ende(); return; }
    if (S.phase === 'wort' && /^[1-3]$/.test(k)) { e.preventDefault(); e.stopImmediatePropagation(); const b = ov.querySelectorAll('.an50-wahl .btn')[+k - 1]; if (b) b.click(); return; }
    if ([' ', 'Enter', 'e', 'E'].includes(k)) { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && S.phase !== 'drill') return; if (S.phase === 'warten' || S.phase === 'biss' || S.phase === 'drill') tipp(); else { const p = ov.querySelector('.an50-kn .btn.primary'); if (p) p.click(); } return; }
    e.stopImmediatePropagation(); }, true);
}
const stufeFenster = () => { const s = LX.Stufe50 ? LX.Stufe50.jetzt() : 'normal'; return s === 'leicht' ? 1300 : s === 'schwer' ? 650 : 900; };
function text(t) { ov.querySelector('.an50-text').innerHTML = t; }
function knoepfe(l) { ov.querySelector('.an50-kn').innerHTML = (l || []).map(([a, t, p]) => `<button class="btn${p ? ' primary' : ''}" type="button" data-an="${a}">${esc(t)}</button>`).join(''); }
function ruf(t, art) { const e = ov.querySelector('.an50-ruf'); e.hidden = !t; e.textContent = t || ''; e.className = 'an50-ruf' + (art ? ' ' + art : ''); if (t) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; } }
function runde() {
  S.phase = 'warten'; S.fisch = AN.wuerfle(S.ort); S.t = 0; S.biss = 2200 + Math.random() * 3500; S.zupfer = [0.35, 0.6, 0.8].filter(() => Math.random() < 0.6).map(q => q * S.biss); S.dip = 0; S.zieh = 0; S.splash = 0;
  ov.querySelector('.an50-balken').hidden = true; ov.querySelector('.an50-wahl').innerHTML = ''; ruf(null);
  text('Warte, bis der Schwimmer <b>ganz untertaucht</b>. Dann schnell tippen!'); knoepfe([['ende', 'Aufhören']]);
}
function tipp() {
  if (!S) return;
  if (S.phase === 'warten') { ruf('Zu früh!', 'rot'); text('Zu früh! Der Fisch hat sich erschreckt. Gleich kommt der nächste.'); S.phase = 'pause'; setTimeout(() => { if (S && S.phase === 'pause') runde(); }, 1300); return; }
  if (S.phase === 'biss') { S.phase = 'drill'; S.kraft = 0; S.ziel = { comun: 6, basura: 4, raro: 9, muyraro: 12, legendaer: 15 }[S.fisch.rar] || 7; ruf('¡Lo tengo!', 'gruen'); V50.klang('klick');
    ov.querySelector('.an50-balken').hidden = false; text('Am Haken! <b>Tippe ganz schnell</b>, um ihn herauszuziehen!'); knoepfe([]); return; }
  if (S.phase === 'drill') { S.kraft = Math.min(S.ziel, S.kraft + 1); S.zieh = 1; V50.klang('klick'); if (S.kraft >= S.ziel) raus(); }
}
function raus() {
  S.phase = 'wort'; ov.querySelector('.an50-balken').hidden = true; ruf(null); S.splash = 1;
  const f = S.fisch, q = S.frage = AN.wort();
  text(`${f.rar === 'basura' ? 'Oh, da hängt etwas!' : 'Ein Fisch!'} An ihm klebt ein Zettel: ${V50.es(q.w.es)} – was heißt das?`);
  ov.querySelector('.an50-wahl').innerHTML = q.opts.map((o, i) => `<button class="btn" type="button" data-an="w:${esc(o.id)}"><span class="kb">${i + 1}</span> ${esc(o.de)}</button>`).join('');
  knoepfe([]); V50.sag(q.w.es);
}
function aktion(a, b) {
  if (a === 'ende') { AN.ende(); return; }
  if (a === 'nochmal') { runde(); return; }
  if (a === 'buch') { AN.ende(); setTimeout(() => AN.buch(), 160); return; }
  if (a.indexOf('w:') === 0 && S && S.phase === 'wort') {
    const ok = a.slice(2) === S.frage.w.id, f = S.fisch; S.phase = 'ergebnis';
    ov.querySelectorAll('.an50-wahl .btn').forEach(x => { x.disabled = true; if (x.dataset.an === 'w:' + S.frage.w.id) x.classList.add('richtig'); else if (x === b) x.classList.add('falsch'); });
    try { SP().antwort(S.frage.w.id, ok, 'mc', 'angeln'); } catch (e) {}
    if (!ok) { V50.klang('falsch'); ruf('¡Splash!', 'rot'); text(`Leider falsch: ${V50.es(S.frage.w.es)} heißt „${esc(S.frage.w.de)}“. ${f.rar === 'basura' ? 'Das Ding' : 'Der Fisch'} ist zurück ins Wasser gesprungen.`); knoepfe([['ende', 'Aufhören'], ['nochmal', 'Nochmal', true]]); return; }
    V50.klang('richtig'); const [a1, a2] = f.groesse, cm = Math.round(a1 + Math.random() * (a2 - a1)), r = AN.fang(f, cm); S.zeigFisch = f;
    ruf(f.rar === 'basura' ? '¡Uy!' : r.neu ? '¡Nuevo!' : '¡Bien!', f.rar === 'legendaer' || f.rar === 'muyraro' ? 'gold' : 'gruen');
    V50.funken(ov.querySelector('.an50-buehne'), f.rar === 'legendaer' ? 'konfetti' : f.rar === 'basura' ? 'kette' : 'glanz', f.rar === 'legendaer' ? 30 : 14);
    const lohn = r.lohn && LX.Zimmer50 && LX.Zimmer50.def(r.lohn);
    text(`<span class="an50-fang"><img src="${fischBild(f, true).toDataURL()}" alt=""><span>${V50.es(f.es)} – ${esc(f.de)}<small>${cm} cm · ${RAR[f.rar].name} · Wert ${f.wert}</small>${r.neu ? '<i class="an50-neu">Neu im Fischbuch!</i>' : ''}${r.rekord ? '<i class="an50-neu">Neuer Rekord!</i>' : ''}${lohn ? `<i class="an50-neu">Fürs Zimmer: ${esc(lohn.es)}</i>` : ''}</span></span>`);
    knoepfe([['buch', 'Fischbuch'], ['nochmal', 'Nochmal angeln', true]]);
    if (LX.Tutorial50) LX.Tutorial50.merke('fisch');
  }
}
/* ---------- Zeichnen ---------- */
function male(t) {
  const nacht = LX.V48 && LX.V48.tageszeit() === 'nacht', abend = LX.V48 && LX.V48.tageszeit() === 'abend';
  const W0 = nacht ? '#1d3a5a' : abend ? '#3a6a8a' : '#3f8fb8', W1 = nacht ? '#244868' : abend ? '#4a7a98' : '#4fa0c8', W2 = nacht ? '#5a7aa8' : '#8fd0e8';
  g.fillStyle = W0; g.fillRect(0, 0, LW, LH);
  for (let y = 0; y < LH; y += 6) { const o = Math.sin(t / 900 + y * 0.3) * 6; g.fillStyle = W1; for (let x = -12; x < LW; x += 24) g.fillRect(Math.round(x + o + (y % 12 ? 12 : 0)), y, 9, 1); }
  // Ufer, Schilf, Seerosen
  g.fillStyle = nacht ? '#2a4a2a' : '#4f9a3a'; g.fillRect(0, LH - 14, LW, 14); g.fillStyle = nacht ? '#1f3a1f' : '#3f7a2a'; for (let x = 0; x < LW; x += 3) g.fillRect(x, LH - 16 + Math.round(Math.sin(x) * 2), 2, 3);
  [[18, 30], [206, 40], [190, 100], [30, 110]].forEach(([x, y], i) => { A.ell(g, x, y, 9, 5, nacht ? '#2f5a3a' : '#5fb84a'); g.fillStyle = W0; g.fillRect(x, y - 1, 7, 2); if (i % 2) { g.fillStyle = '#ff9ec4'; g.fillRect(x - 3, y - 3, 3, 3); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 2, 1, 1); } });
  for (let i = 0; i < 6; i++) { const x = 4 + i * 5, h = 18 + (i % 3) * 6, sw = Math.round(Math.sin(t / 700 + i) * 1.5); g.fillStyle = nacht ? '#2a4a22' : '#6a8a2a'; g.fillRect(x + sw, LH - 14 - h, 2, h); g.fillStyle = '#8a5a34'; g.fillRect(x + sw, LH - 14 - h, 2, 4); }
  if (nacht) { A.ell(g, 196, 22, 6, 3, '#c8d0f0'); g.fillStyle = 'rgba(200,210,255,0.25)'; g.fillRect(190, 28, 12, 1); g.fillRect(192, 32, 8, 1); }
  // Fischschatten
  for (let i = 0; i < 3; i++) { const a = t / (2400 + i * 700) + i * 2.1, x = 120 + Math.cos(a) * (60 + i * 14), y = 70 + Math.sin(a * 1.3) * (26 + i * 6); A.ell(g, x, y, 7, 3, 'rgba(10,30,50,0.35)'); g.fillStyle = 'rgba(10,30,50,0.35)'; g.fillRect(Math.round(x + (Math.cos(a + 1.57) > 0 ? -10 : 7)), Math.round(y - 1), 3, 3); }
  // Schwimmer
  const bx = 120, by = 72; let dy = Math.round(Math.sin(t / 380) * 1.2);
  if (S.phase === 'warten') { if (S.zupfer.some(z => S.t > z && S.t < z + 260)) dy += 2; }
  const unten = S.phase === 'biss' || S.phase === 'drill';
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by - 2); g.lineTo(150, -2); g.stroke();
  if (!unten && S.phase !== 'wort' && S.phase !== 'ergebnis') { g.fillStyle = '#ffffff'; g.fillRect(bx - 2, by - 4 + dy, 5, 3); g.fillStyle = '#e8424a'; g.fillRect(bx - 2, by - 1 + dy, 5, 3); g.fillStyle = '#1b1c20'; g.fillRect(bx, by - 6 + dy, 1, 2); }
  const ring = unten ? 1 : (S.zupfer.some(z => S.t > z && S.t < z + 600) ? 0.5 : 0.15);
  for (let k = 0; k < 2; k++) { const rr = ((t / 14 + k * 20) % 40) * ring + 3; g.strokeStyle = `rgba(220,240,255,${Math.max(0, 0.6 - rr / 50)})`; g.beginPath(); g.ellipse(bx, by + 1, rr, rr * 0.45, 0, 0, 6.283); g.stroke(); }
  if (S.phase === 'drill') { const zx = bx + Math.sin(t / 90) * 4; g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 5; i++) g.fillRect(Math.round(zx - 8 + Math.random() * 16), Math.round(by - 3 + Math.random() * 6), 2, 1); }
  if ((S.phase === 'wort' || S.phase === 'ergebnis') && S.fisch) { const b = fischBild(S.fisch), hop = Math.round(Math.sin(t / 160) * 3); g.drawImage(b, bx - 26, by - 30 + hop, 52, 32); if (S.splash > 0) { S.splash -= 0.02; g.fillStyle = `rgba(255,255,255,${S.splash})`; for (let i = 0; i < 8; i++) g.fillRect(bx - 20 + i * 6, by + 2 - Math.round(Math.abs(Math.sin(i)) * 10 * S.splash), 2, 2); } }
}
function schritt(ts) {
  if (!lauf || !S) return; const dt = Math.min(60, ts - (S.last || ts)); S.last = ts;
  if (LX.Tutorial50 && LX.Tutorial50.offen) { male(ts); requestAnimationFrame(schritt); return; }   // während Señora Luz erklärt, beißt nichts
  S.t += dt;
  if (S.phase === 'warten' && S.t >= S.biss) { S.phase = 'biss'; S.bissBis = S.t + stufeFenster(); ruf('¡Ya!', 'gelb'); V50.klang('ausruf'); try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {} }
  if (S.phase === 'biss' && S.t > S.bissBis) { S.phase = 'pause'; ruf('Weg!', 'rot'); text('Zu langsam – der Fisch ist weg. Gleich beißt der nächste!'); setTimeout(() => { if (S && S.phase === 'pause') runde(); }, 1300); }
  if (S.phase === 'drill') { S.kraft = Math.max(0, S.kraft - dt * 0.0006 * S.ziel); ov.querySelector('.an50-balken i').style.width = Math.round(S.kraft / S.ziel * 100) + '%'; }
  male(ts); requestAnimationFrame(schritt);
}
Object.assign(AN, {
  offen: () => !!S,
  start(scene, ort) {
    if (LX.Angeln60 && LX.Angeln60.start(scene, ort || 'dorf')) return;   // 6.0: direkt in der Welt
    baue(); if (S) return; const d = this.d();
    S = { ort: ort || 'dorf', phase: 'warten', t: 0, zupfer: [] }; ov.hidden = false; lauf = true;
    ov.querySelector('.an50-titel').innerHTML = 'Angeln · <span lang="es">pescar</span>'; ov.querySelector('.an50-ort').textContent = ORTE[S.ort] || '';
    if (!d.angel) { d.angel = new Date().toISOString(); V50.speichern(); }
    runde(); requestAnimationFrame(schritt);
    if (LX.Tutorial50) LX.Tutorial50.ausloesen('angeln');
  },
  ende() { if (!S) return; S = null; lauf = false; if (ov) ov.hidden = true; },
  // Fischbuch
  buch() {
    const male2 = el => { const d = this.d(); let wert = 0; Object.keys(d.fische).forEach(id => { const f = FID[id]; if (f) wert += (d.fische[id].n || 0) * f.wert; });
      el.innerHTML = `<header class="z50-fk"><h2>Fischbuch <small lang="es">los peces</small></h2><span class="z50-fort"><span class="v50-preis">${SP().fortuna()}</span></span><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header>
        <p class="z50-tipp">${this.arten()} von ${FISCHE.filter(f => f.rar !== 'basura').length} Fischarten gefangen · ${d.gesamt || 0} Fänge insgesamt. Angeln kannst du an den Angeln an den Teichen.</p>
        <div class="z50-raster an50-buch">${FISCHE.map(f => { const e = d.fische[f.id]; return e && e.gesamt ? `<div class="z50-karte an50-k ${f.rar}"><img class="z50-vb" src="${bildUrl(f)}" alt=""><b class="v50-es" lang="es">${esc(f.es)}</b><small>${esc(f.de)}</small><span class="z50-kf">${e.max} cm${e.n ? ` · <i class="z50-hast">${e.n}× im Eimer</i>` : ''}</span></div>`
          : `<div class="z50-karte an50-k fehlt"><img class="z50-vb an60-umriss" src="${bildUrl(f)}" alt=""><b>???</b><small>${RAR[f.rar].name}${f.nacht ? ' · nachts' : ''}</small><span class="z50-kf">${f.orte.map(o => ORTE[o]).join(', ')}</span></div>`; }).join('')}</div>`;
      el.insertAdjacentHTML('beforeend', `<div class="v46-kn an50-buchkn"><button class="btn primary" data-v46="verkauf" ${wert ? '' : 'disabled'}>Eimer verkaufen · <span class="v50-preis">${wert}</span></button></div>`); };
    V50.fenster({ name: 'Fischbuch', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male2(el.querySelector('.z50-fi')),
      bei: (a, b) => { if (a === 'verkauf') { const s = this.verkaufen(); if (s) { V50.funken(b, 'gold', 16); LX.UI.toast('Verkauft! +' + s + ' Fortuna', 2200); } male2(V.el().querySelector('.z50-fi')); } } });
  }
});
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || !!S; };

/* ---------- Angelplätze in der Welt ---------- */
C.requisiten = C.requisiten || {};
C.requisiten.angel = { name: 'Angelplatz', act: 'Angeln', r: 20, pages: ['Eine Angel und ein Eimer. Auf einem Schild steht: [[¡Pesca libre!]] – Angeln für alle.'] };
// Granja: Angel am Ententeich (Nordufer, neben dem Steg)
V50.sicher('Angel Granja', () => { const G = C.gebiete && C.gebiete.u3_granja; if (G && !G.objects.some(o => o.k === 'angel')) G.objects.push({ k: 'angel', x: 21.2, y: 24.6 }); });
function ortVon(sc) { if (sc.sceneKey === 'world') return 'dorf'; const id = sc.gebietId || ''; if (/granja/.test(id)) return 'granja'; return 'parque'; }
function einrichten(sc) {
  (sc.interactables || []).forEach(it => { if (it.name !== 'Angelplatz' || it._an50) return; it._an50 = true;
    it.onUse = (t, done) => { done(); if (!AN.d().angel) { LX.UI.openDialog('Angelplatz', ['Eine Angel und ein Eimer. Auf einem Schild steht: [[¡Pesca libre!]] – Angeln für alle.', 'Du nimmst die Angel, [[la caña]], und wirfst die Schnur aus …'], () => AN.start(sc, ortVon(sc))); return; } AN.start(sc, ortVon(sc)); };
    // Kreise auf dem Wasser locken an
    if (!LX.Angeln60) V50.sicher('Wellen', () => { const x = it.x + 18, y = it.y + 10, k = sc.add.ellipse(x, y, 6, 3).setStrokeStyle(1, 0xdff4ff, 0.8).setDepth(3); sc.tweens.add({ targets: k, scaleX: 3, scaleY: 3, alpha: 0, duration: 1600, repeat: -1, repeatDelay: 900 }); });
  });
}
const WP = SZ.WorldScene.prototype, wc = WP.create; WP.create = function () { const r = wc.apply(this, arguments); V50.sicher('Angeln Dorf', () => einrichten(this)); return r; };
const GP = SZ.GebietScene.prototype, gc = GP.create; GP.create = function () { const r = gc.apply(this, arguments); V50.sicher('Angeln Gebiet', () => einrichten(this)); return r; };
// Menü: Fischbuch (sobald einmal geangelt)
V50.menuKnopf('fische50', 'Fischbuch', 'sammlung', ['..........', '...####...', '.##ttttw#.', '#ttttttt#.', '#t#ttttt##', '#tttttttt#', '.##tttt#.#', '...####...'], () => AN.buch());
const om = LX.UI.openMenu; LX.UI.openMenu = function () { const r = om.apply(this, arguments); V50.sicher('Menü Fische', () => { const b = document.querySelector('#menu [data-act="fische50"]'); if (b) b.hidden = !AN.d().angel; }); return r; };
})();
