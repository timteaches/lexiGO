/* =====================================================================
   LX.Art (Teil 10, neu in 2.0) – lebendige Monster: echte Sprite-Animation aus den vorhandenen Bildern
   Aus dem Grundbild jeder Art und Stufe werden Einzelbilder (Frames) berechnet, Pixel für Pixel:
     Atmen     der Oberkörper (Zeilen oberhalb „cut“) hebt sich um 1 Pixel, die Lücke wird geschlossen
     Schwanz   Spalten im Schwanzbereich (ab „tail“ nach rechts, die Monster blicken nach links) schwingen als Welle
     Arme      (Profil "arme") die unteren Zeilen wiegen sich seitlich
     Beine     beim Laufen in der Welt verschieben sich vordere und hintere Beine gegenläufig (Schrittfolge)
     Blinzeln  ein Frame nutzt das Blinzelbild
   Kampf und Monsterbuch: 8 Frames „idle“ (Kampf seit 2.0.1 erst beim ersten Kampf mit dieser Art, A.kampfAnim). Welt: 4 Frames „idle“ und 4 Frames „lauf“ (Begleiter wechselt beim Laufen).
   Die Bilder werden einmal berechnet und als Phaser-Texturen registriert; ältere Grafikdateien bleiben unverändert.
   ===================================================================== */
