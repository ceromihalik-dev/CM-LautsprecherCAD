# Passive Frequenzweichen für zwei, drei und vier Wege

Version 0.2.3 berechnet die Weiche, den Schaltplan, die Platine und die Stückliste aus den Trennfrequenzen, der Filterordnung und der Last je Weg. Eine Platine versorgt eine Box an einem Verstärkerkanal. Beim [Drei- und Vierwegeentwurf](multi-filter.md) schlägt die Software Trennfrequenzen vor und berücksichtigt in der akustischen Simulation die [getrennten Gehäusekammern](chambers.md).

## Chassis je Weg verschalten

Jeder Zweig versorgt eine Gruppe aus bis zu zehn gleichen Chassis. Pro Box sind insgesamt bis zu zwölf Chassis möglich. Wähle Reihe, Parallel oder bei passender Stückzahl eine Kombination. Bei „2 × 3“ liegen zwei Stränge parallel, jeder mit drei Chassis in Reihe. Sechs 8-Ω-Chassis ergeben so 12 Ω. Zwei gleiche 8-Ω-Tieftöner ergeben parallel 4 Ω und in Reihe 16 Ω. Der Schaltplan rechnet mit der gesamten Last des Zweigs. Die Verdrahtung innerhalb der Gruppen zeigt `Verdrahtung.svg`. [Messdaten](measured.md) müssen zur kompletten verschalteten Gruppe passen.

## Anschlüsse pro Chassis

J1 ist der Eingang. Für einen Tieftöner heißt der Ausgang J2. Bei vier Tieftönern hat die Platine J2A, J2B, J2C und J2D. Jeder Anschluss hat zwei Lötaugen und versorgt ein einzelnes Chassis. Die Kennung D1 bis D12 verweist auf die Öffnung in der Schallwand. Bei mehreren Chassis passen sich die Platinenmaße an. Den konkreten Entwurf in Bestueckung.svg kontrollieren.

Reihe, Parallel und gemischte Schaltungen sind durch Leiterbahnen verbunden. Eine Verbindung der einzelnen Rückleitungen würde bei einer Reihenschaltung Chassis überbrücken. Jede Leitung separat an das angegebene Lötpaar anschließen. Verdrahtung und Platinenunterlagen immer aus demselben Export verwenden.

## Zweiwegebeispiel

Die folgenden Werte, Klemmen und Platinenmaße beziehen sich auf die Zweiwegeweiche. Für drei und vier Wege gelten [eigene Schaltungen und Platinenmaße](multi-filter.md).

## Was die Kurven bedeuten

Die elektrische Auslegung rechnet mit einem idealen Verstärker, verlustfreien Bauteilen und konstanten ohmschen Lasten. Sie zeigt die Spannung je Zweig relativ zum Eingang. Beide Kurven erreichen an der Trennfrequenz −3,01 dB. Der akustische Pegel hängt zusätzlich von Wirkungsgrad, Frequenzgang, Gehäuse, akustischen Zentren, Abstrahlung und Polung ab.

| Auslegung | Tieftonzweig | Hochtonzweig | Startpolung am Hochtöner |
| --- | --- | --- | --- |
| 1. Ordnung, 6 dB/Oktave | L1 in Reihe | C2 in Reihe | Pin 1 an Plus |
| Butterworth 2. Ordnung, 12 dB/Oktave | L1 in Reihe, C1 parallel zum Tieftöner | C2 in Reihe, L2 parallel zum Hochtöner | Pin 1 an Minus |

Mit ω = 2πf und R als Widerstand des jeweiligen Zweigs gilt L = kR/ω und C = 1/(kωR). Für die erste Ordnung ist k = 1, für die zweite k = √2. Die zweite Ordnung ergibt in diesem Modell 180° elektrische Phasendifferenz. Bei identischen akustischen Zentren und Empfindlichkeiten ergibt die umgepolte ideale Summe an der Trennfrequenz +3,01 dB. Das ist eine Butterworth-Weiche. Eine akustisch flache Summenkurve muss separat entwickelt und gemessen werden.

Als Beispiel ergeben sich bei 2.400 Hz, 4 Ω im Tiefpass, 8 Ω im Hochpass und zweiter Ordnung rund 0,375 mH für L1, 11,72 µF für C1, 5,86 µF für C2 und 0,750 mH für L2. Die Eingangsimpedanz an der Trennfrequenz beträgt im Modell rund 4,82 Ω. Die niedrigste berechnete Last liegt im Raster von 601 Frequenzen zwischen 20 Hz und 20 kHz bei rund 3,99 Ω. Reale Chassis können erheblich abweichen.

