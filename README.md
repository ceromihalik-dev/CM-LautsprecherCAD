# CM LautsprecherCAD 0.2.7

Deutschsprachige Planung von HiFi-, Kfz- und PA-Lautsprechern und Subwoofern. Die Anwendung läuft lokal und speichert das Projekt mit seinen Chassisdaten als `.cmls`.

[Handbuch als PDF](docs/Handbuch.pdf) · [Windows-Setup und Offline-Datei](https://github.com/ceromihalik-dev/CM-LautsprecherCAD/releases/latest) · [Änderungen](CHANGELOG.md) · [Prüfungen](QA.md)

[Volumen und Frequenzgang](volume.md) · [CAD innen und STEP-Modelle](cad.md) · [Datenbank und JBL GT²](drivers.md)

## Neuerungen

* **Gehäuse → Volumen berechnen** zeigt Brutto, Abzüge und Netto je Kammer. Ein Diagramm und die neue Volumen.csv ergänzen die Werte. Du kannst Zielwerte eingeben, den Vorschlag prüfen und die Maße in einem Schritt übernehmen oder mit Strg+Z zurücknehmen.
* **Chassisdatenblatt** vergleicht das Volumen für ein bis zehn gleiche Treiber. Geschlossene Boxen, Bassreflex, drei Bodenportvarianten und drei Trapez-Topteile erhalten bei geeigneten Daten automatische Vorschläge. Getrennte Mitteltonkammern haben eigene Ziele.
* **CAD innen** ist für alle 23 Bauformen verfügbar. Unter Zeichnung und Innenansicht folgen die Grafik und die Kennwerte. Die Kurve endet an der jeweiligen Modellgrenze. Der Zeiger zeigt Frequenz und Pegel an.
* **FRD laden** zeigt eine eigene Messkurve. Beim W-Dipol erscheinen ohne Messung die Kanalvolumina. Die offene Schallwand hat keine Gehäusekammer.
* **Handbuch und F1** erklären die Rechnung mit einem Doppelbandpass. Die bisherige Funktion zum Ändern der Tiefe bei fester Front heißt jetzt **Tiefe aus Litern**.

Prüfe die tatsächliche Verdrängung der Einbauten und die Abstimmung am Prototyp. Die Vorschläge beruhen auf Rechenmodellen.

## Projekt und Bauform

* **Gehäuse → Bauform** zeigt rechts die aktive Konstruktion. Alle 23 Gehäusearten stehen in einer durchsuchbaren Liste. Geschlossen und Bassreflex lassen sich im Standardprojekt wechseln. Manuell gesetzte Chassismitten bleiben erhalten. Die Größenautomatik darf bei Bedarf die Außenmaße ändern.
* **Neu** öffnet die gemeinsame Galerie. Geschlossen und Bassreflex stehen oben. Zusammen mit 21 Sonderformen und sieben Projektvorlagen gibt es 30 Einträge. Suche nach Bauart, Chassis oder Referenz, etwa „Achenbach“. Über dem CAD-Fenster bleibt **Bauformen** als Schnellzugriff erhalten.
* **Bestückung → Chassis wechseln** öffnet die Auswahl für den Haupttreiber. Bei einer PA-Kollision schlägt das Programm nach Möglichkeit passende Außenmaße vor. Übernehmen, mit bisherigen Maßen weiterarbeiten oder abbrechen. Ein übernommener Wechsel lässt sich mit Strg+Z zurücknehmen.
* **CAD innen** zeigt alle elf PA-Gehäuse drehbar mit Innenbrettern, Chassis, Rohren und Zubehör. Außenwände und beim Falthorn auch der Schallweg sind einblendbar. Einbauraum und Montageachsen liegen im CAD-Paket.
* **PA-Topteile** haben eine eigene Auswahl für CD-11Fe, CD-11Nd und CD10Nd am TD-194. Die Einbautiefe folgt dem gewählten Treiber.
* **Handbuch und F1** enthalten eine Anleitung zum Chassiswechsel am 18-Zoll-Falthorn.

Ohne ein zugeordnetes 3D-Modell zeigt die CAD-Ansicht vereinfachte Einbauhüllen. Prüfe nach einem Wechsel die tatsächliche Verdrängung, das Befestigungsbild, die Abstimmung und den Einbau am Prototyp. Die Vorschläge prüfen den verfügbaren Platz und lassen die eingetragene Verdrängung unverändert.

## PA-Konstruktionen

* **Drei Bodenport-Subwoofer** für 15 Zoll, wahlweise mit gerader oder geneigter Front sowie als Doppelbox. Die Simulation berücksichtigt den Rücksprung der Schallwand, die Kanalteilung und die Verdrängung.
* **Gefaltetes 18-Zoll-Horn** mit RCF L18P300 nach den veröffentlichten Achenbach-Skizzen. Rückkammer, Hornweg und 16 Bretter mit Eckpunkten und Gehrungen sind im Entwurf enthalten.
* **Vier PA-Bandpässe** für 1 × 12, 1 × 21, 2 × 18 und 2 × 21 Zoll. Die Rückkammern lassen sich durch den Wert 0 beim B-Innendurchmesser schließen.
* **Drei trapezförmige PA-Topteile** für 10, 12 und 15 Zoll mit Beyma CD-11Fe am TD-194, zwei Reflexrohren, Weichenentwurf und Platine.
Die PA-Vorlagen sind eigene, veränderbare Entwürfe. Der kostenpflichtige Jobst-Bauplan und seine DSP-Daten sind nicht enthalten. Beim Doppel-21-Zoll-Bandpass kommt der 21NLW9601 zum Einsatz. Die Simulationen sind Modellrechnungen. Gehrungen am Probestück kontrollieren und den Prototyp vor dem endgültigen Bau messen.

[Beispielprojekte](examples) · [Bodenport](forms-floor.md) · [Gefaltetes Horn](forms-fold.md) · [PA-Bandpässe](forms-pabp.md) · [Trapez-Topteile](forms-top.md)

## Bedienung

* **Hilfe und Handbuch** öffnet sich mit F1. Die Suche kombiniert Begriffe und markiert Treffer in 24 Kapiteln. Die PDF-Ausgabe enthält alle Kapitel und ein anklickbares Inhaltsverzeichnis.
* **Windows-Dialoge** für Updates und Beenden folgen dem hellen oder dunklen Design. Speichern und schließen, Verwerfen oder Abbrechen sind direkt wählbar. Bei einem Speicherfehler bleibt der Entwurf offen.
* **Über CM LautsprecherCAD** ist über das Herzsymbol erreichbar. Dort findest du C. Mihaliks Entwicklerprofil, das GitHub-Projekt und den PayPal-Spendenlink.
* **CAD innen → STEP im Projekt prüfen** ermittelt Einbautiefe, Flansch, Durchbruch und Befestigungslöcher aus den lokal verfügbaren STEP-Modellen. Nach deiner Prüfung gelten die übernommenen Maße für die Kollisionsprüfung, die Baupläne und die Fertigungsdaten. Du kannst einzelne Bohrungen abwählen und den Vorbohrdurchmesser einstellen.
* **Bassreflex → Öffnungsform** bietet Rund, Rechteck, Oval und abgerundeten Schlitz für Standardboxen und Mehrwege-Basskammern. Der Querschnitt geht in Abstimmung und Volumen ein. Bandpässe behalten ihre eigene Kanalauslegung.
* **CM Nesting** erhält die bestätigten Durchbrüche und Bohrungen über DXF. Das Werkstattpaket enthält je nach Entwurf Bohr- und Konturpunktlisten. Projekte mit STEP-Einbaumaßen oder neuen Kanalformen verwenden das Dateiformat 4. Versionen 1 bis 3 bleiben lesbar.

Die STEP-Auswertung nutzt Schnitte durch ein Dreiecksnetz und konvexe Hüllkonturen. Maße, Spiel und Bohrdurchmesser am Original prüfen. Taschen, Senkungen und Werkzeugkorrekturen im CAM ergänzen. Die berechnete Kanallänge ist ein Startwert für die Messung am fertigen Gehäuse. [Details zu den Reflexkanälen](ports.md)

## 3D-Modelle und Zubehör

Die Windows-App lädt nach dem Start die registrierten 3D-Modelle direkt bei SB Acoustics, PURIFI und Neutrik. **CAD innen → 3D-Modellverwaltung** zeigt den Fortschritt und erlaubt das Abschalten. Für alle 51 Zuordnungen zusammen sind beim ersten Abruf rund 206 MB erforderlich. [Import und Datenschutz](cad.md) beschreiben den lokalen Speicher.

**Zubehör → Fang** unterstützt die Mitte, gemeinsame Achsen und gegenüberliegende Bauteile. Einen Griff auf der linken Seitenwand einfügen, positionieren und **Gegenüber kopieren** drücken. Die zweite Griffschale erhält denselben Abstand zur Front.

## Erste Box

1. **Neu** öffnet die Vorlagen. Starte zum Beispiel mit der Vierwege-Standbox. Bei einem eigenen Projekt zuerst die Bestückung und das gewünschte Volumen festlegen. Schalte die Größenautomatik für feste Außenmaße aus.
2. **Chassis** führt zur nach Herstellern sortierten [Datenbank](drivers.md). Über die Plus- und Minustasten lassen sich gleichartige Chassis gruppieren. Mehrere identische Hochtöner bilden jetzt eine gemeinsame Hochton-Gruppe. Gruppen werden vollständig über den Papierkorb entfernt.
3. **Schallwand** zeigt rechts die Reihenfolge von oben nach unten. Verschiebe die Chassis oder die kompletten Kammern mit den Pfeilen. Die Chassis kannst du zusätzlich mit der Maus verschieben oder ihre Mittelpunkte in Millimetern angeben. Änderungen der Bestückung können die manuelle Platzierung zurücksetzen. Mit Strg+Z kehrst du zum vorigen Stand zurück.
4. **Zubehör** öffnet die Plattenansicht. Wähle eine Fläche und ziehe das Bauteil auf das Holz. Ein Klick setzt es mittig ein. Passe die Durchbrüche, Außenmaße und Einbautiefe nach Herstellerzeichnung an. Berücksichtige die Verdrängung in den Kammereinstellungen. Die Kollisionsprüfung verwendet vereinfachte Hüllkörper.
5. **Simulation** zeigt die jeweilige Modellkurve. Im Drei- und Vierwegeprojekt unter **Frequenzweiche** die Ordnung und Trennfrequenzen wählen. Zur Überprüfung am fertigen Gehäuse pro unbeschaltetem Weg Schalldruck und Impedanz samt Phase einlesen. Messreihen gehören zur laufenden Sitzung und sind separat als CSV exportierbar.
6. **Exportieren** liefert die Bauanleitung, die Werkstattdateien, die Einkaufsliste sowie den Plattenexport für CM Nesting. Im Browser für den Bauplan als PDF drucken.

## Rechenumfang

Das Grundmodell berechnet geschlossene und Bassreflexgehäuse mit Thiele/Small-Parametern. Die [Kammern](chambers.md) der Mehrwegesysteme sind getrennt. Nur der Bass kann dort ein Reflexrohr bekommen. Die [automatische Weiche](multi-filter.md) dient als Ausgangspunkt für die [Messung](measured.md). Bei fehlenden Messdaten sind Pegel relativ. Der Hochtöner ist dann idealisiert. Raum, Abstrahlverhalten von Arrays, Maximalpegel, Hub und thermische Belastung sind separat zu prüfen.

Eine Weiche versorgt zwei bis vier Frequenzwege mit bis zu zehn identischen Chassis pro Gruppe und insgesamt höchstens zwölf Chassis je Box. Die Vorlage **Neu → 10 Chassis** enthält vier Bässe in 2 × 2, zwei Grundtöner, zwei Mitteltöner und zwei Hochtöner. Die erste Zahl steht für parallele Stränge, die zweite für die Chassis in Reihe pro Strang. Die Weiche wird für die daraus berechneten Gruppenlasten ausgelegt. Bei Doppelschwingspulen zuerst die wirksame Impedanz je Treiber bestimmen. Die [Platinendaten](crossover.md) beschreiben einen Prototyp. Jedes Chassis hat ein eigenes Lötaugenpaar. Die Platine verschaltet die Gruppen. Prüfe insbesondere Spulenmaße, Widerstand und Belastbarkeit.

Die 21 Sonderformen haben eine vorgegebene Anzahl und Anordnung der Treiber. Bei Wechseln zwischen verschiedenen Konstruktionen wird ein neuer Entwurf angelegt. Bei den vier geraden Hornprofilen kannst du die Kontur im laufenden Projekt wechseln. [Bandpässe](forms-bp.md) besitzen relative Pegelkurven. [Vier Hornvarianten und Transmissionline](forms-line.md) zeigen den Volumenstrom am Mund. [Offene Schallwand und H-Dipol](forms-open.md) modellieren die Auslöschung. Der asymmetrische W-Dipol hat einen Geometrieplan ohne Pegelprognose. Als Orientierung für die Auswahl diente [Lautsprechershop](https://www.lautsprechershop.de/hifi/aka_geh.htm).

## Einkauf und Fertigung

**Chassis → Bezugsquellen** exportiert den Katalog als CSV. Die Artikel einzelner Chassis stehen unter **Daten**. Die Zubehöransicht und die Stückliste zeigen die jeweiligen Händler. Im Werkstattpaket liegen `Einkauf.html` und `Bezugsquellen.csv` mit Mengen je Projekt. Die Artikellinks sind Beispiele. Für alle Positionen gibt es zusätzlich auf einzelne Anbieter eingeschränkte Google-Suchen. Erst ein Klick öffnet den externen Browser. Alte Modelle sind teils nur gebraucht erhältlich. Für die Weiche erscheinen rechnerische Sollwerte und der nächste E12-Wert mit seiner Abweichung. Artikel mit einer Abweichung bis 12 Prozent können als Vergleich erscheinen. Die Software übernimmt keinen Ersatzwert in die Weiche.

[CAD-Ausgaben](exports.md) und [Zubehör](accessories-cad.md) erläutern die Arbeitsschritte. Bei Sonderformen mit Zubehör enthält `Plattensatz.scad` die abgewickelten Einzelplatten. Schablonen, Radien, Fasen, Schraublöcher und Kabelwege vor dem Fräsen am Original prüfen.

## Bauen und prüfen

Python 3.11 oder neuer und Node.js 24 sind für den lokalen Build vorgesehen. Beim ersten Build lädt Python [occt-import-js](STEP.txt) aus dem npm-Register und prüft das Archiv per SHA-512. Die Laufzeit liegt anschließend unter `build/step`. Die Offline-Datei entsteht in `win/cm-lautsprechercad.html`.

```bash
python3 build.py
for file in test-*.cjs tests/update_test.cjs; do node "$file" || exit 1; done
```

Die Browserprüfungen in `tests` verwenden Python Playwright mit Chromium. Optional lassen sich CHROME_BIN, CM_OUTPUT und CM_NESTING setzen. Für die zusätzliche Platinenprüfung dienen `node test-crossover.cjs --drc`, `node test-multi-filter.cjs --drc` und `node test-pcb-drivers.cjs --drc` mit KiCad CLI 10.

Der [Buildablauf](.github/workflows/windows.yml) erstellt ein Windows-x64-Setup und prüft die Aktualisierung von 0.2.6 mit automatischem Neustart sowie Installation, Fensterstart und Deinstallation auf einem Windows-Runner. Bei einer Änderung von `release/version.txt` auf main veröffentlicht der Ablauf nach erfolgreichen Tests die stabile Version samt Prüfsummen. Ein manuell gestarteter Testlauf veröffentlicht nichts. Der Windows-Updater prüft Repository, Dateigröße und SHA-256 des GitHub-Artefakts. Die HTML-Datei hat keine Selbstaktualisierung.

## Hilfe und Kontakt

F1 öffnet die Hilfe auch über einem laufenden Bearbeitungsdialog. Probiere etwa „STEP Bohrung“ oder „Kammer“. **Handbuch als PDF** druckt immer die vollständige Ausgabe. Das Browserfenster nutzt beim Verlassen einer Seite den Schließdialog des jeweiligen Browsers.

[Entwickler](https://github.com/ceromihalik-dev) · [Freiwillig per PayPal unterstützen](https://www.paypal.com/donate/?hosted_button_id=Y39Q96VMSJWG2)

## Grundlagen

* [R. H. Small, Vented-Box Loudspeaker Systems](https://www.renatogiussani.it/pdf/Vented-Box-Loudspeaker-Systems-Part-1-Small-Signal-Analysis.pdf)
* [Martin J. King, Classic Transmission Line Enclosure Alignments](https://www.quarter-wave.com/TLs/TL_Alignments.pdf)
* [Quellen im Chassiskatalog](drivers.md)
