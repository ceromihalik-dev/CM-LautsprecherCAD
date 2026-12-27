# Gehäuse mit getrennten Kammern

Die Dreiwegebox hat zwei Trennböden, die Vierwegebox drei. Alle Böden sitzen zwischen den Seitenwänden und reichen von der Innenseite der Front bis zur Innenseite der Rückwand. Die Stärke entspricht dem übrigen Gehäuse. In der Vorlage sitzt unten der Bass und oben der Hochtöner. Bei vier Wegen liegt die Grundtonkammer zunächst direkt über dem Bass und die Mitteltonkammer darüber. Unter Schallwand verschiebst du die Kammern als Einheit und ordnest so alle Wege räumlich frei an. Die elektrische Zuordnung zur Weiche bleibt bestehen.

## Kammern einstellen

1. Stelle Breite, Höhe, Tiefe und Plattenstärke des gesamten Gehäuses in Millimetern ein.
2. Gib für die Kammern außer dem Bass jeweils die **lichte Innenhöhe** an. Eine Änderung verschiebt die Trennböden. Was von der Innenhöhe nach Abzug aller übrigen Kammern und der Trennböden übrig bleibt, ist die lichte Höhe der Basskammer.
3. Erfasse die Verdrängung von Chassis, Verstrebungen, Anschlussfeld und Weichenbauteilen in Litern **getrennt nach Kammer**. Das Feld „Einbauten“ im Gehäuseabschnitt gilt für die Basskammer. Die Werte der Vorlagen sind Schätzungen. Das Programm zieht Platten und Rohr automatisch ab.
4. Überprüfe die Mittelpunkte der Öffnungen auf der Schallwand. Ein Loch muss in die richtige Kammer führen. Die Anwendung sperrt den Gehäuseexport, wenn ein Ausschnitt über einem Trennboden oder in einer anderen Kammer liegt. Für die automatischen Positionen stehen gleichartige Chassis bevorzugt übereinander. Bei Bedarf werden sie in mehrere Spalten verteilt.
5. In der Kammeransicht und in `Trennboeden.csv` stehen die Oberkanten der Trennböden. Miss immer von der oberen Außenkante der Box. Das vermeidet aufaddierte Messfehler.

Mit der Größenautomatik darf das Gehäuse wachsen. Für mehrere gleiche Haupttreiber wird das bisherige Bassvolumen pro Treiber als Ziel übernommen. Die Verdrängung der Einbauten muss bei geänderter Stückzahl selbst korrigiert werden. Wenn die Einbautiefe, der Platz für die Körbe oder das Reflexrohr die Anpassung einschränken, zählt das tatsächlich angezeigte Nettovolumen. Die inverse Tiefenberechnung für ein Zielvolumen bezieht sich ebenfalls auf die Basskammer. Eine andere Tiefe verändert **alle** Kammervolumen.

## Volumen und Simulation

Für eine Kammer mit der lichten Höhe h ergibt sich das Bruttovolumen in Litern aus (Außenbreite − 2 × Plattenstärke) × (Außentiefe − 2 × Plattenstärke) × h / 1.000.000. Alle Längen stehen in Millimetern. Das Nettovolumen ist das Bruttovolumen abzüglich der Einbauten und des eventuellen Rohranteils im Innenraum.

Nur die Basskammer kann ein Reflexrohr besitzen. Sie kann auch geschlossen ausgeführt werden. Für Grund- und Mittelton gilt ein geschlossenes Gehäuse mit dem jeweiligen Nettovolumen. Bei n identischen Treibern in einer Kammer gilt für die Gehäuseresonanz Fc = Fs × √(1 + n × Vas / Vnetto). Die Güte Qtc ergibt sich aus Qts mit demselben Faktor. Getrennte Daten für die einzelnen Zweige verhindern, dass beispielsweise das Luftvolumen des Mitteltöners in die Rohrlänge des Basses einfließt.

Das Modell setzt einen Hochtöner mit geschlossener Rückseite voraus. Der abgetrennte Raum dafür wird in Volumen und Zuschnitt berücksichtigt. Für den Hochtöner verwendet das vereinfachte akustische Modell einen idealen Verlauf im Arbeitsbereich. Für reale Pegel und Phasen je Weg gemeinsame Messungen am aufgebauten Gehäuse importieren. Ein Mitteltöner mit eigener geschlossener Rückkappe sieht das äußere Luftvolumen ebenfalls nicht. Bei solchen Treibern die Messdaten statt einer T/S-Hochrechnung verwenden.

## Fertigung

- Das Werkstattpaket enthält `Trennboden.dxf`, `Trennboden.svg` und die Positionsliste `Trennboeden.csv`. Die Mengen in `Zuschnitt.csv` und `Projekt.cmnest` umfassen alle Boxen. Pro Paar sind es 16 Plattenteile für drei Wege und 18 für vier Wege. Das 3D-Modell in STL und OpenSCAD enthält dieselben Zwischenböden.
- Markiere alle Außenkanten und die Oberseite der Front. Setze das Gehäuse vor dem Verleimen trocken zusammen. Prüfe Körbe, Magnete, Anschlüsse, Weichenbefestigung und die Lüftung hinter den Chassis. Die Positionsprüfung berücksichtigt die runden Durchbrüche, die Frontumrisse und die Einbautiefen. Sie erkennt keine Kollisionen einzelner Polklemmen oder Kabel hinter der Front.
- Lege die Leitungen vor dem Schließen des Gehäuses ein. Verleime jede Fuge der Trennböden umlaufend luftdicht. Dichte die Kabeldurchführungen ab. Halte die Rohrenden frei und kontrolliere jede Kammer einzeln auf Undichtigkeiten.

## Kontrollrechnung

Bei der dreigeteilten Prüfbox mit Außenmaßen 300 × 900 × 340 mm und 20 mm Plattenstärke liegen die Oberkanten der Trennböden 140 und 330 mm unter der Gehäuseoberseite. Die lichten Höhen betragen von oben nach unten 120, 170 und 530 mm. Die drei Bruttovolumen betragen 9,36, 13,26 und 41,34 l. Nach Abzug von 0,15, 0,40 und 1,60 l Einbauten bleiben bei geschlossenem Bass 9,21, 12,86 und 39,74 l.

`node test-chambers.cjs` prüft Geometrie, Volumenbilanz, Kammerresonanzen, Rohrabstimmung, inverse Tiefenrechnung, Lage der Öffnungen, Ausgabedateien, STL-Kanten und Materialvolumen. Mit einem zusätzlichen Verzeichnispfad schreibt der Test die beiden synthetischen Prüfbeispiele nach `drei` und `vier`.
