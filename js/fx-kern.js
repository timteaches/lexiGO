/* =====================================================================
   LX.FX (neu in 2.6, Teil 3) – Kern der Attacken-Engine: Plan lesen, Szene zeichnen
   Eine Attacke ist ein PLAN (reine Daten, in attacken*.js erzeugt) und wird von einem SPIELER in Phaser gezeichnet.
   Der Zustand zu jeder Zeit t (ms) ist eine reine Funktion des Plans: spieler.zeige(t) – keine Simulation, kein Zufall zur Laufzeit.
   Das macht Hitstop (die Zeit steht im Plan still), Tests und Kontaktbögen einfach und verhindert Reste nach dem Abbruch.

   PLAN  { dauer, schaden (ms des ersten Treffers), treffer: [ms], att: [Schlüsselbilder Angreifer], tgt: [… Ziel], items: [Effekte], … }
     Schlüsselbild  { t, dx, dy, f (Bild), e (Übergang zum nächsten: lin|in|out|inout|back), al (Deckkraft), tint (0xRRGGBB | null) }
                    8.0: h (Höhe über dem Boden, Schatten bleibt unten), r (Drehung in Grad), sx/sy (Stauchung), eh/er (eigene Kurve für h und r)
     Neu in 8.0     lin (Tempolinien), str (Strahl), ton (Klang im Takt, js/klang-80.js)
     Effekte (Feld k)
       sp    Pixel-Sprite aus einem Streifen (fx-muster.js): name, par, t0, t1, a{x,y} → b{x,y}, e, sc, fx/fy (Spiegeln), add, d (Tiefe), fin/fout (ms), modus (dehnen|schleife), fps
       pt    Teilchen (Quadrate in Pixelgröße): t0, life, x0, y0, vx, vy, ay (px/s, px/s²), c (Farbfolge), g0, g1 (Größe in Bildpunkten), fin, fout, add
       geist Nachbilder des Angreifers/Ziels: wer, t0, t1, schritt, leben, a, tint
       imp   Impact-Frame: t0, dauer, typ (weiss|dunkel|farbe), farbe, x, y (Strahlenmitte), n
       fl    Aufblitzen der ganzen Bühne: t0, t1, farbe, a
       dim   Kulisse abdunkeln: t0, t1, a
       sch   Kamera wackelt: t0, dauer, amp (Bildpunkte)
       zoom  Kamera zoomt kurz (Stoß): t0, dauer, z (z. B. 1.04), x, y (Blickpunkt)
   Pixelgröße: s (Bildschirmpixel je Bildpunkt) = Skala der Monster. Alles bleibt scharf (ganzzahlige Skalierung, keine Drehung).
   ===================================================================== */
(function () {
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, f) => a + (b - a) * f;
const EASE = {
  lin: f => f, in: f => f * f, out: f => 1 - (1 - f) * (1 - f), inout: f => f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f),
  back: f => { const c = 1.9, x = f - 1; return 1 + (c + 1) * x * x * x + c * x * x; }, kick: f => 1 - Math.pow(1 - f, 3), stop: f => 0
};
function rng(seed) { let a = (seed | 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hexInt = h => typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16);
function rampe(cols, f) {   // Farbfolge → Zahl (RGB-Mischung)
  if (!cols || !cols.length) return 0xffffff; if (cols.length === 1) return cols[0];
  const x = clamp(f, 0, 1) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(x)), u = x - i, a = cols[i], b = cols[i + 1];
  const r = lerp(a >> 16, b >> 16, u), g = lerp((a >> 8) & 255, (b >> 8) & 255, u), bl = lerp(a & 255, b & 255, u); return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}

