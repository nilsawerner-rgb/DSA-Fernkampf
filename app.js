'use strict';

/*
 * DSA 4.1 Kampf-Rechner
 * Alle Werte nach Wege des Schwertes (2. Auflage 2011), Kapitel Fernkampf (S. 93–99),
 * Besondere Kampfsituationen (S. 57 f.), Kampfaktionen und Manöver (S. 58–66) und
 * Der Kampf zu Pferd (S. 100–104).
 *
 * Vorzeichen wie im Regelwerk: positiver Wert = Zuschlag (Probe erschwert),
 * negativer Wert = Erleichterung.
 */

// ---------------------------------------------------------------- Hilfen

const half = n => Math.round(n / 2); // kaufmännisch, wie im WdS-Beispiel (5 → 3)

function fmt(v) {
  if (v > 0) return '+' + v;
  if (v < 0) return '−' + Math.abs(v);
  return '±0';
}

function cls(v) { return v > 0 ? 'bad' : v < 0 ? 'good' : 'zero'; }

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// ---------------------------------------------------------------- Fernwaffen (WdS S. 130)
// r = Reichweiten sehr nah / nah / mittel / weit / extrem weit (Schritt), tp = TP-Modifikator je Klasse

const WEAPONS = [
  ['blasrohr', 'Blasrohr', 'Blasrohr', [2, 5, 10, 20, 40], [0, 0, 0, 0, -2]],
  ['borndorn', 'Borndorn', 'Wurfmesser', [2, 4, 6, 8, 15], [1, 0, 0, 0, -1]],
  ['dolch', 'Dolch (improvisiert)', 'Wurfmesser', [1, 3, 5, 7, 10], [0, 0, 0, -1, -1], { improv: true }],
  ['wurfdolch', 'Wurfdolch', 'Wurfmesser', [2, 4, 6, 8, 15], [1, 0, 0, 0, -1]],
  ['wurfmesser', 'Wurfmesser', 'Wurfmesser', [2, 4, 6, 8, 15], [1, 0, 0, 0, -1]],
  ['wurfscheibe', 'Wurfscheibe, -ring', 'Wurfmesser', [2, 4, 8, 12, 20], [1, 0, 0, 0, 0]],
  ['dschadra', 'Dschadra', 'Wurfspeer', [5, 10, 15, 25, 40], [3, 2, 1, 0, 0]],
  ['efferdbart', 'Efferdbart', 'Wurfspeer', [3, 6, 10, 15, 25], [2, 1, 0, -1, -2]],
  ['holzspeer', 'Holzspeer', 'Wurfspeer', [5, 10, 15, 25, 40], [1, 0, 0, -1, -2]],
  ['speer', 'Speer', 'Wurfspeer', [5, 10, 15, 25, 40], [1, 0, 0, -1, -2]],
  ['speerschleuder', 'Speerschleuder', 'Wurfspeer', [0, 15, 30, 60, 100], [null, 1, 0, 0, -1]],
  ['stabschleuder', 'Stabschleuder', 'Wurfspeer', [0, 5, 20, 40, 60], [null, 0, 0, 0, 0], { noHorse: true }],
  ['wurfspeer', 'Wurfspeer', 'Wurfspeer', [5, 10, 15, 25, 40], [3, 1, 0, -1, -1]],
  ['schneidzahn', 'Schneidzahn', 'Wurfbeil', [0, 5, 10, 15, 30], [null, 1, 1, 0, -1]],
  ['wurfbeil', 'Wurfbeil', 'Wurfbeil', [0, 5, 10, 15, 25], [null, 1, 1, 0, -1]],
  ['wurfkeule', 'Wurfkeule', 'Wurfbeil', [0, 5, 15, 25, 40], [null, 1, 1, 1, 0]],
  ['arbalette', 'Arbalette', 'Armbrust', [10, 20, 30, 60, 100], [2, 1, 0, -1, -2]],
  ['arbalone', 'Arbalone', 'Armbrust', [15, 30, 60, 120, 250], [4, 2, 0, -1, -3], { noHorse: true }],
  ['balestra', 'Balestra', 'Armbrust', [10, 20, 30, 50, 60], [2, 1, 0, 0, -1]],
  ['balestrina', 'Balestrina', 'Armbrust', [2, 4, 8, 15, 25], [2, 1, 0, 0, -1]],
  ['ballaester', 'Balläster', 'Armbrust', [10, 20, 30, 60, 100], [3, 1, 0, -1, -1]],
  ['eisenwalder', 'Eisenwalder', 'Armbrust', [5, 10, 15, 20, 40], [1, 0, 0, 0, -1]],
  ['leichteArmbrust', 'Leichte Armbrust', 'Armbrust', [10, 15, 25, 40, 60], [1, 1, 0, 0, -1]],
  ['windenarmbrust', 'Windenarmbrust', 'Armbrust', [10, 30, 60, 100, 180], [4, 2, 0, -1, -3]],
  ['elfenbogen', 'Elfenbogen', 'Bogen', [10, 25, 50, 100, 200], [3, 2, 1, 1, 0]],
  ['kompositbogen', 'Kompositbogen', 'Bogen', [10, 20, 35, 50, 80], [2, 1, 1, 0, 0]],
  ['kriegsbogen', 'Kriegsbogen', 'Bogen', [10, 20, 40, 80, 150], [3, 2, 1, 0, 0]],
  ['kurzbogen', 'Kurzbogen', 'Bogen', [5, 15, 25, 40, 60], [1, 1, 0, 0, -1]],
  ['langbogen', 'Langbogen', 'Bogen', [10, 25, 50, 100, 200], [3, 2, 1, 0, -1], { noHorse: true }],
  ['reiterbogen', 'Orkischer Reiterbogen', 'Bogen', [5, 15, 30, 60, 100], [3, 1, 0, -1, -2]],
  ['fledermaus', 'Fledermaus', 'Schleuder', [0, 5, 10, 15, 25], [null, 0, 0, 0, -1]],
  ['granatapfel', 'Granatapfel', 'Schleuder', [0, 5, 10, 15, 20], [null, null, null, null, null]],
  ['kettenkugel', 'Kettenkugel', 'Schleuder', [0, 2, 5, 8, 15], [null, 1, 0, 0, 0]],
  ['lasso', 'Lasso', 'Schleuder', [0, 2, 5, 10, 15], [null, 0, 0, -1, -2]],
  ['schleuder', 'Schleuder', 'Schleuder', [0, 5, 15, 25, 40], [null, 0, 0, 0, 0]],
  ['wurfnetz', 'Wurfnetz', 'Schleuder', [0, 0, 0, 5, 5], [null, null, null, null, null]],
  ['wurfnetzSchwer', 'Schweres Wurfnetz', 'Schleuder', [0, 0, 0, 5, 5], [null, null, null, null, null]],
  ['diskus', 'Diskus', 'Diskus', [5, 10, 20, 30, 60], [1, 0, 0, 0, -1]],
  ['jagddiskus', 'Jagddiskus', 'Diskus', [5, 10, 20, 30, 60], [1, 0, 0, 0, -1]],
  ['kampfdiskus', 'Kampfdiskus', 'Diskus', [10, 20, 30, 45, 60], [1, 0, 0, 0, 0]],
  ['stein', 'Stein, Flasche (improvisiert)', 'Improvisiert', [1, 2, 4, 8, 12], [0, 0, 0, -1, -1], { improv: true }],
].map(([id, name, talent, r, tp, extra]) => Object.assign({
  id, name, talent, r, tp,
  // Wurfwaffen: halbierte Reittier-Zuschläge, 2. Wurf +2, Steilwurf nach oben +8
  wurf: ['Wurfmesser', 'Wurfspeer', 'Wurfbeil', 'Diskus', 'Improvisiert'].includes(talent) ||
        ['lasso', 'wurfnetz', 'wurfnetzSchwer', 'granatapfel'].includes(id),
}, extra || {}));

const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map(w => [w.id, w]));

const DIST = [
  { id: 'sehrnah', label: 'Sehr nah', mod: -2 },
  { id: 'nah', label: 'Nah', mod: 0 },
  { id: 'mittel', label: 'Mittel', mod: 4 },
  { id: 'weit', label: 'Weit', mod: 8 },
  { id: 'extrem', label: 'Extrem weit', mod: 12 },
];

