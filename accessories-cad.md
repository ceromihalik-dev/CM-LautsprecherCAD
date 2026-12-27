# Zubehöröffnungen in CAD und Zuschnitt

Die Zeichnungen enthalten die tatsächlichen Durchbrüche für Griffschalen, Anschlussterminals und weitere Einbauten. Die Außenmaße der Flansche dienen der Platzkontrolle. Für die Fräskontur gelten die Ausschnittmaße oder die bestätigten [STEP-Konturen](cad.md). Alle Maße in mm.

## Fang und gegenüberliegende Griffe

Rechts unter **Zubehör → Fang** zwischen **Aus**, **Mitte**, **Gegenüber** und **Mitte, Flucht und Gegenüber** wählen. Beim Ziehen von der Palette oder beim Verschieben erscheinen Hilfslinien im Fangbereich von zehn Bildpunkten. Alt übergeht den Fang. Zahleneingaben bleiben frei. Die Einstellung gilt auf diesem Gerät auch beim nächsten Start.

**Zentrieren** setzt beide Achsen exakt auf die Plattenmitte. **Gegenüber kopieren** legt ein unabhängiges Teil auf der Gegenfläche an. Für bereits vorhandene Teile über **Gegenüber ausrichten** das gewünschte Gegenstück auswählen. Bei Änderungen eines Griffs oder der Gehäusetiefe die Ausrichtung erneut prüfen.

Bei einer 343 mm breiten Seitenplatte wird aus X = 121,5 mm links auf der rechten Platte X = 221,5 mm. Y bleibt gleich. Diese Spiegelung gilt auch zwischen Front und Rückwand. Boden und Deckel haben dieselbe Achsausrichtung. Bei Sonderbauformen mit identischen Platten gilt die Bearbeitung automatisch für alle Exemplare der Platte. Dort entfällt die Kopiertaste.

## Platten richtig ausrichten

Markiere die Ober- und Vorderkanten, bevor du die Platten umdrehst oder zusammenbaust. Die Koordinaten beziehen sich auf die einzelne Platte vor der Montage und vor der Drehung in CM Nesting.

| Gehäuseplatte | X ab | Y ab |
| --- | --- | --- |
| Front | links bei Blick auf die Front | oben |
| Rückwand | links bei Blick von hinten | oben |
| Linke Seite | Hinterkante | oben |
| Rechte Seite | Vorderkante | oben |
| Boden und Deckel | linke Gehäuseseite | Vorderkante |

Bei den zehn Sonderbauformen gelten die lokalen Achsen der jeweiligen Plattenzeichnung. Eine identische Platte mit mehreren Exemplaren erhält denselben Durchbruch auf jedem Exemplar. Vor dem Fräsen die Lage an beiden Seiten prüfen.

## Ausgabedateien

- **DXF und SVG** enthalten Kreise, Rechtecke und bestätigte Polygonkonturen. DXF verwendet die Ebenen INNEN, BOHRUNG und AUSSEN und zählt die Y-Koordinate von unten. Die DXF-Koordinate ist daher Plattenhöhe minus Y der zugehörigen Tabellenzeile. Das Werkzeug und die Radien der Innenecken im CAM festlegen.
- **Projekt.cmnest** enthält alle Konturen und Stückzahlen einschließlich des Zubehörs. Die beiden Seiten sowie Boden und Deckel sind in Standard- und Mehrwegeprojekten mit Zubehör getrennte Bauteile.
- **Zubehoer.csv** enthält Mittelpunkte, Form, Ausschnitt, Flanschmaße, Tiefe und Mengen. **Ausschnitte.csv** enthält zusätzlich Chassis- und Rohröffnungen. Die Kreise sind durch Durchmesser und die Rechtecke durch Breite und Höhe beschrieben. Bei Polygonen gilt die Punkteliste in **Konturpunkte.csv**. **Bohrungen.csv** enthält die bestätigten Befestigungslöcher.
- **Gehaeuse.scad und Gehaeuse.stl** enthalten bei rechteckigen Standard- und Mehrwegeprojekten alle sechs Außenplatten mit ihren Durchbrüchen und gegebenenfalls die Trennböden. Die Gehäusemodelle zeigen die Öffnungen. Die Einbauteile selbst sind nicht modelliert.
- **Plattensatz.scad** zeigt bei Sonderbauformen mit Zubehör alle Platten und Rohlinge einer Box nebeneinander. Die Montage ergibt sich aus der Schnittzeichnung. In dieser Kombination entfällt die montierte 3D-Ausgabe. Schrägen und Gehrungen an Rohlingen separat herstellen.

Vor der Fertigung die Öffnungen am Originalteil prüfen und an Restmaterial testen. Kabel, Steckverbinder, Dichtungen und die tatsächliche Verdrängung der Einbauten berücksichtigen.

## Prüfung im Quellprojekt

`node test-accessory-cad.cjs` prüft die Öffnungen an allen sechs Außenplatten, Gehäuse mit Trennböden und alle zehn Sonderbauformen. Der Test kontrolliert zusätzlich den geschlossenen Kantenverlauf und das Materialvolumen der beiden montierten STL-Modelle. Ein optionaler Zielordner als Argument schreibt die erzeugten Dateien zur Kontrolle.
