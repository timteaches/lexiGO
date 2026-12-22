/* =====================================================================
   lexiGÓ 5.0 – Mein Zimmer: Einrichten (LX.Zimmer50.Edit)
   Knopf „Einrichten“ → die Kamera zeigt das ganze Zimmer, ein feines Raster liegt auf dem Boden.
   Möbel antippen = auswählen (Name auf Spanisch, Drehen, Einlagern). Möbel ziehen = verschieben (grün: passt, rot: geht nicht).
   Unten: Katalog, Lager, Wände, Boden, Monster, Fertig. Tastatur: Pfeile, R drehen, Entf einlagern, Esc/Enter fertig.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, Z = LX.Zimmer50, SZ = LX.Szenen, V = LX.V46; if (!V50 || !Z || !SZ || !V) return;
const T = 16, esc = V50.esc;
const I = (z, f) => V50.svg(z, f || { '#': '#1b1c20', y: '#ffc93c', o: '#d4603a', b: '#9a6438', t: '#1f8a8a', w: '#fff7e8', g: '#8a8aa0', n: '#4fa04a', l: '#7fc7f0', p: '#e88aa8' });
const IC = {
  katalog: I(['..##########..', '.#wwwwwwwwww#.', '.#wwoowwttww#.', '.#wwoowwttww#.', '.#wwwwwwwwww#.', '.#wyywwwppww#.', '.#wyywwwppww#.', '.#wwwwwwwwww#.', '.############.']),
  lager: I(['..##########..', '.#bbbbbbbbbb#.', '#bbbbbbbbbbbb#', '##############', '#bbbbbyybbbbb#', '#bbbbbyybbbbb#', '#bbbbbbbbbbbb#', '##############']),
  tapete: I(['############', '#llwllwllwl#', '#llwllwllwl#', '#wllwllwllw#', '#wllwllwllw#', '#lwllwllwll#', '#lwllwllwll#', '############']),
  boden: I(['############', '#bbbbbb#bbb#', '############', '#bbb#bbbbbb#', '############', '#bbbbb#bbbb#', '############']),
  gaeste: I(['...##....##...', '..#oo#..#oo#..', '..#oooooooo#..', '.#oowwoowwoo#.', '.#oow#oow#oo#.', '.#oooooooooo#.', '..#oo####oo#..', '...########...']),
  fertig: I(['..........##', '.........#n#', '........#nn#', '.##....#nn#.', '#nn#..#nn#..', '.#nn##nn#...', '..#nnnn#....', '...####.....']),
  drehen: I(['...####.....', '..#....#....', '.#......#.#.', '.#.......##.', '.#......###.', '..#.........', '...####.....']),
  weg: I(['..##########..', '.#bbbbbbbbbb#.', '##############', '#bbbbbyybbbbb#', '#bbbbbbbbbbbb#', '##############'])
};

/* ---------- Leiste (DOM) ---------- */
let leiste = null;
function baueLeiste() {
  if (leiste) return leiste;
  leiste = document.createElement('div'); leiste.className = 'z50-leiste'; leiste.hidden = true;
  leiste.innerHTML = `<div class="z50-sel" hidden><span class="z50-sel-bild"></span><span class="z50-sel-t"><b class="v50-es" lang="es"></b><small></small></span>
      <button class="z50-sag v50-sag" type="button" data-z="sag" aria-label="Aussprache anhören"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#17393f"/><path d="M11 5h1v1h1v4h-1v1h-1v-1h1V6h-1zM13 3h1v1h1v8h-1v1h-1v-1h1V4h-1z" fill="#17393f"/></svg></button>
      <button class="btn small" type="button" data-z="drehen">${IC.drehen}<span>Drehen</span></button><button class="btn small" type="button" data-z="weg">${IC.weg}<span>Einlagern</span></button></div>
    <div class="z50-kopf"><b lang="es">Mi cuarto</b><span class="z50-wert"></span><small class="z50-ziel"></small><button class="btn small z50-foto" type="button" data-z="foto" aria-label="Foto vom Zimmer">📷 Foto</button></div>
    <div class="z50-knoepfe">
      <button class="btn" type="button" data-z="katalog">${IC.katalog}<span>Katalog</span></button>
      <button class="btn" type="button" data-z="lager">${IC.lager}<span>Lager</span><b class="z50-n" hidden></b></button>
      <button class="btn" type="button" data-z="tapete">${IC.tapete}<span>Wände</span></button>
      <button class="btn" type="button" data-z="boden">${IC.boden}<span>Boden</span></button>
      <button class="btn" type="button" data-z="gaeste">${IC.gaeste}<span>Monster</span></button>
      <button class="btn primary" type="button" data-z="fertig">${IC.fertig}<span>Fertig</span></button>
    </div>`;
  document.body.appendChild(leiste);
  ['pointerdown', 'pointerup', 'click', 'touchstart'].forEach(ev => leiste.addEventListener(ev, e => e.stopPropagation()));
  leiste.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b || V.offen) return; V50.sicher('Einrichten ' + b.dataset.z, () => E.knopf(b.dataset.z)); });
  return leiste;
}
function leisteNeu() {
  if (!leiste) return; const w = Z.wertung();
  leiste.querySelector('.z50-wert').innerHTML = Z.sterneHtml(w.sterne) + `<small>${w.pkt} Punkte</small>`;
  leiste.querySelector('.z50-ziel').textContent = w.naechster ? 'Nächster Stern: noch ' + [w.fehltPkt ? w.fehltPkt + ' Punkte' : '', w.fehltKat ? w.fehltKat + (w.fehltKat > 1 ? ' neue Bereiche' : ' neuer Bereich') : ''].filter(Boolean).join(' und ') : 'Alle 5 Sterne – wunderschön!';
  const n = Z.lagerZahl(), nb = leiste.querySelector('.z50-n'); nb.hidden = !n; nb.textContent = n;
  const sel = leiste.querySelector('.z50-sel'), t = E.sel && E.teil(E.sel);
  sel.hidden = !t; if (t) { sel.querySelector('.v50-es').textContent = t.def.es; sel.querySelector('small').textContent = t.def.de;
    const im = sel.querySelector('.z50-sel-bild'); im.innerHTML = ''; const v = Z.UI && Z.UI.vorschau ? Z.UI.vorschau(t.def, E.scene) : null; if (v) { const k = Math.min(2, 64 / v.width, 48 / v.height); v.style.width = Math.round(v.width * k) + 'px'; v.style.height = Math.round(v.height * k) + 'px'; im.appendChild(v); } }
}

