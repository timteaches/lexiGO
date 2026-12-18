/* =====================================================================
   lexiGÓ 4.9 – Monsterstall: Raum mit mehr Leben (Schalter #aus-stall49)
   · Wand: Vorhänge und Blumenkästen an den Fenstern, Regale mit Gläsern, Kreidetafel „HOY“ mit der Mahlzeit der Tageszeit,
     Korkbrett mit Zetteln, Seilrolle, Eimer, Laternen an Ketten, Lichtbahnen aus den Fenstern (je nach Tageszeit) auf dem Boden,
     ein ausgetretener Weg zur Tür und eine leichte Dunkelung der Ecken.
   · Szene: Kräuter, Knoblauch und Chili schaukeln unter dem Balken, Staubkörner schweben durch das Licht (nachts Glühwürmchen),
     die Laternen glimmen, auf dem Heu liegt eine Katze, die man streicheln kann.
   Gespeichert wird nichts.
   ===================================================================== */
(function () {
const A = LX.Art, ST = LX.Stall, V49 = LX.V49; if (!A || !ST || !ST.Grafik || !V49 || !V49.an('stall49')) return;
const G = ST.Grafik, SZ = LX.Szenen, tp = v => v * 16;

/* ---------- Wand und Boden ---------- */
const raum = G.raum;
G.raum = function (W, H, WALL) {
  const c = raum.apply(this, arguments); V49.sicher('Stall-Raum', () => {
    const g = c.getContext('2d'), r = (x, y, w, h, f, a) => { if (a != null) g.globalAlpha = a; g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); if (a != null) g.globalAlpha = 1; };
    const el = (cx, cy, rx, ry, f) => A.ell(g, cx, cy, rx, ry, f), licht = ST.licht(), WK = [74, W - 74];
    // Vorhänge (Karomuster) und Blumenkästen
    WK.forEach((x, k) => { [[x - 21, 0], [x + 15, 1]].forEach(([vx, s]) => { for (let y = 12; y < 36; y++) { const w = 6 - (y > 26 ? Math.round((y - 26) * (s ? -.35 : .35)) : 0); for (let i = 0; i < 6; i++) { const rot = ((i >> 1) + (y >> 1)) % 2; r(vx + i, y, 1, 1, rot ? '#fff4dc' : (k ? '#3f86d8' : '#d4603a')); } void w; }
        r(vx, 12, 6, 2, '#5a3420'); r(vx, 33, 6, 1, 'rgba(60,30,10,.3)'); r(vx + (s ? 0 : 4), 26, 2, 2, '#e9c53a'); });
      r(x - 18, 41, 36, 6, '#7a4b29'); r(x - 18, 41, 36, 1, '#b98250'); r(x - 18, 46, 36, 1, '#4a2c1e'); for (let i = 0; i < 7; i++) { const fx = x - 16 + i * 5, col = ['#e0483a', '#ffd23f', '#ff7aa2', '#c08ae8', '#ff9a3a'][(i + k) % 5]; r(fx + 1, 36 + (i % 2), 1, 6, '#3f8a34'); el(fx + 1.5, 35 + (i % 2), 2, 2, col); r(fx + 1, 34 + (i % 2), 1, 1, '#fff6c8'); r(fx - 1, 39, 2, 1, '#4f9a3c'); r(fx + 3, 40, 2, 1, '#4f9a3c'); } });
    // Regale mit Gläsern, Säcken und einem Brotlaib
    [[100, 0], [282, 1]].forEach(([x, k]) => { r(x, 44, 42, 3, '#7a4b29'); r(x, 44, 42, 1, '#b98250'); r(x + 3, 47, 3, 4, '#4a2c1e'); r(x + 36, 47, 3, 4, '#4a2c1e'); r(x, 47, 42, 1, 'rgba(40,20,8,.35)');
      [[3, '#e8424a'], [10, '#ffd23f'], [17, '#8ac84e'], [24, '#c08ae8']].forEach(([a, col], i) => { r(x + a, 35, 6, 9, 'rgba(210,235,245,.75)'); r(x + a, 35, 6, 1, '#8a6a40'); r(x + a + 1, 38 + (i % 2), 4, 5 - (i % 2), col); r(x + a + 1, 36, 1, 5, 'rgba(255,255,255,.7)'); });
      if (k) { r(x + 31, 37, 9, 7, '#d9c08a'); r(x + 33, 36, 5, 2, '#d9c08a'); r(x + 34, 39, 3, 1, '#8a4a2a'); } else { el(x + 34, 40, 5, 3.6, '#c98a3f'); el(x + 33, 38.6, 3, 1.4, '#f6d39a'); r(x + 31, 41, 7, 1, '#a86a32'); } });
    // Kreidetafel mit der Mahlzeit
    { const M = ST.mahlzeit(), kurz = (M.es || '').replace(/^(el|la|los|las|un|una) /, '').replace(/^bocado de /, ''), name = kurz.toUpperCase(), cx = 174, cy = 16;
      r(cx - 23, cy, 46, 30, '#5a3420'); r(cx - 23, cy, 46, 1, '#b98250'); r(cx - 21, cy + 2, 42, 26, '#2c3a34'); r(cx - 21, cy + 2, 42, 1, '#46584c'); r(cx - 21, cy + 27, 42, 1, '#1c2822'); r(cx - 1, cy - 3, 2, 3, '#6a6a72'); r(cx - 4, cy - 4, 8, 1, '#6a6a72');
      const t1 = 'HOY', t2 = A.textWidth(name) > 38 ? name.slice(0, 7) : name; A.drawText(g, t1, Math.round(cx - A.textWidth(t1) / 2), cy + 5, '#fff4dc'); r(cx - 15, cy + 12, 30, 1, 'rgba(243,234,210,.7)'); A.drawText(g, t2, Math.round(cx - A.textWidth(t2) / 2), cy + 16, '#ffd98a');
      el(cx + 9, cy + 24, 2.2, 2, '#f6a23a'); r(cx + 9, cy + 21, 1, 2, '#6fb85a'); r(cx - 12, cy + 23, 6, 3, '#e0a85f'); r(cx - 12, cy + 23, 6, 1, '#f6d39a'); r(cx - 2, cy + 25, 8, 1, 'rgba(243,234,210,.5)'); r(cx + 14, cy + 26, 2, 1, '#fff4dc'); }
    // Korkbrett mit Zetteln
    r(370, 14, 24, 28, '#5a3420'); r(372, 16, 20, 24, '#c8965a'); for (let i = 0; i < 26; i++) r(372 + (i * 7) % 19, 16 + (i * 11) % 23, 1, 1, '#a8743a');
    [[374, 18, '#fff4dc'], [382, 19, '#ffe28a'], [376, 28, '#c8e8f0'], [384, 29, '#ffd0dc']].forEach(([x, y, f], i) => { r(x, y, 7, 8 - (i % 2), f); r(x + 1, y + 2, 5, 1, '#9a8f8f'); r(x + 1, y + 4, 3, 1, '#9a8f8f'); r(x + 3, y - 1, 1, 1, '#e0483a'); });
    // Seilrolle und Eimer links
    r(18, 22, 12, 14, '#c9b48a'); for (let y = 23; y < 36; y += 2) r(18, y, 12, 1, '#a8946a'); r(17, 21, 14, 2, '#7a4b29'); r(17, 35, 14, 2, '#7a4b29'); r(23, 12, 2, 9, '#4a3a30'); el(24, 12, 3, 2, '#4a3a30');
    r(40, 34, 12, 11, '#8a8a94'); r(40, 34, 12, 2, '#c9d0da'); r(41, 36, 2, 8, '#a9b0bc'); r(39, 33, 14, 1, '#6a6a72'); r(44, 24, 1, 10, '#4a3a30'); r(43, 24, 3, 1, '#4a3a30');
    // Lichtbahnen aus den Fenstern auf den Boden
    const F = { tag: ['rgba(255,248,214,', .2], morgen: ['rgba(255,196,130,', .26], abend: ['rgba(255,150,120,', .19], nacht: ['rgba(150,170,255,', .14] }[licht], by = WALL, para = (x0, w, dx, len, a) => { g.fillStyle = F[0] + a + ')'; g.beginPath(); g.moveTo(x0, by); g.lineTo(x0 + w, by); g.lineTo(x0 + w + dx, by + len); g.lineTo(x0 + dx, by + len); g.closePath(); g.fill(); };
    WK.forEach((x, k) => { const d = k ? -62 : 62; [[-14, 0], [1, 0]].forEach(([a], i) => { para(x + a, 13, d, 92, F[1]); para(x + a + 2, 9, d * 1.35, 40, F[1] * .6); }); r(x - 14 + d * .5 - 2, by + 46, 30, 1, 'rgba(255,255,255,.04)'); });
    // ausgetretener Weg zur Tür, dunklere Ecken
    g.fillStyle = 'rgba(255,230,170,.1)'; g.beginPath(); g.moveTo(W / 2 - 26, H); g.lineTo(W / 2 + 26, H); g.lineTo(W / 2 + 16, H - 90); g.lineTo(W / 2 - 16, H - 90); g.closePath(); g.fill();
    const vg = g.createRadialGradient(W / 2, H * .58, H * .35, W / 2, H * .58, H * .95); vg.addColorStop(0, 'rgba(20,10,5,0)'); vg.addColorStop(1, 'rgba(20,10,5,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    r(0, WALL, W, 2, 'rgba(255,230,170,.12)');
  }); return c;
};

/* ---------- Szene ---------- */
const R = SZ && SZ.RoomScene && SZ.RoomScene.prototype; if (!R) return;
const cr = R.create, up = R.update;
R.create = function () {
  const r = cr.apply(this, arguments); if (this.roomId !== 'stall' || !this.stall47) return r;
  V49.sicher('Stall-Szene', () => {
    const sc = this, licht = ST.licht(), ruhig = LX.V46 && LX.V46.ruhig && LX.V46.ruhig(), hat = sc.textures.exists('m49'), W = sc.W || 416, H = sc.H || 240, HX = [[110, 'h_knoblauch'], [132, 'h_chili'], [240, 'h_kraut'], [292, 'h_lavendel'], [308, 'h_chili'], [380, 'h_knoblauch'], [404, 'h_schinken']], LA = [44, 372];
    if (hat) {
      HX.forEach(([x, f], i) => { const s = sc.add.image(x, 7, 'm49', f).setOrigin(.5, 0).setDepth(3.5); if (!ruhig) sc.tweens.add({ targets: s, angle: { from: -2.6, to: 2.6 + (i % 2) }, duration: 1800 + (i * 313) % 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (i * 211) % 900 }); });
      sc.s49Glanz = LA.map((x, i) => { const s = sc.add.image(x, 7, 'm49', 'h_laterne').setOrigin(.5, 0).setDepth(3.6); if (!ruhig) sc.tweens.add({ targets: s, angle: { from: -2, to: 2 }, duration: 2400 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        const gl = sc.add.ellipse(x, 24, 46, 34, 0xffd36b, 0).setDepth(3.7); gl.setBlendMode(Phaser.BlendModes.ADD); return gl; });
    }
    // Staub im Licht (nachts Glühwürmchen)
    const n = ruhig ? 0 : 16, nacht = licht === 'nacht';
    for (let i = 0; i < n; i++) { const x = 40 + Math.random() * (W - 80), y = 80 + Math.random() * (H - 140), p = sc.add.rectangle(x, y, nacht ? 2 : 1, nacht ? 2 : 1, nacht ? 0xfff3a0 : 0xfff2d0, 0).setDepth(8800);
      sc.tweens.add({ targets: p, alpha: { from: 0, to: nacht ? .9 : .65 }, x: x + (Math.random() * 26 - 13), y: y - 14 - Math.random() * 20, duration: 3200 + Math.random() * 3600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: Math.random() * 4000 }); }
    // Katze auf dem Heu
    if (LX.Tiere && LX.Tiere.bauen) { const alt = sc.tiereU3; LX.Tiere.bauen(sc, { tiere: { katzen: [[8.2, 6.9]] } }); sc.s49Katze = true; if (alt && alt.length) sc.tiereU3 = alt.concat(sc.tiereU3); }
  });
  return r;
};
R.update = function (time, dt) {
  const r = up.apply(this, arguments); if (this.roomId !== 'stall' || !this.stall47) return r;
  if (this.s49Katze && LX.Tiere) V49.sicher('Katze', () => LX.Tiere.update(this, time, dt));
  if (this.s49Glanz) { const an = ST.licht() !== 'tag'; this.s49Glanz.forEach((g, i) => g.setAlpha(an ? .24 + .05 * Math.sin(time / 330 + i * 2.3) : .05)); }
  return r;
};
})();
