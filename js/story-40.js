/* =====================================================================
   lexiGÓ 4.0 · Story „Die verlorene Familie“ (LX.Story) – Unidad 1 bis 3
   Roter Faden: Postkarten des Zwillings vom Hof der Großeltern. Mit jeder Karte verblassen mehr Wörter.
     Karte 1  nach dem Tutorial, sobald 12 % der Wörter von Unidad 1 entdeckt sind – fröhlich
     Karte 2  bei 50 % der Wörter von Unidad 1 – erste Lücken, „ein grauer Mann hat nach mir gefragt“
     Akte     nach dem Sieg über den grauen Herrn am Passierschein (Calle del Sol): Akte mit dem Namen des Zwillings
     Notizheft  im Zimmer der Casa: Rucksack des Zwillings, Wörter verblassen beim Lesen
     Stempel  nach dem nächsten Gespräch mit Andrés: Stempel „Dienststelle Campolindo“, Anruf bei den Großeltern
     Karte 3  bei 80 % der Wörter von Unidad 2 – fast leer, eine Stiermaske; Inma: „verschwunden“, Fahrkarte (Flag u3Reise)
   Unidad 3: Ankunft (Canelo führt), Abuela erkennt dich kaum, Fotowand mit leerem Rahmen, Spuren bei den Tieren
   (Canelo läuft voraus), Scheune mit Inspektor Polilla, Dienstanweisung (Vorgriff auf Unidad 4), Familienfoto.
   Die Post bringt Elena, die Briefträgerin, wo immer man gerade ist (wie der Ruf von Señora Luz in Unidad 2).
   Sammelmappe „Post und Spuren“ im Menü. Spielstand additiv: daten.story = { karten: [], dokumente: [] } (Schema 5).
   Schalter: #aus-story (keine Story-Momente, keine Texte mit {zw}-Ersatz bleiben dennoch lesbar).
   ===================================================================== */
