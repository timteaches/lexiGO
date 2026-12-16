# ACHTUNG (4.4): überholt. Die Daten in daten/*-u3.json wurden seitdem von Hand weitergepflegt (neue Monster, Wochentage und Jahreszeiten) – nicht mehr ausführen.
# Erzeugt daten/dialoge-u3.json und daten/quests-u3.json (Unidad 3, Version 4.0). Eigene Texte.
import json
D = {}
def dlg(id, zeilen, danach=None, abschnitt=None):
    d = {"zeilen": [dict(wer=w, **({"geste": t} if w == 'spieler' else {"text": t}), **(e or {})) for w, t, *rest in zeilen for e in [rest[0] if rest else None]]}
    if danach: d["danach"] = [dict(wer=w, text=t) for w, t in danach]
    if abschnitt: d["abschnitt"] = abschnitt
    D[id] = d
A, AA, B = 'b1_u3_acercate', 'b1_u3_a', 'b1_u3_b'
E = lambda e: {"emote": e}

# ---------- Bahnhof Villapalabra ----------
dlg('dlg_u3_anselmo', [
  ('npc_anselmo', '¡Buenos días! Ich bin Don Anselmo, der Bahnhofsvorsteher. Seit vierzig Jahren pfeife ich hier die Züge ab.', E('ausruf')),
  ('npc_anselmo', 'Nach Campolindo willst du? Das ist ein kleines {{w_pueblo}} hinter den Hügeln. Zwei Stunden mit dem Bummelzug.'),
  ('npc_anselmo', 'Dort ist alles {{w_en_el_campo}}: Felder, Pferde, Sonnenblumen. Und viel Ruhe.'),
  ('spieler', 'nicken'),
  ('npc_anselmo', 'Komisch nur: In letzter Zeit steigen dort Männer in grauen Anzügen aus. Mit Aktenkoffern. Wer fährt mit Akten aufs Land?')
], [('npc_anselmo', 'Der Zug nach Campolindo hält an diesem Bahnsteig. Sag Bescheid, wenn du einsteigen willst!')], A)
dlg('dlg_u3_paula', [
  ('npc_paula', 'Hallo! Ich warte auf den Zug. Ich fahre zu meinen {{w_abuelos}} – zu Oma und Opa!', E('herz')),
  ('npc_paula', 'Meine {{w_abuela}} macht die besten Churros der Welt. Ehrlich. Der ganzen Welt.'),
  ('spieler', 'laecheln'),
  ('npc_paula', 'Fährst du auch weg? Du siehst aus, als würdest du jemanden suchen.')
], [('npc_paula', 'Noch zehn Minuten … oder zwanzig. Züge auf dem Land haben ihre eigene Uhr.')], A)

