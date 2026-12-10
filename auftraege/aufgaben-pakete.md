# Bauauftrag: Aufgaben-Pakete per QR-Code für das iPad

Stand: 28.11.2026

## So nutzt du diesen Auftrag

Dieser Auftrag baut drei Seiten:

- einen Paket-Bauer für die Lehrkraft,
- eine Paket-Seite für die Kinder auf dem iPad,
- eine Einsammel-Seite, die die Ergebnisse per Kamera von den iPads holt.

Es gibt keinen Server; Kürzel und Ergebnisse verlassen nie die Schulgeräte. Die Pakete funktionieren mit allen Tafelbildern, die schon an die Übungsrunde angebunden sind (`"runde": true` in der jeweiligen `thema.json`) und selbst prüfen (`"pruefung": "auto"`). Tafelbilder mit `"pruefung": "lehrkraft"` sind ausgeschlossen: Ohne Lehrkraft meldet das Kind dort nie „fertig“, und die Schaltfläche „Weiter“ erscheint nicht.

1. Dieses Dokument als Markdown exportieren und im Repo als `auftraege/aufgaben-pakete.md` ablegen.
2. In Claude Code im Repo `tafelbilder` schreiben: *„Setze auftraege/aufgaben-pakete.md um. Beginne mit Paket-Format und Paket-Seite, teste sie mit einem Paket aus mathe/runden, dann Paket-Bauer und Einsammel-Seite.“*
3. Danach auf einem echten iPad in Safari testen (Kamera-App scannt den QR-Code), am besten mit zwei iPads und einem Lehrkraftgerät.

Der Auftrag ist unabhängig vom Runden-Überarbeitungsauftrag umsetzbar: Im Rundenmodus sind Kopfleiste und Einstellungen schon heute ausgeblendet.

**Ablauf im Unterricht**

1. *Lehrkraft, vorher:* Im Paket-Bauer Tafelbilder auswählen (mit Stufe und Anzahl der Aufgaben), Titel vergeben. Die Seite zeigt sofort Link und QR-Code; drucken oder an die Tafel projizieren.
2. *Kind:* QR-Code mit der Kamera-App scannen → Safari öffnet die Paket-Seite.
3. *Kind:* Kürzel auf einer großen Buchstabentastatur eingeben (z. B. „LM“).
4. *Kind:* Aufgaben nacheinander lösen. Oben zeigen Punkte, wie viele noch kommen.
5. *Kind:* Abschluss-Bildschirm „Geschafft, LM!“ mit Ergebnis-QR-Code.
6. *Lehrkraft:* Auf der Einsammel-Seite (eigenes Tablet oder Laptop mit Kamera) die iPads nacheinander scannen.
7. *Lehrkraft:* Übersicht mit einer Zeile pro Kürzel und einer Spalte pro Tafelbild; drucken oder als Tabelle speichern, danach löschen.
8. *Kind:* Nach dem Einsammeln „Ich bin fertig“ antippen; das iPad löscht das Ergebnis.

## Grundsätze und Datenschutz

Kürzel und Ergebnisse werden nur auf dem iPad des Kindes und auf dem Gerät der Lehrkraft verarbeitet. Sie werden nie über das Internet übertragen. Das ist die wichtigste Vorgabe des Auftrags; jede technische Entscheidung richtet sich danach.

**Verbindliche Vorgaben für Claude Code**

