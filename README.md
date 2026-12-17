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

Sonderfertigkeiten / Manöver (DSA 4.1, Wege des Schwertes / MBK):
- Wuchtschlag: Ansage X –X auf AT, +X TP (ohne SF nur halbe Ansage)
- Finte: Ansage X –X auf AT, –X auf die Abwehr (PA/Ausweichen) des Ziels
- Sturmangriff: –4 AT (4 Schritt Anlauf, Reaktion aufgeben), TP +4 + GS
- Hammerschlag: –8 AT (höhere INI, kein Schild beim Ziel, Reaktion aufgeben), TP inkl. Aufschlägen verdreifacht, keine Parade möglich
- Angriff zum Niederwerfen: –4 AT; TP > KK: KK-Probe (misslungen: am Boden, INI –2W6), TP > 2×KK automatisch am Boden
- Todesstoß: –8 AT (Dolche/Fechtwaffen/Speere, + halber RS des Ziels), RS wird umgangen, TP verdoppelt, mind. 2 Wunden
- Gezielter Stich: –4 AT (Dolche/Fechtwaffen/Speere, + halber RS), RS wird umgangen, mind. 1 Wunde
- Betäubungsschlag: Stäbe –2, Hiebwaffen/Kettenstäbe –4, andere Waffen –8 (TP(A) –2); SP(A) > KO: KO-Probe, sonst 1W6 SR bewusstlos, > 2×KO sofort
- Befreiungsschlag: –4 je Gegner (max. 3, Reaktion aufgeben), Gegner: TP, INI –1W6, um 1 DK zurückgedrängt
- Entwaffnen: –8 AT (benötigt SF Finte, kein Schild), Ziel: KK+8-Probe, sonst Waffe verloren
- Umreißen: –8 AT (kein Schild/Parierwaffe), Ziel nur eingeschränkt reagierbar, sonst GE-Probe, sonst am Boden
- Schildspalter: –8 AT (um den PA-Bonus des Schildes erleichtert), Bruchtest +4 für den Schild

Nicht abgebildet sind Mehrfachangriffe (Klingensturm, Doppelangriff, Tod von
Links) und mehr Kampfrunden laufende Manöver (Ausfall), da sie über die
Einzel-Proben-Berechnung dieses Rechners hinausgehen.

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
