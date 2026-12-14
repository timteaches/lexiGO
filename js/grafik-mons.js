/* =====================================================================
   LX.Art (Teil 11, neu in 1.9.5) – alle Monster aus Sprite-Bildern
   Ersetzt die gezeichneten Monster und js/grafik-holamander.js.

   BILDER  grafik/monster/<sprite>_kampf_s<Stufe>.png   Kampf: Stufe 1 und 2 80×80, Stufe 3 96×96
           grafik/monster/<sprite>_welt_s<Stufe>.png    Welt und Begleiter: 24×26
           Alle Monster blicken nach links (der Begleiter wird im Kampf per flipX gespiegelt).
   DATEN   daten/lernstoff.json, je Monster:
             "sprite": Dateiname ohne Endung (fehlt er, gilt die ID ohne "mon_")
             "stufen": eine Zeile je Stufe – so viele Stufen, so viele Bilder
             "anim":   Bewegungsprofil (cut, tail, amp, …; siehe grafik-anim.js), optional "blink": { "1": [[x, y, "#rrggbb"], …] }
             "korrupt": true → zusätzlich eine graue, gekettete Fassung (Tutorial)
   NEUES MONSTER: Bilder in den Ordner legen, Eintrag im Lernstoff ergänzen – kein Code nötig.
   FEHLT EIN BILD: Es wird die nächste vorhandene Stufe genommen, sonst ein Platzhalter. Das Spiel startet trotzdem.
   ===================================================================== */