const SIZES = [
  { id: 'sehrgross', label: 'Sehr groß', sub: 'Scheunentor, Drache, Elefant, Riese' },
  { id: 'gross', label: 'Groß', sub: 'Pferd, Steppenrind, Oger, Troll' },
  { id: 'mittel', label: 'Mittel', sub: 'Mensch, Elf, Ork, Goblin, Zwerg' },
  { id: 'klein', label: 'Klein', sub: 'Wolf, Reh, Schaf' },
  { id: 'sehrklein', label: 'Sehr klein', sub: 'Schlange, Fasan, Katze, Rabe' },
  { id: 'winzig', label: 'Winzig', sub: 'Münze, Drachenauge, Maus, Kröte' },
];
const SIZE_NAMES = SIZES.map(s => s.label.toLowerCase());

const ZONES = {
  zweibeiner: [
    { id: 'kopf', label: 'Kopf', v: [10, 7, 5] },
    { id: 'brust', label: 'Brust', v: [6, 4, 3] },
    { id: 'arme', label: 'Arme', v: [10, 7, 5] },
    { id: 'bauch', label: 'Bauch', v: [6, 4, 3] },
    { id: 'beine', label: 'Beine', v: [8, 5, 4] },
    { id: 'handfuss', label: 'Hand / Fuß', v: [16, 11, 8] },
    { id: 'augeherz', label: 'Auge / Herz', v: [20, 13, 10] },
  ],
  vierbeiner: [
    { id: 'rumpf', label: 'Rumpf', v: [4, 3, 2] },
    { id: 'bein', label: 'Bein', v: [10, 7, 5] },
    { id: 'verwundbar', label: 'Verwundbare Stelle', v: [12, 8, 6] },
    { id: 'kopf', label: 'Kopf', v: [16, 11, 8] },
    { id: 'sinne', label: 'Sinnesorgane', v: [16, 11, 8] },
  ],
};

function currentWeapon(s) { return WEAPON_BY_ID[s.waffe] || null; }
function sfLevel(s) { return s.sf === 'meister' ? 2 : s.sf === 'scharf' ? 1 : 0; }
function isWurf(s) { const w = currentWeapon(s); return w ? w.wurf : s.waffenart === 'wurf'; }
function isImprov(s) { const w = currentWeapon(s); return w ? !!w.improv : !!s.improv; }

// Entfernungsklasse aus Waffe + Schritt (falls eingetragen), sonst manuelle Wahl
function distIndex(s) {
  const w = currentWeapon(s);
  if (w && s.schritt > 0) {
    let i = w.r.findIndex(r => r > 0 && s.schritt <= r);
    if (i === -1) i = 5; // jenseits extrem weit
    return i;
  }
  let i = DIST.findIndex(d => d.id === s.distanz);
  if (w && i === 0 && w.r[0] === 0) i = 1; // Waffe ohne Klasse 'sehr nah'
  return i;
}

// ---------------------------------------------------------------- Fernkampf: Eingaben

