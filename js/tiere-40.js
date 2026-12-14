/* =====================================================================
   lexiGÓ 4.0 · Tiere auf dem Land (LX.Tiere): Pferde, Kühe, Schafe, Schweine, Kaninchen, Meerschweinchen, Katzen,
   Hunde (Canelo, Trufa). Alles im Code gezeichnet (Blick nach links, gespiegelt nach rechts), mit kleinem Verhalten:
     Weidetiere  stehen, grasen, schlagen mit dem Schwanz, gehen zu einem Ziel in ihrem Gehege, schauen zur Figur
     Kleintiere  sitzen, putzen sich, hoppeln/flitzen weg, wenn man zu nah kommt, und kommen zurück
     Katzen      dösen, strecken sich, laufen ein Stück, schnurren beim Ansprechen
     Hunde       Canelo: Hütte, Führen (Story), Bellen; Trufa folgt Doña Marga
   Jedes Tier ist ansprechbar (E/antippen): kurzer Text mit Lernwort, Herz oder Note über dem Kopf.
   Daten: def.tiere in js/gebiete-u3.js, npcs[].tier (Begleittier einer Person). Story-Zugriff: LX.Tiere.canelo(scene).
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, tp = v => v * 16;
const OUT = '#2a1a14';

/* ---------- Zeichnungen ---------- */
// Jede Art: Bildgröße und eine Funktion f(r, p, E, k) für Bild k
const ARTEN = {
  pferd: { w: 32, h: 26, n: 8, farben: { lucero: ['#6e3e22', '#4a2814', '#2a1810', '#f3efe4'], pony: ['#e8d2a8', '#c8a878', '#f3efe4', '#ffffff'] } },
  kuh: { w: 32, h: 22, n: 6 }, schaf: { w: 20, h: 16, n: 4 }, schwein: { w: 20, h: 14, n: 4 },
  kaninchen: { w: 12, h: 11, n: 4 }, meerschweinchen: { w: 11, h: 8, n: 3 },
  katze: { w: 16, h: 13, n: 5, farben: { grau: ['#9a9aa4', '#6e6e78', '#c9c9d2'], rot: ['#e8a060', '#c47a3a', '#f6c890'] } },
  hund: { w: 20, h: 17, n: 8, farben: { canelo: ['#c8843a', '#9a5a26', '#f3d2a0'], trufa: ['#3a3038', '#24202a', '#6a5a64'] } }
};
function zeichnen(art, variante) {
  const D = ARTEN[art], { c, g } = cv(D.w * D.n, D.h);
  for (let k = 0; k < D.n; k++) { const o = k * D.w, P = pen(g, o, 0), E = (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col, o, 0); MALEN[art](P.r, P.p, E, k, variante, D); }
  outline(g, 0, 0, D.w * D.n, D.h, OUT); return c;
}
const MALEN = {
  pferd(r, p, E, k, v, D) { const [f, fs, mh, ab] = D.farben[v] || D.farben.lucero, H = D.h - 1, lauf = k >= 4 ? k - 4 : -1, gras = k === 2 || k === 3;
    const bein = (x, ph) => { const lift = lauf >= 0 ? (((lauf + ph) % 4) < 2 ? 1 : 0) : 0; r(x, H - 9 + 0, 2, 9 - lift, fs); r(x, H - 1 - lift, 2, 1, '#2a1a12'); };
    bein(22, 0); bein(25, 2);
    E(19, H - 11, 9, 5, f); E(18, H - 12, 7, 3, A.shade(f, 18));
    // Schweif (schlägt in Bild 1)
    const sw = k === 1 ? -2 : lauf >= 0 ? (lauf % 2) : 0; r(27, H - 14, 2, 3, mh); r(28 + sw, H - 12, 2, 7, mh); r(28 + sw, H - 6, 1, 2, mh);
    bein(12, 1); bein(15, 3);
    if (gras) { const d = k === 3 ? 1 : 0; r(8, H - 13 + 3, 5, 6, f); E(6, H - 4 + d, 3, 3, f); r(3, H - 3 + d, 3, 2, fs); r(9, H - 14, 4, 5, mh); }
    else { r(9, H - 18, 5, 9, f); r(10, H - 19, 6, 3, mh); E(7, H - 20, 4, 3, f); r(3, H - 20, 4, 3, fs); r(3, H - 18, 3, 1, '#2a1a12'); r(8, H - 24, 2, 3, f); r(6, H - 22, 1, 1, '#2a1a12'); r(6, H - 21, 2, 1, ab); r(11, H - 23, 2, 4, mh); }
  },
  kuh(r, p, E, k) { const H = 21, lauf = k >= 4 ? k - 4 : -1, gras = k === 2 || k === 3, W = '#f6f2ea', S = '#3a3038';
    const bein = (x, ph) => { const lift = lauf >= 0 && ((lauf + ph) % 2) ? 1 : 0; r(x, H - 7, 3, 7 - lift, '#e6dfd0'); r(x, H - 1 - lift, 3, 1, '#4a3a30'); };
    bein(23, 0); bein(26, 1); E(18, H - 10, 11, 6, W); E(14, H - 12, 3, 2, S); E(22, H - 9, 3, 3, S); E(25, H - 13, 2, 2, S); E(19, H - 5, 3, 1.5, '#ffb4c8');
    r(29, H - 13 + (k === 1 ? 1 : 0), 1, 7, '#e6dfd0'); r(29 + (k === 1 ? 1 : 0), H - 6, 2, 2, S); bein(10, 1); bein(13, 0);
    if (gras) { const d = k === 3 ? 1 : 0; E(6, H - 3 + d, 4, 3, W); E(3, H - 2 + d, 2.4, 2, '#ffc2d2'); r(8, H - 6, 2, 1, '#f3e2b4'); }
    else { E(6, H - 13, 5, 4, W); E(5, H - 15, 2, 1.6, S); E(2.5, H - 11, 2.6, 2, '#ffc2d2'); p(4, H - 14, '#2a1a12'); r(8, H - 18, 1, 3, '#f3e2b4'); r(3, H - 18, 1, 3, '#f3e2b4'); r(9, H - 16, 3, 2, W); }
  },
  schaf(r, p, E, k) { const H = 15, lauf = k >= 2 ? k - 2 : -1, W = '#f3efe4';
    [6, 9, 12, 15].forEach((x, i) => { const lift = lauf >= 0 && ((lauf + i) % 2) ? 1 : 0; r(x, H - 4, 2, 4 - lift, '#3a3038'); });
    for (let i = 0; i < 7; i++) E(7 + (i % 4) * 3, H - 8 - (i > 3 ? 3 : 0), 3.4, 3, i % 2 ? W : '#e6e0d2'); E(11, H - 8, 6, 4, W);
    const kh = k === 1 ? 2 : 0; E(4, H - 9 + kh, 3, 3, '#3a3038'); p(3, H - 10 + kh, '#f3efe4'); r(5, H - 12 + kh, 2, 1, '#3a3038'); },
  schwein(r, p, E, k) { const H = 13, lauf = k >= 2 ? k - 2 : -1, F = '#f2a8b0';
    [6, 9, 12, 15].forEach((x, i) => { const lift = lauf >= 0 && ((lauf + i) % 2) ? 1 : 0; r(x, H - 3, 2, 3 - lift, '#d88890'); });
    E(11, H - 6, 7, 4, F); E(10, H - 8, 5, 2, '#f8c4ca'); E(4, H - 7, 3.4, 3, F); const sn = k === 1 ? 1 : 0; E(1.5 - sn, H - 6, 1.6, 1.6, '#e8848e'); p(1 - sn, H - 6, '#8a3a44'); p(3, H - 8, '#2a1a12'); r(5, H - 11, 2, 2, '#e8848e');
    for (let i = 0; i < 3; i++) p(18 + (i % 2), H - 8 - i, '#e8848e'); r(10, H - 4, 4, 1, '#c89060'); },
  kaninchen(r, p, E, k, v) { const H = 10, F = k === 1 ? '#f3efe4' : '#f3efe4', dy = k === 2 ? -2 : 0;
    E(6.5, H - 3 + dy, 4.4, 3, '#e8e2d6'); E(6.5, H - 3.5 + dy, 3.6, 2.4, F); E(3, H - 5 + dy, 2.6, 2.4, F); r(2, H - 10 + dy + (k === 1 ? 1 : 0), 1, 4, F); r(4, H - 10 + dy, 1, 4, F); p(2, H - 5 + dy, '#2a1a12'); p(1, H - 4 + dy, '#ffb4c8'); E(10.5, H - 4 + dy, 1.4, 1.4, '#ffffff');
    if (k === 3) { r(0, H - 3, 2, 1, '#5fae4c'); } },
  meerschweinchen(r, p, E, k) { const H = 7, dx = k === 2 ? 1 : 0; E(5.5 + dx, H - 3, 4.6, 2.8, '#c8843a'); E(7 + dx, H - 4, 2.6, 1.8, '#f3efe4'); E(3 + dx, H - 3, 1.6, 1.2, '#f3efe4'); p(2 + dx, H - 4, '#2a1a12'); r(1 + dx, H - 2, 1, 1, '#ffb4c8'); if (k) { p(3, H - 1, '#8a5a34'); p(8, H - 1, '#8a5a34'); } },
  katze(r, p, E, k, v, D) { const [f, fs, fl] = D.farben[v] || D.farben.grau, H = 12;
    if (k === 2) { E(8, H - 2, 6, 2.4, f); E(4, H - 3, 2.6, 2.2, f); r(3, H - 6, 1, 2, f); r(5, H - 6, 1, 2, f); r(13, H - 2, 3, 1, fs); r(3, H - 3, 2, 1, '#2a1a12'); return; }
    if (k >= 3) { const ph = k - 3; E(9, H - 5, 5, 2.6, f); r(5 + ph, H - 3, 1, 3, fs); r(12 - ph, H - 3, 1, 3, fs); E(4, H - 7, 2.8, 2.4, f); r(3, H - 10, 1, 2, f); r(5, H - 10, 1, 2, f); p(3, H - 7, '#62c370'); r(14, H - 8 + ph, 1, 4, f); return; }
    E(9, H - 4, 4.4, 3.6, f); E(9, H - 3, 2.6, 2, fl); E(5, H - 8, 3, 2.8, f); r(3, H - 11, 1, 2, f); r(6, H - 11, 1, 2, f); p(4, H - 8, k === 1 ? fs : '#62c370'); p(6, H - 8, k === 1 ? fs : '#62c370'); p(5, H - 7, '#ffb4c8');
    r(13, H - 3, 2, 1, f); r(14, H - 5 - (k === 1 ? 1 : 0), 1, 3, f); for (let i = 0; i < 3; i++) p(8 + i * 2, H - 6, fs); },
  hund(r, p, E, k, v, D) { const [f, fs, fl] = D.farben[v] || D.farben.canelo, H = 16;
    if (k === 7) { E(10, H - 3, 8, 3, f); E(4, H - 4, 3.4, 2.8, f); E(2, H - 3, 1.8, 1.4, fl); r(4, H - 7, 2, 3, fs); r(1, H - 4, 1, 1, '#2a1a12'); r(17, H - 3, 3, 1, f); return; }
    if (k === 0) { E(11, H - 5, 5, 5, f); E(10, H - 4, 3, 3, fl); r(8, H - 3, 2, 3, f); r(13, H - 1, 4, 1, fs); E(7, H - 11, 4, 3.6, f); E(4.4, H - 10, 2.6, 2, fl); p(3, H - 11, '#2a1a12'); r(8, H - 14, 2, 4, fs); p(6, H - 12, '#2a1a12'); r(15, H - 7, 1, 3, f); r(9, H - 7, 4, 1, '#c8432e'); return; }
    const lauf = k >= 2 && k <= 5 ? k - 2 : -1, bell = k === 6;
    const bein = (x, ph) => { const lift = lauf >= 0 && ((lauf + ph) % 2) ? 2 : 0; r(x, H - 5, 2, 5 - lift, fs); };
    bein(13, 0); bein(15, 1); E(11, H - 7, 6, 3.6, f); E(10, H - 6, 4, 2, fl); bein(6, 1); bein(8, 0);
    const kd = lauf >= 0 ? (lauf % 2) : 0; E(5, H - 11 + kd, 3.6, 3.4, f); E(2.6, H - 10 + kd, 2.2, 1.6, fl); p(1, H - 11 + kd, '#2a1a12'); r(6, H - 14 + kd, 2, 4, fs); p(4, H - 12 + kd, '#2a1a12'); r(6, H - 9, 4, 1, '#c8432e');
    if (bell) { r(1, H - 9, 3, 1, '#2a1a12'); r(1, H - 8, 2, 1, '#ff7a8a'); }
    r(17, H - 10 + (lauf >= 0 ? (lauf % 2) : (k === 1 ? 0 : 1)), 1, 4, f); r(18, H - 11 + (lauf >= 0 ? (lauf % 2) : 0), 1, 2, f); }
};

