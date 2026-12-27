# CM LautsprecherCAD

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