const FK_SECTIONS = [
  {
    title: 'Waffe', open: true, controls: [
      {
        id: 'waffe', type: 'select', title: 'Fernwaffe (optional, WdS S. 130)', def: '',
        options: [{ id: '', label: '— keine Waffe gewählt —' }].concat(
          WEAPONS.map(w => ({ id: w.id, label: w.name, group: w.talent }))),
        note: s => {
          const w = currentWeapon(s);
          return w ? 'Reichweiten ' + w.r.join(' / ') + ' Schritt · TP-Mod. ' +
            w.tp.map(t => t === null ? '–' : fmt(t).replace('±0', '0')).join(' / ') +
            (w.wurf ? ' · Wurfwaffe' : ' · Schusswaffe') : 'Mit Waffe wird die Entfernungsklasse aus der Schrittzahl bestimmt und der TP-Modifikator angezeigt.';
        },
      },
      {
        id: 'schritt', type: 'number', title: 'Entfernung in Schritt', def: '', min: 0, max: 999, placeholder: 'z. B. 30',
        showIf: s => !!currentWeapon(s),
      },
      {
        id: 'waffenart', type: 'single', title: 'Waffenart', def: 'schuss', showIf: s => !currentWeapon(s),
        options: [{ id: 'schuss', label: 'Schusswaffe' }, { id: 'wurf', label: 'Wurfwaffe' }],
      },
      {
        id: 'improv', type: 'toggle', title: 'Improvisierte Wurfwaffe', def: false, showIf: s => !currentWeapon(s) && s.waffenart === 'wurf',
        label: 'Improvisiert (Stein, Flasche, Dolch …)', note: 'Größen-Zuschläge steigen um 3 statt 2 Punkte je Klasse, ab ±0 bei sehr groß; keine Ansage möglich.',
      },
    ],
  },
  {
    title: 'Entfernung', open: true, sum: s => DIST[Math.min(distIndex(s), 4)].mod, controls: [
      {
        id: 'distanz', type: 'single', def: 'nah',
        options: DIST.map((d, i) => ({
          id: d.id, label: d.label, badge: fmt(d.mod),
          sub: s => { const w = currentWeapon(s); return w ? (w.r[i] === 0 ? 'nicht möglich' : 'bis ' + w.r[i] + ' Schritt') : ''; },
          active: s => Math.min(distIndex(s), 4) === i,
          disabled: s => { const w = currentWeapon(s); return !!w && w.r[i] === 0; },
        })),
        onPick: s => { s.schritt = ''; },
      },
    ],
  },
  {
    title: 'Zielgröße und Deckung', open: true, controls: [
      { id: 'groesse', type: 'single', def: 'mittel', options: SIZES.map((z, i) => ({ id: z.id, label: z.label, sub: z.sub, badge: fmt(2 * i - 2) })) },
      {
        id: 'deckung', type: 'single', title: 'Deckung', def: 'keine',
        options: [
          { id: 'keine', label: 'Keine' },
          { id: 'halb', label: 'Halbe Deckung', sub: 'auch großer Schild', badge: '1 Kl. kleiner' },
          { id: 'dreiviertel', label: 'Dreivierteldeckung', sub: 'auch sehr großer Schild', badge: '2 Kl. kleiner' },
        ],
      },
    ],
  },
  {
    title: 'Bewegung des Ziels', open: true, controls: [
      {
        id: 'bewegung', type: 'single', def: 'leicht',
        note: s => s.getuemmel !== 'kein' ? 'Bei Schüssen ins Kampfgetümmel entfällt der Bewegungsmodifikator.' : 'Grundannahme ist „leichte Bewegung“. Haken schlagen können nur intelligente Wesen (und Hasen).',
        options: [
          { id: 'unbeweglich', label: 'Unbeweglich', sub: 'Fenster, Zielscheibe', badge: '2 Kl. größer' },
          { id: 'still', label: 'Steht still', sub: 'ahnungslos, grasend', badge: '1 Kl. größer' },
          { id: 'leicht', label: 'Leichte Bewegung', badge: '±0' },
          { id: 'schnell', label: 'Schnelle Bewegung', badge: '1 Kl. kleiner' },
          { id: 'sehrschnell', label: 'Sehr schnell / Haken', sub: 'quer, GS 10+, Zickzack', badge: '2 Kl. kleiner' },
        ],
      },
    ],
  },
  {
    title: 'Sicht', open: true, controls: [
      {
        id: 'licht', type: 'single', title: 'Licht', def: 'tag',
        options: [
          { id: 'tag', label: 'Tageslicht' },
          { id: 'daemmerung', label: 'Dämmerung', badge: '1 Kl. kleiner' },
          { id: 'mond', label: 'Mondlicht', badge: '2 Kl. kleiner' },
          { id: 'stern', label: 'Sternenlicht', badge: '3 Kl. kleiner' },
          { id: 'finsternis', label: 'Finsternis', badge: '4 Kl. kleiner' },
        ],
      },
      {
        id: 'dunst', type: 'single', title: 'Dunst / Nebel', def: 'kein',
        options: [
          { id: 'kein', label: 'Klar' },
          { id: 'dunst', label: 'Dunst', badge: '1 Kl. kleiner' },
          { id: 'nebel', label: 'Nebel', badge: '2 Kl. kleiner' },
        ],
      },
      { id: 'unsichtbar', type: 'toggle', def: false, label: 'Ziel ist unsichtbar', badge: '4 Kl. kleiner', note: 'Ersetzt den Lichtmodifikator (nicht kumulativ mit Dunkelheit).' },
      {
        id: 'sichtVorteil', type: 'single', title: 'Vor-/Nachteil des Schützen', def: 'kein',
        options: [
          { id: 'kein', label: 'Keiner' },
          { id: 'daemmerungssicht', label: 'Dämmerungssicht', sub: 'Dunkelheit halbiert' },
          { id: 'nachtsicht', label: 'Nachtsicht', sub: 'halbiert, max. +5' },
          { id: 'nachtblind', label: 'Nachtblind', sub: 'verdoppelt, max. +8' },
        ],
      },
    ],
  },
  {
    title: 'Kampfgetümmel', open: true, controls: [
      {
        id: 'getuemmel', type: 'single', def: 'kein',
        options: [
          { id: 'kein', label: 'Freies Ziel' },
          { id: 'nahkampf', label: 'Ziel im Nahkampf', sub: '+2 pro Beteiligtem' },
          { id: 'handgemenge', label: 'Ziel im Handgemenge', sub: '+3 pro Beteiligtem' },
        ],
        note: 'Geht der Schuss um höchstens den Getümmel-Zuschlag daneben, trifft er ein zufälliges Ziel im Getümmel.',
      },
      { id: 'beteiligte', type: 'slider', title: 'Beteiligte am Getümmel (inkl. Ziel)', def: 2, min: 2, max: 10, unit: ' Kämpfer', showIf: s => s.getuemmel !== 'kein' },
    ],
  },
  {
    title: 'Schütze und Aktion', open: true, controls: [
      { id: 'sf', type: 'single', title: 'Sonderfertigkeit', def: 'keine', options: [{ id: 'keine', label: 'Keine' }, { id: 'scharf', label: 'Scharfschütze' }, { id: 'meister', label: 'Meisterschütze' }] },
      {
        id: 'schnellschuss', type: 'toggle', def: false, label: 'Schnellschuss (ohne Aktion Anvisieren)',
        badge: s => fmt([2, 1, 0][sfLevel(s)]),
      },
      {
        id: 'zielen', type: 'slider', title: 'Zielen: zusätzliche Aktionen', def: 0, min: 0, max: 8, unit: ' Aktionen',
        note: s => (sfLevel(s) ? '−1 pro Aktion' : '−1 pro 2 Aktionen') + ', höchstens −4; senkt nur andere Zuschläge, nicht Ansage oder Trefferzone.',
      },
      {
        id: 'ansage', type: 'slider', title: 'Fernkampfangriff mit Ansage', def: 0, min: 0, max: 20, unit: '',
        showIf: s => s.zone === 'keine',
        note: s => ['Max. TaW; halbe Ansage als TP; Ansage/2 zusätzliche Aktionen.',
          'Max. TaW; volle Ansage als TP; Ansage/2 − 2 Aktionen (mind. 1).',
          'Max. FK-Wert; volle Ansage als TP; nur 1 zusätzliche Aktion.'][sfLevel(s)],
      },
      { id: 'zweiterSchuss', type: 'toggle', def: false, label: 'Zweiter Schuss/Wurf in dieser Kampfrunde', badge: s => isWurf(s) ? '+2' : '+4' },
      {
        id: 'persoenlich', type: 'single', title: 'Persönliche Fernwaffe', def: '0',
        note: 'Angepasste Bögen/Armbrüste (Elfenbögen sind bereits angepasst).',
        options: [{ id: '0', label: 'Nein' }, { id: '1', label: '1 Punkt', badge: '−1' }, { id: '2', label: '2 Punkte', badge: '−2' }],
      },
      { id: 'entfernungssinn', type: 'toggle', def: false, label: 'Vorteil Entfernungssinn', badge: '−2' },
    ],
  },
  {
    title: 'Umgebung', open: false, controls: [
      {
        id: 'wind', type: 'single', title: 'Seitenwind', def: 'kein',
        options: [{ id: 'kein', label: 'Kein / konstant' }, { id: 'boeig', label: 'Böig', badge: '+4' }, { id: 'stark', label: 'Stark, böig', badge: '+8' }],
      },
      {
        id: 'steil', type: 'single', title: 'Steilschuss / -wurf (ca. 60°)', def: 'kein',
        options: [
          { id: 'kein', label: 'Nein' },
          { id: 'unten', label: 'Nach unten', badge: '+2' },
          { id: 'oben', label: 'Nach oben', badge: s => isWurf(s) ? '+8' : '+4' },
        ],
        note: 'Meisterschützen ignorieren Seitenwind und Steilschüsse.',
      },
      { id: 'unterwasser', type: 'toggle', def: false, label: 'Unter Wasser', badge: '+3', note: 'Reichweiten ¼, TP −4 (außer Harpune); nur Speere und Diskusse als Wurfwaffen.' },
    ],
  },
  {
    title: 'Vom Reittier', open: false, controls: [
      {
        id: 'reittier', type: 'single', def: 'kein',
        options: [
          { id: 'kein', label: 'Zu Fuß' },
          { id: 'steht', label: 'Reittier steht', badge: '+2', sub: 'nicht für Armbrüste' },
          { id: 'schritt', label: 'Schritt / Tölt', badge: '+4' },
          { id: 'trab', label: 'Trab', sub: 'nicht möglich' },
          { id: 'galopp', label: 'Galopp', badge: '+8' },
        ],
        note: 'Wurfwaffen: halbe Zuschläge. SF Berittener Schütze halbiert nochmals und erspart die Reiten-Probe (+6 für Schusswaffen).',
      },
      { id: 'ohneSattel', type: 'toggle', def: false, label: 'Ohne Sattel und Steigbügel', badge: s => isWurf(s) ? '+2' : '+4', showIf: s => s.reittier !== 'kein' },
      { id: 'berittenerSchuetze', type: 'toggle', def: false, label: 'SF Berittener Schütze', showIf: s => s.reittier !== 'kein' },
    ],
  },
  {
    title: 'Trefferzonen (optional)', open: false, controls: [
      {
        id: 'zielart', type: 'single', title: 'Zielwesen', def: 'zweibeiner',
        options: [{ id: 'zweibeiner', label: 'Zweibeiner' }, { id: 'vierbeiner', label: 'Vierbeiner' }],
      },
      {
        id: 'zone', type: 'single', title: 'Gezielter Schuss auf', def: 'keine',
        note: 'Ersetzt den Fernkampfangriff mit Ansage. Zuschlag nach SF (normal / Scharf- / Meisterschütze).',
        options: s => [{ id: 'keine', label: 'Kein gezielter Schuss' }].concat(
          ZONES[s.zielart].map(z => ({ id: z.id, label: z.label, badge: fmt(z.v[sfLevel(s)]) }))),
      },
      {
        id: 'koerperteil', type: 'toggle', def: false, label: 'Körperteil bewegt sich', badge: '1 Kl. kleiner',
        showIf: s => s.zone !== 'keine', note: 'Gilt für jeden Menschen, der nicht absolut stillsteht.',
      },
    ],
  },
];

// ---------------------------------------------------------------- Fernkampf: Berechnung