/* ---------- Texte beim Ansprechen (Lernwörter von Unidad 3) ---------- */
const TEXTE = {
  pferd: { lucero: { name: 'Lucero', pages: ['Lucero, das {{w_caballo}} von Abuelo. Er schnaubt und stupst deine Schulter.', 'Er ist ganz ruhig – {{w_tranquilo}}. Er riecht nach Heu und Sonne.'] },
    pony: { name: 'Pony', pages: ['Ein kleines Pony mit wuscheliger Mähne. Es kaut sehr konzentriert.', 'Auch ein Pony ist ein [[caballo]] – nur ein {{w_pequeno|pequeño}}.'] } },
  kuh: { name: 'Kuh', pages: ['Eine Kuh mit schwarzen Flecken. Sie kaut und kaut und kaut.', 'Muuuh. Auf Spanisch heißt sie [[la vaca]] – ein {{w_animal}} der {{w_granja}}.'] },
  schaf: { name: 'Schaf', pages: ['Ein Schaf von Señor Eusebio. Die Wolle ist warm und ein bisschen fettig.', '[[La oveja]] sagt: Mäh. Ganz {{w_tranquilo}}.'] },
  schwein: { name: 'Schwein', pages: ['Ein rosa Schwein wälzt sich glücklich im Matsch.', '[[El cerdo]]. Es grunzt, als würde es dir etwas erzählen.'] },
  kaninchen: { name: 'Kaninchen', pages: ['Ein {{w_conejo}} mit Schlappohr. Es mümmelt und lässt dich nicht aus den Augen.'] },
  meerschweinchen: { name: 'Chispa', pages: ['Chispa, das {{w_conejillo}}. Es quiekt laut und rennt im Kreis.'] },
  katze: { grau: { name: 'Pelusa', pages: ['Pelusa, die {{w_gato|gata}} von Abuela. Sie reibt sich an deinen Beinen.', 'Sie ist sehr {{w_carinoso|cariñosa}} – liebevoll und zutraulich. Sie schnurrt wie ein kleiner Motor.'] },
    rot: { name: 'Kater Tigre', pages: ['Ein roter {{w_gato}}, der dich gnädig anblinzelt.', 'Tigre jagt Mäuse in der Scheune. Heute ist er zu faul dafür.'] } },
  hund: { canelo: { name: 'Canelo', pages: ['Canelo, der Hofhund. Er wedelt so stark, dass sein ganzer Körper wackelt.', 'Er ist {{w_fiel}} – treu bis zum letzten Knochen.'] },
    trufa: { name: 'Trufa', pages: ['Trufa, die {{w_perro|perra}} von Doña Marga. Sie schnüffelt an deinen Schuhen.'] } }
};
const text = (art, v) => { const t = TEXTE[art]; return (t && t.pages ? t : (t && t[v]) || { name: art, pages: ['…'] }); };

