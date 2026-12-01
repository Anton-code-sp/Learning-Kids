'use strict';
/* =========================================================================
   Geometría del manual de montaje en protoboard — robot Learning Kids
   Fuente eléctrica: robot/electronica/_export/robot.net (KiCad, 2026-11-22)
   ========================================================================= */

// ---------------------------------------------------------------- geometría
// Protoboard de 830 puntos: 63 columnas x 10 filas.
// El canal central mide 3 pasos (7,62 mm), que es lo que necesita un DIP 0.3".
const P = 22;
const X0 = 46, Y0 = 230;
const COLS = 63;
const ROWIDX = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 7, g: 8, h: 9, i: 10, j: 11 };
const X = c => X0 + (c - 1) * P;
const Y = r => Y0 + ROWIDX[r] * P;
const yTopRail = Y0 - 2 * P;
const yBotRail = Y0 + 13 * P;
const BOARD = {
  x0: X(1) - P * 0.9, x1: X(COLS) + P * 0.9,
  y0: yTopRail - P * 1.2, y1: yBotRail + P * 1.2
};

// ---------------------------------------------------------------- colores
const C = {
  v5: '#dc2626', gnd: '#1f2937', v33: '#ea580c', i2s: '#2563eb',
  spi: '#0d9488', mot: '#7c3aed', rf: '#a16207', led: '#db2777',
  btn: '#78350f', sig: '#0891b2'
};

// ---------------------------------------------------------------- pines
const ESP = {
  '3V3a': [3, 'a'], '3V3b': [4, 'a'], 'RST': [5, 'a'], 'IO4': [6, 'a'], 'IO5': [7, 'a'],
  'IO6': [8, 'a'], 'IO7': [9, 'a'], 'IO15': [10, 'a'], 'IO16': [11, 'a'], 'IO17': [12, 'a'],
  'IO18': [13, 'a'], 'IO8': [14, 'a'], 'IO3': [15, 'a'], 'IO46': [16, 'a'], 'IO9': [17, 'a'],
  'IO10': [18, 'a'], 'IO11': [19, 'a'], 'IO12': [20, 'a'], 'IO13': [21, 'a'], 'IO14': [22, 'a'],
  '5V': [23, 'a'], 'GND1': [24, 'a'],
  'GND2': [3, 'i'], 'TX': [4, 'i'], 'RX': [5, 'i'], 'IO1': [6, 'i'], 'IO2': [7, 'i'],
  'IO42': [8, 'i'], 'IO41': [9, 'i'], 'IO40': [10, 'i'], 'IO39': [11, 'i'], 'IO38': [12, 'i'],
  'IO37': [13, 'i'], 'IO36': [14, 'i'], 'IO35': [15, 'i'], 'IO0': [16, 'i'], 'IO45': [17, 'i'],
  'IO48': [18, 'i'], 'IO47': [19, 'i'], 'IO21': [20, 'i'], 'IO20': [21, 'i'], 'IO19': [22, 'i'],
  'GND3': [23, 'i'], 'GND4': [24, 'i']
};

const AMP = { 'LRC': [27, 'f'], 'BCLK': [28, 'f'], 'DIN': [29, 'f'], 'GAIN': [30, 'f'], 'SD': [31, 'f'], 'GND': [32, 'f'], 'VIN': [33, 'f'] };

const MIC = { 'GND': [35, 'g'], 'VDD': [36, 'g'], 'SD': [37, 'g'], 'LR': [38, 'g'], 'WS': [39, 'g'], 'SCK': [40, 'g'] };

// HT12D girado 180 grados: las direcciones (pines 1-9) quedan en la fila f,
// para que sus cables bajen a GND sin cruzarse con los pines de la fila e.
const HT = {};
for (let n = 1; n <= 9; n++) HT['p' + n] = [50 - n, 'f'];
for (let n = 10; n <= 18; n++) HT['p' + n] = [n - 10 + 41, 'e'];

const CD = {};
for (let n = 1; n <= 8; n++) CD['p' + n] = [50 + n, 'e'];
for (let n = 9; n <= 16; n++) CD['p' + n] = [67 - n, 'f'];

const ALL = { ESP, AMP, MIC, HT, CD };
const ESPNAME = { '3V3a': '3V3', '3V3b': '3V3', 'GND1': 'GND', 'GND2': 'GND', 'GND3': 'GND', 'GND4': 'GND' };