function computeFK(s) {
  const r = { entries: [], notes: [], warnings: [], total: 0 };
  const add = (label, v, detail) => { if (v) { r.entries.push({ label, v, detail }); r.total += v; } };
  const w = currentWeapon(s);
  const lvl = sfLevel(s);
  const wurf = isWurf(s);

  // Entfernung
  const di = distIndex(s);
  if (di > 4) r.warnings.push('Entfernung über ' + w.r[4] + ' Schritt: außerhalb der Reichweite (Meisterentscheid).');
  const d = DIST[Math.min(di, 4)];
  add('Entfernung: ' + d.label + (w && s.schritt > 0 ? ' (' + s.schritt + ' Schritt)' : ''), d.mod);
  if (w) {
    const tp = w.tp[Math.min(di, 4)];
    if (tp) r.notes.push('Reichweite: ' + fmt(tp) + ' TP');
  }

  // Effektive Zielgröße in Klassen (0 = sehr groß)
  const shifts = [];
  let k = SIZES.findIndex(z => z.id === s.groesse);
  const shift = (label, n) => { if (n) { k += n; shifts.push(label + ' ' + (n > 0 ? n + ' kleiner' : -n + ' größer')); } };
  shift('Deckung', { halb: 1, dreiviertel: 2 }[s.deckung] || 0);
  if (s.getuemmel === 'kein') shift('Bewegung', { unbeweglich: -2, still: -1, schnell: 1, sehrschnell: 2 }[s.bewegung] || 0);
  shift('Dunst/Nebel', { dunst: 1, nebel: 2 }[s.dunst] || 0);
  if (s.unsichtbar) shift('Unsichtbar', 4);
  else {
    let pts = 2 * ({ daemmerung: 1, mond: 2, stern: 3, finsternis: 4 }[s.licht] || 0);
    if (pts) {
      if (s.sichtVorteil === 'daemmerungssicht') pts = Math.ceil(pts / 2);
      else if (s.sichtVorteil === 'nachtsicht') pts = Math.min(Math.ceil(pts / 2), 5);
      else if (s.sichtVorteil === 'nachtblind') pts = Math.min(pts * 2, 8);
      shift('Licht', pts / 2);
    }
  }
  if (s.zone !== 'keine' && s.koerperteil) shift('Körperteil', 1);

  const kk = Math.max(k, 0);
  let sizeMod;
  if (isImprov(s)) sizeMod = Math.ceil(3 * kk);
  else sizeMod = Math.ceil(2 * kk - 2);
  const effName = kk <= 5 ? SIZE_NAMES[Math.round(kk)] : 'kleiner als winzig';
  r.entries.push({
    label: 'Zielgröße: ' + SIZES.find(z => z.id === s.groesse).label + (shifts.length ? ' → effektiv ' + effName : ''),
    v: sizeMod,
    detail: (shifts.length ? 'Klassen: ' + shifts.join(', ') : '') +
      (isImprov(s) ? (shifts.length ? '; ' : '') + 'improvisierte Wurfwaffe (+3 je Klasse)' : ''),
  });
  r.total += sizeMod;

  // Kampfgetümmel
  if (s.getuemmel !== 'kein') {
    const per = s.getuemmel === 'handgemenge' ? 3 : 2;
    add('Kampfgetümmel: ' + s.beteiligte + ' Beteiligte × ' + per, per * s.beteiligte);
  }

  if (s.schnellschuss) add('Schnellschuss' + (lvl ? (lvl === 1 ? ' (Scharfschütze)' : ' (Meisterschütze)') : ''), [2, 1, 0][lvl]);
  if (s.zweiterSchuss) add(wurf ? 'Zweiter Wurf in der KR' : 'Zweiter Schuss in der KR', wurf ? 2 : 4);
  if (s.persoenlich !== '0') add('Persönliche Fernwaffe', -Number(s.persoenlich));
  if (s.entfernungssinn) add('Entfernungssinn', -2);

  // Umgebung
  if (s.wind !== 'kein') {
    if (w && w.id === 'blasrohr') r.warnings.push('Blasrohre sind bei Seitenwind nicht einsetzbar.');
    if (lvl === 2) r.notes.push('Meisterschütze ignoriert Seitenwind');
    else add('Seitenwind ' + (s.wind === 'stark' ? 'stark, böig' : 'böig'), s.wind === 'stark' ? 8 : 4);
  }
  if (s.steil !== 'kein') {
    if (lvl === 2) r.notes.push('Meisterschütze ignoriert Steilschuss');
    else if (s.steil === 'unten') {
      const sling = w && ['schleuder', 'speerschleuder', 'stabschleuder'].includes(w.id);
      add('Steilschuss nach unten', sling ? 8 : 2);
      if (w && ['speer', 'wurfspeer', 'holzspeer', 'dschadra', 'efferdbart'].includes(w.id)) r.notes.push('Wurfspeer steil nach unten: +1 TP');
    } else add('Steil' + (wurf ? 'wurf' : 'schuss') + ' nach oben', wurf ? 8 : 4);
  }
  if (s.unterwasser) add('Unter Wasser', 3);

  // Reittier
  if (s.reittier !== 'kein') {
    if (s.reittier === 'trab') r.warnings.push('Im Trab ist Fernkampf nicht möglich.');
    let m = { steht: 2, schritt: 4, galopp: 8 }[s.reittier] || 0;
    if (s.reittier === 'steht' && w && w.talent === 'Armbrust') m = 0;
    if (s.ohneSattel) m += 4;
    if (wurf) m = Math.ceil(m / 2);
    if (s.berittenerSchuetze) m = Math.ceil(m / 2);
    add('Vom Reittier' + (wurf ? ' (Wurfwaffe halbiert)' : '') + (s.berittenerSchuetze ? ' (Berittener Schütze)' : ''), m);
    if (!s.berittenerSchuetze) r.notes.push(wurf ? 'vorher Reiten-Probe' : 'vorher Reiten-Probe +6 (misslungen: Aktion verloren)');
    if (w && w.noHorse) r.warnings.push(w.name + ' kann nicht vom Pferderücken eingesetzt werden.');
    if (w && (w.id === 'blasrohr' || w.talent === 'Diskus') && s.reittier !== 'steht') r.warnings.push(w.name + ' nur vom stehenden Reittier.');
  }

  // Zielen: senkt nur die bisherigen Zuschläge, max. 4
  if (s.zielen > 0) {
    const possible = Math.min(4, lvl ? s.zielen : Math.floor(s.zielen / 2));
    const red = Math.min(possible, Math.max(0, r.total));
    if (red) add('Zielen (' + s.zielen + ' Aktionen)', -red);
    else if (possible) r.notes.push('Zielen ohne Wirkung (keine Zuschläge mehr abzubauen)');
    else r.notes.push('Zielen: erst ab 2 Aktionen wirksam');
  }

  // Ansage oder gezielter Schuss
  if (s.zone !== 'keine') {
    const z = ZONES[s.zielart].find(x => x.id === s.zone);
    if (z) {
      add('Gezielter Schuss: ' + z.label, z.v[lvl]);
      const t = z.v[lvl];
      r.notes.push('Zeit: ' + (lvl === 2 ? '+1 Aktion' : lvl === 1 ? '+' + Math.max(1, Math.ceil(t / 2) - 2) + ' Aktionen' : '+' + Math.ceil(t / 2) + ' Aktionen'));
    }
  } else if (s.ansage > 0) {
    if (isImprov(s)) r.warnings.push('Mit improvisierten Wurfwaffen ist keine Ansage möglich.');
    add('Fernkampfangriff mit Ansage', s.ansage);
    r.notes.push('Ansage: ' + fmt(lvl ? s.ansage : half(s.ansage)) + ' TP');
    const act = lvl === 2 ? 1 : lvl === 1 ? Math.max(1, Math.ceil(s.ansage / 2) - 2) : Math.ceil(s.ansage / 2);
    r.notes.push('Zeit: +' + act + (act === 1 ? ' Aktion' : ' Aktionen'));
  }

  if (isImprov(s)) r.notes.push('Patzer schon bei 19–20 (ohne SF Improvisierte Waffen)');

  // Ergebnis gegen Basis-FK
  const base = parseInt(s.base, 10);
  if (isFinite(base)) {
    r.eff = base - r.total;
    if (r.total > base) r.autoMiss = true;
    if (lvl === 2 && s.zone === 'keine' && s.ansage > base) r.warnings.push('Ansage höher als der FK-Wert.');
  }
  return r;
}

// ---------------------------------------------------------------- Nahkampf: Manöver