- Kein Server, keine Datenbank, keine fremden Dienste, keine Analyse- oder Zählskripte. Alle Bibliotheken liegen im Repo.
- Das Paket steht im *Fragment* des Links (hinter `#`). Browser senden diesen Teil nicht an GitHub, er taucht also in keinem Server-Protokoll auf.
- Das Kürzel wird nie in einen Link geschrieben und nie an `fetch` oder ein Formular übergeben. Es steht nur im Speicher des iPads und im Ergebnis-QR-Code.
- Kürzel: 1–4 Zeichen, nur Großbuchstaben A–Z und Ziffern 0–9. Längere Eingaben sind technisch nicht möglich. Das verhindert, dass Kinder ihren vollen Namen eintippen.
- Auf dem iPad: Ergebnis in `localStorage` unter dem Schlüssel des Pakets, damit es ein versehentliches Schließen des Tabs übersteht. Es wird automatisch gelöscht nach „Ich bin fertig“ oder spätestens nach 24 Stunden.
- Auf dem Lehrkraftgerät:
  - Die Übersicht liegt standardmäßig in `sessionStorage` (weg, wenn der Tab geschlossen wird).
  - Optional „Bis heute Abend auf diesem Gerät behalten“ (`localStorage` mit Ablauf um 23:59 Uhr).
  - Knopf „Alles löschen“ immer sichtbar.
- Jeder Zugriff auf `localStorage`/`sessionStorage` mit try/catch (privates Surfen auf dem iPad).
- Ergebnisse werden als „richtig beim ersten Versuch“, „mit Hilfe“ oder „offen“ erfasst, nie als „falsch“ (wie in der Übungsrunde).

**Ergänzung der Datenschutzerklärung**

Claude Code ergänzt `datenschutz.html` um einen Abschnitt „Aufgaben-Pakete“ mit diesem Inhalt:

- Kinder geben ein Kürzel ein.
- Kürzel und Ergebnisse werden nur im Browser des Geräts gespeichert.
- Sie werden per QR-Code direkt auf das Gerät der Lehrkraft übertragen und nicht an den Betreiber oder an GitHub gesendet.
- Speicherdauer wie oben.

**Text für die Abstimmung mit Schulleitung oder Datenschutzbeauftragten**

> Die Kinder bearbeiten auf den Schul-iPads Aufgaben einer Webseite und geben dabei nur ein Kürzel aus höchstens vier Zeichen ein. Ergebnis und Kürzel werden ausschließlich lokal gespeichert, am Ende per QR-Code mit der Kamera auf das Dienstgerät der Lehrkraft übertragen und dort nach dem Unterricht gelöscht; es gibt keinen Server und keine Übertragung an Dritte.

Dies ist keine Rechtsberatung. Die Abstimmung vor dem ersten Einsatz wird empfohlen.

## Paket-Format im Link

Ein Paket ist ein kleines JSON-Objekt, das als base64url im Fragment des Links steht. So braucht ein neues Paket keinen Commit; der Paket-Bauer erzeugt den Link sofort.

**Aufbau**

```json
{
  "v": 1,
  "id": "k7f3",
  "t": "Runden – Montag",
  "a": [
    ["mathe/runden", "rechentafel", 1, 6],
    ["mathe/runden", "blitzrunde", 1, 5],
    ["mathe/runden", "haeuser", 2, 8]
  ],
  "o": { "hilfe": 1, "ueberspringen": 1 }
}
```

| Feld | Bedeutung |
| --- | --- |
| `v` | Formatversion, zunächst 1 |
| `id` | Paket-Kennung, 4 zufällige Zeichen (a–z, 0–9), beim Erzeugen festgelegt. Verbindet Ergebnisse mit dem Paket. |
| `t` | Titel, höchstens 40 Zeichen, wird dem Kind angezeigt |
| `a` | Aufgabenliste in Reihenfolge: Themenpfad, Tafelbild-ID aus `thema.json`, Stufe 1–3, Anzahl Aufgaben 1–20 |
| `o.hilfe` | 1 = Kind darf den Hilfe-Knopf nutzen (Ergebnis zählt dann „mit Hilfe“), 0 = kein Hilfe-Knopf |
| `o.ueberspringen` | 1 = Knopf „Überspringen“ sichtbar (Aufgabe zählt „offen“), 0 = nicht sichtbar |

**Link**

`https://mrcsndmnn.github.io/tafelbilder/p/#` + base64url(JSON). Der Ordner heißt bewusst nur `p/`, damit der Link und damit der QR-Code kurz bleiben.

**Prüfung beim Öffnen (Paket-Seite und Einsammel-Seite)**

