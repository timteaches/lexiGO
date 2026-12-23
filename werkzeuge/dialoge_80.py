# lexiGÓ 8.0 – erzeugt daten/dialoge-u4.json, dialoge-u5.json, quests-u4.json, quests-u5.json (eigene Texte)
# Zeile: "Text" (Standardsprecher) · ("wer", "Text") · ("Text", {"emote": …}) · ("spieler", "geste")
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'daten')
EM = {'!': 'ausruf', '?': 'frage', '♥': 'herz', '☀': 'sonne', '♪': 'note', '☁': 'wolke', '☺': 'smile'}
def zeile(z, wer):
    if isinstance(z, tuple):
        if z[0] == 'spieler': return dict(wer='spieler', geste=z[1])
        wer, z = z
    d = dict(wer=wer, text=z)
    for k, v in EM.items():
        if z.endswith(' ' + k): d['text'] = z[:-2]; d['emote'] = v
    return d
def dlg(o, id, wer, ab, zeilen, danach=None):
    d = dict(zeilen=[zeile(z, wer) for z in zeilen])
    if danach: d['danach'] = [zeile(z, wer) for z in danach]
    if ab: d['abschnitt'] = ab
    o[id] = d
A, a, b = 'b1_u4_acercate', 'b1_u4_a', 'b1_u4_b'
U4, U5 = {}, {}

# ---------- Unidad 4 ----------
dlg(U4, 'dlg_u4_quique', 'npc_quique', A, ['¡Buenos días! Ich bin Don Quique, {{w_conserje|el conserje}}. Alle Schlüssel, alle Türen, alle Geheimnisse. ☀', 'Morgens schließe ich auf, abends muss ich {{w_cerrar}}. Dazwischen telefoniere ich. {{w_hablar_tel|Hablar por teléfono}}, den ganzen Tag!', 'Heute kommt {{w_gente|mucha gente}}. So viele Leute! Sie {{w_llegar|llegan}}, sie {{w_salir|salen}}, sie kommen an, sie gehen hinaus. Und das {{w_ya}} {{w_desde|desde}} las siete, schon seit sieben!', 'Nur eines ist komisch: Der Schlüssel vom {{w_teatro|teatro}} fehlt. Ein Herr im grauen Mantel wollte ihn „nur kurz“ leihen.'],
    ['Zweiundvierzig Schlüssel. Es waren dreiundvierzig.', '¡Hasta luego! Und nicht auf dem Flur {{w_correr|correr}}, ja? Nicht rennen!'])
dlg(U4, 'dlg_u4_olivares', 'npc_olivares', A, ['¡Bienvenidos, bienvenidas! Ich bin {{w_director|la directora}} Olivares. Das ist {{w_colegio|nuestro colegio}}. ♥', '{{w_nuestro|Nuestra}} Schule, {{w_vuestro|vuestro}} Tag! Schaut euch alles an: {{w_biblioteca|la biblioteca}}, {{w_laboratorio|el laboratorio}}, {{w_gimnasio|el gimnasio}} …', 'Ich musste sechs Monate {{w_organizar}}. Sechs! Und heute Morgen merke ich: In den Stundenplänen fehlen die Wörter.', 'Einfach weg. Dabei sind die neuen {{w_alumno|alumnos}} so fleißig.'],
    ['Um sechs Uhr ist {{w_concierto_final}}. Ich hoffe, bis dahin sind alle Wörter wieder da.'])
dlg(U4, 'dlg_u4_irene', 'npc_irene', A, ['¡Hola! Ich bin Irene und mache heute die {{w_visita|visita}}. Rundgang, Fragen, Fluchtwege. Alles bei mir.', 'Moment mal. {{w_que_pasa}} Du siehst aus wie … ich kenne dich. Nein. Ich kenne jemanden, der genauso aussieht! !', '{z:Ein Junge|Ein Mädchen}. Seit drei Tagen. {z:Er|Sie} sitzt immer woanders, immer mit einem grauen Aufpasser. Und {z:er|sie} lässt überall Zettel liegen.', ('spieler', 'staunen'), 'Das ist {zw}? Dein Zwilling? {{w_de_repente|De repente}} ergibt alles einen Sinn. Plötzlich!'],
    ['Halt die Augen offen. Die Grauen tun so, als wären sie Besucher.'])
dlg(U4, 'dlg_u4_gael', 'npc_gael', b, ['¡Eh, hola! Willst du mitspielen? {{w_futbol_jugar|Jugar al fútbol}} ist das Beste auf der Welt. ☀', '{{w_futbol|El fútbol}} am Montag, {{w_padel|el pádel}} am Mittwoch, und am {{w_fin_de_semana|fin de semana}} beides.', 'Meine Mutter sagt, ich muss auch mal {{w_deberes|los deberes}} machen. Ich sage: {{w_luego|luego}}. Später!', '{{w_me_gusta|Me gusta}} jugar, ich spiele gern. Nein: {{w_me_gusta_mucho|me gusta mucho}}! {{w_y_a_ti}}', '{{w_jugar|Jugar}} ist für Sport, {{w_tocar|tocar}} für Musik. Ich habe mal gesagt: „Ich berühre Fußball.“ Alle haben gelacht.'],
    ['Pass! Pass! … Ach, du hast gerade keinen Ball. Egal.'])
