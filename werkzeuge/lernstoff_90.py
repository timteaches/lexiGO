# lexiGÓ 9.0 / 10.0 – erzeugt daten/lernstoff-u6.json, daten/lernstoff-u7.json und daten/lernstoff-m23.json (Lücken aus Módulo 2 und 3)
# Wörter und deutsche Bedeutung: Vokabelliste Buch 1. Lückensätze, Kontexte, Merkhilfen, Rätsel: eigene Sätze. Zeilenformat wie werkzeuge/lernstoff_80.py
import json, os, re
HIER = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HIER, 'lernstoff_80.py')).read().split('alt = set()')[0])
N6 = [('netz_valencia', 'Unterwegs in der Stadt', 'T', 'acercate a'), ('netz_lugares', 'Berühmte Orte in Valencia', 'T', 'acercate'), ('netz_museo', 'Museum: alt, modern, schön', 'T', 'acercate b'), ('netz_mar', 'Meer und Aquarium', 'T', 'acercate'), ('netz_camino', 'Der Weg: rechts, links, geradeaus', 'T', 'a'), ('netz_vamos', 'Komm! Geh! Pass auf!', 'G', 'a b'), ('netz_pedir', 'Einkaufen und bestellen', 'T', 'b'), ('netz_ademas', 'Deswegen, übrigens, vor allem', 'G', 'acercate b')]
W6 = {
'netz_valencia': '''
ciudad|la ciudad|die Stadt|ort|Valencia es una {ciudad} grande.|Viele Häuser, viele Menschen|ciudad: Im Englischen heißt es city, der Anfang klingt fast gleich.|Größer als ein Dorf, mit Metro und Museen.
calle|la calle|die Straße|ort|Mi {calle} tiene muchos árboles.|Hier fahren Autos und stehen Häuser|calle sprichst du „KA-je“.|Sie hat einen Namen, und jedes Haus hat eine Nummer.
barrio|el barrio|das Stadtviertel|ort|En mi {barrio} hay dos parques.|Ein Teil der Stadt|barrio, die eigene Ecke der Stadt.|Ein Stück Stadt, in dem sich die Nachbarn kennen.
edificio|el edificio|das Gebäude|ort|Este {edificio} tiene diez pisos.|Es hat Wände, Türen und Stockwerke|edificio: Denk an Edith, sie wohnt im edificio.|Haus, Turm oder Schule, alles ist eins davon.
museo|el museo|das Museum|ort|En el {museo} hay dragones de papel.|Man geht hinein, um etwas anzusehen|museo ist das Museum ohne m am Ende.|Hier hängen Bilder, und anfassen ist verboten.
mercado|el mercado|der Markt|ort|Compramos la fruta en el {mercado}.|Viele Stände mit Essen|mercado, dort kauft man Merkwürdiges und Leckeres.|Obst, Fisch und Käse, alles unter einem Dach.
estadio|el estadio|das Stadion|ort|El partido es en el {estadio}.|Hier spielen Fußballmannschaften|estadio ist das Stadion mit einem e davor.|Vierzigtausend Menschen rufen ¡Gol!
paseo|el paseo|der Spaziergang|sache|Hacemos un {paseo} por el parque.|Langsam gehen, ohne Eile|paseo: Man passiert dabei viele schöne Ecken.|Gehen ohne Ziel, nur weil es schön ist.
folleto|el folleto|der Prospekt|sache|En el {folleto} hay un plano de la ciudad.|Gefaltetes Papier mit Informationen|folleto ist ein kleines Blatt, wie eine Folie zum Falten.|Den bekommt man in der Touristeninformation.
visitar|visitar a alguien|jdn besuchen|verb|El domingo {visitamos} a la abuela.|Zu jemandem hingehen|visitar passt zu la visita, dem Besuch.|Du klingelst bei Oma und bleibst zum Kaffee.
bicicleta|la bicicleta (= la bici)|das Fahrrad|sache|Mi {bicicleta} es roja.|Zwei Räder, zwei Pedale|bicicleta: bi heißt zwei, also zwei Räder.|Es hat zwei Räder und eine Klingel.
ir_en_bici|ir en bicicleta|Fahrrad fahren|ausdruck|Los domingos {voy en bicicleta} por el parque.|Unterwegs auf zwei Rädern|ir en plus Fahrzeug: So sagst du, womit du fährst.|Treten, lenken, klingeln.|voy en bicicleta;estoy en casa;tomo el sol;tengo sed
autobus|ir en autobús (= en bus)|Bus fahren|ausdruck|Hoy {vamos en autobús} al cole.|Unterwegs mit vielen Leuten auf der Straße|autobús, der Akzent sitzt auf dem u.|Du wartest an der Haltestelle und steigst ein.|vamos en autobús;vamos a pie;vamos en bicicleta;estamos en clase
metro|ir en metro|Metro fahren|ausdruck|{Voy en metro} al centro.|Unterwegs unter der Erde|metro ist die Untergrundbahn, nicht das Maßband.|Unter der Stadt rauscht ein Zug.|Voy en metro;Voy a pie;Voy en bicicleta;Voy a clase
a_pie|ir a pie|zu Fuß gehen|ausdruck|El cole está cerca, {voy a pie}.|Unterwegs ohne Fahrzeug|pie heißt Fuß: ir A pie, nicht en pie.|Ohne Bus, ohne Rad, ohne Metro.|voy a pie;voy en metro;voy en autobús;voy en bicicleta
''',
'netz_lugares': '''
artes_ciencias|la Ciudad de las Artes y de las Ciencias|weiße, moderne Museumsstadt in Valencia|ort|La Ciudad de las {Artes} y de las Ciencias es muy moderna.|Weiße Gebäude, die wie Schiffe aussehen|Wörtlich: Stadt der Künste und der Wissenschaften.|Weiße Gebäude in Valencia, die aussehen wie Raumschiffe.|Artes;Casas;Plazas;Playas
oceanografic|el Oceanogràfic|großes Aquarium in Valencia|ort|En el {Oceanogràfic} hay animales marinos.|Haie, Quallen und Pinguine|Oceanogràfic: der Ozean steckt vorne drin.|Hier schwimmen in Valencia die Haie hinter Glas.|Oceanogràfic;Mestalla;Mercado Central;Turia
malvarrosa|la Playa de la Malvarrosa|Strand in Valencia|ort|En la Playa de la {Malvarrosa} tomamos el sol.|Sand mitten in der Stadt|malva und rosa sind zwei Farben: ein Strand wie ein Sonnenuntergang.|Der bekannteste Strand von Valencia.|Malvarrosa;Virgen;Plaza;Naranja
plaza_virgen|la Plaza de la Virgen|Platz im Zentrum von Valencia|ort|En la Plaza de la {Virgen} hay una fuente.|Das Herz der Altstadt|Hier steht der Brunnen, an dem sich alle treffen.|Ein Platz mit Brunnen mitten in der Altstadt.|Virgen;Playa;Bici;Naranja
mercado_central|el Mercado Central|große Markthalle in Valencia|ort|En el Mercado {Central} compramos naranjas.|Kuppeln, Kacheln und tausend Gerüche|central heißt: mitten in der Stadt.|Die Halle in Valencia mit den meisten Orangen.|Central;Moderno;Marino;Final
turia|el Jardín del Turia|Stadtpark in Valencia|ort|En el Jardín del {Turia} vamos en bici.|Ein Park in einem alten Flussbett|Früher floss hier der Fluss Turia. Heute fahren dort Räder.|Ein langer Park, in dem früher ein Fluss war.|Turia;Teatro;Tenis;Trabajo
mestalla|el Estadio de Mestalla|Stadion in Valencia|ort|El partido es en el Estadio de {Mestalla}.|Steile Tribünen, laute Fans|Mestalla ist das Zuhause vom Valencia Club de Fútbol.|In diesem Stadion in Valencia wird Fußball gespielt.|Mestalla;Mallorca;Malvarrosa;Medianoche
valencia_cf|el Valencia Club de Fútbol|Fußballverein aus Valencia|sache|El Valencia {Club} de Fútbol tiene un murciélago en el escudo.|Elf Leute und eine Fledermaus im Wappen|Club de Fútbol heißt Fußballclub.|Elf Spieler und eine Fledermaus im Wappen.|Club;Cine;Curso;Campo
paella|la paella valenciana|Reisgericht aus Valencia|essen|La {paella} valenciana es un plato de arroz.|Aus der großen flachen Pfanne|paella heißt eigentlich die Pfanne.|Gelber Reis aus einer riesigen Pfanne.
fallas|las Fallas|Frühlingsfest in Valencia|sache|En marzo hay {Fallas} en Valencia.|Riesige Figuren aus Pappe und viel Feuerwerk|Fallas: Am Ende fallen die Figuren den Flammen zum Opfer.|Riesige Figuren aus Pappe, und am Ende brennt alles.|Fallas;Mates;Naturales;gafas
''',
'netz_museo': '''
moderno|moderno, moderna|modern|adjektiv|El museo es nuevo y muy {moderno}.|Aus der heutigen Zeit|moderno, wie modern, nur mit o oder a.|Glas, Stahl und nichts Verstaubtes.
antiguo|antiguo, antigua|alt|adjektiv|El castillo es muy {antiguo}.|Aus einer lange vergangenen Zeit|antiguo ist wie „antik“.|So ist eine Burg, aber nicht dein Handy.
historico|histórico, histórica|historisch|adjektiv|El centro {histórico} tiene calles pequeñas.|Wo viel Geschichte passiert ist|histórico, das h bleibt stumm.|So nennt man den Teil der Stadt mit viel Geschichte.
bonito|bonito, bonita|schön, hübsch|adjektiv|¡Qué {bonita} es la playa!|Etwas gefällt den Augen|bonito, ein Bonbon für die Augen.|Das sagst du zu einem Sonnenuntergang.
ideal|ideal|ideal|adjektiv|El parque es {ideal} para ir en bici.|Genau richtig, besser geht es nicht|Gleich geschrieben, aber betont wird das a.|Es könnte nicht besser passen.
caro|caro, cara|teuer|adjektiv|Un helado por siete euros es muy {caro}.|Kostet viel Geld|caro, das Geld ist ganz schnell gar.|So ist etwas, wenn dein Taschengeld nicht reicht.
mono|mono, mona (fam.)|niedlich|adjektiv|¡Tu gatito es muy {mono}!|Klein und zum Knuddeln|un mono ist auch ein Affe. Und der ist niedlich.|Kätzchen, Babys und kleine Enten sind das.
arte|el arte|die Kunst|sache|Me gusta el {arte} moderno.|Bilder, Skulpturen, Musik|arte, wer es macht, ist ein Artist.|Maler und Bildhauer machen sie.
obra|la obra|das Werk|sache|Esta {obra} es de una artista joven.|Etwas, das jemand geschaffen hat|obra: Die Oper ist auch ein Werk.|Ein Bild, ein Buch oder ein Theaterstück ist eins.
obra_de_arte|la obra de arte|das Kunstwerk|sache|En el museo hay una {obra de arte} de papel.|Hängt im Museum an der Wand|obra ist das Werk, arte die Kunst.|Der Künstler schuf es, das Museum bewacht es.
experimento|el experimento|das Experiment|sache|El {experimento} hace ¡bum!|Man probiert aus, was passiert|Ein Experiment mit o am Ende.|Zwei Flüssigkeiten, ein Knall, viel Rauch.
pelicula_3d|la película 3D|der 3D-Film|sache|Para la {película} 3D necesitas gafas.|Kino mit besonderer Brille|3D liest man „tres de“.|Der Hai kommt aus der Leinwand auf dich zu.|película;botella;tortilla;calle
actividad|la actividad (Pl. las actividades)|die Aktivität, die Beschäftigung|sache|El museo tiene una {actividad} para jóvenes.|Etwas, das man unternimmt|actividad, dabei ist man aktiv.|Klettern, Basteln, Tanzen: alles ist eine.
joven|el/la joven (Pl. los jóvenes)|der/die Jugendliche|person|En el taller hay veinte {jóvenes}.|Kein Kind mehr, noch nicht erwachsen|joven heißt auch jung. Plural mit Akzent: jóvenes.|Zwischen Kind und Erwachsenem.
imposible|imposible|unmöglich|adjektiv|Ir a pie a la Luna es {imposible}.|Es geht nicht|im-posible: nicht möglich.|Ein Elefant im Rucksack? Das ist es.
mucho_adj|mucho, mucha|viel, viele|adjektiv|En la playa hay {mucha} gente.|Eine große Menge|Vor einem Nomen passt es sich an: mucho, mucha, muchos, muchas.|Das Gegenteil von wenig.|mucha;muy;mucho;poco
poco|poco, poca|wenig, wenige|adjektiv|Tengo {poco} dinero, solo un euro.|Eine kleine Menge|un poco kennst du schon: ein bisschen.|Fast nichts mehr da.|poco;poca;muy;mucha
''',
'netz_mar': '''
mar|el mar|das Meer|ort|Nadamos en el {mar}.|Salzig und riesig|el mar ist männlich, obwohl das Meer weit und weich ist.|Salziges Wasser bis zum Horizont.
sol|el sol|die Sonne|sache|El {sol} es muy fuerte a las dos.|Scheint am Tag|Der Solarstrom kommt vom sol.|Morgens geht sie auf, abends unter.
tomar_el_sol|tomar el sol|sonnenbaden|ausdruck|En la playa me gusta {tomar el sol}.|Auf dem Handtuch liegen|Wörtlich: die Sonne nehmen.|Handtuch, Sonnencreme, nichts tun.|tomar el sol;tomar algo;tocar el piano;tener sed
nadar|nadar|schwimmen|verb|Marea {nada} en el mar.|Sich im Wasser bewegen|nada heißt auch „nichts“: Ohne Schwimmen geht im Meer nichts.|Fische können es, ohne es zu lernen.
acuario|el acuario|das Aquarium|ort|En el {acuario} vive un pulpo.|Fische hinter Glas|acuario, da steckt agua drin, das Wasser.|Wasser hinter Glas, und jemand schaut zurück.
animal_marino|el animal marino|das Meerestier|tier|El pulpo es un {animal marino}.|Lebt im Meer|marino kommt von mar.|Krake, Hai und Qualle sind das.|animal marino;animal de granja;gatito;amigo
tiburon|el tiburón (Pl. los tiburones)|der Haifisch|tier|El {tiburón} tiene muchos dientes.|Drei Reihen Zähne|tiburón, im Plural fällt der Akzent weg: tiburones.|Er hat drei Reihen Zähne und eine dreieckige Flosse.
dormir|dormir (o → ue)|schlafen|verb|El gato {duerme} todo el día.|Nachts mit geschlossenen Augen|dormir: Im Dornröschenschloss tun es alle.|Augen zu, bis morgen.
pasar_noche|pasar la noche|übernachten|ausdruck|Vamos a {pasar la noche} en el campamento.|Bis zum Morgen bleiben|Wörtlich: die Nacht verbringen.|Schlafsack, Zahnbürste und erst morgen heim.|pasar la noche;pasar la tarde;abrir la puerta;tomar el sol
aprender|aprender|lernen|verb|En clase {aprendemos} español.|Danach weiß man mehr|aprender: Der Lehrling heißt auf Französisch „apprenti“.|Vorher kannst du es nicht, danach schon.
sobre|sobre|über|gruppe|Leo un libro {sobre} animales marinos.|Das Thema nennen|sobre sagt, worum es geht.|Ein Buch … Haie.|sobre;desde;hasta;debajo
''',
'netz_camino': '''
disculpa|¡Disculpa!|Entschuldige!|ausruf|¡{Disculpa}! ¿Dónde está el museo?|So sprichst du jemanden höflich an|dis-culpa: ohne Schuld.|Damit beginnst du, wenn du nach dem Weg fragst.
por_aqui|por aquí|hier (in der Nähe)|ausdruck|¿Hay un quiosco {por aquí}?|In dieser Gegend|aquí kennst du: hier. por aquí: hier irgendwo.|Gibt es … einen Bäcker? Irgendwo in der Gegend?|por aquí;por eso;por favor;por fin
cerca|cerca (de)|in der Nähe (von)|adverb|El parque está {cerca} de mi casa.|Nicht weit weg|cerca, das liegt gleich um die Ecke.|Zwei Minuten zu Fuß, das ist …
lejos|lejos|weit (weg)|adverb|La Luna está muy {lejos}.|Nicht in der Nähe|lejos sprichst du „LE-chos“.|Der Mond ist es, der Bäcker nicht.
todo_recto|todo recto|geradeaus|ausdruck|Sigue {todo recto} hasta la plaza.|Nicht abbiegen|recto ist der rechte Winkel. Aber gehen heißt es geradeaus!|Weder links noch rechts.|todo recto;a la derecha;a la izquierda;de repente
derecha|a la derecha (de)|rechts (von)|ausdruck|El museo está {a la derecha}.|Die Seite, auf der die meisten schreiben|derecha hat ein R wie rechts.|Gegenteil von links.|a la derecha;a la izquierda;todo recto;a las diez
izquierda|a la izquierda (de)|links (von)|ausdruck|Gira {a la izquierda} en la plaza.|Die Seite, auf der das Herz schlägt|izquierda ist lang wie der Umweg, wenn man falsch abbiegt.|Gegenteil von rechts.|a la izquierda;a la derecha;todo recto;a las dos
girar|girar|abbiegen|verb|{Gira} a la derecha en la fuente.|Die Richtung ändern|girar: Eine Giraffe dreht den Hals.|An der Kreuzung nicht geradeaus.
seguir|seguir (e → i)|weitergehen|verb|{Sigue} todo recto.|Nicht stehen bleiben|seguir: ich gehe weiter heißt sigo.|Nicht anhalten!
cruzar|cruzar algo|etw. überqueren|verb|{Cruza} la calle con cuidado.|Auf die andere Seite gehen|cruzar: Ein Kreuz (cruz) steckt drin, wie bei der Kreuzung.|Von einer Seite der Straße zur anderen.
coger|coger algo|(eine Straße) nehmen, etw. nehmen|verb|{Coge} la segunda calle a la izquierda.|Eine Straße wählen oder etwas in die Hand nehmen|coger: ich nehme heißt cojo, mit j.|Die zweite Straße, den Bus oder einen Apfel.
primera_calle|la primera calle|die erste Straße|ausdruck|Coge la {primera} calle a la derecha.|Nummer eins|primera wie Premiere: das erste Mal.|Gleich die Nummer eins, nicht weiterlaufen.|primera;segunda;tercera;última
segunda_calle|la segunda calle|die zweite Straße|ausdruck|Gira en la {segunda} calle.|Nummer zwei|segunda wie die Sekunde: der zweite Schritt.|Eine vorbeilassen, dann abbiegen.|segunda;primera;tercera;pequeña
tercera_calle|la tercera calle|die dritte Straße|ausdruck|Mi casa está en la {tercera} calle.|Nummer drei|tercera: drei ist tres.|Zwei vorbeilassen, dann abbiegen.|tercera;primera;segunda;larga
enfrente_de|enfrente de|gegenüber von|ausdruck|El quiosco está {enfrente} del parque.|Auf der anderen Seite|enfrente: Stirn an Stirn, von Angesicht zu Angesicht.|Nur die Straße liegt dazwischen.|enfrente;encima;detrás;dentro
por_durch|por (la ciudad)|durch (die Stadt)|gruppe|Hacemos un paseo {por} la ciudad.|Der Weg führt hindurch|por kennst du schon: tres veces por semana. Hier heißt es durch.|Ein Spaziergang … den Park.|por;para;sobre;desde
entrar|entrar|hereinkommen, eintreten|verb|Los alumnos {entran} en el museo.|Von draußen nach drinnen|entrar, auf dem Schild steht ENTRADA.|Tür auf, und du bist drin.
''',
'netz_vamos': '''
ven|¡ven!|komm!|ausruf|¡{Ven}! ¡Aquí hay un pulpo!|Jemand soll zu dir kommen|ven kommt von venir. Kurz und schnell.|Das rufst du und winkst mit der Hand.|Ven;Sal;Haz;Ten
sal|¡sal!|geh raus!|ausruf|¡{Sal} de mi habitación!|Jemand soll einen Raum verlassen|sal heißt auch Salz: Das kommt auch aus dem Streuer raus.|Das ruft die große Schwester an ihrer Zimmertür.|Sal;Ven;Haz;Ten
haz|¡haz!|mach!|ausruf|¡{Haz} los deberes!|Jemand soll etwas tun|haz kommt von hacer.|Das sagt Mamá, und dann kommt „die Hausaufgaben“.|Haz;Ven;Sal;Ten
ten_cuidado|¡ten cuidado!|sei vorsichtig!|ausruf|¡{Ten} cuidado! ¡Un tiburón!|Warnen|Wörtlich: Hab Vorsicht!|Das rufst du, wenn eine Bananenschale im Weg liegt.|Ten;Ven;Sal;Haz
tener_cuidado|tener cuidado (con)|aufpassen (auf)|ausdruck|Tienes que tener {cuidado} con los coches.|Vorsichtig sein|cuidado steht auch auf Warnschildern.|An der Straße und bei heißer Suppe wichtig.|cuidado;ganas;sed;años
venir|venir (e → ie)|kommen|verb|¿{Vienes} a la fiesta?|Zum Sprecher hin|venir: ich komme heißt vengo.|Das Gegenteil von gehen.
dejar|dejar algo|etw. lassen|verb|{Dejo} la mochila en casa.|Etwas an einem Ort zurücklassen|dejar: Man lässt es einfach da.|Den Schirm im Bus … Passiert ständig.
sacar|sacar algo (de)|etw. herausholen (aus)|verb|Ximo {saca} un paquete de la mochila.|Von innen nach außen|sacar: aus dem Sack holen.|Aus dem Rucksack, aus der Tasche, aus dem Hut.
pasar_rein|pasar|hineingehen|verb|¡{Pasa}, la puerta está abierta!|Jemanden hereinbitten|pasar heißt vieles. An der Tür heißt es: Komm rein!|Es klopft, und du rufst: …!
que_te_pasa|¿Qué te pasa?|Was ist los mit dir?|frage|¿Qué te {pasa}? ¿Estás enfermo?|Jemand sieht unglücklich aus|¿Qué pasa? kennst du. Mit te: mit dir.|Das fragst du eine Freundin, die ganz still ist.|pasa;gusta;llama;dice
que_pinta|¿Qué pinta tenéis?|Wie seht ihr denn aus?|frage|¡Chicos! ¿Qué {pinta} tenéis?|Zwei stehen voller Schlamm vor der Tür|pinta, wie pintado: angemalt.|Das ruft Oma, wenn ihr aus der Pfütze kommt.|pinta;hora;idea;sed
tener_sed|tener sed|Durst haben|ausdruck|{Tengo sed}. ¿Hay agua?|Der Hals ist trocken|Wie bei tener hambre: Durst „hat“ man.|Du brauchst dringend ein Glas Wasser.|Tengo sed;Tengo hambre;Tengo ganas;Tengo doce años
botella|la botella (de)|die Flasche|sache|En la mochila hay una {botella} de agua.|Daraus trinkt man|botella ist der Bottich in klein.|Aus Glas oder Plastik, mit Deckel.
adeu|Adéu (auf Valencianisch)|Tschüss|ausruf|En Valencia dicen «{Adéu}».|Abschied auf Valencianisch|Adéu ist Valencianisch, adiós ist Spanisch.|So verabschiedet man sich in Valencia.|Adéu;Hola;Gracias;Vale
''',
'netz_pedir': '''
algo_mas|¿Algo más?|Noch etwas?|frage|Un kilo de naranjas. – ¿{Algo} más?|Die Verkäuferin fragt weiter|algo ist etwas, más ist mehr.|Das fragt die Verkäuferin, wenn du schon etwas im Korb hast.|Algo;Nada;Poco;Casi
y_para_ti|¿Y para ti?|Und für dich?|frage|Un helado para Ana. ¿Y para {ti}?|Der Nächste ist dran|ti ohne Akzent, mí mit Akzent.|Alle haben bestellt, nur du noch nicht.|ti;tú;yo;él
de_beber|¿Y de beber?|Und zu trinken?|frage|Una tortilla. – ¿Y de {beber}?|Nach dem Essen kommt das Getränk|beber heißt trinken.|Das Essen ist bestellt, der Kellner fragt weiter.|beber;comer;leer;ver
cuanto_es|¿Cuánto es?|Wie viel macht das?|frage|¿{Cuánto} es? – Son tres euros.|Nach dem Preis fragen|cuántos kennst du schon: wie viele.|Das fragst du, bevor du den Geldbeutel öffnest.|Cuánto;Cómo;Cuándo;Quién
aqui_tiene|Aquí tiene.|Bitte. (beim Bezahlen)|ausdruck|Son cinco euros. – {Aquí tiene}.|Du gibst das Geld|Wörtlich: Hier haben Sie.|Das sagst du, während du das Geld hinlegst.|Aquí tiene;Allí está;Lo siento;No sé
vendedor|el vendedor, la vendedora|der Verkäufer, die Verkäuferin|person|La {vendedora} pesa las naranjas.|Arbeitet am Marktstand|vender heißt verkaufen.|Steht hinter dem Stand und wiegt das Obst.
euro|el euro|der Euro|sache|El helado cuesta dos {euros}.|Damit bezahlt man|el euro sprichst du „E-uro“.|Hundert Cent.
centimo|el céntimo|der Cent|sache|Son dos euros y diez {céntimos}.|Kleine Münze|céntimo, da steckt cien drin: hundert.|Hundert davon sind ein Euro.
jamon|el jamón|der Schinken|essen|Un bocadillo de {jamón}, por favor.|Wird in dünne Scheiben geschnitten|jamón hängt in Spanien am Stück von der Decke.|Dünne rosa Scheiben auf dem Brot.
queso|el queso|der Käse|essen|El {queso} es de leche de oveja.|Manchmal mit Löchern|queso, sag „KE-so“ und lächle: Käse!|Mäuse sollen ihn lieben.
tortilla|la tortilla|das Kartoffelomelett|essen|La {tortilla} tiene huevos y patatas.|Rund und goldgelb|In Mexiko ist es ein Fladen, in Spanien ein Omelett.|Eier, Kartoffeln, Pfanne, fertig.
naranja|la naranja|die Orange|essen|En Valencia hay muchas {naranjas}.|Wächst an Bäumen in Valencia|naranja: Aus una naranja wurde im Deutschen die Orange.|Außen und innen hat sie dieselbe Farbe.
helado|el helado|das Eis|essen|Un {helado} de limón, por favor.|Kalt und süß|helado kommt von helar, frieren.|Es schmilzt schneller, als du schlecken kannst.
hambre|el hambre (f.)|der Hunger|sache|Tengo {hambre}. ¿Comemos?|Der Bauch knurrt|el hambre, aber mucha hambre: Es ist weiblich.|Dein Bauch knurrt laut.
''',
'netz_ademas': '''
pronto|pronto|bald|adverb|¡Hasta {pronto}!|In kurzer Zeit|prompt klingt ähnlich: schon ganz bald.|Nicht jetzt, aber auch nicht in hundert Jahren.
por_eso|por eso|deswegen|ausdruck|Tengo sed, {por eso} bebo agua.|Einen Grund nennen|eso ist das da: wegen dem da.|Es regnet, … nehme ich den Schirm.|por eso;por favor;por aquí;por fin
para_inf|para + inf.|um zu + Inf.|gruppe|Voy al centro {para} comprar un regalo.|Den Zweck nennen|para plus Verb in der Grundform.|Ich gehe zum Markt, … Obst zu kaufen.|para;por;pero;porque
por_cierto|por cierto|übrigens|ausdruck|{Por cierto}, mañana no hay clase.|Ein neues Thema einstreuen|cierto heißt sicher, wahr.|Ach ja, da fällt mir noch etwas ein …|Por cierto;Por favor;Por la tarde;Por aquí
sobre_todo|sobre todo|vor allem|ausdruck|Me gusta la fruta, {sobre todo} las naranjas.|Das Wichtigste betonen|Wörtlich: über allem.|Alles ist gut, aber das ganz besonders.|sobre todo;de todo;todo recto;sobre
pasar_zeit|pasar (tiempo)|(Zeit) verbringen|verb|{Paso} la tarde en el parque.|Einen Nachmittag irgendwo sein|Die Zeit passiert, und du bist dabei.|Den ganzen Sommer am Meer …
algo|algo|etwas|gruppe|¿Quieres {algo} de beber?|Nicht genau gesagt, was|algo, aber nicht alles.|Nicht nichts, aber auch nicht alles.|algo;nada;alto;casi
mas|más|mehr|adverb|¡Un poco {más} de helado, por favor!|Die Menge ist noch nicht genug|más mit Akzent ist mehr.|Das rufst du, wenn der Teller zu schnell leer ist.|más;menos;mal;muy
'''}

