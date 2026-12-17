/* =====================================================================
   lexiGÓ 3.2 – Größenverhältnisse der Monster
   Die Kampfbilder (grafik/monster/<art>_kampf_sN.png) sind 3.2 um den Fußpunkt (Mitte unten) verkleinert, die Leinwand
   (80×80, Stufe 3: 96×96) bleibt gleich. Kleine Wesen (Hobbee, Amigockel, Hablarabe, Habitacióninja …) sind auf Stufe 1
   jetzt deutlich kleiner als ihre Endstufe; Holamander und Prepositum bleiben groß.
   Weil das Bild um genau diesen Punkt schrumpft, rechnen sich alle Anteile des Bildes (Animationsprofil, Maulpunkt,
   Glühbereich) exakt um:  x' = 0,5 + (x − 0,5)·f   y' = 1 − (1 − y)·f
   Daten: FAKTOR = { art: [Stufe 1, 2, 3] }. Die Welt-Bilder (24×26) bleiben unverändert.
   ===================================================================== */
(function () {
const A = LX.Art; if (!A) return;
const FAKTOR = {"holamander":[0.9,1,1],"ser-piente":[0.68,0.9,1],"amigockel":[0.62,0.84,1],"hablarabe":[0.63,0.82,0.95],"actividachs":[0.73,0.94,1],"quedagato":[0.67,0.86,1],"casaki":[0.66,0.84,1],"habitacioninja":[0.61,0.84,0.92],"hobbee":[0.57,0.78,0.9],"prepositum":[1,1,1]};
const sauber = art => String(art || '').replace(/^mon_/, '').replace(/_k$/, '');
const f = (art, stufe) => { const t = FAKTOR[sauber(art)]; return t ? (t[Math.max(0, Math.min(2, (stufe || 1) - 1))] || 1) : 1; };
const mx = (x, k) => x == null ? x : 0.5 + (x - 0.5) * k, my = (y, k) => y == null ? y : 1 - (1 - y) * k;
LX.Groesse = { f, FAKTOR };

// --- Animationsprofil: Stufe des laufenden Aufrufs merken (Kampf-Frames) ---
let ctx = 1, stufeJetzt = 0;
const profil = A.animProfil;
A.animProfil = function (art) {
  const P = profil.apply(this, arguments), k = ctx;
  // 4.4: eigenes Profil je Stufe (Lernstoff: anim.stufen[i], Anteile gelten für das fertige Bild dieser Stufe)
  if (stufeJetzt && P.stufen && P.stufen[stufeJetzt - 1]) return Object.assign({}, P, P.stufen[stufeJetzt - 1]);
  if (k === 1) return P;
  const o = Object.assign({}, P);
  if (o.cut != null) o.cut = my(o.cut, k);
  if (o.tail != null) o.tail = mx(o.tail, k);
  if (o.mitte != null) o.mitte = mx(o.mitte, k);
  if (o.tyMin != null) o.tyMin = my(o.tyMin, k);
  if (o.tyMax != null) o.tyMax = my(o.tyMax, k);
  return o;
};
const frames = A.animFrames;
A.animFrames = function (art, stufe, korrupt) { ctx = f(art, stufe); stufeJetzt = stufe || 1; try { return frames.apply(this, arguments); } finally { ctx = 1; stufeJetzt = 0; } };

// --- Maulpunkt und Glühbereich der Angriffe (je Stufe) ---
function umrechnen(m, id) {
  if (!m || !m.angriffAnim || m.angriffAnim._g32 || !FAKTOR[sauber(m.id || id)]) return m;
  try {
    const P = m.angriffAnim, art = m.id || id; Object.defineProperty(P, '_g32', { value: true, enumerable: false });
    const o = P.mund || [0.15, 0.3];   // Grundwert (Standard der Angriffs-Engine) gilt für Stufen ohne eigenen Maulpunkt
    (P.stufen || []).forEach((S, i) => { const k = f(art, i + 1), mu = S.mund || o; if (mu) S.mund = [mx(mu[0], k), my(mu[1], k)]; if (S.glow) S.glow = [my(S.glow[0], k), my(S.glow[1], k)]; });
    P.mund = [mx(o[0], f(art, 1)), my(o[1], f(art, 1))];
  } catch (e) { console.warn('3.2 Größe', e); }
  return m;
}
// LX.Lernstoff entsteht erst beim Laden der Daten (logik.js): die Zuweisung abfangen und monster() einhüllen
{
  const einhuellen = LS => { if (!LS || LS._g32 || typeof LS.monster !== 'function') return LS; const fn = LS.monster; Object.defineProperty(LS, '_g32', { value: true, enumerable: false }); LS.monster = id => umrechnen(fn(id), id); return LS; };
  let LSobj = einhuellen(LX.Lernstoff);
  Object.defineProperty(LX, 'Lernstoff', { configurable: true, enumerable: true, get() { return LSobj; }, set(v) { LSobj = einhuellen(v); } });
}

// --- Bodenschatten: so breit wie das verkleinerte Monster ---
// 4.4: Die Bilder der Unidad-3-Monster sind schon in Zielgröße gezeichnet – hier nur die Breite für den Schatten
const SCHATTEN = { adjetivari: [0.66, 0.88, 0.86], mascotiger: [0.66, 0.9, 1], chronologia: [0.64, 0.86, 0.96], datortuga: [0.68, 0.94, 1.04], familiameise: [0.62, 0.92, 1.02], erizir: [0.5, 0.66, 0.84] };
const sf = (art, stufe) => { const t = SCHATTEN[sauber(art)]; return t ? t[Math.max(0, Math.min(2, (stufe || 1) - 1))] : f(art, stufe); };
const sch = A.kampfSchatten;
A.kampfSchatten = function (scene, w, art, stufe) { return sch.call(this, scene, art ? Math.round(w * sf(art, stufe)) : w); };
})();
