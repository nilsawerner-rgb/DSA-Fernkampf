'use strict';

function fmt(v) {
  if (v > 0) return '+' + v;
  return String(v);
}

function getGroup(groups, id) { return groups.find(g => g.id === id); }
function getOption(g, id) { return g.options.find(o => o.id === id); }
function getSfGroup(tool, subId) { return getGroup(tool.groups, 'sf').groups.find(g => g.id === subId); }

const SIZE_ORDER = ['winzig', 'klein', 'mittel', 'gross', 'riesig'];
const SCHARFSCHUETZE_IDS = ['distanz', 'groesse', 'zielBewegung', 'haken', 'schuetzeBewegung'];

// Modifikatoren nach DSA 4.1 (Basisregelwerk / Kodex des Schwertes).
// mod = Wirkung auf die Probe: positiv = Erleichterung, negativ = Erschwernis.
const FK_GROUPS = [
  {
    id: 'distanz', title: 'Distanz (Reichweite der Waffe)', type: 'single', def: 'mittel',
    note: 'Nah: +1 TP, weit: –1 TP Schaden',
    options: [
      { id: 'nah', label: 'Nah', mod: 2, tp: '+1 TP' },
      { id: 'mittel', label: 'Mittel', mod: 0 },
      { id: 'weit', label: 'Weit', mod: -2, tp: '–1 TP' },
    ],
  },
  {
    id: 'groesse', title: 'Zielgröße', type: 'single', def: 'mittel', sizeOrder: SIZE_ORDER,
    options: [
      { id: 'winzig', label: 'Winzig', sub: 'Ratte, Spatz', mod: -8 },
      { id: 'klein', label: 'Klein', sub: 'Rehkitz, Ziege', mod: -4 },
      { id: 'mittel', label: 'Mittel', sub: 'Mensch, Zwerg', mod: 0 },
      { id: 'gross', label: 'Groß', sub: 'Oger, Rind', mod: 4 },
      { id: 'riesig', label: 'Riesig', sub: 'Drache, Elefant', mod: 8 },
    ],
  },
  {
    id: 'deckung', title: 'Deckung des Ziels', type: 'single', def: 'keine',
    note: 'Deckung senkt die effektive Zielgröße: halb = 1 Größenkategorie kleiner, voll = 2 kleiner',
    options: [
      { id: 'keine', label: 'Keine', mod: 0, shift: 0, noVal: true },
      { id: 'halb', label: 'Halb (–1 Zielgröße)', mod: 0, shift: 1, noVal: true },
      { id: 'voll', label: 'Voll (–2 Zielgrößen)', mod: 0, shift: 2, noVal: true },
    ],
  },
  {
    id: 'zielBewegung', title: 'Bewegung des Ziels', type: 'single', def: 'leicht',
    options: [
      { id: 'still', label: 'Steht still', mod: 2 },
      { id: 'leicht', label: 'Leicht (≤4 Schritt)', mod: 0 },
      { id: 'schnell', label: 'Schnell (≥5 Schritt)', mod: -2 },
    ],
  },
  {
    id: 'haken', title: 'Ziel schlägt Haken', type: 'toggle', def: false,
    note: 'Zusätzlich –4, GS des Ziels halbiert',
    options: [{ id: 'haken', label: 'Ziel schlägt Haken', mod: -4 }],
  },
  {
    id: 'schuetzeBewegung', title: 'Bewegung des Schützen', type: 'single', def: 'normal',
    options: [
      { id: 'normal', label: 'Steht / normale Aktion', mod: 0 },
      { id: 'geht', label: 'Geht (≤4 Schritt)', mod: -2 },
      { id: 'rennt', label: 'Rennt (≥5 Schritt)', mod: -4 },
    ],
  },
  {
    id: 'sicht', title: 'Sicht', type: 'single', def: 'klar',
    options: [
      { id: 'klar', label: 'Klar, ungestört', mod: 0 },
      { id: 'stufe1', label: 'Stufe 1', sub: 'Blattwerk, Morgendunst', mod: -2 },
      { id: 'stufe2', label: 'Stufe 2', sub: 'Nebel, Mondlicht', mod: -4 },
      { id: 'stufe3', label: 'Stufe 3', sub: 'starker Nebel, Sternenlicht', mod: -6 },
      { id: 'stufe4', label: 'Stufe 4: unsichtbar', sub: 'Rauch, völlige Dunkelheit', mod: 0, luck: true },
    ],
  },
  {
    id: 'reittier', title: 'Fernkampf zu Pferd / vom Reittier', type: 'single', def: 'boden',
    options: [
      { id: 'boden', label: 'Nicht beritten', mod: 0 },
      { id: 'steht', label: 'Tier steht', mod: 0 },
      { id: 'schritt', label: 'Tier im Schritt', mod: -4 },
      { id: 'trab', label: 'Tier im Trab', mod: 0, luck: true, luckLabel: 'nur Glückstreffer (1 auf W20)' },
      { id: 'galopp', label: 'Tier im Galopp', mod: -8 },
    ],
  },
  {
    id: 'zielen', title: 'Zielen (Aktion)', type: 'single', def: 'nein',
    note: 'Maximal 2 Aktionen Zielen = +4',
    options: [
      { id: 'nein', label: 'Ohne Zielen', mod: 0 },
      { id: '1', label: '1 Aktion zielen', mod: 2 },
      { id: '2', label: '2 Aktionen zielen', mod: 4 },
    ],
  },
  {
    id: 'getuemmel', title: 'Schuss ins Kampfgetümmel', type: 'toggle', def: false,
    note: 'Ziel befindet sich im Nahkampf mit anderen',
    options: [{ id: 'getuemmel', label: 'Schuss ins Kampfgetümmel', mod: -2 }],
  },
  {
    id: 'sf', title: 'Sonderfertigkeiten / Manöver (optional)', type: 'sf', def: {},
    note: 'Scharfschütze wirkt nur auf Erschwernisse aus Distanz, Größe und Bewegung; Riskanter Schuss ignoriert bis zu 4 Erschwernis',
    groups: [
      {
        id: 'scharfschuetze', title: 'Scharfschütze (passiv)', type: 'single', def: 'aus',
        options: [
          { id: 'aus', label: 'Ohne', mod: 0 },
          { id: '1', label: 'Stufe I', mod: 2 },
          { id: '2', label: 'Stufe II', mod: 4 },
        ],
      },
      {
        id: 'riskSchuss', title: 'Riskanter Schuss', type: 'toggle', def: false,
        note: '+1 Aktion, danach 1 Stufe Betäubung',
        options: [{ id: 'risk', label: 'Riskanter Schuss (bis zu 4 Erschwernis ignorieren)', mod: 4 }],
      },
      {
        id: 'praeziser', title: 'Präziser Schuss/Wurf', type: 'single', def: 'aus',
        options: [
          { id: 'aus', label: 'Ohne', mod: 0 },
          { id: '1', label: 'Stufe I', mod: -2, tp: '+2 TP' },
          { id: '2', label: 'Stufe II', mod: -4, tp: '+4 TP' },
          { id: '3', label: 'Stufe III', mod: -6, tp: '+6 TP' },
        ],
      },
      {
        id: 'kernschuss', title: 'Kernschuss (Schuss aus der Angriffsdistanz)', type: 'single', def: 'aus',
        options: [
          { id: 'aus', label: 'Ohne', mod: 0 },
          { id: '1', label: 'Stufe I', mod: -4 },
          { id: '2', label: 'Stufe II', mod: -2 },
          { id: '3', label: 'Stufe III', mod: 0 },
        ],
      },
      {
        id: 'gezielt', title: 'Gezielter Schuss: angesagte TP (max 4)', type: 'slider', def: 0, min: 0, max: 4,
        note: 'Je angesagtem TP: –3 auf FK (mit Meisterschütze –2), dafür +1 TP',
        sliderMod(sf) { const n = sf.gezielt || 0; const per = sf.meisterschuetze ? 2 : 3; return n ? -per * n : 0; },
      },
      {
        id: 'meisterschuetze', title: 'Meisterschütze', type: 'toggle', def: false,
        note: 'Gezielter Schuss kostet nur –2 statt –3 pro angesagtem TP',
        options: [{ id: 'ms', label: 'Meisterschütze gelernt', mod: 0 }],
      },
    ],
  },
];

