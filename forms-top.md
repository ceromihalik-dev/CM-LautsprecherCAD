# Trapez-Topteile mit 10, 12 oder 15 Zoll

Unter **Bauformen → PA-Topteile** stehen drei eigene Bassreflexentwürfe mit zwei Wegen. Das [PA-Angebot](https://www.lautsprecher-technik.de/lautsprecher/lautsprecherbausaetze/pa-lautsprecher-104/) dient als Orientierung für die Größenklassen. Die Maße und die elektrischen Filter sind eigene Berechnungen. Wer einen konkreten Bausatz nachbauen will, braucht dessen Bauplan und Weichendaten.

## Beispielwerte je Box

Die Vorlagen starten mit einem Paar aus 15 mm Birke Multiplex. Jede Box erhält zwei Rohre mit 2 mm Wandstärke. Die letzte Spalte enthält die rechnerische Abstimmung.

| Tiefmitteltöner | B × H × T außen in mm | Hinten in mm | Innen-Ø × Länge je Rohr in mm | Einbauten ohne Rohre | Netto | Fb |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Beyma 10CMV2](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-low-mid-frequency-10CMV2.pdf) | 325 × 600 × 273 | 240 | 54 × 112 | 3,8 l | 30,61 l | 54,2 Hz |
| [Beyma 12CMV2](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-low-mid-frequency-12CMV2.pdf) | 385 × 660 × 327 | 274 | 64 × 85 | 5,3 l | 50,15 l | 53,8 Hz |
| [Beyma 15CMV2](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-low-mid-frequency-15CMV2.pdf) | 460 × 740 × 357 | 315 | 75 × 85 | 7 l | 75,17 l | 50,0 Hz |

Der [Beyma CD-11Fe](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-compression-driver-CD-11Fe.pdf), der [CD-11Nd](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-compression-driver-CD-11Nd.pdf) und der [CD10Nd](https://www.beyma.com/speakers/Fichas_Tecnicas/CD10Nd.pdf) stehen für das [TD-194](https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-horn-TD194.pdf) zur Auswahl. Die Kombinationen benötigen von der Schallwand aus 204 mm, 192 mm oder 211,4 mm. Die Vorlagen bleiben bei mindestens 1.500 Hz und 12 dB pro Oktave. Prüfe Verschraubung und Dichtung am Horn. Pro Box werden ein Treiber und ein separates Horn benötigt. Der größere Abstrahlwinkel von 90° liegt horizontal. Die quadratische Öffnung im flachen Rohling misst 177 × 177 mm. Den Flansch mit 202 × 202 mm, Befestigungspunkte und Verrundungen am realen Horn kontrollieren. Für den Anschluss hinter der Kombination aus Horn und Treiber sind mindestens 35 mm Reserve eingeplant.

## Vom Schnitt zur fertigen Box

1. Maße und Materialstärke festlegen. Je schmaler der Rücken, desto stärker laufen die Seiten aufeinander zu. Vergrößere die hintere Breite, wenn der Korb in die Seitenwände ragt. Mit gleicher Breite vorn und hinten entsteht ein rechteckiges Gehäuse.
2. Deckel und Boden an der tatsächlichen Außenkontur schneiden. Die vier Wandplatten dazwischen sind um zwei Plattendicken kürzer als das Gehäuse hoch ist.
3. Verwende die Rohmaße aus dem Zuschnitt. In **Gehrungen.csv** stehen die fertigen Kantenlängen und der Winkel aus dem rechten Schnitt. Die Schallwand ist außen breiter, die Rückwand innen. Beide Enden der einzelnen Seitenwand verlaufen parallel. Der Rohling ist um den Versatz länger als die fertige Seitenfläche. Linke und rechte Wand spiegelbildlich auslegen.
4. Übertrage die Öffnungen ab der linken oberen Ecke der Frontplatte. Die Rohre sitzen außen bündig, der Ausschnitt entspricht dem Rohraußendurchmesser. Probestücke für den Sitz anfertigen. Die Gehäusedatei zeigt den Holzkorpus und die Öffnungen. Mit übernommenen STEP-Konturen oder Zubehör liegen die bearbeiteten Rohlinge in **Plattensatz.scad**.
5. Baue die Chassis probeweise ein, ermittle die tatsächliche Verdrängung einschließlich der Weiche und korrigiere den Schätzwert. Das Programm zieht den hineinragenden Teil beider Rohre bereits separat ab.

## Rechenweg und Grenzen

Die Seitenneigung folgt aus dem Arkustangens der halben Breitenänderung geteilt durch die Gehäusetiefe. Die Wandstärke t verkleinert die lichte Breite auf jeder Seite um t geteilt durch den Kosinus dieses Winkels. Die mittlere lichte Breite mal lichte Höhe mal lichte Tiefe ergibt das Bruttovolumen. Die Abstimmung basiert auf der gemeinsamen Fläche beider Rohre und der Rohrlänge plus 0,732 Innendurchmessern als Endkorrektur. Die Nähe zu den Wänden und gegenseitige Beeinflussung können die reale Abstimmung verschieben.

Die Basskurve zeigt das Kleinsignalmodell. Die passive Weiche zweiter Ordnung startet mit 2 kHz und arbeitet mit Nennimpedanzen. Der CD-11Fe erfordert laut Hersteller mindestens 1,5 kHz bei 12 dB pro Oktave. Vor dem Platinenbau Pegel, Impedanz und akustische Flanken in der realen Schallwand messen. Ein nötiger Pegelabgleich des Hochtonzweigs gehört zur praktischen Abstimmung. Leistungsgrenzen und Richtwirkung lassen sich aus dieser Rechnung allein nicht bestimmen.

**Prüfung** mit node test-top.cjs und optional --scad. Der zweite Aufruf vergleicht auch die mit OpenSCAD erzeugten Körper mit dem berechneten Holzvolumen.
