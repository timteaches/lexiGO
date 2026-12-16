# ACHTUNG (4.4): überholt. Die Daten in daten/*-u3.json wurden seitdem von Hand weitergepflegt (neue Monster, Wochentage und Jahreszeiten) – nicht mehr ausführen.
# Erzeugt daten/lernstoff-u3.json (Unidad 3 „Mi familia“). Nur Vokabeln + deutsche Bedeutung aus der Liste;
# Lückensätze, Kontexte, Merkhilfen und Rätsel sind eigene Sätze.
import json
W = []
def w(id, es, de, netz, gruppe, luecke, kontext, hinweis, raetsel=None, **extra):
    d = {"id": id, "es": es, "de": de, "wortnetz": netz, "gruppe": gruppe, "luecke": luecke, "kontext": kontext, "hinweis": hinweis}
    if raetsel: d["raetsel"] = raetsel
    d.update(extra); W.append(d)

F, R, G, T, C = 'netz_familia', 'netz_retrato', 'netz_granja', 'netz_tener', 'netz_charla'
# ---------- Familie ----------
w('w_familia', 'la familia', 'die Familie', F, 'familie', 'Mi ___ es grande: tengo dos tíos y cuatro primos.', 'Alle, die zusammengehören: Eltern, Geschwister, Großeltern …', 'familia – wie das deutsche „Familie“, nur mit a am Ende.', 'Eltern, Kinder, Großeltern – alle zusammen.')
w('w_mirar', 'mirar algo', 'etw. anschauen', F, 'verb', 'Los primos ___ las fotos del álbum.', 'Mit den Augen auf etwas achten', 'mirar – „Mira“ ist auch ein Name für einen Stern: Den schaut man an.', 'Das machst du mit den Augen, zum Beispiel bei Fotos.',
  konj={"es": ["miro", "miras", "mira", "miramos", "miráis", "miran"], "de": ["schaue an", "schaust an", "schaut an", "schauen an", "schaut an", "schauen an"]}, lueckeLoesung='miran')