/* ---------- Einrichtmodus ---------- */
const E = Z.Edit = {
  an: false, scene: null, sel: null, press: null, drag: null, gfx: null, rahmen: null,
  teil(u) { const S = this.scene && this.scene.z50; return S ? S.teile.find(t => t.m.u === u) : null; },
  start() {
    const sc = Z.szene(); if (!sc || this.an || !sc.z50 || sc.transitioning) return;
    this.an = true; this.scene = sc; sc.z50.edit = true; this.sel = null;
    if (sc.player) { sc.player.body.setVelocity(0, 0); sc.player.setAlpha(0.3); sc.pshadow && sc.pshadow.setAlpha(0.3); }
    if (sc.buddy && sc.buddy.s) sc.buddy.s.setAlpha(0.3);
    if (Z.Monster && Z.Monster.pause) Z.Monster.pause(sc, true);
    baueLeiste().hidden = false; document.body.classList.add('z50-edit');
    this.gfx = sc.add.graphics().setDepth(8800); this.rahmen = sc.add.graphics().setDepth(9700);
    sc.input.on('pointerdown', this.down, this); sc.input.on('pointermove', this.move, this); sc.input.on('pointerup', this.up, this); sc.input.on('pointerupoutside', this.up, this);
    window.addEventListener('keydown', this._taste, true); window.addEventListener('resize', this._groesse);
    LX.UI.setHint(null); if (LX.UI.el && LX.UI.el.touch) LX.UI.el.touch.hidden = true;
    setTimeout(() => { this.kamera(); this.raster(); leisteNeu(); }, 30); Z.hud();
    if (LX.Tutorial50) setTimeout(() => LX.Tutorial50.ausloesen('zimmerEdit'), 400);
  },
  ende() {
    if (!this.an) return; const sc = this.scene;
    this.an = false; this.sel = null; this.press = null; this.drag = null;
    window.removeEventListener('keydown', this._taste, true); window.removeEventListener('resize', this._groesse);
    if (leiste) leiste.hidden = true; document.body.classList.remove('z50-edit');
    if (sc && sc.sys && sc.sys.isActive()) {
      sc.input.off('pointerdown', this.down, this); sc.input.off('pointermove', this.move, this); sc.input.off('pointerup', this.up, this); sc.input.off('pointerupoutside', this.up, this);
      if (this.gfx) this.gfx.destroy(); if (this.rahmen) this.rahmen.destroy();
      sc.z50.edit = false; Z.bauen(sc);
      if (sc.player) { sc.player.setAlpha(1); sc.pshadow && sc.pshadow.setAlpha(1);
        // steht die Figur jetzt in einem Möbel: zurück an die Luke
        const p = sc.player, drin = sc.z50.zonen.some(zn => Math.abs(zn.x - p.x) < zn.width / 2 + 4 && Math.abs(zn.y - (p.y - 3)) < zn.height / 2 + 3);
        if (drin) { p.setPosition(Z.EX * T, 11.7 * T); sc.pshadow && sc.pshadow.setPosition(p.x, p.y - 1); } }
      if (sc.buddy && sc.buddy.s) sc.buddy.s.setAlpha(1);
      if (Z.Monster && Z.Monster.pause) Z.Monster.pause(sc, false);
      const cam = sc.cameras.main; cam.setZoom(sc.zoomFor(sc.scale.width, sc.scale.height)); sc.followCam(true);
    }
    this.gfx = null; this.rahmen = null;
    if (LX.UI.el && LX.UI.el.touch) LX.UI.el.touch.hidden = !LX.UI.isTouch;
    V50.speichern(); Z.hud(); setTimeout(() => Z.pruefeSterne(), 250);
  },
  kamera() {
    const sc = this.scene; if (!sc || !this.an) return; const cam = sc.cameras.main, gw = sc.scale.width, gh = sc.scale.height;
    const hud = document.getElementById('hud'), oben = hud && !hud.hidden ? Math.min(110, hud.getBoundingClientRect().bottom + 6) : 10;
    const unten = leiste ? leiste.getBoundingClientRect().height + 14 : 140, avW = gw - 12, avH = Math.max(120, gh - oben - unten);
    let z = Math.min(avW / (Z.W * T), avH / (Z.H * T)); z = z >= 2 ? Math.floor(z * 2) / 2 : Math.max(0.6, Math.floor(z * 10) / 10);
    cam.setZoom(z); cam.centerOn(Z.W * T / 2, Z.H * T / 2 + (gh / 2 - (oben + avH / 2)) / z);
  },
  _groesse() { setTimeout(() => V50.sicher('Einrichten-Kamera', () => E.kamera()), 60); },
  raster() {
    const g = this.gfx; if (!g) return; g.clear();
    g.lineStyle(1, 0xffffff, 0.14);
    for (let x = 1; x <= Z.W - 1; x++) g.lineBetween(x * T, Z.WALL * T, x * T, (Z.H - 1) * T);
    for (let y = Z.WALL; y <= Z.H - 1; y++) g.lineBetween(T, y * T, (Z.W - 1) * T, y * T);
    g.fillStyle(0xe8424a, 0.14); g.fillRect((Z.EX - 1) * T, (Z.H - 3) * T, 2 * T, 2 * T);   // vor der Luke bleibt frei
    const t = this.sel && this.teil(this.sel); if (t && t.def.art === 'w') { g.fillStyle(0xffffff, 0.12); g.fillRect(4 * T, 20, (Z.W - 8) * T, Z.WALL * T - 26); g.fillStyle(0xe8424a, 0.2); g.fillRect(9 * T, 20, 2 * T, Z.WALL * T - 26); }
  },
  // Zelle aus einem Ankerpunkt
  zelle(def, ax, ay) { const [fw, fh] = def.fp; if (def.art === 't') return { x: Math.round(ax / T), y: Math.round(ay / T) }; if (def.art === 'w') return { x: Math.round(ax / T - fw / 2), y: 0 }; return { x: Math.round(ax / T - fw / 2), y: Math.round((ay + 1) / T - fh) }; },
  treffer(x, y) {
    const S = this.scene.z50, l = S.teile.slice().sort((a, b) => (b.def.art === 't' ? -1 : b.s.depth) - (a.def.art === 't' ? -1 : a.s.depth));
    return l.find(t => t.s.getBounds().contains(x, y)) || null;
  },
  welt(p) { const cam = this.scene.cameras.main; const w = cam.getWorldPoint(p.x, p.y); return { x: w.x, y: w.y }; },
  down(p) {
    if (!this.an || V.offen) return; const w = this.welt(p), t = this.treffer(w.x, w.y);
    this.press = { sx: p.x, sy: p.y, t, gx: t ? t.s.x - w.x : 0, gy: t ? t.s.y - w.y : 0 };
  },
  move(p) {
    const pr = this.press; if (!this.an || !pr || !pr.t || V.offen) return;
    if (!this.drag) { if (Math.hypot(p.x - pr.sx, p.y - pr.sy) < 8) return; this.drag = { t: pr.t, alt: { x: pr.t.m.x, y: pr.t.m.y } }; this.waehle(pr.t.m.u, true); pr.t.s.setDepth(9500); }
    const w = this.welt(p), t = this.drag.t, c = this.zelle(t.def, w.x + pr.gx, w.y + pr.gy);
    if (c.x === this.drag.x && c.y === this.drag.y) return; this.drag.x = c.x; this.drag.y = c.y;
    const L = Z.lage(t.def, c.x, c.y), ok = Z.passt(t.def, c.x, c.y, t.m.u); this.drag.ok = ok;
    t.s.setPosition(L.x, L.y); if (ok) t.s.clearTint(); else t.s.setTint(0xff7a7a);
    this.markiere(t.def, c.x, c.y, ok);
  },
  up() {
    const pr = this.press, d = this.drag; this.press = null; this.drag = null; if (!this.an) return;
    if (d) { const t = d.t; t.s.clearTint();
      if (d.ok && d.x != null && Z.bewegen(t.m.u, d.x, d.y)) { V50.klang('klick'); this.neu(t.m.u); }
      else { const L = Z.lage(t.def, d.alt.x, d.alt.y); t.s.setPosition(L.x, L.y).setDepth(L.tiefe); this.scene.wackel(t.s); this.neu(t.m.u); if (d.x != null && !d.ok) LX.UI.toast('Da ist kein Platz. Rot heißt: geht nicht.', 2200); }
      return; }
    if (!pr) return;
    if (pr.t) this.waehle(this.sel === pr.t.m.u ? null : pr.t.m.u); else this.waehle(null);
  },
  waehle(u, still) { this.sel = u; this.raster(); this.rahmenNeu(); if (!still) leisteNeu(); else leisteNeu(); const t = u && this.teil(u); if (t && !still) { V50.sag(t.def.es); } },
  rahmenNeu() {
    const g = this.rahmen; if (!g) return; g.clear(); const t = this.sel && this.teil(this.sel); if (!t) return;
    const b = t.s.getBounds(); g.lineStyle(1, 0xffc93c, 1); g.strokeRect(Math.floor(b.x) - 1, Math.floor(b.y) - 1, Math.ceil(b.width) + 2, Math.ceil(b.height) + 2);
    if (t.def.art !== 'w') { const [fw, fh] = t.def.fp; g.fillStyle(0xffc93c, 0.22); g.fillRect(t.m.x * T, t.m.y * T, fw * T, fh * T); }
  },
  markiere(def, x, y, ok) {
    const g = this.rahmen; if (!g) return; g.clear(); const [fw, fh] = def.fp; g.fillStyle(ok ? 0x62c370 : 0xe8424a, 0.4);
    if (def.art === 'w') g.fillRect(x * T, 20, fw * T, Z.WALL * T - 26); else g.fillRect(x * T, y * T, fw * T, fh * T);
  },
  // nach jeder Änderung: neu aufbauen, Auswahl behalten
  neu(u) { Z.bauen(this.scene); if (Z.Monster && Z.Monster.pause) Z.Monster.pause(this.scene, true); this.sel = u && this.teil(u) ? u : null; this.raster(); this.rahmenNeu(); leisteNeu(); },
  knopf(a) {
    const t = this.sel && this.teil(this.sel);
    if (a === 'fertig') { this.ende(); return; }
    if (a === 'drehen' && t) { Z.spiegeln(t.m.u); V50.klang('klick'); this.neu(t.m.u); return; }
    if (a === 'weg' && t) { Z.einlagern(t.m.u); V50.klang('klick'); this.neu(null); LX.UI.toast(t.def.es + ' liegt jetzt im Lager.', 1800); return; }
    if (a === 'sag' && t) { V50.sag(t.def.es); return; }
    if (a === 'foto') { this.foto(); return; }
    if (Z.UI && Z.UI[a]) Z.UI[a]();
  },
  // aus Lager oder Katalog: aufstellen und auswählen
  aufstellen(id) {
    if (!this.an) { if (Z.inRaum()) this.start(); else { LX.UI.toast('Liegt im Lager. Aufstellen kannst du es in deinem Zimmer.', 2600); return false; } }
    const m = Z.aufstellen(id); if (!m) { LX.UI.toast('Kein Platz mehr frei. Lagere etwas ein oder schiebe Möbel zusammen.', 3000); return false; }
    this.neu(m.u); const t = this.teil(m.u); if (t) { const p = V50.aufSchirm(this.scene, t.s.x, t.s.y - t.s.height / 2); V50.funken(p, 'glanz', 12); }
    return true;
  },
  // Foto vom Zimmer (ohne Raster und Auswahl), zum Speichern oder Teilen
  foto() {
    const sc = this.scene; if (!sc || !sc.game.renderer.snapshotArea) return; const cam = sc.cameras.main, z = cam.zoom, cvs = sc.game.canvas, k = cvs.width / cvs.getBoundingClientRect().width;
    const alt = this.sel; this.sel = null; this.gfx.setVisible(false); this.rahmen.setVisible(false); if (sc.player) sc.player.setAlpha(1); (sc.z50.gast || []).forEach(g => g.s.setAlpha(1)); if (leiste) leiste.style.visibility = 'hidden';
    const x = Math.max(0, Math.round((0 - cam.worldView.x) * z * k)), y = Math.max(0, Math.round((0 - cam.worldView.y) * z * k)), w = Math.round(Z.W * T * z * k), h = Math.round(Z.H * T * z * k);
    const zurueck = () => { if (!this.an) return; this.gfx.setVisible(true); this.rahmen.setVisible(true); if (sc.player) sc.player.setAlpha(0.3); (sc.z50.gast || []).forEach(g => g.s.setAlpha(0.45)); if (leiste) leiste.style.visibility = ''; this.sel = alt; this.rahmenNeu(); };
    sc.game.renderer.snapshotArea(x, y, Math.min(w, cvs.width - x), Math.min(h, cvs.height - y), img => {
      zurueck(); const W = Z.wertung(), c = document.createElement('canvas'); c.width = img.width; c.height = img.height + 34; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1b1c20'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0);
      g.fillStyle = '#ffc93c'; g.font = '700 18px "Jersey 15", monospace'; g.fillText('Mi cuarto · ' + ((LX.State && LX.State.name) || '') + ' · ' + '★'.repeat(W.sterne) + '☆'.repeat(5 - W.sterne), 10, img.height + 23);
      const url = c.toDataURL('image/png'); V50.klang('kauf');
      V50.fenster({ name: 'Foto', klasse: 'v50-ov z50-fen', html: `<div class="z50-fi"><header class="z50-fk"><h2>Foto <small lang="es">la foto</small></h2><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header><img class="z50-fotobild" src="${url}" alt="Foto von deinem Zimmer"><p class="v50-klein">Speichere das Foto und zeig dein Zimmer deinen Freunden!</p></div>`,
        knoepfe: [['teilen', 'Foto speichern / teilen', true], ['zu', 'Schließen']],
        bei: a => { if (a !== 'teilen') return; c.toBlob(b => { const datei = new File([b], 'lexiGO-Mein-Zimmer.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [datei] })) { navigator.share({ files: [datei], title: 'Mein Zimmer in lexiGÓ' }).catch(() => {}); return; } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = datei.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); }); } });
    });
  },
  _taste(e) {
    if (!E.an || V.offen) return; const t = E.sel && E.teil(E.sel), k = e.key;
    const weiter = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === 'Escape') { weiter(); if (E.sel) E.waehle(null); else E.ende(); return; }
    if (k === 'Enter') { weiter(); E.ende(); return; }
    if (!t) { if (/^(Arrow|[wasdeWASDE ])/.test(k)) weiter(); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[k];
    if (d) { weiter(); if (Z.bewegen(t.m.u, t.m.x + d[0], t.def.art === 'w' ? 0 : t.m.y + d[1])) E.neu(t.m.u); return; }
    if (k === 'r' || k === 'R') { weiter(); E.knopf('drehen'); return; }
    if (k === 'Delete' || k === 'Backspace') { weiter(); E.knopf('weg'); return; }
    weiter();
  }
};
E.leisteNeu = leisteNeu;
// solange eingerichtet wird: Figur steht, Kamera bleibt, keine Hinweise
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || E.an; };
const RP = SZ.RoomScene.prototype, fc = RP.followCam; RP.followCam = function () { if (this.z50 && this.z50.edit) return; return fc.apply(this, arguments); };
const ex = RP.exitRoom; RP.exitRoom = function () { if (E.an) return; return ex.apply(this, arguments); };
// Größenänderung (Drehen, Statusleiste): im Einrichtmodus Zoom und Ausschnitt gleich wieder anpassen
const rs = RP.onResize; RP.onResize = function () { const r = rs.apply(this, arguments); if (E.an && E.scene === this) setTimeout(() => V50.sicher('Einrichten-Kamera', () => E.kamera()), 0); return r; };
// Szene endet (Kampf, Wechsel): Modus sauber beenden
const go = SZ.MapScene.prototype.goTo; SZ.MapScene.prototype.goTo = function () { if (E.an && E.scene === this) E.ende(); return go.apply(this, arguments); };
})();
