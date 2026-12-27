# CM LautsprecherCAD

## 0.2.7 · 27.12.2026

* **Gehäuse → Volumen berechnen** zeigt Brutto, Abzüge und Netto je Kammer. Ein Diagramm und die neue Volumen.csv ergänzen die Werte. Du kannst Zielwerte eingeben, den Vorschlag prüfen und die Maße in einem Schritt übernehmen oder mit Strg+Z zurücknehmen.
* **Chassisdatenblatt** vergleicht das Volumen für ein bis zehn gleiche Treiber. Geschlossene Boxen, Bassreflex, drei Bodenportvarianten und drei Trapez-Topteile erhalten bei geeigneten Daten automatische Vorschläge. Getrennte Mitteltonkammern haben eigene Ziele.
* **CAD innen** ist für alle 23 Bauformen verfügbar. Unter Zeichnung und Innenansicht folgen die Grafik und die Kennwerte. Die Kurve endet an der jeweiligen Modellgrenze. Der Zeiger zeigt Frequenz und Pegel an.
* **FRD laden** zeigt eine eigene Messkurve. Beim W-Dipol erscheinen ohne Messung die Kanalvolumina. Die offene Schallwand hat keine Gehäusekammer.
* **Handbuch und F1** erklären die Rechnung mit einem Doppelbandpass. Die bisherige Funktion zum Ändern der Tiefe bei fester Front heißt jetzt **Tiefe aus Litern**.

Prüfe die tatsächliche Verdrängung der Einbauten und die Abstimmung am Prototyp. Die Vorschläge beruhen auf Rechenmodellen.

## 0.2.6 · 27.12.2026

* **Gehäuse → Bauform** zeigt rechts die aktive Konstruktion. Alle 23 Gehäusearten stehen in einer durchsuchbaren Liste. Geschlossen und Bassreflex lassen sich im Standardprojekt wechseln. Manuell gesetzte Chassismitten bleiben erhalten. Die Größenautomatik darf bei Bedarf die Außenmaße ändern.
* **Neu** öffnet die gemeinsame Galerie. Geschlossen und Bassreflex stehen oben. Zusammen mit 21 Sonderformen und sieben Projektvorlagen gibt es 30 Einträge. Suche nach Bauart, Chassis oder Referenz, etwa „Achenbach“. Über dem CAD-Fenster bleibt **Bauformen** als Schnellzugriff erhalten.
* **Bestückung → Chassis wechseln** öffnet die Auswahl für den Haupttreiber. Bei einer PA-Kollision schlägt das Programm nach Möglichkeit passende Außenmaße vor. Übernehmen, mit bisherigen Maßen weiterarbeiten oder abbrechen. Ein übernommener Wechsel lässt sich mit Strg+Z zurücknehmen.
* **CAD innen** zeigt alle elf PA-Gehäuse drehbar mit Innenbrettern, Chassis, Rohren und Zubehör. Außenwände und beim Falthorn auch der Schallweg sind einblendbar. Einbauraum und Montageachsen liegen im CAD-Paket.
* **PA-Topteile** haben eine eigene Auswahl für CD-11Fe, CD-11Nd und CD10Nd am TD-194. Die Einbautiefe folgt dem gewählten Treiber.
* **Handbuch und F1** enthalten eine Anleitung zum Chassiswechsel am 18-Zoll-Falthorn.

Ohne ein zugeordnetes 3D-Modell zeigt die CAD-Ansicht vereinfachte Einbauhüllen. Prüfe nach einem Wechsel die tatsächliche Verdrängung, das Befestigungsbild, die Abstimmung und den Einbau am Prototyp. Die Vorschläge prüfen den verfügbaren Platz und lassen die eingetragene Verdrängung unverändert.

## 0.2.5 · 27.12.2026

