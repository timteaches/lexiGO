/* =====================================================================
   LX.Attacken (neu in 2.6, Teil 5) – Attacken als Choreografien: Plan bauen, Spieler starten
   Jede Attacke besteht aus vier Phasen (Zeiten in ms, je Monster und Stufe verschieden):
     1 Vorbereitung   Anticipation – Ducken/Ausholen, Energie sammelt sich, Körperteile leuchten, Boden und Kulisse reagieren
     2 Ausführung     schnelle Bewegung, große Effekte, leuchtende Spuren, Nachbilder
     3 Treffer        Hitstop (Zeit steht kurz), Impact-Frame, Blitz, Partikelausbruch, Wellen, Kamera-Stoß, Reaktion des Ziels
     4 Erholung       beide Monster kehren weich in die Ruhestellung zurück, Effekte verklingen
   Stufe 1 ist schon fertig gestaltet; Stufe 2 bringt mehr Energie und Zusatzeffekte, Stufe 3 die größte Ausführung.
   Choreografien stehen in CH[monsterId] = { 1: fn, 2: fn, 3: fn } oder eine Funktion für alle Stufen (stufe im Kontext c).
   Jede Funktion bekommt (pl, c): pl = Plan-Baukasten, c = Kontext (Positionen, Richtung, Pixelgröße, Farben).
   Läuft nur, wenn lernlogik.darstellung.schalter.attacken (und angriffsAnim) an ist; sonst die Animation aus 2.5 (kampf-anim.js).
   ===================================================================== */