- Themenpfad:
  - nur nach dem Muster der Übungsrunde (`^[a-z0-9-]+(/[a-z0-9-]+)*$`),
  - das Tafelbild muss in der `thema.json` stehen, `"runde": true` haben und darf nicht `"pruefung": "lehrkraft"` haben,
  - die Stufe muss in `niveaus` stehen.
- Grenzen: höchstens 8 Tafelbilder, höchstens 40 Aufgaben insgesamt.
- Ist etwas ungültig: freundliche Seite „Dieses Paket kann ich nicht öffnen. Frag deine Lehrkraft.“, keine Fehlermeldung mit Technik.

**Ergebnis-Format (im QR-Code des Kindes)**

Eine kurze Textzeile, damit der QR-Code grob bleibt und aus 50–80 cm Abstand gelesen wird:

`TB1|k7f3|LM|12|rechentafel:6:5:1:0,blitzrunde:5:4:0:1,haeuser:8:8:0:0|3fa2`

| Teil | Bedeutung |
| --- | --- |
| `TB1` | Kennung und Version |
| `k7f3` | Paket-ID |
| `LM` | Kürzel |
| `12` | Bearbeitungsdauer in Minuten |
| `id:anzahl:richtig:mitHilfe:offen` | je Tafelbild, in Paket-Reihenfolge |
| `3fa2` | Prüfsumme (z. B. CRC-16 in Hex), erkennt Lesefehler |

Die Prüfsumme schützt nur vor Lesefehlern, nicht vor absichtlichem Verändern; das ist für den Zweck ausreichend.

## Paket-Bauer für die Lehrkraft (`gemeinsam/paket/bauen/`)

Der Paket-Bauer ist eine Lehrkraftseite: links auswählen, rechts entsteht das Paket mit QR-Code. Er wird auf dem Laptop oder Tablet der Lehrkraft genutzt, nicht von Kindern.

**Linke Spalte: Tafelbilder auswählen**

- Auswahl des Themenbereichs (z. B. „Runden“, „Zahlenstrahl bis 1000“, „Pilze“).
  - Die Liste der Themen steht in `gemeinsam/paket/themen.json`: Pfade aller Ordner mit `thema.json`.
  - Claude Code legt sie einmal an und ergänzt sie bei neuen Themen.
- Darunter die Tafelbilder dieses Themas mit Symbol und Titel aus `thema.json`. Nur Tafelbilder mit `"runde": true`, die selbst prüfen, sind wählbar, die anderen grau mit Hinweis „nur an der Tafel“.
- Antippen fügt das Tafelbild rechts zum Paket hinzu. Tafelbilder aus verschiedenen Themen dürfen gemischt werden.

**Rechte Spalte: das Paket**

- Titelfeld (Vorschlag: Thema + Wochentag, z. B. „Runden – Montag“).
- Liste der gewählten Tafelbilder, je Zeile:
  - Symbol, Titel,
  - Stufe (1–3 als Knöpfe),
  - Anzahl Aufgaben (− / Zahl / +, Vorgabe 5),
  - Pfeile hoch/runter, Entfernen.
- Unten Summe: „19 Aufgaben, ca. 15 Minuten“ (geschätzt aus `dauerSek` in `thema.json`).
- Schalter „Kinder dürfen Hilfe nutzen“ (Vorgabe an) und „Kinder dürfen überspringen“ (Vorgabe an).
- Grenzen sichtbar: bei 8 Tafelbildern oder 40 Aufgaben werden Hinzufügen und + deaktiviert, mit Hinweis.

**Ergebnis**

- Knopf „Paket erstellen“ erzeugt die Paket-ID und zeigt:
  - den QR-Code groß (mindestens 400 × 400 px, Fehlerkorrektur Stufe M),
  - den Link zum Kopieren,
  - „So sieht es das Kind“ (öffnet die Paket-Seite in einem neuen Tab, Vorschau-Modus: Kürzel ist dort „TEST“, Ergebnis wird nicht gespeichert),
  - „An die Tafel“ (QR-Code bildschirmfüllend mit Titel, zum Projizieren),
  - „Drucken“ (DIN A4: Titel, QR-Code 10 × 10 cm, darunter in kurzen Sätzen „1. Kamera öffnen. 2. QR-Code scannen. 3. Kürzel eingeben.“; optional 4 kleine QR-Codes pro Seite zum Ausschneiden für Tischkarten),
  - „Ergebnisse einsammeln“ (öffnet die Einsammel-Seite mit diesem Paket).
