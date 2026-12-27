# Transmissionline und vier Hornprofile

Diese Bauformen führen den Schall eines einzelnen Treibers durch einen Kanal. Alle fünf Vorlagen verwenden den MONACOR SPH-170. Vor dem Zuschnitt am vorhandenen Exemplar prüfen, ob der Korb in die Öffnung passt und ob die Anschlüsse und die Polkernbohrung frei bleiben.

## Einmal gefaltete Transmissionline

In der Seitenansicht liegt der Treiber links. Die Rückseite der Membran regt den vorderen Kanal an. Das Leitbrett reicht vom Deckel bis zur unteren Umlenkung. Der Schall läuft unter dem Brett hindurch und im hinteren Kanal zum offenen Schlitz über der Rückwand. Die äußere Tiefe setzt sich aus drei Plattenstärken und den beiden lichten Kanaltiefen zusammen.

Für die Vorlage ergeben sich bei 265 × 1.090 × 318 mm Außenmaß und 18 mm Plattenstärke zwei 132 mm tiefe Kanäle. Die Mündung und der untere Durchlass sind ebenfalls 132 mm hoch. Das ergibt auf der gesamten Mittellinie einen Querschnitt von 302,28 cm². Die Treibermitte liegt 155 mm unter der Innenseite des Deckels und damit 173 mm unter der äußeren Oberkante.

Die Mittellinie beginnt am geschlossenen oberen Ende. Sie läuft bis zur halben Höhe der Umlenkung, waagerecht bis zur Mitte des hinteren Kanals, hinauf bis zur Mitte des Schlitzes und durch die Rückwand nach außen. Im Beispiel beträgt die Länge 2,144 m. Bei 343 m/s liegen die idealen Viertelwellenresonanzen einer gleichförmigen Leitung bei rund 40, 120 und 200 Hz. Schallgeschwindigkeit, Bedämpfung, Treiberposition, Mündungsbedingungen und die Querschnitte beeinflussen den tatsächlichen Verlauf.

Die lose Front wird zwischen Seiten, Deckel und Boden eingesetzt. Der Nullpunkt der Fräszeichnung ist die Ecke der einzelnen Platte. Die Mündung entsteht durch die verkürzte Rückwand. Es ist kein zusätzlicher Schlitz auszufräsen. Die Dämpfung in dB/m ist ein Modellparameter. Aus ihr folgt keine bestimmte Menge Dämmstoff.

## Gerades Horn

Das Horn erweitert sich bei gleichbleibender Innenhöhe in der Breite. Die Draufsicht zeigt den Mund links und die geschlossene Rückkammer rechts. Die Treiberplatte sitzt hinter beiden Hornwangen. Der Treiber wird von der Rückkammer aus eingebaut. Vorher Rückmontage und Membranfreiheit prüfen. Eine abnehmbare, abgedichtete Rückwand erlaubt später den Zugriff.

Die Vorlage misst 590 × 268 × 840 mm mit 18 mm starken Platten. Es ergeben sich 654 mm Hornlänge und eine lichte Höhe von 232 mm. Die Breite wächst von 165 mm am Hals auf rund 516,72 mm am Mund. Die Rückkammer hat 19,28 l Bruttovolumen. Einbauten und Chassis beanspruchen darin zusätzlichen Platz.

Die CAD-Konturen der Wangen und der Keilleisten sind **rechteckige Rohlinge**. Die Winkel und Dickenverläufe müssen beim zweiten Arbeitsgang hergestellt werden. Bei einem Winkel θ zur Hornachse beträgt die quer projizierte Wangenstärke t / cos θ. Die beiden parallelen Endschrägen erfordern beim Zuschnitt einen Längenzuschlag von t × tan θ. Deshalb beträgt die Rohlinglänge im Beispiel 682,07 mm, die fertige Länge auf einer Wangenfläche 677,23 mm. Die Führungsschienen der Fertigung anhand der Bemaßung einstellen. Seitlich hinter der Mündung sitzen senkrechte Keilleisten. Sie stellen eine flächige Leimverbindung der Wangen mit den Seiten her. Die Schrägen und Keile sind im OpenSCAD-Modell enthalten.

## Drei weitere Hornprofile mit segmentierten Wangen

Unter **Bauformen** lässt sich jedes Horn als eigener Entwurf öffnen. Zum Vergleichen im laufenden Projekt unter **Auslegung → Hornprofil** umschalten. Außenmaße, Chassis, Zubehör, Halsbreite, Rückkammer und Leitungsdämpfung bleiben dabei erhalten. Zwischen den beiden Profilen mit drei bis acht Segmenten bleibt auch die Segmentzahl erhalten.

Alle Hörner haben eine konstante Innenhöhe und zwei spiegelbildliche Wangen. Der Abstand vom Hals geteilt durch die Hornlänge ergibt die relative Position u. B₀ ist die lichte Halsbreite, B₁ die Mundbreite. Die Software bestimmt B₁ so, dass beide Wangen mit ihrer tatsächlichen Plattenstärke genau bis zu den Seitenwänden reichen.

| Profil | Breite an den Stationen | Voreinstellung |
|---|---|---|
| Exponentialhorn | B₀ × (B₁ / B₀)ᵘ | Fünf Segmente je Seite. Mundbreite 515,21 mm. |
| Konisches Flächenprofil | ((1 − u) × √B₀ + u × √B₁)² | Fünf Segmente je Seite. Mundbreite 516,11 mm. |
| Zweistufiges Horn | Zwei lineare Abschnitte mit einstellbarer Zwischenbreite und Knickposition | Bei 55 % der Hornlänge, also 359,70 mm ab Hals, beträgt die Weite 270 mm. Am Mund sind es 515,01 mm. |

