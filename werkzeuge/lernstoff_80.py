# lexiGÓ 8.0 – erzeugt daten/lernstoff-u4.json und daten/lernstoff-u5.json
# Wörter und deutsche Bedeutung: Vokabelliste Buch 1 (Unidad 4, Unidad 5, Módulo 1, Módulo 4). Lückensätze, Kontexte, Merkhilfen, Rätsel: eigene Sätze.
# Zeile: id | Spanisch | Deutsch | Gruppe | Lückensatz mit {Lösung} | Kontext | Merkhilfe | Rätsel [| Optionen a;b;c]
import json, re, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'daten')

N4 = [('netz_colegio', 'Die Schule: Räume und Leute', 'T', 'acercate a'), ('netz_mochila', 'Schulsachen (Módulo 1)', 'T', 'acercate a'), ('netz_asignaturas', 'Schulfächer', 'T', 'a acercate'), ('netz_dia', 'Mein Schultag', 'T', 'a b'), ('netz_teatro', 'Mitmachen: Theater, Musik, Gruppe', 'T', 'b'), ('netz_opinar', 'Ja, nein, keine Ahnung', 'G', 'a b'), ('netz_nuestro', 'Unser, euer, dieser', 'G', 'acercate a b'), ('netz_hobbys', 'Hobbys: Was machst du gern? (Módulo 4)', 'T', 'b')]
W4 = {
'netz_colegio': '''
porteria|la portería|die Pförtnerloge|ort|Los visitantes entran por la {portería}.|Das kleine Büro am Eingang der Schule|portería kommt von puerta: das Zimmer an der Tür.|Hier sitzt, wer am Schultor aufpasst.
conserje|el conserje, la conserje|der Pförtner, die Pförtnerin|person|El {conserje} abre la puerta a las ocho.|Er hat alle Schlüssel der Schule|conserje – fast wie „Concierge“ im Hotel.|Diese Person hat alle Schlüssel und schließt die Schule auf.
cerrar|cerrar algo (e → ie)|etw. schließen|verb|El conserje {cierra} la puerta a las cinco.|Eine Tür zumachen|cerrar – e wird zu ie: cierro, cierras, cierra.|Das Gegenteil von öffnen.
aula|el aula (f.)|das Klassenzimmer|ort|En el {aula} trece hay treinta sillas.|Hier findet der Unterricht statt|aula wie die deutsche „Aula“, aber es ist das Klassenzimmer. Weiblich, trotzdem el aula.|Ein Raum mit Tafel und vielen Tischen.
biblioteca|la biblioteca|die Bibliothek|ort|En la {biblioteca} hay muchos libros.|Ein Raum voller Bücher|biblioteca – fast wie „Bibliothek“.|Hier leihst du Bücher aus und bist leise.
gimnasio|el gimnasio|die Turnhalle|ort|En el {gimnasio} jugamos al baloncesto.|Hier hat man Sport|gimnasio – hier macht man Gymnastik. Kein Gymnasium!|Eine große Halle mit Matten und Körben.
laboratorio|el laboratorio|das Labor|ort|En el {laboratorio} hay plantas y agua de colores.|Hier macht man Versuche|laboratorio – „Labor“ steckt schon drin.|Hier blubbert und zischt es in Gläsern.
teatro|el teatro|das Theater|ort|El {teatro} del colegio tiene cien sillas.|Hier wird gespielt und gesungen|teatro – ein „Theater“ ohne h.|Ein Raum mit Bühne und Vorhang.
direccion|la dirección (Pl. las direcciones)|das Sekretariat|ort|La directora está en la {dirección}.|Hier arbeitet die Schulleitung|dirección – hier wird die Schule dirigiert, also geleitet.|Hier gehst du hin, wenn du ein Formular brauchst.
director|el director, la directora|der Direktor, die Direktorin|person|La {directora} presenta el programa.|Leitet die Schule|director, directora – wie „Direktor“, nur mit weicherem Ende.|Diese Person leitet die ganze Schule.
puertas_abiertas|el Día de las puertas abiertas|der Tag der offenen Tür|ausdruck|Hoy es el Día de las puertas {abiertas}.|Alle dürfen die Schule besuchen|Wörtlich: Tag der geöffneten Türen.|An diesem Tag darf jeder die Schule anschauen.
visita|la visita|der Besuch|sache|La {visita} empieza en la portería.|Ein Rundgang mit Gästen|visita – wie „Visite“ beim Arzt: Er kommt zu Besuch.|Gäste kommen vorbei und sehen sich alles an.
programa|el programa (m.)|das Programm|sache|En el {programa} hay teatro, música y fútbol.|Was wann stattfindet|el programa endet auf -a und ist trotzdem männlich.|Darin steht, was es heute alles gibt.
gente|la gente|die Leute|person|En el colegio hay mucha {gente}.|Viele Menschen auf einmal|la gente ist Einzahl: La gente es … – die Leute sind …|Viele Menschen zusammen, im Spanischen Einzahl.
presentar|presentar algo|etw. präsentieren, zeigen|verb|Los alumnos {presentan} el laboratorio.|Etwas vor anderen vorstellen|presentar – wie „präsentieren“.|Du stehst vorn und zeigst allen etwas.
organizar|organizar algo|etw. organisieren|verb|Los profesores {organizan} una fiesta.|Alles planen und vorbereiten|organizar – „organisieren“ mit z.|Planen, einladen, Tische aufstellen.
abierto|estar abierto, estar abierta|geöffnet|adjektiv|La puerta del teatro está {abierta}.|Man kann hineingehen|abierto gehört zu abrir: aufgemacht, also offen.|So ist eine Tür, durch die jeder gehen kann.
''',
'netz_mochila': '''
colegio|el colegio|die Schule (in Spanien: Grundschule und mehr)|ort|El {colegio} está en Villamar.|Hier lernt man|colegio – wie „Kolleg“. Kurz: el cole.|Hier verbringst du jeden Vormittag.
alumno|el alumno, la alumna|der Schüler, die Schülerin|person|Los {alumnos} escriben en la pizarra.|Wer in die Schule geht|alumno – wer „Alumni“ kennt: ehemalige Schüler.|Sitzt in der Klasse und lernt.
mochila|la mochila|der Rucksack|sache|En la {mochila} hay tres libros.|Darin trägst du deine Schulsachen|mochila – mollig und schwer auf dem Rücken.|Du trägst ihn auf dem Rücken, voll mit Heften.
cuaderno|el cuaderno|das Heft|sache|Lola escribe en el {cuaderno} azul.|Zum Hineinschreiben|cuaderno – cuatro (vier) steckt drin: gefaltete Blätter.|Viele leere Seiten, dünner Umschlag.
libro|el libro|das Buch|sache|Este {libro} es de Matemáticas.|Zum Lesen|libro – wie „Libretto“, das kleine Buch zur Oper.|Es hat Seiten und erzählt Geschichten.
lapiz|el lápiz (Pl. los lápices)|der Stift, Bleistift|sache|Escribo con un {lápiz}.|Zum Schreiben und Zeichnen|lápiz, lápices – aus z wird vor e ein c.|Man spitzt ihn, und er wird kürzer.
boli|el boli (= el bolígrafo)|der Kuli|sache|¿Tienes un {boli} azul?|Schreibt mit Tinte|boli – eine kleine bola (Kugel) rollt an der Spitze.|Schreibt blau und macht klick.
estuche|el estuche|die Federmappe|sache|En el {estuche} hay cinco bolis.|Darin sind die Stifte|estuche – das „Etui“ für Stifte.|Alle deine Stifte wohnen darin.
pizarra|la pizarra|die Tafel, das Whiteboard|sache|La profesora escribe en la {pizarra}.|Vorn an der Wand im Klassenzimmer|pizarra – keine Pizza, aber man schreibt die Bestellung darauf.|Groß, vorn an der Wand, voller Kreide.
ejercicio|el ejercicio|die Aufgabe, Übung|sache|El {ejercicio} dos es difícil.|Das löst man im Unterricht|ejercicio – „exerzieren“ heißt üben.|Davon stehen viele im Buch, mit Nummern.
deberes|los deberes|die Hausaufgaben|sache|Por la tarde hago los {deberes}.|Das macht man nach der Schule zu Hause|deber heißt müssen: Das, was man machen muss.|Die Lehrerin gibt sie auf, du machst sie daheim.
horario|el horario (de clase)|der Stundenplan|sache|En el {horario} hay dos horas de Música.|Wann welches Fach dran ist|horario kommt von hora: der Stunden-Plan.|Montag erste Stunde Mathe, zweite Stunde Sport …
examen|el examen (Pl. los exámenes)|die Prüfung, Klassenarbeit|sache|El {examen} de Lengua es el martes.|Hier zeigt man, was man kann|examen – wie „Examen“.|Alle sind still und schwitzen ein bisschen.
ordenador|el ordenador|der Computer|sache|En la biblioteca hay un {ordenador} nuevo.|Mit Bildschirm und Tastatur|ordenador – er „ordnet“ alles für dich.|Bildschirm, Tastatur, Maus.
tableta|la tableta|das Tablet|sache|Leo un libro en la {tableta}.|Flach und zum Wischen|tableta – ein kleines Brett, das leuchtet.|Man wischt darüber, zum Beispiel für dieses Spiel.
pagina_web|la página web|die Webseite|sache|El colegio tiene una {página web}.|Im Internet|página = Seite, web = Web.|Du besuchst sie im Internet.
desayuno|el desayuno|das Frühstück|sache|El {desayuno} es a las siete y media.|Die erste Mahlzeit am Tag|des-ayuno: das Ende vom Fasten in der Nacht.|Mit Brot und Kakao beginnt der Tag.
quiosco|el quiosco|der Kiosk|ort|En el {quiosco} compro una revista.|Ein kleiner Laden für Zeitungen|quiosco – „Kiosk“ mit qu.|Ein Häuschen mit Zeitungen und Kaugummi.
alfabeto|el alfabeto|das Alphabet|sache|El {alfabeto} español tiene la letra ñ.|Von A bis Z|alfabeto – mit f statt ph.|Es beginnt mit A, B, C …
cede|el cedé (Pl. los cedés)|die CD|sache|Mi abuela escucha un {cedé}.|Rund, glänzend, mit Musik|ce-dé: So spricht man C-D auf Spanisch aus.|Eine silberne Scheibe mit Musik.
kilo|el kilo|das Kilo|sache|La mochila pesa siete {kilos}.|So misst man Gewicht|el kilo – wie im Deutschen, nur männlich.|Tausend Gramm.
como_se_dice|¿Cómo se dice … en español?|Wie sagt man … auf Spanisch?|frage|¿{Cómo se dice} «Heft» en español?|Nach einem Wort fragen|se dice = man sagt. Die wichtigste Frage im Unterricht!|Das fragst du, wenn dir ein spanisches Wort fehlt.|Cómo se dice;Cómo te llamas;Cómo se escribe;Qué tal
se_dice|Se dice …|Man sagt …|ausdruck|{Se dice} «cuaderno».|Die Antwort auf ¿Cómo se dice …?|decir = sagen, se dice = man sagt.|So beginnt die Antwort, wenn jemand nach einem Wort fragt.|Se dice;Se escribe;Se llama;Yo paso
como_se_escribe|¿Cómo se escribe …?|Wie schreibt man …?|frage|¿{Cómo se escribe} tu nombre?|Nach der Schreibweise fragen|escribir = schreiben, se escribe = man schreibt.|Das fragst du, wenn du ein Wort hörst und notieren willst.|Cómo se escribe;Cómo se dice;Cómo estás;De dónde
''',
'netz_asignaturas': '''
asignatura|la asignatura|das Schulfach|schulfach|Mi {asignatura} favorita es Música.|Mathe, Sport, Kunst …|asignatura – ein Fach, das dir „zugewiesen“ wird.|Mathe ist eins, Sport auch.
lengua|Lengua (Castellana)|Spanischunterricht|schulfach|En {Lengua} leemos un libro de aventuras.|Das Fach, in dem Spanier ihre Sprache lernen|lengua heißt auch Zunge: Mit ihr spricht man.|In Spanien das Fach für Lesen und Schreiben.
matematicas|Matemáticas (= Mates)|Mathematik|schulfach|En {Matemáticas} escribimos muchos números.|Das Fach mit den Zahlen|Kurz sagt man einfach Mates.|Rechnen, Dreiecke, Zahlen.
naturales|Ciencias Naturales|Naturwissenschaften|schulfach|En Ciencias {Naturales} trabajamos en el laboratorio.|Das Fach über Tiere, Pflanzen und Stoffe|ciencias = Wissenschaften, naturales = von der Natur.|Im Labor, mit Mikroskop.
sociales|Ciencias Sociales|Geschichte und Erdkunde (Gesellschaftslehre)|schulfach|En Ciencias {Sociales} hay un mapa grande.|Das Fach über Länder und Geschichte|sociales – es geht um Menschen und Gesellschaft.|Landkarten, Könige, alte Zeiten.
ed_fisica|Educación Física (f.)|Sportunterricht|schulfach|En Educación {Física} corremos mucho.|Das Fach in der Turnhalle|física – der Körper lernt mit.|Dafür brauchst du Turnschuhe.
musica_f|Música (Schulfach)|Musikunterricht|schulfach|En {Música} cantamos y tocamos el piano.|Das Fach mit Liedern und Instrumenten|Als Fach großgeschrieben: Música.|In diesem Fach singt die ganze Klasse.
plasticas|Artes Plásticas|Kunstunterricht|schulfach|En Artes {Plásticas} hacemos un póster.|Das Fach mit Farbe und Pinsel|artes = Künste. Plastisch heißt: Man formt etwas.|Farbe an den Fingern, Bilder an der Wand.
religion|Religión|Religion (Schulfach)|schulfach|En {Religión} hablamos de fiestas y de historias antiguas.|Das Fach über Glauben|Religión mit Akzent auf dem o.|In diesem Fach geht es um Glauben und Feste.
favorito|favorito, favorita|Lieblings-|adjektiv|El teatro es mi lugar {favorito}.|Was man am liebsten mag|favorito – dein Favorit.|Von allen das Liebste.
''',
'netz_dia': '''
desayunar|desayunar|frühstücken|verb|Por la mañana Nuria {desayuna} con su abuela.|Morgens essen|desayunar ist das Verb zu el desayuno.|Das macht man morgens mit Brot und Kakao.
salir|salir|(hinaus)gehen|verb|Los alumnos {salen} de la clase.|Einen Ort verlassen|salir – ich gehe raus: salgo, mit g!|Von drinnen nach draußen.
salir_de_casa|salir de casa|aus dem Haus gehen|ausdruck|A las ocho menos cuarto {salgo de casa}.|Morgens auf dem Weg zur Schule|salir de = hinausgehen aus.|Jacke an, Tür zu, los geht's.|salgo de casa;estoy en casa;hago deporte;tengo ganas
correr|correr|rennen, laufen|verb|Dani {corre} por el gimnasio.|Schnell zu Fuß|correr – der Kurier rennt.|Schneller als gehen.
llegar|llegar (a)|(an)kommen (in)|verb|El autobús {llega} a Villamar a las nueve.|Am Ziel sein|llegar mit doppeltem l: „jegar“.|Du bist da!
luego|luego|dann, später, nachher|zeitwort|Primero la clase, {luego} el recreo.|Etwas kommt danach|Kennst du von ¡Hasta luego! – Bis später!|Nicht jetzt, sondern etwas später.
despues|después|danach, später|zeitwort|Cantamos y {después} hablamos con la gente.|Etwas kommt danach|después – das „Spät“ hörst du fast.|Erst das eine, … das andere.
mucho|mucho (adv.)|viel, sehr|menge|En la biblioteca leo {mucho}.|Eine große Menge|mucho – „mucho macho“: viel Mann.|Das Gegenteil von wenig.
ya|ya|schon|zeitwort|Son las nueve, la visita {ya} empieza.|Früher als gedacht|ya no = nicht mehr, ya = schon.|Ein ganz kurzes Wort für: früher als gedacht.
de_repente|de repente|plötzlich|zeitwort|Hay luz en el teatro. {De repente} todo está negro.|Ohne Vorwarnung|repente – repetier das nicht, es kommt überraschend!|Huch! Ohne Vorwarnung.|De repente;Por la mañana;A veces;De todo
de_a|de … a …|von … bis … (Wochentage)|zeit|Tengo clase {de} lunes {a} viernes.|Von einem Tag bis zum anderen|de lunes a viernes: die ganze Schulwoche.|So sagst du: Montag bis Freitag.|de … a;en … con;por … sin;y … o
desde_hasta|desde la/las … hasta la/las …|von … bis … (Uhrzeit)|zeit|La visita es {desde las} nueve {hasta las} once.|Von einer Uhrzeit bis zur anderen|hasta kennst du: ¡Hasta luego!|So sagst du: 9 Uhr bis 11 Uhr.|desde las … hasta las;a las … con las;en las … por las;de … a
desde|desde|von, seit|praeposition|Se ve el mar {desde} la ventana.|Der Startpunkt|desde – der Punkt, von dem aus es losgeht.|Das Gegenstück zu hasta: der Anfang.
hasta|hasta|bis|praeposition|El teatro está abierto {hasta} las seis.|Der Endpunkt|¡Hasta luego! – Bis später!|Weiter als dahin geht es nicht.
fin_de_semana|el fin de semana (Pl. los fines de semana)|das Wochenende|zeitraum|El {fin de semana} no tengo clase.|Samstag und Sonntag|fin = Ende, semana = Woche.|Samstag und Sonntag zusammen.
telefono|el teléfono|das Telefon|sache|El {teléfono} está en la portería.|Es klingelt|teléfono – mit f statt ph.|Ring, ring!
hablar_tel|hablar por teléfono|telefonieren|ausdruck|La directora {habla por teléfono}.|Mit jemandem sprechen, der weit weg ist|Wörtlich: durch das Telefon sprechen.|Du redest, aber niemand steht vor dir.|habla por teléfono;hace deporte;está en las nubes;toca el piano
email|el e-mail|die E-Mail|sache|Irene escribe un {e-mail} a su prima.|Digitale Post|el e-mail ist männlich.|Post ohne Briefmarke.
''',
'netz_teatro': '''
grupo|el grupo (de teatro)|die (Theater-)Gruppe|person|El {grupo} de teatro tiene once chicos.|Mehrere, die zusammen etwas machen|grupo – „Gruppe“ mit o.|Alleine ist man keine.
ensayar|ensayar|üben, proben|verb|El grupo {ensaya} todos los martes.|Vor der Aufführung|ensayar – ein Essay ist auch ein Versuch.|Noch mal von vorn, bis alles sitzt.
participar|participar (en algo)|(an etw.) teilnehmen|verb|Veinte alumnos {participan} en el concierto.|Mitmachen|participar – Partizipation: Teil sein.|Nicht nur zuschauen, sondern mitmachen.
cantar|cantar|singen|verb|Nuria {canta} muy bien.|Musik mit der Stimme|cantar – eine Kantate wird gesungen.|Unter der Dusche machen es viele.
formar|formar algo|etw. bilden|verb|Los profesores {forman} cinco grupos.|Aus Teilen ein Ganzes machen|formar – etwas in Form bringen.|Aus vielen Einzelnen eine Gruppe machen.
faltar|faltar|fehlen|verb|En el grupo {falta} una guitarra.|Nicht da sein|faltar – eine Falte, wo etwas fehlt.|Alle sind da, nur einer nicht.
necesitar|necesitar algo|etw. brauchen|verb|{Necesito} un lápiz, por favor.|Ohne geht es nicht|necesitar – „necessary“ ist im Englischen notwendig.|Ohne das kannst du nicht weitermachen.
preferir|preferir + inf. (e → ie)|etw. lieber wollen|verb|Dani {prefiere} jugar al fútbol.|Das eine mehr mögen als das andere|preferir: prefiero, prefieres, prefiere – e wird zu ie.|Lieber das eine als das andere.
tener_que|tener que + inf. (e → ie)|etw. tun müssen|verb|Hoy {tengo que} estudiar.|Es ist Pflicht|tener que: ich habe etwas zu tun, also muss ich.|Ob du willst oder nicht.|tengo que;tengo ganas;me gusta;puedo
ordenar|ordenar algo|etw. aufräumen|verb|Los sábados {ordeno} mi habitación.|Alles an seinen Platz|ordenar – Ordnung machen.|Danach findest du alles wieder.
pensar|pensar algo, pensar en algo/alguien (e → ie)|etw. denken, an etw./jdn denken|verb|{Pienso} mucho en mis abuelos.|Im Kopf|pensar en: Ich denke AN. Pensiv heißt nachdenklich.|Das passiert im Kopf und niemand hört es.
concierto_final|el concierto final|das Abschlusskonzert|sache|El {concierto final} es a las seis.|Das letzte Konzert am Schluss|final = am Ende, wie im Finale.|Die letzte Musik des Tages.
concierto|el concierto|das Konzert|sache|El {concierto} empieza a las ocho.|Musik live|concierto – „Konzert“ mit c.|Bühne, Musik, Applaus.
futbol|el fútbol|der Fußball (Sportart)|sache|El {fútbol} es mi deporte favorito.|Elf gegen elf|fútbol – so klingt „football“ auf Spanisch.|Zwei Tore, ein Ball, 22 Beine … mal zwei.
quijote|Don Quijote|Romanfigur, die gegen Windmühlen kämpft|figur|{Don Quijote} tiene un caballo.|Ritter aus einem berühmten spanischen Roman|Sein Pferd heißt Rocinante, sein Freund Sancho Panza.|Dieser Ritter hält Windmühlen für Riesen.
''',
'netz_opinar': '''
ni_idea|¡Ni idea!|Keine Ahnung!|ausruf|¿Dónde está el conserje? – ¡Ni {idea}!|Wenn du etwas nicht weißt|ni = nicht einmal: nicht einmal eine Idee.|Schulterzucken in zwei Wörtern.
yo_paso|¡Yo paso!|Ich passe.|ausruf|¿Cantar? No, ¡yo {paso}!|Nicht mitmachen wollen|Wie beim Kartenspiel: Ich passe.|Danke, ohne mich!
me_da_igual|Me da igual.|Das ist mir egal.|ausdruck|¿Teatro o música? Me da {igual}.|Beides ist recht|igual – alles gleich, also egal.|Weder dafür noch dagegen.
por_que_no|¿Por qué no?|Warum nicht?|frage|¿Vamos al concierto? – Bueno, ¿{por qué no}?|Halb überzeugt zustimmen|por qué = warum, no = nicht.|So stimmst du zu, wenn du eigentlich keinen Grund dagegen hast.|por qué no;qué tal;y tú;de qué
me_da_corte|me da corte + inf.|es ist mir peinlich, … zu …|ausdruck|Me da {corte} cantar.|Man wird rot|corte = Schnitt: Es schneidet einem das Wort ab.|Die Wangen werden rot.
tener_ganas|tener ganas (de) algo / + inf.|Lust auf etw. haben|ausdruck|¿Tienes {ganas} de ver el teatro?|Etwas gern tun wollen|ganas = Lust. No tengo ganas: keine Lust.|Du willst es richtig gern.
anda|¡Anda!|Komm schon!|ausruf|¡{Anda}, participa en el grupo!|Jemanden überreden|andar = gehen: Na los, geh schon!|So überredest du einen Freund.
es_que|Es que …|Es ist nämlich so, dass …|ausdruck|No puedo. {Es que} tengo un examen.|Eine Ausrede oder Erklärung beginnt|Es que … ist der Anfang jeder guten Ausrede.|So fängt fast jede Ausrede an.|Es que;Ya no;Sí que;De qué
que_pasa|¿Qué pasa?|Was ist los?, Was gibt's?|frage|¿Qué {pasa}? ¿Por qué corres?|Wenn etwas komisch ist|pasar = passieren: Was passiert?|Das fragst du, wenn alle aufgeregt sind.
en_las_nubes|estar en las nubes|in Gedanken sein|ausdruck|Iván no escucha, está en las {nubes}.|Nicht aufpassen, träumen|Wörtlich: in den Wolken sein.|Der Kopf ist weit oben am Himmel.
despistado|despistado, despistada|zerstreut, schusselig|adjektiv|Leo busca su mochila. Es muy {despistado}.|Vergisst ständig etwas|des-pista: ohne Spur, von der Piste abgekommen.|Die Brille auf der Nase suchen.
asi|así|so|gespraech|¡Mira! Se escribe {así}.|Auf diese Weise|así – mit Akzent: a-SÍ.|Du zeigst es vor und sagst: …!
de_que|¿de qué?|über was?, worüber?|fragewort|¿{De qué} habláis?|Nach dem Thema fragen|de = über, qué = was.|Zwei reden, du willst das Thema wissen.|De qué;De dónde;Por qué;A qué
''',
'netz_nuestro': '''
nuestro|nuestro, nuestra|unser, unsere|begleiter|{Nuestra} directora es muy simpática.|Was uns gehört|nuestro mit n wie nosotros.|Es gehört dir und mir.
vuestro|vuestro, vuestra|euer, eure|begleiter|Chicos, ¿dónde está {vuestro} libro?|Was euch gehört|vuestro mit v wie vosotros.|Es gehört euch.
este|este, esta|dieser, diese (hier)|begleiter|{Este} cuaderno es de Lola.|Ganz nah|este – ganz nah, ich kann es anfassen.|Direkt hier bei mir.
ese|ese, esa|dieser, diese da|begleiter|¿Quién es {ese} hombre del traje gris?|Etwas weiter weg|ese – ohne t, dafür weiter weg.|Nicht hier, sondern da drüben.
cuantos|¿cuántos?, ¿cuántas?|wie viel(e)?|fragewort|¿{Cuántos} alumnos hay en el grupo?|Nach der Zahl fragen|cuántos – Quantum: die Menge.|Die Antwort ist eine Zahl.
para|para|für|praeposition|El regalo es {para} mi hermana.|Wer es bekommt|para – parat für dich.|Nicht von mir, sondern … dich.
gafas|las gafas|die Brille|sache|En el laboratorio llevamos {gafas}.|Auf der Nase|gafas ist im Spanischen Mehrzahl: zwei Gläser.|Zwei Gläser auf der Nase.
querido|Querido …, Querida …|Lieber …, Liebe … (im Brief)|ausdruck|{Querida} abuela: ¿Qué tal?|So beginnt ein Brief|querido kommt von querer: gemocht.|Das erste Wort in einem Brief.
abrazo|el abrazo|die Umarmung; im Brief: Herzliche Grüße|sache|Un {abrazo} de tu amiga Nuria.|Arme um jemanden legen|brazo = Arm. Ein a-brazo sind zwei davon.|Zwei Arme, ganz fest.
''',
'netz_hobbys': '''
hacer|hacer algo|etw. machen|verb|¿Qué {haces} por la tarde?|Etwas tun|hacer – ich mache: hago, mit g.|Das häufigste Verb für: etwas tun.
tiempo|el tiempo|die Zeit|sache|Hoy no tengo {tiempo}.|Sie vergeht|tiempo – das Tempo, mit dem die Zeit vergeht.|Man kann sie haben, aber nicht festhalten.
tiempo_libre|el tiempo libre|die Freizeit|ausdruck|En mi {tiempo libre} toco el piano.|Nach Schule und Hausaufgaben|tiempo = Zeit, libre = frei.|Zeit, in der du machst, was du willst.
libre|libre|frei|adjektiv|Esta silla está {libre}.|Niemand sitzt dort|libre – liberal heißt freiheitlich.|Nicht besetzt.
jugar|jugar a algo (u → ue)|etw. spielen (Sport, Spiel)|verb|Dani y Leo {juegan} al fútbol.|Mit Ball oder Karten|jugar: juego, juegas, juega – aus u wird ue.|Mit Ball, Karten oder Würfeln.
futbol_jugar|jugar al fútbol|Fußball spielen|ausdruck|En el recreo jugamos al {fútbol}.|In der Pause auf dem Hof|a + el = al: jugar al fútbol.|Rennen, passen, Tor!
padel|el pádel|das Padel (Sportart)|sache|El {pádel} es como el tenis, pero con paredes.|Tennis mit Wänden|pádel – mit Schlägern ohne Saiten.|Wie Tennis, nur prallt der Ball von Wänden ab.
deporte|el deporte|der Sport|sache|Mi {deporte} favorito es el baloncesto.|Bewegung und Spiel|deporte – „Sport“ steckt fast drin.|Danach bist du verschwitzt.
hacer_deporte|hacer deporte|Sport treiben|ausdruck|Los sábados {hacemos deporte} en el parque.|Sich bewegen|Im Spanischen MACHT man Sport.|Rennen, springen, schwitzen.|hacemos deporte;tocamos el piano;tenemos tiempo;estamos en las nubes
tocar|tocar + instrumento|ein Instrument spielen|verb|Marta {toca} la guitarra.|Musik machen|tocar heißt eigentlich berühren: Man berührt die Tasten.|Nicht jugar! So spielt man ein Instrument.
piano|el piano|das Klavier|sache|El {piano} está en el teatro.|88 Tasten|el piano – leise heißt auf Italienisch piano.|Schwarze und weiße Tasten.
tocar_piano|tocar el piano|Klavier spielen|ausdruck|Lola {toca el piano} en el concierto.|Finger auf den Tasten|tocar für Instrumente, jugar für Sport.|Zehn Finger, 88 Tasten.|toca el piano;juega al fútbol;hace deporte;habla por teléfono
comic|el cómic (Pl. los cómics)|der Comic|sache|Leo lee un {cómic} de dragones.|Bilder mit Sprechblasen|el cómic – mit Akzent auf dem o.|Eine Geschichte in Bildern mit Sprechblasen.
casi|casi|fast|menge|Son {casi} las cinco.|Beinahe|casi – quasi!|Es fehlt nur ganz wenig.
me_gusta|me gusta + inf.|ich … gern|ausdruck|Me {gusta} leer en el parque.|Etwas gern tun|gustar = gefallen: Lesen gefällt mir.|So sagst du, was du gern machst.
me_gusta_mucho|Me gusta mucho.|Das gefällt mir sehr.|ausdruck|¿El teatro? Me gusta {mucho}.|Große Begeisterung|mucho macht es stärker.|Nicht nur ein bisschen, sondern richtig.
no_me_gusta|No me gusta (nada).|Das gefällt mir (gar) nicht.|ausdruck|¿Correr? No me gusta {nada}.|Überhaupt nicht mögen|nada = nichts: kein bisschen.|Daumen ganz nach unten.
que_te_gusta|¿Qué te gusta hacer?|Was machst du gern?|frage|¿Qué te {gusta} hacer en tu tiempo libre?|Nach Hobbys fragen|te gusta = dir gefällt.|Damit fragst du nach Hobbys.
y_a_ti|¿Y a ti?|Und dir?|frage|A mí me gusta cantar. ¿Y a {ti}?|Zurückfragen|Bei gustar fragt man ¿Y a ti?, sonst ¿Y tú?|Die Gegenfrage bei gustar.
a_mi_tambien|A mí también.|Mir auch.|ausdruck|Me gusta el pádel. – A mí {también}.|Zustimmen bei me gusta|Auf „me gusta“ antwortet man mit a mí, nicht mit yo.|Du magst es genauso.
a_mi_tampoco|A mí tampoco.|Mir auch nicht.|ausdruck|No me gusta correr. – A mí {tampoco}.|Zustimmen bei no me gusta|tampoco = auch nicht.|Ihr mögt es beide nicht.
a_mi_no|A mí no.|Mir nicht.|ausdruck|Me gusta el examen. – ¿Sí? ¡A mí {no}!|Widersprechen|Der andere mag es, du nicht.|Der andere mag es, du aber nicht.
a_mi_si|A mí sí.|Mir schon.|ausdruck|No me gusta leer. – ¡A mí {sí}!|Widersprechen|sí mit Akzent: doch!|Der andere mag es nicht, du schon.
'''}
N5 = [('netz_aspecto', 'Aussehen: Wie sieht jemand aus?', 'T', 'acercate a'), ('netz_ciudad', 'In der Stadt', 'T', 'a b'), ('netz_ocio', 'Freizeit und Zeit', 'T', 'a'), ('netz_fiesta', 'Geburtstag und Überraschung', 'T', 'b'), ('netz_animo', 'Wie geht es dir? Was gefällt dir?', 'G', 'a b')]
W5 = {
'netz_aspecto': '''
pelo|el pelo|das Haar|sache|Irene tiene el {pelo} negro.|Auf dem Kopf|pelo – es „pellt“ sich vom Kopf.|Man kämmt und schneidet es.
corto|corto, corta|kurz|adjektiv|Mi abuelo tiene el pelo {corto}.|Nicht lang|corto – kurz, das klingt fast gleich.|Das Gegenteil von lang.
largo|largo, larga|lang|adjektiv|La playa es muy {larga}.|Nicht kurz|largo heißt lang, nicht groß!|Das Gegenteil von kurz.
negro|negro, negra|schwarz|adjektiv|El gato {negro} vive en el cine.|Die Farbe der Nacht|negro ist die Farbe Schwarz, zum Beispiel bei Haar oder Kaffee.|Die Farbe von Kohle.
castano|castaño, castaña|braun (Haar)|adjektiv|Dani tiene el pelo {castaño}.|Die Farbe von Kastanien|castaño kommt von der Kastanie.|So braun wie eine Kastanie.
rubio|rubio, rubia|blond|adjektiv|La chica {rubia} toca la guitarra.|Helles Haar|rubio – hell und golden, nicht rubinrot.|Haar wie Weizen.
rizado|rizado, rizada|lockig|adjektiv|Marta tiene el pelo {rizado}.|Voller Locken|rizado – das Haar macht Risse und Kurven.|Haar wie kleine Spiralen.
liso|liso, lisa|glatt|adjektiv|El pelo de Lola es {liso}.|Ohne Locken|liso – leise und glatt wie Seide.|Das Gegenteil von lockig.
alto|alto, alta|groß (Menschen), hoch|adjektiv|El hombre {alto} no entra por la puerta.|Weit oben|alto – der Alt in der Musik heißt auch „hoch“.|So ist ein Turm oder ein Basketballspieler.
bajo|bajo, baja|klein (Menschen), niedrig|adjektiv|Rubén es {bajo}, pero corre mucho.|Weit unten|bajo – debajo heißt darunter.|Das Gegenteil von alto.
guapo|guapo, guapa|hübsch|adjektiv|¡Qué {guapo} estás en la foto!|Sieht gut aus|guapo – das sagt in Spanien jede Oma zu dir.|Das hört jeder gern über sein Gesicht.
llevar|llevar algo|etw. tragen (Kleidung)|verb|El hombre {lleva} un traje gris.|Jacke, Brille, Hut|llevar mit ll: „jewar“.|Das macht man mit Kleidung oder Brille.
aparato|el aparato de dientes|die Zahnspange|sache|Irene lleva {aparato} de dientes.|Glänzt beim Lachen|diente = Zahn: der Apparat für die Zähne.|Sie macht Zähne gerade.
cual|¿cuál?, ¿cuáles?|welche(r, s)?|fragewort|¿{Cuál} es tu color favorito?|Aus mehreren auswählen|cuál – die Qual der Wahl!|Damit fragst du, wenn es mehrere gibt.
''',
'netz_ciudad': '''
ir|ir (a)|gehen (zu, nach)|verb|Los domingos {vamos} a la playa.|Zu einem Ort|ir ist unregelmäßig: voy, vas, va, vamos.|Zu Fuß oder mit dem Bus zu einem Ort.
a|a|zu, nach, an|praeposition|Voy {a} la tienda.|Die Richtung|a + el = al: Voy al cine.|Nur ein Buchstabe, zeigt die Richtung.|a;de;con;en
adonde|¿adónde?|wohin?|fragewort|¿{Adónde} vamos hoy?|Nach dem Ziel fragen|a + dónde: wo-hin.|Die Antwort beginnt mit a: A la playa.|Adónde;Dónde;De dónde;Cuándo
centro|el centro|das Zentrum|ort|En el {centro} hay muchas tiendas.|Mitten in der Stadt|centro – Zentrum mit c.|Mitten in der Stadt.
playa|la playa|der Strand|ort|En la {playa} jugamos al balón.|Sand und Meer|playa – hier wird geplanscht.|Sand, Wellen, Handtuch.
cine|el cine|das Kino|ort|En el {cine} hay una película de dragones.|Große Leinwand|cine – Cineast heißt Kinofreund.|Popcorn und große Leinwand.
centro_comercial|el centro comercial|das Einkaufszentrum|ort|En el {centro comercial} hay treinta tiendas.|Viele Läden unter einem Dach|comercial – Kommerz: hier wird verkauft.|Viele Läden unter einem Dach.
polideportivo|el polideportivo|das Sportzentrum|ort|En el {polideportivo} hacemos deporte.|Halle, Plätze, Becken|poli = viel, deporte = Sport.|Für viele Sportarten gebaut.
tienda|la tienda|das Geschäft|ort|La {tienda} de guitarras está abierta.|Hier kauft man ein|tienda heißt auch Zelt: Früher verkaufte man im Zelt.|Hier gibt es Regale, Preise und eine Kasse.
jardin|el jardín (Pl. los jardines)|der Garten|ort|La fiesta es en el {jardín}.|Blumen und Rasen|jardín – fast wie „Garten“.|Rasen, Blumen und ein Baum.
dinero|el dinero|das Geld|sache|No tengo {dinero} para el cine.|Münzen und Scheine|dinero – Denare hießen die Münzen in Rom.|In diesem Spiel heißt es Fortuna.
comprar|comprar algo|etw. kaufen|verb|Dani {compra} un regalo.|Im Laden mit Geld|comprar – Geld geben, Ding bekommen.|Du gibst Geld und bekommst etwas dafür.
poder|poder (o → ue)|können|verb|¿{Puedes} ir al cine hoy?|Möglich sein|poder: puedo, puedes, puede – aus o wird ue.|Es ist möglich.
trabajo|el trabajo|die Arbeit|sache|El {trabajo} de mi madre es interesante.|Beruf oder Aufgabe|trabajo – Trab, Trab, an die Arbeit!|Dafür bekommen Erwachsene Geld.
''',
'netz_ocio': '''
baloncesto|el baloncesto|der Basketball (Sportart)|sache|El {baloncesto} es para gente alta y baja.|Ball und Korb|balón = Ball, cesto = Korb.|Der Ball muss von oben in den Korb.
balon|el balón (Pl. los balones)|der Ball|sache|El {balón} está en el agua.|Rund, zum Spielen|balón – wie ein Ballon, nur schwerer.|Rund, rollt und springt.
guitarra|la guitarra|die Gitarre|sache|La {guitarra} tiene seis cuerdas.|Sechs Saiten|guitarra – Gitarre mit u, das man nicht hört.|Sechs Saiten und ein Loch im Bauch.
clases_guitarra|las clases de guitarra|der Gitarrenunterricht|sache|Las {clases} de guitarra son los jueves.|Hier lernt man Akkorde|clases im Plural: Unterricht.|Dort lernst du deine ersten Akkorde.
idea|la idea|die Idee|sache|¡Qué buena {idea}!|Ein Einfall|la idea – Idee mit a.|Eine Glühbirne geht im Kopf an.
vez|la vez (Pl. las veces)|das Mal|zeitraum|Es la primera {vez} que veo el mar.|Einmal, zweimal …|vez, veces – aus z wird c. a veces = manchmal.|Einmal, zweimal, dreimal …
tres_veces|tres veces por semana|drei Mal pro Woche|ausdruck|Hago deporte {tres veces} por semana.|Montag, Mittwoch, Freitag|por semana = pro Woche.|Zum Beispiel Montag, Mittwoch und Freitag.|tres veces;a veces;un rato;muchas gracias
por|por|pro, durch|praeposition|Voy al cine una vez {por} mes.|Wie oft?|por klingt wie pro und heißt es hier auch.|Zweimal … Woche.|por;para;con;sin
todavia|todavía|noch (immer)|zeitwort|¿{Todavía} estás en la playa?|Es dauert an|toda-vía: den ganzen Weg über, immer noch.|Es hat noch nicht aufgehört.
rato|el rato|die Weile|zeitraum|Esperamos un {rato} en la plaza.|Eine kurze Zeit|rato – keine Ratte, nur ein Moment.|Nicht lange, nicht kurz.
''',
'netz_fiesta': '''
cumpleanos|el cumpleaños|der Geburtstag|sache|Hoy es el {cumpleaños} de Irene.|Einmal im Jahr|cumple años: Man erfüllt Jahre. Kurz: el cumple.|Einmal im Jahr wirst du älter.
feliz_cumple|¡Feliz cumpleaños!|Alles Gute zum Geburtstag!|ausruf|¡{Feliz} cumpleaños, Irene!|Gratulieren|feliz = glücklich.|Das rufen alle, wenn die Torte kommt.
felicidades|¡Felicidades!|Herzlichen Glückwunsch!|ausruf|¡{Felicidades}! ¿Cuántos años tienes ahora?|Gratulieren|felicidad = Glück.|Ein einziges Wort zum Gratulieren.
regalo|el regalo|das Geschenk|sache|El {regalo} está en la mochila.|Mit Schleife|regalo – es steht nicht im Regal, es kommt mit Schleife.|Buntes Papier und eine Schleife.
sorpresa|la sorpresa|die Überraschung|sache|¡Chis! La fiesta es una {sorpresa}.|Keiner darf es verraten|sorpresa – „surprise“ auf Spanisch.|Psst! Nicht verraten!
pinata|la piñata|die Piñata (mit Süßigkeiten gefüllte Figur)|sache|La {piñata} tiene forma de estrella.|Man schlägt mit verbundenen Augen darauf|piñata mit ñ: pin-JA-ta.|Augen zu, Stock in die Hand, zuschlagen!
figura|la figura|die Figur|sache|La {figura} es un burro de papel.|Eine Gestalt|figura – Figur mit a.|Ein Tier oder Mensch aus Holz, Ton oder Papier.
carton|el cartón (Pl. los cartones)|der Karton, die Pappe|sache|La piñata es de {cartón}.|Daraus macht man Schachteln|cartón – Karton mit c.|Leicht, braun, daraus sind Pakete.
golosinas|las golosinas|die Süßigkeiten|sache|En la piñata hay {golosinas}.|Bonbons und Schokolade|golosinas – da wird man zum Gourmet.|Schlecht für die Zähne, gut für die Laune.
gracioso|gracioso, graciosa|witzig|adjektiv|El periquito es muy {gracioso}.|Bringt alle zum Lachen|gracioso heißt witzig, nicht graziös.|Darüber lachen alle.
guay|guay (fam.)|toll|adjektiv|¡Qué {guay} es la fiesta!|Umgangssprache unter Freunden|guay spricht man wie „why“.|So sagt man unter Freunden: cool.
que_va|¡Qué va!|Quatsch!|ausruf|¿Estás cansado? – ¡Qué {va}!|Etwas verneinen|Wörtlich: Was geht! Gemeint ist: Ach was!|Ach was! Stimmt doch gar nicht!
contar|contar algo (o → ue)|etw. erzählen|verb|El abuelo {cuenta} una historia.|Eine Geschichte|contar heißt auch zählen: er-zählen!|Es war einmal …
encontrar|encontrar algo/a alguien (o → ue)|etw./jdn finden|verb|No {encuentro} mi mochila.|Das Ende der Suche|encontrar: encuentro, encuentras – aus o wird ue.|Endlich! Da ist es ja!
buscar_a|buscar a alguien|jdn suchen|verb|{Busco a} mi hermano.|Personen brauchen ein a|Bei Personen kommt ein a dazu: Busco a Irene.|Wo steckt diese Person bloß?|Busco a;Busco;Voy a;Tengo a
''',
'netz_animo': '''
enfermo|estar enfermo, estar enferma|krank sein|verb|Leo está {enfermo} y no va al cole.|Im Bett mit Tee|enfermo – in-firm: nicht fest auf den Beinen.|Fieber, Bett und Tee.
cansado|estar cansado, estar cansada|müde sein|verb|Después del partido Dani está {cansado}.|Man gähnt|cansado – ich KANN SO nicht mehr.|Gääähn.
contento|estar contento, estar contenta|zufrieden sein|verb|Irene está {contenta} con el regalo.|Man lächelt|contento – mit dem Inhalt zufrieden.|Alles ist gut, du lächelst.
seguro_estar|estar seguro, estar segura|sicher sein|verb|¿Estás {segura}, Nuria? – Sí, claro.|Kein Zweifel|seguro kennst du schon: sicher, bestimmt.|Du hast keinen Zweifel.
que_tal_sust|¿Qué tal + sust.?|Wie ist …?|frage|¿{Qué tal} la película?|Nach der Meinung fragen|Wie ¿Qué tal?, nur mit einem Ding dahinter.|So fragst du, ob der Film gut war.|Qué tal;Qué hora;Qué va;De qué
me_gustan|me gusta + sust., me gustan + sust.|mir gefällt …, mir gefallen …|ausdruck|Me {gustan} las golosinas.|Mehrere Dinge: gustan mit n|Ein Ding: gusta. Viele Dinge: gustan.|So sagst du, dass du viele Dinge magst.|gustan;gusta;gusto;gustas
te_gusta|¿Te gusta …?, ¿Te gustan …?|Gefällt dir …?, Gefallen dir …?|frage|¿Te {gusta} el cine?|Nach dem Geschmack fragen|te = dir.|Damit fragst du, ob jemand etwas mag.|gusta;gustan;gusto;gustamos
le_gusta|le gusta …, le gustan …|ihm/ihr gefällt …, … gefallen|ausdruck|A Irene le {gusta} la guitarra.|Über den Geschmack anderer sprechen|A Irene le gusta: Der Name kommt mit a davor.|So sagst du, was einer anderen Person gefällt.|gusta;gustan;gusto;gustas
'''}
KONJ = {
 'cerrar': ('cierro cierras cierra cerramos cerráis cierran', 'schließe schließt schließt schließen schließt schließen'), 'presentar': ('presento presentas presenta presentamos presentáis presentan', 'präsentiere präsentierst präsentiert präsentieren präsentiert präsentieren'), 'organizar': ('organizo organizas organiza organizamos organizáis organizan', 'organisiere organisierst organisiert organisieren organisiert organisieren'),
 'desayunar': ('desayuno desayunas desayuna desayunamos desayunáis desayunan', 'frühstücke frühstückst frühstückt frühstücken frühstückt frühstücken'), 'salir': ('salgo sales sale salimos salís salen', 'gehe hinaus|gehst hinaus|geht hinaus|gehen hinaus|geht hinaus|gehen hinaus'), 'correr': ('corro corres corre corremos corréis corren', 'renne rennst rennt rennen rennt rennen'), 'llegar': ('llego llegas llega llegamos llegáis llegan', 'komme an|kommst an|kommt an|kommen an|kommt an|kommen an'),
 'ensayar': ('ensayo ensayas ensaya ensayamos ensayáis ensayan', 'probe probst probt proben probt proben'), 'participar': ('participo participas participa participamos participáis participan', 'nehme teil|nimmst teil|nimmt teil|nehmen teil|nehmt teil|nehmen teil'), 'cantar': ('canto cantas canta cantamos cantáis cantan', 'singe singst singt singen singt singen'), 'formar': ('formo formas forma formamos formáis forman', 'bilde bildest bildet bilden bildet bilden'),
 'necesitar': ('necesito necesitas necesita necesitamos necesitáis necesitan', 'brauche brauchst braucht brauchen braucht brauchen'), 'preferir': ('prefiero prefieres prefiere preferimos preferís prefieren', 'will lieber|willst lieber|will lieber|wollen lieber|wollt lieber|wollen lieber'), 'ordenar': ('ordeno ordenas ordena ordenamos ordenáis ordenan', 'räume auf|räumst auf|räumt auf|räumen auf|räumt auf|räumen auf'), 'pensar': ('pienso piensas piensa pensamos pensáis piensan', 'denke denkst denkt denken denkt denken'),
 'hacer': ('hago haces hace hacemos hacéis hacen', 'mache machst macht machen macht machen'), 'jugar': ('juego juegas juega jugamos jugáis juegan', 'spiele spielst spielt spielen spielt spielen'), 'tocar': ('toco tocas toca tocamos tocáis tocan', 'spiele spielst spielt spielen spielt spielen'), 'faltar': ('falto faltas falta faltamos faltáis faltan', 'fehle fehlst fehlt fehlen fehlt fehlen'),
 'llevar': ('llevo llevas lleva llevamos lleváis llevan', 'trage trägst trägt tragen tragt tragen'), 'ir': ('voy vas va vamos vais van', 'gehe gehst geht gehen geht gehen'), 'comprar': ('compro compras compra compramos compráis compran', 'kaufe kaufst kauft kaufen kauft kaufen'), 'poder': ('puedo puedes puede podemos podéis pueden', 'kann kannst kann können könnt können'), 'contar': ('cuento cuentas cuenta contamos contáis cuentan', 'erzähle erzählst erzählt erzählen erzählt erzählen'), 'encontrar': ('encuentro encuentras encuentra encontramos encontráis encuentran', 'finde findest findet finden findet finden')}

