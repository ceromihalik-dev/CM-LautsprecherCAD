# CAD innen

Unter **Neu → 10 Chassis** findest du eine Vierwegebox mit zwei Griffschalen und einem Anschlussterminal. Öffne **CAD innen**. Ziehe mit der linken Maustaste, um alle Seiten zu betrachten. Das Mausrad zoomt. **Seite** zeigt den Abstand von Front und Rückwand. **Hinten** dreht zur Rückwand. **Iso** setzt die Ansicht zurück.

Türkis steht für Chassis und ihren Einbauraum, Orange für bemaßte Magnetkonturen, Blau für das Reflexrohr, Violett für Zubehör und Ocker für die Trennböden. Koordinaten und Abmessungen stammen aus dem Projekt. Diesen Innenraum gibt es für die Standardboxen mit und ohne Mehrwegekammern. Die sieben Sonderbauformen haben eigene Schnitte.

## Geometriequellen

1. **Maßdaten** liefern Platzhalter mit der bekannten Öffnung, dem Korbaußenmaß und der angegebenen Tiefe. 1.182 Datensätze enthalten alle drei Angaben. Für unvollständige Modelle werden nur die bekannten Maße verwendet. Bei einzelnen Katalogeinträgen ist nur die Gesamttiefe als konservativer Näherungswert bekannt.
2. **Profile aus Zeichnungen** verfeinern die Hülle, falls Magnetdurchmesser, Magnetdicke oder Flanschdicke nachgewiesen sind. Eine einzelne Magnetkontur definiert noch keine Magnetdicke. Der Korbübergang ist angenähert. Für Audison und Hertz beschreibt die angegebene Magnetdicke den Ferritring ohne Polplatten.
3. **CAD-Quelle** in der Chassissuche filtert Modelle mit ergänzenden Unterlagen. Unter Daten → CAD & 3D findest du 125 verlinkte Maßzeichnungen, sieben Links zu 3D-Downloads von PURIFI und die drei JBL-Katalogverweise. Bei den Herstellerdownloads handelt es sich um externe Angebote. Die enthaltenen Binärdateien wurden nicht auf Einbaumaße geprüft.
4. **Lokale STL** zeigt die eigene Geometrie anstelle der Hülle. Die Zeichnungen in den Exporten beruhen immer auf den Projektmaßen.

## STL zuordnen

Wähle **Daten → CAD & 3D → STL zuordnen** am Chassis oder klicke in der Innenansicht rechts auf ein Modell. Verwende eine STL-Datei in Millimetern mit höchstens 100.000 Dreiecken und 24 MB. Binär und ASCII werden unterstützt. Bei STEP-Dateien zunächst im CAD-Programm den Chassiskörper als STL in Millimetern exportieren. Bei ZIP-Dateien zuerst den Inhalt entpacken.

Die Montageachse verläuft durch die Mitte der umschließenden Box. Bestimme, welche der sechs Achsrichtungen auf die Vorderseite zeigt. Der Überstand ist der Abstand zwischen der vordersten Spitze und der Montagefläche. Bei stark asymmetrischen Modellen können vor dem Export Anpassungen im CAD-Programm nötig sein. Die Ansicht zeigt die Oberflächen über eine Tiefensortierung der Dreiecke.

Die Datei bleibt im lokalen Programmspeicher bzw. im jeweiligen Browserprofil, zugeordnet nach Marke, Modell und Impedanz. Beim Wechsel des Rechners oder beim Löschen der Browserdaten die Originaldatei erneut zuordnen. **Lösen** entfernt die Verbindung. Das Programm überträgt das Modell weder an Händler noch an GitHub. Eine vorhandene STL ändert keine Maße des Projekts.

## Werkstattdaten

Im Gehäuseordner stehen zusätzlich die Dateien `Einbauten.scad`, `Einbaumasse.csv`, `Einbauraum.svg` und `CAD-Quellen.txt`. Die Bezugsebene des OpenSCAD-Modells liegt vorne unten links. X zeigt nach rechts, Y nach hinten, Z nach oben. Lokale Maße der Platten im Editor und in der CSV beziehen sich auf die angezeigte Ansicht der jeweiligen Platte. Bei Sonderformen enthält der Ordner die Quellenliste und die eigene Konstruktion der Bauform.

Prüfe besonders Anschlussfahnen und Kabelradien hinter den Magneten. Die Kollisionsprüfung und der Zuschnitt verwenden die eingegebenen Abmessungen. Die lokal geladenen Dreiecksnetze sind reine Ansichtsdaten.
