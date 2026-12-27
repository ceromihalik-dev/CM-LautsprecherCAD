# Weiche mit FRD- und ZMA-Messungen prüfen

Version 0.2.3 benötigt pro Weg zwei Messkurven. Für zwei Wege sind das vier Dateien, für drei Wege sechs und für vier Wege acht. Die FRD-Datei enthält den akustischen Pegel in dB und die akustische Phase in Grad. Die ZMA-Datei enthält den Betrag der Eingangsimpedanz in Ohm und deren Phase in Grad. Die Frequenz in Hz steht jeweils in der ersten Spalte.

Bei zwei Wegen verwendet das Programm folgende Kürzel.

| Messung | Kürzel | Spalten |
| --- | --- | --- |
| Tieftonzweig akustisch | lf | Hz, dB, Grad |
| Tieftonzweig elektrisch | lt | Hz, Ω, Grad |
| Hochtonzweig akustisch | hf | Hz, dB, Grad |
| Hochtonzweig elektrisch | ht | Hz, Ω, Grad |

Bei drei und vier Wegen wählst du **FRD / ZMA je Weg**. Die Reihenfolge beginnt mit Bass, gefolgt von Grundton bei vier Wegen, dann Mittelton und Hochton. Die Messreihen bleiben in der Sitzung. Sichere die Originaldateien getrennt vom Projekt.

## Vorbereitung

1. Miss jeden kompletten Zweig mit den vorgesehenen Chassis und deren endgültiger Reihen- oder Parallelschaltung im fertigen Gehäuse. Die geplante Weiche wird erst im Programm hinzugerechnet. Ein bereits enthaltenes Filter würde doppelt wirken.
2. Verwende für alle akustischen Messungen denselben Mikrofonstandort, die gleiche Bezugsanregung, dieselbe Skalierung und eine gemeinsame Zeitreferenz. Erhalte den relativen Laufzeitunterschied zwischen den Wegen. Prüfe den sicheren Messbereich des Hochtöners und berücksichtige gegebenenfalls den Einfluss einer Schutzbeschaltung.
3. Miss die Impedanz jedes Zweigs einschließlich seiner tatsächlichen internen Verschaltung. Messeingang und Anschlusspolung müssen zu den Akustikdaten passen. Bei zwei Wegen gilt die Umpolung des Hochtons im Messvergleich nur für die Vorschau. Bei drei oder vier Wegen stellst du die Polung für jeden Weg im Entwurf ein.
4. Setze bei drei und vier Wegen Pegelkorrektur und Versatz zunächst auf null. Beide wirken zusätzlich zu den Messwerten. Ein bereits gemessener Laufzeitunterschied würde sonst doppelt eingehen.
5. Vergleiche beide Polungen und achte besonders auf Einbrüche oder Überhöhungen im Übergangsbereich. Kontrolliere das Impedanzminimum. Vergleiche den berechneten Verlauf abschließend mit dem aufgebauten Lautsprecher.

## Textformat

Ein synthetisches FRD-Beispiel mit drei Stützstellen

```text
* Hz    dB    Grad
500    86.4   172
1000   87.1  -175
2000   86.8  -132
```

Der Import akzeptiert 2 bis 15.000 Datenzeilen je Kurve. Die Frequenzen müssen positiv und streng aufsteigend sein. Als Trennzeichen funktionieren Leerraum, Tabulatoren, Semikolon oder Komma. Bei Dezimalkommas nutze Leerraum, Tabulatoren oder Semikolon als Spaltentrenner. Kommentarzeilen können mit *, #, //, ! oder einem Semikolon beginnen. Fehlende Phasenwerte werden abgewiesen. Eine erfundene Nullphase kann die Summenkurve erheblich verfälschen.

## Berechnung und Grenzen

| Wege | Logarithmische Stützstellen | Ausgewerteter Frequenzbereich |
| --- | ---: | --- |
| 2 | 601 | Gemeinsamer Bereich aller vier Kurven |
| 3 oder 4 | 721 | Gemeinsamer Bereich aller Kurven innerhalb von 10 Hz bis 20 kHz. Alle Trennfrequenzen müssen darin liegen. |

Zwischen den Stützstellen werden dB, Ohm und Phasenwinkel linear über dem Logarithmus der Frequenz interpoliert. Für Phasen im Bereich ±180° oder 0 bis 360° gilt der kürzere Winkelweg. Liegen Werte außerhalb beider Bereiche, interpretiert die Software die Kurve als entfaltete Phase. Ein zu großer Abstand der Stützstellen kann Phasenänderungen von mehr als 180° verschleiern.

Für jeden Weg setzt die Software die gemessene komplexe Impedanz der Gruppe in das [Filternetzwerk](multi-filter.md) ein. Aus der Serienimpedanz Zs und der Admittanz Y von Gruppe und Parallelglied folgt der Spannungsteiler H = 1/(1 + Zs·Y). Die Software multipliziert jeden komplexen Schalldruck mit seinem H und berücksichtigt die Polung bei der Addition. Die Eingangsimpedanz ergibt sich aus dem Kehrwert der Summe aller H·Y. Die untere Anzeigegrenze bei Auslöschung liegt bei −300 dB für zwei Wege und −160 dB für drei oder vier Wege.

Die Pegel behalten den Bezug der importierten FRD-Dateien. Kalibrierte Absolutpegel sind nur mit kalibrierten Ausgangsmessungen möglich. Das Modell nimmt eine ideale Spannungsquelle und ideale Spulen und Kondensatoren an. Verluste, Toleranzen, Erwärmung und Verzerrungen sind separat zu prüfen. Das Raster kann schmale Einbrüche oder Impedanzminima übersehen. Es gibt keine Extrapolation außerhalb des gemeinsamen Messbereichs.

## Prüfung des Moduls

`node test-measured.cjs` prüft synthetische Messdaten, Dateiformate und ungültige Eingaben. Für beide Filterordnungen vergleicht der Test die Ergebnisse an ohmschen Lasten mit der idealen Weichenrechnung. Weitere Fälle prüfen komplexe Lasten, Phasensprünge, Polung, vollständige Auslöschung und unterschiedliche Frequenzbereiche. `node test-multi.cjs` ergänzt Drei- und Vierwegefälle mit Pegel, Versatz und Polung. An realen Lautsprechern steht der Messvergleich noch aus.
