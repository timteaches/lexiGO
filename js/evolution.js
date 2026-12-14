/* =====================================================================
   lexiGÓ 2.4 – Evolution im Vollbild (ersetzt die kleine Animation aus lernen.js, gleiche Schnittstelle)
   LX.Evo.play(art, von, nach, done)
   Ablauf (ms):   0– 700  Auftritt: Bühne dunkelt ab, altes Monster schwebt in der Mitte
                700–2700  Sammeln: Lichtstrahlen drehen sich, Wortfunken strömen von den Rändern ins Monster, es glüht auf
               2700–4700  Wandel: weiße Silhouetten alt/neu wechseln immer schneller, Ringe ziehen sich zusammen, Bild bebt
               4700–5000  Blitz: Bildschirm weiß, Druckwelle, Funken fliegen nach außen
               5000–      Enthüllung: neues Monster in Farbe, Glanzsterne, Konfetti in seinen Farben, Titel, neue Fähigkeit, „Weiter“
   Tippen vor dem Blitz springt zum Blitz. Bei „Bewegung reduzieren“: kurze Überblendung ohne Blitz.
   Zeichnung auf einer kleinen Leinwand (1 Pixel = 1 Monsterpixel), mit image-rendering: pixelated hochskaliert.
   Texte: LX.Content.monsterUi (evoText, evoFertig, evoWeiter) und optional evoNeu, evoStufe (Standard unten).
   ===================================================================== */
(function () {
if (!window.LX || !LX.Evo) return;
const EV = LX.Evo, esc = s => LX.esc(String(s == null ? '' : s));
const tx = (s, o) => LX.Text.with(s || '', o || {});
const TXT = () => Object.assign({ evoNeu: 'Neue Fähigkeit', evoStufe: 'Stufe {n}', evoTippen: 'Tippen zum Überspringen' }, (LX.Content && LX.Content.monsterUi) || {});
const ZEIT = { auftritt: 700, sammeln: 2700, wandel: 4700, blitz: 5000, knopf: 6000 };

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; }
function einfaerben(img, farbe) { const { c, g } = cv(img.width, img.height); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = farbe; g.fillRect(0, 0, c.width, c.height); return c; }
// Leuchtrand: Silhouette in 8 Richtungen um 1 px versetzt
function rand(img, farbe, d) { const s = einfaerben(img, farbe), { c, g } = cv(img.width + 2 * d, img.height + 2 * d);
  for (let dx = -d; dx <= d; dx++) for (let dy = -d; dy <= d; dy++) if (dx || dy) g.drawImage(s, d + dx, d + dy); return c; }
// kräftigste Farben des Monsters (für Funken und Konfetti)
function palette(img) {
  const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, z = {};
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx < 70 || mx - mn < 50) continue; const k = (r >> 5) + ',' + (g >> 5) + ',' + (b >> 5); (z[k] = z[k] || { n: 0, r: 0, g: 0, b: 0 }); z[k].n++; z[k].r += r; z[k].g += g; z[k].b += b; }
  const l = Object.values(z).sort((a, b) => b.n - a.n).slice(0, 5).map(e => `rgb(${e.r / e.n | 0},${e.g / e.n | 0},${e.b / e.n | 0})`);
  return l.length ? l : ['#ffc93c', '#f29b38', '#fff4dc'];
}

