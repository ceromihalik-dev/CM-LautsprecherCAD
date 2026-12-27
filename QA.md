# CM LautsprecherCAD 0.2.7 · Prüfung vom 27.12.2026

Die automatisierten Tests prüfen Rechenwege und Dateiformate. Die Beispiele sind ungemessene Entwürfe. Der jeweilige Windows-Lauf und die Veröffentlichung sind im [Buildprotokoll](https://github.com/ceromihalik-dev/CM-LautsprecherCAD/actions) getrennt ausgewiesen.

| Bereich | Lokale Prüfung |
| --- | --- |
| Chassis | 1.317 Profile, 66 Marken. CSV-Rückimport und Unterscheidung von Datenblatt, Test, Archiv und eigener Eingabe. |
| Gehäuse | 6.066 Läufe mit 1.011 geeigneten Bassprofilen. 48.528 Vergleiche von Pegel und Gruppenlaufzeit. Größenautomatik, Grenzen, leere Projekte, Altdaten, gemischte Bestückung. |
| Weichen | Zwei-, Drei- und Vierwegeschaltungen beider Ordnungen. 640 Zweigpegel für zwei Wege, 1.694 Filterpegel und 96 unabhängige komplexe Netzlösungen für drei und vier Wege. KiCad-DRC der sechs Layoutvarianten ohne gemeldete Regelverstöße oder offene Netze. |
| Simulation | 23.072 Mehrwegepunkte, Polung, Last, Laufweg, Messdaten, Phasenverlauf, ungültige Messreihen und Sitzungswechsel. |
| Reihenfolge | 30 Kammerfolgen jeweils mit und ohne Reflexrohr. Volumen, elektrische Zuordnung, Rücklesen und Schnittgeometrie. |
| Sonderformen | Bandpässe, vier Hornvarianten, Transmissionline und drei Dipolvarianten. Diese zehn und elf PA-Vorlagen als Projekt an CM Nesting 0.9.10 übergeben. W-Dipol nur geometrisch. |
| Zubehör | Acht freie Vorlagen und zehn Neutrik-Artikel, sechs Außenflächen im Grundmodell, Innenkonturen und Kollisionen. DXF, STL, SVG, OpenSCAD und echte Nesting-Importe. UI-Test mit Mausbewegung, Verschieben, Drehen, Löschen, Rückgängig und Kollision. |
| Fang | Einrasten und Alt-Taste mit Mausbewegungen in Chromium. Kopie, Rückgängig, Neuausrichtung auf anderer Seite, Dezimalwerte und Erhalt der Neutrik-Zuordnung beim Speichern. |
| Platinen | 448 Kombinationen mit eigenen Ausgängen. 18 KiCad-DRC-Fälle ohne Regelverletzung oder unverbundene Netze. 21 Druckvarianten kontrolliert. |
| STEP | Alle 42 unterschiedlichen Dateien der Hersteller abgerufen und mit OCCT eingelesen. Einbauachsen anhand der Geometrie überprüft. Browserimport von STP und ZIP mit zusätzlicher SAT-Datei. Der Electron-Test nutzt lokale Kopien als Antwort der Hersteller. |
| Zehn Chassis | 4 + 2 + 2 + 2 mit 8 / 16 / 16 / 16 Ω Nennlast je Zweig. Kammern umsortiert, X-Wert eingestellt, gespeichert und neu geöffnet. Zehn Verdrahtungszeilen pro Box, insgesamt 20 Chassis für das Paar. |
| Bezugsquellen | Alle Katalogeinträge erhalten acht Händlersuchen. 397 Artikelzuordnungen einschließlich 44 L/C-Artikeln. Die Zuordnung prüft Marke, Modell und Impedanz. Keine automatisierte Lager- oder Preisprüfung. |
| CAD innen | 32 Blickwinkel, sechs Montageflächen, Profile und Hüllkörper. Binäre und ASCII-STL, sechs Achsrichtungen, fehlerhafte Netze, Zuordnung und erneutes Laden im Browser, Entfernen und Abgrenzung zum CAD-Export geprüft. |
| JBL GT² | Die drei verfügbaren Originaldatenblätter, alternative Schreibweisen, Bassberechnung, Eingabeprüfung und Schutz des Zuschnitts bei fehlendem Außenmaß. |
| Desktop | Electron unter Linux mit Vorladeskript, freigegebenen und gesperrten URLs, Projekt-, Nesting-, ZIP- und PDF-Ausgabe. Lokale Updateprüfungen mit nachgebildeten GitHub-Antworten, Abbruch, falschem Hash, Datenverlustschutz und Neustartauftrag. |

## Neue Prüfungen in 0.2.7

* **Volumen** mit 21 Sonderformen, Mehrwegekammern, vier Reflexöffnungen, ein bis zehn Chassis, doppelten Außenkammern und offenen Kanälen. Vergleich der sechs PA-Reflexvorschläge mit der tatsächlichen neuen Abstimmung. Fehlerfälle für ungültige Ziele, fehlende T/S-Daten und Platzkonflikte.
* **Oberfläche** in Chromium bei 1.366 × 768. Alle 23 Bauformen über Neu ausgewählt. Grafik unter Zeichnung und CAD, 22 Maßänderungen mit Rückgängig und Wiederholen sowie offene Schallwand ohne Kammer. Außerdem Dreiwege-, Vierwege- und Zehn-Chassis-Projekt, festes Fb, FRD-Datei, Volumen-CSV und Werkstattarchiv. Testdatei `tests/volume-ui.py`.
* **CAD** für zehn weitere Konstruktionen mit 94 Platten, 60 Projektionen, elf Modelltransformationen und 51 Zubehörpositionen. Die bestehenden elf PA-Vorlagen wurden erneut geprüft.
* **Kompatibilität** mit 16 Projekten aus 0.2.6 und sieben Projektvorlagen. Übergabe der 21 Sonderformen an CM Nesting 0.9.10. F1 mit 24 Kapiteln, PDF mit 26 Seiten.

## Neue Prüfungen in 0.2.6

* **Auswahl** mit 23 Formen rechts und 30 Einträgen unter Neu. Alle 21 Sonderformen über die rechte Seitenleiste ausgewählt und wieder zu Bassreflex gewechselt. Tastatur, Mausklick außerhalb, Abbruch, Übernahme des Hauptchassis, Projekt-Download vor Wechsel, Rückgängig und Wiederholen geprüft.
* **Chassiswechsel** von RCF L18P300 auf 18Sound 18NLW9601. Unter Beibehaltung der bisherigen Verdrängung ergibt der Vorschlag 536 × 1.223 × 1.056 mm und 8,13 mm Abstand hinter dem Magneten im Hüllmodell. Die unbearbeitete Vorlage, der bewusste Konflikt, die angepasste Variante, Speichern, Öffnen und Export sind getrennt geprüft.
* **CAD innen** mit elf PA-Konstruktionen, 87 Brettern, 66 Projektionen, 17 Modelltransformationen und 56 Zubehörpositionen. Die reale STEP-Geometrie der Neutrik NL4MPXX wurde in der Hornrückwand geprüft. Die CAD-Archive enthalten SVG und Achsentabelle.
* **Hochton** mit allen drei Kompressionstreibern in den drei Topteilen. Einbautiefe, Schallwandöffnung, Materialliste, Verdrahtung, Rücklesen und Export geprüft.
* **Hilfe** mit 23 Kapiteln, Suchbegriffen und 25 A4-Seiten. Das letzte Kapitel zeigt den Beispielwechsel und die Innenansicht des Falthorns.

## Neue Prüfungen in 0.2.5

* **Oberfläche** in Chromium. Suche nach Alias und Treibermodell, alle 21 Sonderformen als Projekt gespeichert, geändert und erneut geöffnet. Simulationen, A4-Seiten und Werkstattarchive geprüft. Alle 21 Projekte in CM Nesting 0.9.10 mit passender Stückzahl und ohne Importwarnungen geladen.
* **Bodenport** mit 96 Varianten und 792 Pegelvergleichen. Rohlinge, Neigung und Freiräume geprüft.
* **Falthorn** mit 16 Platten, Kammer und Faltung, 421 Frequenzpunkten, Ausschnitt und Koordinatenexport. F1 ergibt 443,56 mm. Der Quersteg besteht aus zwei Einzelteilen.
* **PA-Bandpässe** mit 72 Abstimmungen und 792 Pegelvergleichen. Rohröffnungen, geschlossene B-Kammern und DXF geprüft.
* **Topteile** mit 111 Geometrie- und Simulationsvarianten sowie 153 abgewiesenen Eingaben. Drei geschlossene OpenSCAD-Körper und Kontrolle des Holzvolumens. Trennfrequenzen unter 1.500 Hz im Editor abgefangen. Schaltplan, Platine und Werkstattdaten je Größe geprüft.
* **Zubehör** an den elf PA-Gehäusen mit 49 freien Positionen, 106 Sperren, 15 Gegenstücken, elf Exporten mit synthetischer STEP-Flanschgeometrie und 33 ungültigen Gehäusemaßen.
* **Handbuch** in heller und dunkler Oberfläche mit Stichwortsuche, 22 Kapiteln und 24 A4-Seiten. Alle Kapitel enden oberhalb der Fußzeile.

## Neue Prüfungen in 0.2.4

* **Dialoge** unter Electron mit echten Fenstern und temporären Dateien. Abbruch, Escape, Verwerfen, doppeltes Schließen, Schreibfehler und Änderung während des Speicherns. Die Prüfung der Updateangebote, Abbruch, Fehleranzeige und Linkziele nutzte einen simulierten Dienst und abgefangene externe Browseraufrufe.
* **Handbuch** im Chromium-Druck mit 20 A4-Seiten. Helles und dunkles Design, F1 über einem anderen Dialog, Wortkombinationen, Hervorhebungen, leere Trefferliste und Suche mit Umlautumschrift.
* **STEP-Montage** mit OCCT-Geometrie der 51 Artikel auf 18-mm-Testplatten. 27 Kreise, 24 Polygonkonturen, 234 Bohrungen. Bei der Neutrik NL4MPXX ergibt sich ein Lochpaar mit 3,2 mm Durchmesser und Achsabständen von 19 und 24 mm.
* **Fertigung** in CM Nesting 0.9.10. Sechs gemischte Projekte und 51 Einzelfälle ohne Importwarnung. 230 DXF-Quellen mit ezdxf geprüft. Vier Standardmodelle in OpenSCAD gerendert. Geschlossene STL-Netze und Volumina kontrolliert. Mehrseitige Fräspläne bis 64 Bohrungen sowie Standard-, Bandpass-, Horn-, Transmissionline- und offene Gehäuse geprüft.
* **Bassreflex** mit 96 Varianten. Fläche, Kanallänge, Wandung, Verdrängung, Platzbedarf, Kammern, Größenautomatik, Gleichwertigkeit des runden Bestandsprojekts und Dateirundlauf.

## Grenzen

Der Test ersetzt keine akustische Messung, elektrische Belastungsprüfung, manuelle CAM-Abnahme oder mechanische Passprobe. Die Windows-Installation wird durch den GitHub-Ablauf gesondert geprüft. Eine Bedienprüfung des Updates auf dem Rechner des Anwenders steht aus.