/* ---------- Pixel-Sprites: Erzeuger registrieren, Streifen als Textur ---------- */
const GEN = {}, stripCache = {};
// fn(par) → { c: Canvas (n Bilder nebeneinander), n, fw, fh, ox, oy (Ankerpunkt im Bild) }
function registriere(name, fn) { GEN[name] = fn; }
function strip(name, par) {
  const k = name + ':' + JSON.stringify(par || {}); if (stripCache[k]) return stripCache[k];
  const f = GEN[name]; if (!f) throw new Error('Effekt-Sprite fehlt: ' + name);
  const r = f(par || {}); r.k = k; r.ox = r.ox == null ? r.fw / 2 : r.ox; r.oy = r.oy == null ? r.fh / 2 : r.oy; return stripCache[k] = r;
}
let tzaehler = 0; const texNamen = {};
function stripKey(scene, name, par) {
  const r = strip(name, par); let key = texNamen[r.k];
  if (!key || !scene.textures.exists(key)) { key = 'fx' + (++tzaehler) + '-' + name; scene.textures.addCanvas(key, r.c); const t = scene.textures.get(key); for (let i = 0; i < r.n; i++) t.add(i, 0, i * r.fw, 0, r.fw, r.fh); texNamen[r.k] = key; }
  return { key, r };
}

/* ---------- Teilchen-Bausteine für Pläne ---------- */
// Burst: n Teilchen von (x, y) in Richtungen ang [a0, a1] (Grad, 0 = rechts, 90 = unten), Tempo spd [lo, hi] px/s
function burst(o, s) {
  const R = rng(o.seed || 7), out = [], n = o.n || 12;
  for (let i = 0; i < n; i++) {
    const a = lerp(o.ang ? o.ang[0] : 0, o.ang ? o.ang[1] : 360, o.fest ? i / Math.max(1, n - 1) : R()) * Math.PI / 180, v = lerp(o.spd ? o.spd[0] : 120, o.spd ? o.spd[1] : 260, R()) * s;
    out.push({ k: 'pt', t0: Math.round((o.t0 || 0) + R() * (o.streu || 0)), life: Math.round(lerp(o.life ? o.life[0] : 300, o.life ? o.life[1] : 520, R())), x0: o.x + (R() - 0.5) * (o.breit || 0) * s, y0: o.y + (R() - 0.5) * (o.hoch || 0) * s,
      vx: Math.cos(a) * v * (o.sx == null ? 1 : o.sx), vy: Math.sin(a) * v * (o.sy == null ? 1 : o.sy), ay: (o.g == null ? 300 : o.g) * s, ax: (o.ax || 0) * s, c: (o.cols || [0xffffff]).map(hexInt), g0: lerp(o.gr ? o.gr[0] : 1, o.gr ? o.gr[1] : 2, R()), g1: o.gEnde == null ? 0 : o.gEnde, fin: o.fin || 0, fout: o.fout == null ? 0.4 : o.fout, add: !!o.add, d: o.d || 8, hor: !!o.hor, vert: !!o.vert, len: o.len || 1 });
  }
  return out;
}