dlg(U4, 'dlg_u4_tere', 'npc_tere', a, ['Ich bin Tere, die Mutter von Bruno. Hast du ihn gesehen? Verstrubbelt, ohne Rucksack, Blick nach oben?', 'Jeden Morgen dasselbe: {{w_desayunar|desayunar}}, Zähne putzen, {{w_salir_de_casa|salir de casa}} – und an der Ecke merkt er, dass er im Schlafanzug ist.', 'Er ist so {{w_despistado|despistado}}. Aber ein Herz aus Gold. ♥', 'Wenn du ihn siehst: Um {{w_hasta|hasta}} sechs bleibe ich hier. {{w_despues|Después}} gibt es Kuchen.'.replace('Um {{w_hasta|hasta}} sechs bleibe ich hier.', '{{w_hasta|Hasta}} las seis bleibe ich hier, bis sechs.')],
    ['Bruno! … Nein, das war ein anderer Junge ohne Rucksack.'])
dlg(U4, 'dlg_u4_gris', 'npc_gris1', a, ['… Ich bin ein ganz normaler Besucher. Ich mag … Schulen.', 'Sehr … schulisch hier. Diese Wände. Diese … Fenster.', '¿{{w_ese|Ese}} chico? Welcher Junge da? Ich habe niemanden gesehen. Und schon gar nicht {zw}.', ('spieler', 'staunen'), 'Ich habe keinen Namen gesagt. Du hast keinen Namen gehört. Guten Tag.'],
    ['Ich lese dieses … Programm. Es ist sehr … programmatisch.'])
dlg(U4, 'dlg_u4_gris2', 'npc_gris2', a, ['Regenschirm? Natürlich. Es könnte regnen. Drinnen. Man weiß nie.', 'Ich warte auf jemanden. Auf {{w_este|este}} oder {{w_ese|ese}}, das ist noch nicht entschieden.', 'Und du? {{w_cuantos|¿Cuántos}} Leute sind mit dir hier? Nur du? … Interessant.'],
    ['Ich notiere nichts. Das ist ein … Kreuzworträtsel.'])
dlg(U4, 'dlg_u4_bruno', 'npc_bruno', A, ['Hm? Oh! Hallo. Ich war gerade {{w_en_las_nubes|en las nubes}}. In den Wolken. Schön dort. ☁', 'Ich hatte {{w_mochila|una mochila}}. Ganz sicher. Heute Morgen. Oder gestern?', '{{w_ni_idea|¡Ni idea!}} Mamá hat sie gepackt. Sieben {{w_kilo|kilos}}! Und jetzt ist alles auf der ganzen Schule verteilt.', 'Aufräumen? {{w_no_me_gusta|No me gusta nada.}} Leo sagt: „{{w_a_mi_tampoco}}“ Ihm also auch nicht.'],
    ['Aus den Wolken wieder herunterzukommen ist gar nicht so einfach.'])
dlg(U4, 'dlg_u4_vidal', 'npc_vidal', a, ['Profesor Vidal, {{w_lengua}}. Willkommen im Aula 12 – {{w_aula|el aula}}, das Klassenzimmer, nicht die große Halle!', 'Heute wollte ich ein kleines {{w_examen|examen}} schreiben. Aber die Tafel hat meine Wörter vergessen.', 'Jedes Fach hat einen Namen: {{w_asignatura|la asignatura}}. Ohne Namen weiß niemand, wohin.', '¿{{w_de_que|De qué}} redet man im Unterricht, wenn das Wort für den Unterricht fehlt? ?'],
    ['Lies laut. Dann hören die Wörter, dass jemand sie braucht.'])
dlg(U4, 'dlg_u4_mia', 'npc_mia', A, ['¡Hola! Ich bin Mía. Ich komme aus Brasilien und lerne auch Spanisch. ☺', 'Mein Trick: Ich frage immer. {{w_como_se_dice|¿Cómo se dice … en español?}} Dann sagt jemand: {{w_se_dice|Se dice}} … Und schon habe ich ein neues Wort.', 'Und wenn ich es schreiben will: {{w_como_se_escribe}}', 'In meinem {{w_estuche|estuche}} sind elf {{w_boli|bolis}} und nur einer schreibt. {{w_asi|Así}} ist das Leben. So ist das.'],
    ['Fragen kostet nichts. Und jedes Mal bekommt man ein Wort geschenkt.'])
dlg(U4, 'dlg_u4_pons', 'npc_pons', A, ['Psst. Hier ist {{w_biblioteca|la biblioteca}}. Hier flüstern sogar die Bücher.', 'Ich muss alles {{w_ordenar|ordenar}}: nach Farbe, nach Größe, nach Laune. Heute nach Laune.', 'Du kannst hier lesen, {{w_mucho|mucho}} und lange. Jeder Platz ist {{w_libre|libre}}. Fast jeder.', 'Dort hinten saß jemand und hat so laut gedacht, dass die Lampe flackerte. {{w_pensar|Pensar}}: denken. Das kann hier nicht jeder.'],
    ['Psst. … Danke.'])
dlg(U4, 'dlg_u4_leo', 'npc_leo8', a, ['Ich lese {{w_comic|un cómic}} über Drachen. Bruno behauptet, es gibt gar keine. Pff.', 'Auf {{w_tableta|la tableta}} geht es auch, aber Papier riecht besser.', 'Weißt du, was auf dem Boden lag? Ein Zettel: „{{w_formar|Formar}} dos grupos.“ Zwei Gruppen bilden. Graue Tinte. Gruselig, oder? !'],
    ['Pst, ich bin gerade im Kapitel mit dem Vulkan.'])