* **Bauformen** bietet jetzt 21 Sonderformen mit Vorschauskizzen und Suche nach Bauart oder Chassis. „Mit Hauptchassis“ übernimmt den eigenen Tieftöner. Die übrigen Werte kommen aus der Vorlage.
* **Drei Bodenport-Subwoofer** für 15 Zoll, wahlweise mit gerader oder geneigter Front sowie als Doppelbox. Die Simulation berücksichtigt den Rücksprung der Schallwand, die Kanalteilung und die Verdrängung.
* **Gefaltetes 18-Zoll-Horn** mit RCF L18P300 nach den veröffentlichten Achenbach-Skizzen. Rückkammer, Hornweg und 16 Bretter mit Eckpunkten und Gehrungen sind im Entwurf enthalten.
* **Vier PA-Bandpässe** für 1 × 12, 1 × 21, 2 × 18 und 2 × 21 Zoll. Die Rückkammern lassen sich durch den Wert 0 beim B-Innendurchmesser schließen.
* **Drei trapezförmige PA-Topteile** für 10, 12 und 15 Zoll mit Beyma CD-11Fe am TD-194, zwei Reflexrohren, Weichenentwurf und Platine.
* **Katalog und Fertigung** mit elf weiteren Herstellerprofilen, Kollisionsprüfung für Zubehör und STEP-Konturen, Montagezeichnungen, CSV-Tabellen, OpenSCAD und CM Nesting.
* **F1 und PDF-Handbuch** mit vier neuen Kapiteln zu den PA-Entwürfen.

Die PA-Vorlagen sind eigene, veränderbare Entwürfe. Der kostenpflichtige Jobst-Bauplan und seine DSP-Daten sind nicht enthalten. Beim Doppel-21-Zoll-Bandpass kommt der 21NLW9601 zum Einsatz. Die Simulationen sind Modellrechnungen. Gehrungen am Probestück kontrollieren und den Prototyp vor dem endgültigen Bau messen.

## 0.2.4 · 27.12.2026

* **Hilfe und Handbuch** öffnet sich mit F1. Die Suche kombiniert Begriffe und markiert Treffer in 18 Kapiteln. Die PDF-Ausgabe enthält alle Kapitel und ein anklickbares Inhaltsverzeichnis.
* **Windows-Dialoge** für Updates und Beenden folgen dem hellen oder dunklen Design. Speichern und schließen, Verwerfen oder Abbrechen sind direkt wählbar. Bei einem Speicherfehler bleibt der Entwurf offen.
* **Über CM LautsprecherCAD** ist über das Herzsymbol erreichbar. Dort findest du C. Mihaliks Entwicklerprofil, das GitHub-Projekt und den PayPal-Spendenlink.
* **CAD innen → STEP im Projekt prüfen** ermittelt Einbautiefe, Flansch, Durchbruch und Befestigungslöcher aus den lokal verfügbaren STEP-Modellen. Nach deiner Prüfung gelten die übernommenen Maße für die Kollisionsprüfung, die Baupläne und die Fertigungsdaten. Du kannst einzelne Bohrungen abwählen und den Vorbohrdurchmesser einstellen.
* **Bassreflex → Öffnungsform** bietet Rund, Rechteck, Oval und abgerundeten Schlitz für Standardboxen und Mehrwege-Basskammern. Der Querschnitt geht in Abstimmung und Volumen ein. Bandpässe behalten ihre eigene Kanalauslegung.
* **CM Nesting** erhält die bestätigten Durchbrüche und Bohrungen über DXF. Das Werkstattpaket enthält je nach Entwurf Bohr- und Konturpunktlisten. Projekte mit STEP-Einbaumaßen oder neuen Kanalformen verwenden das Dateiformat 4. Versionen 1 bis 3 bleiben lesbar.

Die STEP-Auswertung nutzt Schnitte durch ein Dreiecksnetz und konvexe Hüllkonturen. Maße, Spiel und Bohrdurchmesser am Original prüfen. Taschen, Senkungen und Werkzeugkorrekturen im CAM ergänzen. Die berechnete Kanallänge ist ein Startwert für die Messung am fertigen Gehäuse.

## 0.2.3 · 27.12.2026