w('w_mira', '¡Mira!', 'Schau mal!', F, 'ausruf', '¡___! Este es el caballo del abuelo.', 'Wenn man jemandem etwas zeigen will', '¡Mira! kommt von mirar: Schau!', 'Das ruft man, wenn jemand etwas sehen soll.')
w('w_estos_son', 'estos son, estas son + sust.', 'das sind + S.', F, 'ausdruck', '___ mis abuelos, Reme y Joaquín.', 'Wenn man mehrere Personen vorstellt', 'este es (einer) → estos son (mehrere). Für Frauen: estas son.', 'So stellst du mehrere Personen auf einmal vor.', lueckeLoesung='Estos son')
w('w_abuelos', 'los abuelos', 'die Großeltern', F, 'familie', 'Los ___ viven en una granja en el campo.', 'Die Eltern von Mama oder Papa', 'abuelo + abuela = los abuelos.', 'Die Eltern deiner Eltern – beide zusammen.')
w('w_abuelo', 'el abuelo', 'der Opa, Großvater', F, 'familie', 'El ___ Joaquín tiene un caballo.', 'Der Vater von Mama oder Papa', 'el abuelo – ein „Opa“ mit langem Namen.', 'Der Vater deiner Mutter oder deines Vaters.')
w('w_abuela', 'la abuela', 'die Oma, Großmutter', F, 'familie', 'La ___ Reme hace un pan muy bueno.', 'Die Mutter von Mama oder Papa', 'la abuela – -a für die Oma.', 'Die Mutter deiner Mutter oder deines Vaters.')
w('w_tia', 'la tía', 'die Tante', F, 'familie', 'Mi ___ Lupe es la hermana de mi madre.', 'Die Schwester von Mama oder Papa', 'tía mit Akzent auf dem í: TÍ-a.', 'Die Schwester deiner Mutter oder deines Vaters.')
w('w_tio', 'el tío', 'der Onkel', F, 'familie', 'El ___ Ramiro es muy divertido.', 'Der Bruder von Mama oder Papa', 'el tío – auch „der Typ“ unter Freunden.', 'Der Bruder deiner Mutter oder deines Vaters.')
w('w_padres', 'los padres', 'die Eltern', F, 'familie', 'Mis ___ viven en Villapalabra.', 'Mutter und Vater zusammen', 'Achtung: los padres = die Eltern, nicht „die Väter“.', 'Mutter und Vater zusammen.')
w('w_madre', 'la madre', 'die Mutter', F, 'familie', 'Mi ___ se llama Inma.', 'Andere sagen mamá', 'madre – Mama sagt man zu Hause: mamá.', 'Die Frau, die dich großzieht – zu Hause sagst du Mama.')
w('w_padre', 'el padre', 'der Vater', F, 'familie', 'Mi ___ se llama Andrés.', 'Andere sagen papá', 'padre – „Pate“ steckt drin.', 'Der Mann, der dich großzieht – zu Hause sagst du Papa.')
w('w_primo', 'el primo, la prima', 'der Cousin, die Cousine', F, 'familie', 'Alba es mi ___: es la hija de mi tía.', 'Die Kinder von Onkel und Tante', 'primo/prima – „prima“ heißt hier nicht toll, sondern Cousine!', 'Das Kind deiner Tante oder deines Onkels.', lueckeLoesung='prima')
w('w_mujer', 'la mujer', 'die Frau, die Ehefrau', F, 'familie', 'Lupe es la ___ de mi tío.', 'Eine erwachsene Frau – oder die Ehefrau von jemandem', 'la mujer: muj-ER. Das j klingt rau, wie ch in „Bach“.', 'Eine erwachsene Person, kein Mann – oder die Ehefrau von jemandem.')
w('w_hermanos', 'los hermanos', 'die Geschwister', F, 'familie', '¿Tienes ___? – Sí, tengo dos.', 'Brüder und Schwestern zusammen', 'hermano + hermana = los hermanos.', 'Brüder und Schwestern zusammen.')
w('w_hijo', 'el hijo, la hija', 'der Sohn, die Tochter', F, 'familie', 'Rubén es el ___ de mis tíos.', 'Das Kind von jemandem', 'hijo – das h ist stumm: „IG-o“.', 'Das Kind von Eltern: ein Junge oder ein Mädchen.')
w('w_companero', 'el compañero, la compañera', 'der Lebensgefährte, die Lebensgefährtin', F, 'familie', 'Jordi es el ___ de mi prima mayor.', 'Der Partner, mit dem man zusammenlebt (auch: Mitschüler)', 'compañero – wer das Brot (pan) mit dir teilt.', 'Der Mensch, mit dem jemand zusammenlebt, ohne verheiratet zu sein.')
# ---------- Wie ist jemand? ----------
w('w_pequeno', 'pequeño, pequeña', 'klein', R, 'adjektiv', 'El gatito es muy ___.', 'Nicht groß', 'pequeño mit ñ: pe-KE-njo.', 'Das Gegenteil von groß.', lueckeLoesung='pequeño')
w('w_grande', 'grande', 'groß', R, 'adjektiv', 'La granja de los abuelos es bastante ___.', 'Nicht klein', 'grande – wie „grandios“: groß.', 'Das Gegenteil von klein.')
w('w_interesante', 'interesante', 'interessant', R, 'adjektiv', 'La historia del abuelo es muy ___.', 'Etwas, das man genauer wissen will', 'interesante – fast wie im Deutschen.', 'So ist etwas, über das man gern mehr erfahren möchte.')
w('w_aburrido', 'aburrido, aburrida', 'langweilig', R, 'adjektiv', 'Los lunes son un poco ___.', 'Nicht spannend', 'aburrido – „ab-gebrüht“: nichts passiert.', 'So ist etwas, bei dem man fast einschläft.', lueckeLoesung='aburridos')
w('w_tranquilo', 'tranquilo, tranquila', 'ruhig', R, 'adjektiv', 'El caballo Lucero es muy ___.', 'Nicht laut und nicht nervös', 'tranquilo – „Tranquilizer“ macht ruhig.', 'So ist jemand, der leise und gelassen ist.')
w('w_majo', 'majo, maja', 'nett, sympathisch', R, 'adjektiv', 'Jordi es muy ___: siempre ayuda.', 'Jemand, den man mag', 'majo – „ma-jo, mag ich so“.', 'So ist jemand, den alle gern mögen.')
w('w_pesado', 'pesado, pesada', 'nervig', R, 'adjektiv', 'Mi primo es un poco ___.', 'Jemand, der einem auf die Nerven geht (wörtlich: schwer)', 'pesado heißt auch schwer – wie ein schwerer Rucksack voller Fragen.', 'So ist jemand, der dir auf die Nerven geht.')
w('w_divertido', 'divertido, divertida', 'lustig', R, 'adjektiv', 'El tío Ramiro es muy ___.', 'Jemand, mit dem man viel lacht', 'divertido – „Divertimento“ ist ein fröhliches Musikstück.', 'So ist jemand, mit dem man viel lacht.')
w('w_inteligente', 'inteligente', 'intelligent, klug', R, 'adjektiv', 'Alba es muy ___: lee mucho.', 'Jemand, der schnell versteht', 'inteligente – wie „intelligent“, mit -e am Ende.', 'So ist jemand, der viel weiß und schnell versteht.')
w('w_estricto', 'estricto, estricta', 'streng', R, 'adjektiv', 'La tía Lupe es un poco ___ con las gallinas.', 'Jemand mit vielen Regeln', 'estricto – „strikt“.', 'So ist jemand, der auf Regeln achtet.', lueckeLoesung='estricta')
w('w_precioso', 'precioso, preciosa', 'entzückend', R, 'adjektiv', '¡Qué gatito tan ___!', 'Wunderschön, zum Verlieben', 'precioso – „kostbar“ wie ein Edelstein.', 'So ist etwas, das man unglaublich süß findet.')
w('w_carinoso', 'cariñoso, cariñosa', 'liebevoll, zärtlich, zutraulich', R, 'adjektiv', 'Los gatos de la abuela son muy ___.', 'Jemand, der gern kuschelt', 'cariñoso mit ñ – „Ka-rin-jo-so“, wie ein Kuss auf die Backe.', 'So ist ein Tier, das gern gestreichelt wird.', lueckeLoesung='cariñosos')
w('w_fiel', 'fiel', 'treu', R, 'adjektiv', 'Canelo es un perro muy ___.', 'Jemand, der immer zu dir hält', 'fiel – er fällt nie von deiner Seite.', 'So ist ein Hund, der immer bei dir bleibt.')
w('w_facil', 'fácil', 'leicht', R, 'adjektiv', 'Este ejercicio es muy ___.', 'Nicht schwer', 'fácil – betont vorn: FÁ-cil.', 'Das Gegenteil von schwer.')
w('w_dificil', 'difícil', 'schwer, schwierig', R, 'adjektiv', 'Montar a caballo es un poco ___.', 'Nicht leicht', 'difícil – betont in der Mitte: di-FÍ-cil.', 'Das Gegenteil von leicht.')
w('w_alergico', 'alérgico, alérgica', 'allergisch', R, 'adjektiv', 'Rubén es ___ a los gatos.', 'Wenn man von etwas niesen muss', 'alérgico – „Allergie“: ha-tschi!', 'So ist jemand, der von Katzenhaaren niesen muss.')
w('w_payaso', 'el payaso', 'der Clown', R, 'person', 'Mi tío es el ___ de la familia.', 'Jemand, der alle zum Lachen bringt', 'payaso – „Bajazzo“ ist ein alter Clownname.', 'Er hat eine rote Nase und bringt alle zum Lachen.')
w('w_que_adj', '¡Qué + adj. / + sust.!', 'Wie …! / Was für ein(e) …!', R, 'ausruf', '¡___ granja tan bonita!', 'Wenn man staunt', '¡Qué grande! – Wie groß! Mit Akzent auf dem é.', 'So beginnt ein Ausruf, wenn man staunt.', lueckeLoesung='Qué')
# ---------- Tiere und Bauernhof ----------
w('w_perro', 'el perro, la perra', 'der Hund, die Hündin', G, 'tier', 'El ___ de la granja se llama Canelo.', 'Ein Haustier, das bellt', 'perro mit rr: Das r rollt wie ein Knurren.', 'Ein Haustier, das bellt und mit dir spazieren geht.', lueckeLoesung='perro')
w('w_mascota', 'la mascota', 'das Haustier', G, 'tier', '¿Tienes una ___? – Sí, un perro.', 'Ein Tier, das bei einer Familie lebt', 'mascota – auch das Maskottchen.', 'Ein Tier, das mit einer Familie zusammenlebt.')
w('w_animal', 'el animal', 'das Tier', G, 'tier', 'En la granja hay muchos ___.', 'Lebewesen wie Hund, Pferd oder Huhn', 'el animal – Plural: los animales.', 'Hund, Pferd und Huhn sind alle so etwas.', lueckeLoesung='animales')
w('w_caballo', 'el caballo', 'das Pferd', G, 'tier', 'El abuelo da agua al ___.', 'Ein großes Tier, auf dem man reiten kann', 'caballo – „Kavallerie“ reitet auf Pferden. ll klingt wie j.', 'Ein großes Tier mit Mähne, auf dem man reiten kann.')
w('w_gallina', 'la gallina', 'das Huhn', G, 'tier', 'La ___ pone un huevo.', 'Ein Vogel auf dem Bauernhof, der Eier legt', 'gallina – „Gallus“ heißt Hahn auf Latein.', 'Ein Vogel auf dem Hof, der Eier legt.')
w('w_conejo', 'el conejo', 'das Kaninchen', G, 'tier', 'El ___ come una zanahoria.', 'Ein Tier mit langen Ohren', 'conejo – „Ko-NE-cho“, die Ohren stehen hoch.', 'Ein kleines Tier mit langen Ohren, das hoppelt.')
w('w_conejillo', 'el conejillo de Indias', 'das Meerschweinchen', G, 'tier', 'Alba tiene un ___ que se llama Chispa.', 'Ein kleines Haustier, das quiekt', 'conejillo = kleines Kaninchen. „de Indias“: aus Amerika.', 'Ein kleines, rundes Haustier, das quiekt.')
w('w_gato', 'el gato, la gata', 'der Kater, die Katze', G, 'tier', 'La ___ de la abuela tiene tres gatitos.', 'Ein Haustier, das miaut', 'gato – „Ga-to“ miaut.', 'Ein Haustier, das miaut und schnurrt.', lueckeLoesung='gata')
w('w_gatito', 'el gatito', 'das Kätzchen', G, 'tier', 'El ___ juega con una pelota.', 'Eine junge Katze', '-ito macht klein: gato → gatito.', 'Eine ganz junge Katze.')
w('w_juguete', 'el juguete', 'das Spielzeug', G, 'sache', 'El perro tiene un ___ rojo.', 'Etwas zum Spielen', 'juguete kommt von jugar – spielen.', 'Damit spielen Kinder – und manchmal Hunde.')
w('w_agua', 'el agua (f.)', 'das Wasser', G, 'sache', 'Los animales beben ___.', 'Zum Trinken', 'el agua ist weiblich, hat aber el: el agua fría.', 'Das trinken alle Tiere und Menschen.', lueckeLoesung='agua')
w('w_granja', 'la granja', 'der Bauernhof', G, 'ort', 'Los abuelos tienen una ___ con caballos.', 'Ein Hof mit Tieren und Feldern', 'granja – Getreide heißt grano.', 'Ein Hof auf dem Land mit Tieren und Feldern.')
w('w_campo', 'el campo', 'das Land', G, 'ort', 'Me gusta el ___: es muy tranquilo.', 'Das Gegenteil von Stadt', 'el campo – „Camping“ macht man auf dem Land.', 'Wo es Felder und Bauernhöfe gibt, nicht die Stadt.')
w('w_en_el_campo', 'en el campo', 'auf dem Land', G, 'ort', 'Mis tíos viven ___.', 'Nicht in der Stadt wohnen', 'en = in, auf – en el campo: auf dem Land.', 'Dort wohnt man, wenn man nicht in der Stadt wohnt.')
w('w_pueblo', 'el pueblo', 'das Dorf', G, 'ort', 'Campolindo es un ___ pequeño.', 'Ein kleiner Ort auf dem Land', 'pueblo – „Pöbel“ ist ein altes Wort für Volk: Im Dorf kennt jeder jeden.', 'Ein kleiner Ort mit wenigen Häusern.')
# ---------- Haben, wollen, wie alt? ----------
w('w_tener', 'tener algo (e → ie)', 'etw. haben', T, 'verb', 'Mis abuelos ___ un caballo y tres gatos.', 'Etwas besitzen', 'tener – ich habe: tengo, du hast: tienes (e → ie).', 'Das sagst du, wenn dir etwas gehört.',
  konj={"es": ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], "de": ["habe", "hast", "hat", "haben", "habt", "haben"]}, lueckeLoesung='tienen')
