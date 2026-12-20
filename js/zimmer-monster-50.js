/* =====================================================================
   lexiGÓ 5.0 – Monster besuchen dein Zimmer (LX.Zimmer50.Monster)
   Bis zu drei Monster wohnen im Dachzimmer (Standard: Begleiter + die zwei stärksten). Sie laufen auf freien Feldern
   (Wegsuche im Raster) und reagieren auf Möbel: schlafen auf Betten, Kissen und Sofas, spielen mit Bällen, Rakete, Roboter,
   fressen am Napf, schauen Fernsehen, Aquarium und Spiegel an, tanzen zu Musik, wärmen sich am Kamin.
   Antippen oder E: streicheln (Herz). Im Zimmer läuft der Begleiter nicht hinterher, er wohnt hier.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, Z = LX.Zimmer50, SZ = LX.Szenen; if (!V50 || !Z || !SZ) return;
const T = 16, SP = () => LX.Spielstand;
const AUF = { schlafen: true };   // auf das Möbel klettern
const EMO = { schlafen: 'zzz', spielen: 'smile', essen: 'herz', schauen: 'note', musik: 'note', waerme: 'sonne' };
function name(e) { const m = LX.Lernstoff.monster(e.art); let n = m ? m.name : e.art; try { if (e.name) n = e.name; else if (e.spitzname) n = e.spitzname; } catch (x) {} return n; }
const M = Z.Monster = {
  gaeste() {
    const team = (SP().daten && SP().daten.team) || [], z = Z.d();
    if (Array.isArray(z.gaeste)) return z.gaeste.filter(u => team.some(e => e.uid === u)).slice(0, 3);
    const b = SP().begleiter(), rest = team.filter(e => !b || e.uid !== b.uid).sort((a, c) => (c.stufe || 1) - (a.stufe || 1) || (c.xp || 0) - (a.xp || 0));
    return [b].concat(rest).filter(Boolean).slice(0, 3).map(e => e.uid);
  },
  setGaeste(g) { Z.d().gaeste = g.slice(0, 3); V50.speichern(); },
  // Raster: welche Bodenfelder sind frei?
  belegt(scene) { const B = new Set(); (scene.z50 ? scene.z50.teile : []).forEach(t => { if (t.def.art !== 'b') return; for (let x = t.m.x; x < t.m.x + t.def.fp[0]; x++) for (let y = t.m.y; y < t.m.y + t.def.fp[1]; y++) B.add(x + ',' + y); }); return B; },
  frei(B, x, y) { return x >= 1 && x <= Z.W - 2 && y >= Z.WALL && y <= Z.H - 2 && !B.has(x + ',' + y); },
  weg(B, a, b) {   // Breitensuche von Feld a nach Feld b
    if (a.x === b.x && a.y === b.y) return [];
    const k = p => p.x + ',' + p.y, Q = [a], von = { [k(a)]: null };
    while (Q.length) { const p = Q.shift(); if (p.x === b.x && p.y === b.y) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = { x: p.x + dx, y: p.y + dy }, kn = k(n); if (von[kn] !== undefined || !this.frei(B, n.x, n.y)) continue; von[kn] = p; Q.push(n); } }
    if (von[k(b)] === undefined) return null; const pfad = []; let p = b; while (p && !(p.x === a.x && p.y === a.y)) { pfad.unshift(p); p = von[k(p)]; } return pfad;
  },
  bauen(scene) {
    const S = scene.z50; if (!S) return; S.gast = []; const team = SP().daten.team || [], B = this.belegt(scene);
    const frei = []; for (let y = Z.WALL; y <= Z.H - 3; y++) for (let x = 1; x <= Z.W - 2; x++) if (this.frei(B, x, y)) frei.push({ x, y });
    this.gaeste().forEach((u, i) => V50.sicher('Gast', () => {
      const e = team.find(x => x.uid === u); if (!e || !frei.length) return; const st = e.stufe || 1, art = e.art, A = LX.Art;
      const sh = !!(e.shiny || (LX.Shiny && LX.Shiny.zeigt && LX.Shiny.zeigt(art))), key = scene.buddyKey(art, st);
      const wa = V50.sicher('Gast-Animation', () => A.weltAnim(scene, art, st, sh ? 's' : false), null);
      const c = frei.splice(Math.floor(Math.random() * frei.length), 1)[0], x = c.x * T + 8, y = c.y * T + 14;
      const s = scene.add.sprite(x, y, key, 0).setOrigin(0.5, 1).setDepth(y); if (wa && wa.ruhe) s.play(wa.ruhe); else if (scene.anims.exists(key)) s.play(key);
      const schatten = scene.add.image(x, y - 1, 'misc', 'shadow').setDepth(2.5);
      const g = { e, s, schatten, wa, c: { x: c.x, y: c.y }, pfad: [], zustand: 'warten', t: 800 + i * 900 + Math.random() * 1500, ziel: null, name: name(e) };
      g.it = { name: g.name, act: 'Streicheln', x, y, r: 16, bx: x, by: y - 28, onUse: (it, done) => { done(); this.streicheln(scene, g); } };
      scene.interactables.push(g.it); S.its.push(g.it);
      s.setInteractive({ useHandCursor: true }); s.on('pointerdown', () => { if (!LX.UI.isBlocking() && !(Z.Edit && Z.Edit.an)) scene.tapTo(g.it); });
      S.gast.push(g);
    }));
  },
  abbauen(scene) { const S = scene.z50; if (!S || !S.gast) return; S.gast.forEach(g => { if (g.s && g.s.active) { if (g.s._emote) g.s._emote.destroy(); g.s.destroy(); } if (g.schatten && g.schatten.active) g.schatten.destroy(); }); S.gast = []; },
  pause(scene, an) { const S = scene.z50; if (!S || !S.gast) return; S.pause = an; S.gast.forEach(g => { g.s.setAlpha(an ? 0.45 : 1); if (an) this.lauf(g, false); }); },
  lauf(g, an) { if (g.wa && g.geht !== an) { g.geht = an; g.s.play(an ? g.wa.lauf : g.wa.ruhe, true); } },
  streicheln(scene, g) {
    if (g.zustand === 'tun' && g.tut === 'schlafen') { scene.emote(g.s, 'zzz', 1400); LX.UI.toast(g.name + ' schläft tief und fest. Psst!', 2000); return; }
    scene.hop(g.s); scene.emote(g.s, 'herz', 1500); V50.klang('richtig');
    const p = V50.aufSchirm(scene, g.s.x, g.s.y - 20); V50.funken(p, 'glanz', 8);
    const z = Z.d(), heute = LX.Kalender ? LX.Kalender.heute() : new Date().toISOString().slice(0, 10); z.gestreichelt = z.gestreichelt || {};
    if (z.gestreichelt[g.e.uid] !== heute) { z.gestreichelt[g.e.uid] = heute; V50.speichern(); LX.UI.toast(g.name + ' freut sich! [[¡Qué bien!]]', 2200); }
    if (LX.Tutorial50) LX.Tutorial50.merke('streicheln');
    // Snack aus dem Garten (einmal am Tag je Monster): gibt Herzen wie im Stall
    V50.sicher('Snack', () => this.snack(scene, g, heute));
  },
  snack(scene, g, heute) {
    const GA = LX.Garten50, ST = LX.Stall, z = Z.d(); if (!GA || !ST || !ST.plus) return; z.snack = z.snack || {};
    const ernte = GA.d().ernte, da = GA.PFL.filter(p => ernte[p.id] > 0); if (!da.length || z.snack[g.e.uid] === heute || g.snackGefragt) return; g.snackGefragt = true;
    const esc = V50.esc;
    scene.time.delayedCall(500, () => V50.fenster({ name: 'Snack', klasse: 'v50-ov z50-fen g50-fen', html: `<div class="z50-fi"><header class="z50-fk"><h2>Ein Snack? <small lang="es">¿Tienes hambre?</small></h2><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header><p class="z50-tipp">${esc(g.name)} schnuppert neugierig. Willst du etwas aus deinem Garten abgeben?</p>
      <div class="z50-raster">${da.map(p => `<button class="z50-karte" data-v46="s:${p.id}"><img class="z50-vb" src="${GA.icon ? GA.icon(p.id) : ''}" alt=""><b class="v50-es" lang="es">${esc(p.es)}</b><small>${esc(p.de)}</small><span class="z50-kf"><i class="z50-hast">${ernte[p.id]}×</i></span></button>`).join('')}</div></div>`,
      knoepfe: [['zu', 'Lieber nicht']],
      bei: a => { const [k, id] = a.split(':'); if (k !== 's' || !(ernte[id] > 0)) return; const p = GA.PFL.find(x => x.id === id); ernte[id]--; z.snack[g.e.uid] = heute; V50.speichern();
        const n = ST.plus(g.e.art, 3); LX.V46.zu(); V50.sag(p.es); scene.hop(g.s); scene.emote(g.s, 'herz', 1800); V50.funken(V50.aufSchirm(scene, g.s.x, g.s.y - 20), 'konfetti', 14);
        LX.UI.toast(g.name + ' mag [[' + p.es + ']]!' + (n ? ' Herzen im Stall +' + n : ''), 2600);
        const auf = ST.aufstiege ? ST.aufstiege() : []; if (auf.length && ST.geschenke) setTimeout(() => ST.geschenke(auf), 700); LX.Spielstand.speichern(); } }));
  },
  // Ziele: Möbel mit „tut“ (aktiv) oder ein freies Feld
  waehle(scene, g) {
    const S = scene.z50, B = this.belegt(scene), mit = S.teile.filter(t => t.def.tut && t.def.art !== 'w');
    if (mit.length && Math.random() < 0.6) {
      const t = mit[Math.floor(Math.random() * mit.length)], [fw, fh] = t.def.fp, kand = [];
      for (let x = t.m.x - 1; x <= t.m.x + fw; x++) for (let y = t.m.y - 1; y <= t.m.y + fh; y++) { const rand = x === t.m.x - 1 || x === t.m.x + fw || y === t.m.y - 1 || y === t.m.y + fh; if (rand && this.frei(B, x, y)) kand.push({ x, y }); }
      kand.sort((a, b) => (b.y - a.y)); const ziel = kand.find(k => this.weg(B, g.c, k)) ; if (ziel) return { feld: ziel, teil: t };
    }
    for (let i = 0; i < 12; i++) { const f = { x: 1 + Math.floor(Math.random() * (Z.W - 2)), y: Z.WALL + Math.floor(Math.random() * (Z.H - Z.WALL - 2)) }; if (this.frei(B, f.x, f.y) && this.weg(B, g.c, f)) return { feld: f }; }
    return null;
  },
  update(scene, time, dt) {
    const S = scene.z50; if (!S || !S.gast || S.pause) return; const ruht = LX.UI.isBlocking();
    for (const g of S.gast) {
      const s = g.s; if (!s.active) continue;
      if (!ruht) g.t -= dt;
      if (g.zustand === 'warten' && g.t <= 0) {
        const w = this.waehle(scene, g); g.t = 2500 + Math.random() * 3000;
        if (w) { const B = this.belegt(scene); g.pfad = this.weg(B, g.c, w.feld) || []; g.ziel = w; g.zustand = 'gehen'; }
      }
      if (g.zustand === 'gehen' && !ruht) {
        const n = g.pfad[0];
        if (!n) { this.ankommen(scene, g); }
        else { const tx = n.x * T + 8, ty = n.y * T + 14, dx = tx - s.x, dy = ty - s.y, l = Math.hypot(dx, dy), v = 24 * dt / 1000;
          if (l <= v) { s.setPosition(tx, ty); g.c = { x: n.x, y: n.y }; g.pfad.shift(); } else { s.x += dx / l * v; s.y += dy / l * v; if (Math.abs(dx) > 0.5) s.setFlipX(dx > 0); }
          this.lauf(g, true); }
      } else this.lauf(g, false);
      if (g.zustand === 'tun' && g.t <= 0) this.fertig(scene, g);
      if (g.zustand === 'tun' && !ruht) { g.e2 = (g.e2 || 0) - dt; if (g.e2 <= 0) { g.e2 = g.tut === 'schlafen' ? 2600 : 1800; scene.emote(s, EMO[g.tut] || 'smile', 1300); if (g.tut === 'spielen' || g.tut === 'musik') scene.hop(s); } }
      s.setDepth(g.oben ? g.oben : s.y); g.schatten.setPosition(s.x, s.y - 1).setVisible(!g.oben);
      g.it.x = s.x; g.it.y = s.y; g.it.bx = s.x; g.it.by = s.y - 28;
    }
  },
  ankommen(scene, g) {
    const w = g.ziel; g.zustand = 'warten'; g.t = 2000 + Math.random() * 4000; if (!w || !w.teil || !w.teil.s.active) return;
    const t = w.teil; g.tut = t.def.tut; g.zustand = 'tun'; g.t = (g.tut === 'schlafen' ? 7000 : 4000) + Math.random() * 4000; g.e2 = 300;
    if (t.s.x < g.s.x) g.s.setFlipX(false); else g.s.setFlipX(true);
    if (AUF[g.tut]) { // aufs Bett/Kissen hüpfen
      const [fw, fh] = t.def.fp, zx = (t.m.x + fw / 2) * T, zy = (t.m.y + fh) * T - (fh > 1 ? 10 : 3); g.zurueck = { x: g.s.x, y: g.s.y }; g.oben = t.s.depth + 1;
      scene.tweens.add({ targets: g.s, x: zx, y: zy, duration: 360, ease: 'Sine.easeOut' });
    }
  },
  fertig(scene, g) {
    g.zustand = 'warten'; g.t = 1500 + Math.random() * 3000; g.tut = null;
    if (g.zurueck) { const z = g.zurueck; g.zurueck = null; scene.tweens.add({ targets: g.s, x: z.x, y: z.y, duration: 320, onComplete: () => { g.oben = 0; } }); }
  }
};
// im eigenen Zimmer läuft der Begleiter nicht hinterher (er wohnt dort als Gast)
const RP = SZ.RoomScene.prototype, sb = RP.spawnBuddy;
RP.spawnBuddy = function () { if (this.roomId === Z.ID) { this.removeBuddy(); return; } return sb.apply(this, arguments); };
})();
