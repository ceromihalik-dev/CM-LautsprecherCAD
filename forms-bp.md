# Bandpass mit innen montiertem Tieftöner

Der Treiber sitzt auf einem waagerechten Trennboden. Seine Membran strahlt nach oben in die vordere Kammer A, sein Magnet ragt nach unten in die hintere Kammer. Der Schall gelangt über die Rohre in den Hörraum. Die Bauform vierter Ordnung hat ein Rohr in der oberen Kammer und eine geschlossene untere Kammer. Bei sechster Ordnung erhält auch die untere Kammer ein eigenes Rohr B nach außen. Beide Rohre sitzen in der Front. Diese Ausführung ist parallel abgestimmt. Eine Kopplungsöffnung zwischen den Kammern würde ein anderes Rechenmodell erfordern.

## Beispiel mit MONACOR SPH-170

Der Entwurf ist ein Ausgangspunkt für den Probeaufbau. Er verwendet 310 × 580 × 345 mm Außenmaß, 18 mm Platten und einen SPH-170 mit Fs 38 Hz, Qts 0,44 und Vas 37 l. Die obere Kammer hat 178 mm lichte Höhe, die untere 348 mm. Die Oberkante des Trennbodens liegt 196 mm unter der Gehäuseoberseite.

| Kennwert | 4. Ordnung | 6. Ordnung |
| --- | --- | --- |
| Rohr A, Innen-Ø × Gesamtlänge | 64 × 125 mm | 64 × 90 mm |
| Rohr B, Innen-Ø × Gesamtlänge | entfällt | 48 × 175 mm |
| Oben netto | 14,48 l | 14,61 l |
| Unten netto | 28,31 l | 27,98 l |
| Abstimmung A | 62,1 Hz | 69,2 Hz |
| Abstimmung B | geschlossen | 30,3 Hz |
| Modellmaximum | 71,6 Hz | 51,9 Hz |
| Bereich bis 3 dB unter dem Maximum, gerundet | 37,6 bis 101,9 Hz | 39,0 bis 101,0 Hz |

Die angenommenen Verdrängungen von 0,20 l oben und 1,15 l unten gelten nur für das Beispiel. Vor der endgültigen Abstimmung Volumen von Korb, Magnet, Anschlussfeld, Streben und weiteren Einbauten je Kammer ermitteln und ersetzen. Das Programm zieht den hineinragenden Teil des Rohrs zusätzlich ab. Längen gelten ab der äußeren Frontfläche. Die Rohre haben hier je 2 mm Wandstärke. Maßgeblich für den Plattenausschnitt ist der Außendurchmesser. Realen Sitz und etwaige Flansche vor dem Fräsen prüfen.

## Platten und Montage

* Die Front und die Rückwand überdecken die Stirnkanten aller übrigen Platten. Die beiden Seitenteile gehen über die volle Höhe. Boden, Deckel und Trennboden liegen dazwischen. Die Platte mit der Treiberöffnung ist der innere Trennboden. Die kreisrunde Öffnung liegt mittig zwischen den vier Kanten.
* Bei Draufsicht auf den einzelnen Trennboden zeigt die Gehäusefront zur Bezugsseite der Y-Bemaßung. Für die Frontplatte gilt Y ab der äußeren Oberkante. Rohr A liegt auf halber Höhe der oberen Kammer. Rohr B liegt 32 Prozent der lichten Höhe der unteren Kammer über deren Innenboden. Beide Rohre sind auf der Front horizontal zentriert.
* Für einen ersten Platztest rechnet das Programm mit 6 mm Rand je Seite am Korb, 8 mm hinter dem Magneten und mindestens 4 mm vom äußeren Rohr bis zur nächsten Plattenkante der Kammer. Diese Annahmen ersetzen die Prüfung am realen Chassis nicht. Anschlussfahnen und Polkernbelüftung können größere Abstände erfordern. Die innere Rohrmündung soll frei atmen können.
* Erst trocken montieren und Zugang zu den Schrauben prüfen. Die Trennwand muss nach dem Schließen des Gehäuses an jeder Kante abdichten. Leitungen bei jeder Durchführung abdichten. Eine abnehmbare Rückwand mit umlaufender Dichtung und Dichtung am Trennboden erleichtert spätere Wartung.
* Das OpenSCAD-Modell enthält Holz, Rohre und einen vereinfachten Platzhalter für den eingebauten Treiber. Mit `einbauten=false` bleibt der reine Holzkorpus sichtbar. Der Platzhalter liefert keine exakte Form von Korb oder Magnet. Maße zur Herstellung aus Zuschnitt und DXF übernehmen. Der Entwurf enthält keine Schrauben- oder Anschlussbohrungen.