- Ändert die Lehrkraft das Paket danach, entsteht beim nächsten „Paket erstellen“ eine neue ID. Hinweis: „Der alte QR-Code gilt dann für das alte Paket.“

**Vorlagen**

- „Als Vorlage speichern“ legt das Paket unter seinem Titel in `localStorage` ab (enthält keine Kinderdaten). Liste „Meine Vorlagen“ oben mit Laden und Löschen.
- „Paket aus Link laden“: einen vorhandenen Paket-Link einfügen und weiterbearbeiten.

**Gestaltung:** Lehrkraftseite, darf mehr Bedienelemente zeigen als Kinderseiten; trotzdem ruhig, weiß, Andika, große Knöpfe (auch auf dem Tablet nutzbar).

## Paket-Seite für das Kind (`p/`)

Die Paket-Seite zeigt nur das Paket: keine Links zur Startseite, kein Menü, keine anderen Tafelbilder. Sie folgt den Gestaltungsregeln R1–R10 aus dem Runden-Überarbeitungsauftrag. Sie ist für das iPad im Querformat gebaut (1180 × 820 bzw. 1024 × 768); im Hochformat erscheint der Hinweis „Bitte das iPad drehen.“

**Bildschirm 1: Kürzel**

- Oben der Paket-Titel in einer Zeile, darunter: „Schreib dein Kürzel.“
- Vier große Felder für die Zeichen (je 96 px), darunter eine eigene Bildschirmtastatur:
  - A–Z in drei Reihen (alphabetisch, nicht QWERTZ), eine Reihe 0–9, Löschen. Tasten 72 px.
  - Keine iOS-Tastatur (kein `input`-Feld), damit keine Autokorrektur und kein Verdecken der Seite.
- Knopf „Los“ ab einem Zeichen aktiv.
- Danach kurze Bestätigung: „Hallo LM!“ mit „Ja, das bin ich“ / „Zurück“.

**Bildschirm 2: Aufgaben**

- Das Tafelbild läuft in einem `iframe` mit `?modus=runde&niveau=<Stufe>` und dem bestehenden Protokoll aus `gemeinsam/uebungsrunde/runde-client.js` (`neue-aufgabe` senden, `aufgabe-gestartet` / `aufgabe-fertig` empfangen). Die Paket-Seite ersetzt dabei den Rundenrahmen; `runde.js` selbst wird nicht geändert.
- Oben eine schmale Leiste: links das Kürzel klein, in der Mitte Fortschrittspunkte für alle Aufgaben des Pakets (erledigt gefüllt, aktuell umrandet). Sonst nichts.
- Unten rechts erscheint nach `aufgabe-fertig` ein Knopf „Weiter“, dazu kurz „Super!“ (richtig) oder „Geschafft!“ (mit Hilfe), nie Rot.
- Unten links, wenn im Paket erlaubt:
  - „Hilfe“: sendet `hilfe` an das Tafelbild; die Aufgabe zählt „mit Hilfe“.
  - „Überspringen“: klein, grau; die Aufgabe zählt „offen“. Kurze Rückfrage „Wirklich überspringen?“ mit Ja/Nein auf der Seite, kein `confirm`.
- Zwischen zwei Tafelbildern ein ruhiger Zwischenbildschirm: „Teil 2 von 3“ mit dem Symbol des nächsten Tafelbilds und „Weiter“.
- Lädt ein Tafelbild nicht (kein `bereit` nach 8 Sekunden): „Diese Aufgabe klappt gerade nicht.“ und „Weiter“; die Aufgaben zählen „offen“.

