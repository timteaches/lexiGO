/* =====================================================================
   lexiGÓ 5.0 – Garten mit Echtzeit (LX.Garten50)
   Im Garten der Casa (casa_jardin) wird aus dem Gemüsebeet „Mi huerto“: sechs Beete und eine Samenkiste.
   Samen kaufen (Fortuna) → pflanzen → einmal gießen (schneller) → nach echter Zeit ernten. Nichts verwelkt, nichts geht verloren.
   Jede Pflanze ist ein spanisches Wort. Ernte verkauft man an der Samenkiste. Belohnungen fürs Zimmer: Sonnenblume, Gemüsekorb.
   Spielstand: daten.v50.garten = { beete: [{ p, t, g }], samen: { id: n }, ernte: { id: n }, geerntet: { id: n } }
   Schalter: #aus-garten
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, V = LX.V46, C = LX.Content, SZ = LX.Szenen; if (!V50 || !V || !C || !SZ || V50.aus('garten')) return;
const G0 = C.gebiete && C.gebiete.casa_jardin; if (!G0) return;
const esc = V50.esc, SP = () => LX.Spielstand, A = LX.Art, T = 16, tp = v => v * T, MIN = 60000;
/* ---------- Pflanzen: id, es, de, Samenpreis, Minuten, Ertrag, Wert je Stück, Farben ---------- */
const PFL = [
  ['lechuga', 'la lechuga', 'der Salat', 15, 20, 2, 10, ['#7ac84a', '#b8e88a']],
  ['zanahoria', 'la zanahoria', 'die Karotte', 20, 45, 3, 9, ['#ff8a2e', '#4fa04a']],
  ['tomate', 'el tomate', 'die Tomate', 30, 90, 4, 11, ['#e8424a', '#ff8a7a']],
  ['fresa', 'la fresa', 'die Erdbeere', 35, 120, 5, 10, ['#e8324a', '#ffd23f']],
  ['pimiento', 'el pimiento', 'die Paprika', 40, 180, 4, 15, ['#e8b02e', '#e8424a']],
  ['girasol', 'el girasol', 'die Sonnenblume', 50, 240, 1, 70, ['#ffc93c', '#8a5a34']],
  ['calabaza', 'la calabaza', 'der Kürbis', 60, 480, 1, 140, ['#e8742e', '#ffa850']],
  ['sandia', 'la sandía', 'die Wassermelone', 80, 720, 2, 110, ['#3f8f3c', '#e8424a']]
].map(([id, es, de, preis, min, ertrag, wert, farben]) => ({ id, es, de, preis, min, ertrag, wert, farben }));
const PID = {}; PFL.forEach(p => { PID[p.id] = p; });
const BEETE = [[22.2, 6.4], [24.4, 6.4], [26.6, 6.4], [22.2, 8.3], [24.4, 8.3], [26.6, 8.3]];
const KISTE = [20.2, 7.6];
// Gemüsebeet aus 2.9 wird zu den eigenen Beeten (Vogelscheuche bleibt)
G0.objects = G0.objects.filter(o => !['salat', 'tomaten', 'kuerbis'].includes(o.k) || o.y > 9);

