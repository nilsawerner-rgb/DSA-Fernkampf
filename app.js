'use strict';

const LS_KEY = 'dsa41_fernkampf_v1';

// Modifikatoren nach DSA 4.1 (Basisregelwerk / Wege des Schwertes).
// mod = Wirkung auf die FK-Probe: positiv = Erleichterung, negativ = Erschwernis.
const GROUPS = [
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
    id: 'groesse', title: 'Zielgröße', type: 'single', def: 'mittel',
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
      { id: 'keine', label: 'Keine', mod: 0, shift: 0 },
      { id: 'halb', label: 'Halb', mod: 0, shift: 1 },
      { id: 'voll', label: 'Voll', mod: 0, shift: 2 },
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
];

const SIZE_ORDER = ['winzig', 'klein', 'mittel', 'gross', 'riesig'];

function defaultState() {
  const s = {};
  for (const g of GROUPS) s[g.id] = g.def;
  return s;
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (!raw) return defaultState();
    const s = defaultState();
    for (const g of GROUPS) {
      if (raw[g.id] !== undefined && g.options.some(o => o.id === raw[g.id])) s[g.id] = raw[g.id];
    }
    return s;
  } catch (e) {
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function getGroup(id) { return GROUPS.find(g => g.id === id); }
function getOption(g, id) { return g.options.find(o => o.id === id); }

function fmt(v) {
  if (v > 0) return '+' + v;
  return String(v);
}

// Effektive Zielgröße unter Berücksichtigung der Deckung.
function effectiveSize() {
  const deckung = getOption(getGroup('deckung'), state.deckung);
  const shift = deckung ? (deckung.shift || 0) : 0;
  const idx = Math.max(0, SIZE_ORDER.indexOf(state.groesse) - shift);
  return SIZE_ORDER[idx];
}

function compute() {
  const entries = [];
  let total = 0;
  let luck = null;
  let tpNote = null;

  for (const g of GROUPS) {
    const opt = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    if (!opt) continue;
    let mod = opt.mod || 0;
    let label = opt.label;

    if (g.id === 'groesse') {
      const eff = effectiveSize();
      const effOpt = getOption(g, eff);
      mod = effOpt.mod;
      if (eff !== state.groesse) label = opt.label + ' (durch Deckung: ' + effOpt.label + ')';
    }

    total += mod;
    if (opt.luck) luck = opt.luckLabel || 'Nur Glückstreffer möglich (gewürfelte 1 auf W20)';
    if (opt.tp) tpNote = opt.tp;
    entries.push({ group: g.title, label, mod });
  }
  return { entries, total, luck, tpNote };
}

function render() {
  const wrap = document.getElementById('groups');
  wrap.innerHTML = '';

  for (const g of GROUPS) {
    const sec = document.createElement('section');
    sec.className = 'group';
    const active = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    let mod = active ? (active.mod || 0) : 0;
    if (g.id === 'groesse') {
      const eff = effectiveSize();
      mod = getOption(g, eff).mod;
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
        '<span class="val">' + fmt(o.mod || 0) + '</span>';
      btn.addEventListener('click', () => {
        if (g.type === 'toggle') state[g.id] = !state[g.id];
        else state[g.id] = o.id;
        saveState();
        render();
      });
      opts.appendChild(btn);
    }
    wrap.appendChild(sec);
  }

  const r = compute();
  const val = document.getElementById('resultValue');
  val.textContent = fmt(r.total);
  val.className = 'result-value ' + (r.total > 0 ? 'positive' : r.total < 0 ? 'negative' : 'zero');
  document.getElementById('resultLabel').textContent =
    r.total > 0 ? 'Erleichterung auf die FK-Probe' :
    r.total < 0 ? 'Erschwernis auf die FK-Probe' :
    'keine Modifikatoren';

  const fkBase = parseInt(document.getElementById('fkBase').value, 10);
  const fkCard = document.getElementById('resultFk');
  if (isFinite(fkBase)) {
    fkCard.hidden = false;
    document.getElementById('effFk').textContent = (fkBase + r.total) + ' (Basis ' + fkBase + ' ' + fmt(r.total) + ')';
  } else {
    fkCard.hidden = true;
  }

  const tp = document.getElementById('resultTp');
  if (r.tpNote) { tp.hidden = false; tp.textContent = 'Schaden: ' + r.tpNote; }
  else tp.hidden = true;

  document.getElementById('luckHint').hidden = !r.luck;
  if (r.luck) document.getElementById('luckHint').textContent = '⚠ ' + r.luck;

  const list = document.getElementById('breakdown');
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

document.getElementById('btnReset').addEventListener('click', () => {
  state = defaultState();
  saveState();
  document.getElementById('fkBase').value = '';
  render();
});

document.getElementById('fkBase').addEventListener('input', render);

render();