EV.play = function (art, von, nach, done) {
  if (LX.Audio && LX.Audio.ereignis) LX.Audio.ereignis('evoStart');   // 2.7: Musik leiser
  const T = TXT(), m = LX.Lernstoff.monster(art) || {}, name = m.name || art;
  const A = LX.Art.monsterBild(art, von, 0, false), B = LX.Art.monsterBild(art, nach, 0, false);
  const weissA = einfaerben(A, '#ffffff'), weissB = einfaerben(B, '#ffffff'), glanz = rand(B, '#ffe28a', 1);
  const farben = palette(B).concat(['#ffe28a', '#ffffff']);
  const reduziert = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- Oberfläche ----------
  const root = document.createElement('div'); root.className = 'evo2'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Evolution');
  root.innerHTML = `<canvas class="evo2-cv"></canvas><div class="evo2-blitz"></div>
    <div class="evo2-kopf"><span class="evo2-band">${esc(tx(T.evoText, { monster: name }))}</span></div>
    <div class="evo2-ende" hidden>
      <div class="evo2-stufe">${[1, 2, 3].slice(0, Math.max(nach, LX.Art.maxStufeBild ? LX.Art.maxStufeBild(art) : 3)).map(n => `<i class="${n <= nach ? 'an' : ''}${n === nach ? ' neu' : ''}"></i>`).join('')}<b>${esc(tx(T.evoStufe, { n: nach }))}</b></div>
      <h2 class="evo2-titel">${esc(tx(T.evoFertig, { monster: name, n: nach }))}</h2>
      <div class="evo2-faeh"></div>
      <button class="btn primary evo2-ok">${esc(T.evoWeiter || 'Weiter')}</button>
    </div>
    <div class="evo2-tipp">${esc(T.evoTippen)}</div>`;
  document.body.appendChild(root);
  // neue Fähigkeit (2.3: LX.Effekte) – nur was auf dieser Stufe dazukommt
  try {
    const FX = LX.Effekte; if (FX) {
      const alt = FX.von(art, von).map(e => JSON.stringify(e)), neu = FX.von(art, nach).filter(e => !alt.includes(JSON.stringify(e))), texte = neu.map(e => FX.beschreibung(e)), TT = (LX.Content.effekte || {}).titel || {};   // beschreibung() legt die Texte (titel) an
      if (neu.length) root.querySelector('.evo2-faeh').innerHTML = `<small>${esc(T.evoNeu)}</small>` + neu.map((e, i) => `<div class="evo2-fh"><i class="st-ic">${FX.ICON[FX.symbol(e.typ)] || ''}</i><span><b>${esc(TT[e.typ] || e.typ)}</b> ${esc(texte[i])}</span></div>`).join('');
    }
  } catch (e) { console.warn('Evolution: Fähigkeit', e); }
  EV.offen = true;

  const leinwand = root.querySelector('.evo2-cv'), g = leinwand.getContext('2d');
  let W = 0, H = 0, P = 1, cw = 0, ch = 0;
  const groesse = () => {
    W = window.innerWidth; H = window.innerHeight; const kurz = Math.min(W, H); root.classList.toggle('seitlich', W / Math.max(1, H) > 1.5 && H < 600);
    P = Math.max(kurz >= 300 ? 2 : 1, Math.floor(kurz * 0.56 / 96));       // Bildpunkt = Monsterpixel
    cw = Math.ceil(W / P); ch = Math.ceil(H / P); leinwand.width = cw; leinwand.height = ch;
    leinwand.style.width = cw * P + 'px'; leinwand.style.height = ch * P + 'px'; g.imageSmoothingEnabled = false;
  };
  groesse(); window.addEventListener('resize', groesse);

  // ---------- Teilchen ----------
  const teile = [], funken = [], konfetti = [], sterne = [];
  const zufall = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
  // flach und breit (Telefon quer): Monster links, Text rechts · hochkant: Monster etwas höher
  const seitlich = () => W / Math.max(1, H) > 1.5 && H < 600, mitte = () => seitlich() ? { x: cw * 0.3, y: ch * 0.5 } : { x: cw / 2, y: ch * (H > W ? 0.38 : 0.43) };
  function neuerFunke() { const c = mitte(), w = Math.random() * Math.PI * 2, r = Math.max(cw, ch) * zufall(0.55, 0.75);
    teile.push({ x: c.x + Math.cos(w) * r, y: c.y + Math.sin(w) * r, w, r, dreh: zufall(1.2, 2.4) * (Math.random() < 0.5 ? -1 : 1), v: zufall(0.18, 0.32), col: pick(farben), s: Math.random() < 0.3 ? 2 : 1 }); }
  function explosion() { const c = mitte(); for (let i = 0; i < 90; i++) { const w = Math.random() * Math.PI * 2, v = zufall(0.08, 0.42);
    funken.push({ x: c.x, y: c.y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 0.05, life: zufall(700, 1500), t: 0, col: pick(farben), s: Math.random() < 0.35 ? 2 : 1 }); } }
  function regen() { if (konfetti.length > 70) return; konfetti.push({ x: zufall(0, cw), y: -4, vy: zufall(0.02, 0.05), vx: zufall(-0.01, 0.01), ph: zufall(0, 6), col: pick(farben), s: Math.random() < 0.5 ? 2 : 1 }); }
  function stern() { const c = mitte(), bw = B.width, bh = B.height; sterne.push({ x: c.x + zufall(-bw * 0.7, bw * 0.7), y: c.y + zufall(-bh * 0.7, bh * 0.6), t: 0, life: zufall(500, 900) }); }

  // ---------- Zeichnen ----------
  const px = (x, y, s, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), s, s); };
  function hintergrund(t, hell) {
    const c = mitte(), gr = g.createRadialGradient(c.x, c.y, 4, c.x, c.y, Math.max(cw, ch) * 0.75);
    gr.addColorStop(0, hell > 0 ? `rgba(${90 + 120 * hell | 0},${70 + 110 * hell | 0},${120 + 60 * hell | 0},1)` : '#3a2a5a');
    gr.addColorStop(0.5, '#1b1530'); gr.addColorStop(1, '#07060c');
    g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
  }
  function strahlen(t, staerke, tempo) {
    if (staerke <= 0) return; const c = mitte(), n = 14, R = Math.max(cw, ch), dreh = t * tempo / 1000;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const a = dreh + i * Math.PI * 2 / n, b = a + Math.PI / n * 0.55;
      g.globalAlpha = staerke * (i % 2 ? 0.10 : 0.18); g.fillStyle = i % 3 ? '#ffe28a' : '#ffffff';
      g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R); g.lineTo(c.x + Math.cos(b) * R, c.y + Math.sin(b) * R); g.closePath(); g.fill(); }
    g.restore();
  }
  function ring(r, col, dicke) { const c = mitte(), n = Math.max(24, Math.round(r * 4)); g.fillStyle = col;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(c.x + Math.cos(a) * r), Math.round(c.y + Math.sin(a) * r * 0.9), dicke, dicke); } }
  function monster(img, dy, sx, sy) { const c = mitte(), w = Math.round(img.width * (sx || 1)), h = Math.round(img.height * (sy || 1));
    g.drawImage(img, Math.round(c.x - w / 2), Math.round(c.y + img.height / 2 - h + (dy || 0)), w, h); }
  function schatten(w, a) { const c = mitte(); g.save(); g.globalAlpha = a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(Math.round(c.x), Math.round(c.y + B.height / 2 + 2), w, Math.max(2, w / 5), 0, 0, Math.PI * 2); g.fill(); g.restore(); }

  // ---------- Ablauf ----------
  const blitzEl = root.querySelector('.evo2-blitz'), kopf = root.querySelector('.evo2-kopf'), ende = root.querySelector('.evo2-ende'), ok = root.querySelector('.evo2-ok'), tipp = root.querySelector('.evo2-tipp');
  let t0 = performance.now(), versatz = reduziert ? ZEIT.blitz : 0, phaseBlitz = false, knopf = false, raf = 0, letzte = t0, fertig = false;
  const springe = () => { if (!phaseBlitz && !fertig) versatz += Math.max(0, ZEIT.wandel - (performance.now() - t0 + versatz)); };
  root.addEventListener('pointerdown', e => { if (e.target.closest('.evo2-ok')) return; springe(); });
  const taste = e => { if (!EV.offen) return; if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (knopf) schliessen(); else springe(); } };   // Monsterbuch darunter bekommt die Taste nicht
  document.addEventListener('keydown', taste, true);

  function schliessen() {
    if (fertig) return; fertig = true; if (LX.Audio && LX.Audio.ereignis) LX.Audio.ereignis('evoEnde');   // 2.7
    cancelAnimationFrame(raf); window.removeEventListener('resize', groesse); document.removeEventListener('keydown', taste, true);
    root.classList.add('zu'); setTimeout(() => { root.remove(); EV.offen = false; if (done) done(); }, 260);
  }
  ok.addEventListener('click', schliessen);

  function bild(now) {
    const t = now - t0 + versatz, dt = Math.min(50, now - letzte); letzte = now;
    const c = mitte(); g.setTransform(1, 0, 0, 1, 0, 0);
    // Beben im Wandel
    let bx = 0, by = 0; if (t > ZEIT.sammeln && t < ZEIT.wandel && !reduziert) { const k = (t - ZEIT.sammeln) / (ZEIT.wandel - ZEIT.sammeln); if (Math.random() < 0.2 + k * 0.6) { bx = Math.round(zufall(-1, 1) * k * 2); by = Math.round(zufall(-1, 1) * k * 2); } }
    g.setTransform(1, 0, 0, 1, bx, by);

    if (t < ZEIT.blitz) {
      // Auftritt, Sammeln, Wandel
      const kSam = Math.max(0, Math.min(1, (t - ZEIT.auftritt) / (ZEIT.sammeln - ZEIT.auftritt))), kWan = Math.max(0, Math.min(1, (t - ZEIT.sammeln) / (ZEIT.wandel - ZEIT.sammeln)));
      hintergrund(t, kWan * 0.5);
      strahlen(t, Math.min(1, kSam * 0.8 + kWan * 0.6), 0.25 + kSam * 0.6 + kWan * 2.2);
      if (t > ZEIT.auftritt && t < ZEIT.wandel - 200) { const n = Math.round(dt * (0.05 + kSam * 0.12 + kWan * 0.2)); for (let i = 0; i < n; i++) neuerFunke(); }
      for (let i = teile.length - 1; i >= 0; i--) { const p = teile[i]; p.r -= p.v * dt * (1 + kWan * 1.5); p.w += p.dreh * dt / 1000;
        if (p.r < 6) { teile.splice(i, 1); continue; } p.x = c.x + Math.cos(p.w) * p.r; p.y = c.y + Math.sin(p.w) * p.r * 0.9; px(p.x, p.y, p.s, p.col); }
      if (kWan > 0) for (let k = 0; k < 3; k++) { const ph = ((t - ZEIT.sammeln) / 700 + k / 3) % 1, r = (1 - ph) * Math.max(cw, ch) * 0.45; if (r > 8) ring(r, `rgba(255,232,150,${0.25 + 0.5 * ph})`, 1); }
      const bob = Math.round(Math.sin(t / 260) * 1.5);
      schatten(Math.round(A.width * 0.32), 0.35);
      if (t < ZEIT.sammeln) {
        const ein = Math.min(1, t / 500); g.globalAlpha = ein; monster(A, bob); g.globalAlpha = 1;
        if (kSam > 0) { g.globalAlpha = kSam * 0.85; monster(weissA, bob); g.globalAlpha = 1; }
      } else {
        // Wechsel alt/neu, immer schneller (Abstand 420 ms → 45 ms)
        const takt = 420 - 375 * Math.pow(kWan, 0.7), n = Math.floor((t - ZEIT.sammeln) / takt), neu = n % 2 === 1;
        const puls = 1 + Math.sin(t / 60) * 0.03 * kWan;
        monster(neu ? weissB : weissA, bob, puls, 2 - puls);
      }
    } else {
      // Blitz → Enthüllung
      if (!phaseBlitz) { phaseBlitz = true; if (LX.Audio && LX.Audio.ereignis) LX.Audio.ereignis('evoBlitz');   // 2.7
        if (!reduziert) { explosion(); blitzEl.classList.add('an'); } kopf.classList.add('weg'); tipp.hidden = true;
        setTimeout(() => { ende.hidden = false; requestAnimationFrame(() => ende.classList.add('an')); }, reduziert ? 0 : 450); }
      const k = Math.min(1, (t - ZEIT.blitz) / 900);
      hintergrund(t, 0.35 + 0.25 * (1 - k));
      strahlen(t, 0.9, 0.18);
      if (!reduziert && t - ZEIT.blitz < 900) { const r = (t - ZEIT.blitz) / 900 * Math.max(cw, ch) * 0.7; ring(r, `rgba(255,255,255,${1 - k})`, 2); ring(r * 0.8, `rgba(255,226,138,${1 - k})`, 1); }
      if (!reduziert && Math.random() < dt * 0.02) regen();
      if (Math.random() < dt * 0.012) stern();
      for (let i = konfetti.length - 1; i >= 0; i--) { const p = konfetti[i]; p.y += p.vy * dt; p.ph += dt / 300; p.x += p.vx * dt + Math.sin(p.ph) * 0.15; if (p.y > ch + 4) { konfetti.splice(i, 1); continue; } px(p.x, p.y, Math.cos(p.ph) > 0 ? p.s : 1, p.col); }
      const bob = Math.round(Math.sin(t / 300) * 1.5), sprung = t - ZEIT.blitz < 500 ? Math.round(-Math.sin((t - ZEIT.blitz) / 500 * Math.PI) * 6) : 0;
      schatten(Math.round(B.width * 0.34), 0.4);
      const cc = mitte(); g.globalAlpha = 0.55 + 0.25 * Math.sin(t / 240); g.drawImage(glanz, Math.round(cc.x - glanz.width / 2), Math.round(cc.y + B.height / 2 - B.height - 1 + bob + sprung)); g.globalAlpha = 1;
      monster(B, bob + sprung);
      if (t - ZEIT.blitz < 260) { g.globalAlpha = 1 - (t - ZEIT.blitz) / 260; monster(weissB, bob + sprung); g.globalAlpha = 1; }
      for (let i = funken.length - 1; i >= 0; i--) { const p = funken[i]; p.t += dt; if (p.t > p.life) { funken.splice(i, 1); continue; } p.vy += 0.00025 * dt; p.x += p.vx * dt; p.y += p.vy * dt; px(p.x, p.y, p.s, p.col); }
      for (let i = sterne.length - 1; i >= 0; i--) { const s = sterne[i]; s.t += dt; if (s.t > s.life) { sterne.splice(i, 1); continue; } const a = Math.sin(s.t / s.life * Math.PI), l = a > 0.6 ? 2 : 1;
        g.fillStyle = '#fffbe0'; g.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); g.globalAlpha = a; g.fillRect(Math.round(s.x) - l, Math.round(s.y), 2 * l + 1, 1); g.fillRect(Math.round(s.x), Math.round(s.y) - l, 1, 2 * l + 1); g.globalAlpha = 1; }
      if (!knopf && t > (reduziert ? ZEIT.blitz + 300 : ZEIT.knopf)) { knopf = true; ok.classList.add('da'); try { ok.focus({ preventScroll: true }); } catch (e) {} }
    }
    raf = requestAnimationFrame(bild);
  }
  raf = requestAnimationFrame(bild);
};
})();