(function () {
if (!window.LX) return;
const AUS = /aus-(story|u3|u2)/.test((location.hash || '') + (location.search || ''));
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, tx = (s, o) => LX.Text.with(s || '', o || {}), esc = s => LX.esc ? LX.esc(s) : String(s);
const sicher = (was, fn, ers) => { try { return fn(); } catch (e) { console.warn('Story', was, e); try { if (window.lxFehler) window.lxFehler('Story · ' + was + ': ' + (e && e.message), 'story-40.js'); } catch (x) {} return ers; } };

/* ---------- Zwilling: Name und Formen in allen Texten ---------- */
const zwSofia = () => (LX.State && LX.State.figur) !== 'sofia';
const zwName = () => zwSofia() ? 'Sofía' : 'Pedro';
if (LX.Text && !LX.Text._zw) {
  const fmt0 = LX.Text.fmt.bind(LX.Text); LX.Text._zw = true;
  LX.Text.fmt = function (s) {
    s = String(s == null ? '' : s).replace(/\{zw\}/g, zwName()).replace(/\{z:([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => zwSofia() ? b : a);
    return fmt0(s);
  };
}

/* ---------- Texte ---------- */
const T = {
  mappe: 'Post und Spuren', mappeLeer: 'Noch keine Post. Irgendwann kommt bestimmt etwas aus Campolindo.',
  umdrehen: 'Umdrehen', schliessen: 'Schließen', weiter: 'Weiter', vorn: 'Vorderseite', hinten: 'Rückseite',
  karteNeu: 'Neue Postkarte: im Menü unter „Post und Spuren“.', dokNeu: '„{titel}“ liegt jetzt in „Post und Spuren“.',
  elena: { name: 'Elena, die Briefträgerin', look: 'elena' },
  post: {
    k1: ['¡Hola, {name}! Post für dich. Eine Postkarte aus Campolindo – vom Land!', 'Von {zw}, oder? Die Schrift kenne ich. {z:Er|Sie} schreibt immer so schwungvoll.'],
    k2: ['Schon wieder Post aus Campolindo, {name}. Aber … schau dir die Karte an.', 'Die Tinte ist an manchen Stellen einfach weg. Als hätte jemand die Wörter herausgezogen.'],
    k3: ['{name} … ich weiß nicht, ob ich dir diese Karte geben soll.', 'Da steht fast nichts mehr drauf. Nur eine Zeichnung. Und sie macht mir Angst.']
  },
  inma: ['{name}! Gut, dass du da bist. Die abuelos haben angerufen.', '{zw} ist verschwunden. Seit gestern Abend. Das Bett ist leer, der Koffer steht noch da.',
    'Und das Unheimlichste: Abuela musste lange überlegen, wie {zw} heißt. Als würde der Name verblassen. Wie die Wörter auf den Karten.',
    'Papá und ich müssen hierbleiben, falls {zw} anruft oder nach Hause kommt. Aber du – du kennst die Wörter. Du findest Spuren.',
    'Fahr nach Campolindo. Hier ist deine Fahrkarte. Der Bahnhof liegt am Ende des Südwegs in Villapalabra.', 'Abuelo schickt dir Canelo an den Bahnhof, der Hund kennt den Weg zur Granja. Pass auf dich auf, mein Schatz.'],
  reiseToast: 'Der Weg zum Bahnhof ist offen: in Villapalabra den Südweg ganz hinunter.',
  stempel: [['andres', 'Moment, {name}. Was ist das da in deiner Tasche? Ein Passierschein … von den grauen Herren?'],
    ['andres', 'Der Stempel: „DIENSTSTELLE CAMPOLINDO“. Campolindo! Dort ist {zw} doch gerade, bei den abuelos!'],
    ['erzaehler', 'Andrés greift zum Telefon. Es knackt in der Leitung, lange.'],
    ['andres', 'Abuela sagt, es geht allen gut. Aber sie klang so … abwesend. Als müsste sie überlegen, wer {zw} ist.'],
    ['andres', 'Bestimmt nur die Hitze. Bestimmt.']],
  akteVor: ['Als der graue Herr davoneilt, flattert ein Blatt aus seinem Klemmbrett. Es landet direkt vor deinen Füßen.', 'Eine Akte. Und darauf steht ein Name, den du sehr gut kennst.'],
  akteNach: ['{zw}? Was wollen die grauen Herren von {z:ihm|ihr}?', '„Abholung: C…“ – der Rest ist abgerissen.'],
  rose: ['Auf dem Sitz gegenüber liegt eine rote Rose. Eben war sie noch nicht da.', 'Du nimmst sie mit. Sie duftet stark – und ein bisschen nach altem Papier.'],
  maske: 'Am Ende des Bahnsteigs steht jemand. Schwarzer Anzug. Eine Maske mit goldenen Hörnern. In der Hand eine Rose.',
  ende: ['Inspektor Polilla ist geflohen. Die Familie erinnert sich wieder an {zw}.', 'Aber {zw} ist nicht hier. Der Umschlag spricht von einer Schule und einem „Tag der offenen Tür“.', 'Unidad 3 geschafft! Wie es weitergeht, erfährst du in Unidad 4.'],
  rahmenLeer: ['Ein leerer Rahmen. Darunter, in Abuelas Schrift, ist ein Name verblasst. Nur ein Großbuchstabe ist noch zu sehen.'],
  rahmenHalb: ['Im Rahmen schimmert ein Gesicht, ganz blass – wie ein Foto, das zu lange in der Sonne lag.', 'Unter dem Rahmen steht wieder ein Name: {zw}.'],
  rahmenVoll: ['Das Foto ist zurück: {zw}, lachend, mit Strohhalm im Mund, vor der roten Scheune.', 'Darunter, in Abuelas Schrift: [[{zw} – nuestr{z:o|a} niet{z:o|a}]].']
};
LX.Story = { T, zwName, sicher };
const S = LX.Story;

/* ---------- Spielstand ---------- */
const st = () => { const d = SP() && SP().daten; if (!d) return { karten: [], dokumente: [] }; d.story = d.story || { karten: [], dokumente: [] }; d.story.karten = d.story.karten || []; d.story.dokumente = d.story.dokumente || []; return d.story; };
const hat = (art, id) => st()[art].includes(id);
const ablegen = (art, id) => { if (!hat(art, id)) { st()[art].push(id); SP().speichern(); } };
S.ablegen = ablegen; S.hat = hat;
S.hatKarte = id => hat('karten', id);

/* ---------- Postkarten und Dokumente (Inhalte) ---------- */
// ~wort~ = verblasst (kaum lesbar), ##wort## = ganz weg (nur ein Fleck), [[…]] = Spanisch
const KARTEN = {
  k1: { titel: 'Postkarte 1 · Grüße vom Land', motiv: 'abend', datum: 'Campolindo, en julio',
    text: ['¡Hola, {name}! ¿Qué tal?', 'Ich bin gut angekommen bei den abuelos. Hier ist es [[fenomenal]]! Abuela backt jeden Morgen, und Lucero, das Pferd von Abuelo, schnaubt mich an, wenn ich ihm Äpfel bringe.',
      'Ich sammle hier Wörter wie andere Leute Steine. Gestern waren es zwölf neue!', 'Grüß Mamá, Papá, Clara und Tomi. ¡Hasta luego!'], gruss: '{zw}' },
  k2: { titel: 'Postkarte 2 · Lücken', motiv: 'feld', datum: 'Campolindo, julio',
    text: ['¡Hola, {name}!', 'Hier ist alles ein bisschen ~seltsam~. Abuelo hat gestern das Wort für ##Pferd## vergessen. Einfach so. Er stand vor Lucero und wusste es nicht mehr.',
      'Und heute war ein Mann am Hoftor. Grauer Anzug, grauer Hut, ein Klemmbrett. Er hat nach mir gefragt. Nach ~MIR~.', 'Keine Sorge, ich ##passe## auf mich auf. Schreib ##mir## bald!'], gruss: '##Un abrazo##, {zw}' },
  k3: { titel: 'Postkarte 3 · Fast leer', motiv: 'dorf', datum: '##Campo##…', leer: true,
    text: ['¡H~o~la, {name}! ##Ich## ##weiß## ##nicht## ##mehr## …', '##… … …## ~Rosen~ ##… …##', '##… … … …## ~Hilfe~'], gruss: '~{zw}~', maske: true }
};
const DOKS = {
  akte: { titel: 'Akte P-17/C', art: 'akte' }, notizheft: { titel: 'Notizheft von {zw}', art: 'notiz' },
  weisung: { titel: 'Dienstanweisung mit goldenem Siegel', art: 'weisung' }, rose: { titel: 'Die Rose aus dem Zug', art: 'rose' }
};
S.KARTEN = KARTEN; S.DOKS = DOKS;

/* ---------- Bilder (Vorderseiten, Briefmarke, Siegel) ---------- */
const A = LX.Art;
function motiv(name) {
  if (A.PK) { const u = A.PK.motiv(name); if (u) return u; }
  const W = 160, H = 100, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, E = (x, y, rx, ry, col) => A.ell(g, x, y, rx, ry, col);
  const himmel = name === 'abend' ? ['#ffb36a', '#ffd89a', '#ffeccb'] : name === 'dorf' ? ['#3a4a7a', '#6a6a9a', '#9a8aa8'] : ['#7fc6ee', '#a8daf2', '#d2eef8'];
  for (let y = 0; y < 60; y++) r(0, y, W, 1, himmel[Math.min(2, Math.floor(y / 20))]);
  if (name === 'abend') { E(120, 40, 12, 12, '#fff2b0'); E(120, 40, 9, 9, '#ffe27a'); } else if (name === 'feld') E(28, 18, 8, 8, '#fff6c8'); else { E(130, 16, 6, 6, '#f6f2e0'); for (let k = 0; k < 24; k++) r(A.hash(k, 1, 5) * W, A.hash(k, 2, 5) * 40, 1, 1, '#ffffff'); }
  for (let x = 0; x < W; x++) { const h = 12 + Math.sin(x / 19) * 5 + Math.sin(x / 7) * 1.5; r(x, 60 - h, 1, h, name === 'dorf' ? '#3a5a4a' : '#8ab86a'); }
  r(0, 58, W, 42, name === 'dorf' ? '#2f4a36' : '#7cc35a');
  if (name !== 'dorf') for (let y = 62; y < H; y += 4) r(0, y, W, 1, name === 'abend' ? '#d8b850' : '#6ab04a');
  // Scheune und Haus
  const sc = (bx, by, s) => { r(bx, by - 18 * s, 26 * s, 18 * s, '#b8402e'); for (let k = 0; k < 13 * s; k++) r(bx - 2 + k, by - 18 * s - 8 * s + k * 0.6, 30 * s - k * 2, 1, '#5a4a48'); r(bx + 9 * s, by - 10 * s, 8 * s, 10 * s, '#f3ead6'); r(bx + 10 * s, by - 9 * s, 6 * s, 9 * s, '#9a3226'); };
  if (name === 'abend') { sc(96, 70, 1.2); r(30, 56, 30, 14, '#f6efe2'); for (let k = 0; k < 8; k++) r(28 + k, 49 + k, 34 - k * 2, 1, '#c4603a'); r(42, 62, 5, 8, '#7a4b29');
    // Pferd am Zaun
    r(66, 66, 14, 6, '#6e3e22'); r(64, 60, 4, 8, '#6e3e22'); r(61, 58, 5, 4, '#6e3e22'); r(67, 72, 2, 6, '#4a2814'); r(77, 72, 2, 6, '#4a2814'); r(80, 66, 2, 6, '#2a1810');
    for (let x = 4; x < W; x += 10) r(x, 70, 2, 10, '#f3efe4'); r(0, 72, W, 2, '#f3efe4'); r(0, 77, W, 1, '#e6dfd0'); }
  if (name === 'feld') { for (let x = 2; x < W; x += 6) { const y = 70 + (x % 12 ? 0 : 6) + A.hash(x, 0, 9) * 18; r(x + 1, y, 1, 10, '#4f9a3c'); E(x + 1, y, 3, 3, '#ffd23f'); r(x + 1, y, 1, 1, '#6e4425'); }
    r(118, 52, 3, 8, '#6c7079'); r(117, 50, 5, 3, '#4d5058'); r(119, 48, 2, 2, '#d9c3b0'); }
  if (name === 'dorf') { [[20, 64], [52, 62], [84, 66], [116, 63]].forEach(([x, y], i) => { r(x, y - 12, 22, 12, '#d8d4e0'); for (let k = 0; k < 6; k++) r(x - 1 + k, y - 17 + k, 24 - k * 2, 1, '#7a4a5a'); r(x + 8, y - 6, 5, 6, i === 2 ? '#ffd56a' : '#3a3a5a'); });
    r(70, 76, 18, 4, '#8a8aa0'); E(79, 74, 6, 3, '#9a9ab4'); r(78, 66, 2, 8, '#9a9ab4'); }
  // Schrift „Saludos desde Campolindo“
  const t = name === 'dorf' ? 'CAMPOLINDO' : 'SALUDOS DESDE CAMPOLINDO', tw = A.textWidth(t); r(W / 2 - tw / 2 - 3, 4, tw + 6, 9, 'rgba(255,255,255,0.75)'); A.drawText(g, t, Math.round(W / 2 - tw / 2), 6, '#b8402e');
  return c.toDataURL();
}
function marke() {
  if (A.PK) return A.PK.marke();
  const c = document.createElement('canvas'); c.width = 22; c.height = 26; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  r(0, 0, 22, 26, '#ffffff'); for (let k = 0; k < 22; k += 3) { g.clearRect(k, 0, 1, 1); g.clearRect(k, 25, 1, 1); } for (let k = 0; k < 26; k += 3) { g.clearRect(0, k, 1, 1); g.clearRect(21, k, 1, 1); }
  r(2, 2, 18, 22, '#e8c86a'); r(3, 14, 16, 9, '#7cc35a'); A.ell(g, 11, 9, 4, 4, '#fff2b0'); r(6, 12, 9, 4, '#6e3e22'); r(5, 9, 3, 4, '#6e3e22'); r(6, 16, 1, 3, '#4a2814'); r(13, 16, 1, 3, '#4a2814'); A.drawText(g, '25', 13, 3, '#b8402e');
  return c.toDataURL();
}
function siegel() {
  const c = document.createElement('canvas'); c.width = 24; c.height = 24; const g = c.getContext('2d'); A.ell(g, 12, 13, 10, 10, '#9a7a1a'); A.ell(g, 12, 12, 9, 9, '#e9b941');
  g.fillStyle = '#9a7a1a'; g.fillRect(6, 9, 12, 6); g.fillRect(8, 15, 8, 3); g.fillStyle = '#fff0a8'; g.fillRect(3, 5, 4, 2); g.fillRect(17, 5, 4, 2); g.fillRect(4, 7, 3, 2); g.fillRect(17, 7, 3, 2);
  g.fillStyle = '#c8243a'; g.fillRect(11, 17, 2, 2); return c.toDataURL();
}
// kleine Bilder der Dokumente für die Mappe (64 × 40)
function dokMini(art) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  r(0, 0, 64, 40, '#e8e0cc');
  if (art === 'akte') { r(12, 6, 40, 30, '#9aa0aa'); r(14, 4, 14, 4, '#9aa0aa'); r(14, 9, 36, 25, '#d9d6cc'); for (let y = 14; y < 32; y += 4) r(18, y, 28, 1, '#9a9ea7'); r(30, 10, 18, 5, '#b8402e'); r(31, 11, 16, 3, '#d9d6cc'); }
  if (art === 'notiz') { r(16, 4, 32, 32, '#6e4425'); r(18, 5, 29, 30, '#fffdf4'); for (let y = 9; y < 34; y += 4) r(20, y, 25, 1, '#bcd6ec'); r(22, 6, 1, 28, '#e8a0a0'); for (let y = 6; y < 34; y += 4) r(15, y, 3, 2, '#8a8f98'); }
  if (art === 'weisung') { r(14, 3, 36, 34, '#efe9da'); for (let y = 8; y < 22; y += 4) r(18, y, 28, 1, '#9a9ea7'); const i = new Image(); i.src = siegel(); g.drawImage(i, 26, 20, 14, 14); A.ell(g, 33, 27, 6, 6, '#e9b941'); r(29, 24, 8, 3, '#9a7a1a'); r(27, 21, 3, 2, '#fff0a8'); r(36, 21, 3, 2, '#fff0a8'); }
  if (art === 'rose') { r(0, 0, 64, 40, '#2a2430'); for (let k = 0; k < 26; k++) r(18 + k, 26 - Math.round(k * 0.2), 1, 1, '#3f8f3c'); A.ell(g, 46, 19, 6, 5, '#a81c30'); A.ell(g, 45, 18, 4, 3, '#c8243a'); r(44, 16, 2, 2, '#ff6a7a'); }
  if (A.dokMini80 && A.dokMini80[art]) A.dokMini80[art](r, g);   // 8.0: Kinokarte, Einladung, Zettel
  return c.toDataURL();
}
function maskeBild() { if (A.PK && A.u3Maske) { const u = A.PK.kritzelMaske(); if (u) return u; } const c = document.createElement('canvas'); c.width = 16; c.height = 28; const g = c.getContext('2d'); if (A.u3Maske) g.drawImage(A.u3Maske(), 0, 0, 16, 28, 0, 0, 16, 28); return c.toDataURL(); }

/* ---------- Oberfläche: Karte, Dokument, Mappe, Frage ---------- */
let ov = null;
const html = s => LX.richText ? LX.richText(s) : esc(s);
const verblasst = s => html(s).replace(/~([^~]+)~/g, '<span class="sy-blass">$1</span>').replace(/##([^#]+)##/g, (m, a) => `<span class="sy-weg">${a}</span>`);
function overlay() {
  if (ov) return ov;
  ov = document.createElement('div'); ov.className = 'overlay sy-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog');
  ov.innerHTML = '<div class="sy-buehne"></div><div class="sy-knoepfe"></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-sy]'); if (!b) return; e.stopPropagation(); if (LX.Audio && LX.Audio.klick) try { LX.Audio.klick(); } catch (x) {} S._aktion(b.dataset.sy, b); });
  document.addEventListener('keydown', e => { if (!S.offen) return; if (e.key === 'Escape' || e.key === 'Enter' || e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); S._aktion(e.key === 'Escape' ? 'zu' : (S._enter || 'zu')); } }, true);
  return ov;
}
S.offen = false;
S._zeigen = (inhalt, knoepfe, enter, fertig) => {
  const o = overlay(); o.querySelector('.sy-buehne').innerHTML = inhalt; o.querySelector('.sy-knoepfe').innerHTML = knoepfe.map(([a, t, p]) => `<button class="btn${p ? ' primary' : ''}" data-sy="${a}">${esc(t)}</button>`).join('');
  o.hidden = false; S.offen = true; S._enter = enter; S._fertig = fertig; if (LX.UI && LX.UI.el && LX.UI.el.hint) LX.UI.el.hint.hidden = true;
  requestAnimationFrame(() => o.classList.add('sy-auf'));
};
S._zu = () => { if (!ov) return; ov.classList.remove('sy-auf'); ov.hidden = true; S.offen = false; const f = S._fertig; S._fertig = null; if (f) setTimeout(f, 60); };
S._aktion = (a, b) => {
  if (a === 'zu') { S._zu(); return; }
  if (a === 'drehen') { const k = ov.querySelector('.sy-karte'); if (k) k.classList.toggle('sy-hinten'); return; }
  if (a === 'mappe') { S._zu(); setTimeout(() => S.mappe(), 80); return; }
  if (a.indexOf('k:') === 0) { S.karte(a.slice(2), null, true); return; }
  if (a.indexOf('d:') === 0) { S.dokument(a.slice(2), null, true); return; }
  if (a.indexOf('w:') === 0) { const f = S._wahl; S._wahl = null; S._zu(); if (f) setTimeout(() => f(a.slice(2)), 80); }
};
// Postkarte: Vorderseite (Motiv) und Rückseite (Text, Briefmarke, Stempel, Adresse); antippen = umdrehen
S.karte = function (id, fertig, ausMappe) {
  const K = KARTEN[id]; if (!K) { if (fertig) fertig(); return; }
  const ring = K.ring || (K.leer ? 'CAMPO\u00b7LINDO\u00b7 CORREOS \u00b7' : 'CAMPOLINDO \u00b7 CORREOS \u00b7 CAMPOLINDO \u00b7'), sid = 'sy-ring-' + id;
  const stempel = `<div class="sy-poststempel${K.leer ? ' sy-poststempel-leer' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${sid}" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"/></defs><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" stroke-width="1.2"/><text font-size="9.5" letter-spacing="1.6" fill="currentColor"><textPath href="#${sid}" startOffset="0">${ring}</textPath></text></svg><span>${verblasst(tx(K.datum))}</span><i class="sy-wellen"></i></div>`;
  const rueck = `<div class="sy-luftrand"></div><div class="sy-kopf"><b>TARJETA POSTAL</b><small>CORREO A\u00c9REO \u00b7 PAR AVION</small></div>
    <div class="sy-text${K.leer ? ' sy-leer' : ''}">${K.text.map(t => `<p>${verblasst(tx(t))}</p>`).join('')}<p class="sy-gruss">${verblasst(tx(K.gruss))}</p>${K.maske ? `<img class="sy-maske" src="${maskeBild()}" alt="Zeichnung einer Maske mit H\u00f6rnern">` : ''}</div>
    <div class="sy-rechts"><div class="sy-marken"><img class="sy-marke" src="${marke()}" alt="">${stempel}</div>
    <div class="sy-adresse"><span class="sy-para">Para:</span><b>${esc(tx('{name}'))}</b><span>Casa de ${esc(tx('{name}'))}</span><span>Calle del Sol</span><span>Villapalabra</span></div></div>`;
  S._zeigen(`<div class="sy-titel">${esc(tx(K.titel))}</div><div class="sy-karte sy-k-${id}" data-sy="drehen" title="${T.umdrehen}"><div class="sy-seite sy-vorn"><img src="${motiv(K.motiv)}" alt="${esc(tx(K.titel))}"><i class="sy-glanz"></i></div><div class="sy-seite sy-hinten-s">${rueck}</div></div><div class="sy-tipp">Tippe auf die Karte, um sie umzudrehen.</div>`,
    [['drehen', T.umdrehen], ausMappe ? ['mappe', 'Zur Mappe'] : null, ['zu', T.schliessen, true]].filter(Boolean), 'zu', fertig);
  if (!ausMappe) setTimeout(() => { const k = ov.querySelector('.sy-karte'); if (k && !k.classList.contains('sy-hinten')) k.classList.add('sy-hinten'); }, 2100);
};
S.dokument = function (id, fertig, ausMappe) {
  const D = DOKS[id]; if (!D) { if (fertig) fertig(); return; }
  let inhalt = '';
  if (D.art === 'akte') inhalt = `<div class="sy-akte"><div class="sy-reiter">P-17/C</div><div class="sy-stempel">VERTRAULICH</div>
    <dl><dt>Vorgang</dt><dd>Wortgewandte Personen · Erfassung</dd><dt>Betreff</dt><dd><b>${esc(tx('{zw}'))}</b></dd>
    <dt>Merkmale</dt><dd>Findet Wörter, die andere verlieren. Außergewöhnlich.</dd><dt>Vermerk</dt><dd>Der Jefe wünscht persönliche Abholung.</dd>
    <dt>Ort</dt><dd>C<span class="sy-riss">█ █ █ █</span> <i>(abgerissen)</i></dd></dl><img class="sy-siegel" src="${siegel()}" alt=""></div>`;
  else if (D.art === 'notiz') { const W = ['amigo', 'hola', 'casa', 'parque', 'música', 'siempre', 'aquí', 'genial', 'merienda', 'lugar favorito'];
    inhalt = `<div class="sy-heft"><h3>${esc(tx('Wörter, die ich nie verlieren will – {zw}'))}</h3><ul>${W.map((w, i) => `<li style="animation-delay:${1.2 + i * 0.55}s" lang="es">${esc(w)}</li>`).join('')}</ul>
      <p class="sy-hand">${html(tx('Falls die grauen Männer kommen: Ich lasse dir Spuren da, {name}. Wörter, die nur du findest. Folge den Tieren.'))}</p></div>`; }
  else if (D.art === 'weisung') inhalt = `<div class="sy-akte sy-weisung"><div class="sy-stempel">DIENSTANWEISUNG</div><img class="sy-siegel gross" src="${siegel()}" alt="Siegel mit goldenen Hörnern">
    <p>An: Inspektor Polilla, Abteilung Familienangelegenheiten</p><p>${esc(tx('Objekt „{zw}“ ist nicht länger auf dem Land zu verwahren.'))}</p>
    <p>Überführung am <b>${esc('Día de las puertas abiertas')}</b> in das <b>Colegio Pablo Picasso</b>. Unauffällig. Zwischen den Besuchern.</p><p class="sy-unterschrift">– J.</p><p class="sy-rose">❀ Es riecht nach Rosen.</p></div>`;
  else if (D.art === 'rose') inhalt = `<div class="sy-akte sy-rosenkarte"><p>${html(tx(T.rose[0]))}</p><p>${html(tx(T.rose[1]))}</p><img class="sy-maske" src="${maskeBild()}" alt=""><p class="sy-hand">${html(tx(T.maske))}</p></div>`;
  S._zeigen(`<div class="sy-titel">${esc(tx(D.titel))}</div>${inhalt}`, [ausMappe ? ['mappe', 'Zur Mappe'] : null, ['zu', T.schliessen, true]].filter(Boolean), 'zu', fertig);
};
// Sammelmappe
S.mappe = function () {
  const ks = Object.keys(KARTEN).filter(k => hat('karten', k) && !KARTEN[k].spanien), es = Object.keys(KARTEN).filter(k => KARTEN[k].spanien), ds = Object.keys(DOKS).filter(k => hat('dokumente', k));
  const eintrag = (a, id, titel, bild) => `<button class="sy-eintrag sy-e-${a}" data-sy="${a}:${id}"><span class="sy-mini${bild ? '' : ' sy-mini-dok'}">${bild ? `<img src="${bild}" alt="">` : '✉'}</span><span>${esc(tx(titel))}</span></button>`;
  const liste = ks.map(k => eintrag('k', k, KARTEN[k].titel, motiv(KARTEN[k].motiv))).concat(ds.map(d => eintrag('d', d, DOKS[d].titel, dokMini(DOKS[d].art)))).join('');
  S._zeigen(`<div class="sy-titel">${esc(T.mappe)}</div><div class="sy-mappe">${liste || `<p class="sy-leer-t">${esc(T.mappeLeer)}</p>`}</div>` + (es.length ? `<div class="sy-titel sy-zwei">Postkarten aus Spanien · ${es.filter(k => hat('karten', k)).length} von ${es.length}</div><div class="sy-mappe sy-spanien">${es.map(k => hat('karten', k) ? eintrag('k', k, KARTEN[k].kurz, motiv(KARTEN[k].motiv)) : `<span class="sy-eintrag sy-fehlt"><span class="sy-mini">?</span><span>Wortnetz meistern</span></span>`).join('')}</div>` : ''), [['zu', T.schliessen, true]], 'zu');
};
// Frage mit zwei Antworten (Zug)
S.wahl = function (frage, ja, nein, cb) { S._wahl = cb; S._zeigen(`<div class="sy-frage">${html(tx(frage))}</div>`, [['w:nein', nein], ['w:ja', ja, true]], 'w:ja', null); };