// z = geforderter AT-Zuschlag (Funktion), wucht/finte = mit Ansage kombinierbar
const MANEUVERS = [
  { id: 'keins', label: 'Gewöhnliche Attacke', z: () => 0, wucht: true, finte: true },
  {
    id: 'ausfall', label: 'Ausfall (erste AT)', sub: 'SF Ausfall', z: () => 4, wucht: true, finte: true,
    notes: ['Gegner muss Angriff in Abwehr umwandeln (+4) und zurückweichen', 'Wucht/Finte im Ausfall max. +4; Hiebe max. KO/2'],
  },
  {
    id: 'sturmangriff', label: 'Sturmangriff', sub: 'SF, 4 Schritt Anlauf', z: () => 4, wucht: true, finte: false, noDefense: true,
    tp: 'TP +4 + halbe GS (+ Ansage)', notes: ['misslungen: Passierschlag des Gegners'],
  },
  {
    id: 'hammerschlag', label: 'Hammerschlag', sub: 'SF, alle Aktionen der KR', z: () => 8, wucht: true, finte: true, noDefense: true,
    tp: 'TP und angesagte TP verdreifacht', notes: ['Gegner pariert unmodifiziert (ab Zusatzansage +2 mit Bruchtest)', 'nicht gegen sehr große Gegner oder große/sehr große Schilde', 'misslungen: Passierschlag des Gegners'],
  },
  {
    id: 'niederwerfen', label: 'Niederwerfen', sub: 'SF', z: () => 4, wucht: true, finte: false, wuchtKK: true,
    notes: ['Treffer: KK-Probe des Gegners (+ Ansage, + TP über seiner KK; Standfest −1, Balance −2, Herausr. Balance −4)', 'gelungen: INI −1W6; misslungen: am Boden, INI −2W6'],
  },
  {
    id: 'todesstoss', label: 'Todesstoß', sub: 'SF, Dolch/Fechtw./Speer', z: s => 8 + half(s.rs) + s.schildWM, usesRS: true, wucht: 'sf', finte: true, noDefense: true,
    notes: ['Rüstung ignoriert (nicht natürlicher RS), Wundschwelle −2, +2 Wunden', 'nicht gegen sehr große Wesen', 'misslungen: Passierschlag, Ansage-Malus'],
  },
  {
    id: 'gezielterStich', label: 'Gezielter Stich', sub: 'SF, Dolch/Fechtw./Speer', z: s => 4 + half(s.rs) + s.schildWM, usesRS: true, wucht: false, finte: true,
    notes: ['RS ignoriert (auch natürlicher), Wundschwelle −2, +1 Wunde'],
  },
  {
    id: 'betaeubung', label: 'Betäubungsschlag', sub: 'SF', z: s => ({ stab: 2, hieb: 4, andere: 8 })[s.stumpfWaffe], usesStumpf: true, wucht: true, finte: true,
    tp: 'nur TP(A)', notes: ['AU-Verlust > Wundschwelle: KO-Probe, sonst 1W6 SR bewusstlos; > KO: sofort bewusstlos'],
  },
  {
    id: 'stumpf', label: 'Stumpfer Schlag', z: s => { const z = ({ stab: 2, hieb: 4, andere: 8 })[s.stumpfWaffe]; return s.sfBetaeubung ? half(z) : z; },
    usesStumpf: true, wucht: false, finte: false, tp: 'nur TP(A)',
  },
  {
    id: 'befreiung', label: 'Befreiungsschlag', sub: 'SF, bis 3 Gegner', z: s => 4 * s.gegnerAnzahl, wucht: true, finte: 'sf', noDefense: true,
    notes: ['jeder getroffene Gegner: INI −1W6, 1 DK zurück, automatisch Niederwerfen', 'Gegner kann nicht zurückweichen: +1W6 SP'],
  },
  {
    id: 'entwaffnen', label: 'Entwaffnen', sub: 'SF Finte + Entwaffnen, kein Schild', z: s => 8 - ({ kampfstab: 2, kettenstab: 4 }[s.entwaffnenWaffe] || 0), wucht: false, finte: true,
    notes: ['kein Schaden; Gegner: KK-Probe +8 (gegen Meisterl. Entwaffnen +10), sonst Waffe verloren'],
  },
  {
    id: 'umreissen', label: 'Umreißen', sub: 'SF, zweihändig', z: () => 8, wucht: false, finte: true,
    notes: ['kein Schaden; Abwehr nur Gezieltes Ausweichen, Waffen-PA +8 oder Beinarbeit', 'sonst GE-Probe + erwürfelte TP (Standfest −2, Balance −4, Herausr. −8); misslungen: am Boden, INI −2W6'],
  },
  {
    id: 'schildspalter', label: 'Schildspalter', sub: 'SF', z: s => Math.max(0, 8 - s.schildWM), wucht: true, finte: 'sf', wuchtBruch: true,
    notes: ['misslungene Abwehr: Bruchtest des Schildes (2W6 − 4 − Ansage)'],
  },
];
const MAN_BY_ID = Object.fromEntries(MANEUVERS.map(m => [m.id, m]));

const NK_SECTIONS = [
  {
    title: 'Manöver', open: true, controls: [
      { id: 'manoever', type: 'single', def: 'keins', options: MANEUVERS.map(m => ({ id: m.id, label: m.label, sub: m.sub, badge: s => fmt(m.z(s)) })) },
      {
        id: 'gegnerAnzahl', type: 'slider', title: 'Gegner im Befreiungsschlag', def: 2, min: 1, max: 3, unit: ' Gegner',
        showIf: s => s.manoever === 'befreiung',
      },
      {
        id: 'stumpfWaffe', type: 'single', title: 'Waffe', def: 'hieb', showIf: s => MAN_BY_ID[s.manoever].usesStumpf,
        options: [
          { id: 'stab', label: 'Kampfstab, Knüppel', badge: '+2' },
          { id: 'hieb', label: 'Hiebwaffe mit flacher Seite', badge: '+4' },
          { id: 'andere', label: 'Andere Waffe', badge: '+8' },
        ],
      },
      {
        id: 'sfBetaeubung', type: 'toggle', def: false, label: 'SF Betäubungsschlag (halbiert den Zuschlag)',
        showIf: s => s.manoever === 'stumpf',
      },
      {
        id: 'entwaffnenWaffe', type: 'single', title: 'Waffe', def: 'normal', showIf: s => s.manoever === 'entwaffnen',
        options: [{ id: 'normal', label: 'Andere Waffe' }, { id: 'kampfstab', label: 'Kampfstab', badge: '−2' }, { id: 'kettenstab', label: 'Kettenstab, Zweililien', badge: '−4' }],
      },
      { id: 'rs', type: 'slider', title: 'Rüstungsschutz des Gegners', def: 0, min: 0, max: 12, unit: ' RS', showIf: s => MAN_BY_ID[s.manoever].usesRS, note: 'Die Hälfte zählt als Zuschlag.' },
      {
        id: 'schildWM', type: 'slider', title: 'PA-WM des gegnerischen Schildes', def: 0, min: 0, max: 7, unit: '',
        showIf: s => MAN_BY_ID[s.manoever].usesRS || s.manoever === 'schildspalter',
        note: s => s.manoever === 'schildspalter' ? 'Erleichtert den Schildspalter.' : 'Wird zum Zuschlag addiert.',
      },
      {
        id: 'nichtVorgesehen', type: 'toggle', def: false, label: 'Waffe für das Manöver nicht vorgesehen (optional)',
        note: 'Geforderte Zuschläge verdoppelt, Ansagen zählen nur halb.', showIf: s => s.manoever !== 'keins',
      },
    ],
  },
  {
    title: 'Ansagen', open: true, controls: [
      {
        id: 'wucht', type: 'slider', title: 'Wuchtschlag: Ansage', def: 0, min: 0, max: 15, unit: '',
        note: s => {
          const m = MAN_BY_ID[s.manoever];
          if (m.wuchtKK) return 'Beim Niederwerfen erschwert die Ansage die KK-Probe des Gegners.';
          if (m.wuchtBruch) return 'Beim Schildspalter senkt die Ansage den Bruchtest.';
          return s.sfWucht ? 'Volle Ansage als zusätzliche TP (SF Wuchtschlag).' : 'Halbe Ansage als zusätzliche TP (ohne SF).';
        },
      },
      {
        id: 'finte', type: 'slider', title: 'Finte: Ansage', def: 0, min: 0, max: 15, unit: '',
        note: s => s.sfFinte ? 'Gegnerische Abwehr um die volle Ansage erschwert (SF Finte).' : 'Gegnerische Abwehr um die halbe Ansage erschwert (ohne SF). Max. BE 4; mit Schild (außer kleinem) AT +2.',
      },
      { id: 'sfWucht', type: 'toggle', def: false, label: 'SF Wuchtschlag' },
      { id: 'sfFinte', type: 'toggle', def: false, label: 'SF Finte' },
    ],
  },
  {
    title: 'Position', open: true, controls: [
      {
        id: 'eigenePos', type: 'single', title: 'Eigene Position', def: 'steht',
        options: [{ id: 'steht', label: 'Stehend' }, { id: 'kniend', label: 'Kniend', badge: '+1 / +1' }, { id: 'liegend', label: 'Liegend', badge: '+3 / +3' }],
      },
      {
        id: 'gegner', type: 'single', title: 'Gegner', def: 'normal', note: 'Überrumpelt gilt auch bei Angriff von hinten; ein überrumpelter Gegner kann nicht parieren.',
        options: [
          { id: 'normal', label: 'Kampfbereit' },
          { id: 'kniend', label: 'Kniend', badge: 'AT −1' },
          { id: 'liegend', label: 'Am Boden', badge: 'AT −3' },
          { id: 'fliegend', label: 'Fliegend', badge: '+2 / +4' },
          { id: 'ueberrumpelt', label: 'Überrumpelt', badge: 'AT −5' },
          { id: 'wehrlos', label: 'Schlafend, bewusstlos, gefesselt', badge: 'AT −8' },
          { id: 'objekt', label: 'Vollkommen unbeweglich', sub: 'Tür, Statue', badge: 'AT −10' },
        ],
      },
      {
        id: 'ueberzahl', type: 'single', title: 'Überzahl', def: 'keine',
        options: [
          { id: 'keine', label: 'Ausgeglichen' },
          { id: 'freunde', label: 'Freunde in Überzahl', badge: 'AT −1' },
          { id: 'gegner1', label: '1 zusätzlicher Gegner', badge: 'PA +1' },
          { id: 'gegner2', label: '2+ zusätzliche Gegner', badge: 'PA +2' },
        ],
      },
      {
        id: 'hand', type: 'single', title: 'Waffe in der falschen Hand', def: 'nein',
        options: [
          { id: 'nein', label: 'Nein' },
          { id: 'ohne', label: 'Ohne SF', badge: '+9 / +9' },
          { id: 'linkhand', label: 'Linkhand', badge: '+6 / +6' },
          { id: 'beidh', label: 'Beidhändiger Kampf I', badge: '+3 / +3' },
        ],
      },
    ],
  },
  {
    title: 'Sicht', open: true, controls: [
      {
        id: 'sicht', type: 'single', def: 'klar', note: 'Sichtmodifikatoren sind untereinander nicht kumulativ.',
        options: [
          { id: 'klar', label: 'Gute Sicht' },
          { id: 'mond', label: 'Mondlicht', badge: '+3 / +3' },
          { id: 'stern', label: 'Sternenlicht', badge: '+5 / +5' },
          { id: 'dunkel', label: 'Vollständige Dunkelheit', badge: '+8 / +8' },
          { id: 'unsichtbar', label: 'Gegner unsichtbar', badge: '+6 / +6' },
        ],
      },
      {
        id: 'nkSichtVorteil', type: 'single', title: 'Vorteil', def: 'kein', showIf: s => ['mond', 'stern', 'dunkel'].includes(s.sicht),
        options: [{ id: 'kein', label: 'Keiner' }, { id: 'daemmerungssicht', label: 'Dämmerungssicht', sub: 'halbe Abzüge' }, { id: 'nachtsicht', label: 'Nachtsicht', sub: 'nur +2 / +2' }],
      },
    ],
  },
  {
    title: 'Umgebung', open: false, controls: [
      {
        id: 'wasser', type: 'single', title: 'Wasser', def: 'kein',
        options: [
          { id: 'kein', label: 'Trocken' },
          { id: 'knie', label: 'Knietief', badge: '0 / +2' },
          { id: 'huefte', label: 'Hüfttief', badge: '+2 / +4' },
          { id: 'schulter', label: 'Schultertief', badge: '+4 / +6' },
          { id: 'unter', label: 'Unter Wasser', badge: '+6 / +6' },
        ],
      },
      { id: 'sfWasser', type: 'toggle', def: false, label: 'SF Kampf im Wasser (halbiert knie- bis schultertief)', showIf: s => ['knie', 'huefte', 'schulter'].includes(s.wasser) },
      {
        id: 'beengt', type: 'single', title: 'Beengte Umgebung', def: 'nein', note: 'Mit SF Halbschwert (wo möglich) entfallen die Abzüge.',
        options: [
          { id: 'nein', label: 'Genug Platz' },
          { id: 'lang', label: 'Lange Schwungwaffe', sub: 'Anderthalbh., Zweihänder, Stäbe …', badge: '+6 / +2' },
          { id: 'kurz', label: 'Kurze Schwungwaffe', sub: 'Hiebwaffe, Säbel, Schwert', badge: '+2 / 0' },
          { id: 'infanterie', label: 'Infanteriewaffe', badge: '+2 / +2' },
          { id: 'speer', label: 'Speer', badge: '0 / +2' },
        ],
      },
    ],
  },
  {
    title: 'Kampf zu Pferd', open: false, controls: [
      {
        id: 'pferd', type: 'single', def: 'kein',
        options: [
          { id: 'kein', label: 'Kein Reiterkampf' },
          { id: 'reiterSF', label: 'Reiter gg. Fußkämpfer', sub: 'mit SF Reiterkampf', badge: 'AT −3' },
          { id: 'reiter', label: 'Reiter gg. Fußkämpfer', sub: 'ohne SF Reiterkampf' },
          { id: 'reiterZweihand', label: 'Reiter mit Zweihandwaffe', sub: 'gg. Fußkämpfer', badge: 'AT +8' },
          { id: 'fussReiter', label: 'Fußkämpfer gg. Reiter', sub: 'nicht mit Stangenwaffe/Pike', badge: 'AT +3' },
          { id: 'fussPferd', label: 'Fußkämpfer gg. Pferd', badge: 'AT −3' },
        ],
      },
      {
        id: 'pferdSchild', type: 'single', title: 'Zweihandwaffe oder Schild vom Pferd', def: 'nein',
        showIf: s => s.pferd.startsWith('reiter'),
        options: [{ id: 'nein', label: 'Nein' }, { id: 'ja', label: 'Ja', badge: '+3 / +3' }, { id: 'kriegsreiterei', label: 'Ja, mit Kriegsreiterei', badge: '+1 / +1' }],
      },
    ],
  },
];

