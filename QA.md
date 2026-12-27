# CM LautsprecherCAD 0.2.2 · Prüfung vom 27.12.2026

Die automatisierten Tests prüfen Rechenwege und Dateiformate. Die Beispiele sind ungemessene Entwürfe. Der jeweilige Windows-Lauf und die Veröffentlichung sind im [Buildprotokoll](https://github.com/ceromihalik-dev/CM-LautsprecherCAD/actions) getrennt ausgewiesen.

| Bereich | Lokale Prüfung |
| --- | --- |
| Chassis | 1.304 Profile, 66 Marken. CSV-Rückimport und Unterscheidung von Datenblatt, Test, Archiv und eigener Eingabe. |
| Gehäuse | 6.006 Läufe mit 1.001 geeigneten Bassprofilen. 48.048 Vergleiche von Pegel und Gruppenlaufzeit. Größenautomatik, Grenzen, leere Projekte, Altdaten, gemischte Bestückung. |
| Weichen | Zwei-, Drei- und Vierwegeschaltungen beider Ordnungen. 640 Zweigpegel für zwei Wege, 1.694 Filterpegel und 96 unabhängige komplexe Netzlösungen für drei und vier Wege. KiCad-DRC der sechs Layoutvarianten ohne gemeldete Regelverstöße oder offene Netze. |
| Simulation | 23.072 Mehrwegepunkte, Polung, Last, Laufweg, Messdaten, Phasenverlauf, ungültige Messreihen und Sitzungswechsel. |
| Reihenfolge | 30 Kammerfolgen jeweils mit und ohne Reflexrohr. Volumen, elektrische Zuordnung, Rücklesen und Schnittgeometrie. |
| Sonderformen | Bandpässe, Horn, Transmissionline und drei Dipolvarianten. Alle sieben als Projekt an CM Nesting 0.9.10 übergeben. W-Dipol nur geometrisch. |
| Zubehör | Acht Vorlagen, sechs Außenflächen im Grundmodell, Innenkonturen und Kollisionen. DXF, STL, SVG, OpenSCAD und echte Nesting-Importe. UI-Test mit Mausbewegung, Verschieben, Drehen, Löschen, Rückgängig und Kollision. |
| Zehn Chassis | 4 + 2 + 2 + 2 mit 8 / 16 / 16 / 16 Ω Nennlast je Zweig. Kammern umsortiert, X-Wert eingestellt, gespeichert und neu geöffnet. Zehn Verdrahtungszeilen pro Box, insgesamt 20 Chassis für das Paar. |
| Bezugsquellen | Alle Katalogeinträge erhalten acht Händlersuchen. 397 Artikelzuordnungen einschließlich 44 L/C-Artikeln. Die Zuordnung prüft Marke, Modell und Impedanz. Keine automatisierte Lager- oder Preisprüfung. |
| CAD innen | 32 Blickwinkel, sechs Montageflächen, Profile und Hüllkörper. Binäre und ASCII-STL, sechs Achsrichtungen, fehlerhafte Netze, Zuordnung und erneutes Laden im Browser, Entfernen und Abgrenzung zum CAD-Export geprüft. |
| JBL GT² | Die drei verfügbaren Originaldatenblätter, alternative Schreibweisen, Bassberechnung, Eingabeprüfung und Schutz des Zuschnitts bei fehlendem Außenmaß. |
| Desktop | Electron unter Linux mit Vorladeskript, freigegebenen und gesperrten URLs, Projekt-, Nesting-, ZIP- und PDF-Ausgabe. Lokale Updateprüfungen mit nachgebildeten GitHub-Antworten, Abbruch, falschem Hash, Datenverlustschutz und Neustartauftrag. |

## Grenzen

Der Test ersetzt keine akustische Messung, elektrische Belastungsprüfung, manuelle CAM-Abnahme oder mechanische Passprobe. Die Windows-Installation wird durch den GitHub-Ablauf gesondert geprüft. Eine Bedienprüfung des Updates auf dem Rechner des Anwenders steht aus.
