/* =====================================================================
   lexiGÓ 7.0 – Wortarten (LX.Wortarten): fünf Arten, das Rad „stark gegen“, die Einordnung aller Lernwörter und die Attacken
   Das Rad: Jede Wortart ist stark gegen die nächsten zwei im Uhrzeigersinn und schwach gegen die beiden davor.
     Verb → Nomen → Adjektiv → Kleine Wörter → Ausdruck → Verb …
   Jedes Monster hat eine Wortart und bis zu vier Attacken: eigene (immer), zweite Wortart (ab Lv 2), Hilfe (ab Lv 4), Meisterattacke (ab Lv 6, geschrieben).
   Eine Attacke fragt immer ein Wort ihrer Wortart ab: Wer Verben kann, kämpft gut mit Verb-Attacken.
   ===================================================================== */
(function () {
'use strict';
const V70 = LX.V70; if (!V70) return;
const RAD = ['verb', 'nomen', 'adj', 'klein', 'ausdruck'];
const ART = {
  verb: { n: 'Verb', es: 'el verbo', f: '#d8432e', d: '#8f2416', bsp: 'hablar, soy, quedar', px: ['....##..', '...##...', '..##....', '.######.', '....##..', '...##...', '..##....', '.##.....'] },
  nomen: { n: 'Nomen', es: 'el sustantivo', f: '#2f74c8', d: '#1b467e', bsp: 'la casa, el gato', px: ['...##...', '.######.', '########', '#.####.#', '#..##..#', '#...#..#', '.##.#.#.', '...##...'] },
  adj: { n: 'Adjektiv', es: 'el adjetivo', f: '#d98a12', d: '#8a5206', bsp: 'grande, divertido', px: ['...##...', '...##...', '..####..', '.######.', '.######.', '.##.###.', '.######.', '..####..'] },
  klein: { n: 'Kleine Wörter', es: 'palabras pequeñas', f: '#3c9648', d: '#1f5c28', bsp: 'yo, con, aquí, muy', px: ['.##..##.', '.##..##.', '........', '...##...', '...##...', '........', '.##..##.', '.##..##.'] },
  ausdruck: { n: 'Ausdruck', es: 'la expresión', f: '#8a4fc0', d: '#552c7c', bsp: '¡Hola!, ¿Qué tal?', px: ['.######.', '########', '###..###', '###..###', '########', '.######.', '..##....', '.##.....'] }
};
const GRUND = {
  'verb>nomen': 'Das Verb setzt das Nomen in Bewegung.', 'verb>adj': 'Erst mit [[ser]] kommt das Adjektiv in den Satz.',
  'nomen>adj': 'Das Adjektiv richtet sich nach dem Nomen.', 'nomen>klein': 'Der Artikel richtet sich nach dem Nomen.',
  'adj>klein': '[[muy]] steht im Dienst des Adjektivs.', 'adj>ausdruck': 'Ein Adjektiv färbt den Ausdruck: [[¡Es genial!]]',
  'klein>ausdruck': 'Ein kleines [[no]] dreht jeden Ausdruck um.', 'klein>verb': 'Das Pronomen bestimmt die Verbform: [[yo soy]].',
  'ausdruck>verb': 'Ein Ausruf braucht kein Verb: [[¡Hola!]]', 'ausdruck>nomen': 'Im Ausdruck bekommt das Nomen einen neuen Sinn.'
};
/* ---------- Lernwörter einordnen: Ausnahmen, dann Gruppen, dann Artikel am Anfang ---------- */
const AUS = {
  verb: 'w_estudiar w_se_llama w_preguntar w_tomar_algo w_tomar'.split(' '), nomen: ['w_barcelona'],
  adj: ['w_fenomenal', 'w_fatal', 'w_genial', 'w_seguro', 'w_regular', 'w_puntual'], klein: ['w_temprano', 'w_a_veces', 'w_hoy', 'w_entonces'], ausdruck: ['w_lugar_favorito', 'w_no_se', 'w_porfa']
};
const GRP = {
  verb: /^(verben|hablar|ser_sg|ser_pl|ser_inf|verben_er|verben_ir|verb|verbform|treffen)$/, adj: /^adjektiv$/,
  ausdruck: /^(begruessung|verabschiedung|hoeflichkeit|vorstellen|fragen|ausruf|ausdruck|frage|uhrzeit)$/,
  klein: /^(pronomen_sg|pronomen_pl|fragewort|fragewoerter|antworten|artikel|verbindung|praeposition|ort|zeitwort|begleiter|vergleich|menge|gespraech|zeit|befinden)$/
};
const TEXT = { verb: /^(estudiar|quedar|tomar|preguntar|hay|estar|mirar|se llama)\b/i, adj: /^(fenomenal|fatal|genial|seguro|regular|puntual)$/i, klein: /^(¿?(qué|cómo|quién|quiénes|dónde|de dónde|por qué)\??|a veces|hoy|entonces|temprano|siempre|bastante|un poco|como|también|tampoco|porque)$/i,
  ausdruck: /^[¡]|^¿.+ .+|^(en mi casa|en casa|de todo|por favor|porfa|no sé|en el campo|mi lugar favorito|más o menos|muy bien|por la |gracias|estos son|este es|tener \[|después del)/i };
const W = LX.Wortarten = {
  RAD, ART, GRUND,
  von(w) {
    if (!w) return 'klein'; if (w._w70) return w._w70; const id = w.id, es = String(w.es).replace(/\s*\([^)]*\)/g, '').trim(), g = w.gruppe || ''; let a = null;
    for (const k of RAD) if (AUS[k].includes(id)) a = k;
    if (!a) for (const k of ['adj', 'klein', 'verb', 'ausdruck']) if (TEXT[k].test(es)) { a = k; break; }
    if (!a && /^(el|la|los|las) \S/i.test(es) && !/^las …/.test(es)) a = 'nomen';
    if (!a) for (const k of ['verb', 'adj', 'ausdruck', 'klein']) if (GRP[k].test(g)) { a = k; break; }
    return (w._w70 = a || 'nomen');
  },
  // 1 = stark, -1 = schwach, 0 = normal
  gegen(a, b) { const i = RAD.indexOf(a), j = RAD.indexOf(b); if (i < 0 || j < 0 || i === j) return 0; const d = (j - i + 5) % 5; return d <= 2 ? 1 : -1; },
  art(mon) { return (MON[mon] || {}).t || ausNetz(mon); },
  icon(a, cls) { const A = ART[a] || ART.klein; return `<svg class="wa-i ${cls || ''}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${A.px.map((z, y) => [...z].map((c, x) => c === '#' ? `<path fill="#fff" d="M${x} ${y}h1v1h-1z"/>` : '').join('')).join('')}</svg>`; },
  chip(a, kurz) { const A = ART[a]; return A ? `<span class="wa wa-${a}${kurz ? ' kurz' : ''}" title="${A.n}">${this.icon(a)}${kurz ? '' : A.n}</span>` : ''; },
  /* Attacken eines Monsters: [{ id, es, de, t, art: 'eigen'|'zweit'|'hilfe'|'meister', ab, ap, kraft }] */
  attacken(mon) {
    const t = this.art(mon), M = MON[mon] || { t, a: ['Ataque', 'Angriff'], b: ['Golpe', 'Schlag', RAD[(RAD.indexOf(t) + 2) % 5]], h: ['¡Ánimo!', 'Mut', 'mut'], m: ['Gran ataque', 'Großer Angriff'] };
    if (M.l) return M.l; const z = M.b[2];
    return (M.l = [
      { id: mon + '1', es: M.a[0], de: M.a[1], t, art: 'eigen', ab: 1, ap: 0, kraft: 1 },
      { id: mon + '2', es: M.b[0], de: M.b[1], t: z, art: 'zweit', ab: 2, ap: 5, kraft: 0.9 },
      { id: mon + '3', es: M.h[0], de: M.h[1], t, art: 'hilfe', wirkt: M.h[2], ab: 4, ap: 2, kraft: 0 },
      { id: mon + '4', es: M.m[0], de: M.m[1], t, art: 'meister', ab: 6, ap: 3, kraft: 1.25 }
    ]);
  },
  HILFE: { mut: ['ATK steigt 3 Runden lang', 'ATK +25 %'], heil: ['heilt 30 % der LP', 'LP +30 %'], schreck: ['Gegner trifft 3 Runden lang schwächer', 'Gegner −25 %'] },
  /* Wörter einer Wortart, die man schon kennt (für die Frage zur Attacke) */
  bekannt(t) { const S = LX.Spielstand; return S.wortIds().map(id => LX.Lernstoff.wort(id)).filter(w => w && this.von(w) === t); },
  rad(gross) {   // das Rad als SVG: fünf Knoten, Pfeile im Kreis und als Stern
    const R = 78, C = 110, p = i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [C + Math.cos(a) * R, C + Math.sin(a) * R]; }, pf = (i, j, dick) => { const a = p(i), b = p(j), d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, x1 = a[0] + ux * 26, y1 = a[1] + uy * 26, x2 = b[0] - ux * 30, y2 = b[1] - uy * 30; return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${ART[RAD[i]].f}" stroke-width="${dick}" fill="none"/><path d="M${(b[0] - ux * 23).toFixed(1)} ${(b[1] - uy * 23).toFixed(1)}L${(x2 - uy * 6).toFixed(1)} ${(y2 + ux * 6).toFixed(1)}L${(x2 + uy * 6).toFixed(1)} ${(y2 - ux * 6).toFixed(1)}z" fill="${ART[RAD[i]].f}"/>`; };
    let s = ''; for (let i = 0; i < 5; i++) s += pf(i, (i + 2) % 5, 3); for (let i = 0; i < 5; i++) s += pf(i, (i + 1) % 5, 5);
    RAD.forEach((k, i) => { const [x, y] = p(i), A = ART[k]; s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-20" y="-20" width="40" height="40" fill="#17393f"/><rect x="-17" y="-17" width="34" height="34" fill="${A.f}"/><g transform="translate(-12 -12) scale(3)" shape-rendering="crispEdges">${A.px.map((z, yy) => [...z].map((c, xx) => c === '#' ? `<path fill="#fff" d="M${xx} ${yy}h1v1h-1z"/>` : '').join('')).join('')}</g></g>`; });
    return `<svg class="wa-rad${gross ? ' gross' : ''}" viewBox="0 0 220 205" role="img" aria-label="Verb ist stark gegen Nomen und Adjektiv, Nomen gegen Adjektiv und kleine Wörter, Adjektiv gegen kleine Wörter und Ausdruck, kleine Wörter gegen Ausdruck und Verb, Ausdruck gegen Verb und Nomen">${s}</svg>`;
  },
  tafel(erst) {
    const zeile = (k, i) => { const x = RAD[(i + 1) % 5], y = RAD[(i + 2) % 5]; return `<li>${this.chip(k)}<span class="wa-pf">stark gegen</span>${this.chip(x, 1)}${this.chip(y, 1)}<small>${LX.richText(GRUND[k + '>' + x])}</small></li>`; };
    LX.V46.zeige({ name: 'Wortarten', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t"><h2>${erst ? 'Neu: Vier Attacken' : 'Das Rad der Wortarten'}</h2><p>${erst ? 'Jedes Monster hat jetzt eigene Attacken. Jede gehört zu einer Wortart und fragt dich ein Wort dieser Art.' : 'Jede Attacke gehört zu einer Wortart und fragt dich ein Wort dieser Art.'} Die Pfeile zeigen: Wer ist stark gegen wen?</p><div class="wa-zwei">${this.rad(1)}<ul>${RAD.map(zeile).join('')}</ul></div></div>`, knoepfe: [['zu', erst ? '¡Vamos!' : 'Alles klar', true]] });
  }
};
const ausNetz = mon => { const m = LX.Lernstoff && LX.Lernstoff.monster(mon); if (!m) return 'klein'; const n = {}; LX.Lernstoff.woerterImNetz(m.wortnetz).forEach(w => { const k = W.von(w); n[k] = (n[k] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'klein'; };
/* ---------- Monster: t Wortart · a eigene · b zweite [es, de, Wortart] · h Hilfe [es, de, Wirkung] · m Meisterattacke ---------- */
const MON = {
  mon_holamander: { t: 'ausdruck', a: ['Ola solar', 'Sonnenwelle'], b: ['Azulejo ardiente', 'Brennende Fliese', 'nomen'], h: ['Luz cálida', 'Warmes Licht', 'mut'], m: ['Gran saludo', 'Großer Gruß'] },
  mon_serpiente: { t: 'verb', a: ['Mordisco', 'Biss'], b: ['Escama brillante', 'Glanzschuppe', 'adj'], h: ['Siseo', 'Zischen', 'schreck'], m: ['Soy y serás', 'Ich bin und du wirst sein'] },
  mon_amigockel: { t: 'nomen', a: ['Pluma amiga', 'Freundesfeder'], b: ['Paso a paso', 'Schritt für Schritt', 'klein'], h: ['Abrazo', 'Umarmung', 'heil'], m: ['Canto del gallo', 'Hahnenschrei'] },
  mon_hablarabe: { t: 'verb', a: ['Pico parlante', 'Plapperschnabel'], b: ['Ala oscura', 'Dunkler Flügel', 'adj'], h: ['Graznido', 'Krächzen', 'schreck'], m: ['Eco total', 'Volles Echo'] },
  mon_quedagato: { t: 'klein', a: ['Zarpazo', 'Prankenhieb'], b: ['Salto veloz', 'Schneller Sprung', 'verb'], h: ['Siesta', 'Mittagsschlaf', 'heil'], m: ['Siete vidas', 'Sieben Leben'] },
  mon_actividachs: { t: 'verb', a: ['Onda sonora', 'Schallwelle'], b: ['Ritmo salvaje', 'Wilder Rhythmus', 'adj'], h: ['Música alta', 'Laute Musik', 'mut'], m: ['Gran concierto', 'Großes Konzert'] },
  mon_casaki: { t: 'nomen', a: ['Azulejo volador', 'Fliegende Fliese'], b: ['Arriba y abajo', 'Rauf und runter', 'klein'], h: ['Dulce hogar', 'Trautes Heim', 'heil'], m: ['Casa entera', 'Das ganze Haus'] },
  mon_habitacioninja: { t: 'nomen', a: ['Golpe de sombra', 'Schattenschlag'], b: ['Detrás de ti', 'Hinter dir', 'klein'], h: ['Silencio', 'Stille', 'mut'], m: ['Armario secreto', 'Geheimer Schrank'] },
  mon_prepositum: { t: 'klein', a: ['Por todos lados', 'Von allen Seiten'], b: ['Giro cúbico', 'Würfeldrehung', 'verb'], h: ['Vértigo', 'Schwindel', 'schreck'], m: ['Aquí y allí', 'Hier und dort'] },
  mon_hobbee: { t: 'ausdruck', a: ['Aguijón', 'Stachel'], b: ['Bola de miel', 'Honigkugel', 'nomen'], h: ['Merienda', 'Zwischenmahlzeit', 'heil'], m: ['¡Todos juntos!', 'Alle zusammen'] },
  mon_erizir: { t: 'verb', a: ['Cristal cortante', 'Scharfer Kristall'], b: ['Luz helada', 'Eisiges Licht', 'adj'], h: ['Púas arriba', 'Stacheln hoch', 'mut'], m: ['Tormenta de cristal', 'Kristallsturm'] },
  mon_familiameise: { t: 'nomen', a: ['En fila', 'In einer Reihe'], b: ['Todos con todos', 'Alle mit allen', 'klein'], h: ['Abrazo familiar', 'Familienumarmung', 'heil'], m: ['Reunión familiar', 'Familientreffen'] },
  mon_adjetivari: { t: 'adj', a: ['Máscara feroz', 'Wilde Maske'], b: ['¡Sorpresa!', 'Überraschung!', 'ausdruck'], h: ['Mueca', 'Grimasse', 'schreck'], m: ['Mil caras', 'Tausend Gesichter'] },
  mon_mascotiger: { t: 'adj', a: ['Garra ardiente', 'Brennende Kralle'], b: ['¡Rugido!', 'Gebrüll!', 'ausdruck'], h: ['Juego', 'Spiel', 'mut'], m: ['Salto feroz', 'Wilder Sprung'] },
  mon_datortuga: { t: 'nomen', a: ['Cuatro estaciones', 'Vier Jahreszeiten'], b: ['Día a día', 'Tag für Tag', 'klein'], h: ['Sol de mayo', 'Maisonne', 'heil'], m: ['Año entero', 'Das ganze Jahr'] },
  mon_chronologia: { t: 'ausdruck', a: ['¡Alto!', 'Halt!'], b: ['Reloj de arena', 'Sanduhr', 'nomen'], h: ['Tictac', 'Ticktack', 'schreck'], m: ['Medianoche', 'Mitternacht'] }
};
W.MON = MON;
if (LX.Start60 && LX.Start60.punkt) LX.Start60.punkt('wortarten70', { tu: () => W.tafel() });
})();