* **Zubehör → Fang** richtet Teile an der Mitte, auf einer Flucht oder am gegenüberliegenden Bauteil aus. Alt setzt den Fang vorübergehend aus. **Gegenüber kopieren** setzt zum Beispiel den zweiten Tragegriff auf die andere Seite. Die lokale X-Achse wird bei Bedarf gespiegelt. Die Zehn-Chassis-Vorlage hat jetzt mittige Griffschalen.
* **Bauformen** bietet zusätzlich ein Exponentialhorn, ein konisches Flächenprofil mit rechteckiger Öffnung und ein zweistufiges Horn. Zu den Entwürfen gehören Schnittzeichnungen, Wangenmaße, Gehrungen, 3D-Konstruktion und CM-Nesting-Datei. Die Kurve beschreibt den relativen Volumenstrom.
* **CAD & 3D** öffnet STEP, STP und STL direkt. ZIP-Archive mit genau einem STEP-Modell lassen sich ebenfalls laden. Die Geometrie erscheint bei Standardgehäusen und Mehrwegeboxen unter **CAD innen**.
* **3D-Modellverwaltung** ruft in der Windows-App 42 geprüfte Herstellerdateien für 34 Chassisvarianten von SB Acoustics, sieben von PURIFI und zehn Neutrik-Einbauteile ab. Die Erstinstallation der Modelle lädt im Hintergrund rund 206 MB von den drei Herstellern. Die Automatik lässt sich in der Modellverwaltung abschalten. Die Browserdatei unterstützt den lokalen Import.
* **Platine** enthält für jedes Chassis ein eigenes Lötaugenpaar. Verbindungen für Reihen- und Parallelschaltungen liegen auf der Platine. Jede Leitung nach dem neuen Verdrahtungsplan einzeln anschließen. Keine externen Brücken setzen. Frühere Platinen nur mit ihren ursprünglichen Plänen verwenden.
* **PURIFI** hat aktualisierte Montageabmessungen im Katalog. Beim WG104 enthält der Zuschnitt den Durchbruch von 81 mm. Die Stufe von 93 mm und die bündige Montage sind nach Zeichnung separat zu planen. Bestehende Projektdateien behalten ihre bisherigen Maße.

Die importierten 3D-Modelle dienen der Ansicht. Für Zuschnitt und Kollisionsprüfung gelten die eingetragenen Maße. Die Weiche ist ein Prototyp. Akustische Abstimmung, Strombelastbarkeit, konkrete Bauteile und Passung vor der Fertigung prüfen.

Windows x64 lässt sich über **Updates → Jetzt prüfen** aktualisieren. Das Setup ist nicht mit Authenticode signiert.

## 0.2.2 · 27.12.2026

* Die JBL Grand Touring GT² 8, 10 und 12 sind unter JBL GT2, GT² und GT 2.12 auffindbar. Die Profile enthalten die T/S-Daten sowie Ausschnitt und Einbautiefe. Den äußeren Korbdurchmesser vor der Fertigung messen und über **Daten → Als Kopie ändern** ergänzen.
* **CAD innen** zeigt den Einbauraum für Chassis und Zubehör, den Verlauf des Reflexrohrs und die Lage der Kammern. Mit der Maus drehen und zoomen. **Daten → CAD & 3D** öffnet die zugehörigen Unterlagen. Für 125 Modelle sind Maßzeichnungen verlinkt, für sieben weitere Modelle 3D-Downloads. Dazu kommen die drei JBL-Montageangaben.
* Eigene STL-Modelle lassen sich in der Innenansicht anzeigen. Die Zuordnung bleibt lokal. STEP-Modelle müssen dafür zuvor als STL exportiert werden.
* Das Werkstattpaket enthält bei Standardgehäusen und Mehrwegeprojekten eine 3D-Innenansicht als SVG und in der Bauanleitung, die Einbaumaße als CSV und die Einbauräume als OpenSCAD-Modell.

Die Innenansicht verwendet vereinfachte Hüllkörper für Chassis ohne zugeordnetes STL. Herstellerlinks, Einbauabmessungen und tatsächliche 3D-Dateien sind getrennt ausgewiesen. Importierte STL-Dateien ändern die Fräsdaten und die Kollisionsprüfung nicht. Die Anwendung lädt keine externen Modelle ohne Benutzereingabe.