def baue(netze, woerter, eid):
    out = []
    for nid, *_ in netze:
        for z in woerter[nid].strip().split('\n'):
            t = z.split('|'); assert len(t) in (8, 9), (len(t), z)
            i, es, de, g, l, k, h, r = t[:8]; loe = re.findall(r'\{([^}]*)\}', l); assert loe, z
            w = dict(id='w_' + i, es=es, de=de, wortnetz=nid, gruppe=g, luecke=re.sub(r'\{[^}]*\}', '___', l), kontext=k, hinweis=h, raetsel=r)
            if i in KONJ:
                a, b = KONJ[i]; w['konj'] = dict(es=a.split(), de=b.split('|') if '|' in b else b.split()); assert len(w['konj']['es']) == 6 and len(w['konj']['de']) == 6, i
            w['lueckeLoesung'] = ' … '.join(loe)
            if len(t) == 9: w['lueckeOptionen'] = t[8].split(';'); assert w['lueckeLoesung'] in w['lueckeOptionen'], (w['lueckeLoesung'], w['lueckeOptionen'])
            out.append(w)
    return out
def netzliste(N, u): return [dict(id=a, titel=b, art=c, monster=None, abschnitte=[f'b1_{u}_{x}' for x in d.split()]) for a, b, c, d in N]
def abschnitte(u, N, titel):
    o = []
    for k, t, typ, thema, geb in titel: o.append(dict(id=f'b1_{u}_{k}', typ=typ, titel=t, thema=thema, spielbar=True, raum=None, gebiet=geb, wortnetze=[a for a, b, c, d in N if k in d.split()]))
    return o
