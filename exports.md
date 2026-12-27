# Gehäuse für die Werkstatt

In Version 0.2.3 enthält das Werkstattpaket den bearbeitbaren Entwurf `Entwurf.cmls`, die `Bauanleitung.html`, die Chassisliste und den Ordner `Gehaeuse`. Bei berechneter [Frequenzweiche](crossover.md) kommen Verdrahtung, Schaltplan, Stückliste und Platinenunterlagen im Ordner `Weiche` hinzu. Unter **Exportieren** kannst du Bauplan und Anleitung auch als PDF ausgeben.

## Vom Entwurf nach CM Nesting

1. Prüfe am vorhandenen Chassis den tatsächlichen Ausschnitt, den Korbrand, die Einbautiefe und den Platz für die Anschlussfahnen. Chassis und Rohre erhalten runde Durchbrüche. Für [Zubehör](accessories-cad.md) sind auch Rechtecke möglich.
2. Öffne in CM Nesting 0.9.10 die Datei `Projekt.cmnest`. Sie enthält die DXF-Quellen, Material, Stärke und die Stückzahlen aller Boxen. Importiere die losen DXF-Dateien anschließend kein zweites Mal.
3. Kontrolliere die Platte und die Drehregeln. Das Projekt startet mit einer Beispielplatte von 2.500 × 1.250 mm, 12 mm Rand, 8 mm Abstand und Drehungen in 90°-Schritten. Bei Furnier die Faserrichtung berücksichtigen. Materialpreis und Stundensatz sind anfangs null. Der Bestand von 500 Standardplatten ist ein Rechenlimit. Die mitgelieferten Werkzeugwerte sind Platzhalter.
4. Passe Bestand, Format und Werkzeug an. Wähle **Teile anordnen** und prüfe die Anzahl der platzierten Teile. Werkstücknullpunkt, Werkzeugkorrektur, Stege, Spannmittel und Bearbeitungsfolge im CAM festlegen. Innere Durchbrüche zuerst bearbeiten.
5. Fräse oder säge einen Probeausschnitt in Restmaterial und teste Chassis, Rohr und Zubehör. Ergänze die Befestigungsbohrungen nach der jeweiligen Schablone.

## Welche Datei wofür?

| Datei | Inhalt |
| --- | --- |
| `Chassis.csv` im Werkstattpaket | Hersteller, Modell, Zuordnung, Menge pro Gehäuse und Gesamtbedarf, Nennimpedanz, Herkunft und Hinweise |
| `Zuschnitt.csv` | Breite, Höhe, Stärke, Stück pro Box, Zahl der Boxen, Gesamtmenge und bei rechteckigen Standardboxen Bruttofläche ohne Verschnitt |
| `Ausschnitte.csv` | Mittelpunkte in lokalen Plattenkoordinaten, Durchmesser oder Rechteckmaße |
| `Front`, `Rueckwand`, `Seite`, `Boden-Deckel` | Bei rechteckigen Gehäusen ohne Zubehör pro Plattentyp eine DXF und eine SVG im Maßstab 1∶1, nominale Kontur ohne Werkzeugradius. DXF in mm mit echten Kreisen auf INNEN und geschlossener Polylinie auf AUSSEN |
| `Gehaeuse.scad` | Montiertes Modell einer Box. Bei rechteckigen Gehäusen ohne Zubehör setze in OpenSCAD die Variable `abstand` auf 35 für eine Explosionsansicht. Mit F6 das Modell neu berechnen. |
| `Gehaeuse.stl` | Geschlossenes Dreiecksnetz für rechteckige Standard- und Mehrwegegehäuse. Beim Import mm wählen und für die Plattenbearbeitung die DXF verwenden. |

Die CSV-Dateien verwenden UTF-8, Semikolon als Spaltentrenner und Dezimalkomma. Im DXF liegt der Nullpunkt unten links. Der DXF-Y-Wert eines Mittelpunkts beträgt daher Plattenhöhe abzüglich des Abstands von oben.

