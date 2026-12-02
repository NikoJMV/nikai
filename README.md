# NIKAI V6.2

Kostenlose installierbare Android-Web-App mit Chat, Sprache, PDF-/Bildanalyse, Wetter, Erinnerungen und drei Designs.

## Installation
1. Vor der Aktualisierung in der bisherigen App unter **Chats → Backup herunterladen** eine Sicherung erstellen.
2. ZIP entpacken und die Dateien im GitHub-Repository `nikai` im Stammverzeichnis ersetzen.
3. GitHub Pages Deployment abwarten und die App im Chrome-Browser aktualisieren.
4. Neben dem Logo muss **V6.2** erscheinen.
5. Unter **NK → Einstellungen** eines der Designs A, B oder C auswählen.

## Erinnerungen
- Auf der Startseite **Erinnerungen** antippen.
- Titel sowie zukünftiges Datum und Uhrzeit eingeben und speichern.
- Erinnerungen als erledigt markieren oder löschen.
- Die Einträge bleiben im lokalen Browser gespeichert und werden beim nächsten Öffnen erneut geprüft.
- **Wichtig:** NIKAI ist eine Web-App ohne Push-Server. Ein Alarm wird nur bei geöffneter App zuverlässig geprüft. Bei geschlossener App gibt es keine garantierten Hintergrundbenachrichtigungen. Für kritische Termine zusätzlich den Android-Kalender verwenden.

## Designs
- A Klassisch: Weiß / Blau
- B Modern: Dunkel / Violett
- C Dashboard: Creme / Türkis

## Daten und Datenschutz
- Bestehende lokale `nikai_chats`, `nikai_memories`, `nikai_key` und Einstellungen werden soweit kompatibel weiterverwendet.
- Erinnerungen liegen in `nikai_reminders` im lokalen Browser-Speicher.
- Backup exportiert Chats, Erinnerungen und Gedächtnis, jedoch **keinen API-Key**.
- Gemini-Anfragen und Dateianhänge werden an Google gesendet. GPS-Koordinaten werden bei aktivierter Standortfreigabe für Wetteranfragen an Open-Meteo gesendet.
- Browser-Speicher nicht löschen, wenn du die Daten behalten möchtest.
- Kein kostenpflichtiger Benachrichtigungsdienst erforderlich.

## Bekannte Grenzen
- PDF/Bilder bis 8 MB; DOCX nicht direkt unterstützt.
- Spracheingabe benötigt einen kompatiblen Browser und Mikrofonberechtigung.
- Die Designs sind funktionale Interpretationen der drei visuellen Entwürfe, keine pixelgenauen Kopien.
- Neue Funktionen wurden syntaktisch geprüft, aber nicht auf deinem konkreten Android-Gerät getestet.


## V6.3: Design B verfeinert
- Design B mit tieferem Marineblau, violetten Akzenten, Glass-Effekt, stärkeren Kartenkontrasten und neuer Typografie.
- Dezente Einblendanimationen, Touch-Rückmeldung und sehr langsamer Leuchteffekt der Assistentenkarte.
- Animationen respektieren die Systemeinstellung „Bewegung reduzieren“ und können zusätzlich in NIKAI deaktiviert werden.
- Designs A und C bleiben unverändert auswählbar.
- Bestehende Chats, Erinnerungen, Gemini-Modell, Standort- und Spracheinstellungen bleiben im lokalen Browser gespeichert.


## V6.4: Akkuoptimierung
- Eco ist Standard bei neuer Installation. Wahl unter NK → Einstellungen → Energiesparmodus.
- Eco: dauerhafte Animationen und Übergänge deaktiviert; Erinnerungsprüfung alle 60 Sekunden bei sichtbarer App; Wetterdaten 15 Minuten pro Standort in der Sitzung zwischengespeichert.
- Standard: keine dauerhaft pulsierende Assistentenkarte; Erinnerungsprüfung alle 30 Sekunden; Wettercache 5 Minuten.
- Premium: vollständige V6.3-Animationen; Erinnerungsprüfung alle 30 Sekunden; Wettercache 2 Minuten.
- Wenn NIKAI im Hintergrund ist, werden die Timer ausgesetzt und beim Sichtbarwerden wieder gestartet.
- Mikrofon wird nur nach Tastendruck aktiviert. Keine dauerhafte GPS-Abfrage.
- Browser können Hintergrundtimer ohnehin drosseln. Erinnerungen sind keine garantierten Android-Systemalarme.
- Die tatsächliche Akkuersparnis ist geräteabhängig und wurde nicht gemessen.


