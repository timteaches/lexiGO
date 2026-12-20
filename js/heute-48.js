/* =====================================================================
   lexiGÓ 4.8 – „Heute“: drei Tagesziele mit Tageskiste, Monster des Tages, Wetter und Erholung (LX.Heute48)
   Ziele kommen aus dem Datum (je Spielstand gleich am selben Tag): eins zum Lernen, eins zum Kämpfen, eins zum Entdecken.
   Zähler: LX.V46.heute() (neu, siege, fang, richtig, sicher), LX.Stall.ziel() (gefütterte Monster), V48.heute().stand (Monster des Tages, Gast).
   Alle drei geschafft → Tageskiste mit Fortuna und einem Extra. Wer nicht spielt, verliert nichts; morgen gibt es neue Ziele.
   Schalter: #aus-heute48.
   ===================================================================== */
(function () {
const V48 = LX.V48, V = LX.V46; if (!V48 || !V || V48.aus('heute48')) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, MO = () => LX.Monster, esc = V.esc, ST = () => LX.Stall;
const TAGE = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MONATE = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const spanischesDatum = d => { d = d || new Date(); const t = TAGE[d.getDay()]; return t[0].toUpperCase() + t.slice(1) + ', ' + d.getDate() + ' de ' + MONATE[d.getMonth()]; };

const offeneWoerter = () => V48.sicher('Wörter', () => { const b = V48.besucht(); return LS().spielbareNetze().filter(x => b[V48.unidadVonNetz(x.netz)]).reduce((s, x) => s + LS().woerterImNetz(x.netz).filter(w => !LX.Sammlung.has(w.id)).length, 0); }, 0);
const stallBoxen = () => V48.sicher('Stall', () => ST() && ST().an ? ST().boxen().filter(b => b.ids.length).length : 0, 0);
const team = () => (SP().daten && SP().daten.team) || [];

/* ---------- Ziele: gruppe lernen | kampf | entdecken ---------- */
const ZIELE = [
  { id: 'fuettern', g: 'lernen', soll: () => Math.min(3, stallBoxen()), text: n => `Füttere ${n} Monster im Stall`, ist: () => ST().ziel().ist, geht: () => stallBoxen() > 0, hin: 'stall' },
  { id: 'richtig', g: 'lernen', soll: () => 15, text: n => `Beantworte ${n} Fragen richtig`, ist: () => V.heute().richtig || 0, geht: () => true },
  { id: 'sicher', g: 'lernen', soll: () => 2, text: n => `Mach ${n} Wörter sicher`, ist: () => V.heute().sicher || 0, geht: () => Object.keys(SP().daten.woerter || {}).length >= 10 },
  { id: 'siege', g: 'kampf', soll: () => 2, text: n => `Gewinne ${n} Kämpfe`, ist: () => (V.heute().siege || 0) + (V.heute().fang || 0), geht: () => team().length > 0 },
  { id: 'mdt', g: 'kampf', soll: () => 1, text: () => 'Triff das Monster des Tages', ist: () => V48.heute().stand.mdt || 0, geht: () => team().length > 0 && !!V48.mdt() },
  { id: 'gast', g: 'kampf', soll: () => 1, text: () => 'Kämpfe gegen ein Gast-Monster aus einer anderen Unidad', ist: () => V48.heute().stand.gast || 0, geht: () => team().length > 0 && Object.keys(V48.besucht()).length >= 2 && V48.an('gast') },
  { id: 'neu', g: 'entdecken', soll: () => Math.min(3, offeneWoerter()), text: n => n === 1 ? 'Entdecke 1 neues Wort' : `Entdecke ${n} neue Wörter`, ist: () => V.heute().neu || 0, geht: () => offeneWoerter() > 0 },
  { id: 'fang', g: 'entdecken', soll: () => 1, text: () => 'Fange ein Monster', ist: () => V.heute().fang || 0, geht: () => team().length > 0 },
  { id: 'kurz', g: 'entdecken', soll: () => 1, text: () => 'Spiele eine kurze Runde (Menü)', ist: () => V48.heute().stand.kurz || 0, geht: () => team().length > 0 && V48.an('kurz') }
];
const Z = id => ZIELE.find(z => z.id === id);
LX.Heute48Ziele = ZIELE;   // 5.0: weitere Ziele (Angeln, Garten, Zimmer) hängen sich hier an

const HE = LX.Heute48 = {
  ziele() {
    const h = V48.heute();
    if (!h.ziele || !h.ziele.length) {
      const r = V.saat('ziele' + V48.tag() + (SP().daten.spielerId || '')); r();
      h.ziele = ['lernen', 'kampf', 'entdecken'].map(g => { const l = ZIELE.filter(z => z.g === g && V48.sicher('Ziel', () => z.geht(), false)); return l.length ? l[Math.floor(r() * l.length)].id : null; }).filter(Boolean);
      h.soll = {}; h.ziele.forEach(id => { h.soll[id] = Math.max(1, V48.sicher('Ziel', () => Z(id).soll(), 1)); });
      V48.speichern();
    } else if (h.ziele.length < 3) {   // später am Tag dazugekommen (z. B. erstes Monster gefangen): fehlende Gruppe ergänzen
      const da = h.ziele.map(id => (Z(id) || {}).g);
      ['lernen', 'kampf', 'entdecken'].filter(g => !da.includes(g)).forEach(g => { const z = ZIELE.find(x => x.g === g && V48.sicher('Ziel', () => x.geht(), false)); if (z) { h.ziele.push(z.id); h.soll = h.soll || {}; h.soll[z.id] = Math.max(1, V48.sicher('Ziel', () => z.soll(), 1)); V48.speichern(); } });
    }
    return h.ziele.map(id => { const z = Z(id); if (!z) return null; const soll = (h.soll && h.soll[id]) || 1, ist = Math.min(soll, V48.sicher('Ziel', () => z.ist(), 0)); return { id, text: z.text(soll), soll, ist, fertig: ist >= soll, hin: z.hin }; }).filter(Boolean);
  },
  alleFertig() { const l = this.ziele(); return l.length > 0 && l.every(z => z.fertig); },
  kisteOffen() { return !!V48.heute().kiste; },
  // Kiste: Fortuna und ein Extra
  kiste() {
    if (!this.alleFertig() || this.kisteOffen()) return;
    const h = V48.heute(); h.kiste = true; const K = V48.cfg('kiste'), [a, b] = K.fortuna, n = a + Math.floor(Math.random() * (b - a + 1));
    SP().fortunaPlus(n, 'tageskiste', 'heute');
    const G = LX.Gegenstaende, INV = LX.Inventar, gew = Object.assign({}, K.extra), max = ((G.raw && G.raw.kampfItems) || {}).maxImBesitz || 5;
    const it = G.art('kampf').filter(x => INV.anzahl(x.id) < max), kl = G.art('kleidung').filter(x => x.nur && !INV.hat(x.id)), tr = G.art('training'), PK = LX.Postkarten46;
    if (!it.length) gew.item = 0; if (!kl.length) gew.kleidung = 0; if (!tr.length) gew.training = 0; if (!PK || !PK.offen().length) gew.karte = 0;
    const w = Object.values(gew).some(x => x > 0) ? V.los(gew) : null; let extra = null;
    if (w === 'item') extra = V.pick(it); else if (w === 'kleidung') extra = V.pick(kl); else if (w === 'training') extra = V.pick(tr);
    if (extra) { INV.dazu(extra.id, 1); LX.UI.bumpInvBtn(); }
    SP().vorgang({ typ: 'tageskiste', fortuna: n, item: extra ? extra.id : w }, 'heute'); V48.speichern();
    const bild = id => `<img class="s46-ic" alt="" src="${LX.Art.itemIconUrl(id, 6)}">`;
    V.zu();
    V.zeige({ name: 'Tageskiste', klasse: 'v46-schatz h48-kistefenster', html: `<div class="panel px s46-fund h48-kistefund"><h2 lang="es">¡El cofre del día!</h2><p class="sub">el cofre = die Truhe · Alle drei Tagesziele geschafft</p>
      ${bild('fortuna')}<b class="s46-es">+${n} Fortuna</b>
      ${extra ? bild(extra.id) + `<b class="s46-es" lang="es">${esc(extra.es)}</b><span>${esc(extra.de)}</span>` : w === 'karte' ? '<b class="s46-es">Und eine Postkarte aus Spanien!</b>' : ''}
      <p>Morgen warten neue Ziele.</p></div>`,
      knoepfe: [['zu', w === 'karte' ? 'Postkarte ansehen' : 'Super!', true]],
      auf: () => { V.klang(V.KL.feier); V.regen(70); if (extra) LX.Speech.speak(extra.es); },
      zu: () => { if (w === 'karte' && PK) PK.geben(null, true); HE.badge(); } });
  },
  badge() { const l = this.ziele(), f = l.filter(z => z.fertig).length; if (this.alleFertig() && !this.kisteOffen()) V48.badge(true, '!'); else V48.badge(false); return f; },

  /* ---------- Fenster ---------- */
  oeffnen() {
    if (!SP().daten) return; if (LX.UI.screen !== 'game') return; LX.UI.closeMenu && LX.UI.closeMenu();
    const l = this.ziele(), z = V48.tageszeit(), w = V48.wetter(), WT = V48.WETTER[w], ZT = V48.ZEIT[z], mdt = V48.mdt(), m = mdt && LS().monster(mdt);
    const zeile = x => `<li class="${x.fertig ? 'fertig' : ''}"><i class="h48-haken">${x.fertig ? '✓' : ''}</i><span>${esc(x.text)}</span><b>${x.ist}/${x.soll}</b>${LX.Ziele ? LX.Ziele.balken(x.ist, x.soll, x.fertig ? 'voll' : '') : ''}</li>`;
    const alle = this.alleFertig(), auf = this.kisteOffen();
    const krank = V48.sicher('Erholung', () => MO().team().filter(x => x.lp < x.lpMax).slice(0, 3), []);
    const erh = krank.length ? `<div class="h48-erh"><b>Erholung</b>${krank.map(x => `<span>${esc(x.name)}: ${esc(LX.Arzt ? LX.Arzt.statusZusatz(x).replace(/^ · /, '') : '')}</span>`).join('')}</div>` : '';
    const orte = mdt ? V48.mdtOrte(mdt) : [];
    const html = `<div class="panel px h48">
      <header class="h48-kopf"><h2 lang="es">${esc(spanischesDatum())}</h2><span class="h48-wetter w-${w} z-${z}"><i aria-hidden="true">${z === 'nacht' ? '☾' : WT.ic}</i><span lang="es">${esc(z === 'nacht' ? 'Es de noche.' : WT.es)}</span><small>${esc(ZT.es)} · ${esc(z === 'nacht' ? 'Nacht' : WT.de)}</small></span></header>
      <div class="h48-reihe">
        ${m ? `<section class="h48-mdt"><canvas width="96" height="96" data-mdt="${esc(mdt)}"></canvas><div><small>Monster des Tages</small><b>${esc(m.name)}</b><span>${MO().gefangen(mdt) ? 'Kommt heute öfter · ×1,5 XP' : 'Noch nicht gefangen · kommt heute öfter'}</span>${orte.length ? `<span class="h48-orte">zu Hause: ${esc(orte.join(', '))}</span>` : ''}</div></section>` : ''}
        <section class="h48-ziele"><h3>Tagesziele</h3><ul>${l.map(zeile).join('')}</ul>
          <button class="h48-kiste ${alle ? (auf ? 'auf' : 'bereit') : ''}" data-v46="kiste"${alle && !auf ? '' : ' disabled'}><i></i><span>${auf ? 'Tageskiste geöffnet · morgen gibt es neue Ziele' : alle ? 'Tageskiste öffnen!' : 'Tageskiste: noch ' + l.filter(x => !x.fertig).length + ' Ziel' + (l.filter(x => !x.fertig).length === 1 ? '' : 'e')}</span></button>
        </section>
      </div>${erh}</div>`;
    const kn = [];
    if (LX.Profil48) kn.push(['profil', 'Profilkarte']);
    if (LX.Kurz48 && LX.Kurz48.moeglich()) kn.push(['kurz', 'Kurze Runde']);
    kn.push(['zu', 'Schließen', true]);
    V.zeige({ name: 'Heute', klasse: 'h48-ov', ausserhalb: true, html, knoepfe: kn,
      auf: ov => { const c = ov.querySelector('canvas[data-mdt]'); if (c) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const sh = LX.Shiny && LX.Shiny.zeigt && LX.Shiny.zeigt(mdt) ? 's' : false; g.drawImage(LX.Art.monsterBild(mdt, 1, 0, false, sh), 0, 0, 96, 96); if (!MO().gefangen(mdt) && !LX.Sammlung.has) {} }
        if (alle && !auf) V.funken(innerWidth / 2, innerHeight * 0.7, 'gold', 16, 120); },
      bei: a => { if (a === 'kiste') this.kiste(); else if (a === 'profil') { V.zu(); setTimeout(() => LX.Profil48.oeffnen(), 120); } else if (a === 'kurz') { V.zu(); setTimeout(() => LX.Kurz48.start(), 150); } } });
  }
};

/* ---------- Zähler für Monster des Tages und Gast ---------- */
const B = LX.Battle;
if (B) { const open = B.open; B.open = function (data) { const r = open.apply(this, arguments); V48.sicher('Heute', () => { const h = V48.heute(); if (this.mdt48) h.stand.mdt = (h.stand.mdt || 0) + 1;
  const ort = LX.Game && LX.Game.active, art = this.foe && this.foe.art; if (ort && art && data && data.mode === 'wild' && !(LS().monster(art) || {}).legendaer && V48.unidadVonArt(art) !== V48.unidadVonOrt(ort)) h.stand.gast = (h.stand.gast || 0) + 1; V48.speichern(); }); return r; }; }

/* ---------- Meldungen, wenn ein Ziel geschafft ist ---------- */
let vorher = null;
setInterval(() => V48.sicher('Ziele', () => {
  if (!SP().daten || !LX.UI || LX.UI.screen === 'start') return;
  const l = HE.ziele(), f = l.filter(z => z.fertig).map(z => z.id).join(',');
  if (vorher != null && f !== vorher && LX.UI.screen === 'game') {
    const neu = l.filter(z => z.fertig && !vorher.split(',').includes(z.id));
    if (neu.length) { const alle = HE.alleFertig(); LX.UI.toast(alle ? '✓ Alle Tagesziele geschafft! Die Tageskiste wartet unter „Heute“.' : '✓ Tagesziel geschafft: ' + neu[0].text, 4500); V.klang(alle ? V.KL.feier : V.KL.funkel); }
  }
  vorher = f; HE.badge();
}), 2500);
V.nachLaden.push(() => { vorher = null; V.menuKnopf('heute48', 'Heute', 'auftraege', () => HE.oeffnen()); });
})();