## Je nach Entwurf

* Bei [drei oder vier Wegen](chambers.md) kommen je Box zwei oder drei Trennböden hinzu. `Trennboeden.csv` gibt die Lage ab Gehäuseoberseite an. Im Werkstattpaket stehen die Volumina in `Kammern.csv` und bei berechenbarem Modell die Kurven in `Mehrwege-Simulation.csv`.
* Mit Zubehör erhalten die Seiten, Boden und Deckel der rechteckigen Box eigene Zeichnungen. `Zubehoer.csv` enthält Maße und Stückzahlen. Die [Plattenausrichtung](accessories-cad.md) bestimmt die Lage der Durchbrüche.
* Für die zehn Sonderbauformen gibt es eigene Plattensätze und `Montage.txt`. Die Anleitungen erläutern [Bandpass vierter und sechster Ordnung](forms-bp.md), [Transmissionline und vier Hornvarianten](forms-line.md) sowie [offene Schallwand, H- und W-Dipol](forms-open.md). Die Dateien heißen `Teil-01.dxf`, `Teil-01.svg` und entsprechend fortlaufend. Die Ausgabe enthält kein STL. Bei Zubehör ersetzt `Plattensatz.scad` das montierte OpenSCAD-Modell. Wiederholte Platten erhalten die gleichen Öffnungen. Schrägen und Gehrungen an den Rohlingen separat herstellen.

## Kontrollbeispiel

Zwei Boxen ohne Trennböden mit je 300 × 520 × 340 mm Außenmaß und 19 mm Plattenstärke ergeben zwölf Teile.

| Teil | Zuschnitt in mm | Stück gesamt |
| --- | --- | --- |
| Front | 300 × 520 | 2 |
| Rückwand | 300 × 520 | 2 |
| Seite | 302 × 520 | 4 |
| Boden und Deckel | 262 × 302 | 4 |

Front und Rückwand decken die gesamten Stirnseiten ab. Die Seiten verlaufen zwischen Front und Rückwand über die volle Höhe. Boden und Deckel sitzen zwischen den Seiten. Ein Mittelpunkt 120 mm unter der Oberkante liegt im DXF des Beispiels bei Y = 400 mm.

Die 3D-Modelle zeigen die Gehäuseplatten samt Durchbrüchen. Konkrete Befestigungsbohrungen, Falze, Korbversenkungen, Einbaukörper des Anschlussterminals, Reflexrohrkörper, Versteifungen und Weichenhalter sind separat zu planen. Bei Änderungen direkt in OpenSCAD die Passung erneut prüfen. Die übrigen Exporte aktualisieren sich dabei nicht.

## Prüfen im Quellprojekt

`node test-exports.cjs` prüft die Projektstruktur, Mengen, Koordinaten, CSV-Werte und die Kanten und Volumina mehrerer STL-Modelle. Mit `node test-exports.cjs pruefprojekt` entstehen zusätzlich die Beispieldateien im Ordner `pruefprojekt`.

Der frühere Integrationstest für das Standardgehäuse ohne Zubehör mit den gebauten Quellen von CM Nesting 0.9.10 öffnete das Prüfprojekt in Chromium ohne Importwarnungen. Alle zwölf Platten des Beispielpaars wurden angeordnet. Im Test sind vier Ausschnitte je Front und ein zusätzlicher Testausschnitt je Rückwand enthalten. Der Testausschnitt dient der Kontrolle der Rückansicht. Die vier DXF-Dateien bestanden die Prüfung mit ezdxf ohne Reparatur. OpenSCAD renderte das Modell. Beide STL-Netze bestanden die Prüfung mit trimesh auf geschlossene Oberfläche, konsistente Orientierung und Außenabmessungen. Ein physischer Zuschnitt war kein Teil des Tests.