N7 = [('netz_vacaciones', 'Endlich Ferien!', 'T', 'acercate'), ('netz_aventura', 'Wald, See und Lagerfeuer', 'T', 'a'), ('netz_clima', 'Das Wetter', 'T', 'a'), ('netz_correo', 'Karten, Briefe, Telefon', 'T', 'acercate a')]
W7 = {
'netz_vacaciones': '''
por_fin|por fin|endlich|ausdruck|¡{Por fin} vacaciones!|Lange darauf gewartet|fin kennst du vom Kino: das Ende. Am Ende also: endlich.|Nach zehn Monaten Schule rufst du das.|Por fin;Por eso;Por aquí;Por favor
vacaciones|las vacaciones|die Ferien, der Urlaub|sache|En las {vacaciones} no hay clase.|Keine Schule|Immer im Plural, wie die Ferien.|Sechs Wochen ohne Hausaufgaben.
ir_a_inf|ir a + inf.|etw. tun werden|gruppe|Mañana {voy a} nadar.|Pläne für die Zukunft|Wie im Englischen going to.|Morgen. Ich habe es fest vor.|voy a;voy en;tengo a;estoy a
campamento|el campamento|das Ferienlager|ort|En el {campamento} dormimos en tiendas.|Zelte, Feuer und viele Kinder|campamento, da steckt campo und Camp drin.|Viele Zelte und jemand, der morgens weckt.
campamento_verano|el campamento de verano|das Sommercamp|ort|El campamento de {verano} está en la montaña.|Ferienlager in der heißen Jahreszeit|el verano kennst du: der Sommer.|Ein Ferienlager im Juli.|verano;invierno;semana;escuela
piscina|la piscina|das Schwimmbad|ort|El agua de la {piscina} está fría.|Blaues Wasser, ein Sprungbrett|piscina: Fische gibt es darin aber keine.|Hier schwimmt man, wenn kein Meer da ist.
taller|el taller|der Workshop|sache|En el {taller} de música hago una guitarra.|Man baut oder lernt etwas zusammen|taller ist auch die Werkstatt.|Zusammen basteln, sägen oder kochen.
juego|el juego|das Spiel|sache|Este {juego} es para cuatro personas.|Mit Regeln und Würfeln|jugar ist spielen, el juego das Spiel.|Würfel, Karten, Regeln.
sala_juegos|la sala de juegos|der Spieletreff, das Spielzimmer|ort|En la {sala} de juegos hay un futbolín.|Hier spielt man bei Regen|sala ist der Saal.|Ein Raum mit Kicker und Brettspielen.|sala;casa;silla;plaza
ultima_semana|la última semana|die letzte Woche|ausdruck|La {última} semana de las vacaciones es la mejor.|Danach ist Schluss|última: das Ultimative, danach kommt nichts mehr.|Danach fängt die Schule wieder an.|última;primera;única;otra
ano|el año|das Jahr|sache|El {año} tiene doce meses.|Zwölf Monate|año mit ñ! Ohne die Welle heißt es etwas ganz anderes.|Von Januar bis Dezember.
viajar|viajar (a)|reisen (nach)|verb|En agosto {viajamos} a Mallorca.|Mit Koffer unterwegs|viajar, der Zug nimmt den via, den Weg.|Koffer packen und los.
primera_vez|por primera vez|zum ersten Mal|ausdruck|Hoy escalo {por primera vez}.|Noch nie vorher gemacht|la vez kennst du: das Mal.|Vorher noch nie. Und jetzt doch!|por primera vez;por la mañana;por favor;por semana
pasada|Es una pasada. (fam.)|Es ist fantastisch.|ausruf|¡El lago es una {pasada}!|Begeisterung unter Freunden|Wörtlich: Es ist eine Überschreitung. Also: mega!|Du stehst auf dem Gipfel und findest keine anderen Worte.|pasada;postal;piscina;visita
no_importa|no importa|das macht nichts, egal|ausdruck|Llueve, pero {no importa}.|Halb so schlimm|importa: Es ist wichtig, wie importante. no importa: nicht wichtig.|Der Saft ist umgekippt. Halb so wild!|no importa;no sé;no tengo;no puedo
pirineos|los Pirineos|die Pyrenäen|ort|Los {Pirineos} están entre España y Francia.|Hohe Berge zwischen zwei Ländern|Pirineos immer im Plural, wie die Alpen.|Diese Berge trennen Spanien und Frankreich.|Pirineos;Alpes;Barrios;Mares
mallorca|Mallorca|größte Insel der Balearen|ort|{Mallorca} es una isla en el mar.|Eine Insel im Mittelmeer|Mallorca sprichst du mit lj: „Maljorka“.|Eine Insel, auf der viele Deutsche Urlaub machen.|Mallorca;Madrid;Valencia;Barcelona
retiro|el Retiro|Park in Madrid|ort|En el {Retiro} hay un estanque con barcas.|Ein Park mit Ruderbooten in der Hauptstadt|retiro heißt Rückzug: Dorthin zieht man sich zurück.|Der berühmteste Park von Madrid.|Retiro;Turia;Mestalla;Museo
escarrilla|Escarrilla|Dorf in den Pyrenäen|ort|{Escarrilla} es un pueblo en los Pirineos.|Kleine Häuser vor hohen Gipfeln|Escarrilla, mit gerolltem rr wie ein Bergbach.|Ein kleines Dorf hoch in den Pyrenäen.|Escarrilla;Mallorca;Valencia;Madrid
escalar|escalar|klettern|verb|Irene {escala} la montaña.|Mit Seil und Helm nach oben|escalar: Die Rolltreppe heißt escalera mecánica, die Leiter escalera.|Mit Händen und Füßen die Wand hinauf.
hacer_camping|hacer camping|zelten|ausdruck|En verano {hacemos camping}.|Schlafen unter einer dünnen Plane|Mit hacer, wie bei hacer deporte.|Zelt, Schlafsack, Mücken.|hacemos camping;hacemos deberes;tomamos el sol;tenemos sed
''',
'netz_aventura': '''
estanque|el estanque|der Teich|ort|En el {estanque} hay patos.|Kleiner als ein See|estanque: das Wasser steht (estar).|Enten, Seerosen und kein Meer.
barca|la barca|das Boot|sache|La {barca} es para tres personas.|Schwimmt auf dem Wasser|barca, die Barke.|Mit Rudern über den Teich.
alquilar|alquilar|mieten|verb|En el lago {alquilamos} una barca.|Man bezahlt und gibt es zurück|alquilar: Du bekommst es, aber es gehört dir nicht.|Nicht kaufen, sondern nur für eine Stunde haben.
piragua|ir en piragua|Kanu fahren|ausdruck|Por la mañana {vamos en piragua}.|Mit dem Paddel über den See|piragua: Da steckt fast agua drin.|Paddel links, Paddel rechts.|vamos en piragua;vamos a pie;vamos en metro;vamos al cine
excursion|la excursión (Pl. las excursiones)|der Ausflug|sache|Hoy hay una {excursión} al bosque.|Rucksack auf und los|excursión, eine Exkursion.|Rucksack, Brote, gute Schuhe, abends zurück.
bosque|el bosque|der Wald|ort|En el {bosque} viven muchos animales.|Bäume über Bäume|bosque, da wächst viel Buschiges.|Viele Bäume, Pilze und Rehe.
pescar|pescar|angeln, fischen|verb|Mi abuelo {pesca} en el río.|Mit Rute und viel Geduld|Der Fisch auf dem Teller heißt pescado.|Stundenlang am Wasser sitzen und auf ein Zucken warten.
hoguera|la hoguera|das Lagerfeuer|sache|Por la noche cantamos en la {hoguera}.|Es knistert und wärmt|hoguera: hogar ist das Heim, wo das Feuer brennt.|Holz, Funken, Lieder und Marshmallows.
primero|primero (adv.)|zuerst|adverb|{Primero} desayuno, después salgo.|Der erste Schritt|primera calle kennst du schon: die erste.|Vor allem anderen.|Primero;Después;Pronto;Siempre
''',
'netz_clima': '''
calor|el calor|die Hitze, die Wärme|sache|En agosto hace mucho {calor}.|Man schwitzt|calor: Kalorien wärmen von innen.|Alle suchen Schatten und Eis.
hace_calor|hace mucho calor|es ist sehr heiß|ausdruck|Bebe agua, hoy {hace mucho calor}.|Vierzig Grad im Schatten|Beim Wetter steht hacer: Es „macht“ Hitze.|Vierzig Grad, und der Teer wird weich.|hace mucho calor;hace frío;llueve;hace deporte
frio|el frío|die Kälte|sache|No me gusta el {frío} del invierno.|Man braucht Mütze und Schal|frío, man friert.|Deswegen trägst du im Januar Handschuhe.
hace_frio|hace frío|es ist kalt|ausdruck|En los Pirineos por la noche {hace frío}.|Man braucht eine Jacke|hace frío, da frierst du.|Der Atem wird zu Wölkchen.|hace frío;hace calor;hace sol;hace camping
hace_sol|hace sol|die Sonne scheint|ausdruck|Hoy {hace sol}, vamos a la playa.|Keine Wolke am Himmel|Wörtlich: Es macht Sonne.|Sonnenbrille auf!|hace sol;hace frío;llueve;hace mal tiempo
buen_tiempo|hace buen tiempo|das Wetter ist gut|ausdruck|Cuando {hace buen tiempo}, como en el jardín.|Ideal für einen Ausflug|el tiempo ist Zeit und Wetter.|Perfekt für einen Ausflug.|hace buen tiempo;hace mal tiempo;hace los deberes;tiene tiempo
mal_tiempo|hace mal tiempo|das Wetter ist schlecht|ausdruck|Cuando {hace mal tiempo}, leo en casa.|Sturm, Wolken, Nieselregen|mal ist schlecht, wie bei muy mal.|Heute bleibt man besser drinnen.|hace mal tiempo;hace buen tiempo;hace sol;hace deporte
llover|llover (o → ue)|regnen|verb|¡{Llueve}! ¿Dónde está el paraguas?|Wasser vom Himmel|Es regnet: llueve. Nur diese eine Form brauchst du.|Pfützen entstehen, Schnecken freuen sich.|Llueve;Nada;Escala;Pesca
cuando|cuando|(immer) wenn|gruppe|{Cuando} tengo tiempo, toco el piano.|Immer dann|Ohne Akzent und ohne Fragezeichen: wenn. Mit Akzent: wann?|Immer …, dann …|Cuando;Cuándo;Cuánto;Como
''',
'netz_correo': '''
carta|la carta|der Brief|sache|Escribo una {carta} a mi abuela.|Papier in einem Umschlag|Die Karte heißt postal, la carta ist der Brief. Und im Restaurant die Speisekarte!|Er steckt in einem Umschlag mit Marke.
postal|la postal|die Postkarte|sache|Mando una {postal} desde la playa.|Vorne Bild, hinten Text|postal, sie kommt mit der Post.|Vorne ein Strand, hinten drei Sätze.
mandar|mandar algo (a alguien)|(jdm) etw. schicken|verb|{Mando} un mensaje a Irene.|Etwas geht auf die Reise|mandar, wie der Mandant, der etwas in Auftrag gibt.|Briefmarke drauf und ab in den Kasten.
recuerdo|el recuerdo|der Gruß, die Erinnerung|sache|Muchos {recuerdos} a tu familia.|Damit denkt man an jemanden|recordar heißt sich erinnern. Ein Gruß ist eine Erinnerung.|„Bestell deiner Oma schöne …!“
recuerdos_desde|recuerdos desde …|Grüße aus …|ausdruck|Muchos {recuerdos desde} Valencia.|Anfang einer Postkarte|desde kennst du: von, seit.|So beginnt deine Postkarte aus den Ferien.|recuerdos desde;abrazos por;besos en;saludos sobre
saludo|el saludo|der Gruß|sache|Muchos {saludos}, Pedro.|Ende eines Briefs|salud heißt Gesundheit: Man wünscht sie sich.|Er steht am Ende der Mail, vor deinem Namen.
beso|un beso|Küsschen (im Brief)|ausdruck|{Un beso} muy grande, tu abuela.|Ende einer Karte an liebe Menschen|beso, die Bussi-Variante.|Oma schreibt es unter jede Karte.|Un beso;Un piso;Un vaso;Un queso
le|le|ihm, ihr|gruppe|A Irene {le} mando una postal.|Jemand anderes bekommt etwas|me, te, le: mir, dir, ihm oder ihr.|Ich schicke … (Irene) eine Karte.|le;me;te;la
me|me|mir|gruppe|Mi abuela {me} manda una carta.|Ich bekomme etwas|me kennst du aus me gusta: mir gefällt.|Oma schreibt … einen Brief.|me;te;le;yo
te|te|dir|gruppe|¿{Te} mando una foto?|Du bekommst etwas|te kennst du aus ¿Te gusta?|Soll ich … ein Foto schicken?|Te;Me;Le;Tú
cobertura|la cobertura|der Handyempfang|sache|En la montaña no hay {cobertura}.|Balken oben auf dem Handy|cobertura ist die Abdeckung: Das Netz deckt den Ort ab.|Ohne ihn zeigt dein Handy keinen einzigen Balken.
si_diga|¿Sí, diga?|Ja, hallo? (am Telefon)|frage|¡Rin, rin! – ¿{Sí, diga}?|Den Hörer abnehmen|Wörtlich: Ja, sagen Sie?|So meldet man sich in Spanien am Telefon.|Sí, diga;Sí, claro;Sí, gracias;No sé
lo_siento|lo siento|es tut mir leid|ausdruck|¡Ay! {Lo siento}, es tu helado.|Sich entschuldigen|Wörtlich: Ich fühle es. Zwei kleine, wichtige Wörter.|Du hast etwas kaputt gemacht. Diese zwei Wörter helfen.|Lo siento;Lo mismo;Por cierto;De acuerdo
de_acuerdo|de acuerdo|einverstanden|ausdruck|¿Vamos a las cinco? – {De acuerdo}.|Ja sagen zu einem Plan|acuerdo ist der Akkord, die Übereinkunft.|Beide nicken und geben sich die Hand.|De acuerdo;De repente;De todo;De nada
todo_bien|Por aquí todo bien.|Hier ist alles in Ordnung.|ausdruck|¿Qué tal en el campamento? – {Por aquí todo bien}.|Beruhigender Satz in einer Karte|por aquí: hier bei uns.|Mamá macht sich Sorgen. Das schreibst du ihr.|Por aquí todo bien;Todo recto;Por favor;Está muy mal
'''}