// Modifikatoren nach DSA 4.1 (Basisregelwerk / Wege des Schwertes / Kodex des Schwertes).
const NK_GROUPS = [
  {
    id: 'getuemmel', title: 'Kampfgetümmel', type: 'toggle', def: false,
    note: 'Kämpfer oder Ziel stehen in dichter Menge / im Gedränge',
    options: [{ id: 'getuemmel', label: 'Kampf im Getümmel', mod: -2 }],
  },
  {
    id: 'groesse', title: 'Zielgröße', type: 'single', def: 'mittel', sizeOrder: SIZE_ORDER,
    note: 'Wirkt auf die AT: kleinere Ziele sind schwerer zu treffen',
    options: [
      { id: 'winzig', label: 'Winzig', sub: 'Ratte, Spatz', mod: -8 },
      { id: 'klein', label: 'Klein', sub: 'Rehkitz, Ziege', mod: -4 },
      { id: 'mittel', label: 'Mittel', sub: 'Mensch, Zwerg', mod: 0 },
      { id: 'gross', label: 'Groß', sub: 'Oger, Rind', mod: 4 },
      { id: 'riesig', label: 'Riesig', sub: 'Drache, Elefant', mod: 8 },
    ],
  },
  {
    id: 'position', title: 'Position des Angreifers', type: 'single', def: 'gleich',
    options: [
      { id: 'gleich', label: 'Gleich hoch', mod: 0 },
      { id: 'hoeher', label: 'Höhere Position', sub: 'Treppe, Tisch, Hügel', mod: 2 },
      { id: 'tiefer', label: 'Niedrigere Position', sub: 'Grube, Graben', mod: -2 },
    ],
  },
  {
    id: 'zustand', title: 'Zustand des Angreifers', type: 'single', def: 'aufrecht',
    options: [
      { id: 'aufrecht', label: 'Aufrecht', mod: 0 },
      { id: 'kniend', label: 'Kniend', mod: -2 },
      { id: 'liegend', label: 'Liegend', mod: -4 },
    ],
  },
  {
    id: 'bewegung', title: 'Bewegung des Angreifers', type: 'single', def: 'normal',
    options: [
      { id: 'normal', label: 'Steht / normale Aktion', mod: 0 },
      { id: 'geht', label: 'Geht (≤4 Schritt)', mod: -2 },
      { id: 'rennt', label: 'Rennt (≥5 Schritt)', mod: -4 },
    ],
  },
  {
    id: 'zielZustand', title: 'Zustand des Ziels', type: 'single', def: 'aktiv',
    options: [
      { id: 'aktiv', label: 'Kampfbereit', mod: 0 },
      { id: 'liegend', label: 'Liegend', mod: 2 },
      { id: 'wehrlos', label: 'Wehrlos', sub: 'gebunden, bewusstlos', mod: 4 },
    ],
  },
  {
    id: 'sicht', title: 'Sicht', type: 'single', def: 'klar',
    options: [
      { id: 'klar', label: 'Klar, ungestört', mod: 0 },
      { id: 'stufe1', label: 'Stufe 1', sub: 'Blattwerk, Morgendunst', mod: -2 },
      { id: 'stufe2', label: 'Stufe 2', sub: 'Nebel, Mondlicht', mod: -4 },
      { id: 'stufe3', label: 'Stufe 3', sub: 'starker Nebel, Sternenlicht', mod: -6 },
      { id: 'stufe4', label: 'Stufe 4: unsichtbar', sub: 'Rauch, völlige Dunkelheit', mod: 0, luck: true },
    ],
  },
  {
    id: 'reittier', title: 'Kampf zu Pferd / vom Reittier', type: 'single', def: 'boden',
    options: [
      { id: 'boden', label: 'Nicht beritten', mod: 0 },
      { id: 'reitkampf', label: 'Beritten (SF Reitkampf)', mod: 0 },
      { id: 'ohneSf', label: 'Beritten ohne Reitkampf', mod: -2 },
    ],
  },
  {
    id: 'sf', title: 'Sonderfertigkeiten / Manöver (optional)', type: 'sf', def: {},
    note: 'Werte nach WdS/MBK: Ansage = Erschwernis auf die eigene AT; bei Manövern mit „Reaktion aufgeben" entfällt die Abwehr in der Kampfrunde',
    groups: [
      {
        id: 'wuchtschlag', title: 'Wuchtschlag: Ansage X', type: 'slider', def: 0, min: 0, max: 8, unit: ' Ansage',
        note: 'Je Ansagepunkt: –1 auf AT, +1 TP (ohne SF nur halbe Ansage wirksam)',
        sliderMod(sf) { const n = sf.wuchtschlag || 0; return n ? -n : 0; },
      },
      {
        id: 'finte', title: 'Finte: Ansage X', type: 'slider', def: 0, min: 0, max: 8, unit: ' Ansage',
        note: 'Je Ansagepunkt: –1 auf AT, –1 auf die Abwehr (PA/Ausweichen) des Ziels',
        sliderMod(sf) { const n = sf.finte || 0; return n ? -n : 0; },
      },
      {
        id: 'sturmangriff', title: 'Sturmangriff', type: 'toggle', def: false,
        note: '4 Schritt Anlauf, Reaktion wird aufgegeben; TP +4 + GS',
        options: [{ id: 'sturm', label: 'Sturmangriff', mod: -4 }],
      },
      {
        id: 'hammerschlag', title: 'Hammerschlag', type: 'toggle', def: false,
        note: 'Höhere INI nötig, Ziel führt keinen Schild, Reaktion wird aufgegeben; TP (inkl. Aufschläge) werden verdreifacht',
        options: [{ id: 'hammer', label: 'Hammerschlag', mod: -8 }],
      },
      {
        id: 'niederwerfen', title: 'Angriff zum Niederwerfen', type: 'toggle', def: false,
        note: 'TP > KK des Ziels: KK-Probe (misslungen: am Boden, INI –2W6); TP > 2×KK: automatisch am Boden',
        options: [{ id: 'nieder', label: 'Niederwerfen', mod: -4 }],
      },
      {
        id: 'todesstoss', title: 'Todesstoß', type: 'toggle', def: false,
        note: 'Nur Dolche, Fechtwaffen, Speere; höhere INI, kein Schild beim Ziel, Reaktion wird aufgegeben. Zusätzlich halber RS des Ziels als Erschwernis',
        options: [{ id: 'tod', label: 'Todesstoß', mod: -8 }],
      },
      {
        id: 'gezielterStich', title: 'Gezielter Stich', type: 'toggle', def: false,
        note: 'Nur Dolche, Fechtwaffen, Speere. Zusätzlich halber RS des Ziels als Erschwernis',
        options: [{ id: 'stich', label: 'Gezielter Stich', mod: -4 }],
      },
      {
        id: 'betaubungsschlag', title: 'Betäubungsschlag (je Waffe)', type: 'single', def: 'aus',
        note: 'SP(A) > KO des Ziels: KO-Probe, sonst 1W6 SR bewusstlos; SP(A) > 2×KO: sofort bewusstlos',
        options: [
          { id: 'aus', label: 'Ohne', mod: 0 },
          { id: 'staebe', label: 'Stäbe', mod: -2 },
          { id: 'hieb', label: 'Hiebwaffen, Kettenstäbe', mod: -4 },
          { id: 'andere', label: 'Andere Waffen', sub: 'TP(A) –2', mod: -8 },
        ],
      },
      {
        id: 'befreiungsschlag', title: 'Befreiungsschlag: Gegner', type: 'slider', def: 0, min: 0, max: 3, unit: ' Gegner',
        note: '–4 je Gegner (max. 3), Reaktion wird aufgegeben; Gegner erleiden TP, INI –1W6 und werden um 1 DK zurückgedrängt',
        sliderMod(sf) { const n = sf.befreiungsschlag || 0; return n ? -4 * n : 0; },
      },
      {
        id: 'entwaffnen', title: 'Entwaffnen', type: 'toggle', def: false,
        note: 'Benötigt SF Finte, kein Schild; Ziel kann mit KK+8-Probe den Waffenverlust verhindern',
        options: [{ id: 'entw', label: 'Entwaffnen', mod: -8 }],
      },
      {
        id: 'umreissen', title: 'Umreißen', type: 'toggle', def: false,
        note: 'Kein Schild/Parierwaffe beim Angreifer; Ziel kann nur eingeschränkt reagieren, sonst GE-Probe, sonst am Boden',
        options: [{ id: 'umr', label: 'Umreißen', mod: -8 }],
      },
      {
        id: 'schildspalter', title: 'Schildspalter', type: 'toggle', def: false,
        note: 'AT um den PA-Bonus des gegnerischen Schildes erleichtert; Bruchtest +4 für den Schild',
        options: [{ id: 'spalter', label: 'Schildspalter', mod: -8 }],
      },
    ],
  },
];

