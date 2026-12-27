# Passive Frequenzweiche für drei und vier Wege

Pro Box benötigt der Entwurf eine passive Weiche an einem Verstärkerkanal. Jeder Weg liegt als eigener Filterzweig am gemeinsamen Eingang J1. W1 führt zum Bass. Beim Dreiwegesystem folgen Mittelton und Hochton. Beim Vierwegesystem folgen Grundton, Mittelton und Hochton. Für mehrere Chassis im selben Zweig zählt die gemeinsame Impedanz der vorgesehenen Verschaltung.

## Vom Startvorschlag zum Aufbau

1. Kontrolliere die unteren und oberen Einsatzgrenzen der konkreten Chassis, insbesondere die Mindesttrennung und zulässige Filtersteilheit des Hochtöners. Der Algorithmus startet mit 400 und 3.000 Hz bei drei Wegen oder 100, 600 und 3.000 Hz bei vier Wegen. Sofern Werte vorliegen, berücksichtigt er die Freiluftresonanz des nächsthöheren Wegs und die effektive Membranfläche des unteren Wegs. Für einen ersten Anhaltspunkt zur Bündelung setzt er die Wellenlänge gleich dem aus Sd abgeleiteten wirksamen Durchmesser. Die Vorschläge werden auf mindestens eine Oktave Abstand gebracht und auf den Arbeitsbereich des Programms begrenzt. Sie sind keine Belastbarkeitsprüfung. Bei erster Ordnung kann viel Energie unterhalb des Einsatzbereichs zum Hochtöner gelangen.
2. Trage die gewählten Frequenzen in aufsteigender Reihenfolge ein. Die Weiche erzeugt einen Tiefpass, einen oder zwei Bandpässe und einen Hochpass. An den vorgesehenen Trennfrequenzen erreichen beide beteiligten Zweige an ihren Nennwiderständen jeweils rund −3,01 dB relativ zur Eingangsspannung. Filter erster Ordnung haben 6 dB je Oktave und Flanke, Filter zweiter Ordnung 12 dB. Der Bandpass hat jeweils die doppelte gesamte Polzahl.
3. Vergleiche die akustische Summe für unterschiedliche Polungen. Bei der ersten Ordnung ist die Startpolung gleich. Bei der zweiten Ordnung wechselt sie von Zweig zu Zweig. Eine flache Summe ist damit noch nicht garantiert. Schon zwei ideale Butterworth-Zweige zweiter Ordnung können sich mit korrekter Startpolung an der Trennung auf etwa +3 dB addieren. Weitere Zweige beeinflussen diesen Wert. Phase, räumlicher Versatz, Empfindlichkeit, Kammern und die tatsächlichen Impedanzen wirken sich auf die Summe aus.
4. Miss für jede Gruppe den unbeschalteten Frequenzgang und die Impedanz im fertigen Gehäuse. Verwende für die komplette Gruppe identische Messbedingungen, eine gemeinsame Zeitreferenz, Pegelkalibrierung und Phase. Prüfe Schalldruck und Abstrahlung auf Achse und seitlich. Die Modellwerte für Pegel und Laufweg ergeben keine Bauteile zur Pegel- oder Laufzeitkorrektur.
5. Werte im Schaltplan und in der Stückliste sind berechnete Sollwerte. Prüfe konkrete Bauteile auf Lieferbarkeit, Toleranz, Baugröße, Spannungsfestigkeit, Spuleninnenwiderstand und maximalen Strom. Messe die bestückte Weiche am Prototyp mit kleiner Anregung. Kontrolliere die Mindestimpedanz des Gesamtsystems und die Lastfreigabe des Verstärkers vor dem Betrieb mit höherem Pegel.

## Rechenverfahren

Das Modell verwendet eine ideale Spannungsquelle, verlustfreie Spulen und unpolare Kondensatoren. Für die Dimensionierung gilt der Nennwiderstand R je Zweig. Mit s = jω, ω = 2πf, k = 1 bei erster und k = √2 bei zweiter Ordnung lautet die normierte Frequenzgröße p für die drei Filterarten wie folgt.

| Zweig | p | Reihenglied | Parallelglied nur bei zweiter Ordnung |
| --- | --- | --- | --- |
| Tiefpass | s / ωc | L = kR / ωc | C = 1 / (kRωc) |
| Hochpass | ωc / s | C = 1 / (kRωc) | L = kR / ωc |
| Bandpass | (s² + ωuωo) / (sB) | L = kR / B und C = B / (kRωuωo) in Reihe | C = 1 / (kRB) und L = kRB / (ωuωo) parallel |

ωc bezeichnet die Grenzkreisfrequenz. ωu und ωo sind die untere und obere Grenzkreisfrequenz des Bandpasses, B = ωo − ωu. Die Bandmitte liegt beim geometrischen Mittel. Bei Nennlast folgt H = 1 / (1 + p) für Ordnung 1 und H = 1 / (1 + √2 p + p²) für Ordnung 2. Die Schaltung entsteht durch Tiefpass-Bandpass-Transformation mit einem Serienresonanzkreis und bei zweiter Ordnung einem Parallelresonanzkreis. Die gegenseitige Belastung steckt in den Netzwerkgleichungen.