/* ---------- Menü-Knopf ---------- */
function menuKnopf() {
  const m = document.querySelector('#menu .panel'); if (!m || m.querySelector('[data-act="story"]')) return;
  const b = document.createElement('button'); b.className = 'btn'; b.dataset.act = 'story'; b.textContent = T.mappe;
  const nach = m.querySelector('[data-act="auftraege"]'); if (nach && nach.nextSibling) m.insertBefore(b, nach.nextSibling); else m.appendChild(b);
}
if (LX.UI && !AUS) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', menuKnopf); else menuKnopf();
  const ma = LX.UI.menuAct; LX.UI.menuAct = function (a) { if (a === 'story') { this.closeMenu(); setTimeout(() => S.mappe(), 60); return; } return ma.apply(this, arguments); };
  const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || S.offen || !!(LX.Zug && LX.Zug.laeuft); };
}

/* ---------- Gegenstand-Bilder für Fahrkarte, Rose, Familienfoto ---------- */
if (A && A.itemIcon) { const ic0 = A.itemIcon; A.itemIcon = function (id) {
  if (!/^b_(billete|rosa|foto)$/.test(id)) return ic0.apply(this, arguments);
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (id === 'b_billete') { r(1, 4, 14, 9, '#f2e2b8'); r(1, 4, 14, 2, '#c8432e'); r(3, 8, 6, 1, '#8a8f98'); r(3, 10, 8, 1, '#8a8f98'); for (let y = 4; y < 13; y += 2) r(11, y, 1, 1, '#c8b48e'); r(12, 8, 2, 3, '#2d63b3'); }
  if (id === 'b_rosa') { r(7, 6, 1, 9, '#3f8f3c'); r(5, 10, 2, 1, '#5fae4c'); r(8, 12, 2, 1, '#5fae4c'); A.ell(g, 7.5, 4.5, 3.5, 3.5, '#c8243a'); r(6, 3, 2, 2, '#ff6a7a'); r(8, 5, 1, 1, '#8a1a28'); }
  if (id === 'b_foto') { r(1, 2, 14, 12, '#c9a03a'); r(2, 3, 12, 10, '#bfe6f8'); r(2, 9, 12, 4, '#7cc35a'); r(9, 6, 4, 4, '#b8402e'); A.ell(g, 5, 7, 1.6, 1.6, '#a8714c'); A.ell(g, 7.5, 7, 1.6, 1.6, '#c98d63'); }
  return c; }; }

