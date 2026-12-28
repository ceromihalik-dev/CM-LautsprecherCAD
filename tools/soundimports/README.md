# CM LautsprecherCAD · SoundImports-Katalogimport

Stand: 28.12.2026 · kompatibel mit CM LautsprecherCAD 0.2.7

## Ergebnis des Teilimports
28 echte öffentliche Produktseiten wurden ausgewertet. Daraus entstanden 16 neue, mit `Box.driver` validierte Profile. Die Bestandsdatenbank (1.317 Profile) bleibt unangetastet; bei einer Zusammenführung umfasst sie 1.333 Profile. 15 neue Profile haben Fs, Qts und Vas; 13 alle drei Einbaumaße. Vier Modelle wurden im Bestand wiedererkannt (ein vorhandenes Profil entspricht den verfügbaren Angaben, zwei haben bereits eine Archivquelle, eine zusätzliche Archivquelle wurde aufgenommen). Neun Sonder- oder Problemfälle stehen in der Prüfliste. Die Händlerwerte sind keine Herstellerfreigabe.

Die 16 Datensätze in `SoundImports-Import.json` können in **Chassis → Import** direkt eingelesen werden. Beim lokalen Import werden sie als Eigene geführt; Quellen und Hinweise bleiben enthalten. Die bestehende Datenbank wird nicht gelöscht. Alternativ ist das im Entwicklungszweig zusammengeführte `drivers.json` für die integrierte Bibliothek vorgesehen.

## Vollständigen Import ausführen
Der Teilimport ist ausdrücklich nicht der vollständige Katalog. Auf den öffentlichen Seiten werden 1.418 Woofer-Artikel (inklusive Passivradiatoren und weiteren Unterarten), 449 Tweeter-Artikel und 78 Exciter-Artikel angezeigt. Dazu kommen Bass-Shaker. Artikel sind nicht gleich eindeutige aktive Chassis.

Empfohlen ist ein vom Anbieter freigegebener vollständiger Katalogexport. Wenn der öffentliche Katalog automatisiert verarbeitet werden darf, verwendet dieses Hilfsprogramm die vier öffentlich sichtbaren Katalogseiten, folgt deren Weiterblättern und liest die Produktdatenblätter auf den einzelnen Artikelseiten. Kein Händler-Zugang, keine Bilder, Beschreibungstexte, Bewertungen oder Preise werden kopiert. Für die Veröffentlichung eines vollständigen Händlerkatalogauszugs muss die Berechtigung vorliegen.

1. In CM LautsprecherCAD unter Chassis die aktuelle Datenbank mit **JSON** exportieren.
2. Python 3.10 oder neuer installieren, falls noch nicht vorhanden.
3. `START-SoundImports-Import.cmd` starten. Optional kann der zuvor exportierte JSON-Katalog per Drag & Drop auf die CMD-Datei gezogen werden. Ohne Export wird keine Bestandsprüfung vor dem Import vorgenommen; der spätere App-Import schützt weiterhin vorhandene Datensätze.
4. Der Ordner `SoundImports-Daten` entsteht neben dem Programm. Der Abruf hält robots.txt und mindestens 2,2 Sekunden Abstand zwischen Anfragen ein. Je nach Serverantwort dauert der vollständige Abruf deutlich länger als eine Stunde. HTTP-Fehler, Sperren und Ctrl+C pausieren den Lauf; ein erneuter Start setzt den gespeicherten Stand fort. Keine Zugriffsbeschränkung wird umgangen.
5. Die neue `SoundImports-Import.json` in der App importieren. Bei übergebenem Basisexport wird zusätzlich `SoundImports-Gesamtdatenbank.json` erstellt. Diese ist für manuelle Prüfung und einen späteren integrierten Build gedacht. Prüfliste vorher sichten.

Kommandozeile:
```
python SoundImports-Import.py --live --base "Mein-Katalog.json" --out SoundImports-Daten
```

Der Katalogstatus `catalog_complete` wird nur dann wahr, wenn alle vier Kategorien ohne Abweichung zur angezeigten Artikelzahl durchlaufen wurden und zu jedem eindeutigen Artikel eine Produktseite geparst wurde. **Das heißt nicht, dass alle Artikel als elektrisch nutzbare Chassis importierbar sind.** Passivmembranen, Körperschallwandler, Zubehör, mehrdeutige Spulenschaltungen und widersprüchliche Angaben bleiben getrennt. Bei Änderungen des Shoplayouts kann der Parser Anpassungen brauchen. Ist die Datenbank größer geworden, ggf. den lokalen Import entsprechend der vorhandenen App-Grenzen (max. 4 MB je Import, 5.000 eigene Profile) aufteilen. Im gesperrten Fall ist ein freigegebener Datenexport erforderlich.

## Dateinamen
* `SoundImports-Import.json`: kompatible neue aktive Profile.
* `SoundImports-Pruefliste.json`: Sonderfälle mit Originalangaben und Ursache.
* `SoundImports-Bestandstreffer.json`: Bestandstreffer mit Behandlung.
* `SoundImports-Alle-Geprueften.json`: technische Rohwerte der geprüften Artikel, ausschließlich Fakten.
* `SoundImports-Status.json`: Zahlen, Vollständigkeit und Abruffehler.
* `Fortschritt.json`: Checkpoint, nur beim eigenen Abruf erzeugt.

## Prüfung und Grenzen
10 automatisierte Importertests bestanden. 28 echte Produktseiten, jeweils aus dem Shop abgerufen, erfolgreich geparst. Keine Vollständigkeitsbehauptung. Rechenregression des zusammengeführten Bestands: 1.333 Profile, 1.026 für Bassmodell, 6.156 Gehäuserechnungen, 49.248 Pegel-/Laufzeitvergleiche bestanden. Bezugsquellentest mit 413 Artikellinks bestanden. Keine Windows-Installation oder akustische Messung ausgeführt. Die Freigabe und ein neuer Windows-Build folgen erst nach vollständiger Prüfung des Katalogs.

Einbaumaße mit Herstellerzeichnung vergleichen. Nicht runde Körbe werden nicht als fiktiver kreisförmiger Ausschnitt übernommen. Fehlende Werte bleiben null, keine automatischen Schätzungen. Bei der explizit ausgewiesenen Gesamttiefe wird konservativ diese statt einer geschätzten Einbautiefe verwendet. Die Nenngröße dient nicht als Außenmaß.
