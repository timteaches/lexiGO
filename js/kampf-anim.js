/* =====================================================================
   LX.AngriffAnim (neu in 1.9.6, Teil B) – Angriffsanimationen im Kampf
   Ablauf (höchstens etwa 1,2 s, per Tippen überspringbar):
     Ausholen (ducken, aufladen, zurück, aufsteigen) → Angriffsbewegung (schnellen, anlauf, sturz, sprung, rammen)
     → Treffer (Blitz am Ziel, Wackeln, Schadenszahl über LX.Battle) → Rückkehr in die Ruhestellung.
   Technik: Zwischenbilder werden aus dem Kampfbild berechnet (Ducken, Strecken, Aufladen, Aufblitzen, Rückstoß,
   Umfallen), Bewegung als Versatz in ganzen Pixeln, Effekte aus Pixelmustern (grafik-kampf.js). Kein Drehen, kein Verwischen.
   DATEN   Profil je Monster im Lernstoff: "angriffAnim": { farbe, mund: [x, y] (Anteile, Blick nach links),
             stufen: [ { ausholen, bewegung, effekt, groesse, schlaege, takte, extra, mini, staerke, glow: [y0, y1] }, … ] }
           Zeiten in lernlogik.darstellung.angriff. Ein neues Monster ohne Profil bekommt den Standard (ducken, schnellen, Funke).
   AUFBAU  plan(…)    reine Funktion: Schlüsselbilder für Angreifer und Ziel, Effekte, Trefferzeit – alles in der Bühne
           stand(…)   Zustand eines Plans zu einer Zeit t (für Abspieler, Tests und Kontaktbögen)
           spiele(…)  Abspieler in Phaser (BattleScene), lazy: Texturen erst beim ersten Angriff einer Art/Stufe
   ===================================================================== */