/* ---------- Spieler ---------- */
class Spieler {
  // o: { att, tgt (Sprites), von, zielPos, schatten: [{obj, boden}], mit: [Objekte, die mitwandern], atk: {key, F} , tz: {key, F} (Streifen mit Körperbildern), arena, s, buehne, plan }
  constructor(scene, o) {
    this.scene = scene; this.o = o; this.P = o.plan; this.s = o.s || 1; this.pool = []; this.n = 0; this.fertig = false; this.t0 = null; this.treffer = false; this.letzte = -1;
    this.att = o.att; this.tgt = o.tgt; this.B = o.buehne; this.cam = scene.cameras.main;
    this.rest = { a: { key: this.att.texture.key, anim: this.att.anims && this.att.anims.currentAnim ? this.att.anims.currentAnim.key : null, tint: false }, t: { key: this.tgt.texture.key, anim: this.tgt.anims && this.tgt.anims.currentAnim ? this.tgt.anims.currentAnim.key : null } };
    if (o.atk) { if (this.att.anims) this.att.anims.stop(); this.att.setTexture(o.atk.key, 'base'); }
    if (o.tz) { if (this.tgt.anims) this.tgt.anims.stop(); this.tgt.setTexture(o.tz.key, 'base'); }
    this.mit = (o.mit || []).filter(Boolean).map(e => e.obj ? { obj: e.obj, boden: !!e.boden, x: e.obj.x, y: e.obj.y, sx: e.obj.scaleX, sy: e.obj.scaleY, al: e.obj.alpha } : { obj: e, x: e.x, y: e.y });
    this.mitZ = (o.mitZiel || []).filter(Boolean).map(q => ({ obj: q, x: q.x, y: q.y, sx: q.scaleX, sy: q.scaleY, al: q.alpha }));   // 8.0: Schatten des Ziels
    this.gA = { x: this.att.scaleX, y: this.att.scaleY, fx: !!this.att.flipX }; this.gZ = { x: this.tgt.scaleX, y: this.tgt.scaleY, fx: !!this.tgt.flipX }; this.toene = (o.plan.items || []).filter(q => q.k === 'ton').sort((a, b) => a.t0 - b.t0); this.tonI = 0;
    this.camHome = { x: this.cam.scrollX, y: this.cam.scrollY, z: this.cam.zoom };
    this.ueber = scene.add.rectangle(0, 0, 10, 10, 0xffffff, 1).setOrigin(0, 0).setDepth(4.7).setVisible(false);   // Impact-Frame hinter den Monstern
    this.blitz = scene.add.rectangle(0, 0, 10, 10, 0xffffff, 1).setOrigin(0, 0).setDepth(9).setVisible(false);     // Aufblitzen vor allem
    this.ueber.setPosition(this.B.x - 4, this.B.y - 4).setSize(this.B.w + 8, this.B.h + 8); this.blitz.setPosition(this.B.x - 4, this.B.y - 4).setSize(this.B.w + 8, this.B.h + 8);
  }
  nimm(key, frame) {
    let im = this.pool[this.n]; if (!im) { im = this.scene.add.image(0, 0, key, frame); this.pool.push(im); }
    this.n++; if (im.texture.key !== key || frame !== undefined) im.setTexture(key, frame); im.setVisible(true).clearTint().setBlendMode(0).setAlpha(1).setFlip(false, false).setOrigin(0.5, 0.5).setScale(this.s).setRotation(0).setDepth(8); return im;
  }
  // 8.0: Fußpunkt, Höhe, Stauchung und Drehung um die Körpermitte (Anker bleibt unten in der Mitte; Drehung in 7,5°-Schritten)
  lage(sp, pos, S, G, hoehe) {
    const sx = S.sx || 1, sy = S.sy || 1, x = pos.x + S.dx, y = pos.y + S.dy - (S.h || 0); sp.setScale(G.x * sx, G.y * sy);
    if (S.r) { const w = Math.round(S.r / 7.5) * 7.5 * Math.PI / 180, m = hoehe * G.y * sy * 0.46; sp.setRotation(w); sp.setPosition(Math.round(x - Math.sin(w) * m), Math.round(y - m + Math.cos(w) * m)); }
    else { if (sp.rotation) sp.setRotation(0); sp.setPosition(Math.round(x), Math.round(y)); }
  }
  pose(K, t) {   // Schlüsselbilder → Zustand zur Zeit t
    let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++;
    const a = K[i], b = K[Math.min(K.length - 1, i + 1)], f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1, ef = (EASE[b.e || 'lin'] || EASE.lin)(f);
    const hf = b.eh ? (EASE[b.eh] || EASE.lin)(f) : ef, rf = b.er ? (EASE[b.er] || EASE.lin)(f) : ef;   // 8.0: eigene Kurve für Höhe (eh) und Drehung (er)
    return { dx: lerp(a.dx, b.dx, ef), dy: lerp(a.dy, b.dy, ef), h: lerp(a.h || 0, b.h || 0, hf), f: t >= b.t ? b.f : a.f, al: lerp(a.al == null ? 1 : a.al, b.al == null ? 1 : b.al, f), tint: t >= b.t ? b.tint : a.tint, sx: lerp(a.sx || 1, b.sx || 1, ef), sy: lerp(a.sy || 1, b.sy || 1, ef), r: lerp(a.r || 0, b.r || 0, rf), fl: t >= b.t ? b.fl : a.fl };
  }
  zeige(t) {
    const P = this.P, o = this.o, s = this.s, B = this.B; this.n = 0;
    // --- Körper ---
    const A = this.pose(P.att, t), Z = this.pose(P.tgt, t);
    const setze = (sp, pos, S, hat, G) => { if (hat) sp.setFrame(S.f); if (S.fl != null) sp.setFlipX(S.fl ? !G.fx : G.fx); this.lage(sp, pos, S, G, sp.height); sp.setAlpha(S.al); if (S.tint != null) sp.setTintFill(S.tint); else sp.clearTint(); };
    setze(this.att, o.von, A, !!o.atk, this.gA); setze(this.tgt, o.zielPos, Z, !!o.tz, this.gZ);
    this.mitZ.forEach(m => { const fa = clamp(1 - Z.h / (this.tgt.height * s * 1.3), 0.4, 1); m.obj.setPosition(m.x + Math.round(Z.dx), m.y + Math.round(Z.dy)).setScale(m.sx * fa, m.sy * fa).setAlpha(m.al * (0.4 + 0.6 * fa) * Z.al); });
    this.mit.forEach(m => { if (!m.boden) { m.obj.setPosition(m.x + Math.round(A.dx), m.y + Math.round(A.dy)); return; }
      const fa = clamp(1 - A.h / (this.att.height * s * 1.3), 0.45, 1);   // Schatten bleibt am Boden (folgt dem Bodenweg dx, dy) und schrumpft beim Sprung
      m.obj.setPosition(m.x + Math.round(A.dx), m.y + Math.round(A.dy)).setScale(m.sx * fa, m.sy * fa).setAlpha(m.al * (0.5 + 0.5 * fa) * A.al); });
    // --- Effekte ---
    let dim = 0, flash = null, imp = null, shake = 0, zoom = 1, zx = 0, zy = 0;
    for (const q of P.items) {
      if (q.k === 'pt') { const age = t - q.t0; if (age < 0 || age > q.life) continue; const f = age / q.life, ts = age / 1000;
        const al = (q.fin && f < q.fin ? f / q.fin : 1) * (q.fout && f > 1 - q.fout ? (1 - f) / q.fout : 1); if (al <= 0.02) continue;
        const g = lerp(q.g0, q.g1 === 0 ? 0.6 : q.g1, f) , im = this.nimm('lx-px'); const w = Math.max(1, Math.round(g)) * s, len = q.len || 1;
        const x = q.x0 + q.vx * ts + 0.5 * (q.ax || 0) * ts * ts, y = q.y0 + q.vy * ts + 0.5 * q.ay * ts * ts;
        im.setPosition(Math.round(x / s) * s, Math.round(y / s) * s).setScale(q.hor ? w * len : w, q.hor ? w : w * (q.vert ? len : 1)).setTint(rampe(q.c, f)).setAlpha(al).setDepth(q.d || 8); if (q.add) im.setBlendMode(1);
      } else if (q.k === 'sp') { if (t < q.t0 || t > q.t1) continue; const g = clamp((t - q.t0) / Math.max(1, q.t1 - q.t0), 0, 1), r = q.r || strip(q.name, q.par), kk = q.key || (q.key = stripKey(this.scene, q.name, q.par).key);
        const fr = q.modus === 'schleife' ? Math.floor((t - q.t0) / (1000 / (q.fps || 12))) % r.n : Math.min(r.n - 1, Math.floor((q.rueck ? 1 - g : g) * r.n)), eg = (EASE[q.e || 'lin'] || EASE.lin)(g);
        const al = (q.fin && t - q.t0 < q.fin ? (t - q.t0) / q.fin : 1) * (q.fout && q.t1 - t < q.fout ? (q.t1 - t) / q.fout : 1) * (q.al == null ? 1 : q.al); if (al <= 0.02) continue;
        const sc = (q.sc || 1) * (q.sc1 != null ? lerp(1, q.sc1, eg) : 1), im = this.nimm(kk, fr); im.setOrigin(r.ox / r.fw, r.oy / r.fh).setScale(s * sc).setFlip(!!q.fx, !!q.fy).setAlpha(al).setDepth(q.d || 8);
        im.setPosition(Math.round(lerp(q.a.x, q.b.x, eg)), Math.round(lerp(q.a.y, q.b.y, eg))); if (q.add) im.setBlendMode(1); if (q.tint != null) im.setTintFill(q.tint);
      } else if (q.k === 'bl') { if (t < q.t0 || t > q.t1) continue;   // Blitz: gezackte Linie aus Quadraten, flackert alle 'flimmer' ms neu
        const al = (q.fin && t - q.t0 < q.fin ? (t - q.t0) / q.fin : 1) * (q.fout && q.t1 - t < q.fout ? (q.t1 - t) / q.fout : 1); if (al <= 0.02) continue;
        const sd = Math.floor((t - q.t0) / (q.flimmer || 60)), Rn = rng((q.seed || 1) * 131 + sd * 17), dx = q.b.x - q.a.x, dy = q.b.y - q.a.y, d = Math.hypot(dx, dy) || 1, px = Math.max(1, q.dick || 2) * s, nx = -dy / d, ny = dx / d, nseg = Math.max(3, Math.round(d / (13 * s))), zk = (q.zack || 5) * s, wach = q.wachs ? clamp((t - q.t0) / q.wachs, 0, 1) : 1;
        const pts = []; for (let i = 0; i <= nseg; i++) { const f = i / nseg, j = i === 0 || i === nseg ? 0 : (Rn() - 0.5) * 2 * zk; pts.push({ x: q.a.x + dx * f + nx * j, y: q.a.y + dy * f + ny * j }); }
        const cl = q.col == null ? 0xc9b8ff : q.col, last = Math.max(1, Math.round(nseg * wach));
        for (let pass = 0; pass < 3; pass++) for (let i = 0; i < last; i++) { const p0 = pts[i], p1 = pts[i + 1], L = Math.hypot(p1.x - p0.x, p1.y - p0.y), sz = pass === 0 ? px + 4 * s : pass === 1 ? px + 2 * s : px, st = Math.max(1, Math.ceil(L / (sz * 0.8)));   // Schrittweite ~ Quadratgröße: weniger Bilder, Linie bleibt lückenlos
          for (let k = 0; k < st; k++) { const f = k / st, im = this.nimm('lx-px'); im.setPosition(Math.round((p0.x + (p1.x - p0.x) * f) / s) * s, Math.round((p0.y + (p1.y - p0.y) * f) / s) * s).setScale(sz).setTint(pass === 0 ? 0x2a1f5c : pass === 1 ? cl : 0xffffff).setAlpha((pass === 0 ? 0.8 : 1) * al).setDepth((q.d || 8.2) + pass * 0.001); } }
      } else if (q.k === 'lin') { if (t < q.t0 || t > q.t1) continue;   // 8.0: Tempolinien über die ganze Bühne (w: Winkel in Grad, v: Tempo)
        const al = Math.min(1, (t - q.t0) / (q.fin || 60)) * Math.min(1, (q.t1 - t) / (q.fout || 90)) * (q.a == null ? 0.55 : q.a); if (al <= 0.02) continue;
        const w = (q.w || 90) * Math.PI / 180, ux = Math.cos(w), uy = Math.sin(w), D = Math.hypot(B.w, B.h) * 1.1, cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rn = rng(q.seed || 5), n = q.n || 26;
        for (let i = 0; i < n; i++) { const quer = (Rn() - 0.5) * D, len = (q.len || 60) * (0.5 + Rn()) * s, tempo = (q.v || 2.4) * (0.7 + Rn() * 0.7), ph = Rn() * D * 1.6, f = ((ph + (t - q.t0) * tempo) % (D * 1.6)) - D * 0.8, im = this.nimm('lx-px'), c = (q.cols || [0xffffff])[i % (q.cols || [1]).length];
          im.setPosition(Math.round(cx + ux * f - uy * quer), Math.round(cy + uy * f + ux * quer)).setRotation(w).setScale(len, (i % 4 ? 1 : 2) * s * (q.dick || 1)).setTint(hexInt(c)).setAlpha(al * (0.4 + 0.6 * Rn())).setDepth(q.d || 4.75); }
      } else if (q.k === 'str') { if (t < q.t0 || t > q.t1) continue;   // 8.0: Strahl von a nach b (Schichten von außen nach innen, pulsiert)
        const auf = clamp((t - q.t0) / (q.wachs || 90), 0, 1), zu = clamp((q.t1 - t) / (q.fout || 140), 0, 1), dx = (q.b.x - q.a.x) * auf, dy = (q.b.y - q.a.y) * auf, L = Math.hypot(dx, dy) || 1, w = Math.atan2(dy, dx), puls = 1 + 0.12 * Math.sin(t / 22);
        q.cols.forEach((c, i) => { const im = this.nimm('lx-px'), dk = Math.max(1, Math.round((q.dick || 12) * (1 - i / q.cols.length) * zu * puls)) * s; im.setPosition(Math.round(q.a.x + dx / 2), Math.round(q.a.y + dy / 2)).setRotation(w).setScale(L, dk).setTint(hexInt(c)).setAlpha((i ? 1 : 0.75)).setDepth((q.d || 8.2) + i * 0.001); });
        if (!q.glatt) for (let i = 0; i < 7; i++) { const f = ((i / 7) + t / 260) % 1, im = this.nimm('lx-px'), dk = (q.dick || 12) * zu * s; im.setPosition(Math.round(q.a.x + dx * f), Math.round(q.a.y + dy * f)).setRotation(w + Math.PI / 2).setScale(dk * 1.35, 2 * s).setTint(hexInt(q.cols[1] || 0xffffff)).setAlpha(0.8 * zu).setDepth((q.d || 8.2) + 0.01); }
      } else if (q.k === 'kl') { if (t < q.t0 || t > q.t1) continue;   // Klon: verkleinerte Kopie des Angreifers (z. B. Mini-Hablarabe) fliegt von a nach b (bogen = Flugbogen in Bildpunkten)
        const g = clamp((t - q.t0) / Math.max(1, q.t1 - q.t0), 0, 1), eg = (EASE[q.e || 'lin'] || EASE.lin)(g), al = (q.fin && t - q.t0 < q.fin ? (t - q.t0) / q.fin : 1) * (q.fout && q.t1 - t < q.fout ? (q.t1 - t) / q.fout : 1) * (q.al == null ? 1 : q.al); if (al <= 0.02) continue;
        const im = this.nimm(this.att.texture.key, q.f || 'streck'), k = (q.sc || 0.5);
        im.setOrigin(0.5, 1).setScale(this.att.scaleX * k, this.att.scaleY * k).setFlipX(q.fx != null ? q.fx : this.att.flipX).setAlpha(al).setDepth(q.d || 5.6).setPosition(Math.round(lerp(q.a.x, q.b.x, eg) / s) * s, Math.round((lerp(q.a.y, q.b.y, eg) - Math.sin(Math.PI * g) * (q.bogen || 0) * s) / s) * s); if (q.tint != null) im.setTintFill(q.tint);
      } else if (q.k === 'geist') { if (t < q.t0) continue; const att = q.wer !== 'z', K = att ? P.att : P.tgt, sp = att ? this.att : this.tgt, pos = att ? o.von : o.zielPos;
        for (let tt = q.t0; tt <= Math.min(q.t1, t); tt += q.schritt) { const age = t - tt; if (age > q.leben || age < 0) continue; const S = this.pose(K, tt), im = this.nimm(sp.texture.key, S.f);
          { const G = att ? this.gA : this.gZ; im.setOrigin(0.5, 1).setFlipX(S.fl ? !G.fx : G.fx); } this.lage(im, pos, S, att ? this.gA : this.gZ, sp.height); im.setAlpha((q.a == null ? 0.5 : q.a) * (1 - age / q.leben)).setDepth(q.d || (att ? 5.4 : 4.9)); if (q.tint != null) im.setTintFill(q.tint); if (q.add) im.setBlendMode(1); } }
      else if (q.k === 'imp') { if (t >= q.t0 && t <= q.t0 + q.dauer) imp = q; }
      else if (q.k === 'fl') { if (t >= q.t0 && t <= q.t1) { const g = (t - q.t0) / Math.max(1, q.t1 - q.t0), a = q.a * (1 - g); if (!flash || a > flash.a) flash = { farbe: q.farbe, a }; } }
      else if (q.k === 'dim') { if (t >= q.t0 && t <= q.t1) { const fi = q.fin ? clamp((t - q.t0) / q.fin, 0, 1) : 1, fo = q.fout ? clamp((q.t1 - t) / q.fout, 0, 1) : 1; dim = Math.max(dim, q.a * fi * fo); } }
      else if (q.k === 'sch') { if (t >= q.t0 && t <= q.t0 + q.dauer) { const g = (t - q.t0) / q.dauer, st = Math.floor((t - q.t0) / 34), R = rng(st * 977 + (q.seed || 3)); shake = Math.max(shake, Math.round(q.amp * (1 - g) * s)) * 1; this._sx = Math.round((R() - 0.5) * 2 * q.amp * (1 - g) * s); this._sy = Math.round((R() - 0.5) * 2 * q.amp * (1 - g) * s * 0.7); } }
      else if (q.k === 'zoom') { if (t >= q.t0 && t <= q.t0 + q.dauer) { const g = (t - q.t0) / q.dauer, b = g < 0.22 ? EASE.out(g / 0.22) : g < 0.45 ? 1 : 1 - EASE.inout((g - 0.45) / 0.55); if (1 + (q.z - 1) * b > zoom) { zoom = 1 + (q.z - 1) * b; zx = q.x; zy = q.y; } } }
    }
    // Impact-Frame: Bühne einfrieren – Farbfläche hinter den Monstern, Silhouetten, Strahlen
    if (imp) {
      const dunkel = imp.typ === 'dunkel', weiss = imp.typ === 'weiss';
      this.ueber.setVisible(true).setFillStyle(dunkel ? 0x120a24 : weiss ? 0xfff8e4 : hexInt(imp.farbe || 0xffd23f), 1);
      const sil = (sp, c) => sp.setTintFill(c); sil(this.tgt, dunkel ? 0xffffff : 0x1c1530); sil(this.att, dunkel ? hexInt(imp.farbe || 0xffd23f) : 0x1c1530);
      const st = stripKey(this.scene, 'strahlen', { n: imp.n || 22, r: imp.r || 70, seed: imp.seed || 5 }), im = this.nimm(st.key, 0);
      im.setPosition(Math.round(imp.x), Math.round(imp.y)).setScale(s * (imp.sc || 2)).setDepth(4.8).setTint(dunkel ? 0xffffff : weiss ? hexInt(imp.farbe || 0xe8443a) : 0xffffff);
      if (o.arena && o.arena.still) o.arena.still(true);
    } else { this.ueber.setVisible(false); if (o.arena && o.arena.still) o.arena.still(false); }
    if (flash) this.blitz.setVisible(true).setFillStyle(hexInt(flash.farbe || 0xffffff), 1).setAlpha(flash.a); else this.blitz.setVisible(false);
    if (o.arena && o.arena.abdunkeln) o.arena.abdunkeln(dim);
    // Kamera: Wackeln (ganze Pixel) und Zoom-Stoß
    const sx = shake ? this._sx : 0, sy = shake ? this._sy : 0;
    if (zoom > 1.0001) { this.cam.setZoom(zoom); const cx = B.x + B.w / 2, cy = B.y + B.h / 2, k = 1 - 1 / zoom; this.cam.centerOn(Math.round(cx + (zx - cx) * k * 0.9) + sx, Math.round(cy + (zy - cy) * k * 0.9) + sy); }
    else { if (this.cam.zoom !== this.camHome.z) this.cam.setZoom(this.camHome.z); this.cam.setScroll(this.camHome.x + sx, this.camHome.y + sy); }
    for (let i = this.n; i < this.pool.length; i++) this.pool[i].setVisible(false);
  }
  tick() {
    if (this.fertig) return; if (!(this.scene && this.scene.sys && (!this.scene.sys.isActive || this.scene.sys.isActive()))) { this.ende(); return; }
    const now = performance.now(); if (this.t0 == null) this.t0 = now; const t = now - this.t0;
    if (!this.treffer && t >= this.P.schaden) { this.treffer = true; if (this.o.onHit) LX.Darstellung.sicher('Angriff Treffer', this.o.onHit); }
    while (this.tonI < this.toene.length && this.toene[this.tonI].t0 <= t) { const q = this.toene[this.tonI++]; if (LX.Klang80) LX.Darstellung.sicher('Klang', () => LX.Klang80.spiele(q.n, q.v)); }   // 8.0
    if (t >= this.P.dauer) { this.ende(); return; }
    this.zeige(t);
  }
  ende() {
    if (this.fertig) return; this.fertig = true; const o = this.o;
    if (!this.treffer) { this.treffer = true; if (o.onHit) LX.Darstellung.sicher('Angriff Treffer', o.onHit); }
    try {
      this.pool.forEach(im => { try { im.destroy(); } catch (e) {} }); this.pool = []; if (this.ueber) this.ueber.destroy(); if (this.blitz) this.blitz.destroy();
      this.att.clearTint(); this.tgt.clearTint(); this.att.setAlpha(1); this.tgt.setAlpha(1);
      this.att.setRotation(0).setScale(this.gA.x, this.gA.y).setFlipX(this.gA.fx); this.tgt.setRotation(0).setScale(this.gZ.x, this.gZ.y).setFlipX(this.gZ.fx); this.mitZ.forEach(m => m.obj.setPosition(m.x, m.y).setScale(m.sx, m.sy).setAlpha(m.al));   // 8.0
      this.att.setPosition(o.von.x, o.von.y); this.tgt.setPosition(o.zielPos.x, o.zielPos.y);
      this.mit.forEach(m => { m.obj.setPosition(m.x, m.y); if (m.sx != null) { m.obj.setScale(m.sx, m.sy); m.obj.setAlpha(m.al); } });
      if (o.atk) { this.att.setTexture(this.rest.a.key, 0); if (this.rest.a.anim && this.att.play) this.att.play(this.rest.a.anim); }
      if (o.tz) { this.tgt.setTexture(this.rest.t.key, 0); if (this.rest.t.anim && this.tgt.play) this.tgt.play(this.rest.t.anim); }
      this.cam.setZoom(this.camHome.z); this.cam.setScroll(this.camHome.x, this.camHome.y);
      if (o.arena) { if (o.arena.abdunkeln) o.arena.abdunkeln(0); if (o.arena.still) o.arena.still(false); }
    } catch (e) {}
    clearTimeout(this.notbremse); if (this.scene.angriff === this) this.scene.angriff = null;
    if (o.onDone) LX.Darstellung.sicher('Angriff Ende', o.onDone);
  }
  skip() { this.ende(); } abbrechen() { this.ende(); }
  // Restzeit (ms) bis zum Ende der Attacke – der Kampf wartet so lange, bevor der nächste Zug beginnt
  rest() { return this.fertig ? 0 : Math.max(0, this.P.dauer - (this.t0 == null ? 0 : performance.now() - this.t0)); }
}

LX.FX = { EASE, clamp, lerp, rng, hexInt, rampe, registriere, strip, stripKey, burst, Spieler, GEN };
})();
