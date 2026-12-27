# Offene Schallwand, H-Dipol und asymmetrischer W-Dipol

Die drei Vorlagen verwenden den MONACOR SPH-220HQ mit 222 mm Außenmaß, 194 mm Ausschnitt und 88 mm Einbautiefe. Das ist ein Beispiel für die Platzplanung. Ob der Treiber den gewünschten Basspegel im Raum erreicht, hängt unter anderem von Aufstellung, Hub und Entzerrung ab.

Alle Maße gelten in Millimetern und für eine Box. Die Zeichnung links zeigt die lose Schallwand. Der Kreis mit durchgezogener Linie ist der Ausschnitt. Die gestrichelte Kontur markiert den Korb. X zählt von links, Y von oben. Im Horizontalschnitt rechts liegt die Vorderseite unten. Die Ansichten sind jeweils separat skaliert. Für den Zuschnitt die DXF-Dateien verwenden und das Lochbild der Schrauben vom Originalchassis übertragen.

## Offene Schallwand

Die Beispielplatte misst 540 × 850 × 18 mm. Bei 527 mm Achshöhe und ohne seitlichen Versatz liegt die Bohrmitte 270 mm von links und 323 mm von oben. Positive Werte verschieben das Chassis nach rechts, negative nach links. Ein kleinerer Abstand zur nächsten Kante ändert die modellierte Auslöschung.

Die freie Schallwand besteht aus einer einzigen Platte. Die Gehäusetiefe spielt keine Rolle. Standfuß, Wandhalter oder Rahmen sind separat zu planen. Für die Rückseite auch die Anschlüsse und Kabel berücksichtigen.

## H-Dipol

Boden und Deckel laufen über die volle Breite. Die Seiten sitzen dazwischen. Die Schallwand reicht von Innenwand zu Innenwand. Vorder- und Rückseite bleiben offen.

Das Beispiel hat 340 × 440 × 318 mm Außenmaß und 18 mm starke Platten. Von der vorderen Rahmenkante bis zur Vorderseite der Schallwand sind es 150 mm. Hinter der Schallwand bleiben 318 − 150 − 18 = 150 mm frei. Die Achshöhe bezieht sich auf die Unterkante des gesamten Rahmens. Die Bohrmitte der losen Schallwand liegt deshalb 202 mm unter ihrer Oberkante.

## Asymmetrischer W-Dipol

Zwei gleiche Treiber sitzen auf parallelen Innenwänden. Ihre Membranen zeigen zueinander, die Magnete nach außen. Der gemeinsame Kanal öffnet sich nach vorn, die zwei äußeren Kanäle nach hinten. Diese selbst entworfene Faltung verwendet keine fremden Bauplanmaße.

| Größe | Beispiel |
|---|---:|
| Außenmaß B × H × T | 360 × 330 × 330 mm |
| Plattenstärke | 18 mm |
| Lichte Höhe | 294 mm |
| Mittelkanal | 80 mm |
| Seitenkanal je Seite | 104 mm |
| Freie Öffnung vorne | 235,2 cm² |
| Freie Öffnung hinten je Seite | 305,76 cm² |
| Vorsprung pro Chassis einschließlich Hub | 24 mm |
| Restabstand zwischen den Membranen | 32 mm |
| Restabstand hinter jedem Magneten | 34 mm |

Der Vorsprung ist ein einstellbarer Planwert. Am Chassis von der Auflagefläche aus die am weitesten vorstehende Stelle einschließlich Sicke und maximalem Vorwärtshub ermitteln. Xmax allein erfasst die Bauhöhe vor der Schallwand nicht. Die gestrichelten Linien im Horizontalschnitt markieren die angenommenen Grenzen.

Die lichte Breite eines Außenkanals ergibt sich aus der Gesamtbreite abzüglich der vier senkrechten Plattenstärken und der Mittelkanalbreite, geteilt durch zwei. Hinter jedem Magneten bleibt die Kanalbreite plus eine Plattenstärke abzüglich der Einbautiefe. Zusätzlichen Platz für Polkernöffnung, Anschlüsse und Montagewerkzeug am Muster prüfen. Der Luftweg entlang der Magnete kann enger sein als die errechneten Öffnungen an den Stirnseiten.

Beide Membranen sollen sich gleichzeitig zur Mitte bewegen. Die Software berechnet Geometrie, Öffnungsflächen und Freigang. Für eine belastbare Abstimmung sind Messungen der Kanäle, des Frequenzgangs und der Impedanz am Prototyp nötig. Deshalb enthält diese Variante keine Frequenzkurve.

## Was die Kurve zeigt

Für die flache Schallwand und den H-Rahmen wird die Auslöschung zweier gleich lauter, gegenphasiger Punktquellen auf Achse dargestellt. Referenz ist das erste Maximum. Bei Frequenz f in Hz, Modellabstand L in mm und 343 m/s Schallgeschwindigkeit gilt

    A(f) = 20 log10(max(0,00001, |sin(π f L / 343000)|))
    f_max = 343000 / (2 L)

Der Rechenboden von −100 dB hält die CSV auch an idealen Nullstellen endlich. Bei tiefen Frequenzen fällt die Kurve um rund 6 dB pro Oktave. Sie beschreibt ausschließlich die relative Auslöschung. Membranfrequenzgang, Raum, Einbauresonanzen sowie absoluter Schalldruck bleiben offen.

Für die flache Platte dient der doppelte kürzeste Abstand der Achse zum Rand als grobe Wegnäherung. Beim H-Rahmen stehen die Ersatzquellen an den Stirnseiten. Ihr Abstand entspricht der Gehäusetiefe. Eine versetzte Schallwand verändert die realen Laufzeiten in den Kanälen. Diese Änderung bildet die Modellkurve nicht ab. Oberhalb des ersten Maximums haben die weiteren idealen Auslöschungen keine verlässliche Aussagekraft für den Bau.

Als Grundlagen dienen die [Übersicht zu Schallwand und Dipolen](https://www.lautsprechershop.de/hifi/aka_geh.htm) und das [Punktquellenmodell von Siegfried Linkwitz, Seite 12](https://www.linkwitzlab.com/AES-Chile%2709/Chile-el-mech-acoust%20filters.pdf#page=12).

## Projekt und Prüfung

Die Formkennungen heißen `open`, `dipole` und `wdipole`. Die Zahlenfelder in `p.form` heißen `axis` und `offset`, `axis` und `front` sowie `gap` und `projection`. Maße in der Projektdatei sind in Millimetern angegeben. Im OpenSCAD-Modell liegt der Ursprung vorne links unten. Die Treiber erscheinen in der Vorschau schematisch und werden beim Rendern vom Holzmodell getrennt.

`node test-forms-open.cjs` prüft Maße, Ausschnitte, Modellgrenzen und Fehlerfälle. Mit `--catalog` werden alle Katalogprofile mit vollständigen Einbaumaßen außer Hochtönern in jeder Vorlage geladen. Mit `--scad` prüft der Test die gerenderten Dreiecksnetze auf geschlossene Kanten, Außenmaße und Übereinstimmung des Materialvolumens mit der Plattenliste. Dafür muss OpenSCAD im Suchpfad liegen.
