# Gehäuse für die Werkstatt

Das Werkstattpaket enthält den bearbeitbaren Entwurf `Entwurf.cmls`, die `Bauanleitung.html`, die Chassisliste und den Ordner `Gehaeuse`. Bei berechneter [Frequenzweiche](crossover.md) kommen Verdrahtung, Schaltplan, Stückliste und Platinenunterlagen im Ordner `Weiche` hinzu. Unter **Exportieren** kannst du Bauplan und Anleitung auch als PDF ausgeben.

## Vom Entwurf nach CM Nesting

1. Prüfe am vorhandenen Chassis den tatsächlichen Ausschnitt, den Korbrand, die Einbautiefe und den Platz für die Anschlussfahnen. Wähle die Öffnungsform des Reflexkanals und kontrolliere das [Zubehör](accessories-cad.md). Bei STEP-Modellen prüfst du zusätzlich die Auflagefläche und die Bohrungen. Übernimm die Auswertung vor dem Export ins Projekt.
2. Öffne in CM Nesting 0.9.10 die Datei `Projekt.cmnest`. Sie enthält die DXF-Quellen, Material, Stärke und die Stückzahlen aller Boxen. Importiere die losen DXF-Dateien anschließend kein zweites Mal.
3. Kontrolliere die Platte und die Drehregeln. Das Projekt startet mit einer Beispielplatte von 2.500 × 1.250 mm, 12 mm Rand, 8 mm Abstand und Drehungen in 90°-Schritten. Bei Furnier die Faserrichtung berücksichtigen. Materialpreis und Stundensatz sind anfangs null. Der Bestand von 500 Standardplatten ist ein Rechenlimit. Die mitgelieferten Werkzeugwerte sind Platzhalter.
4. Passe Bestand, Format und Werkzeug an. Wähle **Teile anordnen** und prüfe die Anzahl der platzierten Teile. Werkstücknullpunkt, Werkzeugkorrektur, Stege, Spannmittel und Bearbeitungsfolge im CAM festlegen. Innere Durchbrüche zuerst bearbeiten.
5. Fräse oder säge einen Probeausschnitt in Restmaterial und teste Chassis, Rohr und Zubehör. Prüfe das Lochbild an der Schablone. Ergänze fehlende Bohrungen separat.

## Ebenen in CM Nesting

* **AUSSEN** beschreibt den Rand der einzelnen Platte als geschlossene Polylinie.
* **INNEN** umfasst kreisförmige Durchbrüche und geschlossene Polylinien für Rechtecke, ovale und abgerundete Reflexkanäle sowie übernommene freie Konturen. Das Flanschmaß erzeugt keinen zweiten Durchbruch.
* **BOHRUNG** enthält die in der STEP-Auswertung aktivierten Befestigungsbohrungen als echte Kreise. CM Nesting 0.9.10 behandelt sie als Bohrungen. Prüfe den passenden Bohrer für das Plattenmaterial und den gewählten Schraubentyp. Eine Modellbohrung für eine durchgesteckte Schraube kann größer als das Vorbohrmaß im Holz sein.

Alle Öffnungen reichen durch die gesamte Platte. Taschen, Stufen, Fasen und Senkungen legst du gesondert im CAM fest. Bei einem runden STEP-Ausschnitt gilt das bestätigte Maß inklusive Spiel. Passe bei polygonalen Ausschnitten die Toleranz und den Werkzeugradius an. Für die geometrische Auswertung zählt die Plattenstärke des Projekts. Wiederhole die Auswertung nach einer Änderung der Stärke.

## Welche Datei wofür?