// ---------------------------------------------------------------- Nahkampf: Berechnung

function computeNK(s) {
  const r = { entries: [], notes: [], warnings: [], target: [], at: 0, pa: 0 };
  const add = (label, at, pa, detail) => {
    if (at || pa) { r.entries.push({ label, at: at || 0, pa: pa || 0, detail }); r.at += at || 0; r.pa += pa || 0; }
  };
  const m = MAN_BY_ID[s.manoever] || MANEUVERS[0];
  const dbl = s.nichtVorgesehen && m.id !== 'keins';

  // Manöver
  let z = m.z(s);
  if (dbl) z *= 2;
  if (z) add(m.label + (dbl ? ' (Zuschlag verdoppelt)' : ''), z, 0,
    m.usesRS ? 'inkl. halber RS (' + half(s.rs) + ')' + (s.schildWM ? ' und Schild-WM (' + s.schildWM + ')' : '') : '');
  else if (m.id !== 'keins') r.entries.push({ label: m.label, at: 0, pa: 0 });

  // Ansagen
  const wuchtOk = m.wucht === true || (m.wucht === 'sf' && s.sfWucht);
  const finteOk = m.finte === true || (m.finte === 'sf' && s.sfFinte);
  if (s.wucht > 0) {
    if (!wuchtOk) r.warnings.push('Wuchtschlag ist laut WdS nicht mit ' + m.label + ' kombinierbar.');
    add('Wuchtschlag: Ansage', s.wucht, 0);
    const eff = dbl ? half(s.wucht) : s.wucht;
    if (m.wuchtKK) r.target.push('KK-Probe zum Stehenbleiben +' + eff);
    else if (m.wuchtBruch) r.target.push('Bruchtest zusätzlich −' + eff);
    else r.notes.push('Wuchtschlag: +' + (s.sfWucht ? eff : half(eff)) + ' TP' + (m.id === 'hammerschlag' ? ' (wird verdreifacht)' : '') + (m.id === 'befreiung' ? ' je Gegner' : ''));
  }
  if (s.finte > 0) {
    if (!finteOk) r.warnings.push('Finte ist ' + (m.finte === 'sf' ? 'hier nur mit SF Finte' : 'laut WdS nicht mit ' + m.label) + ' kombinierbar.');
    add('Finte: Ansage', s.finte, 0);
    const eff = dbl ? half(s.finte) : s.finte;
    r.target.push('Abwehr (PA/Ausweichen) +' + (s.sfFinte ? eff : half(eff)));
  }
  if (m.tp) r.notes.push(m.tp);
  (m.notes || []).forEach(n => r.notes.push(n));
  if (m.noDefense) r.notes.push('verbraucht die eigene Abwehraktion');

  const ansageTotal = r.at;

  // Position
  if (s.eigenePos === 'kniend') { add('Eigene Position: kniend', 1, 1); r.notes.push('Ausweichen +4, kniend'); }
  if (s.eigenePos === 'liegend') { add('Eigene Position: liegend', 3, 3); r.notes.push('liegend: kein Ausweichen, kein Orientieren'); }
  const g = { kniend: [-1, 0, 'Gegner kniet'], liegend: [-3, 0, 'Gegner am Boden'], fliegend: [2, 4, 'Gegner fliegt'], ueberrumpelt: [-5, 0, 'Gegner überrumpelt'], wehrlos: [-8, 0, 'Gegner wehrlos'], objekt: [-10, 0, 'Ziel vollkommen unbeweglich'] }[s.gegner];
  if (g) add(g[2], g[0], g[1]);
  if (s.gegner === 'liegend') r.target.push('Gegner-PA +5');
  if (s.gegner === 'kniend') r.target.push('Gegner-PA +3');
  if (s.gegner === 'ueberrumpelt') r.target.push('Gegner kann nicht parieren');
  if (s.ueberzahl === 'freunde') add('Freunde in Überzahl', -1, 0);
  if (s.ueberzahl === 'gegner1') add('1 zusätzlicher Gegner', 0, 1);
  if (s.ueberzahl === 'gegner2') add('2+ zusätzliche Gegner', 0, 2);
  const hand = { ohne: [9, 'ohne SF'], linkhand: [6, 'Linkhand'], beidh: [3, 'Beidhändiger Kampf I'] }[s.hand];
  if (hand) add('Falsche Hand (' + hand[1] + ')', hand[0], hand[0]);

  // Sicht
  if (s.sicht === 'unsichtbar') add('Gegner unsichtbar', 6, 6);
  else {
    let v = { mond: 3, stern: 5, dunkel: 8 }[s.sicht] || 0;
    if (v) {
      let lbl = { mond: 'Mondlicht', stern: 'Sternenlicht', dunkel: 'Dunkelheit' }[s.sicht];
      if (s.nkSichtVorteil === 'daemmerungssicht') { v = Math.ceil(v / 2); lbl += ' (Dämmerungssicht)'; }
      if (s.nkSichtVorteil === 'nachtsicht') { v = 2; lbl += ' (Nachtsicht)'; }
      add(lbl, v, v);
    }
  }

  // Umgebung
  const wa = { knie: [0, 2], huefte: [2, 4], schulter: [4, 6], unter: [6, 6] }[s.wasser];
  if (wa) {
    let [a, p] = wa;
    if (s.sfWasser && s.wasser !== 'unter') { a = Math.ceil(a / 2); p = Math.ceil(p / 2); }
    add('Wasser: ' + { knie: 'knietief', huefte: 'hüfttief', schulter: 'schultertief', unter: 'unter Wasser' }[s.wasser] + (s.sfWasser && s.wasser !== 'unter' ? ' (SF)' : ''), a, p);
  }
  const be = { lang: [6, 2, 'lange Schwungwaffe'], kurz: [2, 0, 'kurze Schwungwaffe'], infanterie: [2, 2, 'Infanteriewaffe'], speer: [0, 2, 'Speer'] }[s.beengt];
  if (be) add('Beengt: ' + be[2], be[0], be[1]);

  // Pferd
  const pf = { reiterSF: [-3, 'Reiter gg. Fußkämpfer (Reiterkampf)'], reiterZweihand: [8, 'Reiter mit Zweihandwaffe gg. Fußkämpfer'], fussReiter: [3, 'Fußkämpfer gg. Reiter'], fussPferd: [-3, 'Fußkämpfer gg. Pferd'] }[s.pferd];
  if (pf) add(pf[1], pf[0], 0);
  if (s.pferd === 'reiterSF') r.notes.push('Hiebwaffen, Säbel, Schwerter vom Pferd: +2 TP');
  if (s.pferd.startsWith('reiter')) {
    if (s.pferdSchild === 'ja') add('Zweihandwaffe/Schild vom Pferd', 3, 3);
    if (s.pferdSchild === 'kriegsreiterei') add('Zweihandwaffe/Schild vom Pferd (Kriegsreiterei)', 1, 1);
    if (['ausfall', 'finte'].includes(m.id) || s.finte > 0) r.warnings.push('Ausfall und Finte sind vom Pferderücken nicht möglich.');
    if (['gezielterStich', 'todesstoss', 'umreissen', 'entwaffnen'].includes(m.id)) r.warnings.push(m.label + ' vom Pferd nur gegen Reiter und mit SF Kriegsreiterei.');
  }

  // Ansage-Grenzen
  const at = parseInt(s.base, 10), pa = parseInt(s.basePA, 10);
  if (ansageTotal > 0) r.notes.push('misslungen: alle Proben bis zur nächsten Aktion +' + ansageTotal);
  if (isFinite(at)) {
    r.effAT = at - r.at;
    if (ansageTotal > at) r.warnings.push('Gesamte Ansage (' + ansageTotal + ') höher als der AT-Wert – nicht erlaubt.');
  }
  if (isFinite(pa)) r.effPA = pa - r.pa;
  if (ansageTotal > 0) r.notes.push('Ansage gesamt max. TaW und AT-Wert');
  return r;
}