# ---------- Campolindo ----------
dlg('dlg_u3_remedios', [
  ('npc_remedios', 'Ah, ein Fahrgast! Ich bin Doña Remedios. Hier in Campolindo bin ich Bahnhofsvorsteherin, Schalterfrau und Gärtnerin in einer Person.'),
  ('npc_remedios', 'Wenn du zurück nach Villapalabra willst, sag es mir. Kommt der Zug? {{w_seguro}}! Er kommt immer – nur nicht immer pünktlich.')
], [('npc_remedios', 'Zurück nach Villapalabra? Sag einfach Bescheid.')], A)
dlg('dlg_u3_chelo', [
  ('npc_chelo', '¡Hola, guap{o|a}! Ich bin Chelo, das hier ist mein Kiosk. Zeitungen, Eis, Limonade, Klatsch.', E('sonne')),
  ('npc_chelo', 'Du bist neu hier, oder? Willst du etwas trinken? Ein Glas {{w_agua}}? Sag einfach: [[Un vaso de agua]], {{w_por_favor}}.'),
  ('spieler', 'nicken'),
  ('npc_chelo', 'Bitte sehr. Und? Campolindo ist {{w_genial}}, oder? {{w_que_adj|¡Qué}} pueblo tan bonito!'),
  ('npc_chelo', 'Sag mal … du siehst aus wie jemand, der neulich hier war. Mit vielen Fragen und einem Notizheft. Wer war das bloß?', E('frage'))
], [('npc_chelo', 'Noch ein Glas {{w_agua}}? Bei der Hitze trinkt man nie genug.')], A)
dlg('dlg_u3_marga', [
  ('npc_marga', 'Buenas tardes. Ich bin Doña Marga. Und das ist Trufa, meine {{w_perro|perra}}. Eine Hündin, ja.', E('herz')),
  ('npc_marga', 'Trufa ist mein einziges {{w_mascota|Haustier}}. Eine [[mascota]] reicht mir – sie frisst für drei.'),
  ('npc_marga', 'Ich habe keinen Garten. Aber ich {{w_tengo}} einen Hund. Und du? {{w_tienes}} ein Haustier?'),
  ('spieler', 'kopfschuetteln'),
  ('npc_marga', 'Keine Katze? Ich {{w_tampoco}}. Ich bin nämlich gegen Katzen. Trufa {{w_tambien}}.'),
  ('npc_marga', 'Ihr Name? Sie {{w_se_llama}} Trufa, weil sie so dunkel und rund ist wie eine Trüffel.')
], [('npc_marga', 'Trufa will weiter. Sie {{w_se_llama}} Trufa – und sie hört nur, wenn sie will.')], A)
dlg('dlg_u3_jordi', [
  ('npc_jordi', 'Hola! Ich bin Jordi. Ich komme aus {{w_barcelona}} – der großen Stadt am Meer.', E('winken')),
  ('npc_jordi', 'Im Sommer helfe ich auf den Höfen hier. Und nebenbei schreibe ich eine {{w_historia}} über Campolindo.'),
  ('npc_jordi', 'Die Leute hier sind sehr {{w_majo|majos}}, sehr nett. Aber in letzter Zeit vergessen sie Dinge. Namen. Wörter. Ganze Geschichten.'),
  ('npc_jordi', 'Warum? {{w_no_se}}. Ich weiß es nicht. Aber ich finde es {{w_interesante}}. Und ein bisschen unheimlich.', E('frage'))
], [('npc_jordi', 'Meine {{w_historia}} wird immer länger. Kapitel drei: „Die grauen Männer kommen mit dem Zug“.')], A)
dlg('dlg_u3_eusebio', [
  ('npc_eusebio', 'Mmh. Ich bin Eusebio, der Schäfer. Meine Schafe und ich, wir sind gern draußen {{w_en_el_campo}}.'),
  ('npc_eusebio', 'Ein Schaf ist ein gutes {{w_animal}}. Es redet nicht viel. So wie ich.'),
  ('npc_eusebio', 'Hier auf dem Land, auf dem {{w_campo}}, ist es {{w_tranquilo}}. Meistens.'),
  ('npc_eusebio', 'Gestern Nacht war es {{w_bastante}} laut. Ein Zug. Um Mitternacht. Da fährt nie ein Zug.', E('wolke'))
], [('npc_eusebio', 'Mmh. Die Schafe mögen dich. Das ist selten.')], A)

# ---------- Ankunft: Canelo und Abuela ----------
dlg('dlg_u3_ankunft_canelo', [
  ('erzaehler', 'Ein Hund mit zimtfarbenem Fell rennt über den Bahnsteig, direkt auf dich zu.'),
  ('erzaehler', 'Er bellt, wedelt, springt an dir hoch – als würde er dich kennen. Am Halsband hängt eine Marke: CANELO · GRANJA LOS GIRASOLES.'),
  ('spieler', 'staunen'),
  ('erzaehler', 'Canelo packt deinen Ärmel und zieht. Dann rennt er los, bleibt stehen, schaut zurück. Folge ihm!')
])
dlg('dlg_u3_ankunft_reme', [
  ('npc_reme', '¿Sí? … Hallo. Wer bist du denn?', E('frage')),
  ('spieler', 'zeigen'),
  ('npc_reme', 'Warte … du bist {name}! Natürlich! Ach, Kind, verzeih mir. Mein Kopf ist in letzter Zeit wie ein Sieb.', E('herz')),
  ('npc_reme', 'Ich bin deine {{w_abuela}}, Abuela Reme. Komm, lass dich drücken. Du bist so groß geworden!'),
  ('npc_reme', 'Du bist hier wegen … wegen … Hm. Da war doch noch jemand. Jemand, der hier war. Mit einem Koffer.'),
  ('npc_reme', 'Ich sehe ein Gesicht und finde den Namen nicht. Als hätte ihn jemand ausradiert.', E('wolke')),
  ('erzaehler', 'Die Wortdiebe stehlen hier nicht nur Wörter. Sie stehlen die Erinnerung an {zw}. Du musst sie zurückholen.')
])

