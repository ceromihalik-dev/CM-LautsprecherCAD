# PA-Subwoofer mit Bodenport

**Bauformen** bietet drei eigene Bassreflexentwürfe mit einem Kanal direkt über dem Gehäuseboden. Die waagerechte Platte über dem Kanal trägt die Schallwand. Der Port entsteht aus den zugeschnittenen Brettern. Ein zusätzlicher Ausschnitt für ein Rohr entfällt.

Die erste Vorlage orientiert sich an den öffentlichen Außenmaßen, der Bestückung und der Nennabstimmung des [JM-Sub15K v2](https://www.jobst-audioshop.de/media/products/bausaetze/m/JM-Sub15K_V2_Datenblatt_2025-10.pdf). [Jobst-Audio](https://www.jobst-audioshop.de/de/jm-sub15k-v2-subwoofer-bauplan.html) nennt Bodenport und schräge Schallwand als mögliche Varianten. Die hier verwendeten Innenmaße, Winkel, Platten und Kanallängen gehören zu eigenständigen Konstruktionen. Den Originalbauplan und die dazugehörigen DSP-Einstellungen erhältst du beim Anbieter. Seine Messkurven und Leistungsangaben gelten nur für das Original.

## Die drei Ausgangspunkte

Die Vorlagen verwenden 15 mm starke Platten und den B&C Speakers 15SW100. Die einzelne Box ist mit einem [4-Ω-Treiber](https://www.bcspeakers.com/en/products/lf-driver/15/4/15SW100) bestückt. Die Doppelbox nutzt zwei [8-Ω-Treiber](https://www.bcspeakers.com/en/products/lf-driver/15/8/15SW100) parallel an einem gemeinsamen Anschluss mit 4 Ω Nennimpedanz.

| Maß oder Modellwert | Gerade Front | Geneigte Front | Doppelbox |
| --- | ---: | ---: | ---: |
| Außen B × H × T in mm | 450 × 560 × 500 | 450 × 560 × 550 | 885 × 560 × 500 |
| Neigung ab Senkrechter | 0° | 10° | 0° |
| Rücksprung unten in mm | 35 | 35 | 35 |
| Lichter Kanal B × H in mm | 420 × 65 | 420 × 65 | 2 × (420 × 65) |
| Kanalbrett ab Vorderkante in mm | 254 | 235 | 246 |
| Freie Fläche in cm² | 273 | 273 | 546 |
| Einbauten einschließlich Treiber in Litern | 6,5 | 6,5 | 13 |
| Nettovolumen je Box in Litern | 83,48 | 87,70 | 170,24 |
| Modellabstimmung in Hz | 50,0 | 50,0 | 50,0 |

**Einbauten inkl. Treiber** enthält als Startwert 6 Liter je Treiber und beispielhaft 0,5 Liter je Treiber für weitere Bauteile. Passe den Wert an das tatsächliche Volumen von Griffen, Buchsen, zusätzlichen Verstrebungen und anderen Einbauten an. Die gezeichneten Platten, die Kanäle und die mittlere Frontstrebe der Doppelbox sind bereits abgezogen.

## Zuschnitt und Aufbau

1. Schneide beide Seiten in voller Gehäusehöhe und Tiefe zu. Boden und Deckel liegen dazwischen. Die Rückwand schließt hinten bündig zwischen den vier Außenplatten ab.
2. Richte das Kanalbrett an der unteren vorderen Gehäusekante aus. Seine Unterseite liegt genau eine Schlitzhöhe über der Oberseite des Bodens. Hinter dem Brett bleibt mindestens eine Schlitzhöhe für den Lufteintritt frei.
3. Bei der Doppelbox teilt ein mittiger, senkrechter Steg den Port über seine gesamte Länge in zwei gleich breite Luftwege. Eine zweite, 70 mm tiefe Strebe sitzt hochkant hinter der Schallwand zwischen beiden Treibern und verbindet Kanalbrett und Deckel. Die Luft hinter dieser Strebe gehört zu einer gemeinsamen Kammer.
4. Übertrage die Mittelpunkte aus dem Bohrplan auf den rechteckigen Schallwandrohling. Miss ab links oben, Blick auf die spätere Vorderseite. Fräse senkrecht zur Platte. Prüfe den Sitz am Originalteil. Für die Neigung werden anschließend zwei parallele Gehrungen benötigt.
5. Leime die Schallwand mit dem eingestellten Rücksprung auf das Kanalbrett. Dichte die Fugen ab und prüfe vor dem Schließen der Box die Erreichbarkeit von Schrauben und Anschlüssen. Bei eingebautem Gitter Platz für Flansch und vollen Membranhub einplanen.

## Was ändert die Schräge?

Bei der geneigten Front rückt die Oberkante nach hinten. Ist die lichte vertikale Höhe über dem Kanalbrett R, die Plattenstärke t und die Neigung α, ergeben sich

* zusätzlicher Rücksprung oben um R × tan(α)
* Länge der Vorderfläche gleich R / cos(α)
* Anschnitt je Ende gleich t × tan(α)
* Rohlinglänge gleich Vorderlänge plus einmal Anschnitt

Im Beispiel sind das 450 mm vertikale Höhe, 456,942 mm Vorderlänge und 459,587 mm Rohlinglänge. Die Achse liegt 231,116 mm unter der oberen Kante des **Rohlings**. Oben trägt man auf der Vorderseite 2,645 mm ab, unten auf der Rückseite ebenso viel. Die lange Vorderkante unten und die lange Hinterkante oben bleiben erhalten. Im fertigen Bauteil liegt der Mittelpunkt auf halber Höhe der sichtbaren Vorderfläche. Das DXF für CM Nesting enthält den Rohling und die Durchbrüche. Gehrungen nach dem Konturzuschnitt sägen.

## Abstimmung und Kontrolle

Für die Luftfeder berechnet die Software das tatsächliche Luftvolumen aus dem Trapez hinter der Front und dem Raum hinter dem Ende des Kanalbretts. Bei gleicher Tiefe verkleinert eine stärkere Neigung die Kammer. Das Programm berücksichtigt die Neigung beim Zuschnitt, in der Volumenbilanz und beim Prüfen des Einbauraums.

Die Helmholtz-Näherung verwendet die gesamte freie Fläche aller Kanäle und eine effektive Länge je Kanal. Zu dessen geometrischer Länge kommt als Näherung die in [Bassreflexkanäle](ports.md) beschriebene Endkorrektur für einen Kreis gleicher Fläche. Bei der Doppelbox zählt dafür die Fläche **eines** Schlitzes. Boden, Randlage, Mündungsrundung und Kopplung benachbarter Öffnungen können die reale Abstimmung verschieben.

Die Kurve zeigt den relativen Kleinsignalpegel mit den Thiele-Small-Daten des ausgewählten Chassis. Sie endet spätestens bei der geschätzten ersten halben Wellenlänge über der größten inneren Abmessung. Prüfe die Abstimmung mit einer Impedanzmessung, danach Hub, Luftgeräusche und Übergang zum Topteil am fertigen Aufbau. Prüfe zusätzliche Aussteifungen bei großen Spannweiten. Die Entwürfe enthalten keine Freigabe zum Aufhängen.

## Prüfungen

`node test-floor.cjs` vergleicht die Geometrie, das Volumen, die Abstimmung und 792 Pegelwerte in drei Grundentwürfen und 96 Varianten. `node test-floor.cjs --scad` rendert zusätzlich alle drei Grundentwürfe mit OpenSCAD und kontrolliert die geschlossenen Kanten sowie das Materialvolumen nach Bohrungen und Anschnitten.
