# Volumen und Frequenzgang

## Im Projekt

1. Klicke rechts unter **Gehäuse** auf **Volumen berechnen**. Alle Literwerte beziehen sich auf eine Box. Oben siehst du die aktuellen Räume und Abzüge. **Volumen als CSV** speichert diese Bilanz. Die gleiche Datei liegt im Werkstattpaket.
2. Lass die Ziele für einen automatischen Vorschlag leer, sofern die Bauform diesen unterstützt. Gib alternativ die Liter je Raum ein. Stelle bei Bedarf Qtc ein oder schalte die automatische Abstimmung Fb aus.
3. **Neu berechnen** aktualisiert den Vorschlag. Prüfe Außenmaße, Ziel, tatsächlich erreichbares Volumen und gegebenenfalls die neue Abstimmung. Erst **Maße übernehmen** ändert das Projekt. Strg+Z macht den Schritt rückgängig.
4. Überprüfe Einbauten und Ausschnitte in **CAD innen**. Ein Zubehörmodell oder eine STEP-Hülle ergibt keine verlässliche Luftverdrängung. Trage die tatsächliche Verdrängung von Chassis und Zubehör in den vorgesehenen Feldern ein. Automatisch abgezogene Rohre und Streben nicht doppelt erfassen.

Unter **Chassis** öffnet der Modellname das Datenblatt. **Volumen berechnen** vergleicht geschlossene Gehäuse und Bassreflex für ein bis zehn gleiche Chassis. Die Datenblattrechnung verwendet bei Reflex QL = 7 und hat keine Vorgaben für die Öffnung. Abweichungen zur Gehäuserechnung sind möglich. Eine eigene Rückkapsel oder ein Kompressionstreiber mit Horn benötigt die Einbauvorgaben des Herstellers.

## Welche Werte gelten je Box?

| Konstruktion | Bilanz und Vorgaben |
| --- | --- |
| Geschlossen | Innenmaßprodukt abzüglich der Einbauten. Für n gleiche Chassis gilt V = n × Vas / ((Qtc / Qts)² − 1). Das Modell setzt Qtc größer als Qts voraus. Die Voreinstellung liegt bei 0,707. |
| Bassreflex | Zusätzlich wird der im Innenraum liegende Anteil des Kanals mit seiner Wand abgezogen. Nur die Basskammer ist ventiliert. |
| Drei und vier Wege | Der Platz der Trennböden zählt zu keiner Kammer. Die Automatik verwendet für den Mittelton geschlossene Kammern. Bei begrenztem Platz zeigt sie Abweichungen zwischen Rechenziel und Einbauvorschlag an. Für den Hochton bleibt ohne eigene Vorgabe die Kammerhöhe erhalten. Zusatzchassis ohne eigene Kammer erhalten kein erfundenes Teilvolumen. |
| Bodenport und schräge Front | Kanal und Kanalbrett liegen außerhalb des ausgewiesenen Bruttoraums. Bei der Doppelbox zählt die Frontstrebe zu den Einbauten. Der Kanal bleibt fest, die Tiefe ist variabel. |
| Trapez-Topteil | Die Rechnung berücksichtigt Seitenneigung, Materialstärke und beide Rohre. Die Tiefe wird bei unveränderten Kanalmaßen gesucht. |
| Bandpass | Bei zwei Zielwerten bestimmt ihre Summe einschließlich aller Abzüge die Tiefe und ihr Verhältnis die Trennwandposition. Ein leeres Feld behält seinen Istwert. Bei 2 × 18″ und 2 × 21″ zählt die Mitte A einmal und die äußere Kammer B zweimal. |
| Falthorn | Die Breite bestimmt das Nettoziel der Rückkammer. Die Vorkammer ist eine Näherung. Die Hornluft wird bis zum Mittelsteg berechnet und separat ausgewiesen. Eine Breitenänderung ändert die Querschnitte. |
| Vier Hornprofile | Das Bruttoziel der Rückkammer verändert die Rückkammertiefe und die Außentiefe um denselben Betrag. Die Länge des Horns bleibt erhalten. |
| Transmissionline | Die Breite steuert das Bruttovolumen der Leitung und verändert deren Querschnitt. |
| H- und W-Dipol | Die lichten Räume sind offene Kanäle. Die Bruttoziele für vorn und hinten bestimmen Tiefe und Plattenlage beim H-Dipol bzw. Breite und Spalt beim W-Dipol. |
| Offene Schallwand | Kein umschlossener Raum. Als akustische Orientierung dient das vereinfachte Auslöschungsmodell. |

## Bassreflexvorschlag

Das Programm vergleicht das lineare Modell für Volumina zwischen 1/16 und dem Doppelten des gesamten Vas. Bei freier Abstimmung wird von 0,5 bis 2 × Fs innerhalb von 10 bis 200 Hz gesucht und um den besten Treffer feiner abgetastet. Eine feste Vorgabe für Volumen oder Fb ersetzt die jeweilige Suche. Bei den sechs PA-Reflexvorlagen bleiben Querschnitte und Längen fest. Dann ist Fb² × V konstant und die Software vergleicht bis zu 81 Volumina.

Die Bewertung bevorzugt eine niedrige untere Grenzfrequenz f₃, geringe Überhöhung, wenig mittlere quadratische Abweichung im Bereich 1,5 bis 6 × f₃ und geringes Volumen. Die Gewichtung ist eine Entwurfsentscheidung. Der günstigste geometrisch mögliche Kandidat im geprüften Bereich ist ein Ausgangspunkt. Hub, Strömungsgeräusche, Erwärmung, Raum, Schallwand und Belastbarkeit am Muster prüfen. Für Bandpässe und Hörner lässt sich aus einem einzelnen Gütewert kein eindeutiges Optimum ableiten.

## Unter der Zeichnung

Die Legende nennt die Bezugsgröße der Modellkurve. Das kann der relative Basspegel, das Verhältnis der Volumenströme oder die ideale Auslöschung sein. Der Zeiger liest Frequenz und Wert auf derselben logarithmischen Achse ab. Die Übersicht reicht ab 10 Hz höchstens bis 500 Hz und endet bei tieferer Modellgrenze früher. **Simulation** öffnet die Detailansicht.

Mit **FRD laden** wählst du eine eigene Messung aus. Erforderlich sind steigende Frequenzen in Hz, Pegel in dB und Phase in Grad. Die Ansicht zeigt die Pegel im vorhandenen Ausschnitt zwischen 10 und 500 Hz, relativ zu dessen Maximum. Sie interpoliert auf der logarithmischen Achse. **Modell** und **Messkurve** wechseln die Darstellung. Beim W-Dipol siehst du ohne Messung die Kanalvolumina. Eine Projektänderung oder das Öffnen eines anderen Entwurfs entfernt die temporäre Messung. Die Messdaten verändern weder Projektdatei noch Simulationsexport.
