# Herkunft der Bilder

| Datei | Herkunft |
|---|---|
| `zeitraffer-boden.webp` | Mit der Bild-KI **Z-Image-Turbo** (Tongyi-MAI, Lizenz Apache-2.0) über Hugging Face erzeugt, danach auf 4:3 zugeschnitten. |
| `zeitraffer-pilz-knopf.webp`, `zeitraffer-pilz-jung.webp`, `zeitraffer-pilz-reif.webp` | Mit der Bild-KI **FLUX.1 [schnell]** (Black Forest Labs, Lizenz Apache-2.0) über Hugging Face erzeugt, danach freigestellt (weißer Grund entfernt). |
| `pilz-neutral.webp` | siehe Tafelbild „Aufbau eines Pilzes“ |
| `karte-*.webp` (18 Bildkarten), `art-*.webp` (7 Pilzarten) | Mit der **Canva-Bild-KI** erzeugt (04.12.2026), einheitlicher Stil nach den Vorgaben „Bildelemente für alle Tafelbilder“; weißer Grund entfernt, auf 600 × 600 px verkleinert. Pilzarten sind **schematische Symbolbilder, nicht zum Bestimmen**. |

Die Bilder liegen im Repository und werden nicht von außen geladen. Ist für einen Bild-Schlüssel eine Datei `karte-<schlüssel>.webp` bzw. `art-<schlüssel>.webp` vorhanden und in `bilder.js` eingetragen, wird sie statt der Zeichnung gezeigt; alle anderen Bilder (Pilzteile, Symbole) zeichnet `bilder.js`. Sporen und Pilzfäden im Zeitraffer werden im Code (`bilder.js`, `Pilz.entwicklung`) gezeichnet.