// ---------------------------------------------------------------- bloques fuera de la placa
function block(id, label, x, y, w, pins, sub, pinXs) {
  const n = pins.length;
  const map = {};
  if (pinXs) {
    pins.forEach((p, i) => { map[p] = [pinXs[i], y + 62]; });
    const bx = Math.min(...pinXs) - 26, bw = Math.max(...pinXs) - Math.min(...pinXs) + 52;
    return { id, label, sub, x: bx, y, w: bw, h: 68, map };
  }
  const gap = Math.min(26, (w - 24) / Math.max(1, n - 1));
  const x0 = x + (w - gap * (n - 1)) / 2;
  pins.forEach((p, i) => { map[p] = [x0 + i * gap, y + 62]; });
  return { id, label, sub, x, y, w, h: 68, map };
}
const cols = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => X(a + i));

const OFF = {
  tft:  block('tft',  'TFT 3,5"', 250, 8, 220, ['GND', 'VCC', 'SCL', 'SDA', 'RST', 'DC', 'CS', 'BL', 'SDO'], 'la cara'),
  l298: block('l298', 'L298N', 390, 8, 200, ['IN1', 'IN2', 'IN3', 'IN4', 'ENA', 'ENB', '5V', 'GND'], 'driver de motores', cols(17, 24)),
  sr04: block('sr04', 'HC-SR04', 110, 8, 170, ['VCC', 'TRIG', 'ECHO', 'GND'], 'sensor frontal'),
  spk:  block('spk',  'Altavoz', 600, 8, 150, ['-', '+'], '4–8 Ω', [672, 696]),
  mic:  block('mic',  'INMP441', 800, 8, 190, ['GND', 'VDD', 'SD', 'L/R', 'WS', 'SCK'], 'micrófono I2S', cols(35, 40)),
  rf:   block('rf',   'RX 433', 1010, 8, 140, ['VCC', 'DATA', 'DATA2', 'GND'], 'receptor'),
  led:  block('led',  'LED RGB', 610, 76, 170, ['COM', 'R', 'G', 'B'], 'escudo del pecho'),
  bat:  block('bat',  'Pack 2S + BMS', 250, 76, 220, ['P+', 'P-', 'C+', 'C-'], '7,4 V', [X(10), X(11), X(13), X(14)]),
  reg:  block('reg',  'LM2596', 505, 76, 180, ['IN+', 'IN-', 'OUT+', 'OUT-'], '5 V regulado', [X(19), X(20), X(23), X(24)])
};