(function () {
const FX = LX.FX, A = LX.Art, clamp = FX.clamp, lerp = FX.lerp;
const CH = {};

/* ---------- Kontext: alle Punkte der Bühne, die eine Choreografie braucht ---------- */
function kontext(o, s, P, F, FT) {
  const von = o.von, ziel = o.zielPos, B = o.buehne, ah = (F ? F.h : 80) * s, aw = (F ? F.w - 2 * F.m : 80) * s, th = (FT ? FT.h : 80) * s, tw = (FT ? FT.w - 2 * FT.m : 80) * s;
  let ux = ziel.x - von.x, uy = (ziel.y - th * 0.3) - (von.y - ah * 0.3); const dist = Math.hypot(ux, uy) || 1; ux /= dist; uy /= dist;
  const face = ux < 0 ? -1 : 1, mu = P.mund || [0.15, 0.3];
  const c = { s, von, ziel, B, ux, uy, face, dist, aw, ah, tw, th, P, art: o.art, stufe: o.stufe || 1, farbe: P.farbe || '#ffd23f', ally: !!o.istAlly,
    // Reichweite des Anlaufs: bis kurz vor das Ziel
    lunge: Math.max(0, dist - (aw + tw) * 0.5 * 0.9),
    mund: { x: von.x + face * (0.5 - mu[0]) * ((F ? F.w - 2 * F.m : 80) * s), y: von.y - (1 - mu[1]) * ah },
    mitte: { x: von.x, y: von.y - ah * 0.38 },
    treff: { x: ziel.x - face * tw * 0.05, y: ziel.y - th * 0.4 },
    fuss: { x: von.x, y: von.y }, zfuss: { x: ziel.x, y: ziel.y },
    // Punkt am Körper: Anteile (x von vorn nach hinten: 0 vorn, 1 hinten; y von oben)
    am(fx, fy) { return { x: von.x + face * (0.5 - fx) * ((F ? F.w - 2 * F.m : 80) * s), y: von.y - (1 - fy) * ah }; }
  };
  return c;
}

/* ---------- Plan-Baukasten ---------- */
class Plan {
  constructor(c) { this.c = c; this.att = []; this.tgt = []; this.items = []; this.tr = []; this.R = FX.rng(c.seed || 11); }
  a(t, dx, dy, f, e, x) { this.att.push(Object.assign({ t: Math.round(t), dx: Math.round(dx), dy: Math.round(dy), f: f || 'base', e: e || 'lin' }, x || {})); return this; }
  z(t, dx, dy, f, e, x) { this.tgt.push(Object.assign({ t: Math.round(t), dx: Math.round(dx), dy: Math.round(dy), f: f || 'base', e: e || 'lin' }, x || {})); return this; }
  add(...l) { l.forEach(q => Array.isArray(q) ? q.forEach(r => this.items.push(r)) : q && this.items.push(q)); return this; }
  hit(t) { this.tr.push(Math.round(t)); return this; }
  // Sprite-Effekt: von a nach b zwischen t0 und t1
  sp(name, par, t0, t1, a, b, o) { return this.add(Object.assign({ k: 'sp', name, par, t0: Math.round(t0), t1: Math.round(t1), a, b: b || a }, o || {})); }
  teile(o) { return this.add(FX.burst(o, this.c.s)); }
  // Teilchen, die von Punkten auf einem Ring zur Mitte fliegen (Energie sammelt sich)
  sammeln(o) {
    const s = this.c.s, rn = FX.rng(o.seed || 3), n = o.n || 14, out = [];
    for (let i = 0; i < n; i++) { const w = rn() * Math.PI * 2, r = lerp(o.r0, o.r1, rn()) * s, t0 = Math.round(o.t0 + rn() * (o.streu || 200)), life = Math.round(lerp(o.life ? o.life[0] : 180, o.life ? o.life[1] : 300, rn())), sq = o.squash || 0.8;
      const x0 = o.x + Math.cos(w) * r, y0 = o.y + Math.sin(w) * r * sq; out.push({ k: 'pt', t0, life, x0, y0, vx: (o.x - x0) / life * 1000, vy: (o.y - y0) / life * 1000, ay: 0, c: (o.cols || [0xffffff]).map(FX.hexInt), g0: o.gr ? o.gr[0] : 1, g1: o.gr ? o.gr[1] : 1, fin: 0.3, fout: 0.25, add: !!o.add, d: o.d || 8 }); }
    return this.add(out);
  }
  // Teilchenspur entlang einer Strecke (Tropfen, Funken, Federn …)
  spur(o) {
    const s = this.c.s, rn = FX.rng(o.seed || 4), n = o.n || 10, out = [];
    for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0, t0 = Math.round(lerp(o.t0, o.t1, f)), x = lerp(o.a.x, o.b.x, f) + (rn() - 0.5) * (o.streu || 8) * s, y = lerp(o.a.y, o.b.y, f) + (rn() - 0.5) * (o.streu || 8) * s;
      out.push({ k: 'pt', t0, life: Math.round(lerp(o.life ? o.life[0] : 220, o.life ? o.life[1] : 360, rn())), x0: x, y0: y, vx: (rn() - 0.5) * (o.v || 40) * s, vy: (o.vy0 == null ? -10 : o.vy0) * s + (rn() - 0.5) * (o.v || 40) * s * 0.6, ay: (o.g == null ? 200 : o.g) * s, c: (o.cols || [0xffffff]).map(FX.hexInt), g0: lerp(o.gr ? o.gr[0] : 1, o.gr ? o.gr[1] : 2, rn()), g1: 0, fin: 0, fout: 0.5, add: !!o.add, d: o.d || 8 }); }
    return this.add(out);
  }
  // Blitz von a nach b (gezackt, flackert); ä: optionale Seitenäste
  bolt(t0, t1, a, b, o) { const r = Object.assign({ k: 'bl', t0: Math.round(t0), t1: Math.round(t1), a, b, seed: 5, dick: 2, zack: 5, flimmer: 60, fout: 80 }, o || {}); this.add(r);
    const n = (o && o.aeste) || 0, s = this.c.s, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    for (let i = 0; i < n; i++) { const f = 0.22 + 0.5 * ((i * 0.37 + 0.13) % 0.6), p = { x: a.x + dx * f, y: a.y + dy * f }, sd = i % 2 ? 1 : -1, L = (26 + 9 * i) * s;
      this.add(Object.assign({}, r, { a: p, b: { x: p.x + (ux * 0.55 - uy * sd * 0.85) * L, y: p.y + (uy * 0.55 + ux * sd * 0.85) * L }, seed: r.seed + 7 + i, dick: Math.max(1, r.dick - 1), t0: r.t0 + 20 })); } return this; }
  geist(wer, t0, t1, o) { return this.add(Object.assign({ k: 'geist', wer, t0, t1, schritt: 36, leben: 200, a: 0.45 }, o || {})); }
  blitz(t0, t1, farbe, a) { return this.add({ k: 'fl', t0, t1, farbe, a: a == null ? 0.6 : a }); }
  dim(t0, t1, a, fin, fout) { return this.add({ k: 'dim', t0, t1, a, fin: fin || 120, fout: fout || 200 }); }
  wackeln(t0, dauer, amp, seed) { return this.add({ k: 'sch', t0, dauer, amp, seed }); }
  zoom(t0, dauer, z, p) { return this.add({ k: 'zoom', t0, dauer, z, x: p.x, y: p.y }); }
  impact(t0, dauer, typ, farbe, p, o) { return this.add(Object.assign({ k: 'imp', t0, dauer, typ, farbe, x: p.x, y: p.y }, o || {})); }

  /* ---- Trefferreaktion des Ziels ----
     t: Zeitpunkt des Einschlags, stopp: Hitstop (ms), kraft: 1 = normal, rueck: Rückstoß in Bildpunkten, flackern: Farben des Aufblitzens */
  reaktion(t, stopp, kraft, o) {
    const c = this.c, s = c.s, k = kraft || 1, rueck = ((o && o.rueck) || 9) * k * s, ux = c.ux, uy = c.uy, fl = (o && o.flackern) || [0xffffff, 0xffd98a], t1 = t + stopp;
    const R = (tt, f, k, e, x) => this.z(tt, ux * rueck * k, uy * rueck * k * 0.45, f, e, x);
    this.z(t - 20, 0, 0, 'base', 'lin').z(t, 0, 0, 'blitz', 'lin', { tint: 0xffffff }).z(t1 - 6, 0, 0, 'blitz', 'lin', { tint: 0xffffff });
    R(t1, 'rueck', 0.3, 'out', { tint: fl[0] }); R(t1 + 40, 'rueck', 1, 'out', { tint: null, al: 1 });          // ein weißer Treffer-Blitz (ca. 3 Bilder), dann Rückstoß
    R(t1 + 90, 'rueck', 0.95, 'lin', { al: 0.4 }); R(t1 + 130, 'rueck', 0.9, 'lin', { al: 1 });              // zweimal kurz blinken statt Farbfläche
    R(t1 + 170, 'rueck', 0.82, 'lin', { al: 0.4 }); R(t1 + 205, 'rueck', 0.78, 'lin', { al: 1 });
    if (o && o.ende === false) return t1 + 205;   // Kette: der nächste Treffer übernimmt das Ziel
    this.z(t1 + 340, ux * rueck * 0.3, uy * rueck * 0.12, 'base', 'inout').z(t1 + 470, 0, 0, 'base', 'out');
    return t1 + 470;
  }
  fertig() {
    const c = this.c, B = c.B, ah = c.ah, aw = c.aw + 2 * 0.1 * c.aw;
    const sort = K => { K.sort((a, b) => a.t - b.t); if (!K.length || K[0].t > 0) K.unshift({ t: 0, dx: 0, dy: 0, f: 'base', e: 'lin' }); return K; };
    sort(this.att); sort(this.tgt);
    // Angreifer bleibt in der Bühne (Mitte x, Fuß y)
    this.att.forEach(q => { if (q.frei) return; const x = clamp(c.von.x + q.dx, B.x + aw / 2 + 1, B.x + B.w - aw / 2 - 1), y = clamp(c.von.y + q.dy, B.y + ah * 0.55, B.y + B.h - 1); q.dx = Math.round(x - c.von.x); q.dy = Math.round(y - c.von.y); if (q.h) q.h = Math.max(0, Math.min(q.h, c.von.y + q.dy - (B.y + ah * 0.9))); });   // 8.0: frei = darf die Bühne verlassen
    if (this.knapp) {   // 8.0: Nachglühen endet kurz nach den Körpern, damit der Kampf zügig weitergeht
      const E = Math.max(this.att[this.att.length - 1].t, this.tgt[this.tgt.length - 1].t) + 90;
      this.items.forEach(q => { if (q.k === 'pt') { if (q.t0 + q.life > E) q.life = Math.max(40, E - q.t0); } else if (q.t1 != null && q.t1 > E && q.t0 < E && !/^l(schl|riss|glt|uhr|wort|sog|inv)$/.test(q.k)) { q.t1 = E; if (q.fout) q.fout = Math.min(q.fout, (E - q.t0) / 2); } }); this.items = this.items.filter(q => q.t0 < E); }
    if (this.tempo) { const f = this.tempo, F = v => Math.round(v * f), geaendert = new Set(); this.att.forEach(q => { q.t = F(q.t); }); this.tgt.forEach(q => { q.t = F(q.t); }); this.tr = this.tr.map(F); this.items.forEach(q => { if (geaendert.has(q)) return; geaendert.add(q); ['t0', 't1', 'dauer', 'wachs', 'halt', 'aus', 'stop', 'rueckAb'].forEach(k => { if (typeof q[k] === 'number') q[k] = F(q[k]); }); if (q.k === 'pt') q.life = Math.max(40, F(q.life)); }); }
    if (this.knapp && LX.V60 && LX.V60.ruhig && LX.V60.ruhig()) this.items = this.items.filter(q => !['imp', 'fl', 'lin', 'sch', 'zoom'].includes(q.k));   // Option „Effekte: ruhig“
    const dauer = Math.max(...this.att.map(q => q.t), ...this.tgt.map(q => q.t), ...this.items.map(q => q.k === 'pt' ? q.t0 + q.life : q.k === 'ton' ? 0 : q.k === 'imp' || q.k === 'sch' || q.k === 'zoom' ? q.t0 + q.dauer : q.t1 == null ? 0 : q.t1));
    return { dauer: Math.round(dauer + 30), schaden: this.tr[0] == null ? Math.round(dauer / 2) : this.tr[0], treffer: this.tr, att: this.att, tgt: this.tgt, items: this.items };
  }
}

/* ---------- Sammelstelle: Standardbausteine für mehrere Monster ---------- */
const STD = {
  // Bodenzeichen unter dem Angreifer
  sigil(pl, c, t0, t1, col, r) { return pl.sp('sigil', { col, r: r || 26, squash: 0.45 }, t0, t1, { x: c.von.x, y: c.von.y - 2 * c.s }, null, { modus: 'schleife', fps: 10, fin: 140, fout: 220, d: 2.6, add: true }); },
  // Aufprallring am Boden des Ziels
  boden(pl, c, t, col, r, o) { return pl.sp('ring', { col, r: r || 30, squash: 0.45, th: (o && o.th) || 3 }, t, t + ((o && o.dauer) || 320), { x: c.zfuss.x, y: c.zfuss.y - 2 * c.s }, null, Object.assign({ d: 2.7, fout: 140 }, o || {})); },
  // Ring „vor dem Ziel“ (Druckwelle in der Luft)
  welle(pl, c, t, col, r, o) { return pl.sp('ring', { col, r: r || 22, squash: 1, th: 2, umriss: true }, t, t + 260, c.treff, null, Object.assign({ d: 8.4, fout: 120 }, o || {})); }
};

/* ---------- Standard (ohne eigene Choreografie): Ducken, Sprung nach vorn, Funken – damit nie etwas fehlt ---------- */
CH.standard = function (pl, c) {
  const s = c.s, ux = c.ux, uy = c.uy, L = c.lunge * 0.8, col = FX.hexInt(c.farbe), back = 5 * s, T = 640;
  pl.a(0, 0, 0, 'base').a(220, -ux * back, -uy * back * 0.4, 'duck', 'out').a(420, -ux * back * 1.3, 0, 'glow', 'lin').a(T, ux * L, uy * L, 'streck', 'in').a(T + 120, ux * L, uy * L, 'streck', 'lin').a(T + 380, 0, 0, 'base', 'inout');
  pl.sammeln({ x: c.mitte.x, y: c.mitte.y, t0: 40, n: 10, r0: 20, r1: 34, cols: [0xffffff, col], life: [160, 260], streu: 200 });
  pl.geist('a', T - 100, T + 40, { tint: col, a: 0.35 });
  pl.hit(T); pl.reaktion(T, 70, 1);
  pl.sp('stern', { col: c.farbe, r: 14 }, T + 70, T + 330, c.treff, null, { d: 8.5 }); pl.sp('ring', { col: c.farbe, r: 22, squash: 0.45 }, T + 70, T + 400, { x: c.zfuss.x, y: c.zfuss.y }, null, { d: 2.7, fout: 150 });
  pl.teile({ x: c.treff.x, y: c.treff.y, t0: T + 70, n: 12, cols: ['#ffffff', c.farbe], spd: [120, 260], g: 260, life: [250, 450] });
  pl.wackeln(T + 70, 180, 1.5);
};

/* ---------- Abspielen ---------- */
function schluessel(art) { return String(art || '').replace(/_k$/, ''); }
function baue(scene, o) {
  const ai = o.angreiferInfo, ti = o.zielInfo, att = o.angreifer, tgt = o.ziel, s = Math.max(1, att.scaleX || 1);
  const AA = LX.AngriffAnim, P = ai ? AA.profil(ai.art, ai.stufe) : Object.assign({}, { farbe: '#ffd23f', mund: [0.3, 0.4] });
  const F = ai ? A.angriffFrames(ai.art, ai.stufe, ai.korrupt) : null, FT = ti ? A.angriffFrames(ti.art, ti.stufe, ti.korrupt) : null;
  const c = kontext(Object.assign({}, o, { art: ai ? ai.art : null, stufe: ai ? ai.stufe : 1, istAlly: o.angreifer === scene.ally }), s, P, F, FT); c.seed = o.seed || Math.floor(Math.random() * 99999) + 1;
  const pl = new Plan(c), id = schluessel(ai && ai.art), reg = CH[id], fn = typeof reg === 'function' ? reg : reg && (reg[Math.min(3, c.stufe)] || reg[1]);
  // 7.0: gewählte Attacke (scene.zug70 = { ally, foe }): zweite und Meisterattacke mit der Choreografie ihrer Wortart, sonst wie bisher
  const Z70 = scene.zug70 && scene.zug70[o.angreifer === scene.ally ? 'ally' : 'foe'], wa = Z70 && Z70.art !== 'eigen' && LX.Attacken.WA && LX.Attacken.WA[Z70.t];
  // 8.0: neue Körperbewegungen (js/attacken-80*.js); ohne sie (#aus-kampf80) die Choreografien aus 2.6 bis 7.0
  const N80 = LX.Attacken.N80 && LX.Attacken.N80(scene, c, Z70, id), sp80 = !!(scene.spez80 && o.angreifer === scene.ally); scene.spez80 = o.angreifer === scene.ally ? false : scene.spez80; c.spezial = sp80;
  if (N80) N80(pl, c, sp80 ? 3 : Z70 && Z70.art === 'meister' ? 2 : 1); else if (wa) wa(pl, c, Z70.art === 'meister' ? 2 : 1); else (fn || CH.standard)(pl, c);
  const plan = pl.fertig();
  return { plan, c, F, FT, ai, ti, s };
}
function spiele(scene, o) {
  const b = baue(scene, o), ai = b.ai, ti = b.ti;
  const atk = ai ? { key: A.angriffKey(scene, ai.art, ai.stufe, ai.korrupt) } : null, tz = ti ? { key: A.angriffKey(scene, ti.art, ti.stufe, ti.korrupt) } : null;
  const sp = new FX.Spieler(scene, { plan: b.plan, att: o.angreifer, tgt: o.ziel, von: o.von, zielPos: o.zielPos, mit: o.mitziehen, mitZiel: o.mitZiel, atk, tz, arena: scene.arena, s: b.s, buehne: o.buehne, onHit: o.onHit, onDone: o.onDone });
  sp.plan = b.plan; sp.notbremse = setTimeout(() => sp.ende(), b.plan.dauer + 500); return sp;
}
LX.Attacken = { CH, STD, Plan, baue, spiele, kontext, hat: art => !!CH[schluessel(art)] };
})();
