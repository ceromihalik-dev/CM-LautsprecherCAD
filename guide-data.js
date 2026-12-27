'use strict';
// Each chapter stands on its own in search results and in the printed manual.
globalThis.GuideData=[
  {
    title:'Dein erster Entwurf',group:'Grundlagen',
    keywords:'Start Beispiel Vorlage Neu Öffnen Speichern Projekt .cmls Stereo HiFi PA Kfz Subwoofer Rückgängig Strg',
    html:`<p>Unter <b>Neu</b> kannst du alle 23 Bauformen und sieben Projektvorlagen durchsuchen. Ganz oben stehen <b>Geschlossen</b> und <b>Bassreflex</b>. Als Einstieg mit zwei Wegen eignet sich die HiFi-Kompaktbox.</p>
    <ol>
      <li>Öffne <b>Neu</b> und wähle die Kompaktbox. Gib dem Projekt oben einen Namen, etwa „Regalbox Versuch 1“.</li>
      <li>Stelle den Einsatz und die Zahl der Boxen ein. Bei einem Stereopaar steht hier eine 2. Die Bestückung daneben gilt jeweils für eine Box.</li>
      <li>Wähle Material und Plattenstärke. Ändere die Außentiefe um 20 mm. Beobachte, wie sich Nettovolumen und Basskurve verändern.</li>
      <li>Wechsle zu <b>Schallwand</b> und dann zu <b>Bauplan</b>. Vergleiche die eingegebenen Außenmaße mit den einzelnen Platten.</li>
    </ol>
    <h3>Varianten sichern</h3>
    <p>Mit <b>Strg+Z</b> nimmst du eine Änderung zurück. <b>Strg+Y</b> stellt sie wieder her. Speichere den Entwurf mit <b>Strg+S</b> als .cmls-Datei. Über <b>Öffnen</b> kannst du später weiterarbeiten. Bewahre für größere Umbauten eine zweite Datei auf. Die Vorlagen liefern Startwerte für den Probeaufbau.</p>`
  },
  {
    title:'Chassis finden und Daten prüfen',group:'Grundlagen',
    keywords:'Datenbank Hersteller Quelle Chassis Suche JBL GT² GT2 CARPOWER Philips Kenwood KLANG+TON CAR HIFI Archiv Test Thiele Small TSP Fs Qts Vas CAD Import',
    html:`<p>Öffne <b>Chassis</b>. Links stehen die Hersteller. Über die Suche findest du auch Modellnummern und Zeitschriften. Probiere etwa „GT2“ für JBL Grand Touring. Bleibt die Liste leer, setze die Filter zurück. Typ, Quelle und Datenumfang wirken gleichzeitig.</p>
    <h3>Welche Werte brauchst du?</h3>
    <ul>
      <li><b>Fs, Qts und Vas</b> beschreiben Freiluftresonanz, Gesamtgüte und Äquivalentvolumen. Mit diesen Werten berechnet die Anwendung die Basskurve.</li>
      <li><b>CAD vollständig</b> verlangt Angaben zu Außenmaß, Ausschnitt und Einbautiefe. Ein passendes STEP-Modell findest du über den eigenen Filter <b>Hersteller-STEP</b>.</li>
    </ul>
    <h3>Wenn sich Quellen widersprechen</h3>
    <p>Klicke auf die Modellbezeichnung und öffne den Quellenvergleich. Beim CARPOWER SONIC-10MK2 nennt das Datenblatt 33 Hz für Fs, der Test 42 Hz. Rechne beide Datensätze getrennt durch. Prüfe Modellzusatz, Impedanz und Spulenschaltung am eigenen Exemplar.</p>
    <p>Fehlt ein Maß, nutze <b>Daten → Als Kopie ändern</b>. Miss beispielsweise beim JBL GT² den Korb über die äußersten Befestigungslaschen. Die Zollangabe allein reicht dafür nicht.</p>`
  },
  {
    title:'Anzahl, Gruppen und Verschaltung',group:'Grundlagen',
    keywords:'Bestückung Chassis hinzufügen ersetzen entfernen löschen Reihenfolge Plus Minus Hauptweg Hochtöner 10 Chassis Reihe Parallel Stränge Impedanz Ohm',
    html:`<p>Ein Frequenzweg kann mehrere gleiche Chassis enthalten. Zwei Tieftöner und ein Hochtöner ergeben drei Chassis, elektrisch aber weiterhin zwei Wege. Pro Gruppe kannst du bis zu zehn identische Chassis wählen, insgesamt bis zu zwölf je Box.</p>
    <ol>
      <li>Wähle <b>Chassis hinzufügen</b> für einen weiteren Typ. Klicke auf den Namen einer vorhandenen Gruppe, um deren Modell zu ersetzen.</li>
      <li>Mit Plus und Minus änderst du die Stückzahl. Der Papierkorb entfernt die gesamte Gruppe. Kontrolliere anschließend die Schallwand, da eine neue Bestückung die Positionen verändern kann.</li>
      <li>Wähle für jede Gruppe die Verschaltung. Bei Doppelschwingspulen klärst du zuerst, welche Impedanz ein einzelnes fertig verdrahtetes Chassis hat.</li>
    </ol>
    <h3>Beispiel mit vier Tieftönern</h3>
    <p>Bei <b>2 × 2</b> bilden je zwei Chassis in Reihe einen Strang. Zwei solcher Stränge liegen parallel. Aus vier 8-Ω-Chassis ergibt sich rechnerisch wieder eine Gruppenlast von 8 Ω. Die Weiche verwendet diese Last. Prüfe am aufgebauten System auch das tatsächliche Impedanzminimum.</p>`
  },
  {
    title:'Außenmaße und Nettovolumen',group:'Gehäuse',
    keywords:'Größe automatisch anpassen Größenautomatik Zielvolumen Tiefe Breite Höhe MDF Multiplex Material Stärke Einbauten Verdrängung Volumen Liter Maße fest Kofferraum',
    html:`<p>Miss zuerst den verfügbaren Platz. Beim Einbau im Auto kann die Öffnung der Heckklappe enger sein als der Kofferraum. Bei einer Regalbox brauchen Stecker und Kabel hinter der Rückwand etwas Platz.</p>
    <h3>Feste Außenmaße</h3>
    <p>Schalte <b>Größe automatisch anpassen</b> aus. Gib Breite, Höhe, Tiefe und die gemessene Plattenstärke ein. Aus 300 mm Außenbreite bleiben bei zwei Seiten von je 18 mm noch 264 mm lichte Breite.</p>
    <h3>Festes Luftvolumen</h3>
    <ol>
      <li>Trage unter <b>Einbauten</b> die Verdrängung von Chassis, Streben, Zubehör und Weiche in Litern ein. Platten und den innen liegenden Reflexkanal berücksichtigt das Programm selbst.</li>
      <li>Wähle <b>Tiefe aus Litern</b>. Kontrolliere die vorgeschlagene Außentiefe und bestätige mit <b>Tiefe übernehmen</b>.</li>
    </ol>
    <p>Mit aktiver Größenautomatik wächst bei weiteren Haupttreibern das angestrebte Nettovolumen proportional zur Stückzahl. Platzbedarf und Maßgrenzen können das Ergebnis verändern. Lies deshalb den tatsächlichen Literwert ab und korrigiere die Verdrängung für die zusätzliche Bestückung.</p>`
  },
  {
    title:'Bassreflex mit rundem oder flachem Kanal',group:'Gehäuse',
    keywords:'Bassreflex Port Rohr Kanal Öffnungsform Schlitz Rechteck oval abgerundet rund Querschnitt Radius Wand Länge Endkorrektur Abstimmung Hz',
    html:`<p>Wähle <b>Bassreflex → Öffnungsform</b>. Zur Wahl stehen Rund, Rechteck oder Schlitz, Oval und ein abgerundeter Schlitz. Beim Formwechsel versucht das Programm, die freie Fläche zu erhalten. So kannst du mehrere Varianten mit ähnlichem Querschnitt vergleichen.</p>
    <h3>Beispiel für einen flachen Einsatz</h3>
    <ol>
      <li>Gib beim Rechteck 160 mm Breite innen und 25 mm Höhe innen ein. Der freie Querschnitt beträgt 40 cm².</li>
      <li>Bei 2 mm Wandstärke braucht der Einsatz einen Ausschnitt von 164 × 29 mm. Übernimm dieses Außenmaß für die Schallwand. Ein Innenradius verkleinert die freie Fläche bei gleichen Innenmaßen.</li>
      <li>Stelle die Abstimmfrequenz ein. Die angegebene Länge enthält die Frontplatte. Bei 180 mm Gesamtlänge und 18 mm Front ragen 162 mm nach innen.</li>
    </ol>
    <h3>Abstimmung überprüfen</h3>
    <p>Halte beide Kanalenden frei. Für unrunde Querschnitte schätzt das Programm die Endkorrektur über einen flächengleichen Kreis. Gerade bei schmalen Schlitzen kann die Abstimmung abweichen. Miss am Prototyp und passe die Länge an, bevor du den Kanal endgültig befestigst.</p>`
  },
  {
    title:'Bandpass, Dipol, Transmissionline und Horn',group:'Gehäuse',
    keywords:'Bauformen Sonderformen Schnittmodell Bandpass 4 6 Ordnung H-Dipol W-Dipol offene Schallwand Transmissionline TML Horn Exponentialhorn konisch zweistufig Hornprofil Hals Mund Wangen',
    html:`<p>Rechts unter <b>Gehäuse → Bauform</b> findest du alle 23 Formen. Zwischen Geschlossen und Bassreflex kannst du im Entwurf wechseln. Beim Wechsel zu einer Sonderform wählst du die Bestückung. Speichere vorher deinen Entwurf.</p>
    <ul>
      <li><b>Bandpass</b> trägt den Tieftöner auf einem inneren Trennboden. Bei vierter Ordnung bleibt eine Kammer geschlossen. Bei sechster Ordnung führen zwei getrennte Reflexrohre nach außen. Plane den späteren Zugang zum Treiber.</li>
      <li><b>Offene Schallwand und H-Dipol</b> zeigen die Auslöschung zwischen Vorder- und Rückseite. Beim asymmetrischen W-Dipol erhältst du einen Geometrieplan ohne Pegelprognose.</li>
      <li><b>Transmissionline</b> führt den Schall um ein Leitbrett. In der Vorlage entsteht die Mündung durch die kürzere Rückwand. Ein zusätzlicher Ausschnitt würde den Aufbau verändern.</li>
    </ul>
    <h3>Hornprofile vergleichen</h3>
    <p>Wechsle zwischen geradem Horn, Exponentialhorn, konischem Flächenprofil und zweistufigem Horn. Vergleiche Hals, Mund und Länge im Schnitt. Die Kurve für Horn und Transmissionline zeigt den Volumenstrom am Mund relativ zum Treiber. Für segmentierte Wangen liest du die Schnittwinkel aus Hornwangen.csv ab und ordnest die Teile vom Hals zur Mündung.</p>`
  },
  {
    title:'Schallwand und getrennte Kammern',group:'Gehäuse',
    keywords:'Schallwand Reihenfolge Position Verschieben Mittelpunkt Verteilen Kammer Trennboden Innenhöhe Volumen Mehrwege drei vier Front X Y',
    html:`<p>Öffne <b>Neu → 4 Wege</b> und wechsle zur <b>Schallwand</b>. Rechts siehst du die Reihenfolge von oben nach unten. Verschiebe mit den Pfeilen eine ganze Kammer. Der zugehörige Frequenzweg behält dabei seine elektrische Aufgabe.</p>
    <h3>Öffnungen ausrichten</h3>
    <p>Ziehe ein Chassis an seinen Platz oder gib X und Y in Millimetern ein. X misst von links, Y von oben bis zur Mitte. Für ein mittiges Chassis auf einer 320 mm breiten Front setzt du X auf 160 mm. Mit <b>Verteilen</b> lässt du die Positionen neu anordnen.</p>
    <h3>Innenhöhe festlegen</h3>
    <p>Gib für die übrigen Kammern jeweils die lichte Höhe und die Verdrängung der Einbauten ein. Nach Abzug der Trennböden verbleibt der Rest für den Bass. Nur die Basskammer kann einen Reflexkanal erhalten. Wenn du die Tiefe änderst, ändern sich alle Kammervolumen.</p>
    <p>Übertrage die Oberkanten aus <b>Trennboeden.csv</b> einzeln von der oberen Außenkante. Dadurch summieren sich kleine Anrissfehler nicht.</p>`
  },
  {
    title:'Griffe und Terminals mit Fang platzieren',group:'Einbau und CAD',
    keywords:'Zubehör Griff Griffschale Anschlussterminal Buchse Anschlussfeld Stativflansch Drag Drop Fang Flucht Mitte zentrieren gegenüber kopieren spiegeln Alt',
    html:`<p>Öffne <b>Zubehör</b> und wähle die Montagefläche. Ziehe eine Griffschale aus der Auswahl auf die linke Seitenwand. Ein Klick auf das Bauteil setzt es zunächst mittig ein. Die freien Vorlagen enthalten Beispielmaße. Vergleiche Ausschnitt, Flansch und Tiefe mit deiner Griffschale.</p>
    <h3>Zwei Griffe auf gleicher Höhe</h3>
    <ol>
      <li>Wähle unter <b>Fang</b> die Option <b>Mitte, Flucht und Gegenüber</b>. Beim Ziehen rastet der Mittelpunkt in der Nähe passender Achsen ein. Halte Alt gedrückt, wenn du den Fang kurz aussetzen möchtest.</li>
      <li>Lege den ersten Griff mit <b>Mitte X</b> und <b>Mitte Y</b> genau fest. Auf der linken Seitenwand liegt die Front rechts, auf der rechten Seitenwand links.</li>
      <li>Mit <b>Gegenüber kopieren</b> erhält der zweite Griff denselben Abstand zur Front. Bereits vorhandene Griffe kannst du über <b>Gegenüber ausrichten</b> aufeinander ausrichten.</li>
    </ol>
    <p>Beide Griffe lassen sich anschließend getrennt bearbeiten. Prüfe bei Sonderformen die Stückzahl der gewählten Platte. Gleiche Platten können dieselbe Öffnung mehrfach erhalten.</p>`
  },
  {
    title:'3D-Modelle laden und ausrichten',group:'Einbau und CAD',
    keywords:'CAD innen STEP STP STL ZIP 3D Modellverwaltung Hersteller automatisch herunterladen Hüllkörper Modell ersetzen Vorderseite Überstand Ansicht Iso',
    html:`<p>Unter <b>CAD innen</b> drehst du jede der 23 Bauformen mit der linken Maustaste und zoomst mit dem Mausrad. <b>Seite</b> zeigt die verfügbare Tiefe, <b>Hinten</b> die Rückwand und <b>Iso</b> die Ausgangsansicht. Ohne 3D-Datei siehst du eine vereinfachte Hülle aus den bekannten Maßen.</p>
    <h3>Herstellermodelle</h3>
    <p>Die Windows-App lädt hinterlegte Modelle automatisch. In der <b>3D-Modellverwaltung</b> kannst du die Automatik abschalten, fehlende Modelle nachladen oder einen Artikel mit <b>Jetzt laden</b> vorziehen. Vergleiche bei ähnlich benannten Treibern auch die Impedanz.</p>
    <h3>Eigene Datei zuordnen</h3>
    <ol>
      <li>Wähle beim Chassis oder Zubehör <b>CAD und 3D</b>. Öffne die STEP- oder STP-Datei. Auch eine einzelne STEP-Datei im ZIP und STL in Millimetern sind möglich.</li>
      <li>Wähle die Vorderseite. Der Magnet eines vorn montierten Tieftöners muss ins Gehäuse zeigen.</li>
      <li>Gib als <b>Überstand</b> den Abstand vom vordersten Modellpunkt bis zur Auflagefläche ein. Kontrolliere die Sitzfläche am Flansch. STL dient der Ansicht. Für die Maßübernahme brauchst du ein STEP-Modell.</li>
    </ol>
    <p>In der Offline-Datei ordnest du Modelle von Hand zu. Bewahre die Originaldateien für einen Rechnerwechsel auf.</p>`
  },
  {
    title:'Einbaumaße aus STEP übernehmen',group:'Einbau und CAD',
    keywords:'STEP prüfen Sammelliste Einbaumaße übernehmen Montageebene Fräskontur Durchbruch Befestigungsbohrungen Lochkreis Bohrbild Flansch Löcher Auflage Plattenstärke',
    html:`<p>Lege zuerst die tatsächliche Plattenstärke fest. Die Auswertung betrachtet den Bereich des Bauteils, der die Platte durchdringt. Ein konisch zulaufender Korb kann bei einer dickeren Front einen anderen Ausschnitt benötigen.</p>
    <ol>
      <li>Öffne <b>CAD innen → STEP im Projekt prüfen</b> für die Übersicht. Für ein einzelnes Bauteil wähle <b>CAD und 3D → STEP prüfen</b>.</li>
      <li>Vergleiche den äußeren Flansch, die vorgeschlagene Fräskontur und die Tiefe mit der Maßzeichnung. Liegt die Auflagefläche falsch, korrigiere Vorderseite und Überstand und wiederhole die Auswertung.</li>
      <li>Der türkise Bereich zeigt den Durchbruch, orange Kreise die Bohrungen. X und Y gelten ab Flanschmitte. Deaktiviere unpassende Bohrungen. Mit <b>Einheitlicher Bohrer</b> kannst du den Vorbohrdurchmesser für Holz festlegen. Bei leerem Feld gelten die erkannten Modellmaße.</li>
      <li>Bestätige die geprüften Angaben mit <b>Ins Projekt übernehmen</b>. Speichere das Projekt. Nach einem Wechsel der Plattenstärke wertest du das Modell erneut aus.</li>
    </ol>
    <h3>Grenzen der Erkennung</h3>
    <p>Bei Kreisen kannst du <b>Durchbruch inkl. Spiel</b> ändern. Die konvexe Hüllkontur überbrückt Einbuchtungen zwischen Korbstegen. Plane hier Montagespiel und Fräserradius im CAM. Langlöcher, Senkungen und unklare Bohrungen prüfst du am Original.</p>`
  },
  {
    title:'Kollisionen finden und beheben',group:'Einbau und CAD',
    keywords:'Kollision Fehler Probleme prüfen Entwurf prüfen rot gesperrt Rand Überlappung Steg Schrauben Trennboden Einbaukörper Magnet Korb Freiraum Fräsen',
    html:`<p>Wenn sich der Gehäuseexport nicht öffnen lässt, klicke unten auf <b>Probleme prüfen</b> oder wähle <b>Entwurf prüfen</b>. Beginne bei der genannten Platte. Eine Korrektur an der ersten Stelle kann mehrere Meldungen gleichzeitig beheben.</p>
    <h3>Von außen nach innen prüfen</h3>
    <ol>
      <li><b>Flansch</b> bestimmt, wie dicht zwei Körbe nebeneinander passen. Verschiebe bei einer Überschneidung zunächst nur einen Mittelpunkt. Prüfe den Abstand zum Nachbarchassis erneut.</li>
      <li><b>Durchbruch und Bohrungen</b> müssen auf der Platte bleiben. Ein Trennboden kann unmittelbar hinter einem scheinbar freien Schraubloch liegen. Vergleiche dessen Y-Wert mit der Oberkante und Stärke des Bodens.</li>
      <li><b>Einbaukörper</b> kann hinter dem Durchbruch breiter werden. Betrachte Magnet, Griffmulde und Reflexkanal in <b>CAD innen</b> auch von der Seite.</li>
    </ol>
    <p>Das Programm prüft Konturen und vereinfachte Hüllkörper mit den übernommenen Maßen. Teste am Muster, ob der Korb durch die Öffnung passt und Platz zum Einführen bleibt. Plane Biegeradien der Kabel, Anschlussfahnen und den Zugang zu den Schrauben mit ein.</p>`
  },
  {
    title:'Basskurven vergleichen und Dämmung planen',group:'Akustik und Weiche',
    keywords:'Simulation Bass Überhöhung Grenzfrequenz Qtc Güte QL Kurve merken Vergleich geschlossen Dämmung Füllung Versteifung Messung',
    html:`<p>Unter <b>Simulation</b> kannst du die Wirkung einer einzelnen Änderung untersuchen. Halte Chassis und Bestückung zunächst gleich. Für die Basskurve brauchst du gültige Werte für Fs, Qts und Vas sowie ein positives Nettovolumen.</p>
    <ol>
      <li>Beginne mit einem geschlossenen Gehäuse. Wähle <b>Kurve merken</b> und vergrößere die Tiefe. Vergleiche die Überhöhung und den Verlauf zu tiefen Frequenzen.</li>
      <li>Wechsle zu Bassreflex und ändere die Abstimmung in kleinen Schritten. Beobachte neben der Kurve die nötige Kanallänge. Sichere interessante Werte über <b>Rechenwerte als CSV</b>.</li>
      <li>Lies unter <b>Entwurf prüfen</b> die Hinweise zur Dämmung. Probiere bei Bassreflex eine Auflage an Rückwand und Seiten. Halte den Luftweg durch den Kanal frei.</li>
    </ol>
    <h3>Am Muster nachmessen</h3>
    <p>Verändere die Füllung schrittweise und miss nach jedem Versuch am selben Ort. Die angenommene Verlustgüte QL entspricht keiner festen Menge Dämmstoff. Der Raum, die Fahrzeugkabine, der maximale Membranhub und die Erwärmung der Schwingspule können das Ergebnis gegenüber der Modellkurve verändern.</p>`
  },
  {
    title:'Passive Frequenzweiche entwerfen',group:'Akustik und Weiche',
    keywords:'Weiche Frequenzweiche automatisch Automatik 2 3 4 Wege Trennfrequenzen Butterworth Ordnung Tiefpass Bandpass Hochpass Polung Flankensteilheit dB Oktave Summe',
    html:`<p>Für zwei Wege brauchst du eine Hauptgruppe und eine Hochton-Gruppe. Mit einer oder zwei zusätzlichen Gruppen kannst du <b>3 Wege berechnen</b> oder <b>4 Wege berechnen</b> wählen. Dabei entstehen getrennte Kammern. Ein einzelner Subwoofer erhält hier keine aktive Weiche.</p>
    <h3>Mit einem Vorschlag beginnen</h3>
    <ol>
      <li>Öffne <b>Frequenzweiche</b>. Bei drei oder vier Wegen setzt <b>Automatik</b> die Trennfrequenzen und die Polung neu. Sichere eigene Einstellungen vor dem Vergleich.</li>
      <li>Prüfe die Einsatzbereiche beider Chassis an jedem Übergang. Achte beim Hochtöner besonders auf die empfohlene Mindestfrequenz und Filterordnung.</li>
      <li>Gib die Frequenzen aufsteigend ein. Erste Ordnung bedeutet 6 dB je Oktave und Flanke, zweite Ordnung 12 dB. Vergleiche die Summe rund um jede Trennung.</li>
    </ol>
    <p>Der Bass erhält einen Tiefpass, die mittleren Wege jeweils einen Bandpass und der Hochton einen Hochpass. Die Bauteilwerte beruhen auf den Nennlasten der Gruppen. Reale Impedanz und akustische Phase können die Summe deutlich verändern. Prüfe den Entwurf mit Messdaten, bevor du die Bauteile bestellst.</p>`
  },
  {
    title:'Messdaten mit Phase einlesen',group:'Akustik und Weiche',
    keywords:'FRD ZMA Messdaten Impedanz Phase Frequenzgang einlesen Hz Grad dB Ohm Polung Zeitreferenz Dateiformat CSV',
    html:`<p>Miss jeden Weg mit allen zugehörigen Chassis in der geplanten Verschaltung und im fertigen Gehäuse. Die geplante Weiche wird im Programm hinzugerechnet. Halte Mikrofonposition, Pegelbezug und Zeitreferenz über alle akustischen Messungen gleich. Beachte den zulässigen Messbereich des Hochtöners.</p>
    <h3>Zwei Dateien je Weg</h3>
    <ul>
      <li><b>FRD</b> enthält Frequenz in Hz, Schalldruckpegel in dB und Phase in Grad. Eine Beispielzeile lautet <b>1000 87.1 -175</b>.</li>
      <li><b>ZMA</b> enthält Frequenz in Hz, Impedanzbetrag in Ohm und Phase in Grad. Sortiere jede Datei nach streng steigender Frequenz. Bei Dezimalkommas trennst du die Spalten am besten mit Tabulatoren.</li>
    </ul>
    <p>Lade die Dateien unter <b>FRD / ZMA</b> oder <b>FRD / ZMA je Weg</b>. Eine Vierwegebox benötigt acht Dateien. Alle Trennfrequenzen sollten im gemeinsamen Messbereich liegen. Setze zusätzliche Pegelkorrektur und Versatz zunächst auf null, wenn die Messung diese Unterschiede schon enthält.</p>
    <p>Vergleiche Summe und Impedanzminimum. Exportiere die Ergebnisse als CSV und bewahre die Messdateien separat auf. Die Messreihen bleiben nur für die laufende Sitzung geladen.</p>`
  },
  {
    title:'Platine und Anschlüsse kontrollieren',group:'Akustik und Weiche',
    keywords:'Platine Leiterplatte PCB Lötaugen Anschlüsse Schaltplan Verdrahtung Teileliste Stückliste Weichenpaket KiCad SPICE Gerber Excellon Bohrdaten Spule Kondensator',
    html:`<p>Wechsle zu <b>Platine</b>. Die Weiche versorgt eine Box. Am Eingang J1 liegt auf Pin 1 das Verstärkerplus, auf Pin 2 das Minus. Für jedes Chassis gibt es ein eigenes Lötaugenpaar. Bei vier Tieftönern findest du beispielsweise J2A bis J2D.</p>
    <h3>Verdrahtung verfolgen</h3>
    <p>Öffne <b>Weichenpaket</b> und vergleiche Bestueckung.svg mit Verdrahtung.svg. Gehe von jeder Kennung auf der Schallwand zum zugehörigen Anschluss. Beachte die angegebene Polung. Die Leiterbahnen verbinden die Gruppen bereits passend zur gewählten Schaltung. Gemeinsame Rückleitungen können bei einer Reihenschaltung einzelne Chassis überbrücken.</p>
    <h3>Vor der Fertigung</h3>
    <ol>
      <li>Prüfe das Board in KiCad mit den tatsächlichen Baugrößen, Anschlussabständen und Spulenachsen. Kontrolliere Befestigung und Platz im Gehäuse.</li>
      <li>Vergleiche Gerber-Lagen, Umriss und beide Excellon-Bohrdateien gemeinsam in einem CAM-Viewer. Erzeuge nach Änderungen am Board alle Fertigungsdaten neu.</li>
      <li>Prüfe den bestückten Prototyp auf Durchgang, Polung und Impedanz. Vergleiche die gemessene Summe bei kleiner Leistung mit dem Entwurf.</li>
    </ol>`
  },
  {
    title:'Platten an CM Nesting übergeben',group:'Werkstatt',
    keywords:'CM Nesting .cmnest Projekt DXF SVG AUSSEN INNEN BOHRUNG Layer Fräskontur Koordinaten Montagebohrungen Ausschnitte Konturpunkte CNC CAM Nullpunkt',
    html:`<p>Klicke auf <b>CM Nesting</b> und speichere die .cmnest-Datei. Öffne sie anschließend in CM Nesting. Im Werkstattpaket findest du dieselbe Übergabe als <b>Projekt.cmnest</b>. Material, Stärke, Stückzahlen für alle Boxen und die DXF-Quellen sind darin enthalten. Ein zusätzlicher DXF-Import würde die Platten verdoppeln.</p>
    <h3>Konturen in der Vorschau prüfen</h3>
    <ul>
      <li><b>AUSSEN</b> bezeichnet den Plattenumriss. <b>INNEN</b> enthält etwa den Korbausschnitt und den Reflexschlitz.</li>
      <li><b>BOHRUNG</b> enthält übernommene runde Befestigungsbohrungen. Vergleiche Anzahl und Durchmesser mit Bohrungen.csv und wähle in der Fertigungssoftware ein passendes Werkzeug.</li>
    </ul>
    <h3>Warum unterscheiden sich die Y-Werte?</h3>
    <p>Die Plattenansicht beginnt links oben, DXF links unten. Eine Bohrung 87 mm unter der Oberkante einer 600 mm hohen Front liegt im DXF bei Y = 513 mm. Die Tabellen für Bohrungen und Konturpunkte enthalten beide Bezüge.</p>
    <p>Die ausgegebenen Öffnungen gehen durch die Platte. Plane Taschen für bündige Flansche, Senkungen und Fasen gesondert. Prüfe vor dem ersten Fräslauf eine Probe in Restmaterial.</p>`
  },
  {
    title:'Werkstattpaket, Einkauf und Montage',group:'Werkstatt',
    keywords:'Exportieren Bauanleitung Bauplan PDF Drucken ZIP Werkstattpaket Zuschnitt Stückliste Einkauf Bezugsquellen Conrad Reichelt Pollin TME E12 CAD STL OpenSCAD Plattensatz',
    html:`<p>Wähle <b>Exportieren → Werkstattpaket</b>. Entpacke die ZIP-Datei in einen eigenen Ordner je Entwurfsstand. Bauanleitung.html lässt sich im Browser lesen. Für die gedruckte Mappe wählst du im Programm <b>Bauplan und Anleitung</b> oder drückst <b>Strg+P</b>.</p>
    <h3>Material bestellen</h3>
    <p>Öffne Einkauf.html oder Bezugsquellen.csv. Prüfe die Gesamtmengen für alle Boxen. Für elektronische Bauteile gibt es unter anderem Suchen bei Conrad, Reichelt, Pollin und TME. Vergleiche jeden angebotenen E12-Wert mit dem berechneten Sollwert. Prüfe auch Toleranz, Spulenwiderstand und Belastbarkeit. Die Lieferbarkeit kann sich ändern.</p>
    <h3>Passprobe vor dem Verleimen</h3>
    <ol>
      <li>Vergleiche Zuschnitt.csv mit dem Bauplan. Für Standardboxen zeigen STL und OpenSCAD das Gehäuse. Bei Sonderformen mit eigenen Öffnungen zeigt Plattensatz.scad die Einzelteile.</li>
      <li>Lege die Platten trocken zusammen. Setze Chassis, Kanal und Zubehör probeweise ein. Markiere Streben, Weiche und Kabelwege.</li>
      <li>Kontrolliere die Reihenfolge der Montage. Manche Innenbauteile erreichst du nach dem Schließen der letzten Wand nur noch durch den Chassisausschnitt.</li>
    </ol>`
  },
  {
    title:'Updates, Datensicherung und Tastenkürzel',group:'Programm',
    keywords:'Beenden Schließen Änderungen verwerfen speichern PayPal Unterstützung Entwickler Spende Update Updates GitHub Windows Installation Version offline HTML automatische Prüfung Hilfe Handbuch F1 Tastatur Sicherung Projekt öffnen speichern PDF Rechnerwechsel',
    html:`<p>Speichere dein Projekt vor einer Aktualisierung. In der Windows-App öffnest du <b>Updates → Jetzt prüfen</b>. Bei einer verfügbaren Version kannst du den Download bestätigen. Die Option <b>Beim Start automatisch prüfen</b> steuert die Suche nach neuen Versionen auf GitHub.</p>
    <p>Das Herzsymbol öffnet die Entwicklerseite mit Links zu GitHub und PayPal. Die Offline-Datei aktualisierst du selbst. Öffne über <b>Updates</b> die Versionshinweise auf GitHub und lade die neue HTML-Datei herunter. Behalte die bisherige Datei, bis du ein gespeichertes Projekt mit der neuen Version geprüft hast.</p>
    <h3>Was gehört in die Sicherung?</h3>
    <p>Die .cmls-Datei enthält den Entwurf und die ausgewählten Chassisdaten. Sichere zusätzlich die Originalmodelle, Messdateien und deinen eigenen Chassiskatalog. Die lokal geladenen 3D-Oberflächen bleiben im jeweiligen Programm- oder Browserprofil.</p>
    <h3>Häufige Tastenkürzel</h3>
    <ul>
      <li><b>F1</b> öffnet die Hilfe.</li>
      <li><b>Strg+O</b> öffnet ein Projekt, <b>Strg+S</b> speichert es.</li>
      <li><b>Strg+Z</b> macht eine Änderung rückgängig, <b>Strg+Y</b> wiederholt sie.</li>
      <li><b>Strg+P</b> öffnet die Ausgabe des Bauplans als PDF.</li>
    </ul>`
  }
];
GuideData.push(
 {
  title:'Bodenport mit gerader oder geneigter Front',group:'PA-Subwoofer',
  keywords:'Bodenkanal Bassreflex Schlitz Jobst JM-Sub15K v2 15SW100 B&C Doppelbass',
  html:`<p>Suche unter <b>Bauformen</b> nach „Bodenport“. Die beiden Einzelboxen starten mit dem B&amp;C 15SW100 in 4 Ω. In der Doppelbox laufen zwei Exemplare mit je 8 Ω parallel. Das ergibt 4 Ω Nennimpedanz.</p>
  <h3>Den Kanal einstellen</h3>
  <ol><li>Wähle die gerade oder geneigte Schallwand. Stelle Außenmaße, Plattenstärke und Rücksprung ein. Bei der schrägen Front wandert die Oberkante nach hinten.</li>
  <li>Wähle die lichte Schlitzhöhe und die Länge des Kanalbretts. Bei der Doppelbox teilt ein Steg den Luftweg. Die freie Fläche zählt beide Öffnungen.</li>
  <li>Trage die Verdrängung von Chassis und Einbauten ein. Vergleiche Nettovolumen und Abstimmung im Schnittmodell. Ein längeres Brett verändert beides.</li></ol>
  <p>Die Einzelboxen greifen das Bodenport-Prinzip des Jobst JM-Sub15K v2 auf. Die Maße im Programm sind eigene Auslegungen. Den Originalbauplan und die DSP-Daten erhältst du separat bei Jobst.</p>
  <p>Beim schrägen Zuschnitt gilt die Bohrposition auf dem flach liegenden Rohling. Beachte den Versatz aus <b>Bodenport.csv</b>.</p>`
 },
 {
  title:'Gefaltetes 18-Zoll-Basshorn',group:'PA-Subwoofer',
  keywords:'Achenbach Falthorn RCF L18P300 Schallweg Mund V4 Gehrungen Faltbretter Brettecken',
  html:`<p>Suche unter <b>Bauformen</b> nach „Achenbach“. Das Beispiel mit dem RCF L18P300 misst 536 × 1.000 × 1.000 mm. Die 16 Bretter bilden die Rückkammer, den gefalteten Schallweg und die Aussteifung am Mund.</p>
  <h3>Die Faltung anzeichnen</h3>
  <ol><li>Übertrage die Eckpunkte aus <b>Brettecken.csv</b> auf die erste Seitenwand. Der räumliche Nullpunkt liegt außen vorn links unten. Y läuft nach hinten, Z nach oben.</li>
  <li>Schneide zuerst die Rohlinge zu. <b>Faltbretter.csv</b> enthält Bezugslängen und Winkel ab Rechteckschnitt. Einige Winkel übersteigen 45°. Prüfe sie an Restholz.</li>
  <li>V4 trägt den Treiber. Für den rückseitigen Einbau des RCF sind 418 mm Durchmesser vorgesehen. Prüfe den Abstand des Magneten zur Kammerwand.</li></ol>
  <p>In der veröffentlichten Zeichnung und der Materialliste von Dieter Achenbach stehen für F1 unterschiedliche Werte von 443 und 444 mm. Aus den Schnittpunkten ergeben sich in diesem Entwurf 443,56 mm. Der Quersteg M2 besteht aus zwei Hälften.</p>
  <p>Die Simulation schätzt den relativen Mundpegel mit einem eindimensionalen Modell. Raumeinfluss und Maximalpegel bleiben offen.</p>`
 },
 {
  title:'PA-Bandpass mit einer oder zwei Membranen',group:'PA-Subwoofer',
  keywords:'18Sound 12LW1400 21LW1400 18NLW9601 21NLW9601 doppelt Kammer Reflexrohre parallel',
  html:`<p>Unter <b>Bauformen → PA-Bandpass</b> findest du 1 × 12″, 1 × 21″, 2 × 18″ und 2 × 21″. Die Doppelboxen nutzen eine gemeinsame mittlere Kammer A. Die Magnete liegen in zwei getrennten Kammern B.</p>
  <h3>Abstimmungen vergleichen</h3>
  <ol><li>Lege die Breite von Kammer A fest. Kontrolliere das Volumen und die Einbautiefe <b>je</b> Kammer B. Berücksichtige die Verdrängung zusätzlicher Streben und Anschlüsse.</li>
  <li>Stelle die Rohre beider Kammerseiten ein. Die Länge zählt ab der Außenseite der Front. Innen- und Außendurchmesser stehen in <b>Reflexrohre.csv</b>.</li>
  <li>Speichere eine Variante mit beiden Rohrgruppen. Setze anschließend den Innendurchmesser von B auf 0. Die Rückkammern sind jetzt geschlossen. Vergleiche beide Kurven und speichere die zweite Variante unter anderem Namen.</li></ol>
  <p>Die Grafik zeigt den relativen Summenpegel. Die Bandgrenzen eignen sich zum Vergleichen. Hub, Strömungsgeräusch und Belastbarkeit müssen am Aufbau geprüft werden. Halte für jeden Treiber eine dicht verschließbare Montageöffnung frei.</p>`
 },
 {
  title:'Trapez-Topteil mit Hochtonhorn',group:'PA-Topteile',
  keywords:'Beyma 10CMV2 12CMV2 15CMV2 CD-11Fe CD10Nd CD-11Nd TD-194 Gehrungen Rückbreite Reflexrohre',
  html:`<p>Unter <b>Bauformen → PA-Topteile</b> wählst du einen 10-, 12- oder 15-Zoll-Tiefmitteltöner. Alle drei Vorlagen starten mit zwei Boxen. Unter <b>Hochtonhorn TD-194</b> wählst du je Box einen Kompressionstreiber von Beyma. Zur Auswahl stehen CD-11Fe, CD-11Nd und CD10Nd.</p>
  <h3>Zuschnitt und Einbau</h3>
  <p>Die hintere Breite bestimmt die Neigung der Seiten. Deckel und Boden haben bereits die Trapezkontur. Die Wandplatten werden als Rohlinge ausgegeben. Schneide die senkrechten Kanten anschließend nach <b>Gehrungen.csv</b> schräg an. Bei der Front ist die Außenseite breiter, bei der Rückwand die Innenseite.</p>
  <p>Für das 202 × 202 mm große Horn ist ein Durchbruch von 177 × 177 mm vorgesehen. Prüfe den tatsächlichen Flansch vor dem Fräsen. Unter dem Tieftöner sitzen zwei gleiche Reflexrohre.</p>
  <h3>Die Trennung abstimmen</h3>
  <p>Die Simulation zeigt den Bass. <b>Frequenzweiche</b> und <b>Platine</b> verwenden eine elektrische Trennung mit 12 dB pro Oktave ab 1.500 Hz. Starte bei 2.000 Hz. Prüfe den Pegelunterschied, die Phasenlage und den Impedanzverlauf mit beiden Chassis im Gehäuse, bevor du die Weiche fertigst.</p>`
 }
);

