/* =====================================================================
   lexiGÓ 4.6 – Nahe Ziele: Fortschrittsbalken, „Nächster Schritt“, Wortzähler mit Meilensteinen und Urkunde (LX.Ziele)
     netzStand(netzId)  entdeckt / sicher / gemeistert eines Wortnetzes und das nächste Teilziel (Fang, Stufe 2, Stufe 3, gemeistert)
     liste(opt)         alle erreichbaren Ziele, das nächste zuerst: { text, a, b, art }
     naechster()        genau ein klarer nächster Schritt (Auftrag, Weg, Wörter) – im Auftragsfenster und im Menü
   Balken stehen auf der Wortkarte (Wortnetz des Worts), nach dem Kampf (XP des Monsters plus nächstes Ziel) und im Menü.
   Schalter: #aus-ziele.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V || V.aus('ziele')) { if (LX) LX.Ziele = null; return; }
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, MO = () => LX.Monster, esc = V.esc, tx = V.tx, has = id => LX.Sammlung.has(id);
const T = {
  sieg1: 'Noch 1 Sieg bis Level {l}', siege: 'Noch {n} Siege bis Level {l}', grenze: '{m} ist bereit für mehr: Stufe {s} wartet',
  wortStufe1: 'Noch 1 Wort bis Stufe {s}', wortStufe: 'Noch {n} Wörter bis Stufe {s}', fang1: 'Noch 1 {m} fangen bis Stufe {s}', fang: 'Noch {n} {m} fangen bis Stufe {s}', level: 'Noch {n} Level bis Stufe {s}',
  bereit: '{m} kann sich jetzt entwickeln!', netz1: '{t}: noch 1 Wort, dann ist es komplett', netz: '{t}: noch {n} Wörter, dann ist es komplett', fangbar1: 'Noch 1 Wort, dann kannst du {m} fangen', fangbar: 'Noch {n} Wörter, dann kannst du {m} fangen',
  sicher1: '{t}: noch 1 Wort sicher, dann gemeistert', sicher: '{t}: noch {n} Wörter sicher, dann gemeistert', kennst: 'Noch {n} bis zu {z} gekannten Wörtern', kennst1: 'Noch 1 bis zu {z} gekannten Wörtern',
  wortNetz: '{a} von {b} aus „{t}“', komplett: '„{t}“ ist komplett!', gemeistert: '„{t}“ ist gemeistert!',
  schritt: 'Nächster Schritt', ziele: 'Gleich geschafft', menuWoerter: 'Du kennst {a} Wörter · {b} von {c} entdeckt', menuUrk: 'Meine Urkunden'
};
const pct = (a, b) => Math.max(0, Math.min(100, Math.round(a / Math.max(1, b) * 100)));
const monName = art => MO().gefangen(art) ? LS().monster(art).name : 'ein neues Monster';
const balken = (a, b, kl) => `<span class="z46-bar ${kl || ''}"><i style="width:${pct(a, b)}%"></i></span>`;

const Z = LX.Ziele = {
  T, balken, pct,
  kennt(id) { return !!(LX.Lernstand && LX.Lernstand.kennt(id)); },
  gekannt() { return Object.keys((SP().daten || {}).woerter || {}).filter(id => LS().wort(id) && this.kennt(id)).length; },
  netzStand(nid) {
    const n = LS().netz(nid), ws = LS().woerterImNetz(nid), a = ws.filter(w => has(w.id)).length, s = LX.Lernstand ? ws.filter(w => has(w.id) && LX.Lernstand.stand(w.id) === 'sicher').length : 0;
    const sSoll = Math.ceil(ws.length * V.cfg('netz').anteilSicher), komplett = a >= ws.length && ws.length > 0, art = n && n.monster, r = { n, ws, a, b: ws.length, s, sSoll, komplett, gemeistert: komplett && s >= sSoll, art, marken: [] };
    if (art && LS().monster(art) && LS().monster(art).implementiert) {
      r.marken.push({ bei: MO().fangSchwelle(art), was: 'fang' });
      for (let st = 2; st <= MO().maxStufe(art); st++) { const g = MO().stufenRegel(art, st); if (g) r.marken.push({ bei: MO().woerterFuerStufe(art, g), was: 'stufe', st }); }
    }
    r.naechste = r.marken.find(m => a < m.bei) || null; return r;
  },
  // kurzer Satz zum nächsten Teilziel eines Netzes
  netzText(r) {
    if (r.gemeistert) return 'Gemeistert';
    if (r.naechste) { const n = r.naechste.bei - r.a, w = n === 1 ? 'noch 1 Wort' : 'noch ' + n + ' Wörter'; return r.naechste.was === 'fang' ? w + ' bis zum Fangen' : w + ' bis Stufe ' + r.naechste.st; }
    if (!r.komplett) { const n = r.b - r.a; return n === 1 ? 'noch 1 Wort bis komplett' : 'noch ' + n + ' Wörter bis komplett'; }
    const n = r.sSoll - r.s; return 'noch ' + n + (n === 1 ? ' Wort' : ' Wörter') + ' sicher bis gemeistert';
  },
  // Ziele für ein Monster des Teams
  monsterZiele(uid) {
    const w = MO().werte(uid); if (!w) return []; const out = [], st = MO().evoStatus(uid);
    if (!w.grenze && w.xpNaechst != null) { const je = Math.max(6, V.d().xpSieg || 13), n = Math.max(1, Math.ceil((w.xpNaechst - w.xp) / je)); out.push({ art: 'level', text: n === 1 ? tx(T.sieg1, { l: w.level + 1 }) : tx(T.siege, { n, l: w.level + 1 }), a: w.xpIn, b: w.xpSpanne, rest: n, mon: w.art, name: w.name }); }
    if (st.next && st.req) { const r = st.req, s = st.next.stufe;
      if (st.moeglich) out.push({ art: 'bereit', text: tx(T.bereit, { m: w.name }), a: 1, b: 1, rest: 0, mon: w.art, name: w.name });
      else {
        if (r.level.ok || w.level >= r.level.soll - 2) {
          if (!r.woerter.ok) { const n = Math.max(r.woerter.soll - r.woerter.ist, r.woerter.fehlend.length); out.push({ art: 'woerter', text: tx(n === 1 ? T.wortStufe1 : T.wortStufe, { n, s }), a: r.woerter.ist, b: Math.max(r.woerter.soll, r.woerter.ist + n), rest: n, mon: w.art, name: w.name }); }
          if (!r.material.ok) { const n = r.material.soll - r.material.ist; out.push({ art: 'fang', text: tx(n === 1 ? T.fang1 : T.fang, { n, m: w.name, s }), a: r.material.ist, b: r.material.soll, rest: n, mon: w.art, name: w.name }); }
        }
        if (!r.level.ok && !out.length) { const n = r.level.soll - w.level; out.push({ art: 'evolevel', text: tx(T.level, { n, s }), a: w.level, b: r.level.soll, rest: n * 2, mon: w.art, name: w.name }); }
      } }
    return out;
  },
  netzZiele() {
    return LS().spielbareNetze().map(x => { const r = this.netzStand(x.netz), t = r.n.titel; if (!r.a || r.gemeistert) return null;
      if (r.naechste && r.naechste.was === 'fang' && !MO().gefangen(r.art)) { const n = r.naechste.bei - r.a; return { art: 'netz', netz: x.netz, text: tx(n === 1 ? T.fangbar1 : T.fangbar, { n, m: 'das Monster aus „' + t + '“' }), a: r.a, b: r.naechste.bei, rest: n }; }
      if (!r.komplett) { const n = r.b - r.a; return { art: 'netz', netz: x.netz, text: tx(n === 1 ? T.netz1 : T.netz, { n, t }), a: r.a, b: r.b, rest: n }; }
      const n = r.sSoll - r.s; return { art: 'netz', netz: x.netz, text: tx(n === 1 ? T.sicher1 : T.sicher, { n, t }), a: r.s, b: r.sSoll, rest: n }; }).filter(Boolean);
  },
  meilenZiel() { const k = this.gekannt(), z = this.stufen().find(m => m > k); return z ? { art: 'meile', text: tx(z - k === 1 ? T.kennst1 : T.kennst, { n: z - k, z }), a: k, b: z, rest: z - k } : null; },
  // alles zusammen, das Nächste zuerst (wenig Rest und hoher Anteil zählt)
  liste(opt) {
    opt = opt || {}; const bg = SP().begleiter(), l = (bg ? this.monsterZiele(bg.uid) : []).concat(this.netzZiele(), this.meilenZiel() || []);
    const nah = z => (1 - z.a / Math.max(1, z.b)) + Math.min(1, z.rest / 12); return l.filter(z => !(opt.ohne || []).includes(z.art)).sort((x, y) => nah(x) - nah(y));
  },

  /* ---------- Wörter je Ort (für „Nächster Schritt“): Zahl der noch offenen Wörter, nie der genaue Fundort ---------- */
  orte() {
    if (this._orte) return this._orte; const C = LX.Content, out = [];
    const sammle = (id, R) => { const texte = []; (R.npcs || []).forEach(n => { if (n.trainer) return; const d = n.dialog && LX.Dialoge[n.dialog]; if (d) (d.zeilen || []).forEach(z => texte.push(z.text)); else texte.push(...(n.pages || [])); });
      (R.objects || []).concat(R.deko || []).forEach(o => { if (o.talk) texte.push(...(o.talk.pages || [])); if (o.u2quest) texte.push(...[].concat(o.u2quest.fund || [])); });
      const ids = LX.wortIdsIn(texte).filter(i => LS().wort(i)); if (ids.length) out.push({ id, ids }); };
    sammle('world', { npcs: C.npcs, objects: C.objects }); Object.keys(C.rooms || {}).forEach(k => sammle(k, C.rooms[k])); Object.keys(C.gebiete || {}).forEach(k => sammle(k, C.gebiete[k]));
    return this._orte = out;
  },
  frei(id) { // kommt man dort schon hin?
    const f = k => SP().flag(k); if (id === 'world' || id === 'raum_b1_u1_acercate') return true;
    if (/^u3_/.test(id)) return !!(LX.U3 && LX.U3.an() && LX.U3.reiseFrei()) && (id !== 'u3_granero' || (LX.Quests && LX.Quests.status('q3_spuren') === 'erledigt'));
    if (/^casa_/.test(id)) return !!(LX.U2 && LX.U2.an() && LX.U2.torOffen()); return f('tutorialFertig');
  },
  ortMitWoertern() { return this.orte().filter(o => this.frei(o.id)).map(o => ({ id: o.id, n: o.ids.filter(i => !has(i)).length })).filter(o => o.n > 0).sort((a, b) => b.n - a.n)[0] || null; },

  /* ---------- genau ein nächster Schritt ---------- */
  naechster() {
    const Q = LX.Quests, f = k => SP().flag(k), on = V.ortName, wo = q => on(q.ort), L = [];
    if (!f('holamanderGezaehmt')) return { text: LX.Sammlung.count() ? 'Sprich in der Stube hinter dem Torhaus „Unidad 1“ mit allen. Mit jedem Wort kommt dein erstes Monster näher.' : 'Geh im Dorf nach oben links zum Torhaus „Unidad 1“ und sprich drinnen mit den Leuten.', a: Math.min(LX.Sammlung.count(), MO().erscheintAb('mon_holamander')), b: MO().erscheintAb('mon_holamander') };
    if (!f('tutorialFertig')) return { text: 'Geh mit deinem Monster durch die Tür in der Stube. Dahinter wartet die große Welt.' };
    const akt = Q.aktive(), fertig = akt.find(q => Q.fortschritt(q).fertig);
    if (fertig) return { text: 'Geh zurück zu ' + Q.npcName(fertig) + ' (' + wo(fertig) + ') und hol dir deine Belohnung für „' + fertig.titel + '“.', a: 1, b: 1 };
    if (LX.U3 && LX.U3.an() && f('u3BossFertig') && !f('u3Finale')) return { text: 'Geh zu Abuela in die Wohnküche der Granja. Sie hat dir etwas zu zeigen.' };
    if (LX.U3 && LX.U3.an() && f('u3Reise') && !f('u3CaneloGesehen')) return { text: 'Nimm den Zug nach Campolindo: Der Bahnhof liegt am Ende des Südwegs in Villapalabra.' };
    if (LX.U2 && LX.U2.an() && LX.U2.torOffen() && !f('u2an_casa_calle') && !f('passierscheinFertig')) return { text: 'Das Dorftor „Unidad 2“ steht offen. Geh nach Hause in die Calle del Sol!' };
    const laeuft = akt.slice().sort((a, b) => { const x = Q.fortschritt(a), y = Q.fortschritt(b); return y.a / y.b - x.a / x.b; })[0];
    if (laeuft) { const p = Q.fortschritt(laeuft); return { text: 'Auftrag „' + laeuft.titel + '“: ' + laeuft.kurz + '.', a: p.a, b: p.b }; }
    const evo = SP().team().find(e => { try { return MO().evoStatus(e.uid).moeglich; } catch (x) { return false; } });
    if (evo) return { text: LS().monster(evo.art).name + ' kann sich entwickeln. Öffne das Monsterbuch und verschmelze es!' , a: 1, b: 1 };
    const neu = Q.liste.find(q => Q.status(q.id) === 'offen' && !(Q.gesperrt && Q.gesperrt(q)) && this.frei(q.ort));
    if (neu) return { text: Q.npcName(neu) + ' hat einen Auftrag für dich: ' + wo(neu) + '.' };
    const tor = (eid, anteil, name) => { const ids = [...new Set(LS().abschnitteDerEinheit(eid).flatMap(a => a.wortnetze || []))].flatMap(n => LS().woerterImNetz(n).map(w => w.id)), b = Math.ceil(ids.length * anteil), a = LX.Sammlung.countIn(ids); return a < b ? { n: b - a, a, b, name } : null; };
    let t = null; if (LX.U2 && LX.U2.an() && !LX.U2.torOffen()) t = tor('b1_u1', LX.U2.cfg().zugangAnteil || 0.8, 'Unidad 2'); else if (LX.U3 && LX.U3.an() && !LX.U3.reiseFrei()) t = tor('b1_u2', LX.U3.cfg().zugangAnteil || 0.8, 'die Reise nach Campolindo');
    const o = this.ortMitWoertern(), hin = o ? ' In „' + on(o.id) + '“ ' + (o.n === 1 ? 'ist noch 1 Wort' : 'sind noch ' + o.n + ' Wörter') + ' versteckt.' : '';
    if (t) return { text: (t.n === 1 ? 'Noch 1 Wort' : 'Noch ' + t.n + ' Wörter') + ' bis ' + t.name + '.' + hin, a: t.a, b: t.b };
    if (o) return { text: 'Such weiter nach Wörtern.' + hin };
    const due = LX.Leitner ? LX.Leitner.badge() : 0; if (due) return { text: (due === 1 ? '1 Wort wartet' : due + ' Wörter warten') + ' im Monsterstall auf dich.' };
    const z = this.liste()[0]; return z ? { text: z.text + '.', a: z.a, b: z.b } : { text: 'Alles entdeckt! Fordere Trainer heraus oder mach Wörter im Monsterstall sicher.' };
  },
  schrittHtml() { const s = V.sicher('Nächster Schritt', () => this.naechster(), null); if (!s) return ''; return `<div class="z46-schritt"><small>${esc(T.schritt)}</small><p>${LX.richText(s.text)}</p>${s.b ? `<div class="z46-z">${balken(s.a, s.b)}<b>${s.a}/${s.b}</b></div>` : ''}</div>`; },
  zielHtml(z) { return `<div class="z46-ziel z-${z.art}"><span>${esc(z.text)}</span><div class="z46-z">${balken(z.a, z.b, z.art)}<b>${z.art === 'level' ? pct(z.a, z.b) + ' %' : z.a + '/' + z.b}</b></div></div>`; },

  /* ---------- Meilensteine ---------- */
  stufen() { const g = LS().gesamt(), l = V.cfg('meilensteine').filter(m => m < g); return l.concat(g); },
  pruefeMeilen() {
    const v = V.d(), k = this.gekannt(), neu = this.stufen().filter(m => k >= m && !v.meilen.includes(m)); if (!neu.length) return;
    const m = neu[neu.length - 1]; neu.forEach(x => v.meilen.push(x)); SP().speichern(); this.feier(m);
  },
  feier(m) {
    const alle = m === LS().gesamt();
    V.zeige({ name: 'Meilenstein', klasse: 'v46-feier', html: `<div class="panel px z46-feier"><div class="z46-kranz"><b>${m}</b><span>Wörter</span></div><h2>${alle ? '¡Increíble! Du kennst alle Wörter!' : '¡Enhorabuena!'}</h2><p>${alle ? 'Jedes Wort in diesem Spiel hast du dir zurückgeholt.' : 'Du kennst jetzt <b>' + m + ' spanische Wörter</b>. So viele hast du dir schon zurückgeholt.'}</p></div>`,
      knoepfe: [['urkunde', 'Urkunde ansehen'], ['zu', 'Weiter', true]], auf: () => { V.regen(70); V.klang(V.KL.feier); }, bei: a => { if (a === 'urkunde') { V.zu(); this.urkunde(m); } } });
  }
};