const TOOLS = {
  fk: {
    id: 'fk', label: 'Fernkampf', lsKey: 'dsa41_fernkampf_v2',
    subtitle: 'Kumulierte Erschwernis / Erleichterung auf die Fernkampfprobe (FK)',
    baseLabel: 'Basis-FK des Schützen (optional):', effNoun: 'FK', probe: 'FK-Probe',
    groups: FK_GROUPS,
    sizeShift(state) {
      const opt = getOption(getGroup(FK_GROUPS, 'deckung'), state.deckung);
      return opt ? (opt.shift || 0) : 0;
    },
    sf: fkSf,
  },
  nk: {
    id: 'nk', label: 'Nahkampf', lsKey: 'dsa41_nahkampf_v1',
    subtitle: 'Kumulierte Erschwernis / Erleichterung auf die Attacke (AT)',
    baseLabel: 'Basis-AT des Angreifers (optional):', effNoun: 'AT', probe: 'AT-Probe',
    groups: NK_GROUPS,
    sizeShift() { return 0; },
    sf: nkSf,
  },
};

function fkSf(state, ctx) {
  const sf = state.sf;

  const scharfOpt = getOption(getSfGroup(TOOLS.fk, 'scharfschuetze'), sf.scharfschuetze);
  if (scharfOpt && scharfOpt.mod) {
    let subtotal = 0;
    for (const id of SCHARFSCHUETZE_IDS) subtotal += ctx.modOf(id);
    const bonus = subtotal < 0 ? Math.min(scharfOpt.mod, -subtotal) : 0;
    if (bonus) {
      ctx.total += bonus;
      ctx.entries.push({ group: 'Scharfschütze ' + scharfOpt.label, label: 'senkt Erschwernis aus Distanz/Größe/Bewegung', mod: bonus });
    }
  }

  const praezOpt = getOption(getSfGroup(TOOLS.fk, 'praeziser'), sf.praeziser);
  if (praezOpt && praezOpt.mod) {
    ctx.total += praezOpt.mod;
    if (praezOpt.tp) ctx.tpNotes.push(praezOpt.tp);
    ctx.entries.push({ group: 'Präziser Schuss/Wurf ' + praezOpt.label, label: 'TP-Bonus ' + praezOpt.tp, mod: praezOpt.mod });
  }

  const kernOpt = getOption(getSfGroup(TOOLS.fk, 'kernschuss'), sf.kernschuss);
  if (kernOpt && kernOpt.id !== 'aus') {
    ctx.total += kernOpt.mod;
    ctx.entries.push({ group: 'Kernschuss ' + kernOpt.label, label: 'Schuss aus der Angriffsdistanz', mod: kernOpt.mod });
  }

  const gezielt = sf.gezielt || 0;
  if (gezielt > 0) {
    const per = sf.meisterschuetze ? 2 : 3;
    const mod = -per * gezielt;
    ctx.total += mod;
    ctx.tpNotes.push('+' + gezielt + ' TP');
    ctx.entries.push({ group: 'Gezielter Schuss', label: gezielt + ' TP angesagt (–' + per + ' je TP' + (sf.meisterschuetze ? ', Meisterschütze' : '') + ')', mod });
  }

  if (sf.riskSchuss) {
    const bonus = ctx.total < 0 ? Math.min(4, -ctx.total) : 0;
    if (bonus) {
      ctx.total += bonus;
      ctx.entries.push({ group: 'Riskanter Schuss', label: 'ignoriert bis zu 4 Erschwernis', mod: bonus });
    }
  }
}

