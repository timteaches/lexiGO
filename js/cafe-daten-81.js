/* =====================================================================
   lexiGÓ 8.1 – Café Limón: Speisekarte, Sätze der Gäste, Auftrag (LX.CafeDaten). Eigene Texte.
   Die Wörter der Karte stehen nicht in der Vokabelliste des Buchs: Sie heißen „Bonuswörter“, zählen nicht zum Wortzähler
   und haben ihren eigenen Lernstand in daten.v81.cafe.wort[id] (Zahl der richtig servierten Portionen).
   ware: [id, Einzahl, Mehrzahl, Geschlecht für un/una, Deutsch mit Artikel, Preis in Euro, Merkhilfe]
   ===================================================================== */
(function () {
'use strict';
const W = [
  ['agua', 'agua', 'aguas', 'm', 'das Wasser', 1, 'agua ist weiblich, heißt aber: el agua, un agua.'],
  ['zumo', 'zumo de naranja', 'zumos de naranja', 'm', 'der Orangensaft', 3, 'zumo de … = Saft aus …'],
  ['limonada', 'limonada', 'limonadas', 'f', 'die Limonade', 3, 'Die Spezialität des Hauses.'],
  ['cafeleche', 'café con leche', 'cafés con leche', 'm', 'der Milchkaffee', 2, 'con leche = mit Milch'],
  ['cafesolo', 'café solo', 'cafés solos', 'm', 'der Espresso', 1, 'solo = allein: Kaffee ohne Milch.'],
  ['te', 'té', 'tés', 'm', 'der Tee', 2, 'Mit Akzent: té = Tee, te = dich/dir.'],
  ['chocolate', 'chocolate caliente', 'chocolates calientes', 'm', 'die heiße Schokolade', 3, 'caliente = heiß'],
  ['queso', 'bocadillo de queso', 'bocadillos de queso', 'm', 'das Käsebrötchen', 4, 'queso = Käse'],
  ['jamon', 'bocadillo de jamón', 'bocadillos de jamón', 'm', 'das Schinkenbrötchen', 4, 'jamón = Schinken'],
  ['tostada', 'tostada con tomate', 'tostadas con tomate', 'f', 'der Toast mit Tomate', 3, 'Ein typisches spanisches Frühstück.'],
  ['cruasan', 'cruasán', 'cruasanes', 'm', 'das Croissant', 2, 'Klingt fast wie Croissant.'],
  ['churros', 'ración de churros', 'raciones de churros', 'f', 'eine Portion Churros', 3, 'una ración = eine Portion'],
  ['tortilla', 'pincho de tortilla', 'pinchos de tortilla', 'm', 'das Stück Kartoffelomelett', 3, 'pincho = ein kleines Stück auf dem Teller'],
  ['magdalena', 'magdalena', 'magdalenas', 'f', 'das Törtchen', 1, 'Ein kleiner Rührkuchen, schmeckt wie ein Muffin.'],
  ['helado', 'helado de fresa', 'helados de fresa', 'm', 'das Erdbeereis', 2, 'fresa = Erdbeere'],
  ['manzana', 'manzana', 'manzanas', 'f', 'der Apfel', 1, 'Rund, rot, gesund.']
].map(([id, es, pl, g, de, preis, hinweis]) => ({ id, es, pl, g, de, preis, hinweis }));
const IDX = {}; W.forEach(w => { IDX[w.id] = w; });
const ZAHL = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco'];
const menge = (id, n) => { const w = IDX[id]; return n === 1 ? (w.g === 'f' ? 'una ' : 'un ') + w.es : ZAHL[n] + ' ' + w.pl; };
const euro = n => (n === 1 ? 'Es un euro' : 'Son ' + ZAHL[n] + ' euros');
const art = id => { const w = IDX[id]; return (id === 'agua' ? 'el ' : w.g === 'f' ? 'la ' : 'el ') + w.es; };
const liste = L => { const t = L.map(([id, n]) => menge(id, n)); return t.length < 2 ? t[0] : t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1]; };
LX.CafeDaten = { W, IDX, ZAHL, menge, euro, art, liste,
  // Bestellsätze; {x} = Liste, {n} = was der Gast nicht möchte
  SAETZE: [
    ['¡Hola! Quiero {x}, por favor.', 'Hallo! Ich möchte …, bitte.'], ['Buenos días. Para mí, {x}.', 'Guten Tag. Für mich …'], ['¿Me pones {x}, por favor?', 'Gibst du mir bitte …?'], ['Quisiera {x}, por favor.', 'Ich hätte gern …, bitte.'], ['¡Buenas! {X}, por favor.', 'Tag! …, bitte.'], ['Tengo hambre. ¿Me pones {x}?', 'Ich habe Hunger. Gibst du mir …?'] ],
  NEIN: [['{N} no, gracias. Mejor {x}.', '… nicht, danke. Lieber …'], ['Hoy no quiero {n}. Quiero {x}, por favor.', 'Heute möchte ich kein(e) … Ich möchte …, bitte.']],
  GUT: ['¡Perfecto! ¡Gracias!', '¡Qué rico! ¡Muchas gracias!', '¡Genial! ¡Qué rápido!', '¡Mmm! ¡Gracias!', '¡Eres muy amable!'], NAJA: ['Ahora sí. Gracias.', 'Vale, gracias.', 'Está bien. Gracias.'],
  GAESTE: ['u4gael', 'u4mia', 'u4bruno', 'u4leo', 'u4lola', 'u4pons', 'u4vidal', 'u4nuria', 'u4tere', 'u5paloma', 'u5curro', 'u5toni', 'u5marea', 'u5telmo', 'u4lidia', 'vicente46'],
  FREUNDE: [
    { name: 'Carla', look: 'cf81carla', soll: [['zumo', 1], ['queso', 1]], n: '¡Hola, {name}! Para mí, un zumo de naranja y un bocadillo de queso, por favor.', de: 'Hallo, {name}! Für mich einen Orangensaft und ein Käsebrötchen, bitte.', ok: '¡Eso es! ¡Gracias!' },
    { name: 'Lucas', look: 'cf81lucas', soll: [['magdalena', 2], ['chocolate', 1]], n: 'Yo quiero dos magdalenas y un chocolate caliente. ¡Tengo mucha hambre!', de: 'Ich möchte zwei Törtchen und eine heiße Schokolade. Ich habe großen Hunger!', ok: '¡Dos! ¡Muy bien!' },
    { name: 'Don Pepe', look: 'cf81pepe', soll: [['te', 1]], n: 'Café no, gracias. Después no duermo. Para mí, un té.', de: 'Kaffee nicht, danke. Danach schlafe ich nicht. Für mich einen Tee.', ok: 'Gracias, {name}. Eres muy amable.' }
  ]
};
})();