/* ---------- Zeichnungen ---------- */
function bild(w, h, fn) { const { c, g } = A.cv(w, h), P = A.pen(g); fn(P.r, P.p, (x, y, rx, ry, col) => A.ell(g, x, y, rx, ry, col), g); A.outline(g, 0, 0, w, h, '#3a2620'); return c; }
const beetBild = () => bild(30, 16, (r, p) => { r(1, 3, 28, 12, '#6e4425'); r(1, 3, 28, 1, '#9a6438'); r(3, 5, 24, 8, '#5a3a24'); for (let x = 4; x < 26; x += 3) { p(x, 7, '#7a4e30'); p(x + 1, 10, '#4a2c1a'); } r(1, 14, 28, 1, '#4a2c1a'); });
function pflanzeBild(pf, st) {
  const [a, b] = pf.farben;
  return bild(30, 30, (r, p, E) => {
    const L = '#4fa04a', L2 = '#7ac84a';
    if (st === 0) { [[8, 24], [15, 25], [22, 24]].forEach(([x, y]) => { E(x, y, 3, 1.5, '#7a4e30'); p(x, y - 1, '#c8a060'); }); return; }
    if (st === 1) { [[9, 25], [21, 25]].forEach(([x, y]) => { r(x, y - 4, 1, 4, L); r(x - 2, y - 5, 2, 1, L2); r(x + 1, y - 6, 2, 1, L2); }); return; }
    if (pf.id === 'girasol') { const h = st === 2 ? 10 : st === 3 ? 16 : 22; r(14, 27 - h, 2, h, '#3f8f3c'); r(11, 24 - h / 2, 3, 2, L2); r(16, 22 - h / 3, 3, 2, L2); if (st >= 3) { E(15, 27 - h, st === 4 ? 6 : 3, st === 4 ? 6 : 3, st === 4 ? a : '#9ad07a'); if (st === 4) E(15, 27 - h, 2.6, 2.6, b); } return; }
    if (pf.id === 'calabaza' || pf.id === 'sandia') { r(4, 25, 22, 1, L); [[6, 22], [13, 21], [21, 22]].forEach(([x, y]) => E(x, y, 3, 2, L2)); if (st >= 3) { const g2 = st === 4; E(15, 22, g2 ? 8 : 4, g2 ? 5.5 : 3, g2 ? a : '#9ad07a'); if (g2 && pf.id === 'sandia') for (let x = 9; x < 22; x += 3) r(x, 18, 1, 8, '#2f6a2a'); if (g2 && pf.id === 'calabaza') { r(14, 15, 2, 3, '#6e4425'); r(11, 18, 1, 7, '#c8562a'); r(18, 18, 1, 7, '#c8562a'); } } return; }
    // Büsche (Salat, Karotte, Tomate, Erdbeere, Paprika)
    const pl = [[8, 25], [15, 26], [22, 25]];
    pl.forEach(([x, y]) => {
      if (pf.id === 'lechuga') { E(x, y - 3, st === 4 ? 5 : st === 3 ? 4 : 3, st === 4 ? 4 : 3, st === 4 ? a : L); if (st >= 3) E(x, y - 4, 2.5, 2, b); return; }
      if (pf.id === 'zanahoria') { for (let i = -1; i <= 1; i++) r(x + i * 2, y - 4 - (st >= 3 ? 4 : 2), 1, st >= 3 ? 6 : 4, b); if (st === 4) { E(x, y - 1, 2.5, 2, a); } return; }
      const h = st === 2 ? 6 : st === 3 ? 9 : 11; r(x, y - h, 1, h, '#3f7a2a'); E(x - 2, y - h + 3, 2.5, 2, L); E(x + 2, y - h + 5, 2.5, 2, L2); E(x, y - h + 1, 2, 2, L2);
      if (st >= 3) { const c = st === 4 ? a : '#9ad07a'; if (pf.id === 'tomate') { E(x - 2, y - h + 6, 2, 2, c); E(x + 3, y - h + 8, 2, 2, c); }
        if (pf.id === 'fresa') { E(x - 3, y - 2, 1.8, 2, c); E(x + 3, y - 2, 1.8, 2, c); if (st === 4) { p(x - 3, y - 3, b); p(x + 3, y - 3, b); } }
        if (pf.id === 'pimiento') { r(x - 3, y - h + 6, 2, 4, c); r(x + 2, y - h + 7, 2, 4, st === 4 ? b : c); } }
    });
  });
}
const kisteBild = () => bild(26, 22, (r, p) => { r(1, 8, 24, 13, '#9a6438'); r(1, 8, 24, 1, '#c8986a'); r(1, 14, 24, 1, '#6e4425'); ['#e8424a', '#62c370', '#ffd23f', '#e88aa8', '#5fb8e8'].forEach((c, i) => { r(3 + i * 4, 2 + (i % 2), 3, 7, c); r(3 + i * 4, 2 + (i % 2), 3, 1, '#fff7e8'); }); r(5, 16, 16, 3, '#fff4dc'); for (let x = 6; x < 20; x += 2) p(x, 17, '#6e4425'); });
// Bild auf den sichtbaren Inhalt zuschneiden (für Karten im Fenster)
function zuschneiden(c) { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c; const w = x1 - x0 + 1, h = y1 - y0 + 1, o = A.cv(w, h); o.g.drawImage(c, x0, y0, w, h, 0, 0, w, h); return o.c; }
const iconUrl = {}; const pflUrl = pf => iconUrl[pf.id] || (iconUrl[pf.id] = zuschneiden(pflanzeBild(pf, 4)).toDataURL());

