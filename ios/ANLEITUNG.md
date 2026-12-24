# Als richtige iPhone-App (TestFlight, App Store)

GitHub baut die App bei jeder Änderung kostenlos auf einem Mac und startet sie auf einem simulierten iPhone. Bild und Protokoll liegen im Zweig `ios`, der Verlauf im Zweig `ios-stand`. Findet GitHub keinen freien Mac, versucht es der Lauf stündlich neu. Steht im Protokoll `Ergebnis: success`, fehlt nur noch das Entwicklerkonto bei Apple.

**Was sie mehr kann als das Symbol auf dem Home-Bildschirm:** Sie erinnert selbst an Bettzeit, Einheiten und Termine, auch wenn sie zu ist. Das Briefing läuft bei gesperrtem Bildschirm weiter. Siri startet sie mit „Briefing mit Jarvis“.

## Einmal einrichten (ein Elternteil, etwa 99 US-Dollar im Jahr)

1. **Konto.** [Beim Apple Developer Program anmelden](https://developer.apple.com/programs/enroll/). Wer noch nicht volljährig ist, braucht dafür Mutter oder Vater mit deren Apple-Account.
2. **Kennung.** Unter [Identifiers](https://developer.apple.com/account/resources/identifiers/list) eine neue „App ID“ anlegen: `io.github.jdttwysc-prog.orbit`
3. **App-Eintrag.** In [App Store Connect](https://appstoreconnect.apple.com/apps) auf Plus, „Neue App“, Plattform iOS, diese Kennung wählen. Der Name im Store muss frei sein, auf dem iPhone heißt sie trotzdem Jarvis.
4. **Schlüssel.** In App Store Connect unter „Benutzer und Zugriff“, „Integrationen“ einen Team-Schlüssel mit der Rolle „Admin“ erzeugen und die Datei laden.
5. **Hinterlegen.** Im Repository unter Settings, Secrets and variables, Actions vier Geheimnisse anlegen. Nie in einen Chat kopieren.
   - `APPLE_TEAM`: die Team-ID aus dem Entwicklerkonto
   - `APPLE_KEY_ID`: die Schlüssel-ID
   - `APPLE_ISSUER`: die Aussteller-ID (Issuer ID)
   - `APPLE_KEY`: der ganze Inhalt der geladenen Datei
6. **Losschicken.** Actions, „ios“, „Run workflow“. Danach in App Store Connect unter TestFlight eine interne Gruppe anlegen und den eigenen Apple-Account eintragen.
7. **Laden.** Auf dem iPhone „TestFlight“ aus dem App Store laden, dort liegt Jarvis. Beim ersten Start will sie einmal aufgeschlossen werden: Jarvis in Claude öffnen, „ohne claude“ eintippen, „schlüssel kopieren“, dann in der App „schlüssel einfügen“.

Ein Stand in TestFlight gilt 90 Tage, dann genügt Schritt 6. Neues am Programm selbst kommt ohne neuen Stand an.

## Öffentlich im App Store

Dafür prüft Apple die App. In dieser Form würde sie durchfallen: Sie öffnet sich nur für ein einziges Gerät, ein Prüfer sähe nur den Gerätecode. Ein öffentliches Jarvis bräuchte eigene Konten, eigene Daten je Nutzer und einen Namen ohne fremde Marke.
