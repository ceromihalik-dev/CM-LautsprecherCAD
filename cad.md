# CAD innen

**CAD innen** steht in allen 23 Bauformen zur Verfügung. Beim Bandpass liegt das Chassis auf der Trennwand. Bei der Transmissionline zeigt die Seite die Umlenkung, bei den vier Hornprofilen zeigt die Draufsicht die Wangen. Der W-Dipol enthält zwei gespiegelte Chassis. **Vorne**, **Oben**, **Seite** und **Hinten** richten das Modell aus. Über **Iso** kehrst du zur räumlichen Ansicht zurück.

Unter dem CAD-Fenster stehen [Volumen, Kurven und Messungen](volume.md). Die Montagefolge findest du unter **Bauplan**.

## PA-Gehäuse kontrollieren

Unter **Neu** nach „Achenbach“ suchen und das gefaltete Basshorn auswählen. **CAD innen** liegt neben **Schnittmodell**. In der seitlichen Ansicht die Außenwände ausblenden und den Schallweg einschalten. Die gestrichelte Linie gibt den mittleren Weg im Modell an. Sie ist keine Strömungssimulation.

Auch Bodenport, PA-Bandpass und Trapez-Topteil zeigen die aus den Projektdaten berechneten Plattenlagen. Die Darstellung verwendet Hüllkörper, wenn keine Herstellergeometrie vorliegt. Das CAD-Paket enthält **Einbauraum.svg** und **Einbaumasse.csv** mit Lage und Achsen der Einbauten. Externe Modellnetze bleiben lokal. Das CAD-Modell dient zur Einbaukontrolle. Gehrungen und Durchbrüche anhand der Werkstattdaten fertigen.

## Standardboxen

Unter **Neu → 10 Chassis** findest du eine Vierwegebox mit zwei Griffschalen und einem Anschlussterminal. Öffne **CAD innen**. Ziehe mit der linken Maustaste, um alle Seiten zu betrachten. Das Mausrad zoomt. **Seite** zeigt den Abstand von Front und Rückwand. **Hinten** dreht zur Rückwand. **Iso** setzt die Ansicht zurück.

Türkis steht für Chassis und ihren Einbauraum, Orange für bemaßte Magnetkonturen, Blau für das Reflexrohr, Violett für Zubehör und Ocker für die Trennböden. Koordinaten und Abmessungen stammen aus dem Projekt. Diesen Innenraum gibt es für die Standardboxen mit und ohne Mehrwegekammern. Die zehn Sonderbauformen haben eigene Schnitte.

## Geometriequellen

1. **Maßdaten** liefern Platzhalter mit der bekannten Öffnung, dem Korbaußenmaß und der angegebenen Tiefe. 1.192 Datensätze enthalten alle drei Angaben. Für unvollständige Modelle werden nur die bekannten Maße verwendet. Bei einzelnen Katalogeinträgen ist nur die Gesamttiefe als konservativer Näherungswert bekannt.
2. **Profile aus Zeichnungen** verfeinern die Hülle, falls Magnetdurchmesser, Magnetdicke oder Flanschdicke nachgewiesen sind. Eine einzelne Magnetkontur definiert noch keine Magnetdicke. Der Korbübergang ist angenähert. Für Audison und Hertz beschreibt die angegebene Magnetdicke den Ferritring ohne Polplatten.
3. **Hersteller-STEP** filtert die Chassis mit zugeordneter 3D-Datei. Dazu kommen zehn Herstellerteile unter **Zubehör**. Die acht freien Vorlagen haben Beispielmaße. Die generische Speakon-Buchse hat keine feste Herstellerzuordnung.
4. **Lokales 3D-Modell** filtert Chassis mit bereits eingelesenen Oberflächen. Herstellerdateien und eigene Dateien sind am Status unterscheidbar.

## Herstellerdateien

Unter **CAD innen → 3D-Modellverwaltung** stehen 51 Artikel mit 42 unterschiedlichen Downloadinhalten. 34 Chassisvarianten von SB Acoustics und sieben von PURIFI sind nach Hersteller, Modell und Impedanz zugeordnet. Neutrik liefert fünf speakON-Buchsen, vier XLR-Ausführungen und eine Klinkenbuchse. Für weitere Teile lässt sich ein eigenes Modell hinterlegen. Die vollständige URL-Liste steht im [Modellindex](desktop/model-index.json).

Die Windows-App beginnt nach dem Start mit den kleineren Dateien. Sie lädt die hinterlegten Herstelleradressen nacheinander. Dabei sind für die Anbieter Netzwerkadresse und abgerufener Artikel sichtbar. Es werden keine Projekte, Zugangsdaten oder selbst importierten Modelle übertragen. Für die vollständige Sammlung fallen beim ersten Abruf rund 206 MB an. Bereits vorhandene Modelle bleiben erhalten. Die Automatik lässt sich abschalten. Der laufende Import endet noch. **Fehlende Modelle laden** startet die Warteschlange erneut. **Jetzt laden** zieht ein einzelnes Modell vor.

Jede Herstellerdatei wird vor dem Einlesen auf die hinterlegte SHA-256-Prüfsumme geprüft. Bei Abweichungen die aktuelle Datei und Maßzeichnung beim Hersteller kontrollieren. Fehlende Modelle bleiben als Hüllkörper sichtbar. Vorhandene eigene Modelle haben Vorrang. **Lösen** entfernt die lokale Zuordnung und unterbindet das automatische Nachladen für diesen Artikel. **Jetzt laden** erlaubt es wieder.