dlg(U4, 'dlg_u4_lidia', 'npc_lidia', A, ['¡Alto! Ohne {{w_gafas|gafas}} kommt mir niemand an den Tisch. Schutzbrille auf! … Gut. ¡{z:Bienvenida|Bienvenido}!', 'Ich bin Lidia, {{w_naturales|Ciencias Naturales}}. Das grüne Zeug ist harmlos. {{w_casi|Casi}}. Fast.', 'Für {{w_tiempo|un tiempo}}, eine Zeit lang, saß hier ein sehr kluges Kind. Ich fragte: „{{w_necesitar|¿Necesitas}} algo?“ – Brauchst du etwas? Kopfschütteln. Dann wieder ins Mikroskop.', 'Und du? Willst du auch etwas {{w_hacer|hacer}}? Etwas machen, das zischt? ☀'],
    ['Nicht am Skelett wackeln! Paquito ist empfindlich.'])
dlg(U4, 'dlg_u4_tino', 'npc_tino', a, ['¡Uno, dos, uno, dos! Profe Tino, {{w_ed_fisica|Educación Física}}. Wer stehen bleibt, macht Liegestütze!', '{{w_correr|Correr}}, springen, atmen. Das ist {{w_deporte|deporte}}. {{w_hacer_deporte|Hacer deporte}} macht den Kopf frei.', 'Keine Lust? {{w_anda|¡Anda!}} Na komm schon! {{w_me_da_igual|Me da igual}}, ob du schnell bist. Hauptsache, du läufst.', 'Was magst du lieber, Ball oder Barren? {{w_preferir|¿Qué prefieres?}}'],
    ['¡Uno, dos! Gestern hat hier jemand einen Ball zugenäht. Seltsames Hobby.'])
dlg(U4, 'dlg_u4_nuria', 'npc_nuria', b, ['¡Chis! Wir {{w_ensayar|ensayamos}}. Also, wir würden proben, wenn {{w_grupo|el grupo}} vollständig wäre.', 'Zwei Leute {{w_faltar|faltan}}. {{w_es_que|Es que}} … sie haben Lampenfieber. Willst du mitmachen? {{w_participar|¿Participas?}}', 'Ach so. {{w_me_da_corte|¿Te da corte?}} Das kenne ich. Vor dem ersten Auftritt wollte ich in die Kostümkiste ziehen.', 'Unser neuer Regisseur, Señor Telón, ist … speziell. Er nimmt allen den Text weg. Wörtlich! !'],
    ['Ohne Text kann man schlecht Theater spielen. Es ist nämlich so: Man steht nur herum.'])
dlg(U4, 'dlg_u4_lola', 'npc_lola4', b, ['Ich bin Lola. {{w_tocar_piano|Toco el piano}}. Wenn das F nicht klemmt. ♪', '{{w_musica_f|Música}} ist mein {{w_favorito|favorito}}, mein Lieblingsfach. Danach kommt lange nichts. Dann Mittagessen.', 'Heute spiele ich {{w_concierto|un concierto}}, und Nuria soll {{w_cantar|cantar}}. Sie singt so gern! {{w_a_mi_tambien}} Aber die Liedtexte sind weg.', 'Nachts höre ich hier manchmal jemanden summen. Hinter dem Vorhang. Dieselbe Melodie wie {zw}. ?'],
    ['In meinem {{w_tiempo_libre|tiempo libre}} übe ich. Und in der übrigen Zeit auch.'])
dlg(U4, 'dlg_u4_telon', 'telon', None, ['Halt! Kein Schritt auf meine Bühne ohne Rolle. Ich bin Señor Telón, der … Regisseur.', 'Mein Stück heißt „Das Schweigen“. Es dauert drei Stunden. Niemand sagt ein Wort. Ein Meisterwerk. ☁', 'Die Tür hinter dem Vorhang? Requisiten. Langweilig. Husch, zurück auf deinen Platz.'])
dlg(U4, 'dlg_u4_code', 'erzaehler', None, ['Das Schloss klickt. Einmal, zweimal, viermal. Die graue Tür springt einen Spalt weit auf.', 'Ein winziger Raum. Ein Stuhl, noch warm. Auf dem Boden Rosenblätter und ein halb gegessenes Bocadillo.', '{zw} war hier. Vor wenigen Minuten.', ('telon', 'Bravo. Bravissimo. Du hast den Text gelernt, {name}. Leider steht dein Auftritt nicht im Programm. !'), ('telon', 'Gestatten: Telón, Abteilung Vorführungen. Bei mir spielt jeder die Rolle, die der Jefe ihm gibt.'), ('spieler', 'kopfschuetteln'), ('telon', 'Kein Applaus? Dann eben … Vorhang auf für den letzten Akt!')])
dlg(U4, 'dlg_u4_nach', 'telon', None, ['Nein … nein! Mein Vorhang! Meine schöne Stille! ☁', ('erzaehler', 'Der Vorhang reißt. Aus den Falten rieseln Wörter wie Konfetti: Lengua, Música, amigo, teatro …'), ('erzaehler', 'Hinten auf der Bühne geht eine zweite Tür auf. Licht fällt herein. Und da steht jemand.')])
dlg(U4, 'dlg_u4_zwilling', 'erzaehler', None, ['{zw}. Wirklich {zw}. {z:Er|Sie} sieht dich an. Für einen Moment ist es ganz still.', ('zwilling', '¡{name}! ¡Estoy bien! {{w_por_que_no|¿Por qué no}} … nein, keine Zeit! Hör zu: ¡[[la ciudad]]! ¡[[El cine]]!'), ('stier', 'Genug geredet. Der Wagen wartet.'), ('erzaehler', 'Der Mann mit der Stiermaske legt {zw} die Hand auf die Schulter. Rosenblätter wirbeln auf. Als sie sinken, ist die Tür zu.'), ('erzaehler', 'Draußen heult ein Motor auf. Auf der Bühne bleibt eine kleine Karte liegen.')])
dlg(U4, 'dlg_u4_finale', 'npc_nuria', None, ['Das war … kein Theater, oder? Das war echt. !', 'Die Texte sind wieder da! Alle! Lola, {{w_por_que_no}} Wir spielen heute Abend doch!', ('irene', 'Eine Kinokarte. Cine Luna, das ist im Zentrum von Villamar. Der Bus Nummer vier fährt direkt hin.'), ('irene', 'Ich wohne dort. Wir treffen uns am Brunnen, ja? {name}, wir finden {z:ihn|sie}. Versprochen. ♥')])

