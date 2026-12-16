# 4.5: Uhrzeit-Wörter für Chronologia (netz_hora) in daten/lernstoff-u3.json. Eigene Sätze, Merkhilfen und Rätsel.
import json, os
P = os.path.join(os.path.dirname(__file__), '..', 'daten', 'lernstoff-u3.json')
d = json.load(open(P, encoding='utf-8'))
d['woerter'] = [w for w in d['woerter'] if w.get('wortnetz') != 'netz_hora']
N = 'netz_hora'
def w(id, es, de, gruppe, luecke, kontext, hinweis, raetsel, loes=None, opt=None):
    e = {"id": id, "es": es, "de": de, "wortnetz": N, "gruppe": gruppe, "luecke": luecke, "kontext": kontext, "hinweis": hinweis, "raetsel": raetsel}
    if loes: e["lueckeLoesung"] = loes
    if opt: e["lueckeOptionen"] = opt
    d['woerter'].append(e)

w('w_hora', 'la hora', 'die Uhrzeit, die Stunde', 'uhr', 'La ___ de la comida es a las dos.', 'Der Moment, den die Uhr anzeigt',
  'hora – das h ist stumm, gesprochen wird „ora“. Im Englischen heißt es „hour“.', 'Eine Stunde hat sechzig Minuten – und so nennt man auch die Uhrzeit.')
w('w_reloj', 'el reloj', 'die Uhr', 'uhr', 'El ___ de la iglesia da las doce.', 'Ein Gerät mit Zeigern oder Ziffern',
  'reloj – das j klingt wie ein raues ch: „re-LOCH“. Die Betonung liegt auf dem o.', 'Du trägst sie am Handgelenk, oder sie hängt am Kirchturm.')
w('w_minuto', 'el minuto', 'die Minute', 'uhr', 'Espera un ___, por favor.', 'Ein ganz kleines Stück Zeit',
  'minuto – wie „Minute“, nur mit o am Ende. Männlich: el minuto.', 'Sechzig davon sind eine Stunde.')
w('w_despertador', 'el despertador', 'der Wecker', 'uhr', 'El ___ suena a las siete de la mañana.', 'Das Gerät, das dich aus dem Schlaf klingelt',
  'despertar heißt aufwecken – der despertador ist der „Aufwecker“.', 'Er klingelt morgens, und man will ihn sofort ausschalten.')
w('w_que_hora_es', '¿Qué hora es?', 'Wie spät ist es?', 'frage', '¿___ hora es? – Es la una.', 'Nach der Uhrzeit fragen',
  'Wörtlich: „Was für eine Stunde ist es?“ Man fragt nach der hora, nicht nach der „Zeit“.', 'Diese Frage stellst du, wenn du keine Uhr dabeihast.', 'Qué', ['Qué', 'Cuál', 'Cómo', 'Dónde'])
w('w_son_las', 'Es la una. / Son las …', 'Es ist … Uhr.', 'uhrzeit', '___ las dos de la tarde.', 'Die Uhrzeit nennen',
  'Nur bei eins heißt es es la una. Ab zwei Uhr sind es mehrere Stunden: son las dos, son las tres …', 'So beginnt jede Antwort auf „¿Qué hora es?“.', 'Son', ['Son', 'Es', 'Está', 'Hay'])
w('w_en_punto', 'en punto', 'genau, Punkt …', 'uhrzeit', 'Son las nueve ___.', 'Die volle Stunde, kein bisschen mehr',
  'en punto = „auf dem Punkt“. Auch „pünktlich“ trägt einen Punkt in sich.', 'Wenn der große Zeiger genau oben steht, sagt man es.')
w('w_y_cuarto', 'y cuarto', 'Viertel nach', 'uhrzeit', 'Son las tres ___. (3:15)', 'Eine Viertelstunde nach der vollen Stunde',
  'y = und, cuarto = Viertel: „drei und ein Viertel“. Wie ein Viertel Pizza.', 'Fünfzehn Minuten nach der vollen Stunde.', 'y cuarto', ['y cuarto', 'menos cuarto', 'y media', 'en punto'])
w('w_y_media', 'y media', 'halb (nach der vollen Stunde)', 'uhrzeit', 'Son las cuatro ___. (4:30)', 'Eine halbe Stunde nach der vollen Stunde',
  'Wörtlich: „vier und halb“ – es sind also 4:30. Im Deutschen heißt dasselbe „halb fünf“. Nicht verwechseln!', 'Dreißig Minuten nach der vollen Stunde.', 'y media', ['y media', 'y cuarto', 'menos cuarto', 'en punto'])
w('w_menos_cuarto', 'menos cuarto', 'Viertel vor', 'uhrzeit', 'Son las seis ___. (5:45)', 'Eine Viertelstunde vor der nächsten vollen Stunde',
  'menos = weniger: „sechs weniger ein Viertel“. Die Uhr zählt rückwärts auf die volle Stunde zu.', 'Fünfzehn Minuten, bevor die nächste Stunde beginnt.', 'menos cuarto', ['menos cuarto', 'y cuarto', 'y media', 'en punto'])
