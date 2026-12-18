/* =====================================================================
   lexiGÓ 4.6 – Shiny-Monster (LX.Shiny): seltene Farbvarianten, nur Aussehen, keine anderen Werte
   Bilder: dieselben Sprites, Farben im Farbkreis gedreht (DREH je Art); Umriss, Weiß und Grau bleiben. Kein neues Bild geladen.
   Technik: Überall, wo die Bildfunktionen „korrupt“ als Parameter haben, heißt 's' = Shiny-Fassung (Schlüssel mit Endung „s“).
   Chance: daten/v46.json shiny.chance (1 zu 60) je wilder Begegnung. Entwischt eins, merkt sich das Spiel die Art
     (daten.v46.shinyOffen) und sie kommt mit 1 zu wiederChance wieder – so geht ein Shiny nie endgültig verloren.
   Gefangen: daten.v46.shiny[art] = { am } (Sammlung). 4.9.1: Das Shiny ist ein eigenes Monster im Team (shiny: true), js/shiny-491.js.
   Schalter #aus-shiny. Test: LX.V46.shinyTest = true → nächste Begegnung ist ein Shiny.
   ===================================================================== */
(function () {
const V = LX.V46, A = LX.Art; if (!V || !A || !A.monsterBild) return;
const SP = () => LX.Spielstand, tx = V.tx;
const T = { da: 'Es glitzert! Ein Shiny in seltenen Farben!', gefangen: 'Ein Shiny! Solche Farben sieht man fast nie.', weg: 'Das Shiny ist entwischt. Keine Sorge: Es hat dich gesehen und kommt bestimmt wieder.', farben: 'Farben: Shiny', farbenN: 'Farben: normal', chip: 'Shiny gefangen' };
// Drehung im Farbkreis (Grad) und Sättigung je Art, so gewählt, dass jede Art deutlich anders aussieht
const DREH = { mon_holamander: 150, mon_serpiente: 200, mon_amigockel: 190, mon_hablarabe: 130, mon_quedagato: 165, mon_actividachs: 210, mon_casaki: 170, mon_habitacioninja: 120, mon_prepositum: 140, mon_hobbee: 250, mon_erizir: 160, mon_familiameise: 180, mon_adjetivari: 150, mon_mascotiger: 190, mon_datortuga: 200, mon_chronologia: 160 };
const cache = new WeakMap();
function umfaerben(c, art) {
  let m = cache.get(c); if (m) return m; const w = c.width, h = c.height, o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0);
  const id = g.getImageData(0, 0, w, h), d = id.data, dreh = (DREH[art] || 180) / 360;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 10) continue; const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), D = mx - mn; if (mx < 0.2 || D / (mx || 1) < 0.18) continue;
    let H = mx === r ? ((gg - b) / D) % 6 : mx === gg ? (b - r) / D + 2 : (r - gg) / D + 4; H = ((H / 6 + dreh) % 1 + 1) % 1; const S = Math.min(1, D / mx * 1.08), L = Math.min(1, mx * 1.04);
    const k = Math.floor(H * 6), f = H * 6 - k, p = L * (1 - S), q = L * (1 - f * S), t = L * (1 - (1 - f) * S), z = [[L, t, p], [q, L, p], [p, L, t], [p, q, L], [t, p, L], [L, p, q]][k % 6]; d[i] = z[0] * 255; d[i + 1] = z[1] * 255; d[i + 2] = z[2] * 255; }
  g.putImageData(id, 0, 0); cache.set(c, o); return o;
}

