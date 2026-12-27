# CM LautsprecherCAD 0.2.3

Deutschsprachige Planung von HiFi-, Kfz- und PA-Lautsprechern und Subwoofern. Die Anwendung läuft lokal und speichert das Projekt mit seinen Chassisdaten als `.cmls`.

[Windows-Setup und Offline-Datei](https://github.com/ceromihalik-dev/CM-LautsprecherCAD/releases/latest) · [Änderungen](CHANGELOG.md) · [Prüfungen](QA.md)

[CAD innen und STEP-Modelle](cad.md) · [Datenbank und JBL GT²](drivers.md)

## Neuerungen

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

Die zehn Sonderformen sind eigenständige Entwürfe mit fester Bestückung. [Bandpässe](forms-bp.md) besitzen relative Pegelkurven. [Vier Hornvarianten und Transmissionline](forms-line.md) zeigen den Volumenstrom am Mund. [Offene Schallwand und H-Dipol](forms-open.md) modellieren die Auslöschung. Der asymmetrische W-Dipol hat einen Geometrieplan ohne Pegelprognose. Als Orientierung für die Auswahl diente [Lautsprechershop](https://www.lautsprechershop.de/hifi/aka_geh.htm).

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

Der [Buildablauf](.github/workflows/windows.yml) erstellt ein Windows-x64-Setup und prüft die Aktualisierung von 0.2.2 mit automatischem Neustart sowie Installation, Fensterstart und Deinstallation auf einem Windows-Runner. Bei einer Änderung von `release/version.txt` auf main veröffentlicht der Ablauf nach erfolgreichen Tests die stabile Version samt Prüfsummen. Ein manuell gestarteter Testlauf veröffentlicht nichts. Der Windows-Updater prüft Repository, Dateigröße und SHA-256 des GitHub-Artefakts. Die HTML-Datei hat keine Selbstaktualisierung.

## Grundlagen

* [R. H. Small, Vented-Box Loudspeaker Systems](https://www.renatogiussani.it/pdf/Vented-Box-Loudspeaker-Systems-Part-1-Small-Signal-Analysis.pdf)
* [Martin J. King, Classic Transmission Line Enclosure Alignments](https://www.quarter-wave.com/TLs/TL_Alignments.pdf)
* [Quellen im Chassiskatalog](drivers.md)