(function () {
const A = LX.Art;
// Bewegungsprofil je Art (Anteile von Breite/Höhe): cut = Grenze Oberkörper/Beine, tail = Beginn des Schwanzes, amp = Ausschlag in px,
// tyMin/tyMax = Zeilenbereich des Schwanzes, arme = seitliches Wiegen unten (px), mitte = Grenze vordere/hintere Beine
// 1.9.5: Die Profile stehen im Lernstoff ("anim" je Monster). Hier nur die Vorgabe und Sonderfälle.
const PROFIL = {};
const STD = { cut: 0.62, tail: 0.65, amp: 1, mitte: 0.5 };

function canvasVon(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0); return c; }
// ein Frame: Grundbild verformen. f = Frame, n = Frames je Zyklus, lauf = Schrittfolge, klein = Weltgröße (halber Ausschlag)
function verformen(src, P, f, n, lauf, klein) {
  const w = src.width, h = src.height, sg = src.getContext('2d', { willReadFrequently: true }), d = sg.getImageData(0, 0, w, h).data;
  const out = document.createElement('canvas'); out.width = w; out.height = h; const og = out.getContext('2d'), od = og.createImageData(w, h), o = od.data;
  const phi = f / n * Math.PI * 2, cutY = Math.round(P.cut * h), tx0 = Math.round(P.tail * w);
  // 1.9.6: Gangart (anim.gang): laufen/trotten (Wippen + Schrittfolge), huepfen (ganzer Körper springt), schleichen (geduckt), schlaengeln
  const gang = P.gang || (P.schlaengeln ? 'schlaengeln' : 'laufen');
  let bob = lauf ? [0, -1, 0, -1][f % 4] : (Math.sin(phi) > 0.38 ? -1 : 0), hopp = 0;
  if (lauf && gang === 'huepfen') { bob = 0; hopp = [0, -2, -1, 0][f % 4]; }
  if (lauf && gang === 'schleichen') bob = [0, 1, 0, 1][f % 4];
  if (bob < 0 && !klein) { let rand = false; for (let x = 0; x < w && !rand; x++) rand = d[x * 4 + 3] >= 10; if (rand) bob = 0; }   // 8.2: Kopf am Bildrand: nicht heben, sonst fehlt oben eine Reihe
  const schritt = lauf && gang !== 'huepfen' ? [1, 0, -1, 0][f % 4] : 0, amp = klein ? Math.min(1, P.amp) : P.amp, tSpeed = lauf ? 2 : 1;
  const tyMin = Math.round((P.tyMin || 0) * h), tyMax = Math.round((P.tyMax == null ? 1 : P.tyMax) * h);
  const put = (x, y, i) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; o[k] = d[i]; o[k + 1] = d[i + 1]; o[k + 2] = d[i + 2]; o[k + 3] = d[i + 3]; };
  // erst den unteren Teil, dann den Oberkörper darüber (er überdeckt die Nahtstelle)
  for (const oben of [false, true]) for (let y = 0; y < h; y++) { if ((y < cutY) !== oben) continue;
    for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 10) continue;
      let dy = (oben ? bob : 0) + hopp, dx = 0;
      if (amp && x >= tx0 && y >= tyMin && y < tyMax) { const t = (x - tx0) / Math.max(1, w - tx0); dy += Math.round(amp * Math.pow(t, 1.4) * Math.sin(phi * tSpeed - t * 2.4)); }
      if (P.arme && y >= cutY) dx = Math.round(Math.sin(phi * 2 + y * 0.45) * P.arme * Math.min(1, (y - cutY) / Math.max(1, h - cutY) * 1.6));
      if (P.schlaengeln && !oben) dx = Math.round(Math.sin(phi * (lauf ? 2 : 1) + (y - cutY) * 0.5) * 0.7);   // ganze Zeilen wiegen: keine Löcher
      const flg = P.fluegel && oben && !lauf && y > h * 0.35 && (f % n) === Math.floor(n / 2); if (flg) dy -= 1;
      if (lauf && y >= cutY && !P.arme && !P.schlaengeln && schritt) dx = x < w * P.mitte ? schritt : -schritt;
      put(x + dx, y + dy, i);
      if (oben && (bob || flg) && y === cutY - 1) put(x + dx, y, i);      // Naht schließen, wenn sich der Oberkörper hebt (3.1: auch beim Flügelschlag)
    } }
  og.putImageData(od, 0, 0); return out;
}
const cache = {};
A.animProfil = art => {
  const id = String(art || '').replace(/_k$/, ''), m = LX.Lernstoff && LX.Lernstoff.monster ? LX.Lernstoff.monster(id) : null;
  return Object.assign({}, STD, PROFIL[art] || {}, (m && m.anim) || {});
};
// 8 Frames für Kampf und Monsterbuch; Frame 6 blinzelt
A.animFrames = function (art, stufe, korrupt) {
  const k = [art, stufe, korrupt ? 1 : 0].join(':'); if (cache[k]) return cache[k];
  const P = A.animProfil(art), base = canvasVon(A.monsterBild(art, stufe, 0, false, korrupt)), blink = canvasVon(A.monsterBild(art, stufe, 0, true, korrupt));
  return cache[k] = Array.from({ length: 8 }, (_, f) => verformen(f === 6 ? blink : base, P, f, 8, false, false));
};
// Welt: { idle: [4], lauf: [4] } aus Frame 0 des Welt-Sprites
A.weltFrames = function (art, quelle, stufe) {
  const k = 'w:' + art + ':' + (stufe || 1) + ':' + (quelle.width) + 'x' + quelle.height; if (cache[k]) return cache[k];
  const P = A.animProfil(art), base = canvasVon(quelle);
  return cache[k] = { idle: [0, 1, 2, 3].map(f => verformen(base, P, f, 4, false, true)), lauf: [0, 1, 2, 3].map(f => verformen(base, P, f, 4, true, true)) };
};
function streifen(frames) { const w = frames[0].width, h = frames[0].height, c = document.createElement('canvas'); c.width = w * frames.length; c.height = h; const g = c.getContext('2d'); frames.forEach((fr, i) => g.drawImage(fr, i * w, 0)); return c; }
function addStreifen(scene, key, frames) {
  const tx = scene.textures; if (tx.exists(key)) return; const w = frames[0].width, h = frames[0].height, t = tx.addCanvas(key, streifen(frames));
  for (let i = 0; i < frames.length; i++) t.add(i, 0, i * w, 0, w, h);
}
function anim(scene, key, tex, n, rate) { const an = scene.anims; if (!scene.textures.exists(tex)) return; if (an.exists(key)) an.remove(key); an.create({ key, frames: Array.from({ length: n }, (_, i) => ({ key: tex, frame: i })), frameRate: rate, repeat: -1 }); }
// Frame 0 einer vorhandenen Textur als Leinwand
function frame0(scene, key) {
  const t = scene.textures.get(key), fr = t.get(0), src = t.getSourceImage(), w = Math.min(fr.width, src.width - fr.cutX), h = Math.min(fr.height, src.height - fr.cutY);
  if (!(w > 0 && h > 0)) throw new Error('Frame 0 von ' + key + ' leer');
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, fr.cutX, fr.cutY, w, h, 0, 0, w, h); return c;
}
// 2.0.1: abgesichert – wenn hier etwas schiefgeht, bleiben die bisherigen Animationen (das Spiel startet trotzdem)
function sicher(name, fn) { try { fn(); } catch (e) { console.warn('Animation ' + name + ' übersprungen', e); if (!sicher.gemeldet && window.lxFehler) { sicher.gemeldet = true; window.lxFehler('Animation ' + name + ': ' + (e && e.message), 'grafik-anim'); } } }
// 2.0.1: Kampf-Animationen erst, wenn ein Kampf sie braucht (schnellerer Start, weniger Speicher auf dem iPad)
const kampfFertig = {};
A.kampfAnim = function (scene, art, stufe, korrupt) {
  const key = A.kampfKey(art, stufe, korrupt); if (kampfFertig[key]) return key + '-idle';
  sicher('kampf ' + key, () => { if (!scene.textures.exists(key)) return; addStreifen(scene, key + '-a', A.animFrames(art, stufe, korrupt)); anim(scene, key + '-idle', key + '-a', 8, 5); kampfFertig[key] = true; });
  kampfFertig[key] = true; return key + '-idle';
};
/* ---------- 1.9.6 (Teil C): Welt-Animationen, erst beim ersten Bedarf (Begleiter, Versteck, Wildmonster) ----------
   je Art und Stufe: '<weltKey>-ruhe' (4 Bilder Atmen, ggf. Blinzeln aus anim.blinkWelt) und '<weltKey>-lauf' (4 Bilder, Gangart anim.gang).
   Die 2-Bild-Animation '<weltKey>' aus 1.9.5 bleibt unverändert (Rückfall, Schalter weltAnim aus). */