/* ---------- Bildfunktionen: 's' statt korrupt ---------- */
const mb = A.monsterBild, wb = A.weltBild, kk = A.kampfKey, wk = A.weltKey, af = A.animFrames, wa = A.weltAnim;
const fc = {};
A.monsterBild = function (art, st, ph, bl, k) { return k === 's' ? umfaerben(mb.call(this, art, st, ph, bl, false), art) : mb.apply(this, arguments); };
A.weltBild = function (art, st, ph, k) { return k === 's' ? umfaerben(wb.call(this, art, st, ph, false), art) : wb.apply(this, arguments); };
A.kampfKey = (art, st, k) => k === 's' ? kk(art, st, false) + 's' : kk(art, st, k);
A.weltKey = (art, k, st) => k === 's' ? wk(art, false, st) + 's' : wk(art, k, st);
A.animFrames = function (art, st, k) { if (k !== 's') return af.apply(this, arguments); const key = art + ':' + (st || 1); return fc[key] || (fc[key] = af.call(this, art, st, false).map(f => umfaerben(f, art))); };
// Welt-Textur der Shiny-Fassung bei Bedarf anlegen; liefert den Schlüssel
A.shinyWelt = (scene, art, st) => { const key = A.weltKey(art, 's', st); if (!scene.textures.exists(key)) { const b = [A.weltBild(art, st, 0, 's'), A.weltBild(art, st, 1, 's')], w = b[0].width, h = b[0].height, c = document.createElement('canvas'); c.width = w * 2; c.height = h; const g = c.getContext('2d'); b.forEach((x, i) => g.drawImage(x, i * w, 0)); const t = scene.textures.addCanvas(key, c); t.add(0, 0, 0, 0, w, h); t.add(1, 0, w, 0, w, h); }
  if (!scene.anims.exists(key)) scene.anims.create({ key, frames: [{ key, frame: 0 }, { key, frame: 1 }], frameRate: 2.5, repeat: -1 }); return key; };

const S = LX.Shiny = {
  T, umfaerben,
  hat(art) { return !!((V.d().shiny || {})[art]); },
  // 4.9.1: Shinys sind eigene Monster (Team-Eintrag mit shiny: true). Ohne genaueres Exemplar zählt der Vertreter der Art:
  //   der Begleiter, sonst das normale Exemplar, sonst das Shiny. S.mit(uid, fn) / S.zwang legen das Exemplar für ein Bild fest.
  zwang: null,
  vertreter(art) { const bg = SP().begleiter && SP().begleiter(); if (bg && bg.art === art) return bg; const l = SP().team().filter(e => e.art === art); return l.find(e => !e.shiny) || l[0] || null; },
  shinyEintrag(art) { return SP().team().find(e => e.art === art && e.shiny) || null; },
  zeigt(art) { if (!V.an('shiny')) return false; const z = this.zwang; if (z && z.art === art) return !!z.sh; const e = this.vertreter(art); return !!(e && e.shiny); },
  k(art) { return this.zeigt(art) ? 's' : false; },
  kE(uid) { const e = SP().eintrag(uid); return e && e.shiny && V.an('shiny') ? 's' : false; },
  mit(uid, fn) { const e = SP().eintrag(uid), alt = this.zwang; this.zwang = e ? { art: e.art, sh: !!e.shiny } : alt; try { return fn(); } finally { this.zwang = alt; } },
  wuerfeln(art) {
    if (V.aus('shiny') || !LX.Lernstoff.monster(art)) return false; if (V.shinyTest) { V.shinyTest = false; return true; }
    const C = V.cfg('shiny'), n = (V.d().shinyOffen || {})[art] ? C.wiederChance : C.chance; return V.zufall() < 1 / Math.max(1, n);
  },
  anzahl() { return Object.keys(V.d().shiny || {}).length; }
};

/* ---------- Welt: Begleiter in Shiny-Farben, Glitzern über wilden Shinys ---------- */
const P = LX.Szenen.MapScene.prototype;
const glitzern = (scene, s) => { let n = 0; const f = () => { if (!s.active || n++ > 60) return; const x = s.x - 8 + Math.random() * 16, y = s.y - 4 - Math.random() * 18, i = scene.add.image(x, y, 'f29', 'glitzer' + (n % 3)).setDepth(9590).setScale(0.8); scene.tweens.add({ targets: i, y: y - 6, alpha: 0, duration: 520, onComplete: () => i.destroy() }); scene.time.delayedCall(130, f); }; f(); };
S.glitzern = glitzern;
const bk = P.buddyKey; P.buddyKey = function (art, st) { return S.zeigt(art) ? A.shinyWelt(this, art, st || 1) : bk.apply(this, arguments); };
const rb = P.refreshBuddy; P.refreshBuddy = function () { const b = this.buddy, e = SP().begleiter(); if (b && e && b.uid === e.uid && !!b.shiny !== S.zeigt(b.art)) { this.spawnBuddy(); return; } return rb.apply(this, arguments); };
const sb = P.spawnBuddy; P.spawnBuddy = function () { const b = LX.Monster.begleiter(), sh = b && S.zeigt(b.art), w0 = A.weltAnim; if (!sh) return sb.apply(this, arguments);
  A.shinyWelt(this, b.art, b.stufe || 1); A.weltAnim = (sc, art, st) => w0(sc, art, st, 's'); try { return sb.apply(this, arguments); } finally { A.weltAnim = w0; if (this.buddy) this.buddy.shiny = true; } };