function nkSf(state, ctx) {
  const sf = state.sf;
  const sub = id => getSfGroup(TOOLS.nk, id);

  const wucht = sf.wuchtschlag || 0;
  if (wucht > 0) {
    ctx.total -= wucht;
    ctx.tpNotes.push('+' + wucht + ' TP (Wuchtschlag)');
    ctx.entries.push({ group: 'Wuchtschlag', label: 'Ansage ' + wucht, mod: -wucht });
  }

  const finte = sf.finte || 0;
  if (finte > 0) {
    ctx.total -= finte;
    ctx.effectNotes.push('Ziel: –' + finte + ' auf seine Abwehr (PA/Ausweichen)');
    ctx.entries.push({ group: 'Finte', label: 'Ansage ' + finte, mod: -finte });
  }

  if (sf.sturmangriff) {
    ctx.total -= 4;
    ctx.tpNotes.push('TP +4 + GS (Sturmangriff)');
    ctx.entries.push({ group: 'Sturmangriff', label: '4 Schritt Anlauf, Reaktion aufgeben', mod: -4 });
  }

  if (sf.hammerschlag) {
    ctx.total -= 8;
    ctx.effectNotes.push('TP (inkl. Aufschläge) verdreifacht');
    ctx.effectNotes.push('Ziel kann nicht parieren, nur ausweichen');
    ctx.entries.push({ group: 'Hammerschlag', label: 'höhere INI, kein Schild beim Ziel, Reaktion aufgeben', mod: -8 });
  }

  if (sf.niederwerfen) {
    ctx.total -= 4;
    ctx.effectNotes.push('TP > KK: KK-Probe (misslungen: am Boden, INI –2W6); TP > 2×KK: automatisch am Boden');
    ctx.entries.push({ group: 'Niederwerfen', label: 'Angriff zum Niederwerfen', mod: -4 });
  }

  if (sf.todesstoss) {
    ctx.total -= 8;
    ctx.effectNotes.push('RS wird umgangen (TP als SP), TP verdoppelt, mind. 2 Wunden');
    ctx.entries.push({ group: 'Todesstoß', label: 'zusätzlich halber RS des Ziels', mod: -8 });
  }

  if (sf.gezielterStich) {
    ctx.total -= 4;
    ctx.effectNotes.push('RS wird umgangen (TP als SP), mind. 1 Wunde');
    ctx.entries.push({ group: 'Gezielter Stich', label: 'zusätzlich halber RS des Ziels', mod: -4 });
  }

  const betaubung = getOption(sub('betaubungsschlag'), sf.betaubungsschlag);
  if (betaubung && betaubung.id !== 'aus') {
    ctx.total += betaubung.mod;
    ctx.effectNotes.push('SP(A) > KO: KO-Probe, sonst 1W6 SR bewusstlos; SP(A) > 2×KO: sofort bewusstlos');
    ctx.entries.push({ group: 'Betäubungsschlag (' + betaubung.label + ')', label: 'nur TP(A), kein echter Schaden', mod: betaubung.mod });
  }

  const befreiung = sf.befreiungsschlag || 0;
  if (befreiung > 0) {
    const mod = -4 * befreiung;
    ctx.total += mod;
    ctx.effectNotes.push(befreiung + ' Gegner: TP, INI –1W6, um 1 DK zurückgedrängt');
    ctx.entries.push({ group: 'Befreiungsschlag', label: befreiung + ' Gegner, Reaktion aufgeben', mod });
  }

  if (sf.entwaffnen) {
    ctx.total -= 8;
    ctx.effectNotes.push('Ziel: KK+8-Probe, sonst Waffe verloren');
    ctx.entries.push({ group: 'Entwaffnen', label: 'benötigt SF Finte, kein Schild', mod: -8 });
  }

  if (sf.umreissen) {
    ctx.total -= 8;
    ctx.effectNotes.push('Ziel kann nur eingeschränkt reagieren (meisterl. Ausweichen / PA+8), sonst GE-Probe, sonst am Boden');
    ctx.entries.push({ group: 'Umreißen', label: 'kein Schild/Parierwaffe beim Angreifer', mod: -8 });
  }

  if (sf.schildspalter) {
    ctx.total -= 8;
    ctx.effectNotes.push('Bruchtest +4 für den gegnerischen Schild; AT um dessen PA-Bonus erleichtert');
    ctx.entries.push({ group: 'Schildspalter', label: 'Angriff gegen den Schild', mod: -8 });
  }
}

