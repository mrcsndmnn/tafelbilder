# Tafelbilder
Tafelbilder für den Unterricht

## Hinweis für neue Seiten

Die Seiten sollen nicht in Suchmaschinen erscheinen. Jede neue HTML-Seite bekommt deshalb im `<head>` diese Zeile:

```html
<meta name="robots" content="noindex, nofollow">
```

## Gestaltung

Für alle Tafelbilder gelten die Regeln in [GESTALTUNG.md](GESTALTUNG.md): eine Aufgabe, ein Blickpunkt, höchstens zwei Kinderknöpfe, Einstellungen im Lehrkraftmenü (Zahnrad).

## Aufgaben-Pakete (iPad)

Bauauftrag: [auftraege/aufgaben-pakete.md](auftraege/aufgaben-pakete.md).

- **Paket-Bauer** (Lehrkraft): `gemeinsam/paket/bauen/`.
- **Paket-Seite** (Kinder, iPad): `p/`. Sie wird nirgends verlinkt; das Paket steht im Link hinter `#`.
- **Einsammel-Seite** (Lehrkraft, Kamera): `gemeinsam/paket/einsammeln/`.
- **Gemeinsamer Kern**: `gemeinsam/paket/paket.js`.
- **QR-Bibliotheken**: `gemeinsam/lib/`, Lizenzen in `gemeinsam/lib/LIZENZEN.md`.
- **Neues Thema** mit `thema.json`: in `gemeinsam/paket/themen.json` eintragen.
- **Wählbar** sind Tafelbilder mit `"runde": true`. Tafelbilder, die auf dem iPad nicht allein laufen, bekommen `"paket": false`. Das betrifft zum Beispiel alle, bei denen in der Übungsrunde die Lehrkraft prüft.
- **Kein Server**: Kürzel und Ergebnisse bleiben auf den Geräten. Das Kürzel darf nie in einen Link oder an `fetch` gelangen.