// ---------------------------------------------------------------- utilidades SVG
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hole = (col, row) => `<circle class="hole" cx="${X(col)}" cy="${Y(row)}" r="2.3"/>`;
const railHole = (side, col) => `<circle class="hole" cx="${X(col)}" cy="${side === 'top' ? yTopRail : yBotRail}" r="2.3"/>`;
const rect = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const txt = (x, y, s, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`;

// ---------------------------------------------------------------- placa
function drawBoard() {
  let s = '';
  s += `<rect x="${BOARD.x0}" y="${BOARD.y0}" width="${BOARD.x1 - BOARD.x0}" height="${BOARD.y1 - BOARD.y0}" rx="10" class="board"/>`;
  s += `<rect x="${BOARD.x0 + 4}" y="${BOARD.y0 + 4}" width="${BOARD.x1 - BOARD.x0 - 8}" height="${BOARD.y1 - BOARD.y0 - 8}" rx="8" class="boardInner"/>`;

  s += `<rect x="${BOARD.x0 + 8}" y="${yTopRail - 11}" width="${BOARD.x1 - BOARD.x0 - 16}" height="22" rx="3" class="rail"/>`;
  s += `<rect x="${BOARD.x0 + 8}" y="${yBotRail - 11}" width="${BOARD.x1 - BOARD.x0 - 16}" height="22" rx="3" class="rail"/>`;
  s += txt(BOARD.x0 + 20, yTopRail - 16, '+5 V', 'railLabel pos');
  s += txt(BOARD.x1 - 20, yTopRail - 16, '+5 V', 'railLabel pos', 'end');
  s += txt(BOARD.x0 + 20, yBotRail + 22, 'GND', 'railLabel neg');
  s += txt(BOARD.x1 - 20, yBotRail + 22, 'GND', 'railLabel neg', 'end');

  for (let c = 1; c <= COLS; c++) {
    s += railHole('top', c);
    s += railHole('bot', c);
    for (const r of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) s += hole(c, r);
  }

  for (let c = 1; c <= COLS; c += 5) {
    s += txt(X(c), BOARD.y0 + 14, c, 'coord');
    s += txt(X(c), BOARD.y1 - 5, c, 'coord');
  }
  for (const r of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) {
    s += txt(BOARD.x0 + 12, Y(r) + 3, r, 'coord');
    s += txt(BOARD.x1 - 12, Y(r) + 3, r, 'coord');
  }
  s += `<line x1="${X(31) + P / 2}" y1="${yTopRail - 12}" x2="${X(31) + P / 2}" y2="${yTopRail + 12}" class="split"/>`;
  s += `<line x1="${X(31) + P / 2}" y1="${yBotRail - 12}" x2="${X(31) + P / 2}" y2="${yBotRail + 12}" class="split"/>`;
  return s;
}

// ---------------------------------------------------------------- módulos
function drawEsp(active = []) {
  const x0 = X(1) - P * 0.45, x1 = X(25) + P * 0.45;
  const y0 = Y('a') - P * 0.45, y1 = Y('i') + P * 0.45;
  let s = rect(x0, y0, x1 - x0, y1 - y0, 'mod esp');
  s += `<text x="${(x0 + x1) / 2}" y="${(y0 + y1) / 2 - 2}" class="modTitle big">ESP32-S3</text>`;
  s += `<text x="${(x0 + x1) / 2}" y="${(y0 + y1) / 2 + 12}" class="modSub big">DevKitC · N16R8</text>`;
  for (const [key, [c, r]] of Object.entries(ESP)) {
    const on = active.includes(key);
    s += `<circle cx="${X(c)}" cy="${Y(r)}" r="3" class="pin ${on ? 'on' : ''}"/>`;
    const up = r === 'a';
    const ly = up ? Y(r) + 9 : Y(r) - 9;
    s += `<text x="${X(c)}" y="${ly}" class="pinLabel ${on ? 'on' : ''}" text-anchor="${up ? 'start' : 'end'}" transform="rotate(-90 ${X(c)} ${ly})">${esc(ESPNAME[key] || key)}</text>`;
  }
  return s;
}

function drawAmp(active = []) {
  const x0 = X(26) - P * 0.4, x1 = X(34) + P * 0.4;
  const y0 = Y('a') - P * 0.4, y1 = Y('f') + P * 0.4;
  let s = rect(x0, y0, x1 - x0, y1 - y0, 'mod amp');
  s += `<text x="${(x0 + x1) / 2}" y="${y0 + 18}" class="modTitle">MAX98357A</text>`;
  s += `<text x="${(x0 + x1) / 2}" y="${y0 + 30}" class="modSub">I2S · 3 W · 5 V</text>`;
  s += `<rect x="${(x0 + x1) / 2 - 24}" y="${y0 + 40}" width="48" height="18" rx="3" class="borne"/>`;
  s += `<text x="${(x0 + x1) / 2}" y="${y0 + 53}" class="borneLabel">SPK − +</text>`;
  for (const [name, [c, r]] of Object.entries(AMP)) {
    const on = active.includes(name);
    s += `<circle cx="${X(c)}" cy="${Y(r)}" r="3" class="pin ${on ? 'on' : ''}"/>`;
    s += `<text x="${X(c)}" y="${Y(r) - 9}" class="pinLabel ${on ? 'on' : ''}" text-anchor="start" transform="rotate(-90 ${X(c)} ${Y(r) - 9})">${esc(name)}</text>`;
  }
  return s;
}

function drawDip(map, x0col, x1col, title, sub, active = [], mirror = false) {
  const x0 = X(x0col) - P * 0.55, x1 = X(x1col) + P * 0.55;
  const y0 = Y('e') - P * 0.55, y1 = Y('f') + P * 0.55;
  let s = rect(x0, y0, x1 - x0, y1 - y0, 'mod dip');
  s += `<path d="M ${mirror ? x1 - 12 : x0 + 12} ${y0 + 6} a 7 7 0 0 0 0 14" class="notch"/>`;
  s += `<text x="${(x0 + x1) / 2}" y="${y0 + 16}" class="modTitle">${esc(title)}</text>`;
  s += `<text x="${(x0 + x1) / 2}" y="${y1 - 6}" class="modSub">${esc(sub)}</text>`;
  for (const [key, [c, r]] of Object.entries(map)) {
    const on = active.includes(key);
    s += `<circle cx="${X(c)}" cy="${Y(r)}" r="3" class="pin ${on ? 'on' : ''}"/>`;
    const dy = r === 'e' ? -7 : 9;
    s += `<text x="${X(c)}" y="${Y(r) + dy}" class="dipNum">${key.slice(1)}</text>`;
  }
  return s;
}

function drawMicPads(active = []) {
  let s = '';
  for (const [name, [c, r]] of Object.entries(MIC)) {
    const on = active.includes(name);
    s += `<circle cx="${X(c)}" cy="${Y(r)}" r="3.4" class="pin ${on ? 'on' : ''}"/>`;
    s += `<text x="${X(c)}" y="${Y(r) + 19}" class="padLabel ${on ? 'on' : ''}">${esc(name)}</text>`;
  }
  s += txt(X(37.5), Y('g') - 16, 'pads del INMP441 (por cables)', 'modSub');
  return s;
}

function drawParts(list) {
  let s = '';
  for (const p of list) {
    const x1 = X(p.a[0]), y1 = Y(p.a[1]), x2 = X(p.b[0]), y2 = Y(p.b[1]);
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    if (p.type === 'q') {
      s += `<circle cx="${x1}" cy="${y1}" r="9" class="qbody"/>`;
      s += `<line x1="${x1}" y1="${y1 - 9}" x2="${x1}" y2="${y2}" class="lead"/>`;
      s += `<text x="${x1}" y="${y1 - 14}" class="partLabel">${esc(p.label)}</text>`;
      continue;
    }
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="lead"/>`;
    s += `<rect x="${cx - 15}" y="${cy - 6}" width="30" height="12" rx="5" class="body ${p.type}"/>`;
    s += `<text x="${cx}" y="${cy - 10}" class="partLabel">${esc(p.label)}</text>`;
  }
  return s;
}