def quest(id, typ, npc, ort, titel, kurz, ziel, texte, voraus=None):
    q = dict(id=id, typ=typ, npc=npc, ort=ort, titel=titel, kurz=kurz)
    if voraus: q['voraus'] = voraus
    q['ziel'] = ziel; q['texte'] = texte; return q
Q4 = [
 quest('q4_visita', 'besuche', 'npc_olivares', 'u4_patio', 'La visita', 'Alle Räume der Schule besuchen', dict(npcs=['npc_vidal', 'npc_pons', 'npc_lidia', 'npc_tino', 'npc_nuria']), dict(
   auftrag=['{name}, richtig? Du hast ein gutes Gesicht zum Fragen. Mach bitte einen Rundgang für mich.', 'Geh in jeden Raum: Aula, Bibliothek, Labor, Turnhalle, Theater. Sprich mit den Leuten dort und finde heraus, was ihnen fehlt.', 'Fremde Besucher fragen sie nicht. Aber Kinder schon.'],
   erinnerung=['{a} von {b} Räumen hast du besucht. Alle Türen gehen vom Flur ab: Aula, Bibliothek, Labor, Gimnasio, Teatro.'],
   besuch={'npc_vidal': ['Was fehlt? Der Stundenplan! Sag der Directora, ohne Fächer kein Unterricht.'], 'npc_pons': ['Mir fehlt … Ruhe. Und zwei Bücher über das Vergessen. Ausgeliehen von einem Herrn „J.“'], 'npc_lidia': ['Eine Flasche fehlt. „Erinnerung, 3 ml“. Ich dachte, das Etikett sei ein Witz.'], 'npc_tino': ['Mir fehlt Kondition bei den Besuchern! Und ein Ball. Der ist zwar da, aber komisch schwer.'], 'npc_nuria': ['Uns fehlen zwei Leute und alle Texte. Und der Schlüssel. Und ein normaler Regisseur.']},
   abgabe=['Stundenplan, Bücher, eine Flasche, die Texte … Das ist kein Zufall. Jemand nimmt meiner Schule das Gedächtnis.', 'Danke, {name}. Behalte die Augen offen. Und sprich mit Irene, sie weiß mehr, als sie sagt.'],
   danach=['Eine Schule ohne Wörter ist nur ein Haus mit vielen Stühlen.'])),
 quest('q4_mochila', 'sammel', 'npc_bruno', 'u4_pasillo', 'La mochila de Bruno', 'Wörter für Brunos Rucksack sammeln', dict(woerter=['w_mochila', 'w_cuaderno', 'w_libro', 'w_lapiz', 'w_boli', 'w_estuche', 'w_tableta', 'w_ordenador']), dict(
   auftrag=['Hilfst du mir, {name}? Ich weiß nicht einmal mehr, WAS ich verloren habe.', 'Wenn du die Wörter findest, fällt mir alles wieder ein. Schau in der Aula, in der Bibliothek, frag Mía und Leo.'],
   erinnerung=['{a} von {b}. Heft, Buch, Stift … da war noch mehr. In der Aula liegt viel herum, Mía hat ein Mäppchen, Leo ein Tablet.'],
   abgabe=['Ja! Das alles war drin! Warte, ich prüfe, ob du es auch wirklich weißt. Nicht, dass ich gleich wieder alles vergesse.'],
   danach=['Mein Rucksack hat jetzt eine Klingel. Mamás Idee.'])),
 quest('q4_horario', 'sammel', 'npc_vidal', 'u4_aula', 'El horario vacío', 'Den Stundenplan mit Schulfächern füllen', dict(woerter=['w_asignatura', 'w_lengua', 'w_matematicas', 'w_naturales', 'w_sociales', 'w_ed_fisica', 'w_musica_f', 'w_plasticas', 'w_horario']), dict(
   gesperrt=['Sprich zuerst mit der Directora auf dem Hof, {name}. Sie koordiniert heute alles.'],
   auftrag=['Schau dir unseren Stundenplan an. Leer! Kannst du mir die Namen der Fächer zurückbringen?', 'Hör dich um: Jede Lehrkraft kennt ihr Fach. Auch an den Ständen und Wänden steht noch etwas.'],
   erinnerung=['{a} von {b} Wörtern. Das Labor kennt eines, die Turnhalle, das Theater, das Wandbild draußen – und unser blasser Stundenplan.'],
   abgabe=['Wunderbar. Ich trage sie ein. Du diktierst, ich schreibe. Und ich frage nach!'],
   danach=['Montag, erste Stunde: Lengua. Wie schön das aussieht.']), ['q4_visita']),
 quest('q4_pistas', 'finde', 'npc_irene', 'u4_patio', 'Cuatro números', 'Die vier Zahlen von {zw} finden', dict(flags=['u4_pista_aula', 'u4_pista_biblio', 'u4_pista_lab', 'u4_pista_gym']), dict(
   gesperrt=['Die Directora sucht jemanden für den Rundgang. Mach das zuerst. Dann schöpft keiner Verdacht, wenn du überall herumläufst.'],
   auftrag=['{zw} hat Zettel versteckt. Ich habe gesehen, wie {z:er|sie} einen ins Regal geschoben hat. Und einen in die Turnhalle.', 'Vier Räume, vier Tage. Such in der Aula, in der Bibliothek, im Labor und in der Turnhalle. Schau dir alles an, was komisch aussieht.'],
   erinnerung=['{a} von {b} Zetteln. Eine Schulbank, ein Regal, das Mikroskop, die Bälle … {z:Er|Sie} versteckt Dinge dort, wo nur du nachsehen würdest.'],
   abgabe=['SEIS, OCHO, DOS, NUEVE. Sechs, acht, zwei, neun. Das ist ein Code!', 'Hinter dem Vorhang im Theater ist ein Zahlenschloss. Don Quiques fehlender Schlüssel, der komische Regisseur … Geh! Aber mach dein Team fit.'],
   danach=['6 – 8 – 2 – 9. Das Schloss ist im Theater, auf der Bühne, hinten rechts.']), ['q4_visita']),
 quest('q4_hobbys', 'finde', 'npc_olivares', 'u4_patio', '¿Qué te gusta hacer?', 'Vier Leute auf Spanisch nach ihren Hobbys fragen', dict(flags=['ch_ch4_gael', 'ch_ch4_bruno', 'ch_ch4_nuria', 'ch_ch4_lola']), dict(
   gesperrt=[],
   auftrag=['Für die Schülerzeitung brauche ich eine Umfrage: „¿{{w_que_te_gusta|Qué te gusta hacer?}}“', 'Rede mit Gael, Bruno, Nuria und Lola. Auf Spanisch! Keine Angst, sie warten, bis du die passende Antwort gefunden hast.'],
   erinnerung=['{a} von {b} Gesprächen. Gael ist auf dem Sportplatz, Bruno im Flur, Nuria und Lola im Theater. Sprich sie an und wähle „Charlar“.'],
   abgabe=['Vier Interviews, komplett auf Spanisch! Weißt du eigentlich, wie gut du geworden bist?', 'Die Zeitung druckt es auf Seite eins.'],
   danach=['Die Schülerzeitung war in zehn Minuten vergriffen.']), ['q4_visita']),
 quest('q4_jagd', 'jagd', 'npc_quique', 'u4_patio', 'Ruhe auf dem Schulhof', 'Zwei wilde Mascotiger auf dem Schulgelände besiegen', dict(gegner='mon_mascotiger', anzahl=2), dict(
   auftrag=['Du hast Monster dabei? Gut. Auf der Wiese lauern gestreifte. Sie fressen die Luftballons!', 'Besieg zwei davon. Dann schließe ich auch zu, wenn die Party vorbei ist. Versprochen.'],
   erinnerung=['{a} von {b}. Die gestreiften sitzen im hohen Gras links, bei der Portería.'],
   abgabe=['Kein Knall mehr seit zehn Minuten. ¡Muchas gracias!'], danach=['Die Ballons hängen noch. Alle siebenunddreißig.']))
]

