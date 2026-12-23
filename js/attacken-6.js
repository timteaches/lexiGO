/* =====================================================================
   LX.Attacken – Legendäre Angriffe (neu in 4.5): Raum und Zeit
     Prepositum (Raum)  „Präpositionsblitz“ aus 4.x bleibt der Kern; dazu: Raumriss im Bild (Violett/Cyan), Sog zum Ziel, Würfel und Pfeile,
                        Ortswörter (sobre, debajo, entre …), Blöcke des Bildes rutschen auseinander, Negativ-Blitze
     Chronologia (Zeit) „Zeitriss“ aus 4.4 bleibt der Kern; dazu: riesiges Zifferblatt über dem Bild, Zeiger stehen still und laufen dann rückwärts,
                        Risse mit Ticks, die sich wieder schließen, Streifen-Glitch, Strobe; Stufe 3 reißt das ganze Bild auf
   Die Bildschirm-Effekte (Felder lriss, luhr, lglt, lschl, lsog, linv, lwort im Plan) malt js/legende-45.js über das ganze Fenster.
   ===================================================================== */
(function () {
const A = LX.Attacken, CH = A.CH; if (!A || !CH) return;
const hit = pl => (pl.tr && pl.tr.length ? pl.tr[0] : 800);
const WORTE = ['sobre', 'debajo de', 'entre', 'detrás de', 'delante de', 'al lado de', 'encima', 'cerca de', 'a la derecha', 'a la izquierda'];

function raumSchicht(pl, c, n, eK) {
  const T = hit(pl), ST = [90, 100, 110][n - 1], T2 = T + ST, z = c.treff, m = c.mitte, s = c.s, R = pl.R, seed = 60 + n;
  const ende = Math.max(T + 800, Math.min(eK || 0, T + 1600));
  pl.add({ k: 'lschl', t0: 0, t1: ende, farbe: 'rgba(14,6,40,1)', a: [0.34, 0.44, 0.56][n - 1], fin: 420, fout: 520, x: z.x, y: z.y });
  pl.add({ k: 'lsog', t0: 80, t1: T - 20, x: z.x, y: z.y, modus: 'raum', form: 'linien', n: 14 + n * 6, tempo: 1.5, a: 0.8, seed: seed });
  // ein kleiner Riss öffnet sich beim Angreifer, während die Kristalle kreisen
  pl.add({ k: 'lriss', t0: 160, wachs: 260, halt: Math.max(60, T - 560), aus: 240, t1: T - 40, modus: 'raum', x: m.x, y: m.y, n: 4 + n, reich: 0.28 + n * 0.05, seed: seed + 7, loch: 5, dick: 1 });
  // der große Raumriss geht vom Ziel aus über den ganzen Bildschirm
  pl.add({ k: 'lriss', t0: T, wachs: 330, halt: Math.max(120, ende - T - 330 - 420), aus: 420, t1: ende, modus: 'raum', x: z.x, y: z.y, n: [7, 10, 13][n - 1], reich: [0.85, 1.15, 1.6][n - 1], seed, loch: [6, 8, 10][n - 1], scherben: 10 + n * 5 });
  pl.add({ k: 'lglt', t0: T - 20, t1: T + 220 + n * 70, amp: 12 + n * 8, modus: 'raum', seed });
  if (n >= 2) pl.add({ k: 'lglt', t0: T + 430, t1: T + 600, amp: 10 + n * 4, modus: 'raum', seed: seed + 5 });
  if (n >= 2) pl.add({ k: 'linv', t0: T, t1: T + 68, a: 1 });
  if (n >= 3) pl.add({ k: 'linv', t0: T + 210, t1: T + 280, a: 0.9 });
  const W = 3 + n * 2; for (let k = 0; k < W; k++) { const w = k / W * Math.PI * 2 + R() * 0.5, d = 150 + R() * 140;
    pl.add({ k: 'lwort', t0: T2 + 40 + k * 70, t1: T2 + 640 + k * 70, x: z.x + Math.cos(w) * 30 * s, y: z.y + Math.sin(w) * 20 * s, dx: Math.cos(w) * d, dy: Math.sin(w) * d * 0.6, text: WORTE[k % WORTE.length], gr: 16 + n * 3 }); }
  return ende;
}
function zeitSchicht(pl, c, n, eK) {
  const T = hit(pl), ST = [100, 120, 150][n - 1], T2 = T + ST, z = c.treff, m = c.mitte, s = c.s, seed = 70 + n;
  const ende = Math.max(T + 900, Math.min(eK || 0, T + 1700));
  pl.add({ k: 'lschl', t0: 0, t1: ende, farbe: 'rgba(30,20,4,1)', a: [0.36, 0.46, 0.6][n - 1], fin: 420, fout: 560, x: z.x, y: z.y });
  pl.add({ k: 'lsog', t0: 60, t1: T - 10, x: z.x, y: z.y, modus: 'zeit', form: 'ringe', n: 3 + n, tempo: 1.4, a: 0.85, seed });
  // Zifferblatt über das ganze Bild: die Zeiger rasen, bleiben beim Treffer auf zwölf stehen und laufen dann rückwärts
  pl.add({ k: 'luhr', t0: 120, t1: ende, x: z.x, y: z.y, r: Math.min(window.innerWidth, window.innerHeight) * [0.2, 0.28, 0.38][n - 1], tempo: 1.4 + n * 0.5, stop: T, rueckAb: T2 + 80, a: 0.85 });
  pl.add({ k: 'lriss', t0: T, wachs: 320, halt: Math.max(150, ende - T - 320 - 460), aus: 460, t1: ende, modus: 'zeit', x: z.x, y: z.y, n: [7, 10, 13][n - 1], reich: [0.85, 1.15, 1.6][n - 1], seed, loch: [6, 8, 10][n - 1], scherben: 10 + n * 5 });
  pl.add({ k: 'lglt', t0: T - 20, t1: T + 200 + n * 70, amp: 14 + n * 10, n: 12 + n * 3, modus: 'zeit', seed });
  pl.add({ k: 'linv', t0: T, t1: T + 68, a: 1 });
  if (n >= 2) pl.add({ k: 'lglt', t0: T + 480, t1: T + 640, amp: 12 + n * 5, n: 10, modus: 'zeit', seed: seed + 4 });
  if (n >= 3) { pl.add({ k: 'linv', t0: T + 170, t1: T + 275, a: 0.9 }); pl.add({ k: 'lglt', t0: T + 760, t1: T + 900, amp: 22, n: 9, modus: 'zeit', seed: seed + 9 });
    pl.add({ k: 'lriss', t0: T + 380, wachs: 260, halt: Math.max(80, ende - T - 380 - 260 - 420), aus: 420, t1: ende, modus: 'zeit', x: Math.max(20, Math.min(window.innerWidth - 20, z.x + (z.x < window.innerWidth / 2 ? 1 : -1) * window.innerWidth * 0.3)), y: Math.max(30, z.y - window.innerHeight * 0.2), n: 6, reich: 0.8, seed: seed + 3, loch: 7 }); }
  return ende;
}
// um die vorhandenen Kerne legen
function umlegen(id, schicht) {
  const alt = CH[id]; if (!alt || alt.__leg) return;
  const neu = {}; [1, 2, 3].forEach(n => { neu[n] = (pl, c) => { const e = alt[n](pl, c); try { if (!LX.Legende || LX.Legende.an === false) return e; const e2 = schicht(pl, c, n, e); return Math.max(e || 0, e2 || 0); } catch (x) { console.warn('Legende-Schicht', x); return e; } }; });
  neu.__leg = true; CH[id] = neu;
}
umlegen('mon_prepositum', raumSchicht); umlegen('mon_chronologia', zeitSchicht);
A.schichten = { mon_prepositum: raumSchicht, mon_chronologia: zeitSchicht };   // 8.0: auch für die neuen Bewegungen
})();
