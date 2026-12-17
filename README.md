# DSA 4.1 Kampf-Rechner

Statische, tablet-optimierte Web-App (reines HTML/CSS/JS, ohne Backend und ohne
Abhängigkeiten) mit zwei Rechnern (Tabs): Fernkampf und Nahkampf. Alle
Erschwernisse und Erleichterungen als große Touch-Optionen; die kumulierte
Modifikation auf die Probe wird live berechnet und aufgeschlüsselt.

## Nahkampf-Rechner (DSA 4.1)

- Kampfgetümmel: –2
- Zielgröße: winzig –8, klein –4, mittel ±0, groß +4, riesig +8 (wirkt auf die AT)
- Position des Angreifers: höher +2 / niedriger –2
- Zustand des Angreifers: kniend –2, liegend –4
- Bewegung des Angreifers: gehen –2, rennen –4
- Zustand des Ziels: liegend +2, wehrlos +4
- Sicht: Stufe 1 –2, Stufe 2 –4, Stufe 3 –6, Stufe 4 (unsichtbar) = nur Glückstreffer
- Kampf vom Reittier: mit SF Reitkampf ±0, ohne –2

Sonderfertigkeiten / Manöver (DSA 4.1, Kodex des Schwertes):
- Wuchtschlag I–III: –2/–4/–6 auf AT, dafür +2/+4/+6 TP
- Finte I–III: –2/–4/–6 auf AT, Ziel –2/–4/–6 auf seine Abwehr (PA)
- Sturmangriff: +2 AT
- Hammerschlag: –4 AT, Ziel kann nicht parieren, nur ausweichen

Optional kann der Basis-AT des Angreifers eingetragen werden; die effektive AT
wird mit ausgegeben. Auswahl und AT-Wert werden lokal im Browser gespeichert
(localStorage). Der aktive Tab wird ebenfalls gemerkt.

## Fernkampf-Rechner (DSA 4.1)

- Distanz: nah +2 / mittel ±0 / weit –2 (plus TP-Modifikator +1/–1)
- Zielgröße: winzig –8, klein –4, mittel ±0, groß +4, riesig +8
- Deckung: halb = Ziel eine Größenkategorie kleiner, voll = zwei kleiner
- Bewegung des Ziels: still +2, leicht ±0, schnell –2; Haken zusätzlich –4
- Bewegung des Schützen: gehen –2, rennen –4
- Sicht: Stufe 1 –2, Stufe 2 –4, Stufe 3 –6, Stufe 4 (unsichtbar) = nur Glückstreffer
- Fernkampf vom Reittier: Schritt –4, Trab = nur Glückstreffer, Galopp –8
- Zielen: 1 Aktion +2, 2 Aktionen +4
- Schuss ins Kampfgetümmel: –2

Optional zuschaltbare Sonderfertigkeiten / Manöver (DSA 4.1, Kodex des Schwertes / Aventurisches Kompendium):
- Scharfschütze I–II (passiv): senkt die summierten Erschwernisse aus Distanz, Größe und Bewegung um 2 bzw. 4
- Riskanter Schuss: bis zu 4 Punkte Erschwernis ignorieren
- Präziser Schuss/Wurf I–III: –2/–4/–6 auf FK, dafür +2/+4/+6 TP
- Kernschuss I–III (Schuss aus der Angriffsdistanz): –4/–2/±0
- Gezielter Schuss: Regler für angesagte TP (max 4), je TP –3 auf FK und +1 TP; mit Meisterschütze nur –2 je TP

Optional kann der Basis-FK des Schützen eingetragen werden; der effektive FK
 wird mit ausgegeben. Auswahl und FK-Wert werden lokal im Browser gespeichert
(localStorage).

## Nutzung

Ordner z. B. ins Webroot kopieren und `index.html` aufrufen, oder lokal direkt
im Browser öffnen. Optimiert für Touch/Tablet (große Schaltflächen ab 52 px).