# ---------- Familie auf der Granja ----------
dlg('dlg_u3_reme', [
  ('npc_reme', 'Setz dich, {name}. Hier ist die Küche, das Herz der Granja. Hier isst die ganze {{w_familia}}.'),
  ('npc_reme', '{{w_mira}}! Dort an der Wand hängen unsere Fotos. Ich {{w_mirar|schaue}} sie jeden Abend an. [[Miro las fotos.]]'),
  ('npc_reme', '{{w_estos_son}} deine {{w_padres}}, bei ihrer Hochzeit. Inma und Andrés. Dein {{w_padre}} hatte damals noch Haare!'),
  ('npc_reme', 'Und dort ist dein Opa, mein Joaquín. Er ist draußen bei den Pferden – wie immer.'),
  ('npc_reme', 'Eins verstehe ich nicht: Da ist ein leerer Rahmen. Wer gehört da hinein? {{w_tu_tus|Tus}} Augen, {name} … ich kenne {{w_tu_tus|tus}} Augen doppelt. Komisch, oder?', E('frage'))
], [('npc_reme', 'Iss etwas, {name}. Wer sucht, braucht Kraft. Das sagt mein Joaquín immer.')], A)
dlg('dlg_u3_joaquin', [
  ('npc_joaquin', '¡Hombre, {name}! Ich bin dein {{w_abuelo}}. Komm her, aber langsam – Lucero erschrickt leicht.', E('ausruf')),
  ('npc_joaquin', 'Lucero ist mein {{w_caballo}}. Zwanzig Jahre alt und immer noch der Schönste auf der ganzen {{w_granja}}.'),
  ('npc_joaquin', 'Jeden Morgen bringe ich ihm frisches {{w_agua}}. Er trinkt nur, wenn ich dabei bin. Er {{w_querer|quiere}} Gesellschaft.'),
  ('npc_joaquin', '{{w_por_que}} er nicht allein trinkt? {{w_porque}} Pferde Herdentiere sind. Allein fühlen sie sich nicht sicher.'),
  ('npc_joaquin', 'Und Canelo dort? Der ist {{w_fiel}}, treuer als jeder Mensch. Seit ein paar Nächten bellt er nur noch zur Scheune hin.', E('wolke'))
], [('npc_joaquin', 'Lucero mag dich. Er schnaubt nur bei Leuten, die er mag. Und bei grauen Anzügen.')], AA)
dlg('dlg_u3_ramiro', [
  ('npc_ramiro', '¡Ta-taaa! Du kennst mich: Ich bin dein {{w_tio}} Ramiro, der Bruder deiner Mutter.', E('sonne')),
  ('npc_ramiro', 'Alle sagen, ich bin der {{w_payaso}} der Familie. Der Clown. Ich finde: Ich bin einfach sehr {{w_divertido}}!'),
  ('npc_ramiro', 'Lupe ist meine {{w_mujer}}. Meine Frau. Sie ist ein bisschen {{w_estricto|estricta}} – streng. Der Traktor ist für mich verboten.'),
  ('spieler', 'lachen'),
  ('npc_ramiro', 'Alba ist unsere {{w_hijo|hija}} und Rubén unser {{w_hijo}}. Beide klug, beide frech – ganz der Papa.')
], [('npc_ramiro', 'Psst. Wenn Lupe fragt: Ich habe den Traktor nur angeschaut. Nur angeschaut!')], AA)
dlg('dlg_u3_lupe', [
  ('npc_lupe', 'Ah, {name}. Gut, dass du da bist. Ich bin deine {{w_tia}} Lupe.'),
  ('npc_lupe', 'Deine {{w_madre}} und ich sind wie Schwestern, seit ich Ramiro geheiratet habe. Grüß sie von mir.'),
  ('npc_lupe', 'Diese {{w_gallina|gallinas}} hier sind meine Hühner. Jede hat einen Namen. Und jede gehorcht – fast.'),
  ('npc_lupe', 'Ich bin {{w_un_poco}} streng, ich weiß. Aber auf einem Hof braucht man Regeln. Sonst fährt Ramiro Traktor.', E('ausruf'))
], [('npc_lupe', 'Die Hühner legen weniger Eier, seit die grauen Männer hier waren. Sogar die Hühner haben Angst.')], AA)
dlg('dlg_u3_alba', [
  ('npc_alba', 'Hallo, {name}. Ich bin Alba. Deine {{w_primo|prima}}. Wir haben uns ewig nicht gesehen!', E('winken')),
  ('npc_alba', '{{w_cuantos_anos}} Ich {{w_tener_anos|tengo doce años}} – zwölf. Rubén ist acht. Und du?'),
  ('spieler', 'zeigen'),
  ('npc_alba', 'Das hier sind meine Tiere: zwei {{w_conejo|conejos}} und ein {{w_conejillo}} namens Chispa.'),
  ('npc_alba', 'Kaninchen zu halten ist {{w_facil}}. Ein Meerschweinchen zu verstehen ist {{w_dificil}}. Chispa quiekt in mindestens zwanzig Sprachen.'),
  ('npc_alba', 'Mama sagt, ich bin {{w_inteligente}}. Ich sage: Ich lese einfach viel.')
], [('npc_alba', 'Chispa hat heute schon dreimal gequiekt. Das heißt: Sie hat Hunger. Oder Angst. Oder beides.')], AA)
dlg('dlg_u3_ruben', [
  ('npc_ruben', 'Wer bist DU? Ah, {name}. Spielst du mit mir? Fangen? Verstecken? Fangen-Verstecken?', E('sonne')),
  ('npc_ruben', 'Alba sagt, ich bin {{w_pesado}}. Nervig. Dabei frage ich nur ganz viel. Warum ist das nervig?'),
  ('npc_ruben', 'Ich {{w_no_tengo}} eine Katze, weil ich {{w_alergico}} bin. Hatschi! Ich {{w_querer|quiero}} einen Hund. Aber Canelo gehört allen.'),
  ('npc_ruben', 'Ich {{w_tener|tengo}} aber ein {{w_juguete}}: eine Gummiente! Sie heißt Pato. Pato ist auch nervig.', E('herz'))
], [('npc_ruben', 'Fang mich! … Nein, warte, ich muss niesen. HATSCHI!')], B)