**Bildschirm 3: Abschluss**

- „Geschafft, LM!“ groß, darunter je Tafelbild eine Zeile mit Symbol und Sternen statt Zahlen:
  - ein Stern pro richtig gelöster Aufgabe,
  - ein halber Stern für „mit Hilfe“,
  - ein leerer Kreis für „offen“.
- Rechts der Ergebnis-QR-Code, mindestens 320 × 320 px, hoher Kontrast, Fehlerkorrektur Stufe M. Darunter: „Zeig das deiner Lehrkraft.“
- Bildschirm bleibt an: Wake-Lock-API, wo verfügbar (Safari ab iPadOS 16.4), sonst Hinweis an die Lehrkraft in den Hinweisen.
- Unten klein: „Ich bin fertig“ → Rückfrage „Hat deine Lehrkraft den Code gescannt?“ Ja → Ergebnis gelöscht, Bildschirm „Danke! Du kannst das iPad weglegen.“

**Speichern und Wiederaufnehmen**

- Nach jeder fertigen Aufgabe wird der Stand in `localStorage` unter `paket:<id>` gespeichert (Kürzel, Position, Ergebnisse, Zeitstempel).
- Wird die Seite neu geöffnet und es gibt einen Stand zu diesem Paket: „Weiter als LM?“ / „Ich bin jemand anderes“.
  - Bei „jemand anderes“ mit noch nicht eingesammeltem Abschluss erscheint zuerst „Hier ist noch das Ergebnis von LM. Zeig es der Lehrkraft.“ mit QR-Code.
  - Erst danach beginnt die Seite neu.
- Gemeinsam genutzte iPads: Stände älter als 24 Stunden werden beim Öffnen gelöscht.

**Bedienung auf dem iPad**

- Kein Zoomen per Doppeltipp (`touch-action: manipulation`), kein Hin- und Herwischen zum Zurückgehen innerhalb der Seite (Verlauf wird nicht verändert).
- Hinweise für die Lehrkraft (Bauer-Seite, aufklappbar):
  - Seite über „Teilen → Zum Home-Bildschirm“ als Vollbild-Web-App nutzen.
  - Geführter Zugriff (Bedienungshilfen) hält Kinder in Safari.
  - Dazu `apple-mobile-web-app-capable` und ein Manifest, damit die Seite als Home-Bildschirm-App ohne Adresszeile läuft.

## Einsammel-Seite und Ergebnisübersicht (`gemeinsam/paket/einsammeln/`)

Die Einsammel-Seite liest die Ergebnis-QR-Codes der iPads mit der Kamera und baut daraus eine Tabelle. Sie wird mit dem Paket im Fragment geöffnet (Knopf „Ergebnisse einsammeln“ im Paket-Bauer), damit sie Titel und Reihenfolge der Tafelbilder kennt.

**Oben: Kamera**

- Kamerabild ca. 480 × 360 px mit Zielrahmen, Rückkamera bevorzugt (`facingMode: "environment"`), Umschalter für Frontkamera (Laptop).
- Die Kamera startet erst auf Knopfdruck „Kamera starten“ (Berechtigungsabfrage des Browsers). Dazu ein Knopf „Kamera aus“.
- Erkannt wird mit einer lokal im Repo liegenden Bibliothek (siehe Technik).
  - Bei Erfolg: kurzer Ton (abschaltbar) und grüner Rahmen, daneben „LM eingesammelt“.
  - Derselbe Code wird 3 Sekunden lang nicht erneut gelesen.
- Prüfungen: Kennung `TB1`, Prüfsumme, Paket-ID.
  - Andere Paket-ID: „Dieser Code gehört zu einem anderen Paket (…).“ mit „Trotzdem übernehmen“.
  - Kürzel schon vorhanden: „LM ist schon eingesammelt. Ersetzen?“
- Ersatzweg ohne Kamera: „Von Hand eintragen“ öffnet eine Zeile mit Kürzel und je Tafelbild Feldern für richtig / mit Hilfe / offen. Die Zahlen stehen auch als Sterne auf dem Abschluss-Bildschirm des Kindes.