(function () {
const A = LX.Art;
const STD_WERTE = { ausholenMs: 280, bewegungMs: 220, trefferMs: 220, rueckkehrMs: 220, schlagMs: 170, taktMs: 150, maxMs: 1200, besiegtMs: 650 };
const STD_PROFIL = { farbe: '#ffd23f', mund: [0.15, 0.3], stufen: [{ ausholen: 'ducken', bewegung: 'schnellen', effekt: 'funke', groesse: 1 }] };
const FRAMES = ['base', 'duck', 'streck', 'glow', 'blitz', 'rueck', 'platt1', 'platt2', 'lang'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Profil einer Art und Stufe (Lernstoff "angriffAnim") ---------- */
function profil(art, stufe) {
  let m = null; try { m = LX.Lernstoff && LX.Lernstoff.monster(String(art || '').replace(/_k$/, '')); } catch (e) {}
  const P = Object.assign({}, STD_PROFIL, (m && m.angriffAnim) || {}), st = P.stufen && P.stufen.length ? P.stufen : STD_PROFIL.stufen;
  const S = st[clamp((stufe || 1) - 1, 0, st.length - 1)];
  return Object.assign({ farbe: P.farbe, mund: P.mund || STD_PROFIL.mund, staerke: 0.8 + 0.2 * ((stufe || 1) - 1) }, S);
}

/* ---------- Zwischenbilder (Canvas) aus dem Kampfbild: gleiche Größe, Rand m für Scherung ---------- */
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; }
function mischen(hex, f) { const n = parseInt(String(hex).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => v * f); }
const cache = {};
A.angriffFrames = function (art, stufe, korrupt) {
  const k = [art, stufe, korrupt === 's' ? 's' : korrupt ? 1 : 0].join(':'); if (cache[k]) return cache[k];
  const src = A.monsterBild(art, stufe, 0, false, korrupt), w = src.width, h = src.height, m = Math.ceil(w * 0.1), W = w + 2 * m;
  const d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, P = profil(art, stufe);
  const bild = (fn) => { const { c, g } = cvs(W, h), od = g.createImageData(W, h), o = od.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const q = fn(x, y); if (!q) continue; const [sx, sy, col] = q; if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; const i = (sy * w + sx) * 4; if (d[i + 3] < 10) continue; const j = (y * W + x) * 4;
      if (col) { o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; } else { o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; } o[j + 3] = d[i + 3]; }
    g.putImageData(od, 0, 0); return c; };
  const ruhe = (x, y) => [x - m, y];
  // Ducken: Höhe −10 %, Breite +6 % (Füße bleiben unten)
  const sq = (fy, fx) => (x, y) => { const yy = h - 1 - Math.floor((h - 1 - y) / fy); const xx = Math.floor((x - W / 2) / fx + w / 2); return yy < 0 ? null : [xx, yy]; };
  // Strecken: Oberkörper lehnt nach vorn (links), unten fest
  const scher = (k) => (x, y) => { const t = 1 - y / h; return [x - m + Math.round(k * t * t), y]; };
  const glowY0 = Math.round((P.glow ? P.glow[0] : 0) * h), glowY1 = Math.round((P.glow ? P.glow[1] : 0.55) * h), gc = mischen(P.farbe || '#ffd23f', 1);
  const glow = (x, y) => { const sx = x - m; if (sx < 0 || sx >= w) return null; const i = (y * w + sx) * 4; if (y < glowY0 || y > glowY1 || d[i + 3] < 10) return [sx, y];
    const l = (d[i] + d[i + 1] + d[i + 2]) / 3; if (l < 60) return [sx, y]; return [sx, y, [d[i] * 0.45 + gc[0] * 0.55 + 30, d[i + 1] * 0.45 + gc[1] * 0.55 + 30, d[i + 2] * 0.45 + gc[2] * 0.55 + 20].map(v => Math.min(255, v))]; };
  const weiss = (x, y) => [x - m, y, [255, 255, 255]];
  // 8.2: Strecken nur so weit, wie über dem Kopf Platz ist (vorher war der Kopf großer Monster in diesem Bild abgeschnitten)
  let kopf = 0; such: for (; kopf < h; kopf++) for (let x = 0; x < w; x++) if (d[(kopf * w + x) * 4 + 3] >= 10) break such;
  const hoch = Math.max(1, Math.min(1.1, (h - 1) / Math.max(1, h - kopf)));
  const fr = {
    base: bild(ruhe), duck: bild(sq(0.9, 1.06)), streck: bild(scher(-Math.round(w * 0.09))), glow: bild(glow), blitz: bild(weiss),
    rueck: bild(scher(Math.round(w * 0.07))), platt1: bild(sq(0.78, 1.08)), platt2: bild(sq(0.55, 1.12)), lang: bild(sq(hoch, 0.96))
  };
  return cache[k] = { w: W, h, m, liste: FRAMES.map(n => fr[n]) };
};
// Texturschlüssel des Angriffsstreifens (lazy)
A.angriffKey = function (scene, art, stufe, korrupt) {
  const key = A.kampfKey(art, stufe, korrupt) + '-atk';
  if (!scene.textures.exists(key)) {
    const F = A.angriffFrames(art, stufe, korrupt), { c, g } = cvs(F.w * FRAMES.length, F.h);
    F.liste.forEach((b, i) => g.drawImage(b, i * F.w, 0));
    const t = scene.textures.addCanvas(key, c); FRAMES.forEach((n, i) => t.add(n, 0, i * F.w, 0, F.w, F.h));
  }
  return key;
};

/* ---------- Plan (rein): Schlüsselbilder und Effekte, alles in der Bühne ----------
   o = { profil, stufe, seite ('ally'|'foe'), von:{x,y} Füße, ziel:{x,y} Füße, s, w, h (Bild), zw, zh (Ziel-Bild),
         rand (Scherrand je Seite, Bildpunkte), buehne:{x,y,w,h}, werte, masse(typ, g) → {w,h} (Effektgröße in Bildpunkten),
         miniMasse:{w,h} (kleiner Rabe), monster: true }  */
function plan(o) {
  const V = Object.assign({}, STD_WERTE, o.werte || {}), P = o.profil || profil(null, 1), s = o.s || 1, B = o.buehne;
  const aw = (o.w + 2 * (o.rand || 0)) * s, ah = o.h * s, tw = (o.zw || 80) * s, th = (o.zh || 80) * s;
  const ac = { x: o.von.x, y: o.von.y - ah / 2 }, tc = { x: o.ziel.x, y: o.ziel.y - th / 2 };
  let ux = tc.x - ac.x, uy = tc.y - ac.y; const dist = Math.hypot(ux, uy) || 1; ux /= dist; uy /= dist;
  const face = ux < 0 ? -1 : 1, st = P.staerke || 1;
  const lungeMax = Math.max(0, dist - (o.w * s + (o.zw || 80) * s) * 0.56), L = clamp(lungeMax * 0.82 * Math.min(1, st), 0, lungeMax);
  const keys = [], ziel = [], fx = [];
  const k = (t, dx, dy, f, e) => keys.push({ t: Math.round(t), dx, dy, f: f || 'base', e: e || '' });
  let t = 0; k(0, 0, 0, 'base');
  // --- Ausholen ---
  const A1 = V.ausholenMs, back = Math.round(Math.min(o.w * s * 0.14, 6 * s + 4) * st);
  if (P.ausholen === 'aufladen') { k(A1 * 0.25, -ux * back * 0.5, -uy * back * 0.5, 'duck'); k(A1 * 0.5, -ux * back * 0.5, -uy * back * 0.5, 'glow'); k(A1 * 0.7, -ux * back * 0.5, -uy * back * 0.5, 'base'); k(A1 * 0.85, -ux * back * 0.5, -uy * back * 0.5, 'glow'); }
  else if (P.ausholen === 'zurueck') { k(A1 * 0.35, -ux * back, 0, 'duck'); k(A1 * 0.65, -ux * back * 1.4, -2 * s, 'base'); k(A1 * 0.9, -ux * back * 1.6, 0, 'duck'); }
  else if (P.ausholen === 'aufsteigen') { k(A1 * 0.3, 0, 0, 'duck'); k(A1 * 0.9, -ux * back * 0.6, -Math.round(ah * 0.22 * st), 'streck', 'aus'); }
  else { k(A1 * 0.5, -ux * back * 0.6, -uy * back * 0.3, 'duck'); }
  t = A1; k(t, keys[keys.length - 1].dx, keys[keys.length - 1].dy, keys[keys.length - 1].f);
  // --- Angriffsbewegung bis zum Treffer ---
  const M = V.bewegungMs, lx = ux * L, ly = uy * L, treffer = [];
  const mund = () => { const mx = (P.mund ? P.mund[0] : 0.15), my = (P.mund ? P.mund[1] : 0.3); return { x: o.von.x + face * (0.5 - mx) * o.w * s, y: o.von.y - (1 - my) * ah }; };
  const effektAm = (tt, x, y, typ, g, extra) => fx.push(Object.assign({ typ, g: g || 1, farbe: P.farbe, t0: Math.round(tt), t1: Math.round(tt + V.trefferMs + 80), x0: x, y0: y, x1: x, y1: y, flipX: face > 0 }, extra || {}));
  const zielTreffer = (tt, stark) => { treffer.push(Math.round(tt)); effektAm(tt, tc.x, tc.y, 'blitz', stark ? 2 : 1, { farbe: '#ffe28a', t1: Math.round(tt + 140) }); };
  const bew = P.bewegung || 'schnellen', schlaege = Math.max(1, P.schlaege || 1);
  if (bew === 'rammen') {
    const takte = Math.max(2, P.takte || 2), T = V.taktMs;
    for (let i = 1; i <= takte; i++) { const f = i / takte, tt = t + T * i; k(tt - T * 0.45, lx * (f - 0.25), ly * (f - 0.25), 'duck'); k(tt, lx * f, ly * f, 'streck', 'aus');
      const m0 = mund(); effektAm(tt - T * 0.4, m0.x + lx * (f - 0.2), m0.y + ly * (f - 0.2), P.effekt || 'welle', P.groesse, { x1: tc.x - ux * tw * 0.25, y1: tc.y - uy * th * 0.25, t1: Math.round(tt + T * 0.6) });
      if (i % 2 === 1) effektAm(tt - T * 0.3, ac.x - face * aw * 0.1, ac.y - ah * 0.45, 'note', P.groesse, { x1: ac.x - face * aw * 0.05, y1: ac.y - ah * 0.65, farbe: P.farbe }); }
    t += T * takte; zielTreffer(t, P.groesse >= 2);
  } else if (bew === 'sturz') {
    const y0 = keys[keys.length - 1].dy; k(t + M * 0.15, -ux * back * 0.6, y0 - 2 * s, 'streck'); t += M; k(t, lx, ly, 'streck', 'ein'); zielTreffer(t, true);
  } else if (bew === 'sprung') {
    const peak = -Math.round(ah * 0.24 * st); k(t + M * 0.15, lx * 0.15, ly * 0.15 + peak * 0.6, 'streck', 'aus'); k(t + M * 0.5, lx * 0.55, ly * 0.55 + peak, 'streck'); t += M; k(t, lx, ly, 'duck', 'ein'); zielTreffer(t, true);
  } else if (bew === 'anlauf') {
    k(t + M * 0.3, lx * 0.3, ly * 0.3 - 2 * s, 'base'); k(t + M * 0.6, lx * 0.65, ly * 0.65, 'duck'); t += M; k(t, lx, ly, 'streck', 'ein'); zielTreffer(t, true);
  } else { t += M; k(t, lx, ly, 'streck', 'ein'); zielTreffer(t, true); }
  // Effekt der Art beim ersten Treffer
  const e = P.effekt || 'funke', G = P.groesse || 1, t0 = treffer[0];
  if (e === 'strahl') {
    const m0 = mund(), n = 4 + G * 2;   // Strahl aus Funken, Stück für Stück vom Maul zum Ziel
    for (let i = 0; i < n; i++) { const f = (i + 1) / (n + 1); effektAm(t0 - M * 0.6 + i * (M * 0.6 / n), m0.x + lx + (tc.x - (m0.x + lx)) * f, m0.y + ly + (tc.y - (m0.y + ly)) * f, G >= 2 && i % 2 ? 'sonne' : 'funke', Math.max(1, G - (i % 2)), { t1: Math.round(t0 + V.trefferMs * 0.6) }); }
  } else if (e === 'feder') { for (let i = 0; i < 2 + G; i++) { const sx = (i - (1 + G) / 2) * 7 * s; effektAm(t0 + i * 25, tc.x + sx, tc.y - th * 0.2, 'feder', G, { x1: tc.x + sx * 1.8, y1: tc.y + th * 0.3, t1: Math.round(t0 + V.trefferMs + 200) }); } }
  else if (e !== 'welle') effektAm(t0, tc.x, tc.y, e, G);
  if (P.extra === 'sonne') effektAm(t0 + 60, tc.x, tc.y, 'sonne', 3, { t1: Math.round(t0 + V.trefferMs + 160) });
  if (P.extra === 'stampfen') { [-1, 1].forEach(sd => effektAm(t0, o.von.x + lx + sd * aw * 0.35, o.von.y + ly - 2 * s, 'staub', G, { x1: o.von.x + lx + sd * aw * 0.55, y1: o.von.y + ly - 6 * s, farbe: '#d9c7a0' })); }
  // weitere Schläge (Stufe 2/3): kurz zurück, wieder zu
  for (let i = 1; i < schlaege; i++) { const S2 = V.schlagMs; k(t + S2 * 0.45, lx * 0.6, ly * 0.6, 'duck'); t += S2; k(t, lx, ly, 'streck', 'ein'); zielTreffer(t, true); effektAm(t, tc.x + (i % 2 ? -1 : 1) * tw * 0.08, tc.y - th * 0.05, e === 'strahl' || e === 'feder' || e === 'welle' ? 'funke' : e, G, { flipX: !(face > 0) }); }
  // kleine Raben (Hablarabe Stufe 2/3): stürzen nacheinander von oben auf das Ziel
  const mini = P.extra === 'mini' ? Math.max(1, P.mini || 1) : 0;
  for (let i = 0; i < mini; i++) { const ts = t0 + 60 + i * 130, sx = (i % 2 ? 1 : -1) * tw * 0.35;
    fx.push({ typ: 'mini', g: 1, t0: Math.round(ts - 180), t1: Math.round(ts + 60), x0: tc.x + sx - face * tw * 0.2, y0: B.y + 4, x1: tc.x + sx * 0.2, y1: tc.y - th * 0.1, flipX: face > 0 });
    zielTreffer(ts, false); effektAm(ts, tc.x + sx * 0.2, tc.y, 'feder', 1, { x1: tc.x + sx * 0.6, y1: tc.y + th * 0.3, t1: Math.round(ts + 260) }); }
  // --- Treffer halten, Rückkehr ---
  const tH = t + V.trefferMs * 0.45; k(tH, lx, ly, 'base'); t = Math.max(tH, ...treffer) + 40; k(t, lx, ly, 'base');
  t += V.rueckkehrMs; k(t, 0, 0, 'base', 'aus');
  // --- Reaktion des Ziels bei jedem Treffer: Aufblitzen, Rückstoß, Wackeln ---
  const wack = Math.max(2, Math.round(2 * s));
  treffer.forEach(tt => { ziel.push({ t: tt, dx: 0, f: 'blitz' }, { t: tt + 50, dx: face * wack, f: 'rueck' }, { t: tt + 100, dx: -face * wack, f: 'blitz' }, { t: tt + 150, dx: face * wack, f: 'rueck' }, { t: tt + 200, dx: 0, f: 'base' }); });
  ziel.sort((a, b) => a.t - b.t);
  let dauer = Math.max(t, ziel.length ? ziel[ziel.length - 1].t : 0, ...fx.map(f => f.t1));
  // --- Zeit begrenzen: höchstens maxMs (alles gleichmäßig gestaucht) ---
  if (dauer > V.maxMs) { const f = V.maxMs / dauer; keys.forEach(q => q.t = Math.round(q.t * f)); ziel.forEach(q => q.t = Math.round(q.t * f)); fx.forEach(q => { q.t0 = Math.round(q.t0 * f); q.t1 = Math.round(q.t1 * f); }); treffer.forEach((q, i) => treffer[i] = Math.round(q * f)); dauer = V.maxMs; }
  // --- in die Bühne klemmen: Angreifer (mit Rand), Ziel-Wackeln, Effekte ---
  const kl = (x, y, w, h) => ({ x: clamp(x, B.x + w / 2 + 1, B.x + B.w - w / 2 - 1), y: clamp(y, B.y + h + 1, B.y + B.h - 1) });   // x Mitte, y Unterkante
  keys.forEach(q => { const p = kl(o.von.x + q.dx, o.von.y + q.dy, aw, ah); q.dx = Math.round(p.x - o.von.x); q.dy = Math.round(p.y - o.von.y); });
  const zaw = ((o.zw || 80) + 2 * (o.zrand || 0)) * s;
  ziel.forEach(q => { const p = kl(o.ziel.x + q.dx, o.ziel.y, zaw, th); q.dx = Math.round(p.x - o.ziel.x); });
  const ms = (typ, g) => { const r = typ === 'mini' ? (o.miniMasse || { w: 24, h: 26 }) : (o.masse ? o.masse(typ, g) : { w: 12, h: 12 }); const f = typ === 'mini' ? (o.miniSkala || s) : s; return { w: r.w * f, h: r.h * f }; };
  fx.forEach(q => { const m = ms(q.typ, q.g); q.w = m.w; q.h = m.h; [['x0', 'y0'], ['x1', 'y1']].forEach(([a, b]) => { q[a] = Math.round(clamp(q[a], B.x + m.w / 2 + 1, B.x + B.w - m.w / 2 - 1)); q[b] = Math.round(clamp(q[b], B.y + m.h / 2 + 1, B.y + B.h - m.h / 2 - 1)); }); });
  return { ux, uy, dauer: Math.round(dauer), treffer, schaden: treffer[0] || Math.round(dauer / 2), keys, ziel, fx, face, s, aw, ah, zaw, th, von: o.von, zielPos: o.ziel, buehne: B };
}

/* ---------- Zustand zur Zeit t (Abspieler, Tests, Kontaktbögen) ---------- */
const ease = (e, f) => e === 'aus' ? 1 - (1 - f) * (1 - f) : e === 'ein' ? f * f : f;
function stand(pl, t) {
  const K = pl.keys; let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++;
  const a = K[i], b = K[Math.min(K.length - 1, i + 1)], f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1, ef = ease(b.e, f);
  const ang = { dx: Math.round(a.dx + (b.dx - a.dx) * ef), dy: Math.round(a.dy + (b.dy - a.dy) * ef), f: t >= b.t ? b.f : a.f };
  let z = { dx: 0, f: 'base' }; for (const q of pl.ziel) if (q.t <= t) z = q;
  const fx = pl.fx.filter(q => t >= q.t0 && t <= q.t1).map(q => { const g = clamp((t - q.t0) / Math.max(1, q.t1 - q.t0), 0, 1); return { typ: q.typ, g: q.g, farbe: q.farbe, flipX: q.flipX, x: Math.round(q.x0 + (q.x1 - q.x0) * g), y: Math.round(q.y0 + (q.y1 - q.y0) * g), w: q.w, h: q.h, a: g > 0.7 ? Math.max(0, 1 - (g - 0.7) / 0.3) : 1 }; });
  return { ang, ziel: z, fx };
}
// Hüllen zur Zeit t (Tests): Angreifer-, Ziel- und Effekt-Rechtecke
function huellen(pl, t) {
  const S = stand(pl, t), r = [];
  r.push({ wer: 'angreifer', x: pl.von.x + S.ang.dx - pl.aw / 2, y: pl.von.y + S.ang.dy - pl.ah, w: pl.aw, h: pl.ah });
  r.push({ wer: 'ziel', x: pl.zielPos.x + S.ziel.dx - pl.zaw / 2, y: pl.zielPos.y - pl.th, w: pl.zaw, h: pl.th });
  S.fx.forEach(q => r.push({ wer: 'effekt ' + q.typ, x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h }));
  return r;
}

/* ---------- Besiegt / kampfunfähig (Umfallen + Verblassen in Stufen) ---------- */
function planBesiegt(werte, endAlpha) {
  const V = Object.assign({}, STD_WERTE, werte || {}), T = V.besiegtMs;
  return [{ t: 0, f: 'blitz', a: 1 }, { t: T * 0.12, f: 'rueck', a: 1 }, { t: T * 0.3, f: 'platt1', a: 1 }, { t: T * 0.55, f: 'platt2', a: Math.max(endAlpha, 0.66) }, { t: T * 0.78, f: 'platt2', a: Math.max(endAlpha, 0.33) }, { t: T, f: 'platt2', a: endAlpha }].map(q => Object.assign(q, { t: Math.round(q.t) }));
}

/* ---------- Abspieler (Phaser) ---------- */
function laeuft(scene) { try { return scene && scene.sys && (!scene.sys.isActive || scene.sys.isActive()); } catch (e) { return false; } }
function spiele(scene, o) {
  if (LX.Attacken && LX.Darstellung.an('attacken')) { const h = LX.Darstellung.sicher('Attacken-Engine', () => LX.Attacken.spiele(scene, o), null); if (h) return h; }   // 2.6: neue Attacken (js/attacken*.js), sonst wie 2.5
  const D = LX.Darstellung, V = Object.assign({}, STD_WERTE, (D && D.werte('angriff')) || {});
  const att = o.angreifer, tgt = o.ziel, ai = o.angreiferInfo, ti = o.zielInfo;
  const s = att.scaleX || 1, B = o.buehne;
  let atkKey = null, tgtKey = null, F = null, FT = null;
  if (ai) { atkKey = A.angriffKey(scene, ai.art, ai.stufe, ai.korrupt); F = A.angriffFrames(ai.art, ai.stufe, ai.korrupt); }
  if (ti) { tgtKey = A.angriffKey(scene, ti.art, ti.stufe, ti.korrupt); FT = A.angriffFrames(ti.art, ti.stufe, ti.korrupt); }
  const P = ai ? profil(ai.art, ai.stufe) : Object.assign({}, STD_PROFIL.stufen[0], { farbe: '#ffd23f', mund: [0.3, 0.4], staerke: 0.7 });
  const masse = (typ, g) => { const c = A.effektBild(typ, g, P.farbe); return { w: c.width, h: c.height }; };
  const miniKey = P.extra === 'mini' && ai ? A.weltKey(ai.art, false, 1) : null;
  const pl = plan({ profil: P, stufe: ai ? ai.stufe : 1, von: o.von, ziel: o.zielPos, s, w: F ? F.w - 2 * F.m : (att.width || 32), h: F ? F.h : (att.height || 48), rand: F ? F.m : 0,
    zw: FT ? FT.w - 2 * FT.m : (tgt.width || 32), zh: FT ? FT.h : (tgt.height || 48), zrand: FT ? FT.m : 0, buehne: B, werte: V, masse, miniMasse: { w: 24, h: 26 }, miniSkala: s * 2 });
  const rest = { a: { key: att.texture.key, anim: att.anims && att.anims.currentAnim ? att.anims.currentAnim.key : null }, t: { key: tgt.texture.key, anim: tgt.anims && tgt.anims.currentAnim ? tgt.anims.currentAnim.key : null } };
  if (atkKey) { if (att.anims) att.anims.stop(); att.setTexture(atkKey, 'base'); }
  const mit = (o.mitziehen || []).filter(Boolean).map(e => e.obj ? { obj: e.obj, boden: !!e.boden, x: e.obj.x, y: e.obj.y } : { obj: e, x: e.x, y: e.y });
  const bilder = new Map();   // Effekt-Index → Phaser-Bild
  let t0 = null, hitDone = false, fertig = false, zielAn = false, letzterZiel = null;
  const H = {
    plan: pl,
    tick() {
      if (fertig) return; if (!laeuft(scene)) { H.abbrechen(); return; }
      const now = performance.now(); if (t0 == null) t0 = now; const t = now - t0;
      if (!hitDone && t >= pl.schaden) { hitDone = true; if (o.onHit) D.sicher('Angriff Treffer', o.onHit); }
      if (t >= pl.dauer) { H.ende(); return; }
      H.zeige(t);
    },
    // Zustand zur Zeit t herstellen (auch für Tests und Kontaktbögen)
    zeige(t) {
      const S = stand(pl, t);
      att.setPosition(o.von.x + S.ang.dx, o.von.y + S.ang.dy); if (atkKey) att.setFrame(S.ang.f);
      mit.forEach(m => { let gy = S.ang.dy; if (m.boden) gy = Math.abs(pl.ux) > 0.2 ? Math.round(S.ang.dx * pl.uy / pl.ux) : Math.max(0, S.ang.dy); m.obj.setPosition(m.x + S.ang.dx, m.y + gy); });   // Schatten bleibt am Boden
      if (S.ziel !== letzterZiel && S.ziel.t != null) { letzterZiel = S.ziel;
        if (tgtKey) { if (!zielAn) { zielAn = true; if (tgt.anims) tgt.anims.stop(); tgt.setTexture(tgtKey, 'base'); } tgt.setFrame(S.ziel.f); }
        tgt.setPosition(o.zielPos.x + S.ziel.dx, o.zielPos.y); }
      const sichtbar = new Set();
      pl.fx.forEach((q, i) => { if (t < q.t0 || t > q.t1) return; sichtbar.add(i); let img = bilder.get(i);
        if (!img) { const key = q.typ === 'mini' ? miniKey : A.effektKey(scene, q.typ, q.g, q.farbe); if (!key || !scene.textures.exists(key)) return; img = scene.add.image(q.x0, q.y0, key, q.typ === 'mini' ? 0 : undefined).setDepth(8).setScale(q.typ === 'mini' ? s * 2 : s).setFlipX(!!q.flipX); bilder.set(i, img); }
        const g = clamp((t - q.t0) / Math.max(1, q.t1 - q.t0), 0, 1); img.setPosition(Math.round(q.x0 + (q.x1 - q.x0) * g), Math.round(q.y0 + (q.y1 - q.y0) * g)); img.setAlpha(g > 0.7 ? Math.max(0, 1 - (g - 0.7) / 0.3) : 1); });
      bilder.forEach((img, i) => { if (!sichtbar.has(i)) { img.destroy(); bilder.delete(i); } });
    },
    ende() {
      if (fertig) return; fertig = true;
      if (!hitDone) { hitDone = true; if (o.onHit) D.sicher('Angriff Treffer', o.onHit); }
      bilder.forEach(img => { try { img.destroy(); } catch (e) {} }); bilder.clear();
      try {
        att.setPosition(o.von.x, o.von.y); mit.forEach(m => m.obj.setPosition(m.x, m.y));
        if (atkKey) { att.setTexture(rest.a.key, 0); if (rest.a.anim && att.play) att.play(rest.a.anim); }
        tgt.setPosition(o.zielPos.x, o.zielPos.y); if (zielAn) { tgt.setTexture(rest.t.key, 0); if (rest.t.anim && tgt.play) tgt.play(rest.t.anim); }
      } catch (e) {}
      clearTimeout(H.notbremse);
      if (scene.angriff === H) scene.angriff = null;
      if (o.onDone) D.sicher('Angriff Ende', o.onDone);
    },
    skip() { H.ende(); }, abbrechen() { H.ende(); }
  };
  // Notbremse: falls update() nicht läuft (Szene pausiert), endet die Animation trotzdem
  H.notbremse = setTimeout(() => H.ende(), pl.dauer + 400);
  return H;
}
// Umfallen/Verblassen eines Monsters (Sieg über den Gegner, eigenes Monster kampfunfähig)
function besiegt(scene, sprite, info, endAlpha, onDone) {
  if (scene.keAn && LX.Kampfeffekte) { const r = LX.Darstellung.sicher('Besiegt (2.6)', () => LX.Kampfeffekte.besiegt(scene, sprite, info, endAlpha, onDone), null); if (r) return r; }   // 2.6: Blitz, Schütteln, Fall, aufsteigende Funken
  const D = LX.Darstellung, V = (D && D.werte('angriff')) || {}, K = planBesiegt(V, endAlpha);
  let key = null; if (info) { key = A.angriffKey(scene, info.art, info.stufe, info.korrupt); if (sprite.anims) sprite.anims.stop(); sprite.setTexture(key, 'blitz'); }
  K.forEach(q => scene.time.delayedCall(q.t, () => { if (!sprite.active) return; if (key) sprite.setFrame(q.f); sprite.setAlpha(q.a); }));
  if (onDone) scene.time.delayedCall(K[K.length - 1].t + 20, onDone);
  return K;
}

LX.AngriffAnim = { profil, plan, stand, huellen, planBesiegt, spiele, besiegt, FRAMES, STD_WERTE };
})();
