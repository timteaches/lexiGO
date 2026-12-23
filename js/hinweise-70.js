/* =====================================================================
   lexiGÓ 7.0 – Wo steckt was? (LX.Hinweise70)
   Baut aus den Inhalten ein Verzeichnis: Welches Wort hört man wo und von wem, wo steht welche Person, wo lebt welches Monster,
   wo liegt welcher Quest-Fund. Daraus entsteht für jeden Auftrag der nächste offene Schritt mit drei Tipps, vom kleinen Wink bis zum Ort.
   Eigene Texte (statt der automatischen) stehen in FUND und WINK.
   ===================================================================== */
(function () {
'use strict';
const V70 = LX.V70, V60 = LX.V60, C = LX.Content; if (!V70 || !C) return;
const Q = () => LX.Quests, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, tx = s => LX.Text.with(s, {});
/* Fundstücke: Merker → [Ort, Wink, genauer Fundort] */
const FUND = {
  u2_revistas: ['casa_habitacion', 'Alle sagen, wo die Zeitschriften nicht sind. Was bleibt in Tomis Zimmer übrig? Denk an [[debajo de]].', 'Sie liegen unter dem Bett in [[la habitación]]: [[debajo de la cama]].'],
  u2_karte1: ['casa_cocina', '„Kalt“, sagt Fermín. Was ist kalt und brummt den ganzen Tag? Das Stück liegt [[encima de]].', 'Untersuche den Kühlschrank in der Küche: [[la nevera]].'],
  u2_karte2: ['casa_bano', '„Schmutzig“, sagt Fermín. Wo landet Schmutziges, bevor es gewaschen wird? Das Stück liegt [[debajo de]].', 'Schau im Bad bei der Wäsche nach.'],
  u2_karte3: ['casa_salon', '„Weich“, sagt Fermín. Wo sitzt man weich? Das Stück liegt [[detrás de]].', 'Schau im Wohnzimmer hinter dem Sofa nach: [[detrás del sofá]].'],
  u3_uhr_bahnhof: ['u3_pueblo', 'Wo Züge fahren, hängt immer eine Uhr.', 'Die Bahnhofsuhr steht auf einem Eisenpfosten am Bahnhof von Campolindo.'],
  u3_uhr_kirche: ['u3_pueblo', 'Diese Uhr sieht man im ganzen Dorf. Schau nach oben.', 'Es ist die Uhr am Kirchturm von Campolindo.'],
  u3_uhr_standuhr: ['u3_casa', 'Eine große alte Uhr, dort, wo Abuela kocht.', 'Die Standuhr steht in der Wohnküche der Großeltern.'],
  u3_uhr_wecker: ['u3_cuarto', 'Diese Uhr klingelt morgens am Bett.', 'Der Wecker steht im Gästezimmer der Granja, bei {zw}s Bett.'],
  u3_spur_caballo: ['u3_granja', 'Lucero hat etwas bei seinem Sattel.', 'Untersuche den Sattel mit der kleinen Tasche bei den Pferden.'],
  u3_spur_gallina: ['u3_granja', 'Die Hühner sitzen auf etwas, das kein Ei ist.', 'Schau in die Nester am Hühnerstall.'],
  u3_spur_conejo: ['u3_granja', 'Bei den Kaninchen steckt etwas im Heu.', 'Untersuche den Kaninchenstall auf dem Hof.'],
  u3_spur_conejillo: ['u3_granja', 'Chispa ist winzig, aber sie bewacht etwas.', 'Schau beim Meerschweinchen Chispa nach, gleich neben den Kaninchen.'],
  u48_zeuge_vaca: ['u3_granja', 'Die Tiere waren in der Nacht wach. Wer kaut den ganzen Tag und sieht alles?', 'Sprich mit der Kuh auf der Granja.'],
  u48_zeuge_cerdo: ['u3_granja', 'Wer liegt gern im Matsch und hört dabei gut zu?', 'Sprich mit dem Schwein auf der Granja.'],
  u48_zeuge_burro: ['u3_granero', 'Lange Ohren hören viel, auch in der Scheune.', 'Sprich mit dem Esel in der Scheune.'],
  u48_zeuge_buho: ['u3_granero', 'Wer ist nachts wach und sitzt ganz oben?', 'Sprich mit der Eule auf dem Balken in der Scheune.'],
  u3_spur_gatito: ['u3_casa', 'Eine Spur ist nicht draußen. Wo ist es warm für kleine Katzen?', 'Pelusas Kätzchen liegen in der Wohnküche der Großeltern.']
};
/* Begegnungen und besondere Monster: [Ort, Wink, genau] */
const WINK = {
  q_prepositum: ['casa_terraza', '„[[Aquí, siempre, en mi lugar favorito.]]“ Fermíns Großvater war am liebsten ganz oben im Haus.', 'Geh auf die Dachterrasse, ganz nach hinten an die Dachkante bei den Tauben, und untersuche sie. Schwäche Prepositum und fang es. Besiegen reicht nicht.'],
  q3_chronologia: ['u3_pueblo', 'Vier Uhren, und alle zeigen auf Mitternacht. Welche hängt am höchsten?', 'Stell dich in Campolindo vor das Portal der Kirche und untersuche es. Du musst Chronologia fangen. Besiegen reicht nicht.']
};
/* Wörter, die nur bei frei laufenden Tieren vorkommen */
const TIER = { w_carinoso: ['u3_granja', 'der Katze Pelusa'], w_fiel: ['u3_granja', 'dem Hund Canelo'] };
let I = null;
function index() {
  if (I) return I; I = { wort: {}, npc: {}, mon: {}, flag: {} };
  const wort = (id, ort, wer, npc) => { const l = I.wort[id] = I.wort[id] || []; if (!l.some(q => q.ort === ort && q.wer === wer)) l.push({ ort, wer, npc }); };
  const texte = (s, ort, wer, npc) => { String(s).replace(/\{\{(w_\w+)/g, (m, id) => { wort(id, ort, wer, npc); return m; }); };
  const lauf = (o, ort, wer, npc, tiefe) => { if (o == null || tiefe > 9) return; if (typeof o === 'string') { texte(o, ort, wer, npc); return; } if (typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(x => lauf(x, ort, wer, npc, tiefe + 1)); return; }
    const nm = typeof o.name === 'string' && (o.pages || o.talk || o.dialog || o.u2quest || o.at || o.look) ? o.name : o.talk && typeof o.talk.name === 'string' ? o.talk.name : wer, p = npc || (!!o.look && !!o.id); if (o.dialog && typeof o.dialog === 'string' && LX.Dialoge && LX.Dialoge[o.dialog]) (LX.Dialoge[o.dialog].zeilen || []).forEach(z => texte(z.text || '', ort, nm, p));
    if (o.u2quest && o.u2quest.flag) I.flag[o.u2quest.flag] = { ort, wer: nm }; Object.keys(o).forEach(k => { if (k !== 'name') lauf(o[k], ort, nm, p, tiefe + 1); }); };
  const orte = [['world', { npcs: C.npcs, objects: C.objects }]].concat(Object.keys(C.gebiete).map(k => [k, C.gebiete[k]]), Object.keys(C.rooms).map(k => [k, C.rooms[k]]));
  orte.forEach(([ort, d]) => { if (!d || !V60.ORTE[ort]) return; lauf(d, ort, '', false, 0); (d.npcs || []).forEach(n => { if (!I.npc[n.id]) I.npc[n.id] = { ort, name: n.name, look: n.look }; }); (d.verstecke || []).concat(d.gras || []).forEach(v => { if (v && v.monster) [].concat(v.monster).forEach(m => { const l = I.mon[m] = I.mon[m] || []; if (!l.includes(ort)) l.push(ort); }); }); });
  Q().liste.forEach(q => Object.keys((q.texte || {}).besuch || {}).forEach(n => { const p = I.npc[n]; if (p) q.texte.besuch[n].forEach(t => texte(t, p.ort, p.name, true)); }));
  Object.keys(LX.CharlaDaten || {}).forEach(k => { const d = LX.CharlaDaten[k], p = I.npc[d.npc], o = d.ort || (p && p.ort); if (o && p && V60.ORTE[o]) (d.woerter || []).forEach(w => wort(w, o, p.name + ', im Gespräch auf Spanisch', true)); });   // 8.0
  Object.keys(TIER).forEach(w => { if (LX.Tiere) wort(w, TIER[w][0], TIER[w][1], true); }); return I;
}
const war = o => !!V60.d().orte[o], ortN = o => { const n = V60.ORTE[o] || [o, '']; return `[[${n[0]}]] (${n[1]})`; }, oder = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' oder ' + l[l.length - 1];
const H = LX.Hinweise70 = { FUND, WINK,   // 8.0: Ergänzungen aus js/neu-80.js
  index, npc: id => index().npc[id] || null,
  wort(id) { const l = (index().wort[id] || []).slice(); return l.sort((a, b) => war(b.ort) - war(a.ort) || (b.npc === true) - (a.npc === true)); },
  monster(id) { return (index().mon[id] || []).slice().sort((a, b) => war(b) - war(a)); },
  /* nächster offener Schritt: { k: Schlüssel, titel, ort, tipps: [drei Texte] } */
  schritt(q) {
    const Z = Q(), st = Z.status(q.id), f = Z.fortschritt(q), geber = this.npc(q.npc) || { ort: q.ort, name: Z.npcName(q) }, person = (id, was) => { const n = this.npc(id); return n ? { ort: n.ort, name: n.name, was } : null; };
    if (st === 'offen') return { k: 'start', titel: 'Auftrag annehmen', ort: q.ort, tipps: ['Hier wartet jemand mit einem „!“ über dem Kopf.', 'Der Ort: ' + ortN(q.ort) + '.', `Sprich mit [[${geber.name}]] in ${ortN(q.ort)}.`] };
    if (f.fertig) return { k: 'ab', titel: 'Geschafft! Hol dir deine Belohnung', ort: q.ort, tipps: ['Alles erledigt. Jetzt freut sich jemand auf dich.', 'Geh zurück nach ' + ortN(q.ort) + '.', `Sprich mit [[${geber.name}]] in ${ortN(q.ort)}.`] };
    const z = Z.zustand(q.id) || {};
    if (q.typ === 'besuche') { const id = (q.ziel.npcs || []).find(n => !(z.besucht || []).includes(n)), n = person(id); if (n) return { k: id, titel: 'Sprich mit ' + n.name, ort: n.ort, tipps: [`Eine Person fehlt noch: [[${n.name}]].`, `Du findest [[${n.name}]] hier: ${ortN(n.ort)}.`, `Geh nach ${ortN(n.ort)} und sprich mit [[${n.name}]]. Die Antwort merkt sich das Spiel von selbst.`] }; }
    const w = (q.ziel.woerter || []).find(x => !LX.Sammlung.has(x));
    if (w) { const W = LS().wort(w), l = this.wort(w), a = l[0], alle = [...new Set(l.map(x => x.ort))].slice(0, 3); return { k: w, titel: `Gesucht: das Wort für „${W.de}“`, ort: a ? a.ort : null, tipps: [`Dir fehlt das spanische Wort für „${W.de}“. Irgendwo benutzt es jemand oder es steht irgendwo.`, alle.length ? 'Dort kommt es vor: ' + oder(alle.map(ortN)) + '.' : 'Sprich noch einmal mit allen in der Nähe von ' + ortN(q.ort) + '.', a ? (a.npc ? `Sprich mit [[${a.wer}]] in ${ortN(a.ort)}` : `Untersuche „${a.wer || 'die Dinge'}“ in ${ortN(a.ort)}`) + ' und tippe das farbige Wort an.' : 'Tippe in Gesprächen jedes farbige Wort an.'] }; }
    const fl = (q.ziel.flags || []).find(x => !SP().flag(x));
    if (fl) { const F = FUND[fl], i = index().flag[fl], ort = (F && F[0]) || (i && i.ort) || q.ort; return { k: fl, titel: (F && F[3]) || 'Etwas suchen', ort, tipps: [F ? F[1] : 'Untersuche alles, was auffällt.', 'Der Ort: ' + ortN(ort) + '.', F ? F[2] : `Untersuche „${i && i.wer || 'die Dinge dort'}“ in ${ortN(ort)}.`] }; }
    if (q.ziel.gegner) {
      const m = LS().monster(q.ziel.gegner), W = WINK[q.id]; if (W) return { k: 'wesen', titel: m.name + ' finden und fangen', ort: W[0], tipps: [W[1], 'Der Ort: ' + ortN(W[0]) + '.', W[2]] };
      const l = this.monster(q.ziel.gegner).sort((a, b) => (b === q.ort) - (a === q.ort)), mit = q.ziel.mit && LS().monster(q.ziel.mit), bg = SP().begleiter(), falsch = mit && (!bg || bg.art !== q.ziel.mit);
      return { k: falsch ? 'mit' : 'monster', titel: `${m.name} besiegen${mit ? ' mit ' + mit.name : ''}`, ort: l[0] || q.ort, tipps: [falsch ? `Wichtig: ${mit.name} muss dein Begleiter sein. Tippe im Monsterbuch bei ihm auf „Als Begleiter wählen“.` : `${m.name} versteckt sich in Büschen, Nischen und im hohen Gras.`, l.length ? `${m.name} lebt hier: ${oder(l.slice(0, 3).map(ortN))}.` : 'Such in der Nähe von ' + ortN(q.ort) + '.', `Geh nach ${ortN(l[0] || q.ort)}, untersuche Büsche und Nischen und lauf durchs hohe Gras. ${mit ? mit.name + ' kämpft dabei als Begleiter.' : 'Besiegen oder fangen zählt beides.'}`] };
    }
    return { k: 'frei', titel: q.kurz, ort: q.ort, tipps: [tx(q.kurz), 'Der Ort: ' + ortN(q.ort) + '.', `Frag noch einmal [[${geber.name}]].`] };
  }
};
})();