## V6.5 – Datum und optionale Internetrecherche
- Aktuelles lokales Datum, Uhrzeit und explizite Jahreszuordnung werden bei jeder Gemini-Anfrage neu übergeben.
- Beispiel: Bei Datum 02.12.2026 bedeutet „nächstes Jahr“ 2027.
- 🌐 im Chat aktiviert Google-Search-Grounding für **genau eine** folgende Textfrage. Standardmäßig ausgeschaltet, um Kontingente und mögliche Kosten zu vermeiden.
- Nach erfolgreicher Recherche werden bis zu acht vom Gemini-Dienst gelieferte Quellenlinks angezeigt.
- Wenn keine Quellen zurückgegeben werden, erscheint ein deutlicher Warnhinweis.
- Bei nicht unterstütztem Modell/Tool gibt NIKAI keine ungrounded Ersatzantwort aus.
- Google Search Grounding ist modell- und tarifabhängig; Preise und Gratis-Kontingente siehe offizielle Google-Dokumentation. Die App kann Gebühren nicht technisch ausschließen.
- Frühere Antworten werden nicht rückwirkend korrigiert.


## V6.5.1 Fehlerbehebung
- Alte Modellliste wird nicht mehr als harte Sperre verwendet; Modellliste wird stündlich aktualisiert.
- Abgelaufene modellbezogene Sperren werden entfernt.
- Der eingestellte Modellname wird immer zuerst versucht, sofern keine aktive lokale Sperre besteht.
- 404-Fehler erlauben Fallback zum nächsten Modell.
- Einstellungen → „Gemini-Verbindung testen“ sendet eine minimale echte Anfrage und zeigt HTTP-Code sowie Fehlermeldung an, auch wenn der normale Chat lokal gesperrt ist.
- Internetrecherche bleibt optional und ist im Normalchat ausgeschaltet.
- Keine Zusage, dass ein tatsächlich ausgeschöpftes Google-Kontingent dadurch umgangen wird.


## V6.5.2: Sperrlogik vereinfacht
- Entfernt bei erstem Laden ausschließlich alte lokale 429-Sperrschlüssel.
- Keine lokalen Sperren oder Modelllisten mehr als Vorbedingung für Chat-Anfragen.
- Versucht zuerst das konfigurierte Modell direkt bei Gemini.
- 429 zeigt den tatsächlichen HTTP-Fehler und erzeugt keine neue lokale Sperre.
- 404 und 503: maximal ein alternatives Modell; keine unnötigen Wiederholungen.
- Internetrecherche bleibt standardmäßig aus und gibt bei 400/403 eine spezifische Fehlermeldung.
- Verbindungstest, Datumskontext, Design B, Eco, Erinnerungen, Dokumente, Sprache und Wetter bleiben erhalten.


## V6.6: Unabhängige Recherche
- 🌐 sucht ohne Gemini-Grounding und ohne zusätzlichen API-Key.
- Sucht aktuelle Nachrichten über GDELT DOC API (ungefähr letzte drei Monate) und Hintergrundartikel über die deutschsprachige Wikipedia.
- Zeigt direkte anklickbare Links zu Originalartikeln und, sofern verfügbar, kurze Wikipedia-Auszüge.
- Zusätzlich Link für eine manuelle breitere Websuche im Browser.
- Keine Gemini-Anfrage bei aktivierter 🌐-Recherche; daher kein Gemini-429 wegen der Suchfunktion.
- Wichtige Einschränkung: GDELT und Wikipedia sind KEINE vollständige Websuchmaschine. NIKAI erstellt dabei bewusst keine vermeintlich verifizierte KI-Zusammenfassung.
- Die Recherche kann aus Browsergründen (CORS), durch Netzstörungen oder Dienstlimits fehlschlagen; dann wird eine klare Meldung angezeigt.
- Suchbegriffe werden an GDELT/Wikipedia übertragen. Keine vertraulichen Inhalte als Suchanfrage verwenden.
- Design B, Eco-Modus, Sprachassistent, Erinnerungen, Wetter und PDF/Bildanalyse bleiben erhalten.