# ---------- Story: Abschied, Zug, Scheune ----------
dlg('dlg_u3_boss_vor', [
  ('erzaehler', 'In der Scheune ist es still. Zu still. Zwischen den Heuballen steht ein Schreibtisch – mitten im Stroh.'),
  ('polilla', 'Sieh an. Die Spurensuche. Inspektor Polilla, Abteilung Familienangelegenheiten. Angenehm.', E('ausruf')),
  ('polilla', 'Sie suchen {zw}? Zu spät. Der Vorgang ist abgeschlossen. Alle Erinnerungen sind abgeheftet, Ordner für Ordner.'),
  ('polilla', 'Ihre Großeltern, Ihr Onkel, Ihre Tante – niemand wird sich erinnern. Das ist ordentlich. Das ist sauber.'),
  ('spieler', 'kopfschuetteln'),
  ('polilla', 'Widerspruch? Dafür gibt es ein Formular. Ach nein, gibt es nicht. Dann eben so: Monster, antreten!')
])
dlg('dlg_u3_boss_nach', [
  ('polilla', 'Unmöglich. Meine Akten … meine wunderbar sortierten Akten …', E('wolke')),
  ('erzaehler', 'Die Ordner auf dem Schreibtisch springen auf. Blätter fliegen durch die Scheune – und mit jedem Blatt kommt ein Name zurück.'),
  ('polilla', 'Sie haben gewonnen. Diesmal. Aber {zw} ist längst nicht mehr hier. Der Jefe hat andere Pläne.'),
  ('polilla', 'Er braucht jemanden, der die richtigen Wörter findet. Für SIE. Und {zw} findet jedes Wort.'),
  ('erzaehler', 'Inspektor Polilla klemmt sich einen letzten Ordner unter den Arm und verschwindet durch die Heuluke.'),
  ('erzaehler', 'Auf dem Schreibtisch bleibt ein Umschlag zurück. Grau. Mit einem Siegel aus goldenen Hörnern.')
])
dlg('dlg_u3_finale_reme', [
  ('npc_reme', '{name}! Ich weiß es wieder. Alles. {zw}! {z:Mein Enkel|Meine Enkelin}, {z:der|die} jeden Morgen den ersten Pfannkuchen klaut.', E('herz')),
  ('npc_reme', 'Wie konnte ich {z:ihn|sie} vergessen? Wie konnte die ganze {{w_familia}} {z:ihn|sie} vergessen?'),
  ('npc_reme', 'Nimm dieses Foto mit. Damit du {z:ihn|sie} nie vergisst – und wir auch nicht.'),
  ('npc_reme', 'Und jetzt hol {z:ihn|sie} zurück, hörst du? Wir warten hier. Alle zusammen.')
])

