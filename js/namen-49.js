/* =====================================================================
   lexiGÓ 4.9 – Monster benennen („Taufe“) und Bindung
   · 4.9.1: Erst wenn ein Monster dir vertraut (V49.SCHWELLE = 2 Herzen im Stall), fragt ein Fenster nach einem Namen; Namen gelten je Exemplar (Shiny eigenes).
     „Später“ und „Art behalten“ sind immer möglich. Umbenennen geht im Monsterbuch (Einzelansicht) und im Stall (Namensschild).
   · Der Spitzname steht überall, wo vorher der Artname stand (LX.Monster.werte().name), in Kampf, Stall, Titelbild, Monsterbuch.
   · Streicheln (ab 2 Herzen): Tippen auf den Begleiter in der Welt gibt einmal pro Tag und Monster einen Herzpunkt.
   Schalter: #aus-namen
   ===================================================================== */
(function () {
const V = LX.V46, V49 = LX.V49; if (!V || !V49 || !V49.an('namen')) return;
const SP = () => LX.Spielstand, esc = V.esc;
const VORSCHLAG = ['Paco', 'Lola', 'Chispa', 'Churro', 'Nube', 'Pepe', 'Rocío', 'Luna', 'Sol', 'Canela', 'Tito', 'Bruno', 'Coco', 'Mango', 'Pipo', 'Zorro', 'Estrella', 'Flor', 'Migas', 'Dulce', 'Rayo', 'Pilar', 'Nacho', 'Gaspar'];
const zufall = (n, ausser) => { const l = VORSCHLAG.filter(x => x !== ausser).sort(() => Math.random() - .5); return l.slice(0, n); };
const eintrag = x => V49.eintrag(x);
const bildHin = (cv, x, px) => V49.sicher('Bild', () => { if (!cv) return; const e = eintrag(x); if (!e) return; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const sh = e.shiny && LX.Shiny && LX.Shiny.kE ? LX.Shiny.kE(e.uid) : false; g.drawImage(LX.Art.monsterBild(e.art, e.stufe || 1, 0, false, sh), 0, 0, px, px); });

/* ---------- Fenster ---------- */
V49.frage = function (x, opt) {
  opt = opt || {}; const e0 = eintrag(x); if (!e0) return; const art = e0.uid, art0 = V49.artName(art) + (e0.shiny ? ' ✦ Shiny' : ''), alt = V49.spitzname(art), erst = !alt && !opt.umbenennen;
  const vor = zufall(3, alt);
  V.zeige({
    name: 'Monster benennen', klasse: 'n49-ov',
    html: `<div class="panel px n49"><div class="n49-kopf"><span class="n49-kranz"></span><h2>${esc(erst ? V49.artName(art) + ' vertraut dir!' : 'Neuer Name')}</h2></div>
      <div class="n49-bild"><i class="n49-glanz"></i><canvas width="96" height="96" id="n49c"></canvas><i class="n49-sch"></i></div>
      <p class="n49-art">${esc(art0)}${erst ? ' · Gib ihm einen Namen' : ''}</p>
      <label class="n49-feld"><input id="n49i" type="text" maxlength="${V49.MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(art0)}" value="${esc(alt)}"><small id="n49z">${(alt || '').length}/${V49.MAX}</small></label>
      <div class="n49-vor" id="n49v">${vor.map(n => `<button type="button" class="n49-chip" data-v46="vor" data-n="${esc(n)}">${esc(n)}</button>`).join('')}<button type="button" class="n49-chip wuerfel" data-v46="wuerfel" aria-label="Andere Vorschläge">⚄</button></div>
      <p class="n49-tip">Der Name steht im Kampf, im Stall und im Monsterbuch. Du kannst ihn später ändern.</p></div>`,
    knoepfe: [['ok', 'Taufen', true], ['spaeter', alt ? 'Abbrechen' : 'Später'], ['art', 'Artnamen behalten']],
    auf: ov => { bildHin(ov.querySelector('#n49c'), art, 96); const i = ov.querySelector('#n49i'), z = ov.querySelector('#n49z'); i.addEventListener('input', () => { const c = V49.bereinige(i.value); if (c !== i.value.trim() && i.value.trim() !== '') { const p = i.selectionStart; i.value = c; try { i.setSelectionRange(p - 1, p - 1); } catch (x) {} } z.textContent = i.value.length + '/' + V49.MAX; });
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ov.querySelector('[data-v46="ok"]').click(); } }); if (!/iPad|iPhone/.test(navigator.userAgent) || !('ontouchstart' in window)) setTimeout(() => { try { i.focus(); i.select(); } catch (x) {} }, 150); },
    bei: (id, b) => {
      const ov = V.el(), i = ov.querySelector('#n49i');
      if (id === 'vor') { i.value = b.dataset.n; ov.querySelector('#n49z').textContent = i.value.length + '/' + V49.MAX; ov.querySelectorAll('.n49-chip').forEach(c => c.classList.toggle('an', c === b)); return; }
      if (id === 'wuerfel') { const w = zufall(3, i.value); ov.querySelectorAll('.n49-chip[data-n]').forEach((c, k) => { c.dataset.n = w[k]; c.textContent = w[k]; c.classList.remove('an'); }); return; }
      if (id === 'ok') { const n = V49.bereinige(i.value); if (!n) { i.classList.add('n49-bang'); setTimeout(() => i.classList.remove('n49-bang'), 400); i.focus(); return; } V49.setName(art, n); V.zu(); V49.getauft(art, n, erst); return; }
      if (id === 'art') { V49.setName(art, ''); V.zu(); return; }
      if (id === 'spaeter') { const v = V49.d(); v.gefragt[art] = true; v.offen = v.offen.filter(a => a !== art); V49.speichern(); V.zu(); }
    },
    zu: () => { const v = V49.d(); if (v.offen.includes(art)) { v.offen = v.offen.filter(a => a !== art); v.gefragt[art] = true; V49.speichern(); } }
  });
};
// Nach der Taufe: Funken, Klang, Hinweis, Anzeigen auffrischen
V49.getauft = function (art, n, erst) {
  V.sicher('Taufe', () => { if (V.KL && V.KL.funkel) V.klang(V.KL.funkel); const a = LX.Game && LX.Game.active; if (a && a.player && a.refreshBuddy) a.refreshBuddy();
    if (LX.UI && LX.UI.toast) LX.UI.toast(erst ? n + ' hört jetzt auf seinen Namen!' : 'Neuer Name: ' + n);
    if (LX.Titel48 && LX.Titel48.neuLaden) LX.Titel48.neuLaden();
    if (LX.Sammelbuch && LX.Sammelbuch.offen) LX.Sammelbuch.render();
    if (LX.Stall && LX.Stall.neuZeichnen) LX.Stall.neuZeichnen(); });
};