// ---------------------------------------------------------------- Werkzeuge

const TOOLS = {
  fk: {
    id: 'fk', lsKey: 'dsa41_fk_v3', sections: FK_SECTIONS, compute: computeFK,
    subtitle: 'Zuschläge auf die Fernkampf-Probe nach Wege des Schwertes',
    bases: [{ id: 'base', label: 'FK-Wert (Basis + TaW)', placeholder: 'z. B. 14' }],
  },
  nk: {
    id: 'nk', lsKey: 'dsa41_nk_v3', sections: NK_SECTIONS, compute: computeNK,
    subtitle: 'Zuschläge auf Attacke und Parade nach Wege des Schwertes',
    bases: [{ id: 'base', label: 'AT-Wert', placeholder: 'z. B. 15' }, { id: 'basePA', label: 'PA-Wert', placeholder: 'z. B. 13' }],
  },
};

function allControls(tool) { return tool.sections.flatMap(sec => sec.controls); }
function optionsOf(c, s) { return typeof c.options === 'function' ? c.options(s) : c.options; }
function val(x, s) { return typeof x === 'function' ? x(s) : x; }

function defaultState(tool) {
  const s = {};
  for (const c of allControls(tool)) s[c.id] = c.def;
  for (const b of tool.bases) s[b.id] = '';
  return s;
}

function loadState(tool) {
  const s = defaultState(tool);
  let raw;
  try { raw = JSON.parse(localStorage.getItem(tool.lsKey) || 'null'); } catch (e) { raw = null; }
  if (!raw || typeof raw !== 'object') return s;
  for (const b of tool.bases) if (typeof raw[b.id] === 'string') s[b.id] = raw[b.id];
  for (const c of allControls(tool)) {
    const v = raw[c.id];
    if (v === undefined) continue;
    if (c.type === 'toggle') s[c.id] = v === true;
    else if (c.type === 'slider') { if (typeof v === 'number' && v >= c.min && v <= c.max) s[c.id] = v; }
    else if (c.type === 'number') { if (v === '' || (typeof v === 'number' && v >= c.min && v <= c.max)) s[c.id] = v; }
    else s[c.id] = v; // single/select: wird nach dem Laden gegen die Optionen geprüft
  }
  for (const c of allControls(tool)) {
    if ((c.type === 'single' || c.type === 'select') && !optionsOf(c, s).some(o => o.id === s[c.id])) s[c.id] = c.def;
  }
  return s;
}

const states = {};
function saveState(tool) {
  try { localStorage.setItem(tool.lsKey, JSON.stringify(states[tool.id])); } catch (e) { /* privater Modus */ }
}

// ---------------------------------------------------------------- Darstellung

