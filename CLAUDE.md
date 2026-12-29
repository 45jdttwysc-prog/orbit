# So änderst du diese App

Dieses Repository ist öffentlich und enthält nur die leere Hülle und verschlüsselte Dateien. Das lesbare Programm liegt im privaten Artefakt "Chiron" (früher "Jarvis") des Besitzers. Er sagt in normalen Sätzen, was er anders haben will. Er programmiert nicht: zeig ihm Bilder statt Technik und antworte kurz auf Deutsch.

Es gibt zwei Apps: die Trainings-App (Wurzel dieses Repositorys, Quellen in `~/werkstatt/seite`) und die Schlaf- und Erholungs-App (`asklepios/`, Quellen in `~/werkstatt/heil`, den Rest nimmt sie aus `seite`). Beide teilen Schlüssel, Tür (`start.js`, `kern.js`, `sw.js`, `direkt.js`) und Messwerte. Was bei der zweiten anders ist, steht in `window.TUER` in `asklepios/index.html` und `self.TUER` in `asklepios/sw.js`.

## Ablauf

1. **Holen.** Mit den Artefakt-Werkzeugen (claude-artifacts) sein eigenes Artefakt "Chiron" suchen (`list_artifacts`), Version merken, die Datei mit `read_file` und `paths: ["werkzeug/werkstatt.json"]` holen (nicht mit `path`, dafür ist sie zu groß). Sie landet auf der Platte, die Antwort nennt den Ort. Fehlen die Werkzeuge oder das Artefakt, sag ihm das und hör auf. Bau nichts nach.
2. **Auspacken.** `node werkstatt/werkstatt.js auf DATEI` legt alles nach `~/werkstatt`, also außerhalb des Repositorys. Dort zuerst `LIESMICH.md` lesen: Sie sagt, welche Datei was macht und was ihm wichtig ist. Danach `list_files` als Datei speichern und mit `gleich DATEI` prüfen, ob im Artefakt inzwischen etwas neuer ist.
3. **Ändern und ansehen.** Zuerst in `~/werkstatt/seite/bauplan.js` schauen: Farben, Größen, Formen, Plätze, Namen und das Modell sind dort je eine Zeile. Schickt er einen kopierten „Jarvis-Umbau“, kommt genau dieser Inhalt in den Bauplan. Alles andere in `~/werkstatt/quelle` (3D) und `~/werkstatt/seite` (Seiten) ändern. `node werkstatt/werkstatt.js bau`, dann `… bild vorher "" schiff galaxie-training` und die Bilder selbst anschauen. Bei großen Änderungen am Aussehen zuerst ein Bild schicken.
4. **Testen.** `node werkstatt/werkstatt.js test`. Alles muss "ok" sein. Es dauert einige Minuten, darum in Teilen aufrufen: `test wege`, `test funktion`, `test gesten`, `test reise`, `test flug`, `test umbau`, `test plan`.
5. **In die App.** `node werkstatt/werkstatt.js app` packt verschlüsselt nach `fest/` und `asklepios/fest/`. Nur diese beiden einchecken und auf `main` hochladen. Die App holt sich das beim nächsten Öffnen selbst.
6. **Sichern.** `node werkstatt/werkstatt.js zu` nennt die Dateien, die mit `publish_files` ins private Artefakt gehören, samt `werkzeug/werkstatt.json`. Hochladen, dann `… zu fertig`. Ohne diesen Schritt geht die Änderung beim nächsten Mal verloren.

## Regeln

- Nie lesbare Quellen, Daten, Namen, Orte oder Schlüssel in dieses Repository, auch nicht in Commit-Texte oder Kommentare.
- `bild/` und `tag/` nur mit `app.js bild` und `app.js tag` aus der Werkstatt neu packen, nie von Hand ändern.
- Geöffnet wird die App über einen Link mit Schlüssel (`#k=…`), den nur der Besitzer hat. Den Link nie ausgeben, einchecken oder in Texte schreiben. Er liegt nur als `zugang.json` in seinem privaten Artefakt. Neu anlegen: `app.js schluessel` aus der Werkstatt.
- `puls/geraet.txt` enthält die öffentlichen Codes. Er darf mehrere Zeilen haben, je Gerät oder Link eine. Ändert er sich, müssen `bild`, `fest` und `tag` neu gepackt werden.
- Den Zugang zur Uhr trägt der Besitzer selbst als Repository-Geheimnis ein. Nie im Chat danach fragen.
- `ios/` ist die Hülle für TestFlight und App Store. Sie zeigt dieselbe Seite, deshalb braucht eine Änderung am Programm dort nichts. Der Lauf `ios` baut und startet sie, das Ergebnis liegt im Zweig `ios`. Ohne freien Mac versucht er es stündlich neu, der Zweig `ios-stand` sagt, woran es hängt. Neue Geräte: Code als weitere Zeile in `puls/geraet.txt`.