Beim konischen Flächenprofil wächst der Querschnitt wie bei einem Kegelstumpf. Die Öffnung bleibt rechteckig. Die geraden Brettsegmente verbinden die berechneten Stationen. Eine größere Segmentzahl folgt der idealen Kontur genauer und erhöht den Aufwand für Zuschnitt und Verleimung.

### Zuschnitt und Gehrungen

Der Werkstattexport enthält den bemaßten **Hornschnitt.svg** und die Datei **Hornwangen.csv**. Die Öffnung an jeder Station wird quer zur Hornachse gemessen. W1 beginnt an der Treiberplatte. Die Spalte „Ende ab Hals mm“ nennt den Abstand zum Ende des jeweiligen Segments entlang der Achse. Die Längen „Innen“ und „Außen“ werden direkt auf den Brettflächen gemessen. Für jede Wange braucht man je Segment einen Rohling. CM Nesting und DXF liefern die rechteckigen Rohlinge einschließlich der erforderlichen Längenzugaben.

Die Winkel beziehen sich auf einen rechtwinkligen Schnitt durch die Plattenstärke. Ein positiver Winkel verschiebt die Schnittkante auf der Außenfläche zum Mund, ein negativer zum Hals. An einer Gehrung sind beide Winkel dem Betrag nach gleich und haben entgegengesetzte Vorzeichen. Beim Exponentialhorn der Vorlage endet W1 bei 130,80 mm ab Hals. Der Kanal ist dort 207,20 mm breit. Den mundseitigen Schnitt an W1 mit −1,14° und den halsseitigen Schnitt an W2 mit +1,14° herstellen. Erst an Reststücken prüfen, dann beide Wangen trocken zusammenstellen.

## Was die Kurve bedeutet

Gezeigt wird 20 × log₁₀ |U am Mund / U am Treiber|. U bezeichnet den Volumenstrom. Der Treiber ist im Modell eine vorgegebene Volumenstromquelle. Die Kurve zeigt, wie die Leitung diese Anregung zur Öffnung überträgt. Sie erlaubt keine Aussage zum absoluten Schalldruck, zum Wirkungsgrad oder zur unteren Grenzfrequenz des vollständigen Lautsprechers.

Das Modell nimmt ebene Wellen und eine druckfreie Mündung an. Für jeden konstanten Abschnitt der Länge L werden Druck und Volumenstrom mit einer Zweitormatrix übertragen. Ihre Diagonalelemente sind cosh(γL), die anderen beiden Elemente Z sinh(γL) und sinh(γL) / Z. Der Wellenwiderstand Z ist proportional zum Kehrwert der Fläche. Für L in m gilt γ = Dämpfung × ln(10) / 20 + j 2π f / 343. Der geschlossene Teil oberhalb des Treibers wird bei der Transmissionline als zusätzliche Eingangsadmittanz tanh(γL) / Z berücksichtigt. Beim geraden Horn werden 64 gleich lange Abschnitte mit der jeweiligen Querschnittsfläche in der Abschnittsmitte verwendet. Bei den drei segmentierten Profilen unterteilt die Rechnung die tatsächlich gebaute Brettkontur in mindestens 128 Abschnitte. Jede Gehrung liegt auf einer Abschnittsgrenze.

Die erste Querresonanz wird mit 343 m/s geteilt durch die doppelte größte lichte Kanalabmessung in Metern abgeschätzt. Schon darunter können Umlenkungen und starke Aufweitungen die Näherung beeinflussen. Berücksichtigt sind weder die Strahlungsimpedanz der Mündung noch die Rückwirkung der Leitung auf die Membran. Bei der Transmissionline fehlt der direkt abgestrahlte Schall des Treibers. Beim Horn fehlen die akustische Anregung durch den Treiber mit Rückkammer und das Volumen vor der Membran. Eine reale Box am Prototyp durch Impedanz- und Schallmessungen abstimmen.

## Kontrolle und Quellen

`node test-forms-line.cjs` prüft die gleichförmige Leitung gegen die analytische Lösung cosh(γ × Treiberversatz) / cosh(γ × Gesamtlänge). Für alle vier Hörner dient eine feinere Rechnung aus 1.024 Abschnitten als Vergleich. Der Test prüft Gehrungen, Flächenverläufe und die Dateien für den Zuschnitt. Ein optionaler Zielordner als Argument speichert die SVG- und OpenSCAD-Dateien aller fünf Vorlagen für Kontrollmessungen.

- [Strassacker, Grundlagen der Schallführung und Gehäuseformen](https://www.lautsprechershop.de/hifi/aka_geh.htm)
- [Schurer u. a., Flächenverläufe der Hornfamilien, Abschnitt 1.1](https://ris.utwente.nl/ws/files/134927032/Schurer1996comparison.pdf#page=2)
- [Kolbrek, Horn Theory, Teil 1, Abschnitt über konische Hörner](https://www.grc.com/acoustics/an-introduction-to-horn-theory.pdf#page=3)
- [TU Graz, Acoustic Tube Models](https://www2.spsc.tugraz.at/www-archive/AdvancedSignalProcessing/WS03-WirelessCommunication/talks/flohberger_report.pdf#page=4)
- [Van Hirtum u. a., Transfermatrix und Wellenausbreitung in Rohren](https://www.legi.grenoble-inp.fr/people/annemie.van-hirtum/_publi/VanHirtum_JAP2015.pdf#page=7)