## Vom Entwurf zum Muster

1. Prüfe den empfohlenen Einsatzbereich beider Chassis und die Mindesttrennung des Hochtöners bei der gewählten Flankensteilheit. Ein Filter erster Ordnung lässt viel Energie unterhalb der Trennfrequenz durch.
2. Vergleiche die Idealwerte mit lieferbaren Bauteilen. Plane Spannungsfestigkeit, Strom, Spuleninnenwiderstand und Wärmeentwicklung anhand der vorgesehenen Verstärkerleistung. Die Stückliste enthält Sollwerte und Anschlusspunkte. Herstellerartikel und Belastbarkeit hängen von der realen Bestückung ab.
3. Gleiche die Bauformen mit dem Platinenentwurf ab. Die Grundplatine mit zwei einzelnen Chassis nutzt 150 × 110 mm FR4 mit 1,6 mm Dicke, zwei Kupferlagen und 3 mm breiten Leiterbahnen unten. Oben liegen nur Lötaugen. Für Spulen stehen je 40 × 40 mm bei 50 mm Bohrabstand zur Verfügung, für bipolare Kondensatoren 27 × 21 mm bei 35 mm Bohrabstand. Die vier Montagebohrungen haben 3,2 mm Durchmesser und jeweils 5 mm Randabstand zur Mitte. Prüfe Platz, Bauhöhe und Befestigung in der Box. Richte zwei Spulenachsen möglichst senkrecht zueinander aus.
4. Öffne das Board in KiCad und prüfe reale Bauteilgrößen, Abstände und Kupferquerschnitte. Bei jeder Änderung müssen die Gerber- und Bohrdaten neu erzeugt werden. Der Schaltplan liegt als SVG vor. Die separate SPICE-Netzliste verwendet Idealbauteile. Eine automatische Synchronisierung eines KiCad-Schaltplans mit dem Board ist nicht enthalten.
5. Kontrolliere vor der Bestellung Kupferlagen, Masken, Bestückungsdruck, Kontur und beide Bohrdateien gemeinsam in einem CAM-Viewer. Die sechs Gerber-Dateien nutzen Millimeter und das Format 4.6. Die beiden Excellon-Dateien unterscheiden durchkontaktierte und mechanische Bohrungen. Alle CAM-Daten haben einen gemeinsamen Nullpunkt links unten.
6. J1.1 kommt an Verstärker-Plus, J1.2 an Minus. Je Chassis Pin 1 an den im Verdrahtungsplan angegebenen Pol anschließen, Pin 2 an den Gegenpol. Die zweite Ordnung verwendet im Hochton als Startwert invertierte Polung. Verdrahtung, Impedanz und akustische Summe bei kleiner Leistung messen.

## Programmierung und Prüfung

`Cross.calc({freq:2400, low:4, high:8, order:2})` gibt Bauteile, Zahlenwerte in SI-Einheiten, SVG-Vorschauen und 14 Textdateien zurück. `response(f)` liefert zwei elektrische dB-Werte, `impedance(f)` den Betrag der Eingangsimpedanz in Ω und `minimum` den niedrigsten Abtastwert mit Frequenz. Die SPICE-Datei betrachtet die elektrischen Ausgangsknoten vor der Polung der Chassis.

`node test-crossover.cjs` vergleicht 640 Zweigpegel mit einer unabhängigen Auswertung der Bauteilimpedanzen, prüft Eingangsimpedanzen, Stücklisten, Gerber-Verbindungen und Bohrpositionen. `node test-crossover.cjs --drc` führt zusätzlich die KiCad-Platinenprüfung aus. Beide Referenzplatinen ergaben mit KiCad CLI 10.0.8 jeweils null Regelverletzungen und null offene Verbindungen. Das bestätigt die geometrische und elektrische Verbindung der modellierten Leiterplatten. Strombelastbarkeit, reale Bauteile, Mechanik und Akustik sind noch am Muster zu prüfen. Es liegt keine Fertigungsfreigabe vor.

## Fachlicher Abgleich

- [Berechnung einer passiven Butterworth-Weiche, Teemu Jortikka, S. 42](https://www.theseus.fi/bitstream/10024/497816/2/Jortikka_Teemu.pdf#page=42)
- [Praktische Grenzen passiver Filter und Einfluss realer Lasten, Elliott Sound Products](https://www.sound-au.com/lr-passive.htm)
- [KiCad-Boardformat](https://dev-docs.kicad.org/en/file-formats/sexpr-pcb/)
- [Ucamco, Gerber-Spezifikation und Bohrdaten](https://www.ucamco.com/en/gerber/downloads)