// ---------------------------------------------------------------- cables
function endpoint(ep) {
  const mod = ep[0], pin = ep[1];
  if (mod === 'hole') return { x: X(pin[0]), y: Y(pin[1]), lab: `fila ${pin[1]}, col ${pin[0]}` };
  if (mod === 'rail') return {
    x: X(ep[2]), y: pin === 'top' ? yTopRail : yBotRail,
    lab: `${pin === 'top' ? 'riel +5 V' : 'riel GND'}, col ${ep[2]}`
  };
  if (mod === 'AMP' && (pin === 'SPK+' || pin === 'SPK-')) {
    const cx = (X(26) + X(34)) / 2;
    return { x: cx + (pin === 'SPK+' ? 12 : -12), y: Y('a') + 50, lab: `MAX98357A bornera ${pin}` };
  }
  if (OFF[mod]) {
    const p = OFF[mod].map[pin];
    return { x: p[0], y: p[1], lab: `${OFF[mod].label} · pin ${pin}` };
  }
  const p = ALL[mod][pin];
  const names = { ESP: 'ESP32', AMP: 'MAX98357A', MIC: 'INMP441', HT: 'HT12D', CD: 'CD4050' };
  const pname = mod === 'ESP' ? (ESPNAME[pin] || pin) : pin;
  return { x: X(p[0]), y: Y(p[1]), lab: `${names[mod]} ${pname} · fila ${p[1]}, col ${p[0]}` };
}

