'use strict';

const LS_KEY = 'dsa41_fernkampf_v2';

// Modifikatoren nach DSA 4.1 (Basisregelwerk / Kodex des Schwertes).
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
      },
      {
        id: 'meisterschuetze', title: 'Meisterschütze', type: 'toggle', def: false,
        note: 'Gezielter Schuss kostet nur –2 statt –3 pro angesagtem TP',
        options: [{ id: 'ms', label: 'Meisterschütze gelernt', mod: 0 }],
      },
    ],
  },
];

const SIZE_ORDER = ['winzig', 'klein', 'mittel', 'gross', 'riesig'];
const SCHARFSCHUETZE_IDS = ['distanz', 'groesse', 'zielBewegung', 'haken', 'schuetzeBewegung'];

function defaultState() {
  const s = {};
  for (const g of GROUPS) s[g.id] = g.type === 'sf' ? {} : g.def;
  return s;
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (!raw) return defaultState();
    const s = defaultState();
    for (const g of GROUPS) {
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
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function getGroup(id) { return GROUPS.find(g => g.id === id); }
function getOption(g, id) { return g.options.find(o => o.id === id); }
function sfState(subId) { return state.sf[subId]; }
function getSfGroup(subId) { return getGroup('sf').groups.find(g => g.id === subId); }

function fmt(v) {
  if (v > 0) return '+' + v;
  return String(v);
}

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
  const tpNotes = [];

  for (const g of GROUPS) {
    if (g.type === 'sf') continue;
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
    if (opt.tp) tpNotes.push(opt.tp);
    entries.push({ group: g.title, label, mod });
  }

  // Sonderfertigkeiten
  const sf = state.sf;
  const scharfOpt = getOption(getSfGroup('scharfschuetze'), sf.scharfschuetze);
  if (scharfOpt && scharfOpt.mod) {
    let subtotal = 0;
    for (const id of SCHARFSCHUETZE_IDS) {
      const g = getGroup(id);
      const opt = g.type === 'toggle' ? (state[id] ? g.options[0] : null) : getOption(g, state[id]);
      if (!opt) continue;
      let m = opt.mod || 0;
      if (id === 'groesse') m = getOption(g, effectiveSize()).mod;
      subtotal += m;
    }
    const bonus = subtotal < 0 ? Math.min(scharfOpt.mod, -subtotal) : 0;
    if (bonus) {
      total += bonus;
      entries.push({ group: 'Scharfschütze ' + scharfOpt.label, label: 'senkt Erschwernis aus Distanz/Größe/Bewegung', mod: bonus });
    }
  }

  const praezOpt = getOption(getSfGroup('praeziser'), sf.praeziser);
  if (praezOpt && praezOpt.mod) {
    total += praezOpt.mod;
    if (praezOpt.tp) tpNotes.push(praezOpt.tp);
    entries.push({ group: 'Präziser Schuss/Wurf ' + praezOpt.label, label: 'TP-Bonus ' + praezOpt.tp, mod: praezOpt.mod });
  }

  const kernOpt = getOption(getSfGroup('kernschuss'), sf.kernschuss);
  if (kernOpt && kernOpt.id !== 'aus') {
    total += kernOpt.mod;
    entries.push({ group: 'Kernschuss ' + kernOpt.label, label: 'Schuss aus der Angriffsdistanz', mod: kernOpt.mod });
  }

  const gezielt = sf.gezielt || 0;
  if (gezielt > 0) {
    const per = sf.meisterschuetze ? 2 : 3;
    const mod = -per * gezielt;
    total += mod;
    tpNotes.push('+' + gezielt + ' TP');
    entries.push({ group: 'Gezielter Schuss', label: gezielt + ' TP angesagt (–' + per + ' je TP' + (sf.meisterschuetze ? ', Meisterschütze' : '') + ')', mod });
  }

  if (sf.riskSchuss) {
    const bonus = total < 0 ? Math.min(4, -total) : 0;
    if (bonus) {
      total += bonus;
      entries.push({ group: 'Riskanter Schuss', label: 'ignoriert bis zu 4 Erschwernis', mod: bonus });
    }
  }

  return { entries, total, luck, tpNotes };
}

function render() {
  const wrap = document.getElementById('groups');
  wrap.innerHTML = '';

  for (const g of GROUPS) {
    if (g.type === 'sf') { renderSfGroup(wrap); continue; }
    const sec = document.createElement('section');
    sec.className = 'group';
    const active = g.type === 'toggle' ? (state[g.id] ? g.options[0] : null) : getOption(g, state[g.id]);
    let mod = active ? (active.mod || 0) : 0;
    if (g.id === 'groesse') mod = getOption(g, effectiveSize()).mod;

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
  if (r.tpNotes.length) { tp.hidden = false; tp.textContent = 'Schaden: ' + r.tpNotes.join(', '); }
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

function renderSfGroup(wrap) {
  const g = getGroup('sf');
  const sec = document.createElement('section');
  sec.className = 'group';
  sec.innerHTML = '<h2>' + g.title + '</h2>' + (g.note ? '<p class="group-note">' + g.note + '</p>' : '');

  for (const sub of g.groups) {
    const box = document.createElement('div');
    box.className = 'sf-item';
    if (sub.type === 'slider') {
      const n = state.sf[sub.id] || 0;
      const per = state.sf.meisterschuetze ? 2 : 3;
      box.innerHTML =
        '<div class="sf-head"><strong>' + sub.title + '</strong>' +
        '<span class="group-sum">' + (n ? fmt(-per * n) : '±0') + '</span></div>' +
        (sub.note ? '<p class="group-note">' + sub.note + '</p>' : '') +
        '<div class="slider-row"><input type="range" min="' + sub.min + '" max="' + sub.max + '" step="1" value="' + n + '" id="sl_' + sub.id + '">' +
        '<span class="slider-val" id="slv_' + sub.id + '">' + n + ' TP</span></div>';
      sec.appendChild(box);
      const sl = box.querySelector('#sl_' + sub.id);
      sl.addEventListener('input', () => {
        state.sf[sub.id] = parseInt(sl.value, 10);
        saveState();
        render();
      });
    } else {
      const active = sub.type === 'toggle' ? (state.sf[sub.id] ? sub.options[0] : null) : getOption(sub, state.sf[sub.id]);
      let mod = active ? (active.mod || 0) : 0;
      if (sub.id === 'gezielt') mod = 0;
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
          saveState();
          render();
        });
        opts.appendChild(btn);
      }
    }
  }
  wrap.appendChild(sec);
}

document.getElementById('btnReset').addEventListener('click', () => {
  state = defaultState();
  saveState();
  document.getElementById('fkBase').value = '';
  render();
});

document.getElementById('fkBase').addEventListener('input', render);

render();
