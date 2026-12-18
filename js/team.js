/* =====================================================================
   lexiGÓ 2.5 – LX.Team: aktives Team (bis zu 3 Monster) und „Team verwalten“
   Speicherstand (nur additiv): daten.aktivTeam = [uid, …] (höchstens 3), Platz 1 = Begleiter (daten.begleiter bleibt gleich).
   Freigeschaltet durch die Passierschein-Szene in Unidad 2 (flags.teamkampfFrei). Vorher gibt es weder Teamkämpfe noch die Verwaltung.
   Texte: LX.Content.team (Standard unten), Zahlen: lernlogik.teamkampf.
   ===================================================================== */
(function () {
const LX = window.LX = window.LX || {};
const SP = () => LX.Spielstand, MO = () => LX.Monster, esc = s => LX.esc(String(s == null ? '' : s));
const tx = (s, o) => LX.Text.with(s || '', o || {});
const STD = {
  titel: 'Team verwalten',
  sub: 'Bis zu drei Monster kommen in Teamkämpfe mit. Platz 1 ist dein Begleiter und kämpft zuerst.',
  slotLeer: 'Platz frei', slotLeerHilfe: 'Tippe unten ein Monster an.',
  ersetzen: 'Tippe unten ein Monster an – es ersetzt Platz {n}.',
  liste: 'Deine Monster', imTeam: 'Platz {n}', erschoepft: 'erschöpft', fertig: 'Fertig',
  links: 'Nach vorn', rechts: 'Nach hinten', raus: 'Aus dem Team nehmen',
  voll: '{neu} ersetzt {alt} auf Platz {n}.', dazu: '{neu} ist jetzt im Team.', weg: '{alt} ist nicht mehr im Team.',
  mindestens: 'Ein Monster muss im Team bleiben.',
  frei: 'Teamkämpfe freigeschaltet! Im Menü findest du jetzt „Team verwalten“.'
};
const T = () => Object.assign({}, STD, (LX.Content && LX.Content.team) || {});
const bildCache = {};
function portrait(art, stufe, uid) {
  const sh = LX.Shiny ? (LX.Shiny.kE && uid ? LX.Shiny.kE(uid) : LX.Shiny.k(art)) : false, k = art + '/' + stufe + (sh || ''); if (bildCache[k])   /* 4.6: Shiny-Farben */ return bildCache[k];
  try { const c = LX.Art.monsterBild(art, stufe, 0, false, sh); return (bildCache[k] = c.toDataURL()); } catch (e) { return ''; }
}

const TM = LX.Team = {
  MAX: 3, offen: false, auswahl: null,
  cfg() { return (LX.Lernlogik && LX.Lernlogik.teamkampf) || {}; },
  frei() { const S = SP(); return !!(S && S.daten && S.flag('teamkampfFrei')); },
  aktiv() {
    const d = SP() && SP().daten; if (!d) return [];
    const ok = (d.aktivTeam || []).filter((u, i, a) => SP().eintrag(u) && a.indexOf(u) === i).slice(0, this.MAX);
    if (ok.length !== (d.aktivTeam || []).length) d.aktivTeam = ok;
    return ok.slice();
  },
  eintraege() { return this.aktiv().map(u => SP().eintrag(u)).filter(Boolean); },
  bereit() { return this.aktiv().filter(u => MO().kampfbereit(u)); },
  setAktiv(list) {
    const d = SP().daten; const neu = list.filter((u, i, a) => u && SP().eintrag(u) && a.indexOf(u) === i).slice(0, this.MAX);
    d.aktivTeam = neu; if (neu[0] && d.begleiter !== neu[0]) d.begleiter = neu[0];
    SP().speichern(); this.nachAenderung();
  },
  nachAenderung() { try { const sc = LX.Game && LX.Game.active; if (sc && sc.refreshBuddy) sc.refreshBuddy(); if (LX.UI && LX.UI.updateSpieler) LX.UI.updateSpieler(); } catch (e) {} },
  // Begleiter (Monsterbuch) wird Platz 1; ist das Team voll, fällt der letzte Platz weg
  nachBegleiter(uid) {
    if (!this.frei() || !uid) return; const a = this.aktiv().filter(u => u !== uid); a.unshift(uid);
    const d = SP().daten; d.aktivTeam = a.slice(0, this.MAX); SP().speichern();
  },
  // Erstes Team: Begleiter, dann die stärksten kampfbereiten Monster
  auffuellen() {
    const d = SP().daten; if (this.aktiv().length) return;
    const b = SP().begleiter(), alle = MO().team().filter(Boolean).sort((x, y) => (y.lp > 0) - (x.lp > 0) || y.level - x.level || y.xp - x.xp);
    const list = (b ? [b.uid] : []).concat(alle.map(w => w.uid).filter(u => !b || u !== b.uid));
    d.aktivTeam = list.slice(0, this.MAX); SP().speichern();
  },
  freischalten() {
    if (this.frei()) return false;
    SP().setFlag('teamkampfFrei', true); this.auffuellen(); return true;
  },

  /* ---------- Oberfläche ---------- */
  baue() {
    if (this.el) return;
    const T0 = T(), root = document.createElement('div');
    root.className = 'tm-ov'; root.id = 'teamOv'; root.hidden = true;
    root.innerHTML = `<div class="tm" role="dialog" aria-label="${esc(T0.titel)}">
      <header class="tm-kopf"><span class="tm-ic" aria-hidden="true"></span><h2>${esc(T0.titel)}</h2><button class="tm-x" data-tm="zu" aria-label="Schließen">✕</button></header>
      <p class="tm-sub">${esc(T0.sub)}</p>
      <div class="tm-slots"></div>
      <p class="tm-hinweis" aria-live="polite"></p>
      <h3 class="tm-h3">${esc(T0.liste)}</h3>
      <div class="tm-liste"></div>
      <footer class="tm-fuss"><button class="btn primary" data-tm="zu">${esc(T0.fertig)}</button></footer></div>`;
    document.body.appendChild(root);
    const ic = document.querySelector('#monBtn svg'); if (ic) root.querySelector('.tm-ic').appendChild(ic.cloneNode(true));
    this.el = { root, slots: root.querySelector('.tm-slots'), liste: root.querySelector('.tm-liste'), hinweis: root.querySelector('.tm-hinweis') };
    root.addEventListener('click', e => {
      if (e.target === root) { this.close(); return; }
      const b = e.target.closest('[data-tm]'); if (!b || b.disabled) return;
      const a = b.dataset.tm, uid = b.dataset.uid, i = +b.dataset.i;
      if (a === 'zu') this.close();
      else if (a === 'slot') { this.auswahl = this.auswahl === i ? null : i; this.render(); }
      else if (a === 'links' || a === 'rechts') this.verschiebe(i, a === 'links' ? -1 : 1);
      else if (a === 'raus') this.raus(i);
      else if (a === 'mon') this.tippeMonster(uid);
    });
  },
  open() {
    if (!this.frei()) return; this.baue(); this.auffuellen();
    this.offen = true; this.auswahl = null; this.el.hinweis.textContent = ''; this.el.root.hidden = false;
    if (LX.UI && LX.UI.el) LX.UI.el.hint.hidden = true; this.render();
    const f = this.el.root.querySelector('.tm-x'); if (f && !(LX.UI && LX.UI.isTouch)) f.focus({ preventScroll: true });
  },
  close() { if (!this.offen) return; this.offen = false; this.el.root.hidden = true; if (document.activeElement) document.activeElement.blur(); this.nachAenderung(); },
  meld(t) { if (this.el) this.el.hinweis.textContent = t; },
  verschiebe(i, d) { const a = this.aktiv(), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; this.setAktiv(a); this.auswahl = null; this.render(); },
  raus(i) {
    const a = this.aktiv(); if (a.length <= 1) { this.meld(T().mindestens); return; }
    const w = MO().werte(a[i]); a.splice(i, 1); this.setAktiv(a); this.auswahl = null; this.meld(tx(T().weg, { alt: w ? w.name : '' })); this.render();
  },
  tippeMonster(uid) {
    const a = this.aktiv(), i = a.indexOf(uid), w = MO().werte(uid); if (!w) return;
    if (i >= 0) { this.raus(i); return; }
    if (this.auswahl != null && this.auswahl < a.length) {
      const alt = MO().werte(a[this.auswahl]); a[this.auswahl] = uid; this.setAktiv(a);
      this.meld(tx(T().voll, { neu: w.name, alt: alt ? alt.name : '', n: this.auswahl + 1 })); this.auswahl = null;
    } else if (a.length < this.MAX) { a.push(uid); this.setAktiv(a); this.meld(tx(T().dazu, { neu: w.name })); }
    else { const n = this.MAX - 1, alt = MO().werte(a[n]); a[n] = uid; this.setAktiv(a); this.meld(tx(T().voll, { neu: w.name, alt: alt ? alt.name : '', n: n + 1 })); }
    this.render();
  },
  lpBalken(w) { const p = Math.max(0, Math.min(100, Math.round(w.lp / w.lpMax * 100))); return `<span class="tm-lp"><b style="width:${p}%" class="${p < 20 ? 'low' : p < 50 ? 'mid' : ''}"></b></span>`; },
  render() {
    if (!this.offen) return; const T0 = T(), a = this.aktiv();
    let h = '';
    for (let i = 0; i < this.MAX; i++) {
      const uid = a[i], w = uid && MO().werte(uid), sel = this.auswahl === i ? ' sel' : '';
      if (!w) { h += `<div class="tm-slot leer${sel}"><i class="tm-nr">${i + 1}</i><b>${esc(T0.slotLeer)}</b><small>${esc(T0.slotLeerHilfe)}</small></div>`; continue; }
      const ko = w.lp <= 0;
      h += `<div class="tm-slot${sel}${ko ? ' ko' : ''}"><button class="tm-wahl" data-tm="slot" data-i="${i}" aria-pressed="${this.auswahl === i}" aria-label="Platz ${i + 1}: ${esc(w.name)}">
          <i class="tm-nr">${i + 1}</i><img alt="" src="${portrait(w.art, w.stufe, w.uid)}"><b>${esc(w.name)}${LX.Shiny && LX.Shiny.kE && LX.Shiny.kE(w.uid) ? ' <span class="s491-st">✦</span>' : ''}</b><small>Lv ${w.level} · Stufe ${w.stufe}${ko ? ' · ' + esc(T0.erschoepft) : ''}</small>${this.lpBalken(w)}</button>
        <div class="tm-knoepfe"><button data-tm="links" data-i="${i}" aria-label="${esc(T0.links)}"${i === 0 ? ' disabled' : ''}>◀</button><button data-tm="raus" data-i="${i}" aria-label="${esc(T0.raus)}"${a.length <= 1 ? ' disabled' : ''}>✕</button><button data-tm="rechts" data-i="${i}" aria-label="${esc(T0.rechts)}"${i >= a.length - 1 ? ' disabled' : ''}>▶</button></div></div>`;
    }
    this.el.slots.innerHTML = h;
    if (this.auswahl != null && a[this.auswahl] && !this.el.hinweis.textContent) this.meld(tx(T0.ersetzen, { n: this.auswahl + 1 }));
    const alle = MO().team().filter(Boolean).sort((x, y) => y.level - x.level || x.name.localeCompare(y.name));
    this.el.liste.innerHTML = alle.map(w => {
      const i = a.indexOf(w.uid), ko = w.lp <= 0;
      return `<button class="tm-mon${i >= 0 ? ' drin' : ''}${ko ? ' ko' : ''}" data-tm="mon" data-uid="${esc(w.uid)}" aria-pressed="${i >= 0}">
        <img alt="" src="${portrait(w.art, w.stufe, w.uid)}"><span class="tm-mt"><b>${esc(w.name)}${LX.Shiny && LX.Shiny.kE && LX.Shiny.kE(w.uid) ? ' <span class="s491-st">✦</span>' : ''}</b><small>Lv ${w.level} · Stufe ${w.stufe}</small>${this.lpBalken(w)}</span>
        ${i >= 0 ? `<em class="tm-tag">${esc(tx(T0.imTeam, { n: i + 1 }))}</em>` : ko ? `<em class="tm-tag ko">${esc(T0.erschoepft)}</em>` : ''}</button>`;
    }).join('');
  }
};
})();