# ---------- Unidad 5 ----------
A5, a5, b5 = 'b1_u5_acercate', 'b1_u5_a', 'b1_u5_b'
dlg(U5, 'dlg_u5_irene', 'npc_irene5', A5, ['¡{name}! Du hast den Bus gefunden. Willkommen im {{w_centro|centro}}. ♥', 'Also: ein schwarzes Auto, ein Kino, ein Mann mit Maske. Aber ohne Maske erkennt ihn niemand. Wir brauchen eine Beschreibung.', 'Ist er {{w_alto|alto}} oder {{w_bajo|bajo}}? Hat er {{w_pelo|el pelo}} {{w_negro|negro}}? {{w_llevar|¿Lleva}} gafas? Trägt er eine Brille?', 'Mir fehlt nur noch {{w_idea|una idea}}, wen wir fragen. Ach ja, und … heute ist {{w_cumpleanos|mi cumpleaños}}. Aber das ist gerade nicht wichtig. Vergiss es. Wirklich.'],
    ['Wir müssen Leute fragen, die am Kino waren. Paloma, Curro, Marea.'])
dlg(U5, 'dlg_u5_paloma', 'npc_paloma', A5, ['Señora Paloma, Kinokasse, seit dreißig Jahren. Ich vergesse kein Gesicht. Bis letzte Woche. ☁', 'Jetzt sehe ich die Leute und weiß nur noch … Haare. {{w_largo|Largo}}, {{w_corto|corto}}, {{w_liso|liso}}, {{w_rizado|rizado}}. Einer hatte {{w_aparato|un aparato de dientes}}, so eine Zahnspange. Die Gesichter dazu sind weg.', 'Die Dame mit dem Kittel hat einen Film gezeigt, und danach war mein Kopf leer wie der Saal am Montag.', '{{w_cual|¿Cuál}} es tu Platz? Welcher ist deiner? Bist du sicher, dass du da hineinwillst? {{w_seguro_estar|¿Estás {z:segura|seguro}?}}'],
    ['Zwei Karten? Eine? Keine? Popcorn?'])