N3 = [('netz_meses', 'Monate, Woche, Datum (Módulo 2)', 'T', 'b'), ('netz_planes', 'Film, Fest, Spiel: Wann fängt es an? (Módulo 3)', 'T', 'b')]
MON = [('enero', 'Januar', 'El año empieza en {enero}.', 'Erster Monat, Neujahr', 'Der allererste Monat.'), ('febrero', 'Februar', 'En {febrero} hay carnaval.', 'Kürzester Monat', 'Er hat nur 28 Tage, manchmal 29.'), ('marzo', 'März', 'En {marzo} empieza la primavera.', 'Der Frühling beginnt', 'Der Frühling fängt an.'), ('abril', 'April', 'En {abril} llueve mucho.', 'Der Monat macht, was er will', 'Sonne, Regen, Sonne, Hagel.'), ('mayo', 'Mai', 'El uno de {mayo} no hay clase.', 'Fünfter Monat, alles blüht', 'Am Ersten ist Feiertag, alles blüht.'), ('junio', 'Juni', 'El verano empieza en {junio}.', 'Sechster Monat, längster Tag', 'Der Monat mit dem längsten Tag.'), ('julio', 'Juli', 'En {julio} hace mucho calor.', 'Siebter Monat, Ferienzeit', 'Der siebte Monat, mitten im Sommer.'), ('agosto', 'August', 'En {agosto} vamos a la playa.', 'Achter Monat, halb Spanien ist am Meer', 'Halb Spanien hat jetzt Urlaub.'), ('septiembre', 'September', 'El cole empieza en {septiembre}.', 'Neunter Monat, Schulanfang in Spanien', 'In Spanien beginnt die Schule.'), ('octubre', 'Oktober', 'En {octubre} los árboles son amarillos.', 'Zehnter Monat, buntes Laub', 'Kürbisse und buntes Laub.'), ('noviembre', 'November', 'En {noviembre} hay niebla.', 'Elfter Monat, grau und neblig', 'Der vorletzte Monat, grau und neblig.'), ('diciembre', 'Dezember', 'El último mes es {diciembre}.', 'Zwölfter Monat, Weihnachten', 'Kerzen, Geschenke, und dann ist das Jahr vorbei.')]
MH = {'enero': 'enero, der Januar ohne Jan.', 'febrero': 'febrero klingt wie Februar mit gerolltem r.', 'marzo': 'marzo, wie März mit o.', 'abril': 'abril: abrir heißt öffnen, die Knospen gehen auf.', 'mayo': 'mayo, wie der Mai mit o.', 'junio': 'junio mit n, julio mit l. n kommt im Alphabet nach l, im Kalender ist es umgekehrt!', 'julio': 'julio mit l, das l steht für laue Nächte.', 'agosto': 'agosto, im August gibt es agua und Sonne.', 'septiembre': 'septiembre endet wie noviembre und diciembre auf -iembre.', 'octubre': 'octubre: Nur er endet auf -ubre.', 'noviembre': 'noviembre, das v bleibt weich wie ein w.', 'diciembre': 'diciembre: Da steckt diez drin, im alten Rom war er der zehnte Monat.'}
W3 = {'netz_meses': '\n'.join(f"{a}|{a}|{b}|monat|{l}|{k}|{MH[a]}|{r}" for a, b, l, k, r in MON) + '''
mes|el mes (Pl. los meses)|der Monat|zeit|Enero es el primer {mes} del año.|Zwölf davon sind ein Jahr|mes, meses: Im Plural kommt es dazu.|Er hat 28, 30 oder 31 Tage.
semana|la semana|die Woche|zeit|La {semana} tiene siete días.|Von Montag bis Sonntag|fin de semana kennst du: das Ende der Woche.|Sieben Tage.
dia|el día (m.)|der Tag|zeit|Hoy es un {día} muy bonito.|24 Stunden|el día endet auf -a und ist trotzdem männlich. Buenos días!|Er hat 24 Stunden.
cuando_frage|¿cuándo?|wann?|frage|¿{Cuándo} es tu cumpleaños?|Nach der Zeit fragen|Als Frage mit Akzent: ¿cuándo?|Damit fragst du nach einem Termin.|Cuándo;Cuánto;Cómo;Quién
cumplir|cumplir … años|… Jahre alt werden|ausdruck|El viernes Irene {cumple} trece años.|Kerzen auf der Torte|el cumpleaños: Der Tag, an dem man Jahre „erfüllt“.|Die Torte bekommt eine Kerze mehr.|cumple;tiene;come;compra
que_dia|¿Qué día es hoy?|Welcher Tag ist heute?|frage|¿Qué {día} es hoy? – Hoy es martes.|Nach dem Datum fragen|Antwort: Hoy es lunes, el tres de abril.|Du hast in den Ferien den Überblick verloren.|día;hora;mes;tal
''', 'netz_planes': '''
fiesta|la fiesta|die Party, das Fest|sache|La {fiesta} empieza a las ocho.|Musik, Tanz und Kuchen|fiesta sagt man sogar auf Deutsch.|Musik, Luftballons und alle Freunde.
pelicula|la película (= la peli)|der Film|sache|La {película} termina a las diez.|Läuft im Kino|película, kurz la peli.|Zwei Stunden Leinwand und Popcorn.
partido|el partido|das Spiel, das Match|sache|El {partido} es el sábado.|Zwei Mannschaften, ein Ball|partido: Zwei Teams, das Feld ist geteilt.|Zwei Halbzeiten und ein Abpfiff.
curso_salsa|el curso de salsa|der Salsakurs|sache|El {curso} de salsa es los jueves.|Hier lernt man tanzen|curso ist der Kurs. Und Salsa ist hier keine Soße.|Eins, zwei, drei, und Hüfte!|curso;cuaderno;concierto;cartón
empezar|empezar algo (e → ie)|etw. anfangen, beginnen|verb|La clase {empieza} a las ocho.|Der Startschuss|empezar: ich fange an heißt empiezo.|Das Gegenteil von aufhören.
terminar|terminar algo|enden, etw. beenden|verb|La clase {termina} a las dos.|Danach ist Schluss|terminar: Am Terminal endet die Reise.|Der Abspann läuft, der Vorhang fällt.
'''}
KONJ.update({
 'visitar': ('visito visitas visita visitamos visitáis visitan', 'besuche besuchst besucht besuchen besucht besuchen'), 'nadar': ('nado nadas nada nadamos nadáis nadan', 'schwimme schwimmst schwimmt schwimmen schwimmt schwimmen'), 'dormir': ('duermo duermes duerme dormimos dormís duermen', 'schlafe schläfst schläft schlafen schlaft schlafen'), 'aprender': ('aprendo aprendes aprende aprendemos aprendéis aprenden', 'lerne lernst lernt lernen lernt lernen'),
 'girar': ('giro giras gira giramos giráis giran', 'biege ab|biegst ab|biegt ab|biegen ab|biegt ab|biegen ab'), 'seguir': ('sigo sigues sigue seguimos seguís siguen', 'gehe weiter|gehst weiter|geht weiter|gehen weiter|geht weiter|gehen weiter'), 'cruzar': ('cruzo cruzas cruza cruzamos cruzáis cruzan', 'überquere überquerst überquert überqueren überquert überqueren'), 'coger': ('cojo coges coge cogemos cogéis cogen', 'nehme nimmst nimmt nehmen nehmt nehmen'), 'entrar': ('entro entras entra entramos entráis entran', 'komme herein|kommst herein|kommt herein|kommen herein|kommt herein|kommen herein'),
 'venir': ('vengo vienes viene venimos venís vienen', 'komme kommst kommt kommen kommt kommen'), 'dejar': ('dejo dejas deja dejamos dejáis dejan', 'lasse lässt lässt lassen lasst lassen'), 'sacar': ('saco sacas saca sacamos sacáis sacan', 'hole heraus|holst heraus|holt heraus|holen heraus|holt heraus|holen heraus'),
 'viajar': ('viajo viajas viaja viajamos viajáis viajan', 'reise reist reist reisen reist reisen'), 'escalar': ('escalo escalas escala escalamos escaláis escalan', 'klettere kletterst klettert klettern klettert klettern'), 'alquilar': ('alquilo alquilas alquila alquilamos alquiláis alquilan', 'miete mietest mietet mieten mietet mieten'), 'pescar': ('pesco pescas pesca pescamos pescáis pescan', 'angle angelst angelt angeln angelt angeln'), 'mandar': ('mando mandas manda mandamos mandáis mandan', 'schicke schickst schickt schicken schickt schicken'),
 'empezar': ('empiezo empiezas empieza empezamos empezáis empiezan', 'fange an|fängst an|fängt an|fangen an|fangt an|fangen an'), 'terminar': ('termino terminas termina terminamos termináis terminan', 'beende beendest beendet beenden beendet beenden')})