function defaultState(groups) {
  const s = {};
  for (const g of groups) s[g.id] = g.type === 'sf' ? {} : g.def;
  return s;
}

function loadState(tool) {
  try {
    const raw = JSON.parse(localStorage.getItem(tool.lsKey) || 'null');
    if (!raw) return defaultState(tool.groups);
    const s = defaultState(tool.groups);
    for (const g of tool.groups) {
      if (g.type === 'sf') {
        for (const sub of g.groups) {
          const v = raw[g.id] && raw[g.id][sub.id];
          if (sub.type === 'slider') s[g.id][sub.id] = (typeof v === 'number' && v >= sub.min && v <= sub.max) ? v : sub.def;
          else if (sub.options.some(o => o.id === v)) s[g.id][sub.id] = v;
          else s[g.id][sub.id] = sub.def;
        }
      } else if (raw[g.id] !== undefined && g.options.some(o => o.id === raw[g.id])) {
        s[g.id] = raw[g.id];
      }
    }
    return s;
  } catch (e) {
    return defaultState(tool.groups);
  }
}

const states = { fk: loadState(TOOLS.fk), nk: loadState(TOOLS.nk) };

function saveState(tool) {
  localStorage.setItem(tool.lsKey, JSON.stringify(states[tool.id]));
}