dlg(U5, 'dlg_u5_curro', 'npc_curro', a5, ['¡Buenas! Curro, Gitarren. {{w_guitarra|La guitarra}} ist wie ein Hund: Man muss jeden Tag mit ihr spazieren. ♪', 'Irene kommt {{w_vez|una vez}} {{w_por|por}} semana. Einmal pro Woche! Ich sage: Komm dreimal. {{w_todavia|Todavía}} klingt es wie eine Katze im Regen. Noch immer.', '{{w_poder|Puedes}} ruhig eine anfassen. Du kannst nichts kaputt machen. {{w_casi|Casi}} nichts.', 'Ein Mann hat gestern vier Saiten gekauft. {{w_castano|Pelo castaño}}, schwarzer Anzug, Handschuhe. Er hat gesummt. Schön sogar.'],
    ['Fünf Stunden üben pro Woche. Pro Tag wäre noch besser.'])
dlg(U5, 'dlg_u5_gael', 'npc_gael5', a5, ['¡Hola, {name}! {{w_adonde|¿Adónde vas?}} Wohin? Zum Strand? Ich auch gleich.', '{{w_ir|Voy}} {{w_a|a}} … hm. Eigentlich suche ich ein Geschenk für Irene. {{w_regalo|Un regalo}}. Heute ist doch {{w_feliz_cumple|¡Feliz cumpleaños!}}-Tag.', 'Nuria plant eine {{w_sorpresa|sorpresa}} im Garten ihrer Großeltern. Psst! Den Weg am Ende des Platzes hinunter.', 'Irene denkt, wir haben ihren Geburtstag alle vergessen. Dabei lachen wir uns seit Tagen kaputt. ☺'],
    ['Nicht verraten! Ich platze gleich vor Geheimnis.'])
dlg(U5, 'dlg_u5_telmo', 'npc_abuelo5', a5, ['Ich sitze hier {{w_un_rato|un rato}}. Eine Weile. Seit 1987.'.replace('{{w_un_rato|un rato}}', '{{w_rato|un rato}}').replace('1987', 'dreißig Jahren'), 'Soll ich dir eine Geschichte {{w_contar|contar}}? Mein Hund hat einmal ein Schiff gerettet. Oder das Schiff den Hund.', 'Früher kannte ich jede Geschichte dieser Stadt. Jetzt fehlen mir die Enden. ☁'],
    ['… und dann? Tja. Das Ende ist mir entfallen.'])
dlg(U5, 'dlg_u5_gris', 'npc_gris5', a5, ['Ich lese Zeitung. Siehst du? Zeitung. Sie steht nicht verkehrt herum.', 'Das Kino? Kenne ich nicht. Die Doktorin? Kenne ich noch weniger. {{w_que_va|¡Qué va!}}', '{{w_encontrar|¿Encontrar}} jemanden? Hier? In dieser Stadt findet man niemanden, Kind.'],
    ['Seite drei ist sehr spannend. Sie ist leer.'])
dlg(U5, 'dlg_u5_marea', 'npc_marea', a5, ['¡Hola! Marea, Surferin. {{w_rubio|Rubia}} von der Sonne, nicht vom Friseur. ☀', 'Früh morgens gehört {{w_playa|la playa}} mir allein. Und den Möwen.', 'Irene ist meine Cousine. Sie mag alles, was klingt: {{w_le_gusta|le gusta}} la guitarra, {{w_le_gusta|le gustan}} las canciones. Und Süßes, natürlich.', 'Schwarzes Auto? Ja! Gestern stand eines am {{w_centro_comercial|centro comercial}}. Der Fahrer war {{w_guapo|guapo}}, aber er hat nie gelächelt.'],
    ['Die Wellen sind heute klein. Aber gemein.'])
dlg(U5, 'dlg_u5_toni', 'npc_toni', a5, ['Rettungsschwimmer Toni. Nicht rennen, nicht drängeln, nicht untergehen.', '{{w_balon|El balón}} da draußen? Schon der dritte heute. Der Wind liebt Bälle.', 'Neulich ein {{w_bajo|bajo}}er Herr im grauen Anzug, mitten im Sand. Mit Aktenkoffer. Er fragte nach dem Weg zum {{w_polideportivo|polideportivo}}.'.replace('{{w_bajo|bajo}}er', 'kleiner'), 'Und dann rief er: „{{w_cansado|¡Estoy cansado!}}“ Müde war er. Vom Lügen, wenn du mich fragst.'],
    ['¡Cuidado! Vorsicht, Möwe von links!'])
