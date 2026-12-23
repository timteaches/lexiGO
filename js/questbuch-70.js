/* =====================================================================
   lexiGÓ 7.0 – Auftragsbuch (LX.Questbuch70), ersetzt das alte Fenster „Aufträge“
   Links die Liste (läuft, zu entdecken, erledigt), rechts die Seite des Auftrags: Was ist zu tun, Checkliste, Tipps in drei Stufen mit
   „Auf der Karte zeigen“, und „Nachlesen“: alles, was die Leute dazu gesagt haben, auch aus den Aufträgen davor (roter Faden).
   Antippen der Auftragszeile oben links öffnet das Buch direkt beim Auftrag. Schalter: #aus-questbuch70
   ===================================================================== */
(function () {
'use strict';
const V70 = LX.V70, V60 = LX.V60, V50 = LX.V50, V = LX.V46, Q = LX.Quests, H = LX.Hinweise70, SP = () => LX.Spielstand; if (!V70 || !Q || !H || V70.aus('questbuch70')) return;
const esc = V60.esc, tx = (s, o) => LX.Text.with(s, o || {}), rich = (s, o) => LX.richText(tx(s, o)), sicher = V70.sicher, war = o => !!V60.d().orte[o];
const gruppe = q => { const s = Q.status(q.id); return s === 'aktiv' ? 'aktiv' : s === 'erledigt' ? 'fertig' : (!Q.gesperrt || !Q.gesperrt(q)) && war(q.ort) ? 'neu' : null; };
// Kette: alle Aufträge, die zu diesem geführt haben
const kette = q => { const o = [], war2 = new Set(); (function f(x) { if (!x || war2.has(x.id)) return; war2.add(x.id); (x.voraus || []).forEach(v => f(Q.get(v))); o.push(x); })(q); return o; };
const folge = q => { const k = kette(q); let n = q; for (let i = 0; i < 12; i++) { const x = Q.liste.find(y => (y.voraus || []).includes(n.id)); if (!x || k.includes(x)) break; k.push(x); n = x; } return k; };
let wahl = null, seite = false, offenLesen = false;

function liste() {
  const G = { aktiv: [], neu: [], fertig: [] }; Q.liste.forEach(q => { const g = gruppe(q); if (g) G[g].push(q); });
  const z = q => { const f = Q.fortschritt(q), g = gruppe(q), n = H.npc(q.npc); return `<button type="button" class="qb-z ${g}${g === 'aktiv' && f.fertig ? ' ab' : ''}${wahl === q.id ? ' an' : ''}" data-v46="q:${q.id}"><i>${g === 'fertig' ? '✓' : g === 'neu' ? '!' : f.fertig ? '?' : '●'}</i><span><b>${esc(g === 'neu' ? (n ? n.name : Q.npcName(q)) + ' braucht Hilfe' : tx(q.titel))}</b><small>${g === 'aktiv' ? (f.fertig ? 'Zurück zu ' + esc(n ? n.name : Q.npcName(q)) : `${f.a} von ${f.b}`) : esc((V60.ORTE[q.ort] || [''])[0])}</small></span>${g === 'aktiv' ? `<em><u style="width:${Math.round(f.a / Math.max(1, f.b) * 100)}%"></u></em>` : ''}</button>`; };
  const t = (n, l) => l.length ? `<h3>${n}<span>${l.length}</span></h3>${l.map(z).join('')}` : ''; const versteckt = Q.liste.length - G.aktiv.length - G.neu.length - G.fertig.length;
  return (G.aktiv.length ? '' : '<p class="qb-leer">Gerade läuft kein Auftrag. Sprich Leute mit „!“ über dem Kopf an.</p>') + t('Läuft gerade', G.aktiv) + t('Zu entdecken', G.neu) + t('Erledigt', G.fertig) + (versteckt ? `<p class="qb-rest">Noch ${versteckt} ${versteckt === 1 ? 'Auftrag wartet' : 'Aufträge warten'} irgendwo auf dich.</p>` : '');
}
function checkliste(q) {
  const z = Q.zustand(q.id) || {}, L = [], T = q.ziel;
  (T.npcs || []).forEach(n => { const p = H.npc(n); L.push([(z.besucht || []).includes(n), 'Mit ' + esc(p ? p.name : n) + ' sprechen']); });
  (T.woerter || []).forEach(w => { const W = LX.Lernstoff.wort(w), h = LX.Sammlung.has(w); L.push([h, h ? `<b lang="es">${esc(W.es)}</b> = ${esc(W.de)}` : `¿…? = ${esc(W.de)}`]); });
  (T.flags || []).forEach((f, i) => L.push([SP().flag(f), H.FUND && H.FUND[f] && H.FUND[f][3] ? esc(H.FUND[f][3]) : SP().flag(f) ? 'Fund ' + (i + 1) + ' gesichert' : 'Fund ' + (i + 1) + ' fehlt noch']));
  if (T.gegner) { const m = LX.Lernstoff.monster(T.gegner), bg = SP().begleiter(); if (T.mit) L.push([!!bg && bg.art === T.mit, LX.Lernstoff.monster(T.mit).name + ' ist dein Begleiter']); L.push([Q.fortschritt(q).fertig, m.name + (q.typ === 'begegnung' ? ' fangen' : q.typ === 'jagd' ? ' besiegen oder fangen' : ' besiegen')]); }
  return `<ul class="qb-check">${L.map(([a, t]) => `<li class="${a ? 'ok' : ''}"><i></i><span>${t}</span></li>`).join('')}</ul>`;
}
function stand(q, S) { const t = V70.d().tipp, x = t[q.id]; return x && x.k === S.k ? x.n : 0; }
function lesen(q) {
  const f = Q.fortschritt(q), sp = (p, l, o) => l.map(s => `<p>${p ? `<b>${esc(p)}:</b> ` : ''}${rich(s, o)}</p>`).join(''), nm = x => { const n = H.npc(x.npc); return n ? n.name : Q.npcName(x); };
  let h = ''; kette(q).filter(x => x !== q && Q.status(x.id) === 'erledigt').forEach(x => { h += `<details><summary>${esc(tx(x.titel))}</summary>${sp(nm(x), x.texte.auftrag)}${sp(nm(x), x.texte.abgabe)}</details>`; });
  const z = Q.zustand(q.id) || {}; let e = sp(nm(q), q.texte.auftrag); (z.besucht || []).forEach(n => { const p = H.npc(n); e += sp(p ? p.name : '', (q.texte.besuch || {})[n] || []); }); if (Q.status(q.id) === 'aktiv' && !f.fertig) e += sp(nm(q), q.texte.erinnerung || [], f); if (Q.status(q.id) === 'erledigt') e += sp(nm(q), q.texte.abgabe || []);
  return (h ? `<small class="qb-vor">Was vorher geschah</small>${h}` : '') + `<div class="qb-text">${e}</div>`;
}
function blatt() {
  const q = Q.get(wahl); if (!q) return '<p class="qb-leer">Wähle links einen Auftrag.</p>'; const g = gruppe(q), n = H.npc(q.npc) || { name: Q.npcName(q) }, S = g === 'fertig' ? null : sicher('Schritt', () => H.schritt(q), null), t = S ? stand(q, S) : 0, k = folge(q), T = (LX.Content.quest || {}).typ || {};
  return `<div class="qb-kopf"><canvas width="16" height="16" data-look="${esc(n.look || '')}"></canvas><div><h2>${esc(g === 'neu' ? n.name + ' braucht Hilfe' : tx(q.titel))}</h2><small>${esc(n.name)} · ${esc((V60.ORTE[q.ort] || [''])[0])}${T[q.typ] ? ' · ' + esc(T[q.typ]) : ''}</small></div></div>
    ${k.length > 1 && g !== 'neu' ? `<div class="qb-kette" aria-label="Auftrag ${k.indexOf(q) + 1} von ${k.length}">${k.map(x => `<i class="${Q.status(x.id) === 'erledigt' ? 'ok' : x === q ? 'jetzt' : ''}"></i>`).join('')}<small>Teil ${k.indexOf(q) + 1} von ${k.length}</small></div>` : ''}
    ${g === 'neu' ? '<p class="qb-was">Sprich die Person an, dann erfährst du, worum es geht.</p>' : `<p class="qb-was">${rich(q.kurz)}</p>${checkliste(q)}`}
    ${S ? `<div class="qb-tipp"><b>Nächster Schritt</b><p>${esc(S.titel)}</p>${S.tipps.slice(0, t).map((x, i) => `<div class="qb-t t${i + 1}"><i>${i + 1}</i><span>${rich(x)}</span></div>`).join('')}<div class="qb-kn">${t < 3 ? `<button type="button" class="btn" data-v46="tipp">${['Kleiner Tipp', 'Noch ein Tipp: Wo?', 'Lösung zeigen'][t]}</button>` : ''}${t >= 2 && S.ort && LX.Karte70 ? '<button type="button" class="btn primary" data-v46="karte">Auf der Karte zeigen</button>' : ''}</div></div>` : ''}
    ${g !== 'neu' ? `<button type="button" class="btn qb-auf" data-v46="lesen" aria-expanded="${offenLesen}">${offenLesen ? 'Zuklappen' : 'Gespräche nachlesen'}</button>${offenLesen ? `<div class="qb-lesen">${lesen(q)}</div>` : ''}` : ''}`;
}
const B = LX.Questbuch70 = {
  auf(id) {
    const L = Q.liste.filter(gruppe), a = L.find(q => gruppe(q) === 'aktiv'); wahl = id || (a ? a.id : (L.find(q => gruppe(q) === 'neu') || L[0] || {}).id) || null; seite = !!id; offenLesen = false;
    const nur = s => { const el = V.el(); el.querySelector('.qb').classList.toggle('blatt', seite); el.querySelector('.qb-l').innerHTML = liste(); const b = el.querySelector('.qb-r'), o = b.scrollTop; b.innerHTML = `<button type="button" class="btn qb-zur" data-v46="zurliste">‹ Alle Aufträge</button>` + blatt(); b.scrollTop = s ? 0 : o; b.querySelectorAll('canvas[data-look]').forEach(c => sicher('Porträt', () => { const A = LX.Art, k = c.dataset.look; if (!k) return; if (A.LOOKS && !A.LOOKS[k] && A.U2_LOOKS && A.U2_LOOKS[k]) A.LOOKS[k] = A.U2_LOOKS[k]; A.portrait(c, k); })); };
    V50.fenster({ name: 'Aufträge', klasse: 'f60-ov qb-ov', html: '<div class="r60 qb"><div class="qb-l"></div><div class="qb-r"></div></div>', knoepfe: [['zu', 'Schließen', true]], auf: () => nur(true),
      bei: a => {
        if (a.startsWith('q:')) { wahl = a.slice(2); seite = true; offenLesen = false; V50.klang('klick'); nur(true); } else if (a === 'zurliste') { seite = false; nur(true); }
        else if (a === 'lesen') { offenLesen = !offenLesen; V50.klang('klick'); nur(); if (offenLesen) setTimeout(() => { const t = V.el().querySelector('.qb-lesen'); if (t) t.scrollIntoView({ block: 'start', behavior: V60.ruhig() ? 'auto' : 'smooth' }); }, 30); }
        else if (a === 'tipp') { const q = Q.get(wahl), S = H.schritt(q); V70.d().tipp[q.id] = { k: S.k, n: Math.min(3, stand(q, S) + 1) }; SP().speichern(); V50.klang('klick'); nur(); }
        else if (a === 'karte') { const S = H.schritt(Q.get(wahl)); V.zu(); setTimeout(() => LX.Karte70.markiere(S.ort), 90); }
      } });
  }
};
Q.liste_open = function () { B.auf(); };
/* Auftragszeile oben links antippen */
const uh = Q.updateHud; Q.updateHud = function () { const r = uh.apply(this, arguments); sicher('Auftragszeile', () => { const e = document.getElementById('qTrack'); if (!e) return; const a = this.aktive(); [...e.querySelectorAll('.qt')].forEach((z, i) => { z.dataset.q = a[i] && i < 2 ? a[i].id : ''; }); }); return r; };
{ const e = document.getElementById('qTrack'); if (e) e.addEventListener('click', ev => { const z = ev.target.closest('.qt'); if (!z || LX.UI.isBlocking()) return; B.auf(z.dataset.q || undefined); }); }
})();