| Datei | Inhalt |
| --- | --- |
| `Chassis.csv` im Werkstattpaket | Hersteller, Modell, Zuordnung, Menge pro Gehäuse und Gesamtbedarf, Nennimpedanz, Herkunft und Hinweise |
| `Zuschnitt.csv` | Breite, Höhe, Stärke, Stück pro Box, Zahl der Boxen, Gesamtmenge und bei rechteckigen Standardboxen Bruttofläche ohne Verschnitt |
| `Ausschnitte.csv` | Mittelpunkte von links oben, Durchmesser oder Breite und Höhe. Bei STEP oder unrunden Kanälen zusätzlich Kontur-Nummer und Ebene |
| `Bohrungen.csv` | Bei aktivierten Bohrungen je Platte zugehöriges Bauteil, Lage, Durchmesser, Stärke und Stückzahlen |
| `Konturpunkte.csv` | Bei rechteckigen und polygonalen Öffnungen im erweiterten Export die geordneten Punkte je Kontur. Verbinde den letzten Punkt wieder mit dem ersten. |
| `Bearbeitung.txt` | Bei STEP oder unrunden Kanälen Hinweise zu Koordinaten, Ebenen und Bearbeitung |
| `Front`, `Rueckwand`, `Seite`, `Boden-Deckel` | Bei rechteckigen Gehäusen ohne Zubehör pro Plattentyp eine DXF und eine SVG im Maßstab 1∶1, bestätigte Kontur ohne Werkzeugradius |
| `Gehaeuse.scad` | Montiertes Modell einer Box. Beim Grundmodell mit runden Öffnungen ohne Zubehör und ohne übernommene STEP-Konturen setze in OpenSCAD die Variable `abstand` auf 35 für eine Explosionsansicht. Mit F6 das Modell neu berechnen. |
| `Gehaeuse.stl` | Geschlossenes Dreiecksnetz für rechteckige Standard- und Mehrwegegehäuse. Beim Import mm wählen und für die Plattenbearbeitung die DXF verwenden. |

Die CSV-Dateien verwenden UTF-8, Semikolon als Spaltentrenner und Dezimalkomma. Im DXF liegt der Nullpunkt unten links. Der DXF-Y-Wert eines Mittelpunkts beträgt daher Plattenhöhe abzüglich des Abstands von oben.

## Je nach Entwurf

* Bei [drei oder vier Wegen](chambers.md) kommen je Box zwei oder drei Trennböden hinzu. `Trennboeden.csv` gibt die Lage ab Gehäuseoberseite an. Im Werkstattpaket stehen die Volumina in `Kammern.csv` und bei berechenbarem Modell die Kurven in `Mehrwege-Simulation.csv`.
* Mit Zubehör erhalten die Seiten, Boden und Deckel der rechteckigen Box eigene Zeichnungen. `Zubehoer.csv` enthält Maße und Stückzahlen. Die [Plattenausrichtung](accessories-cad.md) bestimmt die Lage der Durchbrüche.
* Für die zehn Sonderbauformen gibt es eigene Plattensätze und `Montage.txt`. Die Anleitungen erläutern [Bandpass vierter und sechster Ordnung](forms-bp.md), [Transmissionline und vier Hornvarianten](forms-line.md) sowie [offene Schallwand, H- und W-Dipol](forms-open.md). Die Dateien heißen `Teil-01.dxf`, `Teil-01.svg` und entsprechend fortlaufend. Die Ausgabe enthält kein STL. Bei Zubehör oder übernommenen STEP-Konturen ersetzt `Plattensatz.scad` das montierte OpenSCAD-Modell. Wiederholte Platten erhalten die gleichen Öffnungen. Schrägen und Gehrungen an den Rohlingen separat herstellen.

## Kontrollbeispiel

Zwei Boxen ohne Trennböden mit je 300 × 520 × 340 mm Außenmaß und 19 mm Plattenstärke ergeben zwölf Teile.

| Teil | Zuschnitt in mm | Stück gesamt |
| --- | --- | --- |
| Front | 300 × 520 | 2 |
| Rückwand | 300 × 520 | 2 |
| Seite | 302 × 520 | 4 |
| Boden und Deckel | 262 × 302 | 4 |

Front und Rückwand decken die gesamten Stirnseiten ab. Die Seiten verlaufen zwischen Front und Rückwand über die volle Höhe. Boden und Deckel sitzen zwischen den Seiten. Ein Mittelpunkt 120 mm unter der Oberkante liegt im DXF des Beispiels bei Y = 400 mm.