function el(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function build(tool) {
  const panel = document.getElementById('panel-' + tool.id);
  panel.innerHTML = '';
  const s = states[tool.id];
  const refs = tool.refs = { controls: [] };

  // Ergebniskarte
  const card = el('section', { class: 'result-card', 'aria-live': 'polite' });
  card.innerHTML =
    '<div class="result-values"></div>' +
    '<div class="result-hint"></div>' +
    '<div class="result-alert" hidden></div>' +
    '<ul class="result-notes"></ul>' +
    '<button class="reset-btn" type="button">Zurücksetzen</button>';
  panel.appendChild(card);
  refs.values = card.querySelector('.result-values');
  refs.hint = card.querySelector('.result-hint');
  refs.alert = card.querySelector('.result-alert');
  refs.notes = card.querySelector('.result-notes');
  card.querySelector('.reset-btn').addEventListener('click', () => {
    const keep = {};
    for (const b of tool.bases) keep[b.id] = states[tool.id][b.id];
    states[tool.id] = Object.assign(defaultState(tool), keep);
    saveState(tool);
    build(tool);
  });

  // Basiswerte
  const baseCard = el('section', { class: 'base-card' });
  for (const b of tool.bases) {
    const id = tool.id + '_' + b.id;
    const wrap = el('label', { class: 'base-field', for: id }, '<span>' + b.label + '</span>');
    const inp = el('input', { type: 'number', id, inputmode: 'numeric', min: '0', max: '40', placeholder: b.placeholder });
    inp.value = s[b.id];
    inp.addEventListener('input', () => { states[tool.id][b.id] = inp.value; saveState(tool); update(tool); });
    wrap.appendChild(inp);
    baseCard.appendChild(wrap);
  }
  panel.appendChild(baseCard);

  // Abschnitte
  for (const sec of tool.sections) {
    const det = el('details', { class: 'group' });
    if (sec.open) det.open = true;
    const sum = el('summary', null, '<h2>' + sec.title + '</h2><span class="group-sum"></span>');
    det.appendChild(sum);
    if (sec.sum) refs.controls.push({ secSum: sec.sum, node: sum.querySelector('.group-sum') });
    for (const c of sec.controls) det.appendChild(buildControl(tool, c));
    panel.appendChild(det);
  }

  // Aufschlüsselung
  const bd = el('section', { class: 'breakdown-card' }, '<h2>Aufschlüsselung</h2><table class="breakdown"></table>');
  refs.breakdown = bd.querySelector('table');
  panel.appendChild(bd);

  update(tool);
}

function buildControl(tool, c) {
  const box = el('div', { class: 'ctl ctl-' + c.type });
  const ref = { c, box };
  tool.refs.controls.push(ref);
  const change = (fn) => { fn(states[tool.id]); saveState(tool); update(tool); };

  if (c.title) box.appendChild(el('h3', null, c.title));
  ref.note = el('p', { class: 'note' });
  box.appendChild(ref.note);

  if (c.type === 'single') {
    ref.opts = el('div', { class: 'options' });
    box.appendChild(ref.opts);
    ref.render = () => {
      const s = states[tool.id];
      ref.opts.innerHTML = '';
      for (const o of optionsOf(c, s)) {
        const active = o.active ? o.active(s) : s[c.id] === o.id;
        const disabled = o.disabled ? o.disabled(s) : false;
        const sub = val(o.sub, s), badge = val(o.badge, s);
        const b = el('button', { type: 'button', class: 'opt' + (active ? ' active' : ''), 'aria-pressed': String(active) },
          esc(o.label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + (badge ? '<span class="val">' + esc(badge) + '</span>' : ''));
        if (disabled) b.disabled = true;
        b.addEventListener('click', () => change(st => { st[c.id] = o.id; if (c.onPick) c.onPick(st); }));
        ref.opts.appendChild(b);
      }
    };
  } else if (c.type === 'toggle') {
    const b = el('button', { type: 'button', class: 'opt toggle' });
    box.appendChild(b);
    b.addEventListener('click', () => change(st => { st[c.id] = !st[c.id]; }));
    ref.render = () => {
      const s = states[tool.id];
      const on = !!s[c.id];
      const badge = val(c.badge, s);
      b.className = 'opt toggle' + (on ? ' active' : '');
      b.setAttribute('aria-pressed', String(on));
      b.innerHTML = '<span class="check">' + (on ? '✓' : '') + '</span>' + esc(c.label) + (badge ? '<span class="val">' + esc(badge) + '</span>' : '');
    };
  } else if (c.type === 'slider') {
    const row = el('div', { class: 'slider-row' });
    const minus = el('button', { type: 'button', class: 'step', 'aria-label': 'weniger' }, '−');
    const range = el('input', { type: 'range', min: c.min, max: c.max, step: 1, 'aria-label': c.title || c.id });
    const plus = el('button', { type: 'button', class: 'step', 'aria-label': 'mehr' }, '+');
    const out = el('span', { class: 'slider-val' });
    row.append(minus, range, plus, out);
    box.appendChild(row);
    const set = v => change(st => { st[c.id] = Math.max(c.min, Math.min(c.max, v)); });
    range.addEventListener('input', () => set(parseInt(range.value, 10)));
    minus.addEventListener('click', () => set(states[tool.id][c.id] - 1));
    plus.addEventListener('click', () => set(states[tool.id][c.id] + 1));
    ref.render = () => {
      const v = states[tool.id][c.id];
      if (document.activeElement !== range) range.value = v;
      out.textContent = v + (c.unit || '');
    };
  } else if (c.type === 'number') {
    const inp = el('input', { type: 'number', inputmode: 'numeric', min: c.min, max: c.max, placeholder: c.placeholder || '', class: 'num' });
    box.appendChild(inp);
    inp.addEventListener('input', () => change(st => {
      const v = parseInt(inp.value, 10);
      st[c.id] = isFinite(v) ? Math.max(c.min, Math.min(c.max, v)) : '';
    }));
    ref.render = () => { if (document.activeElement !== inp) inp.value = states[tool.id][c.id]; };
  } else if (c.type === 'select') {
    const sel = el('select', { class: 'sel' });
    let group = null, last = null;
    for (const o of c.options) {
      if (o.group && o.group !== last) { group = el('optgroup', { label: o.group }); sel.appendChild(group); last = o.group; }
      const opt = el('option', { value: o.id }, esc(o.label));
      (o.group ? group : sel).appendChild(opt);
    }
    box.appendChild(sel);
    sel.addEventListener('change', () => change(st => { st[c.id] = sel.value; }));
    ref.render = () => { sel.value = states[tool.id][c.id]; };
  }
  return box;
}

function update(tool) {
  const s = states[tool.id];
  const refs = tool.refs;

  for (const ref of refs.controls) {
    if (ref.secSum) { const v = ref.secSum(s); ref.node.textContent = fmt(v); ref.node.className = 'group-sum ' + cls(v); continue; }
    const visible = ref.c.showIf ? ref.c.showIf(s) : true;
    ref.box.hidden = !visible;
    if (!visible) continue;
    const note = val(ref.c.note, s);
    ref.note.textContent = note || '';
    ref.note.hidden = !note;
    ref.render();
  }

  const r = tool.compute(s);

  // Ergebniswerte
  const big = tool.id === 'fk'
    ? [{ k: 'Zuschlag FK', v: r.total, eff: r.eff, effLabel: 'Wurf ≤' }]
    : [{ k: 'Zuschlag AT', v: r.at, eff: r.effAT, effLabel: 'AT-Wurf ≤' }, { k: 'Zuschlag PA', v: r.pa, eff: r.effPA, effLabel: 'PA-Wurf ≤' }];
  refs.values.innerHTML = big.map(b =>
    '<div class="result-box"><div class="result-label">' + b.k + '</div>' +
    '<div class="result-value ' + cls(b.v) + '">' + fmt(b.v) + '</div>' +
    (b.eff !== undefined ? '<div class="result-eff">' + b.effLabel + ' <strong>' + b.eff + '</strong></div>' : '') + '</div>'
  ).join('');
  refs.hint.textContent = tool.id === 'fk'
    ? (r.total > 0 ? 'Probe um ' + r.total + ' erschwert' : r.total < 0 ? 'Probe um ' + (-r.total) + ' erleichtert' : 'unmodifizierte Probe')
    : 'Positiv = erschwert, negativ = erleichtert';

  const alerts = [];
  if (r.autoMiss) alerts.push('Zuschläge übersteigen den FK-Wert: Schuss geht automatisch daneben (auch eine 1 trifft nicht).');
  alerts.push(...r.warnings);
  refs.alert.hidden = !alerts.length;
  refs.alert.innerHTML = alerts.map(a => '⚠ ' + esc(a)).join('<br>');

  const notes = r.notes.map(n => '<li>' + esc(n) + '</li>');
  if (r.target && r.target.length) notes.unshift('<li class="target">Gegner: ' + esc(r.target.join(' · ')) + '</li>');
  refs.notes.innerHTML = notes.join('');
  refs.notes.hidden = !notes.length;

  // Aufschlüsselung
  const nk = tool.id === 'nk';
  if (!r.entries.length) {
    refs.breakdown.innerHTML = '<tr><td class="empty">Keine Zuschläge aktiv.</td></tr>';
  } else {
    const cell = v => '<td class="num ' + cls(v) + '">' + fmt(v) + '</td>';
    refs.breakdown.innerHTML =
      (nk ? '<tr><th></th><th class="num">AT</th><th class="num">PA</th></tr>' : '') +
      r.entries.map(e => '<tr><td>' + esc(e.label) + (e.detail ? '<small>' + esc(e.detail) + '</small>' : '') + '</td>' +
        (nk ? cell(e.at) + cell(e.pa) : cell(e.v)) + '</tr>').join('') +
      '<tr class="total"><td>Gesamt</td>' + (nk ? cell(r.at) + cell(r.pa) : cell(r.total)) + '</tr>';
  }
}

// ---------------------------------------------------------------- Tabs

const TAB_KEY = 'dsa41_active_tab';

function setTab(id) {
  if (!TOOLS[id]) id = 'fk';
  document.querySelectorAll('.tab').forEach(t => {
    const on = t.dataset.tab === id;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== 'panel-' + id; });
  document.getElementById('subtitle').textContent = TOOLS[id].subtitle;
  try { localStorage.setItem(TAB_KEY, id); } catch (e) { /* ignorieren */ }
}

document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => setTab(btn.dataset.tab)));

for (const tool of Object.values(TOOLS)) {
  states[tool.id] = loadState(tool);
  build(tool);
}
let initialTab = 'fk';
try { initialTab = localStorage.getItem(TAB_KEY) || 'fk'; } catch (e) { /* ignorieren */ }
setTab(initialTab);