w('w_a_que_hora', '¿A qué hora …?', 'Um wie viel Uhr …?', 'frage', '¿___ sale el tren? – A las ocho.', 'Nach dem Zeitpunkt eines Ereignisses fragen',
  'a qué hora = „zu welcher Stunde“. Das a am Anfang gehört dazu.', 'So fragst du, wann der Zug abfährt.', 'A qué hora', ['A qué hora', 'Qué hora', 'Cuántos años', 'De dónde'])
w('w_a_las', 'a las …', 'um … Uhr', 'uhrzeit', 'El tren sale ___ ocho de la mañana.', 'Den Zeitpunkt eines Ereignisses nennen',
  'a las = um. Nur bei eins heißt es a la una (weil es nur „eine“ Stunde ist).', 'Mit diesen zwei Wörtern sagst du, wann etwas passiert.', 'a las', ['a las', 'a la', 'en las', 'por las'])
w('w_mediodia', 'el mediodía', 'der Mittag', 'tageszeit', 'Al ___ el sol está muy alto.', 'Zwölf Uhr, die Sonne steht ganz oben',
  'medio = Mitte, día = Tag: die Mitte des Tages.', 'Die Mitte des Tages: Dann wird gegessen.')
w('w_medianoche', 'la medianoche', 'die Mitternacht', 'tageszeit', 'El reloj de la iglesia suena a ___.', 'Zwölf Uhr in der Nacht',
  'media = Mitte, noche = Nacht: die Mitte der Nacht. Man sagt a medianoche.', 'Dann endet ein Tag und der nächste beginnt.')
w('w_manana', 'la mañana', 'der Morgen, der Vormittag', 'tageszeit', 'A las siete de la ___ suena el despertador.', 'Die ersten Stunden des Tages',
  'la mañana = der Morgen. Ohne Artikel bedeutet mañana „morgen“, also den nächsten Morgen.', 'Dann steht man auf und frühstückt.')
w('w_noche', 'la noche', 'die Nacht, der Abend', 'tageszeit', 'La luna brilla en la ___.', 'Wenn es dunkel ist',
  'noche – wie in „Nocturne“, dem Nachtstück in der Musik.', 'Dann sind die Sterne zu sehen.')
w('w_por_la_manana', 'por la mañana', 'morgens, vormittags', 'tageszeit', '___ tomo leche con cereales.', 'Jeden Morgen',
  'por la mañana, por la tarde, por la noche – drei Tageszeiten, drei Mal por la.', 'So sagst du, was du jeden Morgen tust.', 'Por la mañana', ['Por la mañana', 'Por la noche', 'Por la tarde', 'A la mañana'])
w('w_por_la_noche', 'por la noche', 'nachts, abends', 'tageszeit', '___ las estrellas brillan en el cielo.', 'Wenn es dunkel ist',
  'por la noche = nachts oder abends. Dazu passt por la mañana.', 'So sagst du, was nachts geschieht.', 'Por la noche', ['Por la noche', 'Por la mañana', 'Por la tarde', 'A la noche'])
w('w_temprano', 'temprano', 'früh', 'tageszeit', 'Mi abuelo se levanta muy ___.', 'Lange vor der Zeit',
  'temprano ist das Gegenteil von tarde (spät). Wie bei Frühaufsteher und Langschläfer.', 'Das Gegenteil von spät.')
w('w_puntual', 'puntual', 'pünktlich', 'tageszeit', 'Mi abuela siempre llega ___ a la cena: ni un minuto tarde.', 'Genau zur richtigen Zeit',
  'puntual – wie „punktuell“: auf den Punkt genau.', 'Wer es ist, kommt weder zu früh noch zu spät.')

for n in d['wortnetze']:
    if n['id'] == N:
        n['titel'] = 'Die Uhrzeit'; n['abschnitte'] = ['b1_u3_acercate', 'b1_u3_b']
for a in d['einheit']['abschnitte']:
    if a['id'] in ('b1_u3_acercate', 'b1_u3_b') and N not in a['wortnetze']: a['wortnetze'].append(N)
for m in d['monster']:
    if m['id'] == 'mon_chronologia':
        m.pop('spaeter', None)
        m['basis'] = {"atk": 17, "def": 16, "lp": 45}
        m['effekte'] = {
            "1": [{"typ": "ignoriereSchaedlich", "chance": 0.1}],
            "2": [{"typ": "ignoriereSchaedlich", "chance": 0.1}, {"typ": "rueckspulen", "chance": 0.2}],
            "3": [{"typ": "ignoriereSchaedlich", "chance": 0.1}, {"typ": "rueckspulen", "chance": 0.2}, {"typ": "heilenNachSerie", "jede": 3, "prozent": 50}]
        }
d['stand'] = d.get('stand')
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len([x for x in d['woerter'] if x['wortnetz'] == N]), 'Wörter')
