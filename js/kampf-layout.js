/* =====================================================================
   LX.KampfLayout (neu in 1.9.6, Teil A) – zentrale, reine Layout-Funktion für den Kampf
   Eine Funktion berechnet aus Breite und Höhe alle Rechtecke: Bühne, Aufgabenfeld, Position und
   Skalierung beider Monster (ganze Zahl, so groß wie möglich), Platz für den größten Ausschlag
   (Atmen, Anlauf, Sprung, Effekte), Namensschilder mit LP-Balken, Ankerpunkte für Schadenszahlen.
   Kampf (szenen.js/logik.js), Tests und Screenshots benutzen dieselbe Funktion.
   Keine Abhängigkeit von DOM oder Phaser (läuft auch in Node).

   berechne(W, H, opt) → Layout     opt = {
     safe: { t, r, b, l }            Sicherheitsbereiche (env(safe-area-inset-*))
     top:  0                         Versatz oben (visualViewport.offsetTop)
     foe:  { w, h }                  Bildgröße des Gegners in Bildpunkten (80 oder 96)
     ally: { w, h } | null           Bildgröße des eigenen Monsters (null beim Zähmen: dann steht die Figur dort)
     kid:  { w, h, faktor }          Spielfigur hinter dem eigenen Monster (16×24, faktor 2 × Monster-Skalierung)
     extraFoe: { w, h, faktor }      Tutorial: grauer Herr rechts neben der Ser-piente
     werte: lernlogik.darstellung.kampfLayout }
   Alle Rechtecke { x, y, w, h } in CSS-Pixeln (= Phaser-Spielpixel), absolut im Fenster.
   ===================================================================== */