/* ---------- Kleine Klänge (Web Audio, nur wenn Geräusche an) ---------- */
S.klang = function (art) { sicher('Klang', () => {
  const Au = LX.Audio; if (!Au || !Au.ctx || (Au.sfxAn && !Au.sfxAn())) return; const ctx = Au.ctx, t = ctx.currentTime, g = ctx.createGain(); g.connect(ctx.destination);
  if (art === 'bellen') { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); o.start(t); o.stop(t + 0.15); }
  if (art === 'papier') { const b = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2) * (0.5 + 0.5 * Math.sin(i / 90)); const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; s.connect(f); f.connect(g); g.gain.value = 0.08; s.start(t); }
  if (art === 'post') { [880, 1175].forEach((fq, i) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o.frequency.value = fq; gg.gain.setValueAtTime(0.0001, t + i * 0.12); gg.gain.exponentialRampToValueAtTime(0.05, t + i * 0.12 + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.3); o.connect(gg); gg.connect(ctx.destination); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.32); }); }
}); };

/* ---------- Fortschritt ---------- */
const woerterDer = eid => { const netze = new Set(); LS().abschnitteDerEinheit(eid).forEach(a => (a.wortnetze || []).forEach(n => netze.add(n))); return [...netze].flatMap(n => LS().woerterImNetz(n).map(w => w.id)); };
S.anteil = eid => { const ids = woerterDer(eid); return ids.length ? LX.Sammlung.countIn(ids) / ids.length : 0; };
const flag = f => !!(SP() && SP().daten && SP().flag(f)), setFlag = f => SP().setFlag(f, true);
const aktiv = () => LX.Game && LX.Game.active;
const frei = () => LX.UI && LX.UI.screen === 'game' && !LX.UI.isBlocking() && !(LX.Battle && LX.Battle.active) && aktiv() && !aktiv().cutscene && !aktiv().transitioning && !!aktiv().player;
const u2an = () => LX.U2 && LX.U2.an(), u3an = () => LX.U3 && LX.U3.an();