alt = set()
for f in ['lernstoff', 'lernstoff-u2', 'lernstoff-u3', 'lernstoff-u4', 'lernstoff-u5']: alt |= {w['id'] for w in json.load(open(f'{D}/{f}.json'))['woerter']}
def pruef(ws):
    ids = [w['id'] for w in ws]; assert len(set(ids)) == len(ids), [i for i in ids if ids.count(i) > 1]; dop = alt & set(ids); assert not dop, dop; alt.update(ids)
    for w in ws:
        assert w['luecke'].count('___') == 1, w
def schreibe(u, nr, titel, N, W, A, stand):
    ws = baue(N, W, u); pruef(ws)
    d = dict(schema=1, stand=stand, _hinweis=f'Unidad {nr} (Buch 1). Vokabeln und deutsche Bedeutung aus der Liste; alle Sätze, Merkhilfen und Rätsel sind eigene. Erzeugt von werkzeuge/lernstoff_90.py. Monster: noch Vorschläge (js/vorschau-90.js), die Netze haben deshalb monster: null.',
             einheit=dict(id=f'b1_{u}', typ='unidad', nummer=nr, titel=titel, spielbar=True, abschnitte=abschnitte(u, N, A)), wortnetze=netzliste(N, u), monster=[], woerter=ws)
    json.dump(d, open(f'{D}/lernstoff-{u}.json', 'w'), ensure_ascii=False, indent=1); print(u, len(ws), {n[0]: sum(w['wortnetz'] == n[0] for w in ws) for n in N})
