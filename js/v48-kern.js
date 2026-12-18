/* =====================================================================
   lexiGÓ 4.8 „Rhythmus und Bindung“ – Kern (LX.V48)
   Spielstand bleibt Schema 5, nur additiv:
     daten.v48 = { tage: { [Tag]: { ziele: [ids], stand: { id: n }, kiste: true } }, orden: { id: Zeitpunkt }, titel, karte: { thema, liebling },
                   licht: true|false, besucht: { 1: true, 2: true, 3: true }, kurz: n, zeugen: { … } }
   Hier: Zahlen (daten/v48.json), Schalter, Unidad eines Monsters oder Orts, besuchte Unidades, Tageszeit, Wetter,
         Monster des Tages, Knopf „Heute“ in der Kopfzeile, Menüknöpfe.
   Schalter: #aus-48 (alles), einzeln #aus-heute48, #aus-gast, #aus-wetter, #aus-licht, #aus-orden, #aus-zusammenfassung, #aus-kurz,
             #aus-zeugen, #aus-tierarzt.
   Leitplanken wie 4.6: Wer nicht spielt, verliert nichts. Ziele sind ein Angebot, keine Pflicht.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V || !LX.Spielstand) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff;
const ADR = (LX.Darstellung && LX.Darstellung.adresse) || new Set(), H = (location.hash || '') + (location.search || '');
const STD = {
  gast: { chance: 0.25 },
  mdt: { chance: 0.3, xpFaktor: 1.5 },
  wetter: { block: 3, gewichte: { sonne: 55, wolken: 22, regen: 14, nebel: 9 }, boost: 3,
    monster: { nacht: ['mon_quedagato', 'mon_hablarabe', 'mon_habitacioninja'], regen: ['mon_serpiente', 'mon_datortuga', 'mon_casaki'], nebel: ['mon_habitacioninja', 'mon_hobbee'], sonne: ['mon_holamander', 'mon_mascotiger', 'mon_actividachs'] } },
  kiste: { fortuna: [40, 70], extra: { item: 45, kleidung: 20, training: 15, karte: 20 } },
  ziele: { anzahl: 3 }
};
const V48 = LX.V48 = {
  version: '4.8', zahlen: null,
  aus(n) { return ADR.has('48') || /aus-48\b/.test(H) || (n ? (ADR.has(n) || new RegExp('aus-' + n + '\\b').test(H)) : false); },
  an(n) { return !this.aus(n); },
  cfg(k) { const a = STD[k], b = this.zahlen && this.zahlen[k]; return b == null ? a : Object.assign({}, a, b); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('4.8 ·', was, e); try { if (window.lxFehler) window.lxFehler('4.8 · ' + was + ': ' + (e && e.message), 'v48'); } catch (x) {} return ers; } },
  d() { const s = SP().daten; if (!s) return { tage: {}, orden: {}, besucht: {} }; const v = s.v48 = s.v48 && typeof s.v48 === 'object' ? s.v48 : {};
    ['tage', 'orden', 'besucht', 'karte', 'zeugen'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); return v; },
  tag() { return LX.Kalender.heute(); },
  heute() { const v = this.d(), t = this.tag(); if (!v.tage[t]) { v.tage[t] = { stand: {} }; const alle = Object.keys(v.tage).sort(); while (alle.length > 10) delete v.tage[alle.shift()]; } const h = v.tage[t]; if (!h.stand) h.stand = {}; return h; },
  speichern() { try { SP().speichern(); } catch (e) {} },

  /* ---------- Unidades ---------- */
  unidadVonNetz(nid) { const n = LS().netz(nid), a = n && n.abschnitte && n.abschnitte[0], m = a && String(a).match(/_u(\d+)/); return m ? +m[1] : 1; },
  unidadVonArt(art) { const m = LS().monster(art); return m ? this.unidadVonNetz(m.wortnetz) : 1; },
  unidadVonOrt(scene) { const def = scene && (scene.G || scene.R); if (def && def.u3) return 3; if (def && def.u2) return 2; return 1; },
  // wild auftauchende Arten einer Unidad (ohne legendäre und nur über Aufträge erreichbare)
  wildeArten(u) { return (LS().raw.monster || []).filter(m => m.implementiert && !m.legendaer && !LS().entfernt(m.id) && this.unidadVonArt(m.id) === u && !m.nurQuest).map(m => m.id); },
  besucht() {
    const v = this.d(), b = Object.assign({ 1: true }, v.besucht), f = (SP().daten && SP().daten.flags) || {};
    if (f.u3Angekommen) b[3] = true;
    if (Object.keys(f).some(k => /^u2an_casa/.test(k)) || f.teamkampfFrei) b[2] = true;
    (SP().daten && SP().daten.team || []).forEach(e => { const u = this.unidadVonArt(e.art); if (u) b[u] = true; });
    return b;
  },
  merkeBesuch(u) { const v = this.d(); if (!v.besucht[u]) { v.besucht[u] = true; this.speichern(); } },

  /* ---------- Tageszeit und Wetter (für alle am selben Tag und zur selben Zeit gleich) ---------- */
  stunde() { return this.testStunde != null ? this.testStunde : new Date().getHours(); },
  tageszeit() { const h = this.stunde(); return h < 6 || h >= 21 ? 'nacht' : h < 9 ? 'morgen' : h < 18 ? 'tag' : 'abend'; },
  wetter() {
    if (this.testWetter) return this.testWetter;
    const W = this.cfg('wetter'), h = this.stunde(), blk = Math.floor(h / (W.block || 3)), r = V.saat('wetter' + this.tag() + '-' + blk); r(); r();
    const g = Object.assign({}, W.gewichte); if (h >= 11) g.nebel = 0;   // Nebel nur morgens
    const k = Object.keys(g).filter(x => g[x] > 0); let z = r() * k.reduce((s, x) => s + g[x], 0); for (const x of k) { z -= g[x]; if (z < 0) return x; } return 'sonne';
  },
  WETTER: {
    sonne: { es: 'Hace sol.', de: 'Die Sonne scheint.', ic: '☀' }, wolken: { es: 'Está nublado.', de: 'Es ist bewölkt.', ic: '☁' },
    regen: { es: 'Llueve.', de: 'Es regnet.', ic: '☂' }, nebel: { es: 'Hay niebla.', de: 'Es ist neblig.', ic: '≋' }
  },
  ZEIT: { morgen: { es: 'Por la mañana', de: 'Morgen' }, tag: { es: 'Por el día', de: 'Tag' }, abend: { es: 'Por la tarde', de: 'Abend' }, nacht: { es: 'Por la noche', de: 'Nacht' } },
  // Arten, die gerade öfter unterwegs sind (Nacht, Regen, Nebel, Sonne)
  wetterArten() { const W = this.cfg('wetter').monster || {}, z = this.tageszeit(), w = this.wetter(), l = (z === 'nacht' ? W.nacht : W[w]) || []; return l.map(a => LS().artId ? LS().artId(a) : a).filter(a => LS().monster(a)); },

  /* ---------- Monster des Tages ---------- */
  mdt() {
    const b = this.besucht(), l = [1, 2, 3].filter(u => b[u]).flatMap(u => this.wildeArten(u)); if (!l.length) return null;
    const r = V.saat('mdt' + this.tag()); r(); return l[Math.floor(r() * l.length)];
  },
  mdtOrte(art) {   // wo das Monster zu Hause ist (Namen der Bereiche)
    const C = LX.Content, out = [], hat = l => (Array.isArray(l) ? l : [l]).some(a => (LS().artId ? LS().artId(a) : a) === art);
    const pruef = (id, def) => { if (!def) return; if ((def.verstecke || []).some(v => hat(v.monster)) || (def.gras || []).some(g => hat(g.monster))) out.push(id === 'world' ? C.village : LX.Text.fmt(def.name || id)); };
    pruef('world', { verstecke: C.verstecke, gras: C.gras });
    Object.keys(C.gebiete || {}).forEach(id => pruef(id, C.gebiete[id])); Object.keys(C.rooms || {}).forEach(id => pruef(id, C.rooms[id]));
    return out.filter((x, i, l) => x && l.indexOf(x) === i).slice(0, 3);
  }
};
V48.bereit = fetch('daten/v48.json?v=4.8').then(r => r.ok ? r.json() : null).then(j => { V48.zahlen = j; }).catch(() => {});

