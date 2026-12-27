# Gefaltetes 18″-Basshorn

Öffne **Bauformen → Gefaltetes 18″-Basshorn**. Die Vorlage enthält einen RCF L18P300 mit 8 Ω, eine geneigte Treiberplatte, eine geschlossene Rückkammer und drei Umlenkbretter. Der Schall läuft unter dem Treiber nach hinten, steigt entlang der Rückwand auf und tritt nach vorn aus. Als Erstes die Seitenskizze mit **Hornschnitt.svg** vergleichen. Die gestrichelte Linie beschreibt den angenäherten Schallweg.

## Was an der Referenz überprüfbar ist

Grundlage sind Dieter Achenbachs [Horn-Subwoofer mit RCF L18P300](https://lsv-achenbach.de/plaene/plan_subhorn18.htm) und die beiden Zeichnungen [A](https://lsv-achenbach.de/images/lautsprecher/plaene/pdf/h18p300_3a.pdf) und [B](https://lsv-achenbach.de/images/lautsprecher/plaene/pdf/h18p300_3b.pdf). Die Maßketten liefern Bezugspunkte für die Kammer und die Faltung. Bei Führung 1 stehen in Zeichnung und Liste 443 beziehungsweise 444 mm. Bohrbild, Ausschnittlage und Gehrungen sind nicht vollständig bemaßt.

CM LautsprecherCAD berechnet dafür einen eigenen, abänderbaren Entwurf. Die Plattenstärke gilt senkrecht zur Brettfläche. Stoßflächen ergeben sich aus Schnittpunkten, die Maschinenrohlinge aus den äußersten Projektionen beider Brettseiten. So ergibt sich für F1 ein Rohling von 443,56 mm. Bei V3 beträgt die Länge einer fertigen Kante 273,84 mm und das Rohmaß wegen der Endschrägen 277,21 mm. Der Quersteg besteht aus zwei Teilen mit je 241 mm Breite und stößt beidseits an den Mittelsteg. Dadurch brauchen die Streben keine Überblattung.

| Maß im Startprojekt | Wert |
| --- | ---: |
| Breite × Höhe × Tiefe außen | 536 × 1.000 × 1.000 mm |
| Plattenstärke / Breite innen | 18 / 500 mm |
| Gehäuse / Teile je Gehäuse | 1 / 16 |
| Treiberplatte V4 vor dem Anschrägen | 500 × 540 mm |
| Durchbruch V4, Montage von hinten | Ø 418 mm |
| Mittelpunkt auf dem Rohling, X / Y | 250 / 251,95 mm |
| Rückkammer brutto / netto | 56,09 / 49,59 l |
| Vorkammer vor Zuschlag für Konusluft | 5,84 l |
| Kleinster Abstand Magnetrückseite zu V2 entlang der Achse | 12,04 mm |
| Freie Strecke zwischen V5 und V3 | 467,27 mm |
| Hornweg im Rechenmodell | 1,69 m |

Prüfe die tatsächliche Treiberversion anhand des [RCF-Datenblatts](https://www.rcf.it/en/products/product-detail/l18p300). Die Vorlage berücksichtigt 460 mm Flanschdurchmesser, 202 mm Gesamthöhe und einen Magneten mit 220 mm Durchmesser. In der Längsrichtung der Platte bleiben am Flansch pro Seite nur rund 3,63 mm frei. Den gebohrten Treiber zuerst ohne Leim zwischen die Kammerwände setzen und die Belüftung prüfen. Nach einem Chassiswechsel den Ausschnitt für rückseitige Montage, Bauhöhe und Verdrängung neu prüfen. Für andere Treiber rechnet die Einbauprüfung mit einer zylindrischen Hülle.

## Koordinaten und Zuschnitt

Die Außenmaße, die Plattenstärke und die Prozentwerte für die Kammerspitze und den Beginn von F1 bestimmen die Geometrie. Ein positiver Treiberversatz verschiebt das Chassis auf V4 zum Heck. In der kompakten Ausgangskammer ist der zulässige Versatz sehr klein. Bei einem Konflikt zuerst die Gehäusetiefe vergrößern. Der Wert **Verdrängung hinten** startet bei 6,5 l. Zusätzliche Einbauten und die Luft im Konus nach dem Ausmessen ergänzen.

* **Brettecken.csv** bezieht sich auf den Zusammenbau. Der Nullpunkt liegt außen vorn links unten. X zeigt nach rechts, Y nach hinten, Z nach oben. Übertrage die Punkte 1 bis 4 im Seitenschnitt. Die zwei X-Werte zeigen den Bereich jedes Brettes quer durch die Box.
* **Faltbretter.csv** enthält die Bezugskante von Punkt 1 nach 2 und die maximale Rohlinglänge. Die gegenüberliegende Kante verläuft von Punkt 4 nach 3. Winkelangaben beziehen sich auf einen rechtwinkligen Schnitt. Bei positivem Anfangswinkel liegt Punkt 4 gegenüber Punkt 1 in Richtung Punkt 2 versetzt. Am Ende gilt dieselbe Richtung für Punkt 3 gegenüber Punkt 2. Einen negativen Wert jeweils in Gegenrichtung übertragen. Die Einstellung der konkreten Maschine anhand eines Probestücks überprüfen. Einzelne Schrägen überschreiten 45°.
* **DXF**, **SVG** und **CM Nesting** verwenden die flachen Rohlinge. M1 ist mit seiner unteren Schrägkontur enthalten. Die Gehrungen in der Plattendicke entstehen beim zweiten Arbeitsgang. V4 mit der Kammerseite nach oben auslegen, Heckende oben. X des Ausschnitts ab linker und Y ab oberer Kante des Rohlings messen.
* Für Zubehör gilt der Nullpunkt oben links auf der ausgewählten Platte. Auf der linken Seite liegt die Front rechts, auf der rechten Seite links. Die Rückwand von außen betrachten. Bei Boden und Deckel liegt die Front oben, der Boden wird von innen betrachtet.
* **Gehaeuse.scad** zeigt die montierten Platten einschließlich Gehrungen und Durchbruch. Bei übernommenen STEP-Konturen oder Zubehör nutzt der Werkstattexport die abgewickelten Rohlinge in **Plattensatz.scad**.

Eine Seitenwand als abgedichteten Servicezugang planen. Beim Trockenaufbau prüfen, ob der Treiber seitlich montiert werden kann. Befestigung, Kabeldurchführung, Dichtungen und Verschluss vor dem Zusammenbau festlegen. Kein Einbauteil darf ungewollt die Rückkammer mit dem Hornkanal verbinden.

## Akustisches Modell

Neun Querschnitte führen vom Hals am Anfang von F1 bis zum versteiften Mund. Die Mittelpunkte bestimmen die Weglängen. Die Flächen zwischen den Stationen ändern sich linear. Je Abschnitt höchstens 16 mm lange Leitungsstücke mit konstantem Querschnitt verwenden eine komplexe Übertragungsmatrix für Druck und Volumenstrom. Der Wert **Leitungsdämpfung** ist die angenommene Pegelabnahme je Meter.

Am Mund dient ein flächengleicher Kreisstrahler in unendlicher Schallwand als Ersatzlast. Die Vorkammer liegt akustisch parallel zum Halseingang. Ihr Volumen umfasst den Keil vor F1, den Durchbruch in V4 und den einstellbaren Zuschlag für den Konus. Die Rückkammer wirkt als zusätzliche Luftfeder. Fs, Qts und Vas bestimmen die Anregung des Treibers. Fehlen diese Daten, bleiben Geometrie und Platten berechenbar.

Die Kurve bezieht sich auf den freien Treiber bei seiner Resonanzfrequenz mit derselben Anregung. Der Nullpunkt ist kein absoluter Schalldruck. Der rechteckige Mund, die verteilt einspeisende Membran, Reflexionen an den Umlenkungen, Gehäuseleckagen, Boden und weitere Hörner wirken in der Praxis anders als im eindimensionalen Modell. Im Startprojekt endet die Darstellung bei rund 178 Hz als vorsichtiger Abschätzung der ersten Querresonanz. Die Kurve ist eine Entwurfshilfe. Vor einer DSP-Abstimmung das aufgebaute System messen.

Zum Rechenansatz siehe [Martin J. King zur Mundimpedanz](https://www.quarter-wave.com/Horns/Mouth_Impedance.pdf) und [Bjørn Kolbrek zum Ersatzschaltbild von Treiber und Kammern](https://kolbrek.hornspeakersystems.info/index.php/horns/horn-loudspeaker-simulation-part-2-adding-a-driver).

## Prüfung

`node test-fold.cjs` prüft die Lage der Kammer, die tatsächlichen Dicken und Endwinkel der Schrägbretter, Pegelwerte, Maßänderungen, Kollisionsmeldungen, Projektdatei und Fertigungsexport. Mit einem Ordner als Argument schreibt der Test die Beispieldaten zur weiteren Kontrolle. Die Prüfung umfasst keine mechanische Passprobe oder akustische Messung.
