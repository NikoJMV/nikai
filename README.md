# NIKAI V4 – kostenlose Android-Version

NIKAI ist als installierbare Progressive Web App umgesetzt. Dadurch fallen weder Play-Store- noch Hostingkosten an, wenn die App lokal oder über einen kostenlosen statischen Webhost genutzt wird.

## Schnell testen
Auf einem Computer im Projektordner:

```bash
python3 -m http.server 8080
```

Dann im Browser `http://localhost:8080` öffnen.

## Auf Android installieren
1. Den Ordner auf GitHub Pages, Cloudflare Pages oder Netlify bereitstellen (kostenlose Tarife genügen).
2. Die HTTPS-Adresse auf dem Android-Handy mit Chrome öffnen.
3. Chrome-Menü > **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
4. NIKAI startet danach wie eine normale App im Vollbild.

Hinweis: Ein lokaler Aufruf der Datei `index.html` reicht für Installation und Service Worker nicht aus. Die Seite muss über HTTPS oder localhost bereitgestellt werden.

## Kostenlose KI aktivieren
1. In Google AI Studio einen Gemini API-Key erstellen.
2. NIKAI öffnen und oben rechts auf **NK** tippen.
3. API-Key einfügen und speichern.

Der Schlüssel wird im lokalen Browserspeicher des Geräts abgelegt. Für eine private Testversion ist das praktikabel. Für eine öffentliche oder geschäftliche Nutzung sollte der API-Key niemals im Client liegen, sondern über einen geschützten Server-Proxy verwendet werden.

## Datenschutz
- Keine Cloud-Datenbank eingebaut.
- Einstellungen liegen lokal auf dem Gerät.
- Chattexte werden zur Antwortgenerierung an die konfigurierte Gemini API gesendet.
- Keine Outlook-, OneDrive- oder Firmenkonto-Anbindung in Version 1.0.

## Enthalten
- Startseite im vereinbarten NIKAI-Design
- Bereiche Beruf, Immobilien, Privat
- Schnellaktionen
- Chat
- Spracheingabe, sofern Chrome sie unterstützt
- Offline-App-Hülle nach dem ersten Laden
- Demo-Modus ohne API-Key


## Änderungen in V3
- Standardmodell auf `gemini-3.8-flash` aktualisiert.
- Alte `gemini-2.5-flash`-Einstellung wird automatisch migriert.
- Bei temporärer Überlastung erfolgen automatisch drei Wiederholungsversuche nach ca. 2, 5 und 10 Sekunden.
- Verständlichere Fehlermeldungen für Überlastung, ungültige Schlüssel und nicht verfügbare Modelle.
- Service-Worker-Cache auf V3 angehoben, damit aktualisierte Dateien neu geladen werden.


## Änderungen in V4
- Sichtbare Versionsanzeige `V4` neben dem NIKAI-Logo.
- Sofortige Aktivierung des neuen Service Workers.
- Alte Caches werden beim Update automatisch gelöscht.
- HTML wird bevorzugt aus dem Netzwerk geladen.
- JavaScript und CSS nutzen Versionsparameter, damit Android nicht mehr V2/V3 ausführt.

## NIKAI V5
- Lokaler Chatverlauf mit bis zu 20 sichtbaren Unterhaltungen
- Kontext aus den letzten 12 Nachrichten je Chat
- Persönliches Gedächtnis mit explizitem Speichern und einzelnem Löschen
- Profile für Beruf, Immobilien und Privat
- Fünf direkt nutzbare Vorlagen
- Lokaler JSON-Backup-Export
- Sichtbare V5-Kennzeichnung und Cache-Migration

Alle Chats und Erinnerungen liegen nur im lokalen Browserspeicher. Browserdaten löschen entfernt diese Angaben. Vor einem Gerätewechsel deshalb das JSON-Backup exportieren. Keine vertraulichen Firmen- oder personenbezogenen Daten eingeben, solange NIKAI direkt die Gemini API nutzt.


## V5.1 Layout-Fix
- Gedächtnis-Button auf mobilen Browsern vom Senden-Button weg in den oberen rechten Inhaltsbereich verschoben.
- Cache-Version aktualisiert.


## V5.2
- Begrüßung wird automatisch anhand der lokalen Uhrzeit des Smartphones angepasst.
- 05:00–10:59 Guten Morgen; 11:00–13:59 Hallo; 14:00–17:59 Guten Nachmittag; 18:00–22:59 Guten Abend; 23:00–04:59 Hallo.
- Die Begrüßung wird während einer geöffneten Sitzung jede Minute aktualisiert.
- Cache-Version auf V5.2 aktualisiert.