/* ---------- Post bringen ---------- */
S.post = function (id, danach) {
  const Z = T.post[id] || [], z = Z.map(t => ({ name: T.elena.name, look: T.elena.look, text: tx(t) }));
  S.klang('post');
  LX.UI.openTalk(z, { onClose: () => { ablegen('karten', id); S.karte(id, () => { if (danach) danach(); else LX.UI.toast(T.karteNeu, 4200); }); } });
};
S.dokNeu = function (id, danach) { ablegen('dokumente', id); S.klang('papier'); S.dokument(id, () => { LX.UI.toast(tx(T.dokNeu, { titel: tx(DOKS[id].titel) }), 4200); if (danach) danach(); }); };

/* ---------- Ablauf: Zeitgeber prüft, ob ein Story-Moment fällig ist ---------- */
let pause = 0;
const MOMENTE = [
  { id: 'k1', wenn: () => flag('tutorialFertig') && !hat('karten', 'k1') && S.anteil('b1_u1') >= 0.12, tun: () => S.post('k1') },
  { id: 'k2', wenn: () => hat('karten', 'k1') && !hat('karten', 'k2') && S.anteil('b1_u1') >= 0.5, tun: () => S.post('k2') },
  { id: 'akte', wenn: () => u2an() && flag('passierscheinFertig') && !hat('dokumente', 'akte') && aktiv().gebietId === 'casa_calle', tun: () => S.akte() },
  { id: 'k3', wenn: () => u3an() && hat('karten', 'k2') && !hat('karten', 'k3') && S.anteil('b1_u2') >= ((LX.U3.cfg().zugangAnteil) || 0.8), tun: () => S.post('k3', () => S.abreise()) },
  { id: 'reise', wenn: () => u3an() && LX.U3.offenAdresse && !flag('u3Reise'), tun: () => { setFlag('u3Reise'); if (!SP().daten.inventar || !SP().daten.inventar.b_billete) LX.Inventar.dazu('b_billete', 1); } },
  { id: 'finale', wenn: () => u3an() && flag('u3BossFertig') && !flag('u3Finale') && aktiv().roomId === 'u3_casa', tun: () => S.finale() }
];
function tick() {
  if (AUS || !SP() || !SP().daten) return;
  if (Date.now() < pause || !frei()) return;
  sicher('Ablauf', () => { const m = MOMENTE.find(x => sicher('Bedingung ' + x.id, () => x.wenn(), false)); if (m) { pause = Date.now() + 20000; m.tun(); } });
  sicher('Scheune', () => S.scheuneTick());
}
setInterval(tick, 1000);