function drawWires(wires) {
  let s = '';
  wires.forEach((w, i) => {
    const a = endpoint(w.from);
    const b = endpoint(w.to);
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    let cxp, cyp, dpath;
    if (Math.abs(b.x - a.x) < 2) {
      cxp = a.x; cyp = (a.y + b.y) / 2;
    } else if (Math.abs(b.x - a.x) < 30) {
      // cable casi vertical: se abre a un lado para no cruzar un pin del lado opuesto
      const bow = (i % 2 === 0 ? 1 : -1) * (9 + (i % 3) * 3);
      cxp = (a.x + b.x) / 2 + bow;
      cyp = (a.y + b.y) / 2;
    } else {
      const lift = 14 + d * 0.20 + (i % 4) * 6;
      cxp = (a.x + b.x) / 2;
      cyp = Math.min(a.y, b.y) - lift;
    }
    dpath = `M${a.x},${a.y} Q${cxp},${cyp} ${b.x},${b.y}`;
    s += `<path d="${dpath}" class="wire" stroke="${w.color}"/>`;
    s += `<circle cx="${a.x}" cy="${a.y}" r="3.4" fill="${w.color}" class="wdot"/>`;
    s += `<circle cx="${b.x}" cy="${b.y}" r="3.4" fill="${w.color}" class="wdot"/>`;
    if (w.tag) {
      const t = 0.30 + (i % 4) * 0.13;
      const u = 1 - t;
      const mx = u * u * a.x + 2 * u * t * cxp + t * t * b.x;
      const my = u * u * a.y + 2 * u * t * cyp + t * t * b.y;
      const tw = 7 + w.tag.length * 5.2;
      s += `<rect x="${mx - tw / 2}" y="${my - 8}" width="${tw}" height="16" rx="8" class="tagbg"/>`;
      s += `<text x="${mx}" y="${my + 3.6}" class="tagtext">${esc(w.tag)}</text>`;
    }
  });
  return s;
}

// ---------------------------------------------------------------- SVG
function svgStation(wires, opts = {}) {
  const { activePins = {}, parts = [], off = [], ht, cd, mic, amp } = opts;
  const h = Math.ceil(BOARD.y1) + 26;
  const vy = off.length ? 0 : Math.round(yTopRail - P * 1.5);
  const vh = h - vy;

  // encuadre: solo el trozo de placa que este paso usa
  let cx0 = X(1) - P, cx1 = X(25) + P;
  const grow = (a, b) => { if (a < cx0) cx0 = a; if (b > cx1) cx1 = b; };
  if (amp) grow(X(26) - P, X(34) + P);
  if (mic) grow(X(35) - P, X(41) + P);
  if (ht) grow(X(40) - P, X(50) + P);
  if (cd) grow(X(50) - P, X(59) + P);
  for (const p of parts) { grow(X(p.a[0]) - P, X(p.a[0]) + P); grow(X(p.b[0]) - P, X(p.b[0]) + P); }
  for (const w of wires) for (const ep of [w.from, w.to]) { const e = endpoint(ep); grow(e.x - P, e.x + P); }
  for (const id of off) { const b = OFF[id]; grow(b.x - 12, b.x + b.w + 12); }
  const minW = 30 * P;
  if (cx1 - cx0 < minW) { const mid = (cx0 + cx1) / 2; cx0 = mid - minW / 2; cx1 = mid + minW / 2; }
  cx0 = Math.max(-20, cx0); cx1 = Math.min(BOARD.x1 + 24, cx1);

  let s = `<svg viewBox="${cx0.toFixed(0)} ${vy} ${(cx1 - cx0).toFixed(0)} ${vh}" class="diagram" role="img">`;
  s += drawBoard();
  s += drawEsp(activePins.ESP || []);
  if (amp) s += drawAmp(activePins.AMP || []);
  if (ht) s += drawDip(HT, 41, 49, 'HT12D', 'decodificador', activePins.HT || [], true);
  if (cd) s += drawDip(CD, 51, 58, 'CD4050', 'adaptador 5 → 3,3 V', activePins.CD || []);
  if (mic) s += drawMicPads(activePins.MIC || []);
  if (parts.length) s += drawParts(parts);
  for (const id of off) {
    const b = OFF[id];
    s += rect(b.x, b.y, b.w, b.h, 'mod off');
    s += `<text x="${b.x + b.w / 2}" y="${b.y + 15}" class="modTitle">${esc(b.label)}</text>`;
    s += `<text x="${b.x + b.w / 2}" y="${b.y + 27}" class="modSub">${esc(b.sub || '')}</text>`;
    for (const [k, pos] of Object.entries(b.map)) {
      s += `<circle cx="${pos[0]}" cy="${pos[1] - 2}" r="3" class="pin on"/>`;
      s += `<text x="${pos[0]}" y="${pos[1] - 7}" class="pinLabel on" text-anchor="start" transform="rotate(-90 ${pos[0]} ${pos[1] - 7})">${esc(k)}</text>`;
    }
  }
  s += drawWires(wires);
  s += '</svg>';
  return s;
}

module.exports = { P, X, Y, C, ESP, AMP, MIC, HT, CD, OFF, BOARD, svgStation, endpoint, esc, X0, Y0, COLS, ROWIDX, yTopRail, yBotRail };