/* ---------- Daten ---------- */
const GA = LX.Garten50 = {
  PFL,
  d() { return V50.d().garten; },
  beet(i) { const d = this.d(); while (d.beete.length < BEETE.length) d.beete.push(null); return d.beete[i]; },
  fortschritt(b) { if (!b || !PID[b.p]) return 0; const pf = PID[b.p], dauer = pf.min * MIN, f = (Date.now() - b.t + (b.g || 0)) / dauer; return Math.max(0, Math.min(1, f)); },
  stufe(b) { const f = this.fortschritt(b); return f >= 1 ? 4 : f >= 0.8 ? 3 : f >= 0.45 ? 2 : f >= 0.15 ? 1 : 0; },
  rest(b) { const pf = PID[b.p]; return Math.max(0, pf.min * MIN - (Date.now() - b.t + (b.g || 0))); },
  restText(ms) { const m = Math.ceil(ms / MIN); if (m <= 1) return 'weniger als 1 Minute'; if (m < 60) return m + ' Minuten'; const h = Math.floor(m / 60), r = m % 60; return h + (h > 1 ? ' Stunden' : ' Stunde') + (r ? ' ' + r + ' Min.' : ''); },
  kaufen(id, n) { const pf = PID[id]; n = n || 1; if (!pf || !SP().fortunaAusgeben(pf.preis * n, 'garten_samen', 'garten', { samen: id, n })) return false; const s = this.d().samen; s[id] = (s[id] || 0) + n; V50.speichern(); V50.klang('kauf'); return true; },
  pflanzen(i, id) { const s = this.d().samen; if (!s[id] || this.beet(i)) return false; s[id]--; this.d().beete[i] = { p: id, t: Date.now(), g: 0 }; V50.speichern(); V50.klang('pflanzen'); return true; },
  giessen(i) { const b = this.beet(i); if (!b || b.w) return false; b.w = 1; b.g = (b.g || 0) + PID[b.p].min * MIN * 0.25; V50.speichern(); return true; },
  ernten(i) {
    const b = this.beet(i); if (!b || this.stufe(b) < 4) return null; const pf = PID[b.p], d = this.d(); d.beete[i] = null;
    d.ernte[pf.id] = (d.ernte[pf.id] || 0) + pf.ertrag; d.geerntet = d.geerntet || {}; const erst = !d.geerntet[pf.id]; d.geerntet[pf.id] = (d.geerntet[pf.id] || 0) + pf.ertrag;
    const Z = LX.Zimmer50; let lohn = null;
    if (Z && pf.id === 'girasol' && !d.lohnGirasol) { d.lohnGirasol = true; Z.dazu('maceta_girasol', 1); lohn = 'maceta_girasol'; }
    if (Z && !d.lohnKorb && Object.keys(d.geerntet).length >= 3) { d.lohnKorb = true; Z.dazu('cesta_verdura', 1); lohn = 'cesta_verdura'; }
    V50.speichern(); V50.klang('ernte'); return { pf, n: pf.ertrag, erst, lohn };
  },
  ernteWert() { const e = this.d().ernte; return Object.keys(e).reduce((s, id) => s + (PID[id] ? e[id] * PID[id].wert : 0), 0); },
  verkaufen() { const s = this.ernteWert(); if (s) { SP().fortunaPlus(s, 'garten_verkauf', 'garten'); this.d().ernte = {}; V50.speichern(); } return s; },
  reif() { return this.d().beete.filter(b => b && this.stufe(b) >= 4).length; },
  icon(id) { return PID[id] ? pflUrl(PID[id]) : ''; }
};