Unter Windows lässt sich die Aktualisierung über **Updates → Jetzt prüfen** starten. Die HTML-Ausgabe ist eigenständig. Das Setup hat keine Authenticode-Signatur.

## 0.2.1 · 27.12.2026

* Drei- und Vierwegeboxen mit getrennten Kammern und automatischer passiver Frequenzweiche. Je Weg lassen sich mehrere gleiche Chassis in Reihe, parallel oder in gleich langen Strängen verbinden. Das Weichenpaket enthält einen Verdrahtungsplan für jedes Chassis.
* Unter **Schallwand** lassen sich die Reihenfolge der Chassis oder der Kammern sowie die X- und Y-Positionen ändern. Die elektrische Zuordnung bleibt erhalten.
* Unter **Zubehör** stehen sechs Einbauteile und zwei freie Ausschnittformen bereit. Teile auf die Platte ziehen, verschieben und die Maße am Original abgleichen.
* Die Bibliothek enthält 1.301 Profile von 66 Marken. Zu jedem Profil gibt es Händlersuchen. Für 312 unterschiedliche Modell- und Impedanzvarianten sind zusätzlich Artikel verlinkt.
* **Exportieren → Bezugsquellen und Einkauf** erstellt eine Liste für alle Boxen. Modellwerte und abweichende Handelswerte bleiben getrennt.
* Sieben weitere Bauformen mit eigenen Plänen und unterschiedlichen Rechenmodellen.

Das Windows-x64-Setup enthält die Aktualisierungsfunktion. Die eigenständige HTML-Datei läuft offline im Browser. Ältere Projekte lassen sich einlesen. Neue Funktionen nutzen Projektformat 3. Sicherungskopien aufbewahren. Setup ohne Authenticode-Signatur.

Die Vorschläge für Trennfrequenzen, Bauteile und Platinen dienen zur Erprobung. Vor der Fertigung die Impedanz, die einzelnen Wege, die Einbauabmessungen und die thermische Belastbarkeit prüfen.

## 0.2.0 · 27.12.2026

- Bibliothek von 163 auf 947 Datensätze und von 9 auf 64 Marken erweitert. Sortierbare Auswahl über Hersteller, Typ, Quelle, Freitext sowie T/S- und CAD-Felder.
- Datenblätter, Messungen und Archivangaben getrennt. Vergleich von Quellwerten für identische Modellbezeichnungen. CSV- und JSON-Ausgabe der gesamten Bibliothek.
- Mehrere Chassisgruppen hinzufügen, austauschen und entfernen. Hauptweg wählbar. Rückgängig und Wiederholen schließen die Maßänderungen ein.
- Automatische Größenanpassung und feste Maße zur Wahl. Prüfung von Abständen, Einbautiefe, Volumen und Reflexrohr bei geänderter Stückzahl.
- Format 2 liest bestehende .cmls-Dateien. Die Werkstattmappe listet Zusatzgruppen mit ihrer Öffnungsnummer auf. Zusätzlich enthält das Paket Chassis.csv.
- Prüfungen für gemischte Projekte, leere Bestückung, Quellenfilter, alten Projektstand, Werkstattunterlagen und CM Nesting.

## 0.1.0 · 27.12.2026

- Windows-Setup mit eigenem Projektformat, Offline-Fassung und vorbereitetem GitHub-Updatekanal.
- Vier bearbeitbare Entwürfe für HiFi, Auto, PA und Subwoofer sowie erweiterbare Chassisbibliothek mit Quellen.
- Geschlossene und Bassreflexgehäuse, einstellbare Außenmaße, inverse Volumenrechnung, Rohrlänge, Schallwandbearbeitung und Zuschnitt.
- Vergleich von Bassfrequenzgang und Gruppenlaufzeit, Hinweise zu Einbau, Abstimmung und Dämmung.
- Passive Zweiwegeweichen mit idealer Berechnung und optionaler Überlagerung importierter FRD- und ZMA-Messungen.
- Leiterplattenmuster, Stückliste, Gerber, Excellon, SPICE und KiCad.
- Native Projektübergabe an CM Nesting 0.9.10, Einzelteil-CAD, Bauplan, A4-Druck und Werkstattarchiv.