(function (root) {
const STD = {
  rand: 8, randKlein: 4, kleinUnter: 500, spalt: 8, pad: 6, luecke: 6,
  querAb: 1.2,                                   // Seitenverhältnis (nutzbar) ab dem quer geteilt wird
  panelBreite: { anteil: 0.44, min: 360, max: 560 },
  panelHoehe: { ideal: 500, min: 380, max: 560 }, // hochkant: Aufgabenfeld unten
  buehneMin: { w: 260, h: 200 },
  schild: { anteil: 0.46, min: 170, max: 300, h: 96, hKlein: 88 },
  ausschlag: { oben: 0.34, seite: 0.14, unten: 0.06 },   // Anteile der Bildgröße: Sprung/Effekte oben, Anlauf seitlich, Wippen unten
  zahl: { steigen: 46, hoehe: 36, breite: 120 },   // Schadenszahl: steigt 46 px (CSS floatup), Schrift bis 34 px
  maxSkala: 6,
  // 2.4: Monster kleiner im Verhältnis zur Spielfigur – Figur 3 × Skala (vorher 2 ×), Monsterbild höchstens anteil × Bühnenhöhe (nie unter minSkala, wenn es passt)
  figurFaktor: 3,
  monsterHoehe: { anteil: 0.25, minSkala: 2 }
};
function merge(a, b) { const o = Object.assign({}, a); Object.keys(b || {}).forEach(k => { o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? Object.assign({}, a[k] || {}, b[k]) : b[k]; }); return o; }
const R = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function schneidet(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
function innen(a, b) { return a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h; }

// Kasten eines Monsters: Bild (w×h, Skala s) plus Ausschlag; Füße (Ursprung 0.5/1) an fx, fy
function kasten(w, h, s, A) {
  const bw = w * s, bh = h * s, so = Math.ceil(bh * A.oben), ss = Math.ceil(bw * A.seite), su = Math.ceil(bh * A.unten);
  return { bw, bh, so, ss, su, w: bw + 2 * ss, h: bh + so + su };
}

// Anordnung in der Bühne für Skala s – liefert null, wenn es nicht passt
function anordnen(B, s, o, V, kidAn) {
  const A = V.ausschlag, pad = V.pad, gap = V.luecke;
  const kf = kasten(o.foe.w, o.foe.h, s, A);
  const FF = V.figurFaktor || 2, allyBild = o.ally || { w: 16 * FF, h: 24 * FF };   // ohne Monster: Spielfigur (16×24 × figurFaktor) an der Stelle
  const ka = kasten(allyBild.w, allyBild.h, s, A);
  const ex = o.extraFoe ? { w: o.extraFoe.w * (o.extraFoe.faktor || 2) * s, h: o.extraFoe.h * (o.extraFoe.faktor || 2) * s } : null;
  const kidF = typeof kidAn === 'number' ? kidAn : ((o.kid && o.kid.faktor) || 2);   // 2.4: Figur-Faktor als Variante (3, sonst 2)
  const kid = kidAn && o.ally && o.kid ? { w: o.kid.w * kidF * s, h: o.kid.h * kidF * s } : null;
  // Gegner-Gruppe (Monster + ggf. grauer Herr) und eigene Gruppe (Figur + Monster)
  const gW = kf.w + (ex ? ex.w + gap : 0), gH = Math.max(kf.h, ex ? ex.h + kf.so : 0);
  const kidVor = kid ? Math.round(kid.w * 0.55) : 0;                   // Figur steht halb hinter dem Monster
  const aW = ka.w + kidVor, aH = Math.max(ka.h, kid ? kid.h + ka.so : 0);
  const innenW = B.w - 2 * pad, innenH = B.h - 2 * pad;
  // Schildbreite: Wunschanteil, aber höchstens der Platz neben den Monstern (nie unter min)
  const schW = clamp(Math.min(Math.round(B.w * V.schild.anteil), innenW - gap - Math.max(gW, aW)), V.schild.min, V.schild.max), schH = B.w < 420 ? V.schild.hKlein : V.schild.h;
  // oben: Schild Gegner links, Gegner rechts · unten: eigenes Monster links, Schild rechts
  if (schW + gap + gW > innenW) return null;
  if (aW + gap + schW > innenW) return null;
  if (gH + gap + schH > innenH) return null;   // rechte Spalte: Gegner über dem eigenen Schild
  if (schH + gap + aH > innenH) return null;   // linke Spalte: Gegner-Schild über dem eigenen Monster
  // Zahlenraum über dem Gegner: Kasten-Oberkante muss die steigende Zahl fassen (Zahl startet an der Bildoberkante)
  const freiR = innenH - schH - gap - gH, freiL = innenH - schH - gap - aH;
  const schildFoe = R(B.x + pad, B.y + pad, schW, schH);
  const gx0 = B.x + B.w - pad - gW - Math.round(Math.max(0, innenW - schW - gap - gW) * 0.18);
  const gy0 = B.y + pad + Math.round(freiR * 0.40);   // 2.4: etwas tiefer (Monster sind kleiner)
  const ay0 = B.y + B.h - pad - aH;
  const ax0 = B.x + pad + Math.round(Math.max(0, innenW - schW - gap - aW) * 0.2);
  const schildAlly = R(B.x + B.w - pad - schW, B.y + B.h - pad - schH, schW, schH);
  // Schadenszahlen: über dem Bild, innerhalb der Bühne (steigt V.zahl.steigen px, Schrift V.zahl.hoehe)
  const Z = V.zahl, zahl = (m) => ({ x: clamp(m.x, B.x + Z.breite / 2 + 2, B.x + B.w - Z.breite / 2 - 2), y: clamp(m.y - m.h * 0.8, B.y + Z.steigen + 4, B.y + B.h - Z.hoehe - 4) });
  // Anordnung aus den linken oberen Ecken der Gruppen (Gegner gx, gy · eigene ax, ay) – null, wenn sich etwas überlappt
  const platz = (gx, gy, ax, ay, streng) => {
    // Gegner-Monster: Kasten links in der Gruppe, grauer Herr rechts daneben
    const foeBox = R(gx, gy + (gH - kf.h), kf.w, kf.h);
    const foe = { x: Math.round(foeBox.x + kf.w / 2), y: foeBox.y + kf.so + kf.bh, s, w: kf.bw, h: kf.bh, box: foeBox };
    const extra = ex ? { x: Math.round(foeBox.x + kf.w + gap + ex.w / 2), y: foe.y, s: (o.extraFoe.faktor || 2) * s, box: R(foeBox.x + kf.w + gap, foe.y - ex.h, ex.w, ex.h) } : null;
    // eigene Gruppe: Figur links (hinten), Monster rechts davon
    const kidBox = kid ? R(ax, ay + aH - kid.h - ka.su, kid.w, kid.h) : null;   // hinter dem Monster (Tiefe kleiner)
    const allyBox = R(ax + kidVor, ay + (aH - ka.h), ka.w, ka.h);
    const ally = { x: Math.round(allyBox.x + ka.w / 2), y: allyBox.y + ka.so + ka.bh, s: o.ally ? s : FF * s, w: ka.bw, h: ka.bh, box: allyBox, monster: !!o.ally };
    const kidPos = kid ? { x: Math.round(kidBox.x + kid.w / 2), y: kidBox.y + kid.h, s: kidF * s, box: kidBox } : null;
    // Gegner- und eigener Kasten dürfen sich nicht überlappen
    const gruppeFoe = extra ? R(foeBox.x, Math.min(foeBox.y, extra.box.y), foeBox.w + gap + extra.box.w, Math.max(foeBox.y + foeBox.h, extra.box.y + extra.box.h) - Math.min(foeBox.y, extra.box.y)) : foeBox;
    const gruppeAlly = kidBox ? R(kidBox.x, Math.min(kidBox.y, allyBox.y), allyBox.x + allyBox.w - kidBox.x, Math.max(kidBox.y + kidBox.h, allyBox.y + allyBox.h) - Math.min(kidBox.y, allyBox.y)) : allyBox;
    // 2.6: Monster gegeneinander nach dem sichtbaren Körper (Bild ohne die leeren Ränder), nicht nach dem Ausschlag-Kasten
    const koerper = (b, k) => R(b.x + k.ss + k.bw * 0.07, b.y + k.so + k.bh * 0.2, k.bw * 0.86, k.bh * 0.8);
    const kF = koerper(foeBox, kf), kA = koerper(allyBox, ka), kK = kidBox ? kidBox : null;
    if (streng ? schneidet(gruppeFoe, gruppeAlly) : (schneidet(kF, kA) || (kK && schneidet(kF, kK)) || (extra && schneidet(extra.box, kA)))) return null;
    if (schneidet(gruppeFoe, schildFoe) || schneidet(gruppeFoe, schildAlly) || schneidet(gruppeAlly, schildFoe) || schneidet(gruppeAlly, schildAlly) || schneidet(schildFoe, schildAlly)) return null;
    if (!streng && (!innen(gruppeFoe, B) || !innen(gruppeAlly, B))) return null;
    return { s, foe, ally, kid: kidPos, extra, schildFoe, schildAlly, gruppeFoe, gruppeAlly, zahlFoe: zahl(foe), zahlAlly: zahl(ally), frei: { rechts: freiR, links: freiL } };
  };
  // 2.6: näher zusammen – gleiche Größe, aber die Monster stehen diagonal um die Mitte der Bühne. Von der engsten Anordnung
  // schrittweise zur alten (weit auseinander) zurück, die erste passende gilt; die alte ist die letzte Rückfallebene.
  const N = V.nah || {}, cxM = B.x + B.w / 2, cyM = B.y + B.h * (N.mitteY == null ? 0.52 : N.mitteY);
  const hsep = B.w * (N.dx == null ? 0.17 : N.dx), vsep = B.h * (N.dy == null ? 0.15 : N.dy);
  const gxN = Math.round(cxM + hsep - gW / 2), axN = Math.round(cxM - hsep - (aW) / 2);
  const gyN = Math.round(cyM - vsep - gH * 0.5 - (kf.h - kf.bh) * 0 ), ayN = Math.round(cyM + vsep - aH * 0.5);
  // Ob die Größe passt, entscheidet allein die alte Anordnung (so bleiben Skala, Aufgabenfeld und Figur wie in 2.5)
  const alt = platz(gx0, gy0, ax0, ay0, true); if (!alt) return null; alt.nah = 0;
  if (N.an !== false) for (const t of [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) {
    const q = platz(Math.round(gx0 + (gxN - gx0) * t), Math.round(gy0 + (gyN - gy0) * t), Math.round(ax0 + (axN - ax0) * t), Math.round(ay0 + (ayN - ay0) * t));
    if (q) { q.nah = t; return q; }
  }
  return alt;
}

function berechne(W, H, opt) {
  const o = opt || {}, V = merge(STD, o.werte || {}), sf = Object.assign({ t: 0, r: 0, b: 0, l: 0 }, o.safe || {}), top = o.top || 0;
  // nutzbarer Bereich: Fenster minus Sicherheitsbereiche (Notch, Home-Leiste, Safari-Leiste über H) minus Rand (kleine Geräte: schmaler)
  const rand = Math.min(W, H) < V.kleinUnter ? V.randKlein : V.rand;
  const U = R(sf.l + rand, top + sf.t + rand, W - sf.l - sf.r - 2 * rand, H - top - sf.t - sf.b - 2 * rand);
  const quer = U.w / Math.max(1, U.h) >= V.querAb;
  // Varianten des Aufgabenfelds, vom größten zum kleinsten
  const versuche = [];
  if (quer) {
    const P = V.panelBreite, max = Math.min(P.max, U.w - V.buehneMin.w - V.spalt), min = Math.min(P.min, max);
    for (let w = max; w >= min; w -= 10) versuche.push({ panel: R(U.x + U.w - w, U.y, w, U.h), buehne: R(U.x, U.y, U.w - w - V.spalt, U.h) });
  } else {
    const P = V.panelHoehe, max = Math.min(P.max, U.h - V.buehneMin.h - V.spalt), min = Math.min(P.min, max);
    for (let h = max; h >= min; h -= 10) versuche.push({ panel: R(U.x, U.y + U.h - h, U.w, h), buehne: R(U.x, U.y, U.w, U.h - h - V.spalt) });
  }
  // Regel: größte Monster-Skala gewinnt; bei gleicher Skala mit Spielfigur; dann das größere Aufgabenfeld
  let best = null;
  const kidS = (a) => (a.kid ? a.kid.s : 0), besser = (a) => !best || a.s > best.a.s || (a.s === best.a.s && kidS(a) > kidS(best.a));
  const kidVarianten = (o.kid ? [o.kid.faktor || 2].concat((o.kid.faktor || 2) > 2 ? [2] : []) : [true]).concat([false]);
  const MH = V.monsterHoehe || {}, bildH = Math.max((o.foe && o.foe.h) || 80, (o.ally && o.ally.h) || 0);
  const obergrenze = (B) => !MH.anteil ? V.maxSkala : Math.min(V.maxSkala, Math.max(MH.minSkala || 1, Math.floor(MH.anteil * B.h / bildH)));
  for (const v of versuche) for (const kidAn of kidVarianten) {
    for (let s = obergrenze(v.buehne); s >= 1; s--) {
      if (best && s < best.a.s) break;
      const a = anordnen(v.buehne, s, o, V, kidAn);
      if (a) { if (besser(a)) best = { v, a, kidAn }; break; }
    }
  }
  const v = best ? best.v : versuche[versuche.length - 1] || { panel: U, buehne: U };
  const a = best ? best.a : null;
  return Object.assign({ ok: !!a, quer, W, H, U, buehne: v.buehne, panel: v.panel, werte: V }, a || { s: 1 });
}

// Prüfung (Tests): alles im Bildschirm, Monster und Schilder in der Bühne, keine Überlappungen
function pruefe(L) {
  const f = [], scr = { x: 0, y: 0, w: L.W, h: L.H };
  if (!L.ok) f.push('keine Anordnung gefunden');
  const rects = { buehne: L.buehne, panel: L.panel };
  if (L.ok) Object.assign(rects, { gegner: L.gruppeFoe, eigenes: L.gruppeAlly, schildGegner: L.schildFoe, schildEigenes: L.schildAlly });
  Object.entries(rects).forEach(([k, r]) => { if (!innen(r, scr)) f.push(k + ' außerhalb des Bildschirms'); });
  if (!innen(L.buehne, L.U) || !innen(L.panel, L.U)) f.push('Bühne/Aufgabenfeld außerhalb des nutzbaren Bereichs');
  if (schneidet(L.buehne, L.panel)) f.push('Bühne überlappt Aufgabenfeld');
  if (L.ok) {
    ['gegner', 'eigenes', 'schildGegner', 'schildEigenes'].forEach(k => { if (!innen(rects[k], L.buehne)) f.push(k + ' ragt über die Bühne'); });
    const ks = ['gegner', 'eigenes', 'schildGegner', 'schildEigenes'];
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (schneidet(rects[ks[i]], rects[ks[j]])) f.push(ks[i] + ' überlappt ' + ks[j]);
    if (!Number.isInteger(L.s) || L.s < 1) f.push('Skala keine ganze Zahl ≥ 1');
    [L.zahlFoe, L.zahlAlly].forEach((z, i) => { const Z = L.werte.zahl; const r = { x: z.x - Z.breite / 2, y: z.y - Z.steigen, w: Z.breite, h: Z.hoehe + Z.steigen }; if (!innen(r, L.buehne)) f.push('Schadenszahl ' + (i ? 'eigenes' : 'Gegner') + ' außerhalb der Bühne'); });
  }
  return f;
}

const KL = { berechne, pruefe, schneidet, innen, STD, figurFaktor: (w) => (w && w.figurFaktor) || STD.figurFaktor || 2 };
if (root.LX) root.LX.KampfLayout = KL;
if (typeof module !== 'undefined' && module.exports) module.exports = KL;
})(typeof window !== 'undefined' ? window : globalThis);