## STEP, STP, STL und ZIP öffnen

Wähle **Daten → CAD & 3D** am Chassis oder **Zubehör → CAD & 3D** am ausgewählten Teil. Unter **STEP / STL öffnen** die Datei zuordnen. In der Offline-HTML-Datei werden die Modelle von Hand geöffnet. Der [STEP-Import](STEP.txt) über Open CASCADE ist in beiden Ausgaben enthalten.

* STEP nach ISO 10303-21 bis 64 MB und 350.000 Dreiecke nach der Umwandlung. Auch Baugruppen werden in ihrem gemeinsamen Koordinatensystem gelesen.
* STL in Millimetern, binär oder ASCII, bis 24 MB und 100.000 Dreiecke.
* ZIP bis 64 MB mit genau einer STEP- oder STP-Datei. Ist keine enthalten, wird eine einzelne STL unterstützt. Für Archive mit mehreren STEP-Dateien die gewünschte Datei einzeln öffnen. Die Größenlimits gelten auch nach dem Entpacken.

Das Modell wird über seine äußeren Grenzen am Ausschnitt zentriert. Die Vorderseite und den Überstand bis zur Montageebene kontrollieren. Sechs Richtungen sind einstellbar. Bei einem asymmetrischen Teil kann eine Korrektur im CAD nötig sein. Der Überstand bezieht sich bei einem rückseitigen Auflagering auf dessen Rückseite. Schaumstoff und Dichtungen können unter Anpressdruck ein anderes Maß haben. Hersteller- und Testwerte können sich in der Bezugsebene unterscheiden.

Die Oberfläche bleibt im lokalen Programmspeicher oder Browserprofil. Bei freien Einbauten bilden Name, Form und Abmessungen den Schlüssel. Eine Änderung von Artikelname oder Maß löst das Teil von der Herstellerzuordnung. Eine reine Verschiebung erhält sie. Originale bei einem Rechnerwechsel selbst sichern.

## STEP im Projekt prüfen

1. Stelle die tatsächliche Stärke der jeweiligen Platte ein. Öffne in **CAD innen** das Bauteil oder bei einer Sonderbauform **CAD und 3D**. Eine lokal importierte STEP-Datei öffnet bei eindeutiger Zuordnung direkt die Auswertung. Unter **STEP im Projekt prüfen** kannst du mehrere bereits verfügbare Modelle prüfen.
2. Prüfe die Achse, den Überstand und die Lage des Flansches. Die automatische Ausrichtung sucht eine geeignete Auflageebene. Falls nötig, stelle die Vorderseite und den Abstand manuell ein und öffne **STEP prüfen** erneut.
3. Das Programm projiziert die beim Plattendurchgang erfassten Dreiecke auf die Platte. Für einen Flansch dienen dessen Außenkontur, für den Körper dahinter eine eigene Hülle und die Einbautiefe zur Platzkontrolle. Eine Kreisöffnung übernimmt als Vorschlag ein größeres bisheriges Durchgangsmaß, sofern es in den Flansch passt. Gib das nötige Spiel am Durchmesser ein. Konvexe Polygonzüge können Einbuchtungen überbrücken.
4. Die Lochsuche prüft mehrere Schnitte und den freien Durchgang. Gewinde, verdeckte Kanäle, Langlöcher, Senkungen und nicht koaxiale Bohrungen können unvollständig erkannt werden. Deaktiviere falsche Treffer. Für Holz einen passenden Vorbohrer eintragen. Das unveränderte Feld übernimmt den Durchmesser aus dem Modell.
5. Mit **Ins Projekt übernehmen** setzt du alle aktivierten Konturen und Bohrungen. Die Prüfung umfasst Randabstände, Überschneidungen der Durchbrüche, Bohrungen und Flansche sowie vereinfachte Einbauhüllen. Bei anderer Plattenstärke erneut prüfen. **Strg+Z** nimmt die Übernahme zurück.

Die Projektdatei hält bestätigte Maße und Bohrkoordinaten fest. Ein Modellabruf im Hintergrund ändert keinen gespeicherten Zuschnitt. Der STEP-Import wertet lokal ein trianguliertes Modell aus. Die originale Datei und das Netz bleiben außerhalb der Werkstattdateien. STL liefert nur die Ansicht.

## Werkstattdaten

Im Gehäuseordner stehen zusätzlich die Dateien `Einbauten.scad`, `Einbaumasse.csv`, `Einbauraum.svg` und `CAD-Quellen.txt`. Die Bezugsebene des OpenSCAD-Modells liegt vorne unten links. X zeigt nach rechts, Y nach hinten, Z nach oben. Lokale Maße der Platten im Editor und in der CSV beziehen sich auf die angezeigte Ansicht der jeweiligen Platte. Bei Sonderformen enthält der Ordner die Quellenliste und die eigene Konstruktion der Bauform.

Prüfe besonders Anschlussfahnen und Kabelradien hinter den Magneten. Ohne bestätigte STEP-Auswertung gelten die eingetragenen Maße. Die Angaben zu Werkzeug, Passung und Befestigung am realen Teil kontrollieren. [Schnittdaten und Ebenen](exports.md)