Q = {"schema": 1, "_hinweis": "Aufträge von Unidad 3 (4.0), Format wie quests-u2.json (voraus, Typen besuche/finde/jagd/sammel). Fundorte der Spuren über u2quest in js/gebiete-u3.js.",
 "quests": [
  {"id": "q3_familia", "typ": "besuche", "npc": "npc_reme", "ort": "u3_casa", "titel": "¿Quién es quién?", "kurz": "Frag die Familie auf der Granja nach {zw}",
   "ziel": {"npcs": ["npc_joaquin", "npc_ramiro", "npc_lupe", "npc_alba", "npc_ruben"]},
   "texte": {
    "auftrag": ["{name}, hilf einer alten Frau. Ich weiß, dass jemand fehlt. Ich spüre es wie einen leeren Stuhl am Tisch.", "Frag die anderen draußen auf dem Hof: deinen Opa, Ramiro, Lupe, Alba und Rubén. Vielleicht erinnert sich jeder an ein kleines Stück.", "Aus vielen kleinen Stücken wird wieder ein ganzer Mensch. Das hoffe ich jedenfalls."],
    "erinnerung": ["Du hast {a} von {b} gefragt. Joaquín ist bei den Pferden, Ramiro beim Traktor, Lupe bei den Hühnern, Alba bei den Kaninchen und Rubén … überall."],
    "besuch": {
     "npc_joaquin": ["Jemand, der fehlt? Hm … Da war jemand, der jeden Morgen mit mir zu Lucero ging. Ganz {{w_tranquilo|tranquil{z:o|a}}}, nie laut.", "Lucero hat {z:ihn|sie} gemocht. Lucero mag nur ruhige Leute."],
     "npc_ramiro": ["Warte, warte … jemand hat über ALLE meine Witze gelacht. Sogar über die schlechten! So jemand war {{w_divertido|divertid{z:o|a}}}.", "So jemanden vergisst man doch nicht! … Oder doch?"],
     "npc_lupe": ["Ich erinnere mich an jemanden, der mir mit den Hühnern geholfen hat. Ohne Murren. Sehr {{w_majo|maj{z:o|a}}}.", "Jemand, der jedes Huhn beim Namen kannte. Sogar Doña Plumas."],
     "npc_alba": ["Da war jemand, der mehr Wörter kannte als ich. Viel mehr. {{w_inteligente}}, richtig {{w_inteligente}}.", "Wir haben zusammen Bücher gelesen. Unter der Decke. Mit Taschenlampe."],
     "npc_ruben": ["Jemand hat mir Huckepack gegeben! Obwohl ich {{w_pesado}} bin. Und obwohl {z:er|sie} {{w_pequeno|pequeñ{z:o|a}}} ist!", "{z:Er|Sie} war gar nicht so {{w_pequeno|pequeñ{z:o|a}}}. Nur ein bisschen. Ich bin kleiner."]},
    "abgabe": ["Ruhig, lustig, nett, klug, klein … und trotzdem stark.", "Jetzt sehe ich {z:ihn|sie} fast vor mir. {zw}! So heißt {z:er|sie}! Das Wort kommt zurück wie ein Vogel ins Nest."],
    "danach": ["{zw}. Ich sage den Namen jetzt jeden Abend, damit er nicht wieder wegfliegt."]}},
  {"id": "q3_retrato", "typ": "sammel", "npc": "npc_alba", "ort": "u3_granja", "titel": "Un retrato de {zw}", "kurz": "Wörter für ein Bild von {zw} sammeln", "voraus": ["q3_familia"],
   "ziel": {"woerter": ["w_tranquilo", "w_divertido", "w_majo", "w_inteligente", "w_pequeno", "w_carinoso", "w_fiel", "w_que_adj"]},
   "texte": {
    "gesperrt": ["Ich würde dir gern helfen, {name}. Aber erst muss Abuela wissen, wen wir suchen. Sprich mit ihr in der Küche."],
    "auftrag": ["{name}, ich habe eine Idee. Ich male ein Bild von {zw} – ein [[retrato]]. Wenn alle es sehen, erinnern sie sich wieder.", "Aber dafür brauche ich die richtigen Wörter. Wie ist {zw}? Ruhig? Lustig? Zutraulich? Treu?", "Sammle die Wörter auf dem Hof und im Haus. Dann teste ich dich, ob sie wirklich passen."],
    "erinnerung": ["Du hast {a} von {b} Wörtern für das Bild. Hör den anderen gut zu – und schau dir die Tiere an. Die Katzen sind zutraulich, Canelo ist treu …"],
    "abgabe": ["Du hast alle Wörter! Dann los: Ich male, du prüfst.", "Aber erst ein kleiner Test. Ich will sicher sein, dass das Bild stimmt."],
    "danach": ["Das Bild hängt jetzt in der Küche, neben dem leeren Rahmen. Abuela schaut es ständig an."]}},
  {"id": "q3_spuren", "typ": "finde", "npc": "npc_joaquin", "ort": "u3_granja", "titel": "Las huellas – Die Spuren der Tiere", "kurz": "Bei den Tieren die Zettel von {zw} finden", "voraus": ["q3_familia"],
   "ziel": {"flags": ["u3_spur_caballo", "u3_spur_gallina", "u3_spur_conejo", "u3_spur_conejillo", "u3_spur_gatito"]},
   "texte": {
    "gesperrt": ["Die Tiere sind unruhig, {name}. Aber sprich erst mit Abuela. Sie weiß, wie es anfängt."],
    "auftrag": ["{zw}. Jetzt weiß ich den Namen wieder. Und weißt du was? Die Tiere haben {z:ihn|sie} nie vergessen.", "Tiere vergessen keine Freunde. Canelo bellt zur Scheune, Lucero schnaubt, die Hühner gackern nachts.", "Ich glaube, {zw} hat bei den Tieren Spuren versteckt. Such beim Pferd, bei den Hühnern, bei den Kaninchen, bei Chispa – und bei Pelusas Kätzchen in der Küche.", "Canelo hilft dir. Er läuft immer zur nächsten Spur. Folge ihm!"],
    "erinnerung": ["Du hast {a} von {b} Spuren. Achte auf Canelo – er bellt dort, wo noch etwas versteckt ist."],
    "abgabe": ["Zeig her … „Noche. Rosa. Escalera. Granero.“ Nacht, Rose, Leiter, Scheune.", "{zw} war in der Nacht in der Scheune. Auf dem Heuboden, oben an der Leiter. Und dort ist jemand mit einer Rose.", "Die Scheune ist seit Tagen von innen verriegelt. Ich gebe dir den Schlüssel. Sei vorsichtig, {name}."],
    "danach": ["Die Scheune ist offen. Ich bleibe hier bei Lucero. Wenn du rufst, komme ich."]}},
  {"id": "q3_jagd", "typ": "jagd", "npc": "npc_lupe", "ort": "u3_granja", "titel": "Ruhe im Hühnerhof", "kurz": "Einen wilden Mascotón besiegen oder fangen",
   "ziel": {"gegner": "mon_mascoton", "anzahl": 1},
   "texte": {
    "auftrag": ["{name}, ich brauche dich. Ein wildes Monster jagt meine [[gallinas]]. Ein Mascotón – groß, zottelig, mit einem Spielzeug im Maul.", "Es versteckt sich in den Büschen und Heuhaufen. Besieg es oder fang es. Hauptsache, meine Hühner haben ihre Ruhe."],
    "erinnerung": ["Der Mascotón ist noch da. Schau in den Heuballen, in den Futtersäcken und im hohen Gras."],
    "abgabe": ["Die Hühner gackern wieder normal! Danke, {name}. Du bist streng – im guten Sinn. Wie ich."],
    "danach": ["Seit der Mascotón weg ist, legen die Hühner wieder Eier. Fast so viele wie früher."]}}
 ]}
json.dump({"schema": 1, "_hinweis": "Dialoge von Unidad 3 (4.0). Format wie dialoge-u2.json. {zw} = Name des Zwillings, {z:a|b} = Form für Pedro|Sofía als Zwilling (js/story-40.js).", "dialoge": D}, open('daten/dialoge-u3.json', 'w'), ensure_ascii=False, indent=1)
json.dump(Q, open('daten/quests-u3.json', 'w'), ensure_ascii=False, indent=1)
print(len(D), 'Dialoge', len(Q['quests']), 'Aufträge')