GuideData.push({
 title:'PA-Chassis wechseln und Einbau prüfen',group:'Einbau und CAD',
 keywords:'Bauform wechseln rechts 3D Falthorn CAD innen Geometrie passt Maße anpassen Treiber ersetzen 18NLW9601 RCF L18P300 Schallweg',
 html:`<p>Öffne <b>Neu</b>, suche „Achenbach“ und wähle das gefaltete 18-Zoll-Basshorn. Die Vorlage enthält den RCF L18P300. Für eine Variante mit einem anderen Chassis gehe so vor.</p>
 <ol><li>Klicke links unter <b>Bestückung</b> auf <b>Chassis wechseln</b>. Suche „18NLW9601“ und klicke in der Zeile von 18Sound auf <b>Ersetzen</b>.</li>
 <li>Die Einbauhülle stößt an die Rückkammer. Vergleiche den Vorschlag mit dem vorhandenen Platz. <b>Mit passenden Maßen einsetzen</b> ändert Treiber und Gehäuse gemeinsam. Mit <b>Abbrechen</b> bleibt die bisherige Box erhalten.</li>
 <li>Wechsle zu <b>CAD innen</b>. Drehe das Modell mit der Maus und zoome mit dem Mausrad. Schalte die Außenwände aus. Unter <b>Seite</b> siehst du die Lage des Magneten. Der blau gestrichelte Schallweg lässt sich einblenden.</li></ol>
 <p>Der Vorschlag prüft die Geometrie. Die bisherige Verdrängung bleibt eingetragen. Passe sie an das neue Chassis an und überprüfe die Simulation. Mit <b>Strg+Z</b> nimmst du den Wechsel samt Maßänderung zurück.</p>
 <p>Bei Paaren in einer Doppelbox ersetzt du beide Tieftöner gemeinsam. Beim Topteil hat der Kompressionstreiber eine eigene Auswahlliste unter dem TD-194.</p>`
});