w('w_tengo', 'tengo', 'ich habe', T, 'verbform', '___ un perro y dos gatos.', 'Form von tener für „ich“', 'tengo – mit g, wie „gut, dass ich es habe“.', None, konjVon='w_tener', lueckeLoesung='Tengo')
w('w_tienes', 'tienes', 'du hast', T, 'verbform', '¿___ una mascota?', 'Form von tener für „du“', 'tienes – e wird zu ie: t-IE-nes.', None, konjVon='w_tener', lueckeLoesung='Tienes')
w('w_no_tengo', 'no tengo', 'ich habe keine', T, 'verbform', '___ hermanos.', 'Wenn man etwas nicht hat', 'no vor das Verb: no tengo.', None, konjVon='w_tener', lueckeLoesung='No tengo')
w('w_tener_anos', 'tener […] años', '[…] Jahre alt sein', T, 'ausdruck', 'Alba ___ doce años.', 'Das Alter angeben', 'Auf Spanisch „hat“ man Jahre: tengo 12 años.', 'So sagst du auf Spanisch dein Alter: mit „haben“.', lueckeLoesung='tiene')
w('w_cuantos_anos', '¿Cuántos años tienes?', 'Wie alt bist du?', T, 'frage', '¿___ años tienes? – Tengo doce.', 'Nach dem Alter fragen', 'cuántos = wie viele: Wie viele Jahre hast du?', 'Mit dieser Frage erfährst du, wie alt jemand ist.', lueckeLoesung='Cuántos')
w('w_querer', 'querer algo (e → ie)', 'etw. wollen', T, 'verb', 'Rubén ___ un perro, pero no un gato.', 'Etwas haben möchten', 'querer – e wird zu ie: quiero, quieres, quiere.', 'Das sagst du, wenn du dir etwas wünschst.',
  konj={"es": ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"], "de": ["will", "willst", "will", "wollen", "wollt", "wollen"]}, lueckeLoesung='quiere')
w('w_tu_tus', 'tu, tus', 'dein, deine', T, 'begleiter', '¿Dónde viven ___ abuelos?', 'Etwas gehört dir', 'tu ohne Akzent = dein. tú mit Akzent = du!', 'So sagst du „dein“ – für eins oder für mehrere.', lueckeLoesung='tus')
w('w_su_sus', 'su, sus', 'sein, seine, ihr, ihre', T, 'begleiter', 'La abuela busca ___ gafas.', 'Etwas gehört ihm oder ihr', 'su = sein ODER ihr. Plural: sus.', 'So sagst du „sein“ oder „ihr“.', lueckeLoesung='sus')
w('w_como_wie', 'como', 'wie (Vergleich)', T, 'vergleich', 'Mi primo es ___ mi hermano.', 'Beim Vergleichen', 'como ohne Akzent = wie (Vergleich). ¿cómo? mit Akzent = wie? (Frage).', 'Das Wort brauchst du, wenn du zwei Dinge vergleichst.')
w('w_bastante', 'bastante', 'ziemlich', T, 'menge', 'La granja es ___ grande.', 'Mehr als ein bisschen', 'bastante – „basta“ heißt genug: ziemlich genug.', 'Mehr als ein bisschen, aber nicht sehr.')
w('w_un_poco', 'un poco', 'ein bisschen, ein wenig', T, 'menge', 'Rubén es ___ pesado.', 'Nur wenig', 'un poco – „ein Pöckchen“.', 'Nicht viel, nur ein wenig.')
# ---------- Gesprächswörter ----------
w('w_tambien', 'también', 'auch', C, 'gespraech', 'Ana escucha música. Lili ___.', 'Wenn man zustimmt: ich auch', 'también – betont hinten: tam-BIÉN.', 'Das sagst du, wenn es bei dir genauso ist.')
w('w_tampoco', 'tampoco', 'auch nicht', C, 'gespraech', 'No tengo gatos. – Yo ___.', 'Wenn man bei einem Nein zustimmt', 'tampoco – das Nein-Gegenstück zu también.', 'Das sagst du, wenn etwas bei dir auch nicht so ist.')
w('w_por_que', '¿por qué?', 'warum?', C, 'frage', '¿___ quieres un perro?', 'Nach dem Grund fragen', '¿por qué? – zwei Wörter, mit Akzent.', 'Mit dieser Frage willst du einen Grund wissen.', lueckeLoesung='Por qué')
w('w_porque', 'porque', 'weil', C, 'gespraech', 'Quiero un perro ___ los perros son fieles.', 'Einen Grund angeben', 'porque – ein Wort, ohne Akzent: die Antwort auf ¿por qué?', 'Damit gibst du einen Grund an.')
w('w_genial', 'genial', 'genial, toll', C, 'gespraech', '¡La granja es ___!', 'Wenn etwas super ist', 'genial – wie im Deutschen. Ähnlich: fenomenal.', 'So findest du etwas richtig toll.')
w('w_no_se', 'no sé', 'ich weiß nicht', C, 'gespraech', '¿Dónde está Canelo? – ___.', 'Wenn man die Antwort nicht kennt', 'sé mit Akzent = ich weiß. no sé = ich weiß nicht.', 'Das sagst du, wenn du keine Antwort hast.')
w('w_seguro', 'seguro', 'bestimmt, sicherlich', C, 'gespraech', '¿Viene el tren? – Sí, ___.', 'Wenn man sich sicher ist', 'seguro – „sicher“, wie bei einer Versicherung (seguro).', 'Das sagst du, wenn du dir ganz sicher bist.')
w('w_por_favor', 'por favor', 'bitte', C, 'gespraech', 'Un vaso de agua, ___.', 'Höflich bitten', 'por favor – kurz und frech: porfa.', 'Das zauberhafte Wort, wenn du um etwas bittest.')
w('w_se_llama', 'se llama', 'er/sie/es heißt', C, 'gespraech', 'El caballo ___ Lucero.', 'Den Namen von jemandem sagen', 'me llamo, te llamas, se llama – ll klingt wie j.', 'So sagst du, wie jemand anderes heißt.')
w('w_barcelona', 'Barcelona', 'Barcelona', C, 'ort', 'Jordi es de ___.', 'Große Stadt am Meer im Nordosten Spaniens', 'Barcelona – Hauptstadt von Katalonien, mit dem Fußballclub.', 'Eine große Stadt am Mittelmeer, im Nordosten Spaniens.')
w('w_historia', 'la historia', 'die Geschichte', C, 'sache', 'El abuelo cuenta una ___ del pueblo.', 'Etwas, das man erzählt', 'historia – Geschichte, auch das Schulfach.', 'Etwas, das jemand erzählt – wahr oder erfunden.')

netze = [
 {"id": F, "titel": "Familie: wer gehört zu wem?", "art": "T", "monster": "mon_familion", "abschnitte": ["b1_u3_acercate", "b1_u3_a"]},
 {"id": R, "titel": "Wie ist jemand? Eigenschaften", "art": "T", "monster": "mon_adjetivaca", "abschnitte": ["b1_u3_a", "b1_u3_b"]},
 {"id": G, "titel": "Tiere und Bauernhof", "art": "T", "monster": "mon_mascoton", "abschnitte": ["b1_u3_acercate", "b1_u3_b"]},
 {"id": T, "titel": "Haben, wollen, wie alt?", "art": "G", "monster": "mon_tenertuga", "abschnitte": ["b1_u3_a", "b1_u3_b"]},
 {"id": C, "titel": "Gesprächswörter: auch, warum, weil", "art": "G", "monster": None, "abschnitte": ["b1_u3_acercate", "b1_u3_b"]}
]
def mon(id, name, sprite, netz, basis, angriff, gang, anim, ph, effekte, farbe, stufen):
    return {"id": id, "name": name, "sprite": sprite, "wortnetz": netz, "implementiert": True, "basis": basis, "angriff": angriff,
            "begegnung": {"abschnitt": "b1_u3_acercate"}, "evolutionsart": "wortnetz", "anim": dict(gang=gang, **anim), "platzhalter": ph,
            "effekte": effekte, "stufen": [{"stufe": 1}, {"stufe": 2}, {"stufe": 3}], "vorschlag": True,
            "angriffAnim": {"farbe": farbe, "mund": [0.14, 0.42], "stufen": stufen}}
monster = [
 mon('mon_familion', 'Familión', 'familion', F, {"atk": 12, "def": 10, "lp": 31}, 'schüttelt seine Mähne voller Familienfotos und brüllt alle Namen auf einmal', 'trotten',
     {"cut": 0.58, "tail": 0.72, "amp": 1, "tyMax": 0.82, "mitte": 0.5}, {"farbe": "#e8a83a", "kuerzel": "FAM", "form": "blob"},
     {"2": [{"typ": "heilen", "prozent": 8}], "3": [{"typ": "heilen", "prozent": 10}, {"typ": "teamAura", "lpProzent": 20, "atkProzent": 5}]}, '#f0b53c',
     [{"ausholen": "ducken", "bewegung": "rammen", "effekt": "welle", "groesse": 1}, {"ausholen": "ducken", "bewegung": "rammen", "effekt": "welle", "groesse": 2, "schlaege": 2}, {"ausholen": "zurueck", "bewegung": "sprung", "effekt": "welle", "groesse": 3, "schlaege": 2, "extra": "stampfen"}]),
 mon('mon_adjetivaca', 'Adjetivaca', 'adjetivaca', R, {"atk": 10, "def": 12, "lp": 33}, 'lässt ihre Flecken wandern – mal groß, mal klein, mal lustig', 'trotten',
     {"cut": 0.55, "tail": 0.7, "amp": 1, "tyMax": 0.85, "mitte": 0.5}, {"farbe": "#f4efe4", "kuerzel": "ADJ", "form": "blob"},
     {"2": [{"typ": "blindheit", "chance": 0.15, "zuege": 2, "verfehlen": 0.5}], "3": [{"typ": "blindheit", "chance": 0.25, "zuege": 2, "verfehlen": 0.5}]}, '#ff8fb1',
     [{"ausholen": "ducken", "bewegung": "rammen", "effekt": "staub", "groesse": 1}, {"ausholen": "ducken", "bewegung": "rammen", "effekt": "staub", "groesse": 2, "schlaege": 2}, {"ausholen": "zurueck", "bewegung": "rammen", "effekt": "funke", "groesse": 3, "schlaege": 2, "extra": "stampfen"}]),
 mon('mon_mascoton', 'Mascotón', 'mascoton', G, {"atk": 13, "def": 8, "lp": 29}, 'schüttelt ein zerkautes Spielzeug und springt dich schwanzwedelnd um', 'huepfen',
     {"cut": 0.56, "tail": 0.7, "amp": 1, "tyMin": 0.3, "tyMax": 0.88, "mitte": 0.5}, {"farbe": "#c8843a", "kuerzel": "MAS", "form": "blob"},
     {"2": [{"typ": "doppelbiss", "chance": 0.12}], "3": [{"typ": "doppelbiss", "chance": 0.22}]}, '#e8424a',
     [{"ausholen": "ducken", "bewegung": "sprung", "effekt": "biss", "groesse": 1}, {"ausholen": "ducken", "bewegung": "sprung", "effekt": "biss", "groesse": 2, "schlaege": 2}, {"ausholen": "ducken", "bewegung": "sprung", "effekt": "kralle", "groesse": 3, "schlaege": 3}]),
 mon('mon_tenertuga', 'Tenertuga', 'tenertuga', T, {"atk": 9, "def": 14, "lp": 34}, 'zieht alles aus ihrem Panzer, was sie HAT – und wirft es', 'schleichen',
     {"cut": 0.5, "tail": 0.66, "amp": 1, "tyMin": 0.4, "tyMax": 0.9, "mitte": 0.5}, {"farbe": "#5fae6a", "kuerzel": "TEN", "form": "igel"},
     {"2": [{"typ": "lpProzent", "prozent": 20}], "3": [{"typ": "lpProzent", "prozent": 30}, {"typ": "atkProRunde", "prozent": 3}]}, '#7fd36a',
     [{"ausholen": "aufladen", "bewegung": "schnellen", "effekt": "strahl", "groesse": 1}, {"ausholen": "aufladen", "bewegung": "schnellen", "effekt": "strahl", "groesse": 2}, {"ausholen": "aufladen", "bewegung": "schnellen", "effekt": "strahl", "groesse": 3, "extra": "stampfen"}])
]
einheit = {"id": "b1_u3", "typ": "unidad", "nummer": 3, "titel": "Mi familia", "spielbar": True, "abschnitte": [
  {"id": "b1_u3_acercate", "typ": "acercate", "titel": "¡Acércate!", "thema": "Familie, también/tampoco", "spielbar": True, "raum": None, "gebiet": "u3_pueblo", "wortnetze": [F, G, T, C]},
  {"id": "b1_u3_a", "typ": "A", "titel": "¿Cómo es tu familia?", "thema": "tener, Adjektive, Possessivbegleiter", "spielbar": True, "raum": None, "gebiet": "u3_granja", "wortnetze": [F, R, T, C]},
  {"id": "b1_u3_b", "typ": "B", "titel": "¿Por qué no?", "thema": "Haustiere, querer (e→ie), por qué/porque", "spielbar": True, "raum": None, "gebiet": "u3_granja", "wortnetze": [G, R, T, C]}]}
out = {"schema": 1, "stand": "13.12.2026 (Version 4.0)",
  "_hinweis": "Unidad 3 „Mi familia“ (Buch 1, S. 178–180). Nur Vokabeln und deutsche Bedeutung aus der Liste; Lückensätze, Kontexte, Merkhilfen und Rätsel sind eigene Sätze. Wird von js/u3.js zum Lernstoff dazugeladen (außer mit #aus-u3).",
  "_monsterHinweis": "4.0: Die vier Monster sind VORSCHLÄGE (vorschlag: true) mit Platzhalter-Bildern aus werkzeuge/monster_u3.py. Namen, Optik und Werte legt der Nutzer später fest.",
  "einheit": einheit, "wortnetze": netze, "monster": monster, "woerter": W}
json.dump(out, open('daten/lernstoff-u3.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(W), Counter(x['wortnetz'] for x in W))