## Berechnung

Mit Netto-Kammervolumen V in m³, Innendurchmesser D und Gesamtlänge L in Metern gilt für die bündige Mündung in der Front und das freie innere Ende näherungsweise

```text
Fb = 343 / (2π) · √(π D² / (4 V (L + 0,732 D)))
```

Der folgende Ansatz koppelt die Membranbewegung an beide Kammern. Er berücksichtigt die Luftfeder, die Masse der Luft im jeweiligen Rohr und einen Verlustpfad je belüfteter Kammer. Für s = j f/Fs, α = Vas/V, b = Fb/Fs und gemeinsame Verlustgüte Ql gelten

```text
P = s² + s b / Ql + b²
A = α s² / P        Rückwirkung der belüfteten Kammer
U = b² / P          Volumenstromanteil des Rohrs
```

Für die geschlossene Kammer gilt A = α und U = 0. Die Kräfte beider Kammern belasten die Membran. Ihre beiden Flächen bewegen die Luft mit entgegengesetztem Vorzeichen. Bei gleichem Abstand zum Hörpunkt ergibt sich daraus

```text
H = s² (U_vorn − U_hinten) / (s² + s / Qts + 1 + A_vorn + A_hinten)
```

Der dargestellte Verlauf folgt 20 log₁₀ |H| relativ zum höchsten Rasterwert aus 901 logarithmisch verteilten Frequenzen von 10 bis 500 Hz. Jeder zusammenhängende Abschnitt bis 3 dB unter diesem Maximum wird einzeln ausgewiesen. Endet ein Abschnitt an der Rastergrenze, kann er darüber hinausreichen. Bei zwei gleich abgestimmten Kammern löschen sich die idealisierten Rohrsignale vollständig aus. Die Software meldet in diesem Fall einen Konflikt.

Der relative Verlauf erlaubt keinen Rückschluss auf Maximalpegel, zulässige Verstärkerleistung oder Wirkungsgrad. Die Rechnung vernachlässigt insbesondere Schwingspuleninduktivität, nichtlinearen Hub, Strömungsgeräusche, höhere Rohr- und Kammereigenmoden, unterschiedliche Laufwege zum Hörplatz sowie Raumeinflüsse. Vor dem endgültigen Bau Impedanzgang, Rohrpegel samt Phase und den Pegel beider Rohre zusammen messen. Unteren Hubschutz und elektrischen Tiefpass nach dem realen Einsatz planen.

## Prüfung und Referenzen

`node test-forms-bp.cjs` vergleicht 3.618 relative Pegel mit einer getrennten Auswertung der Übertragungspolynome in Hz. Hinzu kommen Volumenbilanz, Rohrabstimmung, Ausschnitte, fehlerhafte Eingaben und fehlende Chassisdaten. `node test-forms-bp.cjs --scad` prüft zusätzlich beide Beispielmodelle mit OpenSCAD.

* [Strassacker, Die Schallführung und Gehäusetypen, Abschnitt Bandpass](https://www.lautsprechershop.de/hifi/aka_geh.htm)
* [Klippel, Green Speaker Design Part 1, Bild 6 und Gleichungen 32 und 33](https://www.klippel.de/fileadmin/klippel/Files/Know_How/Literature/Papers/Green%20Speaker%20Design%20Part%201.pdf#page=6)
* [The Subwoofer DIY Page, 4th and 6th Order Bandpass Systems](https://diysubwoofers.org/bnd/)
* [MONACOR SPH-170, Datenblatt](https://www.monacor.de/produkte/sph-170/?r=pdf#page=2)