function compute(tool) {
  const state = states[tool.id];
  const ctx = { entries: [], total: 0, luck: null, tpNotes: [], effectNotes: [] };
  const shift = tool.sizeShift(state);

  for (const g of tool.groups) {
    if (g.type === 'sf') continue;
    const opt = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    if (!opt) continue;
    let mod = opt.mod || 0;
    let label = opt.label;
    if (g.sizeOrder) {
      const idx = Math.max(0, g.sizeOrder.indexOf(state[g.id]) - shift);
      const effId = g.sizeOrder[idx];
      const effOpt = getOption(g, effId);
      mod = effOpt.mod;
      if (effId !== state[g.id]) label = opt.label + ' (durch Deckung: ' + effOpt.label + ')';
    }
    ctx.total += mod;
    if (opt.luck) ctx.luck = opt.luckLabel || 'Nur Glückstreffer möglich (gewürfelte 1 auf W20)';
    if (opt.tp) ctx.tpNotes.push(opt.tp);
    ctx.entries.push({ group: g.title, label, mod });
  }

  ctx.modOf = function (id) {
    const g = getGroup(tool.groups, id);
    const opt = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    if (!opt) return 0;
    if (g.sizeOrder) {
      const idx = Math.max(0, g.sizeOrder.indexOf(state[g.id]) - shift);
      return getOption(g, g.sizeOrder[idx]).mod;
    }
    return opt.mod || 0;
  };

  if (tool.sf) tool.sf(state, ctx);
  return ctx;
}

