# 4.5: Questline für Chronologia (Campolindo/Granja) – wird in daten/quests-u3.json angehängt.
import json, os
P = os.path.join(os.path.dirname(__file__), '..', 'daten', 'quests-u3.json')
d = json.load(open(P, encoding='utf-8'))
d['quests'] = [q for q in d['quests'] if q['id'] not in ('q3_uhren', 'q3_horas', 'q3_zeitwaechter', 'q3_chronologia')]
d['quests'] += [
 {"id": "q3_uhren", "typ": "finde", "npc": "npc_chelo", "ort": "u3_pueblo", "titel": "Wann ist jetzt?",
  "kurz": "Vier stehengebliebene Uhren finden: Bahnhof, Kirchturm, Granja-Küche, {zw}s Zimmer",
  "voraus": ["q3_familia"],
  "ziel": {"flags": ["u3_uhr_bahnhof", "u3_uhr_kirche", "u3_uhr_standuhr", "u3_uhr_wecker"]},
  "texte": {
   "gesperrt": ["Ach, {name}, ich habe gerade Kundschaft, und ein Eis tropft schon wieder. Besuch erst deine Großeltern auf der Granja. Danach habe ich eine Aufgabe für dich."],
   "auftrag": [
    "{name}, hast du es auch gemerkt? Seit ein paar Tagen stimmt hier keine Uhr mehr. Die Leute kommen zu spät zum Brot und zu früh zum Fisch, und mein Eis schmilzt zur falschen Zeit!",
    "Jordi sagt, das ist ein Fall für einen Detektiv. Du hast den besten Blick im Dorf, finde ich. Such die Uhren: die Bahnhofsuhr, die Uhr am Kirchturm, die Standuhr in der Küche deiner Großeltern und den Wecker in {zw}s Zimmer.",
    "Schau auf jede [[reloj]] und merk dir, wie spät sie zeigt: [[¿Qué hora es?]] Dann komm zurück und erzähl es mir."],
   "erinnerung": ["Du hast {a} von {b} Uhren gefunden. Bahnhof, Kirchturm, Küche der Granja und {zw}s Zimmer – eine fehlt noch."],
   "abgabe": [
    "Alle vier? Lass hören … Bahnhof: Viertel vor zwölf. Kirche: zwölf Uhr genau. Standuhr: Viertel nach. Wecker: halb eins.",
    "Das ist keine Uhrzeit, das ist ein Durcheinander! Als hätte jemand die Stunde in Stücke gerissen und übers Dorf verteilt.",
    "Jordi kennt sich mit Uhrzeiten besser aus als ich. Frag ihn, {name}. Er schreibt gerade ein Kapitel darüber."],
   "danach": ["Seit ich weiß, dass es kein Zufall ist, schaue ich dauernd auf die Uhr. Es hilft nicht, aber es beruhigt."]}},
 {"id": "q3_horas", "typ": "sammel", "npc": "npc_jordi", "ort": "u3_pueblo", "titel": "Capítulo 4: La hora",
  "kurz": "Die Wörter der Uhrzeit sammeln: hora, reloj, ¿Qué hora es?, Son las …, a las …",
  "voraus": ["q3_uhren"],
  "ziel": {"woerter": ["w_hora", "w_reloj", "w_que_hora_es", "w_son_las", "w_en_punto", "w_y_cuarto", "w_y_media", "w_menos_cuarto", "w_a_que_hora", "w_a_las", "w_medianoche"]},
  "texte": {
   "gesperrt": ["Pst, ich schreibe gerade! Geh erst zu Chelo am Kiosk. Sie erzählt dir von den Uhren, und dann reden wir."],
   "auftrag": [
    "{name}! Chelo hat mir von den vier Uhren erzählt: Viertel vor zwölf, zwölf, Viertel nach, halb eins. Das ist Stoff für mein viertes Kapitel!",
    "Aber das kann ich nicht auf Deutsch aufschreiben. Die Leute hier sagen: [[¿Qué hora es?]] – [[Son las doce y media.]] Ich brauche die richtigen Wörter dafür.",
    "Sammle sie: [[la hora]], [[el reloj]], [[¿Qué hora es?]], [[Son las …]], [[en punto]], [[y cuarto]], [[y media]], [[menos cuarto]], [[¿A qué hora …?]], [[a las …]] und [[la medianoche]]. Du findest sie an den Uhren und am Fahrplan der Station. Danach teste ich dich!"],
   "erinnerung": ["Du hast {a} von {b} Wörtern. Schau auf den Aushang am Bahnhof und auf die Uhren: im Dorf, in der Küche auf der Granja und in {zw}s Zimmer."],
   "abgabe": ["Das reicht für Kapitel vier! Ich teste dich nur kurz. Ein Autor muss ja wissen, ob sein Leser mitkommt."],
   "danach": ["Kapitel vier heißt „Die Stunde, die verschwand“. Es wird mein bestes. Das Beste daran: Es ist wahr."]}},
 {"id": "q3_zeitwaechter", "typ": "jagd", "npc": "npc_eusebio", "ort": "u3_pueblo", "titel": "Die Schildkröte kennt die Zeit",
  "kurz": "Einen wilden Datortuga bei der Granja besiegen oder fangen",
  "voraus": ["q3_horas"],
  "ziel": {"gegner": "mon_datortuga", "anzahl": 1},
  "texte": {
   "gesperrt": ["Mmh. Heute nicht. Die Schafe sind unruhig. Frag erst Jordi nach seinem Kapitel."],
   "auftrag": [
    "Mmh. {name}. Die Zeit ist kaputt, das habe ich gemerkt. Der Zug um Mitternacht. Die Schafe, die um zwölf blöken wie um sechs.",
    "Es gibt ein Tier, das die Zeit besser kennt als jede Uhr: die Schildkröte im Schilf, am Ententeich der Granja. Datortuga. Sie trägt die vier Jahreszeiten auf dem Panzer.",
    "Such sie. Besiege oder fang eine. Wer sie versteht, versteht, wie die Zeit atmet. Mehr sage ich nicht. Mmh."],
   "erinnerung": ["Das Schilf am Ententeich der Granja, {name}. Datortuga ist langsam, aber ihr Panzer ist hart. Nimm Geduld mit."],
   "abgabe": [
    "Mmh. Du hast es geschafft. Die Schafe schauen dich anders an.",
    "Hör zu: Wer Datortuga kennt, den lässt auch Chronologia ein. Das sagt man hier. Geh zu Chelo. Sie hat etwas für dich vorbereitet."],
   "danach": ["Mmh. Die Schafe sind ruhig. Das ist alles, was ich wissen wollte."]}},
 {"id": "q3_chronologia", "typ": "begegnung", "npc": "npc_chelo", "ort": "u3_pueblo", "titel": "La hora de Chronologia",
  "kurz": "Chronologia am Kirchturm von Campolindo fangen",
  "voraus": ["q3_zeitwaechter"],
  "ziel": {"gegner": "mon_chronologia", "anzahl": 1},
  "texte": {
   "gesperrt": ["Das Rätsel der Uhren ist noch nicht ganz gelöst, {name}. Sprich mit Jordi und mit Señor Eusebio. Dann erzähle ich dir, was ich ahne."],
   "auftrag": [
    "{name}! Jordis Kapitel ist fertig, und Eusebio hat gesprochen. Alles passt zusammen: vier Uhren, ein Durcheinander, ein Zug um Mitternacht.",
    "Hier im Dorf erzählt man sich von [[Chronologia]], dem Wesen, das die Stunden zusammenhält. Es wacht im Turm der Kirche. Seit die grauen Männer die Zeit „abgeheftet“ haben, ist es wütend, und seine Wut zerreißt die Uhren.",
    "Stell dich vor das Portal der Kirche. Es hört dich. Aber Vorsicht: Es ist uralt und stärker als alles, was du kennst. Geh nur mit einem fitten Begleiter hin, und nimm ein Fangnetz mit, [[la red]]."],
   "erinnerung": ["Zur Kirche, {name}. Das Portal. [[A medianoche]] zeigt es sich, und die Uhren zeigen sowieso alle Mitternacht. Ein fitter Begleiter und ein Fangnetz, [[la red]]!"],
   "abgabe": [
    "Du hast es gefangen! Hörst du das? Die Kirchturmuhr schlägt gerade zwölf, nicht aus Wut, sondern aus Gewohnheit.",
    "Die Uhren gehen wieder richtig. Der Zug fährt wieder [[a las ocho]] statt um Mitternacht. {name}, du hast Campolindo die Zeit zurückgegeben."],
   "danach": ["Es ist [[las cinco y media]], und ich habe zum ersten Mal seit einer Woche genau Zeit für ein Eis. ¿Quieres uno?"]}}
]
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(d['quests']), 'Aufträge')