(function () {
const A = LX.Art;
const ORDNER = 'grafik/monster/', KAMPF_N = { 1: 80, 2: 80, 3: 96 }, WELT = [24, 26], OUT = '#1c1530';
const BILD = {}, cache = {};
A.MONSTER_SPRITES = BILD;
A.WELT_GROESSE = WELT;

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; }
function mon(art) { try { return (LX.Lernstoff && LX.Lernstoff.monster(art)) || null; } catch (e) { return null; } }
A.spriteName = art => { const m = mon(art); return (m && m.sprite) || String(art || '').replace(/^mon_/, ''); };
const stufenVon = m => (m.stufen && m.stufen.length ? m.stufen.map(s => s.stufe) : [1]);

function alsCanvas(img) { const { c, g } = cv(img.naturalWidth || img.width, img.naturalHeight || img.height); g.drawImage(img, 0, 0); return c; }
function ladeBild(src) {
  return new Promise(res => { const img = new Image(); let fertig = false;
    const ende = v => { if (!fertig) { fertig = true; res(v); } };
    img.onload = () => ende(img.naturalWidth ? img : null); img.onerror = () => ende(null); setTimeout(() => ende(null), 10000); img.src = src; });
}
// Platzhalter (graue Silhouette mit „?“), falls ein Bild fehlt
function platzhalter(w, h) {
  const { c, g } = cv(w, h), rx = w * 0.32, ry = h * 0.3, cx = w / 2, cy = h - ry - 2;
  g.fillStyle = OUT; g.beginPath(); g.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#8a8496'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  if (w >= 40) { g.fillStyle = '#e8e4ee'; g.font = Math.round(h * 0.3) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, cy); }
  return c;
}

/* ---------- Laden (vom Lader in index.html vor dem Spielstart) → Promise<[fehlende Dateien]> ---------- */
A.ladeMonsterSprites = function (liste, version, fortschritt) {
  const jobs = []; let fertig = 0;   // 1.9.6.1: fortschritt(n, gesamt) für das Startprotokoll
  (liste || []).filter(m => m && m.implementiert).forEach(m => {
    const name = m.sprite || m.id.replace(/^mon_/, ''), e = BILD[m.id] = { name, kampf: {}, welt: {}, fehlt: [] };
    stufenVon(m).forEach(st => ['kampf', 'welt'].forEach(typ => {
      const datei = name + '_' + typ + '_s' + st + '.png';
      jobs.push(ladeBild(ORDNER + datei + (version ? '?v=' + version : '')).then(img => { try { if (img) e[typ][st] = alsCanvas(img); else e.fehlt.push(datei); } catch (err) { e.fehlt.push(datei); } fertig++; try { if (fortschritt) fortschritt(fertig, jobs.length); } catch (err) {} }));
    }));
  });
  Object.keys(cache).forEach(k => delete cache[k]);
  if (fortschritt) try { fortschritt(0, jobs.length); } catch (err) {}
  return Promise.all(jobs).then(() => { Object.keys(cache).forEach(k => delete cache[k]); const f = []; Object.values(BILD).forEach(e => f.push(...e.fehlt)); if (f.length) console.warn('Monster-Bilder fehlen:', f); return f; });
};

// Grundbild einer Art und Stufe (fehlt es: nächste vorhandene Stufe, sonst Platzhalter)
function quelle(art, typ, stufe) {
  const e = BILD[art], st = stufe || 1;
  if (e) {
    if (e[typ][st]) return e[typ][st];
    const da = Object.keys(e[typ]).map(Number).sort((a, b) => Math.abs(a - st) - Math.abs(b - st) || a - b);
    if (da.length) return e[typ][da[0]];
  }
  const k = 'platz:' + typ + ':' + st; if (cache[k]) return cache[k];
  return cache[k] = typ === 'welt' ? platzhalter(WELT[0], WELT[1]) : platzhalter(KAMPF_N[st] || 80, KAMPF_N[st] || 80);
}
const profil = art => (A.animProfil ? A.animProfil(art) : { cut: 0.62 });

// Atmen: Oberkörper (Zeilen oberhalb cut) 1 px höher, Naht geschlossen
function atmen(src, cut) {
  const w = src.width, h = src.height, y = Math.max(1, Math.min(h - 1, Math.round(cut * h))), { c, g } = cv(w, h);
  g.drawImage(src, 0, y, w, h - y, 0, y, w, h - y); g.drawImage(src, 0, 0, w, y, 0, -1, w, y); g.drawImage(src, 0, y - 1, w, 1, 0, y - 1, w, 1);
  return c;
}
// Blinzeln: Punkte aus "anim.blink" überschreiben (ohne Daten: unverändert)
function blinzeln(src, art, stufe) {
  const m = mon(art), b = m && m.anim && m.anim.blink && m.anim.blink[stufe]; if (!b || !b.length) return src;
  const { c, g } = cv(src.width, src.height); g.drawImage(src, 0, 0); b.forEach(([x, y, col]) => { g.clearRect(x, y, 1, 1); g.fillStyle = col; g.fillRect(x, y, 1, 1); }); return c;
}
// Korrumpiert (Stilbrief 8.9): ausgeblichen und grau, Augen (kräftiges Gelb/Orange) bleiben als einziger Farbakzent, Ketten und Schloss
function korrumpiert(src, klein) {
  const w = src.width, h = src.height, { c, g } = cv(w, h); g.drawImage(src, 0, 0);
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 10) continue;
    const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
    const auge = sat > 0.55 && r > 180 && gg > 130 && b < 110;           // Gelb/Gold
    if (auge) continue;
    const l = 0.3 * r + 0.55 * gg + 0.15 * b, v = Math.round(40 + l * 0.62);
    d[i] = v + 4; d[i + 1] = v + 2; d[i + 2] = v + 8; }
  g.putImageData(id, 0, 0);
  // Kette quer über den unteren Körper (nur dort, wo das Monster ist)
  const y = Math.round(h * (klein ? 0.7 : 0.74)), on = x => { const p = g.getImageData(x, y, 1, 1).data; return p[3] > 10; };
  const st = klein ? 3 : 5;
  let n = 0, mitte = null;
  for (let x = 1; x < w - 2; x += st) { if (!on(x)) continue; n++;
    g.fillStyle = OUT; g.fillRect(x - 1, y - (klein ? 1 : 2), klein ? 3 : 5, klein ? 2 : 4);
    g.fillStyle = n % 2 ? '#cfd4dc' : '#8d939d'; g.fillRect(x, y - (klein ? 1 : 1), klein ? 1 : 3, klein ? 1 : 2);
    if (mitte === null && n === 3) mitte = x; }
  if (!klein && mitte !== null) {       // Schloss
    const x = mitte, yy = y + 2; g.fillStyle = '#5c616a'; g.fillRect(x, yy - 4, 1, 4); g.fillRect(x + 5, yy - 4, 1, 4); g.fillRect(x + 1, yy - 5, 4, 1);
    g.fillStyle = OUT; g.fillRect(x - 1, yy, 8, 6); g.fillStyle = '#9aa1ab'; g.fillRect(x, yy + 1, 6, 4); g.fillStyle = '#c7ccd3'; g.fillRect(x, yy + 1, 6, 1); g.fillStyle = '#26252a'; g.fillRect(x + 3, yy + 2, 1, 2); }
  return c;
}