// wilde Begegnungen: einmal würfeln, wenn der Kampf beginnt (gilt für Gras, Verstecke und feste Monster)
const eb = P.enterBattle; P.enterBattle = function (o) {
  if (o && (o.mode === 'wild' || o.mode === 'zaehmen') && !o.team && o.shiny === undefined) { o.shiny = S.wuerfeln(o.monster); if (o.shiny && o.sprite && o.sprite.active) V.sicher('Shiny Welt', () => { const key = A.shinyWelt(this, o.monster, 1); o.sprite.play(key); glitzern(this, o.sprite); }); }
  return eb.apply(this, arguments); };

/* ---------- Kampf ---------- */
const B = LX.Battle, op = B.open; B.open = function (data) { const r = op.apply(this, arguments); this.shiny46 = !!(data && data.shiny); if (this.shiny46) V.sicher('Shiny', () => { const n = this.el.name; n.insertAdjacentHTML('beforeend', '<span class="wild shiny46">SHINY</span>'); this.el.msg.innerHTML = '<b class="shiny46-t">' + V.esc(T.da) + '</b> ' + this.el.msg.innerHTML;
  [500, 1100, 1700].forEach((ms, i) => setTimeout(() => { if (!this.active || !this.scene) return; const p = this.scene.screenPos('foe'); V.funken(p.x, p.y + 40, 'glanz', 16, 110); if (!i) V.klang(V.KL.funkel); }, ms)); }); return r; };
const ca = B.caught; B.caught = function () { const sh = this.shiny46, art = this.foe && this.foe.art; if (sh) { const d = V.d(); d.shiny[art] = { am: new Date().toISOString(), an: true }; delete d.shinyOffen[art]; } const r = ca.apply(this, arguments);
  if (sh) { this.shiny46 = false; this.el.msg.insertAdjacentHTML('afterbegin', '<b class="shiny46-t">' + V.esc(T.gefangen) + '</b> '); const p = this.scene.screenPos('foe'); V.funken(p.x, p.y + 30, 'glanz', 30, 160); V.klang(V.KL.feier); } return r; };
const le = B.leave; B.leave = function () { const sh = this.active && this.shiny46, art = this.foe && this.foe.art; this.shiny46 = false; if (sh) { V.d().shinyOffen[art] = true; SP().speichern(); setTimeout(() => LX.UI.toast(T.weg, 5200), 900); } return le.apply(this, arguments); };

/* ---------- Monsterbuch, Wörterbuch, Teamfenster, Evolution: eigene Monster in ihren Farben ---------- */
const eigen = fn => function () { const a0 = A.animFrames, m0 = A.monsterBild; A.animFrames = function (art, st, k) { return a0.call(this, art, st, k || (S.zeigt(art) ? 's' : k)); }; A.monsterBild = function (art, st, ph, bl, k) { return m0.call(this, art, st, ph, bl, k || (S.zeigt(art) ? 's' : k)); }; try { return fn.apply(this, arguments); } finally { A.animFrames = a0; A.monsterBild = m0; } };
S.eigen = eigen;
const huelle = (o, n) => { if (o && typeof o[n] === 'function') o[n] = eigen(o[n]); };
huelle(LX.Sammelbuch, 'sprite'); huelle(LX.Sammelbuch, 'grossesBild'); huelle(LX.Woerterbuch, 'mini'); huelle(LX.Teamkampf, 'bild'); huelle(LX.Arzt, 'render'); huelle(LX.Evo, 'play');
const rd = LX.Sammelbuch && LX.Sammelbuch.renderDetail; if (rd) LX.Sammelbuch.renderDetail = function () { const r = rd.apply(this, arguments); V.sicher('Monsterbuch Shiny', () => { if (!this.shinySeite) return; const st = document.getElementById('mbStage'), tg = document.querySelector('#mbHero .bk-tags'); if (st) st.insertAdjacentHTML('beforeend', '<span class="bk-shiny" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
  if (tg) tg.insertAdjacentHTML('afterbegin', '<span class="bk-tag shiny46-b">✦ Shiny</span>'); }); return r; };
})();
