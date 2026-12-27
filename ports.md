# Bassreflexkanäle

Für ein Standardgehäuse oder eine Basskammer wählst du unter **Gehäuse → Bassreflex** die Öffnungsform. Die Maße beschreiben den freien Luftweg. Die Wandstärke kommt beim Fräsausschnitt ringsum dazu. Bei einer manuellen Platzierung bleibt der Mittelpunkt beim Formwechsel erhalten.

| Öffnungsform | Eingaben in mm | Freier Querschnitt |
| --- | --- | --- |
| Rund | Innendurchmesser D | π D² / 4 |
| Rechteck / Schlitz | Breite B und Höhe H | B H |
| Oval | Breite B und Höhe H einer Ellipse | π B H / 4 |
| Abgerundeter Schlitz | Breite B, Höhe H, Innenradius R | B H − (4 − π) R² |

Für einen Schlitz mit zwei halbrunden Enden setzt du den Radius auf die Hälfte der kürzeren Seite. Eine Öffnung mit 150 × 30 mm und 15 mm Radius hat beispielsweise 43,07 cm² Luftquerschnitt. Bei 3 mm Wandstärke brauchst du einen Ausschnitt von 156 × 36 mm mit 18 mm Außenradius. Bei einem ovalen Kanal folgt die Außenkontur der Ellipse mit gleichbleibendem Abstand.

## Einbau und Abstimmung

Die Software plant je Basskammer einen geraden Einsatz mit konstantem Querschnitt. Die Gesamtlänge reicht von der Vorderfläche der Schallwand bis zum freien Ende. Die Verdrängung im Innenraum entspricht der Außenfläche des Querschnitts mal der Länge hinter der Schallwand. Für einen selbst gebauten Kanal musst du die Einzelbretter oder das Profil des Einsatzes gesondert fertigen. Der Plan setzt einen bündigen Einbau voraus. Für abgewinkelte Kanäle, Wandkanäle und Trichter gelten andere Randbedingungen.

Beim Formwechsel bleibt die freie Fläche ungefähr gleich, sofern die Maßgrenzen das zulassen. Ändert sich bei aktiver Größenautomatik die Anzahl der Tieftöner, skaliert die Software die Querschnittsfläche mit der Stückzahl. Die Gehäuseart und der gemeinsame Kanal gelten nur für die Basskammer. Sonderbauformen wie Bandpässe behalten ihre eigene Kanalauslegung.

Die Längenrechnung verwendet das Helmholtz-Modell mit 343 m/s und einer Endkorrektur von 0,732 D für ein bündiges und ein freies Ende. Für nicht kreisförmige Querschnitte mit Fläche A dient der Durchmesser eines flächengleichen Kreises D = √(4 A / π) als Näherung. Bei schmalen Schlitzen, geringen Wandabständen und abgerundeten Mündungen kann die Abstimmung deutlich abweichen. Überprüfe sie am fertigen Gehäuse per Impedanzmessung, bevor du den Kanal endgültig ablängst.

Zur [Endkorrektur an Reflexöffnungen](https://jahonen.kapsi.fi/Audio/Papers/Portlengths.pdf#page=6) und zur [Berechnung der Kanallänge](https://www.omnicalculator.com/other/port-length).

## Zeichnungen und Projektdateien

Die Schallwand zeigt den äußeren Fräsausschnitt. Das 3D-Modell zeigt auch den Luftweg. Die eingegebenen Wandstärken enthalten keine zusätzliche Montagezugabe. Kontrolliere die Passung am echten Bauteil. Bei ovalen und abgerundeten Öffnungen nähern sich kurze Geraden der Kontur an.

Projekte mit neuen Kanalformen verwenden das Dateiformat CM-LautsprecherCAD-4. Ältere Projekte mit rundem Reflexrohr bleiben lesbar. Die Rechen- und Geometrietests laufen mit `node test-ports.cjs`.