/* ---------- Warteschlange: nur in ruhigen Momenten fragen ---------- */
setInterval(() => V49.sicher('Frage', () => {
  const v = V49.d(); if (!v.offen.length || V.offen) return; const f = SP().daten && SP().daten.flags; if (!f || !f.tutorialFertig) return;
  if (!V.frei()) return; const art = v.offen.find(a => SP().eintrag(a)); if (!art) { v.offen = []; return; }
  if (v.gefragt[art]) { v.offen = v.offen.filter(a => a !== art); return; }
  V49.frage(art);
}), 2500);

/* ---------- Monsterbuch: Name, Art darunter, Umbenennen-Knopf ---------- */
V49.sicher('Monsterbuch', () => {
  const S = LX.Sammelbuch; if (!S) return;
  const rd = S.renderDetail;
  S.renderDetail = function () {
    const r = rd.apply(this, arguments);
    V49.sicher('Detail', () => { const e = this.eintrag(this.sel), n = e && V49.spitzname(e.uid), box = document.querySelector('#mbBody .bk-name'); if (!box || !e) return;
      const h = box.querySelector('h3'); if (n && h) { h.textContent = n; const art = document.createElement('small'); art.className = 'n49-artzeile'; art.textContent = V49.artName(this.sel); box.parentNode.insertBefore(art, box.nextSibling); }
      const darf = n || V49.vertraut(e.uid), b = document.createElement('button'); b.type = 'button'; b.className = 'n49-stift' + (darf ? '' : ' zu'); b.dataset[darf ? 'n49' : 'n49z'] = e.uid; b.title = n ? 'Umbenennen' : darf ? 'Monster benennen' : 'Namen gibt es ab ' + V49.SCHWELLE + ' Herzen im Stall'; b.setAttribute('aria-label', b.title); b.innerHTML = '<i></i>' + (n ? '' : '<span>' + (darf ? 'Benennen' : 'ab ' + V49.SCHWELLE + ' ♥') + '</span>'); box.appendChild(b); });
    return r;
  };
  const rg = S.renderGrid;
  S.renderGrid = function () { const r = rg.apply(this, arguments);
    V49.sicher('Kacheln', () => { document.querySelectorAll('#mbBody .bk-tile').forEach(t => { const cv = t.querySelector('canvas[data-spr]'), b = t.querySelector('.bk-tile-tx b'); const e = cv && this.eintrag(cv.dataset.spr); if (!b || !e) return; const n = V49.spitzname(e.uid); if (n) b.textContent = n; }); }); return r; };
  document.addEventListener('click', ev => { const z = ev.target.closest && ev.target.closest('[data-n49z]'); if (z) { ev.preventDefault(); ev.stopPropagation(); if (LX.UI && LX.UI.toast) LX.UI.toast(V49.artName(z.dataset.n49z) + ' kennt dich noch nicht gut genug. Füttere es im Stall: Ab ' + V49.SCHWELLE + ' Herzen bekommt es einen Namen.', 5200); return; }
    const b = ev.target.closest && ev.target.closest('[data-n49]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); V49.frage(b.dataset.n49, { umbenennen: true }); }, true);
});

/* ---------- Streicheln des Begleiters in der Welt: ein Bindungspunkt pro Tag ---------- */
V49.sicher('Streicheln', () => {
  const Sz = LX.Szenen; if (!Sz || !Sz.MapScene) return; const MS = Sz.MapScene.prototype, sp = MS.spawnBuddy;
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const wrap = P => { if (!Object.prototype.hasOwnProperty.call(P, 'spawnBuddy')) return; const sb = P.spawnBuddy; P.spawnBuddy = function () {
    sb.apply(this, arguments); const B = this.buddy; if (!B || !B.s || B.n49) return; B.n49 = true; const scene = this;
    B.s.on('pointerdown', () => V49.sicher('Streicheln', () => {
      if (LX.UI.isBlocking()) return; const art = B.art, v = V49.d(), t = heute();
      if (!V49.vertraut(B.uid || art)) { if (v.streichelHinweis !== t) { v.streichelHinweis = t; V49.speichern(); LX.UI.toast(V49.anzeige(B.uid || art) + ' ist noch etwas scheu. Füttere es im Stall, dann lässt es sich streicheln.', 4800); } return; }
      v.streichel[art] = v.streichel[art] && v.streichel[art].tag === t ? v.streichel[art] : { tag: t, n: 0 };
      if (v.streichel[art].n >= 1) return; v.streichel[art].n = 1; V49.speichern();
      const ST = LX.Stall; if (ST && ST.plus) ST.plus(art, 1); const w = LX.Monster.werte(B.uid);
      if (LX.UI && LX.UI.toast && w) LX.UI.toast(w.name + ' schmiegt sich an dich. Bindung +1');
      const c = scene.cameras.main, r = scene.game.canvas.getBoundingClientRect(), wv = c.worldView; V.funken(r.left + (B.s.x - wv.x) / wv.width * r.width, r.top + (B.s.y - 18 - wv.y) / wv.height * r.height, 'glanz', 7, 34);
    }));
  }; };
  [MS, Sz.WorldScene.prototype, Sz.RoomScene.prototype, Sz.GebietScene.prototype].forEach(wrap);
});
})();