dlg(U5, 'dlg_u5_bruno', 'npc_bruno5', b5, ['Oh, {name}! Ich baue eine Burg für einen Krebs. Er heißt Ricardo. ☺', 'Er ist sehr {{w_gracioso|gracioso}}. Witzig, meine ich. Er läuft nur seitwärts.', 'Irene mag {{w_golosinas|golosinas}}. {{w_me_gustan|Me gustan}} auch. Deshalb darf ich die Tüte nicht tragen, sagt Marea.', '{{w_te_gusta|¿Te gusta}} die Burg? Sag ruhig ja.'],
    ['Ricardo möchte einen Balkon.'])
dlg(U5, 'dlg_u5_lola', 'npc_lola5', b5, ['{{w_que_tal_sust|¿Qué tal}} el concierto? Du warst gar nicht mehr da! Es war {{w_guay|guay}}. Nuria hat gesungen wie eine Lerche. ♪', '{{w_contento|Estoy contenta}}. Zufrieden, weißt du? Das F hat nicht geklemmt.', 'Für Irene schreibe ich ein Lied. Sie sammelt Lieder. In lauter losen Zetteln! Sie bräuchte ein Heft mit Schloss.'],
    ['La la laaa … Nein, noch mal.'])
dlg(U5, 'dlg_u5_nuria', 'npc_nuria5', b5, ['¡Chis, {name}! Leise! Das hier ist {{w_sorpresa|la sorpresa}} für Irene. !', 'Sie glaubt, wir haben ihren Geburtstag vergessen. Dabei {{w_buscar_a|busco a}} … ich suche seit gestern jemanden, der mir hilft!', 'Der {{w_jardin|jardín}} ist fertig, die Torte auch. Fast. Ein Stück musste ich probieren.'],
    ['Wenn sie kommt, rufen alle: {{w_felicidades}}'])