/* ---------- Texturen und Animationen ---------- */
function key(art, v) { return 'tier-' + art + (v ? '-' + v : ''); }
function textur(scene, art, v) {
  const k = key(art, v), D = ARTEN[art]; if (scene.textures.exists(k)) return k;
  const t = scene.textures.addCanvas(k, zeichnen(art, v)); for (let i = 0; i < D.n; i++) t.add(i, 0, i * D.w, 0, D.w, D.h);
  return k;
}

/* ---------- Ein Tier ---------- */
class Tier {
  constructor(scene, art, v, x, y, opt) {
    this.scene = scene; this.art = art; this.v = v; this.opt = opt || {}; this.D = ARTEN[art];
    this.k = textur(scene, art, v); this.s = scene.add.sprite(x, y, this.k, 0).setOrigin(0.5, 1).setDepth(y);
    this.sh = scene.add.image(x, y - 1, 'misc', 'shadow').setDepth(1).setScale(this.D.w / 16, 1).setAlpha(0.8);
    this.rect = opt.rect ? opt.rect.map(tp) : [x - 30, y - 20, 60, 40]; this.st = 'stehen'; this.tm = 600 + Math.random() * 2500; this.ziel = null; this.f = 0; this.ft = 0;
    this.speed = { pferd: 16, kuh: 9, schaf: 10, schwein: 12, kaninchen: 40, meerschweinchen: 34, katze: 22, hund: 60 }[art] || 15;
    const T = text(art, v); this.name = T.name;
    this.it = { name: T.name, act: art === 'hund' || art === 'katze' ? 'Streicheln' : 'Ansehen', npc: { sprite: this.s, def: { fixed: true }, cat: true }, r: Math.max(18, this.D.w * 0.7), noBubble: false,
      onUse: (t, done) => { this.zuFigur(); this.st = 'stehen'; this.tm = 2500; scene.emote(this.s, art === 'katze' ? 'herz' : art === 'hund' ? 'herz' : 'note', 1400); LX.UI.openDialog(T.name, T.pages, done); } };
    scene.interactables.push(this.it); if (scene.addQuelle) scene.addQuelle(x / 16, y / 16, T.pages);
    this.s.setInteractive(); this.s.on('pointerdown', () => scene.tapTo(this.it));
  }
  frame(i) { if (this.s.frame && this.s.frame.name !== i) this.s.setFrame(i); }
  zuFigur() { const p = this.scene.player; if (p) this.s.setFlipX(p.x > this.s.x); }
  neuesZiel() { const [x, y, w, h] = this.rect; this.ziel = { x: x + 6 + Math.random() * (w - 12), y: y + 6 + Math.random() * (h - 12) }; }
  update(dt, time) {
    const s = this.s, p = this.scene.player, D = this.D, nah = p && Math.hypot(p.x - s.x, p.y - s.y) < 34;
    this.tm -= dt; this.ft += dt;
    if (this.st === 'skript') { this.laufAnim(); }
    else if (this.st === 'geht' && this.ziel) {
      const dx = this.ziel.x - s.x, dy = this.ziel.y - s.y, d = Math.hypot(dx, dy), sp = this.speed * (this.flucht ? 2.2 : 1) * dt / 1000;
      if (d < 1.5) { this.st = 'stehen'; this.flucht = false; this.tm = 1200 + Math.random() * 3500; }
      else { s.x += dx / d * Math.min(sp, d); s.y += dy / d * Math.min(sp, d); s.setFlipX(dx > 0); this.laufAnim(); }
    } else {
      // Kleintiere flüchten, Große schauen
      if (nah && (this.art === 'kaninchen' || this.art === 'meerschweinchen') && !this.it._gerade) { const [x, y, w, h] = this.rect; const fx = s.x + (s.x - p.x) * 2, fy = s.y + (s.y - p.y) * 2;
        this.ziel = { x: Math.max(x + 4, Math.min(x + w - 4, fx)), y: Math.max(y + 4, Math.min(y + h - 4, fy)) }; this.st = 'geht'; this.flucht = true; }
      else if (nah && (this.art === 'pferd' || this.art === 'kuh' || this.art === 'hund')) { this.zuFigur(); this.ruheAnim(time); }
      else { this.ruheAnim(time); if (this.tm <= 0 && !this.opt.fest) { if (Math.random() < 0.55) { this.neuesZiel(); this.st = 'geht'; } else { this.tm = 1500 + Math.random() * 3000; this.idleWahl = Math.random(); } } }
    }
    s.setDepth(s.y); this.sh.setPosition(s.x, s.y - 1);
  }
  laufAnim() { const a = this.art, sp = { pferd: 140, kuh: 220, schaf: 180, schwein: 160, kaninchen: 90, meerschweinchen: 70, katze: 130, hund: 80 }[a] || 160, n = Math.floor(this.ft / sp);
    if (a === 'pferd') this.frame(4 + n % 4); else if (a === 'kuh') this.frame(4 + n % 2); else if (a === 'schaf' || a === 'schwein') this.frame(2 + n % 2);
    else if (a === 'kaninchen') this.frame(n % 2 ? 2 : 0); else if (a === 'meerschweinchen') this.frame(1 + n % 2); else if (a === 'katze') this.frame(3 + n % 2); else if (a === 'hund') this.frame(2 + n % 4); }
  ruheAnim(time) { const a = this.art, w = this.idleWahl || 0, t = time / 1000 + this.s.x * 0.01;
    if (a === 'pferd' || a === 'kuh') { if (w > 0.5) this.frame((a === 'pferd' ? 2 : 2) + (Math.floor(t * 1.4) % 2)); else this.frame(Math.sin(t * 2.3) > 0.85 ? 1 : 0); }
    else if (a === 'schaf' || a === 'schwein') this.frame(Math.sin(t * 1.7) > 0.6 ? 1 : 0);
    else if (a === 'kaninchen') this.frame(w > 0.6 ? 3 : (Math.sin(t * 3.1) > 0.8 ? 1 : 0));
    else if (a === 'meerschweinchen') this.frame(0);
    else if (a === 'katze') this.frame(this.opt.liegt || w > 0.7 ? 2 : (Math.sin(t * 0.9) > 0.92 ? 1 : 0));
    else if (a === 'hund') this.frame(this.bellt ? 6 : (this.opt.schlaeft ? 7 : 0)); }
  weg() { this.s.destroy(); this.sh.destroy(); this.scene.interactables = this.scene.interactables.filter(i => i !== this.it); }
}

