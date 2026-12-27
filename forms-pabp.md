# PA-Bandpässe mit einem oder zwei Tieftönern

Die vier Vorlagen sind eigene, veränderbare Entwürfe. Der [PA-Katalog](https://www.lautsprecher-technik.de/lautsprecher/lautsprecherbausaetze/pa-lautsprecher-104/) gab die Größenklassen vor. Die Gehäusemaße, Rohrgruppen und die berechneten Kurven gehören zu den CAD-Vorlagen. Aus ihnen lassen sich keine Messwerte oder DSP-Einstellungen der Bausätze ableiten.

## Startwerte je Gehäuse

| Vorlage | Chassis von 18Sound | B × H × T in mm | Kammer A netto / Abstimmung | Je Kammer B netto / Abstimmung | Berechneter Bereich bis −3 dB |
|---|---|---|---|---|---|
| 1 × 12″ | 12LW1400 | 536 × 398 × 448 | 18,53 l / 88,0 Hz | 41,75 l / 42,0 Hz | 47,8 bis 118,7 Hz |
| 1 × 21″ | 21LW1400 | 800 × 650 × 732 | 74,92 l / 78,0 Hz | 206,86 l / 33,3 Hz | 40,6 bis 105,9 Hz |
| 2 × 18″ | 18NLW9601 | 1.120 × 560 × 680 | 66,90 l / 80,3 Hz | 116,94 l / 36,5 Hz | 37,9 bis 111,6 Hz |
| 2 × 21″ | 21NLW9601 | 1.260 × 660 × 745 | 98,26 l / 75,5 Hz | 180,43 l / 34,1 Hz | 35,2 bis 105,9 Hz |

Die Chassis haben je 8 Ω Nennimpedanz. Beim Doppelbandpass ergeben zwei parallel angeschlossene Chassis nominell 4 Ω. Beide Membranen zeigen zur Mitte und bewegen sich bei gleicher Polarität gleichzeitig in die gemeinsame Kammer A. Jede Magnetseite hat ihre eigene Kammer B. Beim Einzelbandpass liegt A links und B rechts. Alle Rohre münden in der Front.

Die Konstruktion startet mit 18 mm Plattenstärke und 3 mm Rohrwand. Die Rohrmaße in der Tabelle sind Anzahl × Innendurchmesser × Gesamtlänge. Für den Ausschnitt in der Front zählt der Außendurchmesser. Vor der Fertigung die tatsächlich lieferbaren Rohrmaße und die Passung am Probestück prüfen.

| Vorlage | Lichte Breite A / je B in mm | Rohre A in mm | Rohre je B in mm | Verdrängung ohne Rohre A / je B |
|---|---|---|---|---|
| 1 × 12″ | 164 / 318 | 2 × 105 × 283 | 1 × 107 × 285 | 0,8 / 3 l |
| 1 × 21″ | 208 / 538 | 3 × 149 × 233 | 2 × 151 × 355 | 1,8 / 10 l |
| 2 × 18″ | 240 / 404 | 3 × 141 × 220 | 2 × 127 × 392 | 3,8 / 9 l |
| 2 × 21″ | 260 / 464 | 3 × 162 × 210 | 2 × 149 × 385 | 4 / 11 l |

## Entwurf anpassen

1. Die passende Vorlage wählen. Beim Wechsel auf einen anderen Treiber zuerst Ausschnitt, Flansch, Einbautiefe, Hub und Thiele-Small-Parameter prüfen. In die Ausgangsgeometrie passen rechnerisch auch der 18Sound 12NLW9300 für 1 × 12″, der B&C 18SW100 für 2 × 18″ und der B&C 21SW115 für die beiden 21″-Varianten, jeweils in 8 Ω. Für diese Kombinationen die Abstimmung neu auslegen.
2. Außenmaße und lichte Breite von A einstellen. Der verbleibende Innenraum abzüglich der Treiberwände verteilt sich gleichmäßig auf die Kammern B. Eine breitere Kammer A verkleinert bei gleicher Außenbreite jede Kammer B.
3. Das verdrängte Volumen von Magnet, Korb, Streben und Zubehör nach Kammern getrennt schätzen oder messen. Die Vorgaben sind Schätzwerte. Rohre zieht das Programm selbst ab.
4. Über Länge und Durchmesser der Rohre die Abstimmungen ändern. Für einen Bandpass 4. Ordnung den Innen-Ø von B auf 0 setzen. Damit entfallen alle B-Rohre und ihre Ausschnitte. Mit Rohren auf beiden Seiten entsteht ein parallel abgestimmter Bandpass 6. Ordnung.
5. Bei sehr ähnlichen Abstimmungen können sich die beiden Schallanteile stark auslöschen. Die Rohrgruppen am Prototyp getrennt im Nahfeld messen, dann ihre Summe und den Impedanzverlauf prüfen. Die Längen erst danach endgültig festlegen.

## Montage und Zugang

Front und Rückwand decken die gesamte Gehäusefläche ab. Boden und abnehmbarer Deckel liegen zwischen den Seiten. Die Innenwände reichen vom Boden bis zum Deckel und von der Front bis zur Rückwand. Die Zeichnung markiert die Lage jeder Treiberwand. Das angegebene Maß läuft von der linken Außenkante bis zur linken Plattenkante.

1. Boden, Seiten und Rückwand verbinden. Befestigungspunkte für lösbare Treiberwände, Front und Deckel vorsehen. Besonders bei großen Platten die Versteifung und Verschraubung separat auslegen. Schrauben, Gewindeeinsätze, Dichtungen, Streben und Kabeldurchführungen anhand der gewählten Teile ergänzen.
2. Chassis außerhalb des Gehäuses mittig auf den Treiberwänden montieren. Die kompletten Baugruppen bei offener Front von oben einsetzen. Steckbare Leitungen mit ausreichend Spiel für die Demontage vorsehen. Alle Fugen und Durchführungen zwischen den Kammern luftdicht ausführen.
3. Die Rohre außen bündig in der Front befestigen. Deckel und Front umlaufend sowie an den Treiberwänden abdichten und verschrauben. Dämpfung an den Wänden fixieren und die Polkernbohrungen und Rohre freihalten.
4. Zur Wartung zuerst die Front samt Rohren und den Deckel abnehmen. Leitungen lösen und die jeweilige Treiberwand samt Chassis nach oben herausheben. Die Zugangswege beim Platzieren zusätzlicher Einbauten freihalten.

Die Zuschnittliste umfasst sieben Holzplatten beim Einzelbandpass und acht beim Doppelbandpass. Die mittigen Chassisausschnitte sitzen in den Treiberwänden. Die Front erhält die Ausschnitte für die Rohrgruppen. Bei einem ausgewerteten STEP-Bohrbild kommen die Befestigungsbohrungen auf die Treiberwände. Für das zweite Chassis die gegenüberliegende Treiberwand mit der Montagefläche nach innen wenden.

In OpenSCAD zeigt F5 bei `Gehaeuse.scad` zusätzlich schematische Treiber und Rohre. F6 erzeugt den bearbeiteten Holzkorpus. Bei Zubehör oder STEP-Konturen liefert der Export `Plattensatz.scad` mit einzeln angeordneten Platten. Die Geometrieprüfung verwendet umhüllende Quader für Treiber und Rohre. Reale Schraubpunkte, Werkzeugzugang, Belastbarkeit der Platten und Freiräume für die Montage am Muster prüfen.

## Rechenverfahren und Grenzen

Für jede Kammer gilt das lichte Quadermaß abzüglich der eingegebenen Verdrängung und des Rohrvolumens innerhalb des Gehäuses. Bei K Rohren mit Innendurchmesser d, Länge L und Nettovolumen V gilt in SI-Einheiten näherungsweise

`Fb = 343 / (2π) · √(K · πd² / (4 · V · (L + 0,732d)))`.

Die Korrektur der wirksamen Länge gilt näherungsweise für jedes einzelne gerade Rohr. Nahe Wände, benachbarte Rohre und Verrundungen können die tatsächliche Abstimmung verschieben.

Die Simulation setzt identische, gleichphasig angesteuerte Chassis und symmetrische Kammern B voraus. Sie summiert die Schallanteile der beiden Rohrgruppen mit ihrer Phase. Für `x = j f/Fs` und `h = Fb/Fs` verwendet jede belüftete Kammer die Funktionen `P = x² + x h/Ql + h²`, `H = x²/P` und `G = h²/P`. Für eine geschlossene Kammer gelten `H = 1` und `G = 0`. Bei N Chassis ergibt sich der relative Schalldruck aus dem Betrag von

`x² (G_A − G_B) / (1 + x/Qts + x² + N Vas H_A/V_A + Vas H_B/V_B)`.

Nur A wird von allen Membranen gemeinsam angeregt. Das Volumen V_B bezieht sich auf ein Chassis. Die Kurve ist auf das Maximum von 1.201 logarithmischen Stützstellen zwischen 10 und 500 Hz bezogen. Der jeweilige Bereich bis −3 dB ergibt sich aus diesem Raster bei Ql = 7 für die Startwerte. Das Kleinsignalmodell liefert keine Aussage zu absolutem Schalldruck, Luftgeschwindigkeit, thermischer Belastung oder maximalem Membranhub. Vor dem PA-Einsatz Messungen und Belastungstests durchführen.

## Quellen zur Einordnung

- Die Produktseiten für [1 × 12″](https://www.lautsprecher-technik.de/18Sound-12--Bandpass-Subwoofer.html), [1 × 21″](https://www.lautsprecher-technik.de/18Sound-21--Bandpass-Subwoofer-Kit.html) und [2 × 18″](https://www.lautsprecher-technik.de/18Sound-Doppel-18--Bandpass-Subwoofer.html) geben die Chassis der jeweiligen Bausätze an.
- Beim [2 × 21″-Bausatz](https://www.lautsprecher-technik.de/18Sound-Doppel-21--Bandpass-Subwoofer.html) nennt der Händler den 21NLW9600. Die CAD-Vorlage verwendet bewusst den 21NLW9601 mit dessen eigenen Daten.
- [Eighteen Sound, Application Note 6](https://www.lautsprecher-technik.de/images/18Sound_kit21.pdf) erläutert das Prinzip eines 21″-Doppelreflexbandpasses.