/* ---------- Unidad 1/2: Akte, Notizheft, Stempel, Abreise ---------- */
S.akte = function () { LX.UI.openDialog('', T.akteVor.map(t => tx(t)), () => S.dokNeu('akte', () => LX.UI.openDialog('', T.akteNach.map(t => tx(t)), null))); };
S.objekt = function (id, scene, it, done) {
  if (id === 'notizheft') { done(); const neu = !hat('dokumente', 'notizheft'); if (neu) { setFlag('notizheftGesehen'); S.dokNeu('notizheft'); } else S.dokument('notizheft'); return; }
  done();
};
S.abreise = function () {
  const z = T.inma.map(t => ({ name: 'Inma', look: 'u2inma', text: tx(t) }));
  if (LX.Art.U2_LOOKS && LX.Art.U2_LOOKS.u2inma && !LX.Art.LOOKS.u2inma) LX.Art.LOOKS.u2inma = LX.Art.U2_LOOKS.u2inma;
  LX.UI.openTalk(z, { onClose: () => { setFlag('u3Reise'); LX.Inventar.finden('b_billete', 'Fahrkarte', () => { LX.UI.toast(T.reiseToast, 6000); const w = LX.Game && LX.Game.world; if (w && LX.U3) LX.U3.weltAuf(w); }); } });
};
// Notizheft-Rucksack im Zimmer der Casa (Unidad 2) eintragen
(function () { const C = LX.Content; if (AUS || !C || !C.rooms || !C.rooms.casa_habitacion) return;
  C.rooms.casa_habitacion.objects.push({ k: 'rucksack', x: 5.4, y: 10.8, story: 'notizheft', storyAct: 'Öffnen', talk: { name: 'Rucksack von {zw}', at: [5.4, 11.35], r: 18, bubble: [5.4, 9.4], pages: ['Der Schulrucksack von {zw}.'] } });
})();
// Stempel: nach dem Gespräch mit Andrés (Arbeitszimmer), sobald der Passierschein da ist
const MS = LX.Szenen && LX.Szenen.MapScene;
if (MS && !AUS) {
  const sd = MS.prototype.startDialog;
  MS.prototype.startDialog = function (it, done) {
    const scene = this;
    return sd.call(this, it, function () { if (done) done.apply(this, arguments);
      sicher('Stempel', () => { if (it && it.dialog === 'dlg_u2_andres' && flag('passierscheinFertig') && !flag('stempelGesehen') && u3an()) { setFlag('stempelGesehen');
        setTimeout(() => LX.UI.openTalk(T.stempel.map(([w, t]) => w === 'erzaehler' ? { name: '', look: null, text: tx(t) } : { name: 'Andrés', look: 'u2andres', text: tx(t) }), {}), 250); } }); });
  };
}