schreibe('u6', 6, 'En Valencia', N6, W6, [('acercate', '¡Acércate!', 'acercate', 'Stadt, Meer, Museum, mucho/poco', 'u6_plaza'), ('a', '¡Gira a la derecha!', 'A', 'Wegbeschreibung, Imperativ, seguir', 'u6_plaza'), ('b', '¿Algo más?', 'B', 'Einkaufen, venir, unregelmäßige Imperative', 'u6_plaza')], '24.12.2026 (Version 9.0)')
schreibe('u7', 7, 'Por fin vacaciones', N7, W7, [('acercate', '¡Acércate!', 'acercate', 'Ferienpläne, ir a + Infinitiv, Telefon', 'u7_camp'), ('a', '¡Muchos recuerdos!', 'A', 'Wetter, Karten schreiben, me/te/le, cuando', 'u7_camp')], '24.12.2026 (Version 10.0)')
ws = baue(N3, W3, 'u3'); pruef(ws)
json.dump(dict(schema=1, stand='24.12.2026 (Version 9.0)', _hinweis='Fehlende Wörter aus Módulo 2 und 3, gehören zu Unidad 3. Erzeugt von werkzeuge/lernstoff_90.py, eingemischt in js/u6.js.', wortnetze=netzliste(N3, 'u3'), monster=[], woerter=ws), open(f'{D}/lernstoff-m23.json', 'w'), ensure_ascii=False, indent=1); print('m23', len(ws))
