# DSA 4.1 Kampf-Rechner

Statische, tablet-optimierte Web-App (reines HTML/CSS/JS, ohne Backend und ohne
Abhängigkeiten) mit zwei Rechnern: **Fernkampf** und **Nahkampf**. Alle Zuschläge
sind große Touch-Schaltflächen; das Ergebnis wird live berechnet und aufgeschlüsselt.

Alle Werte stammen aus **Wege des Schwertes** (DSA 4.1, 2. Auflage 2011). Die
Vorzeichen folgen dem Regelwerk: **positiv = Zuschlag (erschwert)**, negativ =
Erleichterung. Mit eingetragenem FK-/AT-/PA-Wert zeigt der Rechner direkt, welcher
W20-Wurf gelingt.

## Fernkampf (WdS S. 93–99, Waffenliste S. 130)

- **Waffe (optional)**: alle Fernwaffen der Waffenliste. Mit Schrittzahl wird die
  Entfernungsklasse automatisch bestimmt und der TP-Modifikator der Reichweite
  angezeigt. Waffen ohne Klasse „sehr nah“ werden berücksichtigt.
- **Entfernung**: sehr nah −2, nah ±0, mittel +4, weit +8, extrem weit +12
- **Zielgröße**: winzig +8, sehr klein +6, klein +4, mittel +2, groß ±0, sehr groß −2;
  je Klasse kleiner als winzig weitere +2
- Folgende Umstände verschieben die **effektive Zielgröße** (Klassen werden summiert):
  - Deckung: halb (großer Schild) 1 kleiner, dreiviertel (sehr großer Schild) 2 kleiner
  - Bewegung: unbeweglich 2 größer, stillstehend 1 größer, leicht ±0, schnell 1 kleiner,
    sehr schnell / Haken 2 kleiner
  - Licht: Dämmerung 1, Mondlicht 2, Sternenlicht 3, Finsternis 4 kleiner;
    unsichtbares Ziel 4 kleiner; Dunst 1, Nebel 2 kleiner
  - Dämmerungssicht / Nachtsicht halbieren, Nachtblind verdoppelt den Lichtzuschlag
- **Kampfgetümmel**: +2 pro Beteiligtem, im Handgemenge +3 (kein Bewegungsmodifikator)
- **Schnellschuss** +2 (Scharfschütze +1, Meisterschütze ±0); **zweiter Schuss** +4 / Wurf +2
- **Zielen**: −1 je 2 Aktionen (Scharf-/Meisterschütze je Aktion), max. −4, senkt nur
  andere Zuschläge
- **Fernkampfangriff mit Ansage**: halbe Ansage als TP (Scharf-/Meisterschütze volle),
  zusätzliche Aktionen werden angezeigt
- **Trefferzonen** (optional): gezielter Schuss für Zwei- und Vierbeiner nach SF-Stufe
- Seitenwind +4/+8, Steilschuss nach unten +2 / oben +4 (Wurf +8), unter Wasser +3,
  persönliche Fernwaffe, Entfernungssinn
- **Vom Reittier**: stehend +2 (nicht Armbrust), Schritt +4, Trab unmöglich, Galopp +8,
  ohne Sattel +4; Wurfwaffen und SF Berittener Schütze halbieren
- **Improvisierte Wurfwaffen**: +3 je Größenklasse ab sehr groß ±0
- Übersteigen die Zuschläge den FK-Wert, geht der Schuss automatisch daneben (Hinweis).

## Nahkampf (WdS S. 57–66, 100–104)

Getrennte Zuschläge auf **AT und PA**.

- **Manöver**: Ausfall, Sturmangriff, Hammerschlag, Niederwerfen, Todesstoß und
  Gezielter Stich (mit RS und Schild-WM des Gegners), Betäubungsschlag,
  Stumpfer Schlag, Befreiungsschlag, Entwaffnen, Umreißen, Schildspalter, jeweils
  mit ihren Wirkungen und Hinweisen, ob Wuchtschlag/Finte kombinierbar sind
- **Wuchtschlag / Finte** als Ansage; ohne SF halbe Wirkung, mit SF volle
- Warnung, wenn die gesamte Ansage den AT-Wert übersteigt
- **Position**: kniend +1/+1, liegend +3/+3; Gegner kniend AT −1, am Boden −3,
  fliegend +2/+4, überrumpelt −5, wehrlos −8, unbeweglich −10; Überzahl; falsche Hand
- **Sicht**: Mondlicht +3, Sternenlicht +5, Dunkelheit +8, unsichtbar +6 (je AT/PA),
  mit Dämmerungssicht / Nachtsicht
- **Umgebung**: Wasser (mit SF Kampf im Wasser), beengte Umgebung nach Waffenart
- **Kampf zu Pferd**: Reiterkampf AT −3, Zweihandwaffe gegen Fußkämpfer +8,
  Fußkämpfer gegen Reiter +3 / gegen Pferd −3, Zweihand/Schild vom Pferd

Alle Eingaben und Kampfwerte werden lokal im Browser gespeichert (localStorage).
Seltener gebrauchte Abschnitte sind einklappbar.

## Nutzung

Ordner z. B. ins Webroot kopieren und `index.html` aufrufen oder lokal direkt im
Browser öffnen. Optimiert für Touch/Tablet (Schaltflächen ab 48 px, im Querformat
zweispaltig).