const weltFertig = {};
function blinzelnWelt(c, art, stufe) {
  const m = LX.Lernstoff && LX.Lernstoff.monster(String(art).replace(/_k$/, '')), b = m && m.anim && m.anim.blinkWelt && m.anim.blinkWelt[stufe];
  if (!b || !b.length) return null; const o = canvasVon(c), g = o.getContext('2d'); b.forEach(([x, y, col]) => { g.clearRect(x, y, 1, 1); g.fillStyle = col; g.fillRect(x, y, 1, 1); }); return o;
}
A.weltAnim = function (scene, art, stufe, korrupt) {
  const wk = A.weltKey(art, korrupt, stufe), ruhe = wk + '-ruhe', lauf = wk + '-lauf';
  if (weltFertig[wk] && scene.anims.exists(ruhe) && scene.anims.exists(lauf)) return { ruhe, lauf };
  const D = LX.Darstellung, W = (D && D.werte('welt')) || {}, P = A.animProfil(art), fps = W.fps || {};
  let ok = false;
  sicher('welt ' + wk, () => {
    if (!scene.textures.exists(wk)) return;
    const base = frame0(scene, wk), wf = A.weltFrames(art + (korrupt ? '_k' : ''), base, stufe), bl = blinzelnWelt(base, art, stufe);
    const ruheBilder = wf.idle.slice(); if (bl) ruheBilder[2] = verformen(canvasVon(bl), P, 2, 4, false, true);
    addStreifen(scene, wk + '-ai', ruheBilder); addStreifen(scene, wk + '-al', wf.lauf);
    anim(scene, ruhe, wk + '-ai', 4, W.ruheFps || 3); anim(scene, lauf, wk + '-al', 4, fps[P.gang || (P.schlaengeln ? 'schlaengeln' : 'laufen')] || W.laufFps || 8);
    ok = scene.anims.exists(ruhe) && scene.anims.exists(lauf);
  });
  if (!ok) return null;
  weltFertig[wk] = true; return { ruhe, lauf };
};
// registerAnims (vorbereitet seit 2.0, jetzt eingehängt): nur die Arten, die eine Szene gerade braucht – nie alle beim Start
A.registerAnims = function (scene, liste) { (liste || []).forEach(e => sicher('welt ' + (e && e.art), () => A.weltAnim(scene, e.art, e.stufe || 1, !!e.korrupt))); };
})();
