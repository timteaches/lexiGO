/* =====================================================================
   lexiGÓ · Aufträge (neu in 1.9, Phase 5b)
   LX.Quests  Quest-System: NPCs mit „!“ geben Aufträge, Status im Spielstand (offen = nicht vorhanden, aktiv, erledigt).
              Sammelquest: Wörter über Gespräche finden, beim Abgeben eine kurze Abfrage (Antworten mit Kontext quest:<id>).
              Monsterquest: einen bestimmten Gegner mit einem bestimmten Begleiter besiegen (oder fangen).
              Belohnung: Fortuna, XP für das Monster und für P/S, ein Gegenstand.
   Inhalte in daten/quests.json, Zahlen in daten/lernlogik.json (quests, spieler.xp.quest), Texte in LX.Content.quest.
   ===================================================================== */
(function () {
const L = () => LX.Lernlogik, SP = () => LX.Spielstand, C = () => LX.Content;
const esc = s => LX.esc(s), tx = (s, x) => LX.Text.with(s, x || {}), $ = id => document.getElementById(id);
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

const Q = LX.Quests = {
  liste: [], idx: {}, offen: false,
  init(raw) { this.liste = (raw && raw.quests) || []; this.idx = {}; this.liste.forEach(q => this.idx[q.id] = q);
    this.alias = (raw && raw.questAlias) || {};   // 1.9.5: alte Quest-ID → neue (Spielstand wird beim Laden angepasst)
    // Datenprüfung: alle Zielwörter, Monster und Gegenstände müssen existieren (Quest ist vollständig im Content)
    this.liste.forEach(q => { (q.ziel.woerter || []).forEach(w => { if (!LX.Lernstoff.wort(w)) console.warn('Quest mit unbekanntem Wort', q.id, w); });
      ['gegner', 'mit'].forEach(k => { if (q.ziel[k] && !LX.Lernstoff.monster(q.ziel[k])) console.warn('Quest mit unbekanntem Monster', q.id, q.ziel[k]); });
      if (q.gegenstand && LX.Gegenstaende && !LX.Gegenstaende.get(q.gegenstand)) console.warn('Quest mit unbekanntem Gegenstand', q.id); }); },
  get(id) { return this.idx[id] || null; },
  d() { const s = SP().daten; s.quests = s.quests || {}; return s.quests; },
  zustand(id) { return this.d()[id] || null; },
  status(id) { const z = this.zustand(id); return z ? z.status : 'offen'; },
  fuerNpc(npcId, ort) { return this.liste.find(q => q.npc === npcId && q.ort === ort) || null; },
  // Fortschritt: { a, b, fertig }
  fortschritt(q) {
    // 2.0: ziel.flags = zusätzliche Merker (z. B. Fundort entdeckt), zählen wie Wörter
    if (q.typ === 'sammel') { const ws = q.ziel.woerter, fl = q.ziel.flags || [], a = ws.filter(w => LX.Sammlung.has(w)).length + fl.filter(f => SP().flag(f)).length, b = ws.length + fl.length; return { a, b, fertig: a >= b }; }
    const z = this.zustand(q.id) || {}, a = Math.min(q.ziel.anzahl || 1, z.fortschritt || 0); return { a, b: q.ziel.anzahl || 1, fertig: a >= (q.ziel.anzahl || 1) };
  },
  // Zeichen über dem Kopf: '!' = Auftrag zu vergeben, '?' = erfüllt und abzugeben, null = nichts
  marker(q) { const st = this.status(q.id); if (st === 'offen') return 'ausruf'; if (st === 'aktiv' && this.fortschritt(q).fertig) return 'frage'; return null; },
  setStatus(q, status, extra) {
    const z = this.d()[q.id] = Object.assign(this.d()[q.id] || {}, { status }, extra || {});
    if (status === 'aktiv' && !z.angenommen) z.angenommen = new Date().toISOString();
    if (status === 'erledigt') z.erledigt = new Date().toISOString();
    SP().vorgang({ typ: 'quest', id: q.id, status }, 'quest:' + q.id); this.updateHud();
  },
  aktive() { return this.liste.filter(q => this.status(q.id) === 'aktiv'); },

  /* ---------- Gespräch mit dem Auftraggeber ---------- */
  sprechen(q, npc, done) {
    const st = this.status(q.id), T = q.texte, f = this.fortschritt(q), name = npc.name, look = npc.look;
    const zeilen = (arr, x) => arr.map(t => ({ name, look, text: tx(t, x) }));
    const ende = () => { if (done) done(); };
    if (st === 'erledigt') { LX.UI.openTalk(zeilen(T.danach), { onClose: ende }); return; }
    if (st === 'offen') {
      const z = zeilen(T.auftrag).concat([{ spieler: true, name: LX.State.name, look: LX.State.figur, geste: 'nicken' }, { name: '', look: null, text: tx(C().quest.angenommen, { titel: q.titel }) }]);
      LX.UI.openTalk(z, { onClose: complete => { if (complete) { this.setStatus(q, 'aktiv'); LX.UI.toast(tx(C().quest.toastNeu, { titel: q.titel }), 3500); if (this.fortschritt(q).fertig) this.meldeFertig(q); } ende(); } });
      return;
    }
    if (!f.fertig) { LX.UI.openTalk(zeilen(T.erinnerung, f), { onClose: ende }); return; }
    LX.UI.openTalk(zeilen(T.abgabe), { onClose: complete => { ende(); if (complete) { if (q.typ === 'sammel') this.abfrage(q, npc); else this.abschluss(q, npc); } } });
  },
  meldeFertig(q) { const z = this.zustand(q.id); if (!z || z.gemeldet) return; z.gemeldet = true; SP().speichern(); LX.UI.toast(tx(C().quest.toastFertig, { titel: q.titel, npc: this.npcName(q) }), 5000); },
  npcName(q) { return (C().quest.npcNamen || {})[q.npc] || ''; },
  // nach jedem neuen Wort und nach Kämpfen: erfüllte Aufträge melden
  pruefe() { this.aktive().forEach(q => { if (this.fortschritt(q).fertig) this.meldeFertig(q); }); this.updateHud(); },
  // Monsterquest: zählt der laufende Kampf? Liefert die Quest-ID oder null
  kampfQuest(gegner, mit) { const q = this.aktive().find(x => x.typ === 'monster' && x.ziel.gegner === gegner && x.ziel.mit === mit && !this.fortschritt(x).fertig); return q ? q.id : null; },
  kampfErfolg(id, result) {
    const q = this.get(id); if (!q || this.status(id) !== 'aktiv') return '';
    if (result === 'caught' && !(L().quests || {}).zaehltGefangen) return '';
    const z = this.zustand(id); z.fortschritt = (z.fortschritt || 0) + 1; SP().speichern();
    if (this.fortschritt(q).fertig) { this.meldeFertig(q); return ' ' + tx(C().quest.kampfFertig, { titel: q.titel, npc: this.npcName(q) }); }
    return '';
  },

  /* ---------- Abfrage (Sammelquest) und Belohnung ---------- */
  init2() {
    if (this.el) return;
    this.el = { root: $('quest'), titel: $('qsTitel'), sub: $('qsSub'), body: $('qsBody'), act: $('qsAct') };
    this.el.root.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]'); if (b && !b.disabled) { this.antwort(+b.dataset.i); return; }
      const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
      const a = e.target.closest('button[data-a]'); if (a) { if (a.dataset.a === 'weiter' && this.weiterFn) { const f = this.weiterFn; this.weiterFn = null; f(); } else if (a.dataset.a === 'zu') this.close(); }
    });
    document.addEventListener('keydown', e => { if (!this.offen) return; if (/^[1-4]$/.test(e.key)) { const b = this.el.body.querySelector(`button[data-i="${+e.key - 1}"]`); if (b && !b.disabled) { e.preventDefault(); this.antwort(+e.key - 1); } }
      else if ((e.key === 'Enter' || e.key === 'e' || e.key === 'E') && this.weiterFn) { e.preventDefault(); const f = this.weiterFn; this.weiterFn = null; f(); } });
  },
  zeigen() { this.init2(); LX.UI.closeTalk(true); this.offen = true; this.el.root.hidden = false; LX.UI.el.hint.hidden = true; },
  close() { if (!this.offen) return; this.offen = false; this.el.root.hidden = true; this.weiterFn = null; if (document.activeElement) document.activeElement.blur(); const sc = LX.Game && LX.Game.active; if (sc && sc.updateQuestIcons) sc.updateQuestIcons(); },
  abfrage(q, npc) {
    this.zeigen(); this.lauf = { q, npc, rest: shuffle(q.ziel.woerter), richtig: 0, n: q.ziel.woerter.length };
    this.el.titel.textContent = q.titel; this.frage();
  },
  frage() {
    const R = this.lauf, T = C().quest, w = LX.Lernstoff.wort(R.rest[0]), n = (L().quests || {}).abfrageAntworten || 4;
    const pool = LX.Lernstoff.woerterImNetz(w.wortnetz).concat(LX.Lernstoff.raw.woerter), seen = new Set([w.de]), dist = [];
    shuffle(pool).forEach(x => { if (dist.length < n - 1 && x.id !== w.id && !seen.has(x.de)) { seen.add(x.de); dist.push(x); } });
    this.opts = shuffle([w].concat(dist)); this.cur = w;
    this.el.sub.textContent = tx(T.abfrageSub, { a: R.richtig, b: R.n });
    this.el.body.innerHTML = `<div class="bt-q"><div><small>${esc(T.abfrageFrage)}</small><b lang="es">${esc(w.es)}</b></div>${LX.Speech.ok ? `<button class="speak" data-say="${esc(w.es)}" aria-label="Aussprache">${LX.UI.speakerSvg}</button>` : ''}</div>
      <div class="ansgrid">${this.opts.map((o, i) => `<button class="ans" data-i="${i}" data-n="${i + 1}">${esc(o.de)}</button>`).join('')}</div><p class="dj-fb"></p>`;
    this.el.act.innerHTML = ''; LX.Speech.speak(w.es);
  },
  antwort(i) {
    const R = this.lauf, w = this.cur, ok = this.opts[i].id === w.id, T = C().quest; if (!R) return;
    this.el.body.querySelectorAll('.ans').forEach((b, j) => { b.disabled = true; if (this.opts[j].id === w.id) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    SP().antwort(w.id, ok, 'es_de', 'quest:' + R.q.id);                 // Antwortdaten (Grundregel 7)
    R.rest.shift(); if (ok) R.richtig++; else R.rest.push(w.id);        // falsche Wörter kommen am Ende noch einmal
    const fb = this.el.body.querySelector('.dj-fb'); fb.className = 'dj-fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = LX.richText(ok ? T.richtig : tx(T.falsch, { antwort: '[[' + w.es + ']] = ' + w.de }) + (w.hinweis ? ' ' + LX.esc(w.hinweis) : ''));
    this.weiterFn = () => { if (R.rest.length) this.frage(); else this.abschluss(R.q, R.npc); };
    this.el.act.innerHTML = `<button class="btn primary" data-a="weiter">${esc(T.weiter)}</button>`;
    if (ok) setTimeout(() => { if (this.weiterFn && this.lauf === R) { const f = this.weiterFn; this.weiterFn = null; f(); } }, 1000);
  },
  // Belohnung: Fortuna, Monster-XP, Spieler-XP, Gegenstand; Abschluss als Vorgang mit Kontext quest:<id>
  belohnen(q) {
    const B = ((L().quests || {}).belohnung || {})[q.typ] || {}, k = 'quest:' + q.id, out = {};
    out.fortuna = SP().fortunaPlus(B.fortuna || 0, 'quest', k);
    const ex = q.typ === 'monster' ? (SP().team().filter(e => e.art === q.ziel.mit).sort((a, b) => b.xp - a.xp)[0]) : SP().begleiter();
    if (ex && B.xpMonster) { const r = LX.Monster.xpGeben(ex.uid, B.xpMonster); out.monster = { name: LX.Lernstoff.monster(ex.art).name, n: B.xpMonster, level: r && r.neu > r.alt ? r.neu : null }; }
    const px = ((LX.Spieler.cfg().xp || {}).quest || {})[q.typ] || 0, rs = LX.Spieler.xpGeben(px, 'quest', k); if (rs) out.spieler = { n: px, level: rs.neu > rs.alt ? rs.neu : null };
    if (q.gegenstand && LX.Inventar) { LX.Inventar.dazu(q.gegenstand, 1); out.item = LX.Gegenstaende.get(q.gegenstand); }
    this.setStatus(q, 'erledigt'); return out;
  },
  abschluss(q, npc) {
    if (this.status(q.id) !== 'aktiv') return; const T = C().quest, r = this.belohnen(q); this.zeigen(); this.lauf = null;
    this.el.titel.textContent = q.titel; this.el.sub.textContent = T.erledigt;
    const li = [];
    if (r.fortuna) li.push(tx(T.lohnFortuna, { n: r.fortuna }));
    if (r.monster) li.push(tx(T.lohnMonster, { n: r.monster.n, monster: r.monster.name }) + (r.monster.level ? ' ' + tx(T.lohnLevel, { name: r.monster.name, n: r.monster.level }) : ''));
    if (r.spieler) li.push(tx(T.lohnSpieler, { n: r.spieler.n }) + (r.spieler.level ? ' ' + tx(T.lohnLevel, { name: LX.State.name, n: r.spieler.level }) : ''));
    this.el.body.innerHTML = `<div class="qs-lohn"><div class="qs-stern">★</div><ul class="dj-sum">${li.map(l => `<li>${LX.richText(l)}</li>`).join('')}</ul>
      ${r.item ? `<div class="qs-item"><small>${esc(T.lohnItem)}</small><b lang="es">${esc(r.item.es)}</b><span>${esc(r.item.de)}</span>${LX.Speech.ok ? `<button class="speak" data-say="${esc(r.item.es)}" aria-label="Aussprache">${LX.UI.speakerSvg}</button>` : ''}</div>` : ''}</div>`;
    this.el.act.innerHTML = `<button class="btn primary" data-a="zu">${esc(T.weiter)}</button>`;
    if (r.item) LX.Speech.speak(r.item.es);
    if (LX.Evo) setTimeout(() => LX.Evo.hinweis(), 600);
  },

  /* ---------- Anzeige: Kopfzeile (aktive Aufträge) und Fenster „Aufträge“ ---------- */
  updateHud() {
    const e = $('qTrack'); if (!e || !SP().daten) return; const T = C().quest, akt = this.aktive();
    e.hidden = !akt.length || LX.UI.screen !== 'game';
    e.innerHTML = akt.slice(0, 2).map(q => { const f = this.fortschritt(q); return `<div class="qt${f.fertig ? ' fertig' : ''}"><i>${f.fertig ? '?' : '!'}</i>${esc(q.kurz)} <b>${f.fertig ? esc(T.zurueck) : f.a + '/' + f.b}</b></div>`; }).join('') + (akt.length > 2 ? `<div class="qt mehr">${esc(tx(T.mehr, { n: akt.length - 2 }))}</div>` : '');
  },
  liste_open() {
    this.init2(); this.zeigen(); this.lauf = null; const T = C().quest;
    this.el.titel.textContent = T.titel; const vergeben = this.liste.filter(q => this.status(q.id) !== 'offen').sort((a, b) => (this.status(a.id) === 'erledigt') - (this.status(b.id) === 'erledigt'));   // 3.2: laufende zuerst
    this.el.sub.textContent = tx(T.sub, { a: this.liste.filter(q => this.status(q.id) === 'erledigt').length, b: this.liste.length });
    const zeile = q => { const st = this.status(q.id), f = this.fortschritt(q);
      const chip = st === 'erledigt' ? T.chipErledigt : f.fertig ? tx(T.chipAbgeben, { npc: this.npcName(q) }) : f.a + ' / ' + f.b;
      return `<div class="qs-row ${st}${st === 'aktiv' && f.fertig ? ' fertig' : ''}"><div><b>${esc(q.titel)}</b><small>${esc(q.kurz)} · ${esc(T.typ[q.typ])} · ${esc(this.npcName(q))}</small></div><span class="qs-chip">${esc(chip)}</span></div>`; };
    this.el.body.innerHTML = (vergeben.length ? vergeben.map(zeile).join('') : `<p class="dj-info">${esc(T.keine)}</p>`) + (vergeben.length < this.liste.length ? `<p class="wsoon">${esc(tx(T.weitere, { n: this.liste.length - vergeben.length }))}</p>` : '');
    this.el.act.innerHTML = `<button class="btn primary" data-a="zu">${esc(C().inventar.schliessen)}</button>`;
  }
};
})();