/* ---------- Unidad 3: Bereiche ---------- */
S.bereich = function (scene, def) {
  const id = scene.gebietId || scene.roomId;
  if (id === 'u3_pueblo' && !flag('u3CaneloFertig') && flag('u3Angekommen')) S.fuehrungPueblo(scene);
  if (id === 'u3_granja') { if (!flag('u3CaneloFertig')) S.fuehrungGranja(scene); else S.spurenhund(scene); }
  if (id === 'u3_casa' && !flag('u3AnkunftFertig')) { scene.cutscene = true; scene.time.delayedCall(700, () => scene.talkScene('dlg_u3_ankunft_reme', () => { scene.cutscene = false; setFlag('u3AnkunftFertig'); setFlag('u3CaneloFertig'); if (scene.updateQuestIcons) scene.updateQuestIcons(); })); }
};
// Canelo führt: Punkte in Kacheln; er wartet bellend, bis die Figur nah ist
S.fuehren = function (scene, punkte, fertig) {
  const h = scene.canelo; if (!h) { if (fertig) fertig(); return; } let i = 0, warte = 0;
  const weiter = () => { if (i >= punkte.length) { if (fertig) fertig(); return; } const [x, y] = punkte[i++]; h.geheZu(x * 16, y * 16, () => { warte = 1; }); };
  const upd = () => { if (!h.s.active || !warte) return; const p = scene.player; if (!p) return; warte += 1;
    if (Math.hypot(p.x - h.s.x, p.y - h.s.y) < 46) { warte = 0; weiter(); } else if (warte % 150 === 2) h.bellen(2); };
  scene.events.on('update', upd); scene.events.once('shutdown', () => scene.events.off('update', upd)); weiter();
};
S.fuehrungPueblo = function (scene) {
  const p = scene.player, h = LX.Tiere.canelo(scene, 26, 6.4); h.s.x = (p ? p.x : 288) + 120; h.s.y = p ? p.y : 102;
  if (!flag('u3CaneloGesehen')) { scene.cutscene = true; h.geheZu(p.x + 22, p.y, () => { h.bellen(3); scene.time.delayedCall(500, () => scene.talkScene('dlg_u3_ankunft_canelo', () => { scene.cutscene = false; setFlag('u3CaneloGesehen'); S.fuehren(scene, [[18.6, 10.6], [24.6, 14.8], [31, 15.4], [38.6, 15.4]]); })); }); }
  else S.fuehren(scene, [[18.6, 10.6], [24.6, 14.8], [31, 15.4], [38.6, 15.4]]);
};
S.fuehrungGranja = function (scene) {
  const h = scene.canelo; if (!h) return; h.s.setPosition(5 * 16, 22.4 * 16);
  S.fuehren(scene, [[9, 21.6], [12.6, 17.4], [14.6, 13.2]], () => { h.bellen(3); scene.emote(h.s, 'herz', 1200); });
};
// Spuren-Auftrag: Canelo läuft zur nächsten Spur draußen; die Kätzchen-Spur liegt im Haus → er wartet an der Tür
const SPUREN = [['u3_spur_caballo', 34.4, 23.6], ['u3_spur_gallina', 25.5, 11.8], ['u3_spur_conejo', 5.6, 17.6], ['u3_spur_conejillo', 8.6, 20.4], ['u3_spur_gatito', 14.6, 13.2]];
S.spurenhund = function (scene) {
  const h = scene.canelo; if (!h) return; let ziel = null, t = 0;
  const upd = (time, dt) => { t += dt || 16; if (t < 1200) return; t = 0; if (!h.s.active) return;
    const Q = LX.Quests, an = Q && Q.status('q3_spuren') === 'aktiv';
    const z = an ? SPUREN.find(s => !flag(s[0])) : null, x = z ? z[1] * 16 : h.heim.x, y = z ? z[2] * 16 : h.heim.y;
    if (!ziel || ziel.x !== x || ziel.y !== y) { ziel = { x, y }; h.geheZu(x, y); return; }
    const p = scene.player; if (z && p && h.st !== 'skript' && Math.hypot(p.x - h.s.x, p.y - h.s.y) > 70 && Math.random() < 0.5) h.bellen(2); };
  scene.events.on('update', upd); scene.events.once('shutdown', () => scene.events.off('update', upd));
};
// Fotowand: leerer Rahmen → blasses Gesicht (Familie erinnert sich) → Foto (Bild von Alba fertig)
S.fotowand = function (scene, F) {
  const x = Math.round(F.x * 16) - 40 + 68 + 4.5, y = 6 + 30 + 5.5, Q = LX.Quests;
  const stufe = () => Q && Q.status('q3_retrato') === 'erledigt' ? 2 : Q && Q.status('q3_familia') === 'erledigt' ? 1 : 0;
  const k = 'u3-zwbild'; if (!scene.textures.exists(k)) { const c = document.createElement('canvas'); c.width = c.height = 16; LX.Art.portrait(c, zwSofia() ? 'sofia' : 'pedro'); scene.textures.addCanvas(k, c); }
  const img = scene.add.image(Math.round(x), Math.round(y), k).setDepth(3).setScale(0.5);
  const it = { name: 'Leerer Rahmen', act: 'Ansehen', x: Math.round(x), y: 4.6 * 16, r: 22, bx: Math.round(x), by: y - 10, onUse: (t, done) => { const s = stufe(); LX.UI.openDialog(s ? 'Foto von {zw}' : 'Leerer Rahmen', (s === 2 ? T.rahmenVoll : s === 1 ? T.rahmenHalb : T.rahmenLeer).map(q => tx(q)), done); } };
  scene.interactables.push(it);
  const upd = () => { const s = stufe(); img.setVisible(s > 0).setAlpha(s === 2 ? 1 : 0.35); if (s === 1) img.setTint(0xd8d0c0); else img.clearTint(); };
  upd(); const u0 = scene.updateQuestIcons; scene.updateQuestIcons = function () { if (u0) u0.apply(this, arguments); upd(); };
};