Die 3D-Modelle zeigen die Gehäuseplatten samt Durchbrüchen. Die aktivierten STEP-Bohrungen sind in den Gehäuseplatten enthalten. Falze, Korbversenkungen, Einbaukörper des Anschlussterminals, Reflexrohrkörper, Versteifungen und Weichenhalter planst du separat. Bei Änderungen direkt in OpenSCAD die Passung erneut prüfen. Die übrigen Exporte aktualisieren sich dabei nicht.

## Prüfen im Quellprojekt

`node test-exports.cjs` prüft die Projektstruktur, Mengen, Koordinaten, CSV-Werte und die Kanten und Volumina mehrerer STL-Modelle. Mit `node test-exports.cjs pruefprojekt` entstehen zusätzlich die Beispieldateien im Ordner `pruefprojekt`.

`node test-custom-exports.cjs pruefprojekte` erzeugt sechs Varianten. Dazu gehören eine offene Schallwand, eine Box mit Reflexoval und Rückwandeinbau sowie ein Gehäuse mit zwei Trennböden. Die Tests vergleichen unter anderem die inneren Konturen, Bohrungen und Koordinaten in den Ausgabeformaten. Für jedes STL-Modell prüfen sie das Materialvolumen und die gerichteten Kanten.

Die sechs Projekte ließen sich in CM Nesting 0.9.10 ohne Importwarnungen öffnen. Stückzahlen, Konturen und Bohrungen stimmten. Vier Standardmodelle wurden zusätzlich in OpenSCAD gerendert. Die direkten STL-Dateien und die vier gerenderten Modelle hatten laut trimesh geschlossene Oberflächen, konsistente Orientierung und korrekte Außenmaße. Die Prüfungen umfassen keine physische Fräsprobe.

Für einen weiteren Importtest wurde jedes der 51 zugeordneten Herstellermodelle als Einzelteil an einer 18 mm starken Prüfplatte ausgewertet. Daraus entstanden 27 runde und 24 polygonale Öffnungen sowie 234 erkannte Befestigungsbohrungen. Bei runden Durchbrüchen hatte ein größeres Ausschnittmaß aus dem Katalog Vorrang. CM Nesting las alle 51 Prüfprojekte mit den erwarteten Kontur- und Bohrungszahlen ein. Insgesamt prüfte ezdxf in beiden Testreihen 230 DXF-Quellen ohne Fehler oder Reparatur. Die Übereinstimmung der Dateiinhalte sagt noch nichts über die Passung am echten Bauteil aus.

## Zusätzliche Werkstattdaten für die PA-Entwürfe

Jede PA-Vorlage liefert eine bemaßte Ansicht in **Gehäuseschnitt.svg**. CM Nesting erhält die Rohlinge und Durchbrüche. Gehrungen in der Plattendicke bleiben ein zweiter Arbeitsgang.

| Bauform | Dateien im Ordner Gehaeuse | Verwendung |
| --- | --- | --- |
| Bodenport | Bodenport.csv | Schlitzmaße, Neigung und Position auf dem flachen Schallwandrohling |
| Falthorn | Faltbretter.csv, Brettecken.csv, Hornschnitt.svg | Bezugskanten, Endwinkel und Einbaulage |
| PA-Bandpass | Reflexrohre.csv | Innen- und Außendurchmesser sowie Rohrlänge |
| PA-Topteil | Gehrungen.csv, Reflexrohre.csv | Außen- und Innenkanten, Versatz und Rohre |

Bei einer Doppelbox bezeichnet die Stückzahl im Projekt die Zahl der ganzen Gehäuse. Beim Topteil enthält die Vorlage zwei Gehäuse. Flache Platten, DXF und Mengen für das Paar sind im Nesting-Projekt bereits berücksichtigt. Der Ordner **Weiche** enthält die elektrischen Entwürfe. Die Stückliste schließt die Hochtonhörner separat ein.

Ab Version 0.2.6 liegen auch bei allen elf PA-Entwürfen **Einbauraum.svg** und **Einbaumasse.csv** im CAD-Paket. Die CSV enthält zusätzlich die Achsen der Einbauten. Die SVG verwendet Hüllkörper, damit lokal importierte Herstellergeometrie auf dem Rechner verbleibt.
