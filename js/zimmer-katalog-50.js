/* =====================================================================
   lexiGÓ 5.0 – Mein Zimmer: Fenster (LX.Zimmer50.UI)
   Katalog (kaufen), Lager (aufstellen), Wände und Boden (Tapete/Boden kaufen und wählen), Monster-Gäste, Übersicht im Menü.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, Z = LX.Zimmer50, ZD = LX.Zimmer50Daten, ZG = LX.Zimmer50Grafik, V = LX.V46; if (!V50 || !Z || !ZD || !V) return;
const esc = V50.esc, SP = () => LX.Spielstand;
const szene = () => Z.szene() || (LX.Game && (LX.Game.active || LX.Game.world));
const cache = {};
function bildUrl(def) {
  if (cache[def.id] && def.id !== 'pecera') return cache[def.id];
  return V50.sicher('Vorschau', () => { const sc = szene(); if (!sc) return ''; if (LX.Art.u2Texturen) LX.Art.u2Texturen(sc); const c = vorschauCanvas(def, sc); return (cache[def.id] = c ? c.toDataURL() : ''); }, '');
}
function vorschauCanvas(def, sc) {
  const b = Z.bildVon(sc, def); if (!b || !b.key || !sc.textures.exists(b.key)) return null; const tex = sc.textures.get(b.key), f = b.frame != null ? tex.get(b.frame) : tex.get(); if (!f) return null;
  const c = document.createElement('canvas'); c.width = f.cutWidth; c.height = f.cutHeight; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); return c;
}
const bild = (def, gr) => { const u = bildUrl(def); return u ? `<img class="z50-vb${gr ? ' gross' : ''}" src="${u}" alt="">` : '<i class="z50-vb leer"></i>'; };
const fort = () => `<span class="z50-fort"><span class="v50-preis">${SP().fortuna()}</span></span>`;
const SAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#17393f"/><path d="M11 5h1v1h1v4h-1v1h-1v-1h1V6h-1zM13 3h1v1h1v8h-1v1h-1v-1h1V4h-1z" fill="#17393f"/></svg>';
const kopf = (titel, es) => `<header class="z50-fk"><h2>${esc(titel)} <small lang="es">${esc(es)}</small></h2>${fort()}<button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header>`;
function nachher() { if (Z.Edit && Z.Edit.an) { Z.Edit.leisteNeu(); } }

const UI = Z.UI = {
  vorschau(def, sc) { const c = vorschauCanvas(def, sc || szene()); if (c) c.className = 'z50-vb'; return c; },
  /* ---------- Katalog ---------- */
  katalog(start) {
    let kat = start || UI._kat || 'dormir', wahl = null;
    const alle = () => Z.katalog(), kats = () => ZD.KAT.filter(k => k[0] !== 'especial' && alle().some(m => m.kat === k[0]));
    const male = el => {
      const liste = alle().filter(m => m.kat === kat);
      el.innerHTML = kopf('Katalog', 'el catálogo') +
        `<nav class="z50-tabs">${kats().map(([id, de, es]) => `<button class="z50-tab${id === kat ? ' an' : ''}" data-v46="tab:${id}"><b>${esc(de)}</b><small lang="es">${esc(es)}</small></button>`).join('')}</nav>` +
        `<div class="z50-raster">${liste.map(m => { const n = Z.besitz(m.id); return `<button class="z50-karte${wahl === m.id ? ' an' : ''}" data-v46="k:${esc(m.id)}">${bild(m)}<b class="v50-es" lang="es">${esc(m.es)}</b><small>${esc(m.de)}</small><span class="z50-kf"><span class="v50-preis">${m.preis}</span>${n ? `<i class="z50-hast">${n}×</i>` : ''}</span></button>`; }).join('') || '<p class="v50-klein">Hier gibt es noch nichts.</p>'}</div>` +
        `<div class="z50-det">${wahl ? det(Z.def(wahl)) : '<p class="z50-tipp">Tippe auf ein Möbel. Jedes Möbel ist ein spanisches Wort!</p>'}</div>`;
      const an = el.querySelector('.z50-karte.an'); if (an && an.scrollIntoView) an.scrollIntoView({ block: 'nearest' });
    };
    const det = m => { if (!m) return ''; const kann = SP().fortuna() >= m.preis, imRaum = Z.inRaum();
      return `<div class="z50-det-b">${bild(m, true)}</div><div class="z50-det-t"><div class="z50-det-w"><b class="v50-es" lang="es">${esc(m.es)}</b><button class="v50-sag" data-v46="sag:${esc(m.id)}" aria-label="Aussprache anhören">${SAG}</button></div>
        <small>${esc(m.de)}</small><span class="z50-det-i">Gemütlichkeit +${m.pkt} · ${m.art === 'w' ? 'für die Wand' : m.art === 't' ? 'Teppich' : m.fp[0] + '×' + m.fp[1] + ' Felder'}${Z.besitz(m.id) ? ' · Hast du: ' + Z.besitz(m.id) : ''}</span></div>
        <div class="z50-det-k"><button class="btn${imRaum ? '' : ' primary'}" data-v46="kauf:${esc(m.id)}" ${kann ? '' : 'disabled'}>Kaufen · <span class="v50-preis">${m.preis}</span></button>${imRaum ? `<button class="btn primary" data-v46="kaufstell:${esc(m.id)}" ${kann ? '' : 'disabled'}>Kaufen und aufstellen</button>` : ''}${kann ? '' : '<small class="z50-fehlt">Dir fehlt noch Fortuna. Kämpfe, Aufträge, Angeln und der Garten bringen welche.</small>'}</div>`; };
    V50.fenster({ name: 'Katalog', klasse: 'v50-ov z50-fen z50-kat', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: (a, b) => { const el = V.el().querySelector('.z50-fi'); const [k, v] = a.split(':');
        if (k === 'tab') { kat = UI._kat = v; wahl = null; male(el); return; }
        if (k === 'k') { wahl = v; male(el); V50.sag(Z.def(v).es); return; }
        if (k === 'sag') { V50.sag(Z.def(v).es); return; }
        if (k === 'kauf' || k === 'kaufstell') { const m = Z.def(v); if (!Z.kaufen(v)) { LX.UI.toast('Dafür reicht deine Fortuna noch nicht.', 2200); return; }
          V50.funken(b, 'gold', 14); if (LX.Tutorial50) LX.Tutorial50.merke('kauf');
          if (k === 'kaufstell') { V.zu(); setTimeout(() => Z.Edit.aufstellen(v), 150); return; }
          LX.UI.toast(m.es + ' liegt jetzt in deinem Lager.', 2200); male(el); nachher(); } } });
  },
  /* ---------- Lager ---------- */
  lager() {
    const male = el => { const l = Z.lagerListe();
      el.innerHTML = kopf('Lager', 'el almacén') + (l.length ? `<p class="z50-tipp">${Z.inRaum() ? 'Tippe auf ein Möbel, um es aufzustellen.' : 'Aufstellen kannst du nur in deinem Zimmer (Casa, Flur oben, Leiter).'}</p><div class="z50-raster">${l.map(x => `<button class="z50-karte" data-v46="st:${esc(x.id)}" ${Z.inRaum() ? '' : 'disabled'}>${bild(x.def)}<b class="v50-es" lang="es">${esc(x.def.es)}</b><small>${esc(x.def.de)}</small><span class="z50-kf"><i class="z50-hast">${x.n}×</i></span></button>`).join('')}</div>`
        : '<div class="z50-leer"><p>Dein Lager ist leer.</p><p class="v50-klein">Im Katalog findest du neue Möbel. Eingelagerte Möbel landen auch hier.</p><button class="btn primary" data-v46="katalog">Zum Katalog</button></div>'); };
    V50.fenster({ name: 'Lager', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: a => { const [k, v] = a.split(':'); if (k === 'katalog') { V.zu(); setTimeout(() => UI.katalog(), 150); return; } if (k === 'st') { V.zu(); setTimeout(() => Z.Edit.aufstellen(v), 150); } } });
  },
  /* ---------- Wände und Boden ---------- */
  tapete() { muster('tapete'); }, boden() { muster('boden'); },
  /* ---------- Monster-Gäste ---------- */
  gaeste() {
    const team = (SP().daten.team || []).slice(), max = 3;
    const male = el => { const g = Z.Monster ? Z.Monster.gaeste() : [];
      el.innerHTML = kopf('Monster im Zimmer', 'los invitados') + `<p class="z50-tipp">Wähle bis zu ${max} Monster, die in deinem Zimmer wohnen. Sie mögen Betten, Kissen, Bälle, Musik und Futternäpfe!</p>` +
        `<div class="z50-raster z50-mons">${team.map(e => { const m = LX.Lernstoff.monster(e.art); if (!m) return ''; const an = g.includes(e.uid); const n = (LX.Namen49 && LX.Namen49.name) ? V50.sicher('Name', () => LX.Namen49.name(e), m.name) : m.name;
          return `<button class="z50-karte${an ? ' an' : ''}" data-v46="g:${esc(e.uid)}">${monBild(e)}<b>${esc(n || m.name)}</b><small>${an ? 'wohnt hier' : 'einladen'}</small></button>`; }).join('') || '<p>Du hast noch keine Monster.</p>'}</div>`; };
    V50.fenster({ name: 'Monster im Zimmer', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: a => { const [k, v] = a.split(':'); if (k !== 'g' || !Z.Monster) return; const g = Z.Monster.gaeste().slice(), i = g.indexOf(v);
        if (i >= 0) g.splice(i, 1); else { if (g.length >= max) g.shift(); g.push(v); } Z.Monster.setGaeste(g); male(V.el().querySelector('.z50-fi')); },
      zu: () => { const sc = Z.szene(); if (sc) { Z.bauen(sc); if (Z.Edit && Z.Edit.an) Z.Edit.neu(Z.Edit.sel); } } });
  },
  /* ---------- Übersicht (Menü) ---------- */
  uebersicht() {
    if (!Z.erreichbar()) { V50.fenster({ name: 'Mein Zimmer', klasse: 'v50-ov z50-fen z50-ueb', html: '<div class="z50-fi">' + kopf('Mein Zimmer', 'mi cuarto') + '<div class="z50-leer"><p>Dein eigenes Zimmer wartet in der Casa de ' + esc(LX.State.name) + ' – in Unidad 2.</p><p class="v50-klein">Wenn du das Dorftor „Unidad 2“ öffnest, kannst du nach Hause gehen.</p></div></div>', knoepfe: [['zu', 'Okay', true]] }); return; }
    const w = Z.wertung(), z = Z.d();
    V50.fenster({ name: 'Mein Zimmer', klasse: 'v50-ov z50-fen z50-ueb', html: '<div class="z50-fi">' + kopf('Mein Zimmer', 'mi cuarto') +
      `<div class="z50-ueb-k"><div class="z50-ueb-s">${Z.sterneHtml(w.sterne, true)}</div><p><b>${w.pkt}</b> Gemütlichkeits-Punkte · ${z.moebel.length} Möbel aufgestellt · ${Z.lagerZahl()} im Lager</p>
       <p class="z50-ziel">${w.naechster ? 'Für den nächsten Stern: noch ' + [w.fehltPkt ? w.fehltPkt + ' Punkte' : '', w.fehltKat ? w.fehltKat + (w.fehltKat > 1 ? ' verschiedene neue Möbel-Bereiche (z. B. Licht, Pflanzen, Spielen)' : ' neuer Möbel-Bereich (z. B. Licht, Pflanzen, Spielen)') : ''].filter(Boolean).join(' und ') + '.' : 'Alle 5 Sterne! Dein Zimmer ist das schönste in ganz Villapalabra.'}</p>
       <p class="v50-klein">${Z.inRaum() ? 'Tippe auf „Einrichten“, um Möbel zu verschieben.' : 'Dein Zimmer ist der Dachboden der Casa: Flur oben, Leiter rechts neben der Treppe.'}</p></div></div>`,
      knoepfe: [['katalog', 'Katalog'], ['lager', 'Lager'], Z.inRaum() ? ['edit', 'Einrichten', true] : ['zu', 'Schließen', true]],
      bei: a => { if (a === 'katalog' || a === 'lager') { V.zu(); setTimeout(() => UI[a](), 150); } if (a === 'edit') { V.zu(); setTimeout(() => Z.Edit.start(), 150); } } });
  }
};
function monBild(e) {
  return V50.sicher('Monsterbild', () => { const sc = szene(), key = LX.Art.weltKey(e.art, false, e.stufe || 1); if (!sc.textures.exists(key)) return ''; const f = sc.textures.get(key).get(0), c = document.createElement('canvas'); c.width = f.cutWidth; c.height = f.cutHeight; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); return `<img class="z50-vb" src="${c.toDataURL()}" alt="">`; }, '');
}
function muster(art) {
  const L = art === 'tapete' ? ZD.TAPETEN : ZD.BOEDEN, feld = art === 'tapete' ? 'tapeten' : 'boeden', z = Z.d();
  const hat = id => id === 'madera' || (z[feld] || []).includes(id), aktiv = id => (z[art] || 'madera') === id;
  const male = el => { el.innerHTML = kopf(art === 'tapete' ? 'Wände' : 'Boden', art === 'tapete' ? 'el papel pintado' : 'el suelo') + `<p class="z50-tipp">${art === 'tapete' ? 'Neue Tapete für die Wände unter dem Dach.' : 'Neuer Boden für dein ganzes Zimmer.'} Einmal kaufen, dann jederzeit wechseln.</p>` +
    `<div class="z50-raster z50-muster">${L.map(([id, es, de, preis]) => `<button class="z50-karte${aktiv(id) ? ' an' : ''}" data-v46="m:${id}"><img class="z50-mb" src="${ZG.musterBild(id, art === 'tapete')}" alt=""><b class="v50-es" lang="es">${esc(es)}</b><small>${esc(de)}</small><span class="z50-kf">${aktiv(id) ? '<i class="z50-hast">aktiv</i>' : hat(id) ? '<i class="z50-hast">gekauft</i>' : `<span class="v50-preis">${preis}</span>`}</span></button>`).join('')}</div>`; };
  V50.fenster({ name: art === 'tapete' ? 'Wände' : 'Boden', klasse: 'v50-ov z50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
    bei: (a, b) => { const [k, id] = a.split(':'); if (k !== 'm') return; const e = L.find(x => x[0] === id); if (!e) return; V50.sag(e[1]);
      if (!hat(id)) { if (!SP().fortunaAusgeben(e[3], 'zimmer_' + art, 'zimmer', { muster: id })) { LX.UI.toast('Dafür reicht deine Fortuna noch nicht.', 2200); return; } (z[feld] = z[feld] || []).push(id); V50.funken(b, 'gold', 12); }
      z[art] = id; V50.speichern(); Z.bodenNeu(Z.szene()); male(V.el().querySelector('.z50-fi')); nachher(); } });
}
// Menü-Kachel „Mein Zimmer“ (nur sichtbar, wenn die Casa erreicht ist)
V50.menuKnopf('zimmer50', 'Mein Zimmer', 'spielen', ['....yy....', '...y##y...', '..y####y..', '.y######y.', 'y########y', '.#wwbbww#.', '.#wwbbww#.', '.#ttbbtt#.', '.#ttbbtt#.', '.########.'], () => UI.uebersicht());
const om = LX.UI.openMenu; LX.UI.openMenu = function () { const r = om.apply(this, arguments); V50.sicher('Menü Zimmer', () => { const b = document.querySelector('#menu [data-act="zimmer50"]'); if (b) b.hidden = !Z.erreichbar(); }); return r; };
})();