dlg(U5, 'dlg_u5_carmen', 'npc_abu5', b5, ['Ich bin Irenes Oma. Zwölf Tortillas habe ich gemacht. Zwölf! ♥', 'Früher war {{w_pinata|la piñata}} aus Ton. Heute aus {{w_carton|cartón}}. Besser für den Kopf der Gäste.', '{{w_enfermo|¿Estás enfermo?}} Nein? Dann iss! Du bist ganz blass.'], ['Noch eine Tortilla? Das war keine Frage.'])
dlg(U5, 'dlg_u5_olvido', 'olvido', None, ['Psst. Der Film läuft. ☁', 'Ich bin Doctora Olvido, Abteilung Vergessen. Bei mir sieht man einen Film und verlässt den Saal wie neu. Ganz leer.', 'Du suchst jemanden? Beschreib ihn mir. … Siehst du, du kannst es nicht. Komm wieder, wenn du weißt, wie er aussieht.'])
dlg(U5, 'dlg_u5_boss_vor', 'olvido', None, ['Groß, schwarze Haare, schwarzer Anzug. Sieh an. Jemand hat geübt. !', 'Schade um die Arbeit. Gleich läuft der zweite Film, und du vergisst ihn wieder. Alles. Auch {zw}.', ('spieler', 'kopfschuetteln'), 'Nicht? Dann zeige ich dir eine Doppelvorstellung. Zwei Monster zum Preis von einem!'])
dlg(U5, 'dlg_u5_boss_nach', 'olvido', None, ['Der Projektor … er läuft rückwärts! ☁', ('erzaehler', 'Auf der Leinwand flackern Gesichter, hundert, tausend. Draußen auf der Avenida bleiben Leute stehen und rufen sich plötzlich beim Namen.'), ('olvido', 'Der Jefe hat {zw} längst weggebracht. Aber {z:er|sie} hat eine Schachtel mit Süßigkeiten für irgendein Fest bemalt. Mehr weiß ich nicht. Ich habe es … vergessen.'), ('erzaehler', 'Doctora Olvido verschwindet durch den Notausgang. Auf ihrem Sitz liegt eine Schachtel. Darauf, in der Handschrift von {zw}: „Para Irene“.')])
dlg(U5, 'dlg_u5_fest', 'npc_nuria5', None, ['Du hast alles! Das Geschenk, die Süßigkeiten, und die Schachtel aus dem Kino. Dann los, alle verstecken!', ('erzaehler', 'Lampions gehen an. Schritte auf dem Kies. Das Gartentor quietscht.'), ('irene', 'Hallo? Nuria? Oma? Warum ist es hier so du– !'), ('npc_nuria5', '{{w_feliz_cumple|¡FELIZ CUMPLEAÑOS, IRENE!}} ♥'), ('irene', 'Ihr … ihr habt es NICHT vergessen! Ich bringe euch um. Ich liebe euch. In dieser Reihenfolge.'), ('irene', 'Eine {{w_pinata|piñata}}! {name}, du zuerst. Augen zu, Stock in die Hand!')])
dlg(U5, 'dlg_u5_nachpinata', 'irene', None, ['¡{{w_guay|Qué guay!}} Es regnet Bonbons! … Warte. Was ist das? !', ('erzaehler', 'Zwischen den Süßigkeiten liegt ein zusammengerollter Zettel. Du kennst die Schrift.'), 'Lies vor, {name}. Bitte.'])
Q5 = [
 quest('q5_busca', 'finde', 'npc_irene5', 'u5_centro', 'Se busca', 'Drei Zeugen auf Spanisch nach dem Mann mit der Maske fragen', dict(flags=['ch_ch5_paloma', 'ch_ch5_curro', 'ch_ch5_marea']), dict(
   auftrag=['Drei Leute haben den Mann ohne Maske gesehen: Señora Paloma am Kino, Curro im Gitarrenladen und Marea am Strand.', 'Frag sie, wie er aussieht. Auf Spanisch, sonst werden sie misstrauisch. Und merk dir jedes Wort!'],
   erinnerung=['{a} von {b} Zeugen. Paloma steht vor dem Kino, Curro vor dem Gitarrenladen, Marea am Strand. Sprich sie an und wähle „Charlar“.'],
   abgabe=['Alto, pelo negro y corto, traje negro, guantes … Groß, kurze schwarze Haare, schwarzer Anzug, Handschuhe. Und er summt.', 'Jetzt kann uns keiner mehr täuschen. {name}, geh ins Kino. Die Frau im Kittel weiß, wo {zw} ist.'],
   danach=['Groß, schwarze Haare, Handschuhe. Und eine Rose. Den erkenne ich jetzt überall.'])),
 quest('q5_retrato', 'sammel', 'npc_paloma', 'u5_centro', 'Caras perdidas', 'Wörter für Palomas verlorene Gesichter sammeln', dict(woerter=['w_pelo', 'w_corto', 'w_largo', 'w_rizado', 'w_liso', 'w_rubio', 'w_castano', 'w_negro', 'w_alto', 'w_bajo']), dict(
   auftrag=['Hilf mir, {name}. Wenn ich die Wörter für Haare und Größe zurückbekomme, kommen vielleicht auch die Gesichter.', 'Blond, braun, lockig, glatt … Hör den Leuten zu, in der Stadt und am Strand.'],
   erinnerung=['{a} von {b} Wörtern. Curro spricht gern über Haare, Marea auch, und Irene fragt sowieso nach allem.'],
   abgabe=['Ich sehe schon wieder Locken vor mir! Jetzt der Test: Ich frage, du antwortest.'], danach=['Der Herr mit dem Schnurrbart! Die Dame mit den roten Schuhen! Sie sind alle wieder da.'])),
 quest('q5_regalo', 'besuche', 'npc_gael5', 'u5_centro', '¿Qué le gusta a Irene?', 'Freunde fragen, was Irene gefällt', dict(npcs=['npc_marea', 'npc_bruno5', 'npc_lola5']), dict(
   auftrag=['Ich habe keine Ahnung, was Irene gefällt. Ich dachte an einen Fußball. Nuria sagt: „Nein.“', 'Frag Marea, Bruno und Lola. Sie sind alle am Strand. {{w_le_gusta|¿Qué le gusta a Irene?}}'],
   erinnerung=['{a} von {b}. Marea, Bruno und Lola sind am Strand, den Weg rechts hinunter.'],
   besuch={'npc_marea': ['Irene? Alles mit Musik! Le gusta la guitarra. Und bitte KEIN Fußball.'], 'npc_bruno5': ['Ihr gefällt … Süßes! Le gustan las golosinas. Mir übrigens auch.'], 'npc_lola5': ['Sie schreibt Lieder auf lose Zettel. Ein Heft zum Abschließen wäre perfekt.']},
   abgabe=['Musik, Süßes, ein Heft mit Schloss. Also kein Fußball? … Na gut.', 'Geh zu Nuria in den Garten, sie sammelt alles für die Party.'], danach=['Der Fußball ist jetzt für mich. ¡Qué sorpresa!'])),
 quest('q5_sorpresa', 'finde', 'npc_nuria5', 'u5_jardin', '¡Una fiesta sorpresa!', 'Geschenk, Süßigkeiten und die Schachtel aus dem Kino holen', dict(flags=['u5_s_regalo', 'u5_s_golosinas', 'u5BossFertig']), dict(
   gesperrt=['Wir wissen noch gar nicht, was Irene mag! Gael wollte herumfragen. Hilf ihm bitte zuerst.'],
   auftrag=['Drei Dinge fehlen. Erstens: ein Heft mit Schloss, im Geschenkeladen in der Avenida. Zweitens: Süßigkeiten, Marea hat welche am Strand.', 'Drittens … Irene hat erzählt, dass du ins Kino musst. Pass auf dich auf. Und bring mit, was du dort findest.'],
   erinnerung=['{a} von {b}. Geschenkeladen in der Avenida, Picknicktisch am Strand, und das Kino.'],
   abgabe=['Perfekt! Ich fülle die Piñata. Und du atmest einmal tief durch. Gleich kommt sie!'], danach=['Das war die beste Party des Jahres. Des Jahrhunderts! Bis zur nächsten.']), ['q5_regalo'])
]
def raus(n, o): json.dump(o, open(f'{D}/{n}.json', 'w'), ensure_ascii=False, indent=1)
H = 'Erzeugt von werkzeuge/dialoge_80.py (Version 8.0). Eigene Texte. {{w_…}} = Lernwort, [[…]] = Spanisch, {zw}/{z:a|b} = Zwilling.'
raus('dialoge-u4', dict(schema=1, _hinweis=H, dialoge=U4)); raus('dialoge-u5', dict(schema=1, _hinweis=H, dialoge=U5)); raus('quests-u4', dict(schema=1, _hinweis=H, quests=Q4)); raus('quests-u5', dict(schema=1, _hinweis=H, quests=Q5))
print(len(U4), len(U5), len(Q4), len(Q5))