/* ---------- Urkunde (A4 quer, als Bild gezeichnet) ---------- */
Z.urkundeBild = function (m, name) {
  const W = 1754, H = 1240, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  r(0, 0, W, H, '#fff7e8'); const k = 36;                       // Rand aus Azulejos
  const kachel = (x, y, i) => { r(x, y, k, k, '#fffdf6'); r(x, y, k, 4, '#1f8a86'); r(x, y, 4, k, '#1f8a86'); g.save(); g.translate(x + k / 2 + 2, y + k / 2 + 2); g.rotate(Math.PI / 4); r(-9, -9, 18, 18, i % 2 ? '#d4603a' : '#2d63b3'); r(-4, -4, 8, 8, '#ffc93c'); g.restore(); };
  const nx = Math.floor((W - 60) / k), ny = Math.floor((H - 60) / k), x0 = Math.round((W - nx * k) / 2), y0 = Math.round((H - ny * k) / 2);
  for (let i = 0; i < nx; i++) { kachel(x0 + i * k, y0, i); kachel(x0 + i * k, y0 + (ny - 1) * k, i); } for (let j = 1; j < ny - 1; j++) { kachel(x0, y0 + j * k, j); kachel(x0 + (nx - 1) * k, y0 + j * k, j); }
  g.strokeStyle = '#c98a12'; g.lineWidth = 4; g.strokeRect(x0 + k + 16, y0 + k + 16, (nx - 2) * k - 32, (ny - 2) * k - 32);
  const mitte = (t, y, font, f) => { g.font = font; g.fillStyle = f; g.textAlign = 'center'; g.fillText(t, W / 2, y); }, F = "'Jersey 15',monospace", S = "'Caveat',cursive";
  mitte('lexiGÓ', 178, '64px ' + F, '#1f8a86'); mitte('URKUNDE', 300, '118px ' + F, '#d4603a'); mitte('DIPLOMA', 352, '40px ' + F, '#c98a12');
  let gr = 120; g.font = '700 ' + gr + 'px ' + S; while (g.measureText(name).width > W - 420 && gr > 50) { gr -= 6; g.font = '700 ' + gr + 'px ' + S; } mitte(name, 510, '700 ' + gr + 'px ' + S, '#17393f'); r(W / 2 - 430, 540, 860, 3, '#c98a12');
  mitte('kennt jetzt', 606, '40px ' + F, '#17393f'); mitte(String(m), 780, '190px ' + F, '#17393f'); mitte('spanische Wörter', 846, '48px ' + F, '#17393f'); mitte('¡Enhorabuena!', 950, '700 84px ' + S, '#c0281e');
  // Monster des Teams links und rechts
  V.sicher('Urkunde Monster', () => { const bg = SP().begleiter(), andere = SP().team().filter(e => !bg || e.uid !== bg.uid), li = [bg, andere[0]].filter(Boolean); li.forEach((e, i) => { const b = LX.Shiny && LX.Shiny.zeigt(e.art) ? LX.Art.monsterBild(e.art, e.stufe, 0, false, 's') : LX.Art.monsterBild(e.art, e.stufe, 0, false), q = 3; g.save(); if (!i) { g.translate(200 + b.width * q, 1010 - b.height * q); g.scale(-1, 1); } else g.translate(W - 200 - b.width * q, 1010 - b.height * q); g.drawImage(b, 0, 0, b.width * q, b.height * q); g.restore(); }); });
  g.textAlign = 'left'; g.font = '30px ' + F; g.fillStyle = '#5d6f6b'; g.fillText('Villapalabra, ' + new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }), 180, 1110); g.textAlign = 'right'; g.font = '700 58px ' + S; g.fillStyle = '#1f3a78'; g.fillText('Señora Luz', W - 190, 1096); r(W - 480, 1106, 300, 2, '#5d6f6b');
  return c;
};
Z.urkunde = function (m) {
  const v = V.d(), name0 = v.urkundeName || LX.State.name, fn = () => (v.urkundeName || LX.State.name).slice(0, 40);
  const mal = () => { const i = V.el().querySelector('.z46-urk img'); if (i) i.src = this.urkundeBild(m, fn()).toDataURL('image/png'); };
  V.zeige({ name: 'Urkunde', klasse: 'v46-urk', html: `<div class="panel wide px z46-urkp"><h2>Deine Urkunde</h2><label class="z46-name">Name auf der Urkunde <input type="text" maxlength="40" value="${esc(name0)}" autocomplete="off" spellcheck="false"></label><div class="z46-urk"><img alt="Urkunde: ${m} spanische Wörter"></div></div>`,
    knoepfe: [['drucken', 'Drucken'], ['sichern', 'Als Bild sichern'], ['zu', 'Schließen', true]],
    auf: el => { const f = el.querySelector('input'); f.addEventListener('input', () => { v.urkundeName = f.value.trim(); SP().speichern(); clearTimeout(Z._t); Z._t = setTimeout(mal, 250); }); const los = () => V.sicher('Urkunde', mal); (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 60px Caveat'), document.fonts.load('60px "Jersey 15"')]) : Promise.resolve()).then(los, los); },
    bei: a => { const c = this.urkundeBild(m, fn());
      if (a === 'drucken') { let p = document.getElementById('v46-druck'); if (!p) { p = document.createElement('div'); p.id = 'v46-druck'; document.body.appendChild(p); } const i = new Image(); i.onload = () => { document.body.classList.add('v46-drucken'); const weg = () => document.body.classList.remove('v46-drucken'); window.addEventListener('afterprint', weg, { once: true }); setTimeout(() => { try { window.print(); } catch (e) { weg(); } }, 60); }; i.src = c.toDataURL('image/png'); p.replaceChildren(i); }
      if (a === 'sichern') c.toBlob(b => { const datei = new File([b], 'lexiGO-Urkunde-' + m + '.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [datei] })) { navigator.share({ files: [datei], title: 'lexiGÓ Urkunde' }).catch(() => {}); return; } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = datei.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); });
    } });
};
Z.urkunden = function () { const l = V.d().meilen.slice().sort((a, b) => b - a); V.zeige({ name: T.menuUrk, html: `<div class="panel px"><h2>${T.menuUrk}</h2><p class="sub">Du kennst ${this.gekannt()} Wörter.</p>${l.length ? l.map(m => `<button class="btn" data-v46="u${m}">${m} Wörter</button>`).join('') : `<p>Deine erste Urkunde gibt es bei ${this.stufen()[0]} gekannten Wörtern.</p>`}</div>`, knoepfe: [['zu', 'Schließen', true]], bei: a => { if (a[0] === 'u') { V.zu(); this.urkunde(+a.slice(1)); } } }); };

/* ---------- Wortkarte: Balken des Wortnetzes ---------- */
const UI = LX.UI, sw = UI.showWord; UI.showWord = function (id) {
  const r = sw.apply(this, arguments); V.sicher('Wortkarte', () => { const c = document.getElementById('wcCount'), w = LS().wort(id); if (!c || !w) return; let z = document.getElementById('wcZiel'); if (!z) { z = document.createElement('div'); z.id = 'wcZiel'; z.className = 'z46-wc'; c.after(z); }
    const s = Z.netzStand(w.wortnetz), T1 = s.komplett ? tx(T.komplett, { t: s.n.titel }) : tx(T.wortNetz, { a: s.a, b: s.b, t: s.n.titel }); z.innerHTML = `<span>${esc(T1)}</span>${balken(s.a, s.b, s.komplett ? 'voll' : '')}<em>${esc(Z.netzText(s))}</em>`; z.hidden = false; }); return r; };
const ik = LX.Inventar && LX.Inventar.karte; if (ik) LX.Inventar.karte = function () { const z = document.getElementById('wcZiel'); if (z) z.hidden = true; return ik.apply(this, arguments); };

/* ---------- Nach dem Kampf: XP-Balken und nächstes Ziel ---------- */
const B = LX.Battle;
const vorher = () => { const a = B.ally; B.z46vor = a && a.uid ? MO().werte(a.uid) : null; };
Z.kampfBox = function () {
  const a = B.ally; if (!a || !a.uid || !B.active || B.mode === 'tutorial' || B.mode === 'zaehmen') return; const alt = B.z46vor, w = MO().werte(a.uid); if (!w) return;
  if (alt && alt.uid === a.uid && w.xp > alt.xp && !B.teamKampf) { const v = V.d(), n = w.xp - alt.xp; v.xpSieg = Math.round(((v.xpSieg || n) * 2 + n) / 3); }
  let el = document.getElementById('z46Kampf'); if (!el) { el = document.createElement('div'); el.id = 'z46Kampf'; B.el.act.before(el); }
  const auf = alt && alt.uid === a.uid && w.level > alt.level, von = alt && alt.uid === a.uid && !auf && alt.xpSpanne ? pct(alt.xpIn, alt.xpSpanne) : 0, bis = w.xpNaechst != null ? pct(w.xpIn, w.xpSpanne) : 100;
  const zs = Z.monsterZiele(a.uid), z1 = zs[0], z2 = Z.liste({ ohne: ['level', 'evolevel'] }).filter(z => z !== z1 && (!z1 || z.text !== z1.text))[0];
  el.innerHTML = `<div class="z46-k1"><b>${esc(w.name)} · Lv ${w.level}${auf ? ' <em>Level auf!</em>' : ''}</b><span class="z46-bar xp"><i style="width:${von}%"></i></span>${z1 ? `<span class="z46-kt">${esc(z1.text)}</span>` : ''}</div>${z2 ? Z.zielHtml(z2) : ''}`; el.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => { const i = el.querySelector('.xp i'); if (i) i.style.width = bis + '%'; }));
};
const weg = () => { const el = document.getElementById('z46Kampf'); if (el) { el.hidden = true; el.innerHTML = ''; } };
const op = B.open; B.open = function () { weg(); const r = op.apply(this, arguments); V.sicher('Kampfziel', vorher); return r; };
const lv = B.leave; B.leave = function () { weg(); return lv.apply(this, arguments); };
const ac = B.actions; B.actions = function (l) { const r = ac.apply(this, arguments); if (this.active && this.phase === 'done' && (this.result === 'besiegt' || this.result === 'caught' || l.some(x => x[0] === 'fertig'))) setTimeout(() => { if (this.active && this.phase === 'done' && this.result !== 'niederlage') V.sicher('Kampfziel', () => Z.kampfBox()); }, 60); return r; };
if (LX.Teamkampf) { const wa = LX.Teamkampf.waehle; LX.Teamkampf.waehle = function () { const r = wa.apply(this, arguments); V.sicher('Kampfziel', vorher); return r; }; }

/* ---------- Menü und Auftragsfenster ---------- */
const om = UI.openMenu; UI.openMenu = function () { const r = om.apply(this, arguments); V.sicher('Menü', () => { const p = document.querySelector('#menu .panel'), nach = document.getElementById('menuLv'); if (!p || !nach) return; let el = document.getElementById('z46Menu'); if (!el) { el = document.createElement('div'); el.id = 'z46Menu'; nach.after(el); }
  const zs = Z.liste().slice(0, 2); el.innerHTML = Z.schrittHtml() + (zs.length ? `<div class="z46-liste"><small>${T.ziele}</small>${zs.map(z => Z.zielHtml(z)).join('')}</div>` : '') + `<p class="z46-wz">${esc(tx(T.menuWoerter, { a: Z.gekannt(), b: LX.Sammlung.count(), c: LS().gesamt() }))}</p>`; p.scrollTop = 0; }); return r; };
const lo = LX.Quests.liste_open; LX.Quests.liste_open = function () { const r = lo.apply(this, arguments); V.sicher('Aufträge', () => { this.el.body.insertAdjacentHTML('afterbegin', Z.schrittHtml()); }); return r; };
V.menuKnopf('urkunden46', T.menuUrk, 'dojo', () => Z.urkunden());

/* ---------- Meilensteine prüfen, sobald die Figur frei ist ---------- */
let faellig = false; V.nachAntwort.push((id, ok) => { if (ok) faellig = true; });
V.nachLaden.push(() => { faellig = true; const v = V.d(), k = Z.gekannt(), st = Z.stufen(); if (!v.meilenAb) { v.meilenAb = true; const da = st.filter(m => k >= m); v.meilen = da.slice(0, -1); } });   // alte Spielstände: nur die höchste erreichte Stufe feiern
setInterval(() => { if (faellig && V.frei() && !V.offen) { faellig = false; V.sicher('Meilenstein', () => Z.pruefeMeilen()); } }, 1500);
})();
