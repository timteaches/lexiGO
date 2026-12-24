/* lexiGÓ 9.0 – Gespräche auf Spanisch in Valencia (Ergänzung zu js/charla-daten-80.js, gleiche Form) */
(function () {
'use strict';
if (!LX.CharlaDaten || !LX.V90) return;
Object.assign(LX.CharlaDaten, {
  ch6_irene: { npc: 'npc_irene6', ort: 'u6_plaza', titel: 'Wohin zuerst?', stufe: 2, woerter: ['w_metro', 'w_a_pie', 'w_lejos', 'w_por_eso', 'w_mercado'], schritte: [
    { n: '¿Vamos al mercado en metro o a pie?', de: 'Gehen wir mit der Metro oder zu Fuß zum Markt?', a: [['Está cerca. Vamos a pie.', 1, '¡Vale! Así vemos la plaza.'], ['Está lejos. Vamos a pie.', 0, 'Wenn es weit ist, passt „zu Fuß“ nicht so gut. Und der Markt ist gleich da drüben.'], ['El mercado está abierto.', 0, 'Irene fragt, WIE ihr hinkommt.']] },
    { n: 'Tengo hambre. ¿Y tú?', de: 'Ich habe Hunger. Und du?', a: [['Yo también tengo hambre.', 1, '¡Entonces compramos algo!'], ['Yo tengo sed.', 1, '¿Sed? En el mercado hay zumo.'], ['Yo tengo trece años.', 0, 'So alt bist du. Sie fragt, ob du auch Hunger hast.']] },
    { n: '¿Por qué estás aquí, {name}?', de: 'Warum bist du hier, {name}?', b: 'Estoy aquí para buscar a {zw}.', bd: 'Ich bin hier, um {zw} zu suchen.', x: ['por', 'busco'], r: 'Sí. Y hoy vamos a encontrar algo. ¡Seguro!' }] },
  ch6_toya: { npc: 'npc_toya', ort: 'u6_turia', titel: 'Am Fluss ohne Wasser', stufe: 2, woerter: ['w_joven', 'w_bonito', 'w_mucho_adj', 'w_algo', 'w_pasar_zeit'], schritte: [
    { n: '¿Te gusta Valencia?', de: 'Gefällt dir Valencia?', a: [['Sí, es muy bonita.', 1, '¿Verdad? ¡Y siempre hace sol!'], ['Sí, soy de Valencia.', 0, 'Du kommst doch aus Villapalabra! Sie fragt, ob dir die Stadt gefällt.'], ['Me gusta mucho, sobre todo el parque.', 1, '¡A mí también! Es mi lugar favorito.']] },
    { n: 'En mi barrio no hay parque. ¿Y en tu pueblo?', de: 'In meinem Viertel gibt es keinen Park. Und in deinem Dorf?', a: [['Hay un parque pequeño con un estanque.', 1, '¡Qué bien! ¿Hay patos?'], ['Mi pueblo está a la derecha.', 0, 'Sie möchte wissen, WAS es dort gibt: Hay …'], ['Hay mucha gente y pocos coches.', 1, '¡Qué tranquilo!']] },
    { n: '¿Quieres participar en el taller mañana?', de: 'Willst du morgen beim Workshop mitmachen?', b: 'Sí, me gusta aprender algo nuevo.', bd: 'Ja, ich lerne gern etwas Neues.', x: ['aprendo', 'nueva'], r: '¡Perfecto! ¡Con cuatro balones!' }] },
  ch6_marina: { npc: 'npc_marina', ort: 'u6_artes', titel: 'Meerestiere', stufe: 3, woerter: ['w_tiburon', 'w_animal_marino', 'w_nadar', 'w_sobre', 'w_aprender'], schritte: [
    { n: '¿Cuál es tu animal marino favorito?', de: 'Was ist dein Lieblings-Meerestier?', a: [['El tiburón, porque es muy fuerte.', 1, 'Fuerte y tranquilo. La gente no lo sabe.'], ['El gato, porque duerme mucho.', 0, 'Katzen mögen kein Wasser. Ein Meerestier, bitte!'], ['El pulpo. ¡Es muy inteligente!', 1, '¡Sí! Mi pulpo abre botellas.']] },
    { n: '¿Los tiburones duermen?', de: 'Schlafen Haie?', a: [['No, nadan siempre.', 1, '¡Muy bien! Algunos nadan toda la vida.'], ['Sí, en una cama grande.', 0, 'Schöne Vorstellung. Aber Marina hat vorhin etwas anderes erzählt.'], ['No sé. ¿Duermen poco?', 1, '¡Casi! Nadan y descansan al mismo tiempo.']] },
    { n: 'Por la noche hay luz en el acuario. ¿Qué pasa allí?', de: 'Nachts ist Licht im Aquarium. Was ist dort los?', b: 'No sé, pero vamos a entrar.', bd: 'Ich weiß es nicht, aber wir gehen hinein.', x: ['entramos', 'por'], r: 'Entonces, ¡ten cuidado! Y un beso a mis animales.' }] }
});
})();