function render(tool) {
  const state = states[tool.id];
  const wrap = document.getElementById(tool.id + 'Groups');
  wrap.innerHTML = '';

  const shift = tool.sizeShift(state);

  for (const g of tool.groups) {
    if (g.type === 'sf') { renderSfGroup(tool, wrap); continue; }
    const sec = document.createElement('section');
    sec.className = 'group';
    const active = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    let mod = active ? (active.mod || 0) : 0;
    if (g.sizeOrder) {
      const idx = Math.max(0, g.sizeOrder.indexOf(state[g.id]) - shift);
      mod = getOption(g, g.sizeOrder[idx]).mod;
    }

    sec.innerHTML =
      '<h2>' + g.title + '<span class="group-sum">' + (mod ? fmt(mod) : '±0') + '</span></h2>' +
      (g.note ? '<p class="group-note">' + g.note + '</p>' : '') +
      '<div class="options"></div>';

    const opts = sec.querySelector('.options');
    for (const o of g.options) {
      const btn = document.createElement('button');
      const isActive = g.type === 'toggle' ? !!state[g.id] : state[g.id] === o.id;
      btn.className = 'opt' + (isActive ? ' active' : '') + (g.type === 'toggle' ? ' toggle' : '');
      btn.innerHTML = o.label + (o.sub ? '<small>' + o.sub + '</small>' : '') +
        (o.noVal ? '' : '<span class="val">' + fmt(o.mod || 0) + '</span>');
      btn.addEventListener('click', () => {
        if (g.type === 'toggle') state[g.id] = !state[g.id];
        else state[g.id] = o.id;
        saveState(tool);
        render(tool);
      });
      opts.appendChild(btn);
    }
    wrap.appendChild(sec);
  }

  const r = compute(tool);
  const val = document.getElementById(tool.id + 'ResultValue');
  val.textContent = fmt(r.total);
  val.className = 'result-value ' + (r.total > 0 ? 'positive' : r.total < 0 ? 'negative' : 'zero');
  document.getElementById(tool.id + 'ResultLabel').textContent =
    r.total > 0 ? 'Erleichterung auf die ' + tool.probe :
    r.total < 0 ? 'Erschwernis auf die ' + tool.probe :
    'keine Modifikatoren';

  const base = parseInt(document.getElementById(tool.id + 'Base').value, 10);
  const baseCard = document.getElementById(tool.id + 'ResultEff');
  if (isFinite(base)) {
    baseCard.hidden = false;
    document.getElementById(tool.id + 'EffValue').textContent =
      (base + r.total) + ' (Basis ' + base + ' ' + fmt(r.total) + ')';
  } else {
    baseCard.hidden = true;
  }

  const notes = [];
  if (r.tpNotes.length) notes.push('Schaden: ' + r.tpNotes.join(', '));
  if (r.effectNotes.length) notes.push('Wirkung: ' + r.effectNotes.join(', '));
  const tp = document.getElementById(tool.id + 'ResultTp');
  if (notes.length) { tp.hidden = false; tp.textContent = notes.join(' · '); }
  else tp.hidden = true;

  document.getElementById(tool.id + 'LuckHint').hidden = !r.luck;
  if (r.luck) document.getElementById(tool.id + 'LuckHint').textContent = '⚠ ' + r.luck;

  const list = document.getElementById(tool.id + 'Breakdown');
  if (!r.entries.length) {
    list.innerHTML = '<li class="empty">Noch keine Modifikatoren aktiv.</li>';
  } else {
    list.innerHTML = r.entries.map(e =>
      '<li><span>' + e.group + ': ' + e.label + '</span>' +
      '<span class="bval ' + (e.mod > 0 ? 'positive' : e.mod < 0 ? 'negative' : 'zero') + '">' + fmt(e.mod) + '</span></li>'
    ).join('') +
    '<li><span><strong>Gesamt</strong></span><span class="bval ' +
    (r.total > 0 ? 'positive' : r.total < 0 ? 'negative' : 'zero') + '"><strong>' + fmt(r.total) + '</strong></span></li>';
  }
}