/* ---------- Canelo: Hofhund mit Führ-Logik ---------- */
class Hund extends Tier {
  constructor(scene, v, x, y, opt) { super(scene, 'hund', v, x, y, Object.assign({ fest: true }, opt)); this.heim = { x, y }; this.bellT = 0; }
  // läuft zu (x, y) in Pixeln; dort sitzt er
  geheZu(x, y, fertig) { this.ziel = { x, y }; this.st = 'skript'; this.fertig = fertig; this.s.setFlipX(x > this.s.x); }
  bellen(n) { this.bellt = true; this.bellT = 260; this.anzahl = (n || 2) - 1; this.scene.emote(this.s, 'ausruf', 700); if (LX.Story && LX.Story.klang) LX.Story.klang('bellen'); }
  update(dt, time) {
    const s = this.s;
    if (this.st === 'skript' && this.ziel) {
      const dx = this.ziel.x - s.x, dy = this.ziel.y - s.y, d = Math.hypot(dx, dy), sp = this.speed * dt / 1000;
      if (d < 2) { this.st = 'stehen'; this.ziel = null; s.setFlipX(false); const f = this.fertig; this.fertig = null; if (f) f(); }
      else { s.x += dx / d * Math.min(sp, d); s.y += dy / d * Math.min(sp, d); s.setFlipX(dx > 0); this.ft += dt; this.laufAnim(); }
    } else { this.ft += dt; if (this.scene.player && Math.hypot(this.scene.player.x - s.x, this.scene.player.y - s.y) < 40) this.zuFigur(); this.ruheAnim(time); }
    if (this.bellt) { this.bellT -= dt; if (this.bellT <= 0) { if (this.anzahl > 0) { this.anzahl--; this.bellT = 260; this.frame(0); this.scene.time.delayedCall(90, () => { if (s.active) this.frame(6); }); } else this.bellt = false; } }
    s.setDepth(s.y); this.sh.setPosition(s.x, s.y - 1);
  }
}