/* ---------- Besuche merken (über die Haken der Unidades) ---------- */
if (LX.U2 && LX.U2.nachher) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene, def) { const r = n0.apply(this, arguments); V48.sicher('Besuch', () => V48.merkeBesuch(def && def.u3 ? 3 : def && def.u2 ? 2 : 1)); return r; }; }

/* ---------- Knopf „Heute“ in der Kopfzeile ---------- */
const ICON = '<svg class="hic" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1b1c20" d="M2 2h12v1H2zM1 3h1v11H1zM14 3h1v11h-1zM2 14h12v1H2zM4 0h2v4H4zM10 0h2v4h-2z"/><path fill="#d4603a" d="M2 3h12v3H2z"/><path fill="#9e412a" d="M2 5h12v1H2z"/><path fill="#fff4dc" d="M2 6h12v8H2z"/><path fill="#ffc93c" d="M6 8h4v4H6z"/><path fill="#fff3b0" d="M7 8h2v1H7z"/><path fill="#c98a12" d="M6 11h4v1H6zM5 9h1v2H5zM10 9h1v2h-1zM7 7h2v1H7zM7 12h2v1H7z"/><path fill="#a4a9b2" d="M4 1h2v1H4zM10 1h2v1h-2z"/></svg>';
V48.hudKnopf = () => {
  if (V48.aus('heute48') || document.getElementById('heuteBtn')) return;
  const bar = document.querySelector('.hbar'), vor = document.getElementById('tonBtn'); if (!bar) return;
  const b = document.createElement('button'); b.className = 'hbtn'; b.id = 'heuteBtn'; b.setAttribute('aria-label', 'Heute');
  b.innerHTML = `<span class="hb-ic">${ICON}</span><span class="hb-t"><b class="lbl">Heute</b></span><b class="badge h48-badge" id="heuteBadge" hidden>!</b>`;
  if (vor) bar.insertBefore(b, vor); else bar.appendChild(b);
  b.addEventListener('click', e => { e.stopPropagation(); if (LX.Heute48) LX.Heute48.oeffnen(); });
};
V48.badge = (an, text) => { const b = document.getElementById('heuteBadge'); if (!b) return; b.hidden = !an; if (text != null) b.textContent = text; };
V.nachLaden.push(() => V48.sicher('Knopf', V48.hudKnopf));
document.addEventListener('DOMContentLoaded', () => V48.sicher('Knopf', V48.hudKnopf));
setTimeout(() => V48.sicher('Knopf', V48.hudKnopf), 0);
})();