**Darunter: Übersicht**

| Kürzel | Rechen-Tafel (6) | Blitzrunde (5) | Zehner-Häuser (8) | Gesamt | Dauer |
| --- | --- | --- | --- | --- | --- |
| AB | 6 ✓ | 4 · 1 H | 7 · 1 o | 17 von 19 | 14 min |
| LM | 5 · 1 H | 4 · 1 o | 8 ✓ | 17 von 19 | 12 min |

- Zellen: Zahl der richtig gelösten Aufgaben; „✓“, wenn alle richtig; „H“ = mit Hilfe, „o“ = offen. Legende unter der Tabelle.
- Zeilen nach Kürzel sortiert; Spalten antippen sortiert nach dieser Spalte.
- Optionale Farbmarkierung (Schalter, Vorgabe aus): Zellen mit mehr als der Hälfte „mit Hilfe“ oder „offen“ werden hellgelb hinterlegt. So sieht die Lehrkraft, wer Unterstützung braucht. Keine Rangliste, keine Noten.
- Oben rechts: Anzahl eingesammelt, z. B. „12 eingesammelt“. Optional Feld „Kinder in der Klasse“ (Zahl), dann „12 von 14“.
- Zeile antippen: Löschen oder Bearbeiten.

**Unten: Sichern und Löschen**

- „Drucken“: DIN A4 quer, Titel, Datum, Tabelle, Legende; keine Kamera, keine Knöpfe.
- „Als Tabelle speichern“: CSV mit Semikolon und UTF-8-BOM (öffnet sauber in Excel und Numbers), Dateiname `ergebnisse_<titel>_<datum>.csv`. Spalten je Tafelbild: richtig; mit Hilfe; offen.
- „Bis heute Abend auf diesem Gerät behalten“ (Schalter, Vorgabe aus) und „Alles löschen“ mit Rückfrage auf der Seite.
- Beim Verlassen der Seite mit nicht gespeicherten Daten: Hinweisleiste „Die Ergebnisse sind nur in diesem Tab. Drucken oder speichern?“ (kein `beforeunload`-Dialog).

## Technik, Dateien und Test

Alles läuft ohne Build-Schritt als statische Seiten auf GitHub Pages; zwei kleine freie Bibliotheken werden ins Repo kopiert.

**Dateien**

- `p/index.html` – Paket-Seite für Kinder (mit `manifest.webmanifest` und Symbol für den Home-Bildschirm).
- `gemeinsam/paket/paket.js` – gemeinsamer Kern:
  - Paket kodieren/dekodieren und prüfen,
  - Ergebnis-Zeile bauen/lesen, Prüfsumme,
  - Speicher-Helfer mit try/catch.
- `gemeinsam/paket/bauen/index.html`, `gemeinsam/paket/einsammeln/index.html`, `gemeinsam/paket/paket.css`, `gemeinsam/paket/themen.json`.
- `gemeinsam/lib/qrcode-generator.js` (QR-Codes erzeugen, Kazuhiko Arase, MIT-Lizenz) und `gemeinsam/lib/jsQR.js` (QR-Codes lesen, Apache-2.0).
  - Lizenztexte daneben als `LIZENZEN.md`.
  - Wo der Browser `BarcodeDetector` kennt, darf er zuerst genutzt werden; Safari fällt auf jsQR zurück.
- Neue HTML-Seiten mit `<meta name="robots" content="noindex, nofollow">` (siehe README).
- Repo-`index.html`: Eintrag „Aufgaben-Pakete (Lehrkraft)“ mit Link auf den Paket-Bauer. Die Paket-Seite `p/` wird nirgends verlinkt.
- Basis-URL im Paket-Bauer aus `location` ableiten, nicht fest eintragen (falls später eine eigene Domain kommt).

**Anpassungen an den Tafelbildern**

Tafelbilder mit `"runde": true` müssen im Paket auf dem iPad zuverlässig laufen. Claude Code prüft jedes davon und passt an, wo nötig:

- Genau eine Aufgabe pro `neue-aufgabe`. Die Stufe aus `niveau` wird beachtet. `aufgabe-fertig` kommt verlässlich, auch nach Hilfe.
- Ziehen und Ablegen mit Pointer Events, funktioniert mit dem Finger in Safari; jede Zieh-Aufgabe hat zusätzlich „antippen, dann Ziel antippen“.
- Nichts hängt an Hover oder Tastatur.
- Vorlesen (`speechSynthesis`) startet unter iPadOS nur nach einer Berührung; Vorlese-Knöpfe entsprechend.
- Darstellung im iPad-Querformat ohne Abschneiden (Skalierung der 1600 × 900-Bühne wie bisher).
- Tafelbilder, die das nicht schaffen, bekommen in `thema.json` `"paket": false` und erscheinen im Paket-Bauer grau mit „nur an der Tafel“.

**Test-Checkliste für Claude Code**

- [ ] Paket mit drei Tafelbildern aus zwei Themen bauen, Link öffnen, alle Aufgaben lösen, Ergebnis-Zeile stimmt mit den Antworten überein.
- [ ] Manipulierter Link (falscher Pfad, Stufe 4, 50 Aufgaben, kaputtes base64) zeigt die freundliche Fehlerseite.
- [ ] Kürzel: mehr als 4 Zeichen nicht möglich; Kürzel taucht in keinem Netzwerkaufruf und keiner URL auf (Netzwerk-Tab prüfen).
- [ ] Tab schließen und Link neu öffnen: „Weiter als LM?“, Stand stimmt. Nach 24 Stunden (Zeit im Test vorstellen) ist der Stand gelöscht.
- [ ] Ergebnis-QR wird von der Einsammel-Seite auf einem zweiten Gerät aus 50–80 cm gelesen, auch bei Tafelbeleuchtung; Prüfsumme erkennt einen veränderten Code.
- [ ] Doppelter Scan, fremdes Paket, Von-Hand-Eintrag, Löschen und Bearbeiten funktionieren.
- [ ] CSV öffnet in Excel mit richtigen Umlauten und Spalten; Druckansicht passt auf A4 quer.
- [ ] Einsammel-Daten weg nach Tab-Schließen (Vorgabe) bzw. um 23:59 Uhr (Option).
- [ ] Auf einem echten iPad (Safari, iPadOS 16 oder neuer): Kamera-App öffnet die Paket-Seite, Bildschirmtastatur, Ziehen mit dem Finger, Querformat, Home-Bildschirm-App ohne Adresszeile.
- [ ] Keine externen Aufrufe, keine Konsolenfehler, `prefers-reduced-motion` beachtet.

**Offene Punkte**

- Prüfen, ob das Schul-WLAN `mrcsndmnn.github.io` durchlässt.
- Abstimmung mit Schulleitung oder Datenschutzbeauftragten (Text oben).
- Später möglich: häufig genutzte Pakete als Datei im Repo mit kurzem Link (`p/?runden-1`).


## Nachtrag: Einstellungen pro Aufgabe

- Im Paket-Bauer hat jede Aufgabe die Schaltfläche **Einstellungen**. Sie öffnet das Tafelbild mit `?modus=einstellen` in einem Fenster; die Lehrkraft stellt dort im Lehrkraftmenü (oder auf der Tafel) ein, „Übernehmen“ legt die Änderungen in das Paket.
- Format: Ein Teil im Paket darf ein fünftes Feld haben, `{Speicherschlüssel: Wert als Text}` (höchstens 12 Einträge, Werte höchstens 120 Zeichen). Pakete ohne dieses Feld bleiben gültig.
- `runde-client.js` ersetzt bei `?einst=…` (die Paket-Seite gibt es immer mit, auch leer) und bei `?modus=einstellen` den `localStorage` des Tafelbilds durch einen eigenen Speicher im Arbeitsspeicher. So gelten im Paket genau die Einstellungen aus dem Link, und weder das iPad noch das Gerät der Lehrkraft werden verändert.