function renderSfGroup(tool, wrap) {
  const state = states[tool.id];
  const g = getGroup(tool.groups, 'sf');
  const sec = document.createElement('section');
  sec.className = 'group';
  sec.innerHTML = '<h2>' + g.title + '</h2>' + (g.note ? '<p class="group-note">' + g.note + '</p>' : '');

  for (const sub of g.groups) {
    const box = document.createElement('div');
    box.className = 'sf-item';
    if (sub.type === 'slider') {
      const n = state.sf[sub.id] || 0;
      const mod = sub.sliderMod ? sub.sliderMod(state.sf) : 0;
      box.innerHTML =
        '<div class="sf-head"><strong>' + sub.title + '</strong>' +
        '<span class="group-sum">' + (mod ? fmt(mod) : '±0') + '</span></div>' +
        (sub.note ? '<p class="group-note">' + sub.note + '</p>' : '') +
        '<div class="slider-row"><input type="range" min="' + sub.min + '" max="' + sub.max + '" step="1" value="' + n + '" id="sl_' + tool.id + '_' + sub.id + '">' +
        '<span class="slider-val" id="slv_' + tool.id + '_' + sub.id + '">' + n + (sub.unit || ' TP') + '</span></div>';
      sec.appendChild(box);
      const sl = box.querySelector('#sl_' + tool.id + '_' + sub.id);
      sl.addEventListener('input', () => {
        state.sf[sub.id] = parseInt(sl.value, 10);
        saveState(tool);
        render(tool);
      });
    } else {
      const active = sub.type === 'toggle' ? (state.sf[sub.id] ? sub.options[0] : null) : getOption(sub, state.sf[sub.id]);
      const mod = active ? (active.mod || 0) : 0;
      box.innerHTML =
        '<div class="sf-head"><strong>' + sub.title + '</strong>' +
        (sub.type !== 'toggle' || state.sf[sub.id] ? '<span class="group-sum">' + (mod ? fmt(mod) : '±0') + '</span>' : '') + '</div>' +
        (sub.note ? '<p class="group-note">' + sub.note + '</p>' : '') +
        '<div class="options"></div>';
      sec.appendChild(box);
      const opts = box.querySelector('.options');
      for (const o of sub.options) {
        const btn = document.createElement('button');
        const isActive = sub.type === 'toggle' ? !!state.sf[sub.id] : state.sf[sub.id] === o.id;
        btn.className = 'opt' + (isActive ? ' active' : '') + (sub.type === 'toggle' ? ' toggle' : '');
        btn.innerHTML = o.label + (o.sub ? '<small>' + o.sub + '</small>' : '') +
          (o.mod ? '<span class="val">' + fmt(o.mod) + '</span>' : '');
        btn.addEventListener('click', () => {
          if (sub.type === 'toggle') state.sf[sub.id] = !state.sf[sub.id];
          else state.sf[sub.id] = o.id;
          saveState(tool);
          render(tool);
        });
        opts.appendChild(btn);
      }
    }
  }
  wrap.appendChild(sec);
}

const TAB_KEY = 'dsa41_active_tab';

function setTab(id) {
  const tab = document.querySelector('.tab[data-tab="' + id + '"]');
  if (!tab) id = 'fk';
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
  const tool = TOOLS[id];
  document.getElementById('subtitle').textContent = tool.subtitle;
  localStorage.setItem(TAB_KEY, id);
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => setTab(btn.dataset.tab));
});

for (const tool of Object.values(TOOLS)) {
  document.getElementById(tool.id + 'BtnReset').addEventListener('click', () => {
    states[tool.id] = defaultState(tool.groups);
    saveState(tool);
    document.getElementById(tool.id + 'Base').value = '';
    render(tool);
  });
  document.getElementById(tool.id + 'Base').addEventListener('input', () => render(tool));
}

render(TOOLS.fk);
render(TOOLS.nk);
setTab(localStorage.getItem(TAB_KEY) === 'nk' ? 'nk' : 'fk');