/* ---------- Szene: Beete und Kiste aufbauen ---------- */
function tex(sc, key, f) { if (!sc.textures.exists(key)) sc.textures.addCanvas(key, f()); return key; }
function bauen(sc) {
  const H = sc.g50 = { beete: [], its: [] };
  tex(sc, 'g50-beet', beetBild); tex(sc, 'g50-kiste', kisteBild);
  BEETE.forEach(([x, y], i) => {
    const b = sc.add.image(tp(x), tp(y), 'g50-beet').setOrigin(0.5, 1).setDepth(tp(y) - 8);
    const pl = sc.add.image(tp(x), tp(y) - 3, 'g50-beet').setOrigin(0.5, 1).setDepth(tp(y) - 2).setVisible(false);
    const glanz = sc.add.image(tp(x) + 8, tp(y) - 22, 'emote', 'sonne').setOrigin(0.5, 1).setDepth(9300).setVisible(false).setScale(0.75);
    sc.tweens.add({ targets: glanz, y: glanz.y - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const it = { name: 'Beet', act: 'Ansehen', x: tp(x), y: tp(y) + 6, r: 16, bx: tp(x), by: tp(y) - 28, onUse: (t, done) => { done(); GA.beetFenster(sc, i); } };
    sc.interactables.push(it); H.its.push(it); H.beete.push({ b, pl, glanz, it, st: -2 });
    b.setInteractive({ useHandCursor: true }); b.on('pointerdown', () => { if (!LX.UI.isBlocking()) sc.tapTo(it); });
  });
  const [kx, ky] = KISTE, k = sc.add.image(tp(kx), tp(ky), 'g50-kiste').setOrigin(0.5, 1).setDepth(tp(ky)); sc.addWall(tp(kx) - 11, tp(ky) - 7, 22, 6);
  const kit = { name: 'Samenkiste · semillas', act: 'Öffnen', x: tp(kx), y: tp(ky) + 5, r: 18, bx: tp(kx), by: tp(ky) - 26, onUse: (t, done) => { done(); GA.kiste(); } };
  sc.interactables.push(kit); H.its.push(kit); k.setInteractive({ useHandCursor: true }); k.on('pointerdown', () => { if (!LX.UI.isBlocking()) sc.tapTo(kit); });
  neu(sc, true);
}
function neu(sc) {
  const H = sc.g50; if (!H) return;
  H.beete.forEach((e, i) => { const b = GA.beet(i), st = b ? GA.stufe(b) : -1; e.glanz.setVisible(st === 4);
    e.it.name = b ? PID[b.p].es : 'Leeres Beet'; e.it.act = !b ? 'Pflanzen' : st === 4 ? 'Ernten' : 'Ansehen';
    if (st === e.st && (!b || e.p === b.p)) return; e.st = st; e.p = b && b.p;
    if (!b) { e.pl.setVisible(false); return; } const key = 'g50-' + b.p + '-' + st; tex(sc, key, () => pflanzeBild(PID[b.p], st)); e.pl.setTexture(key).setVisible(true);
    if (st === 4) sc.hop(e.pl); });
}
const GP = SZ.GebietScene.prototype, gc = GP.create;
GP.create = function () { this.g50 = null; const r = gc.apply(this, arguments); if (this.gebietId === 'casa_jardin') V50.sicher('Garten', () => { bauen(this); if (LX.Tutorial50) this.time.delayedCall(1200, () => LX.Tutorial50.ausloesen('garten')); }); return r; };
setInterval(() => V50.sicher('Garten-Wachstum', () => { const sc = LX.Game && LX.Game.active; if (sc && sc.g50 && sc.gebietId === 'casa_jardin') neu(sc); }), 4000);

/* ---------- Fenster ---------- */
const kopf = (t, es) => `<header class="z50-fk"><h2>${esc(t)} <small lang="es">${esc(es)}</small></h2><span class="z50-fort"><span class="v50-preis">${SP().fortuna()}</span></span><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header>`;
const karte = (pf, unten, an, act) => `<button class="z50-karte${an ? ' an' : ''}" data-v46="${act}"><img class="z50-vb" src="${pflUrl(pf)}" alt=""><b class="v50-es" lang="es">${esc(pf.es)}</b><small>${esc(pf.de)}</small><span class="z50-kf">${unten}</span></button>`;
Object.assign(GA, {
  beetFenster(sc, i) {
    const b = this.beet(i), refresh = () => neu(sc);
    if (b && this.stufe(b) >= 4) { const e = this.ernten(i); refresh(); if (!e) return; const lohn = e.lohn && LX.Zimmer50 && LX.Zimmer50.def(e.lohn);
      const H = sc.g50 && sc.g50.beete[i]; if (H) V50.funken(V50.aufSchirm(sc, H.b.x, H.b.y - 10), 'gold', 14); V50.sag(e.pf.es);
      V50.fenster({ name: 'Ernte', klasse: 'v50-ov z50-feier', html: `<div class="z50-feier-k"><img class="g50-gross" src="${pflUrl(e.pf)}" alt=""><h2>¡Cosecha! ${V50.es(e.pf.es)}</h2><p>Du erntest <b>${e.n} × ${esc(e.pf.de)}</b>.${e.erst ? ' Das erste Mal!' : ''}</p>${lohn ? `<p class="z50-lohn">Geschenk fürs Zimmer: ${V50.es(lohn.es)}</p>` : ''}<p class="v50-klein">Verkaufen kannst du die Ernte an der Samenkiste.</p></div>`, knoepfe: [['zu', '¡Qué rico!', true]] });
      return; }
    if (b) { const pf = PID[b.p], f = Math.round(this.fortschritt(b) * 100);
      V50.fenster({ name: 'Beet', klasse: 'v50-ov z50-fen g50-fen', html: `<div class="z50-fi">${kopf('Beet', 'el bancal')}<div class="g50-info"><img class="g50-gross" src="${pflanzeBild(pf, this.stufe(b)).toDataURL()}" alt=""><div><p>${V50.es(pf.es)} – ${esc(pf.de)}</p><div class="g50-balken"><i style="width:${f}%"></i></div><p>Reif in <b>${esc(this.restText(this.rest(b)))}</b>.</p><p class="v50-klein">${b.w ? 'Schon gegossen. Jetzt heißt es warten – oder etwas anderes spielen!' : 'Gieß die Pflanze, dann wächst sie schneller.'}</p></div></div></div>`,
        knoepfe: [b.w ? null : ['giessen', 'Gießen 💧', true], ['zu', b.w ? 'Okay' : 'Später']].filter(Boolean),
        bei: a => { if (a === 'giessen' && this.giessen(i)) { const H = sc.g50 && sc.g50.beete[i]; if (H) { V50.funken(V50.aufSchirm(sc, H.b.x, H.b.y - 10), 'glanz', 12); sc.emote(H.pl, 'herz', 1200); } V.zu(); refresh(); LX.UI.toast('Gegossen! [[¡Gracias!]] sagt die Pflanze.', 2200); } } });
      return; }
    // leeres Beet: Samen wählen
    const male = el => { const s = this.d().samen, hat = PFL.filter(pf => s[pf.id] > 0);
      el.innerHTML = kopf('Was willst du pflanzen?', 'plantar') + (hat.length ? `<div class="z50-raster">${hat.map(pf => karte(pf, `<i class="z50-hast">${s[pf.id]} Samen</i> · ${esc(this.restText(pf.min * MIN))}`, false, 'p:' + pf.id)).join('')}</div>`
        : '<div class="z50-leer"><p>Du hast noch keine Samen.</p><p class="v50-klein">Samen bekommst du in der Samenkiste links neben den Beeten.</p></div>') + '<div class="v46-kn"><button class="btn" data-v46="kiste">Zur Samenkiste</button></div>'; };
    V50.fenster({ name: 'Pflanzen', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: a => { const [k, id] = a.split(':'); if (k === 'kiste') { V.zu(); setTimeout(() => this.kiste(i), 150); return; }
        if (k === 'p' && this.pflanzen(i, id)) { V.zu(); refresh(); const H = sc.g50 && sc.g50.beete[i]; if (H) V50.funken(V50.aufSchirm(sc, H.b.x, H.b.y - 6), 'glanz', 10); V50.sag(PID[id].es); LX.UI.toast(PID[id].es + ' ist gepflanzt. Komm in ' + this.restText(PID[id].min * MIN) + ' wieder!', 3000); } } });
  },
  kiste(fuerBeet) {
    let tab = 'samen';
    const male = el => { const s = this.d().samen, e = this.d().ernte, wert = this.ernteWert();
      el.innerHTML = kopf('Samenkiste', 'las semillas') + `<nav class="z50-tabs"><button class="z50-tab${tab === 'samen' ? ' an' : ''}" data-v46="tab:samen"><b>Samen kaufen</b><small lang="es">comprar</small></button><button class="z50-tab${tab === 'ernte' ? ' an' : ''}" data-v46="tab:ernte"><b>Ernte verkaufen</b><small lang="es">vender</small></button></nav>` +
        (tab === 'samen' ? `<p class="z50-tipp">Jede Pflanze wächst in echter Zeit. Gießen macht sie schneller. Nichts verwelkt!</p><div class="z50-raster">${PFL.map(pf => karte(pf, `<span class="v50-preis">${pf.preis}</span> · ${esc(this.restText(pf.min * MIN))}${s[pf.id] ? ` · <i class="z50-hast">${s[pf.id]}</i>` : ''}`, false, 'k:' + pf.id)).join('')}</div>`
        : `<p class="z50-tipp">Deine Ernte ist ${wert} Fortuna wert.</p><div class="z50-raster">${PFL.filter(pf => e[pf.id] > 0).map(pf => karte(pf, `<i class="z50-hast">${e[pf.id]}×</i> · je ${pf.wert}`, false, 'x:' + pf.id)).join('') || '<p class="v50-klein">Noch keine Ernte. Pflanze etwas und komm später wieder!</p>'}</div><div class="v46-kn"><button class="btn primary" data-v46="verkauf" ${wert ? '' : 'disabled'}>Alles verkaufen · <span class="v50-preis">${wert}</span></button></div>`); };
    V50.fenster({ name: 'Samenkiste', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: (a, b) => { const [k, id] = a.split(':'), el = V.el().querySelector('.z50-fi');
        if (k === 'tab') { tab = id; male(el); return; }
        if (k === 'k') { const pf = PID[id]; if (!this.kaufen(id)) { LX.UI.toast('Dafür reicht deine Fortuna noch nicht.', 2200); return; } V50.funken(b, 'gold', 10); V50.sag(pf.es);
          const sc = LX.Game.active; if (fuerBeet != null && sc && sc.g50 && !this.beet(fuerBeet)) { this.pflanzen(fuerBeet, id); V.zu(); neu(sc); LX.UI.toast(pf.es + ' ist gepflanzt!', 2400); return; }
          LX.UI.toast('1 × Samen: ' + pf.es, 1600); male(el); return; }
        if (k === 'verkauf') { const s = this.verkaufen(); if (s) { V50.funken(b, 'gold', 16); LX.UI.toast('Verkauft! +' + s + ' Fortuna', 2200); } male(el); } } });
  }
});
})();