Die Auswertung berücksichtigt für jeden Zweig die Serienimpedanz Zs und die gesamte Ausgangsadmittanz Y aus Chassis und Parallelglied. Der Spannungsfaktor beträgt H = 1 / (1 + Zs Y). Die Eingangsimpedanz des Gesamtsystems beträgt 1 / Σ(H Y). Bei verfügbaren ZMA-Daten ersetzt die gemessene komplexe Last den jeweiligen Nennwiderstand, während die Bauteile unverändert bleiben. Das angegebene Impedanzminimum der elektrischen Auslegung ist der niedrigste Abtastwert bei Nennlast aus 601 logarithmisch verteilten Frequenzen von 20 Hz bis 20 kHz sowie den Trennfrequenzen und Bandmitten. Schmale Minima zwischen Stützstellen sind möglich.

## Platinenentwurf

Die folgenden Maße gelten für ein Chassis je Weg. Bei mehreren Chassis wachsen die Platine und ihre Ausgangsreihen mit der Bestückung. Für die Vorlage mit zehn Chassis hat die Platine in zweiter Ordnung 280 × 266 mm. Sie enthält ein Eingangspaar und zehn Ausgangspaare.

| Wege | Ordnung je Flanke | Platine | L/C-Bauteile | Anschlussstellen |
| --- | --- | --- | --- | --- |
| 3 | 1 | 164 × 208 mm | 4 | J1 bis J4 |
| 3 | 2 | 236 × 208 mm | 8 | J1 bis J4 |
| 4 | 1 | 164 × 266 mm | 6 | J1 bis J5 |
| 4 | 2 | 236 × 266 mm | 12 | J1 bis J5 |

Die Platine ist ein geometrisch geprüfter Entwurf. Die Einbaulage wird separat festgelegt. Prüfe den freien Innenraum einschließlich Montagehöhe, Anschlussdrähten, Verstrebungen, Magneten und Trennwänden. Eine externe Montage ist möglich. Bei innen montierter Weiche das verdrängte Volumen in der betroffenen Kammer berücksichtigen. Leitungen an Kammerdurchführungen abdichten.

* J1.1 kommt an Verstärker-Plus, J1.2 an Minus. Die Ausgangsreihen J2 bis J5 gehören jeweils zu W1 bis W4. Bei mehreren Chassis hat jedes ein eigenes Buchstabenkürzel. Pin 1 ist das obere Lötauge. Bei invertierter Polung führt er an Chassis-Minus. Alle Adern separat verlegen, keine externen Brücken setzen. Die [Anschlussanleitung](crossover.md) erläutert die Zuordnung.
* FR4 mit 1,6 mm Dicke, zwei Kupferlagen, 3 mm breite Leiterbahnen unten, oben nur Lötaugen. Kupferdicke nach Strom und zulässiger Erwärmung wählen. Durchkontaktierte Bohrungen haben 1,6 mm für Bauteile und 2 mm für Anschlussdrähte. Die vier Montagebohrungen haben 3,2 mm Durchmesser und jeweils 5 mm Randabstand zur Mitte.
* Bauraum für Spulen bis 40 × 40 mm bei 50 mm Bohrabstand. Kondensatoren bis 27 × 21 mm bei 35 mm Bohrabstand mit langer Seite parallel zur Anschlussachse. Besonders bei tiefen Trennungen können die tatsächlichen Bauteile erheblich größer sein. Das Layout dann vor der Fertigung anpassen. Richte benachbarte Spulenachsen möglichst rechtwinklig aus und fixiere alle Teile vibrationsfest.
* Die Stückliste enthält die Menge je Platine und die Gesamtmenge für alle Gehäuse. Das KiCad-Layout, die sechs Gerber- und zwei Excellon-Dateien beschreiben eine Platine. Bei Änderungen des Layouts alle Fertigungsdaten neu erzeugen. Das Schaltbild ist eine separate SVG-Datei. Gerber und Bohrdaten im CAM-Viewer deckungsgleich mit Ursprung links unten prüfen. Die SPICE-Datei betrachtet die elektrischen Ausgangsspannungen vor der Chassis-Polung.

## Tests und Quellen

`node test-multi-filter.cjs` kontrolliert 1.694 Zweigpegel, 96 unabhängige komplexe Netzlösungen aus der exportierten SPICE-Netzliste mit konstanten und komplexen Lasten sowie die Netze und Bohrpositionen in den vier Layouts. `node test-multi-filter.cjs --drc` prüft zusätzlich alle vier KiCad-Boards mit kicad-cli. Die Prüfungen ersetzen weder eine akustische Messung noch die elektrische und mechanische Abnahme eines bestückten Musters.

* [UC Berkeley, RF Circuit Design, Tiefpass-Bandpass-Transformation](https://rfic.eecs.berkeley.edu/courses/ee142/pdf/rfbook.pdf#page=77)
* [Einfluss realer Lasten bei passiven Lautsprecherweichen](https://www.sound-au.com/lr-passive.htm)
* [KiCad-Boardformat](https://dev-docs.kicad.org/en/file-formats/sexpr-pcb/)
* [Gerber-Spezifikation und Bohrdaten](https://www.ucamco.com/en/gerber/downloads)