## V6.7: KI-gestützte Quellenrecherche
- 🌐 recherchiert unabhängig über GDELT und Wikipedia und zeigt Originalquellen.
- Standardmäßig fasst Gemini die gefundenen Titel, Metadaten und Wikipedia-Suchauszüge mit maximal einer zusätzlichen API-Anfrage zusammen.
- In NK → Einstellungen → „Recherche mit KI zusammenfassen“ kann die KI-Zusammenfassung deaktiviert werden. Dann bleibt die Recherche vollständig unabhängig von Gemini.
- Bei HTTP 429 oder anderen Gemini-Fehlern werden trotzdem die gefundenen Quellen angezeigt.
- Die KI bekommt aktuelle lokale Datumsangaben und Anweisungen gegen erfundene Quellen und Prompt-Injection aus Suchtreffern.
- Wichtig: Die App lädt KEINE vollständigen Zeitungsartikel. KI-Antworten sind daher vorläufige Einordnungen, keine vollständig verifizierte Webrecherche.
- Eine KI-Zusammenfassung verbraucht eine Gemini-Anfrage und kann auf das kostenlose Kontingent angerechnet werden.
- Alle bisherigen Funktionen, Design B und Eco-Modus bleiben erhalten.


## V6.7.1: Fehlerbehebung der unabhängigen Suche
- GDELT und Wikipedia werden robust auf JSON geprüft; Textantworten wie „One or more ...“ führen nicht mehr zu einer kryptischen JavaScript-Fehlermeldung.
- Bei zu spezifischen Suchbegriffen wird einmal eine kürzere Wikipedia-Suche versucht.
- Wenn ein Dienst fehlschlägt, bleiben Treffer des anderen Dienstes sichtbar.
- Keine zusätzlichen Gemini-Anfragen, außer der optionalen einen KI-Zusammenfassung bei vorhandenen Quellen.
- Dies beseitigt nicht mögliche API-Ratenlimits, CORS-Blockaden oder fehlende Suchtreffer.


## V6.8 Sicherheits- und Stabilitätsupdate
- Passwortgeschütztes Backup mit AES-256-GCM und PBKDF2-SHA256 (250.000 Iterationen, zufälliges Salt und IV).
- Backup-Wiederherstellung mit Strukturprüfung, Dateigrößenlimit und Bestätigung vor Überschreiben.
- Der Gemini API-Key wird **nicht** exportiert.
- Schaltflächen zum Entfernen des API-Keys und zum Löschen aller lokalen NIKAI-Daten.
- API-Key-Eingabefeld wird beim Schließen der Einstellungen geleert.
- Chatverlauf, Erinnerungen, Design B, Eco-Modus, Wetter, Sprache und KI-Recherche bleiben erhalten.

**Wichtige Grenzen:** Der Gemini API-Key bleibt für die bestehende direkte Browser-API-Architektur im lokalen Browser-Speicher und ist dort nicht vor Skripten derselben Herkunft, kompromittierten Geräten oder Browser-Erweiterungen geschützt. Für sichere produktive Nutzung ist ein authentifizierter Backend-Proxy nötig. Das verschlüsselte Backup schützt die exportierte Datei, nicht die laufende lokale App-Datenbank. Bei verlorenem Backup-Passwort kann die Datei nicht entschlüsselt werden.


## V6.9 – intelligenteres Gedächtnis
- Erinnerungen mit Kategorie Beruf, Immobilien, Privat oder Allgemein, bearbeitbar, pausierbar und löschbar.
- Nur bis zu acht zur aktuellen Frage relevante, ausdrücklich gespeicherte Erinnerungen werden an Gemini übergeben.
- Optionaler Vorschlagsmodus: Erkennt einige explizite Formulierungen wie „Merke dir …“ oder „Ich bevorzuge …“ und legt sie zur manuellen Bestätigung vor. Keine automatische Übernahme.
- Alte Gedächtniseinträge werden beim ersten Start in die neue Struktur übernommen.
- Verschlüsselte Backups enthalten jetzt zusätzlich Kategorien und offene Vorschläge; ältere Backups bleiben importierbar.
- Alle Einträge bleiben lokal gespeichert. An Gemini werden nur die für eine Anfrage ausgewählten Gedächtnistexte gesendet.
- Das Gedächtnis ist bewusst regelbasiert, keine semantische Vektordatenbank. Ähnliche Formulierungen ohne gemeinsame Schlüsselwörter können übersehen werden.