alt = set()
for f in ['lernstoff', 'lernstoff-u2', 'lernstoff-u3']: alt |= {w['id'] for w in json.load(open(f'{D}/{f}.json'))['woerter']}
def schreibe(u, nr, titel, N, W, A):
    ws = baue(N, W, u); ids = [w['id'] for w in ws]; assert len(set(ids)) == len(ids), [i for i in ids if ids.count(i) > 1]; dop = alt & set(ids); assert not dop, dop; alt.update(ids)
    d = dict(schema=1, stand='23.12.2026 (Version 8.0)', _hinweis=f'Unidad {nr} (Buch 1). Vokabeln und deutsche Bedeutung aus der Liste; alle Sätze, Merkhilfen und Rätsel sind eigene. Erzeugt von werkzeuge/lernstoff_80.py. Die Monster dieser Unidad sind noch Vorschläge (js/vorschau-80.js), die Netze haben deshalb monster: null.',
             einheit=dict(id=f'b1_{u}', typ='unidad', nummer=nr, titel=titel, spielbar=True, abschnitte=abschnitte(u, N, A)), wortnetze=netzliste(N, u), monster=[], woerter=ws)
    json.dump(d, open(f'{D}/lernstoff-{u}.json', 'w'), ensure_ascii=False, indent=1); print(u, len(ws), {n[0]: sum(w['wortnetz'] == n[0] for w in ws) for n in N})
schreibe('u4', 4, 'En nuestro colegio', N4, W4, [('acercate', '¡Acércate!', 'acercate', 'Räume, Schulsachen, nuestro/vuestro', 'u4_patio'), ('a', '¿Qué hay hoy?', 'A', 'Schulfächer, Tagesablauf', 'u4_patio'), ('b', '¡Yo paso!', 'B', 'tener que, preferir, Hobbys mit gustar', 'u4_patio')])
schreibe('u5', 5, 'En la ciudad', N5, W5, [('acercate', '¡Acércate!', 'acercate', 'Aussehen beschreiben', 'u5_centro'), ('a', '¿Adónde vamos?', 'A', 'ir a, poder, Orte in der Stadt', 'u5_centro'), ('b', '¡Feliz cumpleaños!', 'B', 'gustar, Geburtstag, estar + Adjektiv', 'u5_centro')])