GuideData.push({
 title:'Volumen berechnen und Kurven lesen',group:'Gehäuse und Simulation',
 keywords:'Litervorschlag Volumenberechnung Volumen berechnen Nettovolumen Kammer Ziel Qtc Bassreflex Fb Frequenzgang FRD Messung CAD innen Bandpass',
 html:`<p>Öffne rechts unter <b>Gehäuse</b> die Funktion <b>Volumen berechnen</b>. Oben steht die Bilanz für eine Box. Jede Zeile gilt für einen Raum. Bei „2 ×“ zählt die Summe beide Räume. Die Anzahl der Boxen betrifft nur den Materialbedarf.</p>
 <ol><li><b>Geschlossen und Bassreflex.</b> Prüfe den Vorschlag oder gib dein Nettoziel je Kammer ein. Geschlossen ergibt sich das Ziel aus Qtc, Qts, Vas und der Chassisanzahl. Bei Bassreflex sucht das Programm einen Kompromiss aus Tiefgang, Pegelverlauf und Platzbedarf. Zum Festhalten der Abstimmung entferne den Haken bei „Fb automatisch abstimmen“.</li>
 <li><b>Sonderformen.</b> Bei Bodenports und Trapez-Topteilen berechnet die Software eine Tiefe bei festem Kanal. Beim Bandpass kannst du die Ziele für A und B getrennt setzen. Beim Horn gibst du die Rückkammer vor. Bei H- und W-Dipolen kannst du die offenen Kanäle in Bruttolitern auslegen. Die offene Schallwand hat keine Kammer.</li>
 <li>Klicke auf <b>Neu berechnen</b>. Vergleiche Ziel und Vorschlag. Das Chassis kann eine größere Kammer brauchen. Erst <b>Maße übernehmen</b> ändert den Entwurf. Strg+Z macht den Schritt rückgängig.</li></ol>
 <p>Unter der Zeichnung und unter <b>CAD innen</b> zeigt die Legende, was die Kurve beschreibt. Mit der Maus liest du Werte ab. <b>FRD laden</b> zeigt eine eigene Messung mit Frequenz, Pegel und Phase im Bereich 10 bis 500 Hz. Sie ist auf ihr Maximum bezogen und gilt bis zur nächsten Projektänderung. Beim W-Dipol ersetzt sie die Kanalgrafik.</p>`
});
