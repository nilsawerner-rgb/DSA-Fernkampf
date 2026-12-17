# DSA 4.1 Fernkampf-Rechner

Statische, tablet-optimierte Web-App (reines HTML/CSS/JS, ohne Backend und ohne
Abhängigkeiten): Alle Erschwernisse und Erleichterungen eines Fernkampfangriffs
nach DSA 4.1 als große Touch-Optionen; die kumulierte Modifikation auf die
FK-Probe wird live berechnet und aufgeschlüsselt.

## Umfang (DSA 4.1)

- Distanz: nah +2 / mittel ±0 / weit –2 (plus TP-Modifikator +1/–1)
- Zielgröße: winzig –8, klein –4, mittel ±0, groß +4, riesig +8
- Deckung: halb = Ziel eine Größenkategorie kleiner, voll = zwei kleiner
- Bewegung des Ziels: still +2, leicht ±0, schnell –2; Haken zusätzlich –4
- Bewegung des Schützen: gehen –2, rennen –4
- Sicht: Stufe 1 –2, Stufe 2 –4, Stufe 3 –6, Stufe 4 (unsichtbar) = nur Glückstreffer
- Fernkampf vom Reittier: Schritt –4, Trab = nur Glückstreffer, Galopp –8
- Zielen: 1 Aktion +2, 2 Aktionen +4
- Schuss ins Kampfgetümmel: –2

Optional kann der Basis-FK des Schützen eingetragen werden; der effektive FK
 wird mit ausgegeben. Auswahl und FK-Wert werden lokal im Browser gespeichert
(localStorage).

## Nutzung

Ordner z. B. ins Webroot kopieren und `index.html` aufrufen, oder lokal direkt
im Browser öffnen. Optimiert für Touch/Tablet (große Schaltflächen ab 52 px).