/* ---------- Begleittier einer Person (Trufa folgt Doña Marga) ---------- */
class Begleiter extends Tier {
  constructor(scene, art, v, npc, abstand) { super(scene, art, v, npc.sprite.x + 14, npc.sprite.y + 2, { fest: true }); this.npc = npc; this.ab = (abstand || 1) * 16; }
  update(dt, time) { const s = this.s, n = this.npc.sprite, tx = n.x + (this.npc.hdir === 'right' ? -this.ab : this.ab), ty = n.y + 2, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
    this.ft += dt; if (d > 3) { const sp = Math.min(d, (d > 30 ? 70 : 34) * dt / 1000); s.x += dx / d * sp; s.y += dy / d * sp; s.setFlipX(dx > 0); this.laufAnim(); } else this.ruheAnim(time);
    s.setDepth(s.y); this.sh.setPosition(s.x, s.y - 1); }
}

LX.Tiere = {
  ARTEN, zeichnen,
  texturen(scene) { /* Texturen entstehen bei Bedarf in textur() */ },
  bauen(scene, def) {
    const T = def.tiere || {}, L = scene.tiereU3 = [];
    const neu = (art, v, x, y, opt) => { const t = new Tier(scene, art, v, tp(x), tp(y), opt); L.push(t); return t; };
    const inRect = (r, i, n) => [r[0] + 1 + ((i + 0.5) / n) * (r[2] - 2), r[1] + 1 + hash(i, r[0] | 0, 301) * (r[3] - 2)];
    if (T.koppel) T.koppel.pferde.forEach((v, i) => { const [x, y] = inRect(T.koppel.r, i, T.koppel.pferde.length); neu('pferd', v, x, y, { rect: T.koppel.r }); });
    if (T.kuehe) for (let i = 0; i < T.kuehe.n; i++) { const [x, y] = inRect(T.kuehe.r, i, T.kuehe.n); neu('kuh', null, x, y, { rect: T.kuehe.r }); }
    if (T.schafe) for (let i = 0; i < T.schafe.n; i++) { const [x, y] = inRect(T.schafe.r, i, T.schafe.n); neu('schaf', null, x, y, { rect: T.schafe.r }); }
    if (T.schweine) for (let i = 0; i < T.schweine.n; i++) { const [x, y] = inRect(T.schweine.r, i, T.schweine.n); neu('schwein', null, x, y, { rect: T.schweine.r }); }
    if (T.kaninchen) for (let i = 0; i < T.kaninchen.n; i++) { const [x, y] = inRect(T.kaninchen.r, i, T.kaninchen.n); neu('kaninchen', null, x, y, { rect: T.kaninchen.r }); }
    if (T.meerschweinchen) for (let i = 0; i < T.meerschweinchen.n; i++) { const [x, y] = inRect(T.meerschweinchen.r, i, T.meerschweinchen.n); neu('meerschweinchen', null, x, y, { rect: T.meerschweinchen.r }); }
    (T.katzen || []).forEach(([x, y], i) => neu('katze', i % 2 ? 'rot' : 'grau', x, y, { rect: [x - 3, y - 2, 6, 3], liegt: i % 2 === 0 }));
    if (T.hund) { const h = new Hund(scene, 'canelo', tp(T.hund.x), tp(T.hund.y)); L.push(h); scene.canelo = h; }
    // Begleittiere von Personen
    (scene.npcs || []).forEach(n => { if (n.def.tier) { const b = new Begleiter(scene, 'hund', 'trufa', n, n.def.tier.abstand); L.push(b); } });
  },
  update(scene, time, dt) { (scene.tiereU3 || []).forEach(t => { if (t.s.active) t.update(dt, time); }); },
  // Canelo in einem Bereich ohne Hütte (Ankunft am Bahnhof): erscheint an (x, y) in Kacheln
  canelo(scene, x, y) { if (scene.canelo && scene.canelo.s.active) return scene.canelo; const h = new Hund(scene, 'canelo', tp(x), tp(y)); (scene.tiereU3 = scene.tiereU3 || []).push(h); scene.canelo = h; return h; },
  textur
};
})();