## V5.3 – Modell-Fallback
- Fragt vor einer Anfrage die für den API-Key verfügbaren Gemini-Modelle über `/v1beta/models` ab.
- Bevorzugt weiterhin das in Einstellungen gewählte Modell.
- Bei HTTP 503 / hoher Auslastung: zwei kurze Wiederholungen pro Modell, danach automatischer Wechsel auf ein alternatives verfügbares Flash-Modell.
- Bevorzugte Fallback-Reihenfolge: `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, sofern sie vom Projekt tatsächlich gemeldet werden.
- 429 (Kontingent/Rate-Limit) wird separat behandelt und löst keinen sinnlosen Kapazitäts-Fallback aus.
- Cache-Version auf V5.3 aktualisiert.


## V5.4 – sparsamer Modell-Fallback
- Liste verfügbarer Modelle wird 24 Stunden lokal gecacht statt vor jeder Frage neu abgefragt.
- Normalfall: genau ein `generateContent`-Aufruf.
- Bei 503: nur ein Wiederholungsversuch nach 2,5 Sekunden.
- Bleibt 503 bestehen: höchstens ein Aufruf an genau ein alternatives verfügbares Flash-Modell.
- Bei 429: sofortige lokale 15-Minuten-Sperre; währenddessen werden keine weiteren Gemini-API-Aufrufe gesendet.
- Fehlermeldung informiert über die verbleibende Sperrzeit.
- Chat, Gedächtnis, Vorlagen und zeitabhängige Begrüßung bleiben erhalten.


## V5.5 – modellbezogene Sperren
- Alte globale V5.4-Sperre wird ignoriert.
- HTTP 429 sperrt nur das betroffene Modell lokal für 15 Minuten.
- Ein anderes freigegebenes Textmodell bleibt verwendbar.
- Höchstens zwei Textanfragen je Nutzereingabe (Hauptmodell und ein Fallback).
- Bei HTTP 503 Wechsel ohne zusätzliche Wiederholungsversuche.
- Modellliste bleibt 24 Stunden zwischengespeichert.
- Standardmodell für neue Installationen: Gemini 3.5 Flash Lite (bestehende Auswahl bleibt erhalten).
- Die Sperre ist eine lokale Schutzpause, kein verlässlicher Indikator für Googles tatsächliches Tageskontingent.


## V5.6 – Dokumenten- und Bildanalyse
- Über 📎 eine Datei an eine Frage anhängen.
- Unterstützt PDF, JPG, PNG, WebP, TXT und CSV bis 8 MB.
- PDF und Bilder werden als Base64-Inline-Daten an die Gemini-API gesendet; Textdateien als Text.
- Dateianhang wird nur für die aktuelle Anfrage im Arbeitsspeicher gehalten, nicht im Chatverlauf oder Backup gespeichert.
- Die Chatnachricht speichert nur den Dateinamen; spätere Rückfragen haben die Originaldatei nicht mehr als Kontext. Bitte bei Bedarf erneut anhängen.
- DOCX wird in dieser Version nicht unterstützt: bei Bedarf in PDF umwandeln.
- Bestehende Modell-Fallback- und Sperrlogik bleibt erhalten.
- Hinweis: Dokumente/Bilder werden zur Analyse an Google übertragen. Keine vertraulichen Firmen- oder Kundendaten hochladen.


## V6.0 – Sprachassistent
- Mikrofon antippen: Spracheingabe startet, erkannter Text wird automatisch an NIKAI gesendet.
- Mikrofon erneut antippen: laufende Aufnahme stoppen.
- Unter NK → Einstellungen: „Antworten vorlesen“ einschalten.
- Die Sprachausgabe verwendet die lokale Browser-Sprachsynthese, keine zusätzliche kostenpflichtige TTS-API.
- Visueller Status für Zuhören, Erkennung und Vorlesen.
- Vorlesen ist standardmäßig ausgeschaltet.
- Sprachfunktionen benötigen Browserunterstützung und ggf. Mikrofonberechtigung; die Web-Spracherkennung kann Browserdienste verwenden.
- Es ist ein Push-to-talk-Sprachassistent, kein dauerhaft zuhörender Assistent.


## V6.1 – optionale Standortfreigabe und Live-Wetter
- Standortfreigabe unter NK → Einstellungen ein- und ausschalten; Standard AUS.
- Bei EIN wird der Standort nur bei einer Wetteranfrage per Browserberechtigung ermittelt; keine dauerhafte GPS-Ortung oder Speicherung von Koordinaten.
- Bei AUS kann ein manueller Ort eingetragen werden, der lokal gespeichert wird.
- Wetterfragen werden direkt mit Open-Meteo beantwortet, ohne Gemini-Kontingent zu verbrauchen.
- Wetter für heute, morgen, übermorgen oder eine 3-Tage-Übersicht mit Temperatur, Wetterlage und Regenwahrscheinlichkeit.
- Wetterantworten können durch die vorhandene Sprachfunktion vorgelesen werden.
- Die Koordinaten werden bei GPS-Nutzung an Open-Meteo zur Wetterabfrage übertragen.
- Voraussetzung für Standortzugriff: HTTPS und Browser-/Android-Berechtigung.
- Keine kommerzielle Nutzung ohne Prüfung der Open-Meteo-Lizenzbedingungen.