/* ---------- Scheune: Inspektor Polilla ---------- */
S.scheuneVorbereiten = function (scene) {
  const n = (scene.npcs || []).find(x => x.def.id === 'npc_polilla'); if (!n) return;
  if (flag('u3BossFertig')) { n.sprite.destroy(); if (n.shadow) n.shadow.destroy(); if (n.krone) n.krone.destroy(); scene.interactables = scene.interactables.filter(i => i.npc !== n); scene.npcs = scene.npcs.filter(x => x !== n); return; }
  const it = scene.interactables.find(i => i.npc === n); if (!it) return; const alt = it.onUse;
  it.onUse = (t, done) => { if (!flag('u3BossVor')) { done(); scene.talkScene('dlg_u3_boss_vor', () => { setFlag('u3BossVor'); alt(t, () => {}); }); return; } alt(t, done); };
  scene.u3Boss = n;
};
S.scheuneTick = function () {
  const sc = aktiv(); if (!sc || sc.roomId !== 'u3_granero' || !sc.u3Boss || flag('u3BossFertig') || !frei()) return;
  const t = (SP().daten.trainer || {}).npc_polilla; if (!t || !t.siege) return;
  setFlag('u3BossFertig'); sc.cutscene = true; const n = sc.u3Boss;
  sc.talkScene('dlg_u3_boss_nach', () => {
    sc.tweens.add({ targets: [n.sprite], y: n.sprite.y - 40, alpha: 0, duration: 900, ease: 'Quad.easeIn', onComplete: () => { n.sprite.setVisible(false); if (n.shadow) n.shadow.setVisible(false); if (n.krone) n.krone.setVisible(false); sc.interactables = sc.interactables.filter(i => i.npc !== n); } });
    sc.time.delayedCall(1100, () => S.dokNeu('weisung', () => { sc.cutscene = false; LX.UI.toast(tx('Geh zurück zu Abuela in die Wohnküche.'), 5000); }));
  });
};
S.finale = function () {
  const sc = aktiv(); sc.cutscene = true;
  sc.talkScene('dlg_u3_finale_reme', () => { setFlag('u3Finale'); LX.Inventar.finden('b_foto', 'Familienfoto', () => { sc.cutscene = false; LX.UI.openDialog('', T.ende.map(t => tx(t)), null); }); });
};
// Trainer-Texte für den Boss (Teamkampf)
if (LX.Content) LX.Content.trainerTeam = Object.assign(LX.Content.trainerTeam || {}, { npc_polilla: {
  vor: ['Formular B-7: Widerstand gegen die Abheftung. Bearbeitungszeit: ein Kampf.'], wieder: ['Sie schon wieder. Meine Akten sind neu sortiert. Antreten!'],
  sieg: 'Unerhört. Völlig unerhört. Das gibt einen Vermerk.' } });
})();