/* ---------- öffentlicher Zugriff (Kampf, Monsterbuch, Evolution, Consultorio, Wortnetz-Karte, Welt) ---------- */
A.MONSTER_GROESSE = (art, stufe) => quelle(art, 'kampf', stufe).width;
A.maxStufeBild = art => { const e = BILD[art]; return e ? Math.max(1, ...Object.keys(e.kampf).map(Number)) : 1; };
A.monsterBild = function (art, stufe, ph, blink, korrupt) {
  const st = stufe || 1, k = ['k', art, st, ph ? 1 : 0, blink ? 1 : 0, korrupt ? 1 : 0].join(':'); if (cache[k]) return cache[k];
  let c = quelle(art, 'kampf', st);
  if (blink) c = blinzeln(c, art, st);
  if (korrupt) c = korrumpiert(c, false);
  if (ph) c = atmen(c, profil(art).cut);
  return cache[k] = c;
};
A.weltBild = function (art, stufe, ph, korrupt) {
  const st = stufe || 1, k = ['w', art, st, ph ? 1 : 0, korrupt ? 1 : 0].join(':'); if (cache[k]) return cache[k];
  let c = quelle(art, 'welt', st);
  if (korrupt) c = korrumpiert(c, true);
  if (ph) c = atmen(c, profil(art).cut);
  return cache[k] = c;
};
A.kampfKey = (art, stufe, korrupt) => 'mk-' + A.spriteName(art) + '-' + (stufe || 1) + (korrupt ? 'k' : '');
A.weltKey = (art, korrupt, stufe) => 'mw-' + A.spriteName(art) + '-' + (stufe || 1) + (korrupt ? 'k' : '');

/* ---------- Phaser-Texturen: je Art und Stufe Kampf (3 Bilder: Ruhe, Atmen, Blinzeln) und Welt (2 Bilder) ---------- */
A.registerMonsterSprites = function (scene) {
  const tx = scene.textures, an = scene.anims;
  const sheet = (bilder) => { const w = bilder[0].width, h = bilder[0].height, { c, g } = cv(w * bilder.length, h); bilder.forEach((b, i) => g.drawImage(b, i * w, 0)); return { c, w, h }; };
  const add = (key, bilder) => { if (tx.exists(key)) return; const s = sheet(bilder), t = tx.addCanvas(key, s.c); bilder.forEach((_, i) => t.add(i, 0, i * s.w, 0, s.w, s.h)); };
  const anim = (key, tex, frames, rate) => { if (an.exists(key)) return; an.create({ key, frames: frames.map(f => ({ key: tex, frame: f })), frameRate: rate, repeat: -1 }); };
  const arten = ((LX.Lernstoff && LX.Lernstoff.raw.monster) || []).filter(m => m.implementiert);
  arten.forEach(m => stufenVon(m).forEach(st => {
    [false].concat(m.korrupt && st === 1 ? [true] : []).forEach(k => {
      try {
        const kk = A.kampfKey(m.id, st, k); add(kk, [A.monsterBild(m.id, st, 0, false, k), A.monsterBild(m.id, st, 1, false, k), A.monsterBild(m.id, st, 0, true, k)]);
        anim(kk + '-idle', kk, [0, 1, 0, 1, 0, 2, 0, 1], 3);
        const wk = A.weltKey(m.id, k, st); add(wk, [A.weltBild(m.id, st, 0, k), A.weltBild(m.id, st, 1, k)]);
        anim(wk, wk, [0, 1], 2.5);
      } catch (e) { console.warn('Monster-Textur', m.id, st, e); if (window.lxFehler) window.lxFehler('Monster-Bild ' + m.id + ' Stufe ' + st + ': ' + (e && e.message), 'grafik-mons'); }
    });
  }));
};

/* ---------- Porträt (16×16) für Dialoge: look = Monster-ID oder Sprite-Name → Kopf aus dem Welt-Bild ---------- */
const portraitAlt = A.portrait;
A.portrait = function (canvas, look) {
  const art = BILD[look] ? look : Object.keys(BILD).find(a => BILD[a].name === look || a === 'mon_' + look);
  if (!art) return portraitAlt(canvas, look);
  const src = quelle(art, 'welt', 1), g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16);
  // linkes oberes Viertel des Umrisses (Kopf, Monster blicken nach links)
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data; let x0 = src.width, y0 = src.height;
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (y < y0) y0 = y; }
  g.drawImage(src, Math.max(0, x0 - 1), Math.max(0, y0 - 1), 16, 16, 0, 0, 16, 16);
};
})();
