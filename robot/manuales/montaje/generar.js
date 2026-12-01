'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./plano');
const { C, svgStation, OFF, esc } = L;

/* ============================ utilidades de tabla ============================ */
function wireRows(wires) {
  return wires.map(w => {
    const a = L.endpoint(w.from);
    const b = L.endpoint(w.to);
    return `<tr>
      <td><span class="sw" style="background:${w.color}"></span>${esc(w.net)}</td>
      <td>${esc(a.lab)}</td>
      <td>${esc(b.lab)}</td>
    </tr>`;
  }).join('');
}

function table(wires) {
  if (!wires.length) return '';
  return `<table class="wires">
    <thead><tr><th>Cable</th><th>Desde</th><th>Hasta</th></tr></thead>
    <tbody>${wireRows(wires)}</tbody></table>`;
}

const W = (net, from, to, color, tag) => ({ net, from, to, color, tag });

/* ============================ estaciones ============================ */
const stations = [];

/* ---------------------------------------------------------------- E1 */
stations.push({
  id: 'e1', num: 1, title: 'Todo apagado: inventario y pines dudosos',
  lead: 'No se conecta nada todavía. Aquí se separan las dos fallas que más tiempo cuestan después: un módulo que ya venía mal y un pin que no sabes cuál es.',
  off: [], wires: [],
  body: `
  <h3>Qué haces</h3>
  <ol class="steps">
    <li>Extiende los módulos y marca los que ya tienes: ESP32-S3, TFT, INMP441, MAX98357A, L298N, HC-SR04, kit RF, LM2596, protoboard.</li>
    <li>Revisa que ninguno tenga pines doblados, estaño puenteado ni el condensador abollado.</li>
    <li><b>Identifica los 4 pines del receptor RF</b> con el multímetro en continuidad (ver abajo). Tiene 4 pines y solo 3 etiquetas.</li>
    <li>Si ya tienes el pack o una fuente de 7–12 V, ajusta el LM2596 a <b>5,00 V</b> ahora, antes de que alimente nada. Gira el potenciómetro con destornillador y sella con silicón.</li>
  </ol>
  <h3>Cómo identificar el receptor RF sin quemarlo</h3>
  <ol class="steps">
    <li>Pon el multímetro en <b>continuidad</b> (el modo que pita).</li>
    <li><b>GND</b>: el pin que pita contra el anillo plateado del condensador electrolítico y contra el blindaje.</li>
    <li><b>VCC</b>: el pin que llega al positivo de ese condensador (puede pasar por la bobina; si no pita, busca el pin que va al regulador).</li>
    <li>Los dos que quedan son <b>DATA</b>; en casi todos estos módulos están unidos entre sí y pitan uno con otro. Usa el que te quede más cómodo; el otro se deja libre.</li>
  </ol>
  <div class="box warn"><b>Si no logras identificar VCC y GND, no lo conectes.</b> Invertirlos lo destruye en un segundo. Mándame una foto de la cara de soldadura y lo resolvemos.</div>`
});

/* ---------------------------------------------------------------- E2 */
const e2w = [
  W('+5 V', ['ESP', '5V'], ['rail', 'top', 23], C.v5),
  W('GND', ['ESP', 'GND3'], ['rail', 'bot', 23], C.gnd),
  W('GND', ['ESP', 'GND4'], ['rail', 'bot', 24], C.gnd),
  W('GND', ['ESP', 'GND2'], ['rail', 'bot', 3], C.gnd),
  W('+5 V', ['rail', 'top', 30], ['rail', 'top', 34], C.v5)
];
stations.push({
  id: 'e2', num: 2, title: 'La placa base: buses y ESP32',
  lead: 'El ESP32 se monta a caballo del canal central. La fila de pines de arriba cae en la fila <b>a</b> y la de abajo en la fila <b>i</b>.',
  off: [], wires: e2w,
  active: { ESP: ['5V', 'GND2', 'GND3', 'GND4'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li>Coloca el ESP32 con la antena a la izquierda y los dos USB-C hacia abajo, en las <b>columnas 1 a 25</b>.</li>
    <li>Riel <b>de arriba = +5 V</b>. Riel <b>de abajo = GND</b>. No los cruces nunca.</li>
    <li>Alimenta el riel de 5 V desde el pin <code>5V</code> del ESP32 (columna 23, fila a). Con el USB conectado, ese pin entrega 5 V a toda la placa.</li>
    <li>Baja a GND los tres pines de masa que quedan cerca del riel (fila i, columnas 3, 23 y 24).</li>
    <li>Puentea las dos mitades de cada riel: en esta placa los rieles vienen partidos al centro (columnas 31–32).</li>
    <li>Regla de dibujo: todo lo que baja a un riel entra por una columna <b>libre</b> (1, 2, 25 o de la 26 en adelante). Si entrara por una columna de pines del ESP32, el cable pasaría por encima de un pin y el dibujo mentiría.</li>
    <li>Las columnas <b>3 y 4</b> (filas b–e) quedan como bus de <b>3,3 V</b>: son los dos pines 3V3 del módulo. No necesitan cable, solo no las uses para otra cosa.</li>
  </ol>
  ${table(e2w)}
  <div class="box check"><b>Antes de encender:</b> con el multímetro en continuidad, entre el riel de 5 V y el de GND <b>no debe pitar</b>. Si pita, hay un puente: quítalo antes de conectar el USB.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> conecta el USB. El LED RGB de la placa enciende y el puerto serie aparece en la computadora. Si no aparece, el problema es el cable USB, no el montaje.</div>
  <div class="box danger"><b>Nunca:</b> unir 5 V con 3,3 V, ni conectar el USB y el pack a la vez.</div>`
});

/* ---------------------------------------------------------------- E3 */
const e3w = [
  W('+5 V', ['AMP', 'VIN'], ['rail', 'top', 33], C.v5),
  W('GND', ['AMP', 'GND'], ['rail', 'bot', 32], C.gnd),
  W('+5 V', ['AMP', 'SD'], ['rail', 'top', 31], C.v5),
  W('BCLK', ['AMP', 'BCLK'], ['ESP', 'IO4'], C.i2s),
  W('LRC', ['AMP', 'LRC'], ['ESP', 'IO5'], C.i2s),
  W('DIN', ['AMP', 'DIN'], ['ESP', 'IO7'], C.i2s),
  W('SPK+', ['AMP', 'SPK+'], ['spk', '+'], C.gnd),
  W('SPK−', ['AMP', 'SPK-'], ['spk', '-'], C.gnd)
];
stations.push({
  id: 'e3', num: 3, title: 'Amplificador y altavoz',
  lead: 'El MAX98357A va en las columnas 26 a 34, con sus 7 pines en la fila <b>f</b>. La bornera verde del altavoz queda hacia arriba.',
  off: ['spk'], wires: e3w,
  active: { ESP: ['IO4', 'IO5', 'IO7'], AMP: ['VIN', 'GND', 'SD', 'BCLK', 'LRC', 'DIN'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li>Pines del módulo, de izquierda a derecha: <code>LRC · BCLK · DIN · GAIN · SD · GND · VIN</code>.</li>
    <li><code>VIN</code> y <code>SD</code> al riel de 5 V. Con <code>SD</code> en 5 V el amplificador queda siempre encendido.</li>
    <li><code>GAIN</code> se deja <b>al aire</b> (queda en 9 dB, la ganancia más segura).</li>
    <li>Los tres cables de audio van al ESP32: <code>BCLK→IO4</code>, <code>LRC→IO5</code>, <code>DIN→IO7</code>.</li>
    <li>El altavoz va <b>solo</b> a la bornera <code>SPK−</code> / <code>SPK+</code>.</li>
  </ol>
  ${table(e3w)}
  <div class="box check"><b>Antes de encender:</b> mide entre <code>VIN</code> y <code>GND</code> del módulo: 5,0 V. Y comprueba que ningún cable del altavoz toque otro pin.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> sube un sketch que genere un tono de 1 kHz por I2S. Se debe oír claro y sin zumbido. Si suena bajito, es el altavoz de 8 Ω (ver nota).</div>
  <div class="box danger"><b>Nunca</b> conectes el altavoz a un GPIO ni a 5 V directo: solo a <code>SPK±</code>.</div>
  <div class="box note">Tu altavoz es de <b>8 Ω / 1,5 W</b>: funciona, pero suena más bajo que el de 4 Ω / 3 W del plan. Mide el volumen en la prueba final antes de cambiar nada.</div>`
});

/* ---------------------------------------------------------------- E4 */
const e4w = [
  W('3V3', ['MIC', 'VDD'], ['hole', [4, 'b']], C.v33),
  W('GND', ['MIC', 'GND'], ['rail', 'bot', 35], C.gnd),
  W('GND', ['MIC', 'LR'], ['rail', 'bot', 38], C.gnd),
  W('LRC', ['MIC', 'WS'], ['hole', [27, 'c']], C.i2s),
  W('BCLK', ['MIC', 'SCK'], ['hole', [28, 'c']], C.i2s),
  W('MIC_SD', ['MIC', 'SD'], ['ESP', 'IO6'], C.i2s)
];
stations.push({
  id: 'e4', num: 4, title: 'Micrófono INMP441',
  lead: 'Tu módulo es de <b>2×3</b>, no de una fila. Por eso no se puede clavar en la placa: sus dos filas caerían en la misma columna y se cortocircuitarían. Va con seis cables Dupont hembra.',
  off: ['mic'], wires: e4w,
  mic: true,
  active: { ESP: ['IO6'], MIC: ['VDD', 'GND', 'LR', 'WS', 'SCK', 'SD'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li>Los seis cables entran en la fila <b>g</b>, columnas <b>35 a 40</b>: <code>GND · VDD · SD · L/R · WS · SCK</code>.</li>
    <li><code>VDD</code> al bus de 3,3 V (columna 4, fila b). <b>Nunca a 5 V.</b></li>
    <li><code>L/R</code> a GND: con eso el micrófono entrega el canal izquierdo.</li>
    <li><code>WS</code> y <code>SCK</code> no van al ESP32: se cuelgan de la <b>misma columna</b> que <code>LRC</code> (27) y <code>BCLK</code> (28) del amplificador. Son los mismos relojes.</li>
    <li><code>SD</code> sí es suyo: va a <code>IO6</code>.</li>
  </ol>
  ${table(e4w)}
  <div class="box note"><b>Truco de placa:</b> una columna (filas a–e) es un solo nodo. Por eso <code>WS</code> puede entrar en la fila c de la columna 27 y queda unido a <code>LRC</code>, que está en la fila e. Aprovecha eso para no meter tres cables en el mismo orificio.</div>
  <div class="box check"><b>Antes de encender:</b> mide <code>VDD</code> contra <code>GND</code>: 3,3 V, no 5 V.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> lee el micrófono por I2S y habla cerca: la señal debe moverse. Si solo hay silencio, revisa <code>L/R</code> y que <code>SD</code> no esté en la columna equivocada.</div>`
});

/* ---------------------------------------------------------------- E5 */
const e5w = [
  W('GND', ['tft', 'GND'], ['rail', 'bot', 2], C.gnd),
  W('3V3', ['tft', 'VCC'], ['hole', [4, 'c']], C.v33),
  W('3V3', ['tft', 'BL'], ['hole', [4, 'd']], C.v33),
  W('TFT_SCK', ['tft', 'SCL'], ['ESP', 'IO15'], C.spi),
  W('TFT_MOSI', ['tft', 'SDA'], ['ESP', 'IO16'], C.spi),
  W('TFT_RST', ['tft', 'RST'], ['ESP', 'IO8'], C.spi),
  W('TFT_DC', ['tft', 'DC'], ['ESP', 'IO18'], C.spi),
  W('TFT_CS', ['tft', 'CS'], ['ESP', 'IO17'], C.spi)
];
stations.push({
  id: 'e5', num: 5, title: 'Pantalla TFT: la cara',
  lead: 'Tu módulo trae los pines en este orden: <code>GND · VCC · SCL · SDA · RST · DC · CS · BL · SDO</code>. El <b>pin 9 (SDO)</b> no se usa.',
  off: ['tft'], wires: e5w,
  active: { ESP: ['IO15', 'IO16', 'IO8', 'IO18', 'IO17'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li>La pantalla <b>no se monta en la placa</b>: va con 8 cables Dupont desde la fila de arriba, como en el dibujo.</li>
    <li><code>VCC</code> y <code>BL</code> al bus de 3,3 V (columna 4, filas c y d).</li>
    <li>Los cinco de control: <code>SCL→IO15</code>, <code>SDA→IO16</code>, <code>RST→IO8</code>, <code>DC→IO18</code>, <code>CS→IO17</code>.</li>
    <li><code>SDO</code> queda sin conectar: solo sirve para leer de la pantalla, y aquí nunca leemos.</li>
  </ol>
  ${table(e5w)}
  <div class="box check"><b>Antes de encender:</b> la pantalla es de 3,3 V. Mide <code>VCC</code> contra <code>GND</code> en el conector de la pantalla: 3,3 V. Si ves 5 V, para.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> patrón de colores llenando la pantalla. Si sale en blanco, en orden: <code>BL</code> sin 3,3 V, <code>RST</code> mal, <code>DC</code> y <code>CS</code> intercambiados.</div>
  <div class="box note"><b>Para el robot final:</b> estos 8 cables se cambian por el conector de 12 pines del cuello. En la mesa, cables directos y cortos.</div>`
});

/* ---------------------------------------------------------------- E6 */
const e6w = [
  W('IN1', ['l298', 'IN1'], ['ESP', 'IO9'], C.mot),
  W('IN2', ['l298', 'IN2'], ['ESP', 'IO10'], C.mot),
  W('IN3', ['l298', 'IN3'], ['ESP', 'IO11'], C.mot),
  W('IN4', ['l298', 'IN4'], ['ESP', 'IO12'], C.mot),
  W('ENA', ['l298', 'ENA'], ['ESP', 'IO13'], C.mot),
  W('ENB', ['l298', 'ENB'], ['ESP', 'IO14'], C.mot),
  W('+5 V', ['l298', '5V'], ['rail', 'top', 23], C.v5),
  W('GND', ['l298', 'GND'], ['rail', 'bot', 24], C.gnd)
];
stations.push({
  id: 'e6', num: 6, title: 'Driver de motores L298N',
  lead: 'El L298N <b>no va en la protoboard</b>: maneja hasta 2 A y sus bornes son de tornillo. Solo sus señales lógicas llegan a la placa.',
  off: ['l298'], wires: e6w,
  active: { ESP: ['IO9', 'IO10', 'IO11', 'IO12', 'IO13', 'IO14'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li><b>Quita el jumper de 5 V</b> que trae el módulo entre el borne de 12 V y el de 5 V. Si se queda puesto, el regulador del módulo empuja 5 V contra el bus y contra los GPIO.</li>
    <li>Alimenta el borne <code>5V</code> del driver desde el riel de 5 V, y su <code>GND</code> desde el riel de GND.</li>
    <li>Seis cables de señal: <code>IN1–IN4</code> a <code>IO9–IO12</code>; <code>ENA</code> y <code>ENB</code> a <code>IO13</code> y <code>IO14</code>.</li>
    <li>Los motores van a los bornes <code>OUT1/OUT2</code> (izquierdo) y <code>OUT3/OUT4</code> (derecho). Todavía no conectes la alimentación de motores: falta el pack.</li>
  </ol>
  ${table(e6w)}
  <div class="box check"><b>Antes de encender:</b> con el multímetro en continuidad, comprueba que el jumper de 5 V <b>ya no está</b> y que no hay continuidad entre el borne 12 V y el borne 5 V del módulo.</div>
  <div class="box ok"><b>Prueba de aceptación (sin pack):</b> con el USB, ordena <code>AVANZAR</code>. <code>ENA</code>/<code>ENB</code> deben dar PWM (el multímetro marca entre 0 y 3,3 V) y los <code>IN</code> cambian de 0 a 3,3 V. Los motores girarán cuando llegue el pack.</div>
  <div class="box danger"><b>Nunca</b> conectes los motores a la protoboard ni alimentes el borne 12 V desde el riel de 5 V pretendiendo que giren: se apaga todo.</div>`
});

/* ---------------------------------------------------------------- E7 */
const e7w = [
  W('+5 V', ['sr04', 'VCC'], ['rail', 'top', 2], C.v5),
  W('GND', ['sr04', 'GND'], ['rail', 'bot', 1], C.gnd),
  W('TRIG', ['sr04', 'TRIG'], ['ESP', 'IO1'], C.sig),
  W('ECHO', ['sr04', 'ECHO'], ['hole', [12, 'h']], C.sig),
  W('divisor', ['hole', [14, 'h']], ['hole', [15, 'h']], C.sig),
  W('ECHO/3,3', ['hole', [15, 'i']], ['ESP', 'IO39'], C.sig),
  W('GND', ['hole', [17, 'h']], ['rail', 'bot', 17], C.gnd)
];
const e7parts = [
  { type: 'res', a: [12, 'h'], b: [14, 'h'], label: 'R1 1 kΩ' },
  { type: 'res', a: [15, 'h'], b: [17, 'h'], label: 'R2 2 kΩ' }
];
stations.push({
  id: 'e7', num: 7, title: 'Sensor de distancia con divisor',
  lead: 'El HC-SR04 devuelve 5 V por <code>ECHO</code> y el ESP32 solo aguanta 3,3 V. El divisor de 1 kΩ y 2 kΩ baja esa señal a 3,3 V.',
  off: ['sr04'], wires: e7w, parts: e7parts,
  active: { ESP: ['IO1', 'IO39'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li><code>VCC</code> del sensor al riel de 5 V, <code>GND</code> al de GND, <code>TRIG</code> a <code>IO1</code>.</li>
    <li><code>ECHO</code> entra en la fila h columna 12, pasa por <b>R1 (1 kΩ)</b> y llega a la columna 15.</li>
    <li>De la columna 15 sale <b>R2 (2 kΩ)</b> a GND (columna 17) y, por la fila i de esa misma columna, el cable que va a <code>IO39</code>.</li>
    <li>El punto medio (columna 15) es el que se mide: ahí debe haber como máximo 3,3 V.</li>
  </ol>
  ${table(e7w)}
  <div class="box check"><b>Antes de encender:</b> mide con el multímetro, sin el sensor conectado, la resistencia entre la columna 12 y GND: debe dar 3 kΩ (1 k + 2 k en serie).</div>
  <div class="box ok"><b>Prueba de aceptación:</b> lecturas estables a 10 cm y a 30 cm, con menos de 1 cm de error. Si marca 0 o valores locos, el divisor está mal o <code>TRIG</code>/<code>ECHO</code> están cruzados.</div>
  <div class="box danger">Sin el divisor, el GPIO 39 recibe 5 V. No lo conectes directo "para probar".</div>`
});

/* ---------------------------------------------------------------- E8 */
const ledSvg = `
<svg viewBox="0 0 600 275" class="diagram schematic" role="img">
  <line x1="50" y1="28" x2="560" y2="28" class="sline"/>
  <text x="50" y="18" class="slabel">+5 V</text>
  <line x1="50" y1="248" x2="560" y2="248" class="sline"/>
  <text x="50" y="266" class="slabel">GND</text>

  <line x1="130" y1="28" x2="130" y2="66" class="sline"/>
  <path d="M118,66 L142,66 L130,92 Z" class="sfill"/>
  <line x1="116" y1="92" x2="144" y2="92" class="sline"/>
  <text x="158" y="78" class="slabel">LED · ánodo común</text>
  <line x1="130" y1="92" x2="130" y2="110" class="sline"/>

  <rect x="100" y="110" width="60" height="22" rx="4" class="sbox"/>
  <text x="130" y="126" class="sboxlabel">150 Ω</text>
  <line x1="130" y1="132" x2="130" y2="152" class="sline"/>
  <line x1="130" y1="152" x2="300" y2="152" class="sline"/>

  <rect x="300" y="152" width="84" height="72" rx="8" class="scircle"/>
  <text x="342" y="184" class="sboxlabel">S8050</text>
  <text x="342" y="199" class="snote" text-anchor="middle">NPN</text>
  <text x="292" y="150" class="slabel" text-anchor="end">C</text>
  <text x="292" y="200" class="slabel" text-anchor="end">B</text>
  <text x="292" y="238" class="slabel" text-anchor="end">E</text>

  <line x1="342" y1="224" x2="342" y2="248" class="sline"/>

  <line x1="60" y1="200" x2="110" y2="200" class="sline"/>
  <rect x="110" y="189" width="60" height="22" rx="4" class="sbox"/>
  <text x="140" y="205" class="sboxlabel">1 kΩ</text>
  <line x1="170" y1="200" x2="300" y2="200" class="sline"/>
  <text x="54" y="204" class="slabel" text-anchor="end">GPIO</text>

  <text x="405" y="96" class="snote">S8050 visto de frente,</text>
  <text x="405" y="113" class="snote">patas abajo: E · B · C</text>
  <text x="405" y="145" class="snote">Se repite 3 veces:</text>
  <text x="405" y="162" class="snote">R = IO47</text>
  <text x="405" y="179" class="snote">G = IO21</text>
  <text x="405" y="196" class="snote">B = IO2</text>
</svg>`;
stations.push({
  id: 'e8', num: 8, title: 'LED RGB del escudo (fuera de la placa)',
  lead: 'Tres transistores y tres resistencias no caben en la placa una vez que están el ESP32, el audio y el decodificador RF. Y no hace falta: el LED vive en el pecho, con su cable de 25 cm.',
  off: [], wires: [], schematic: ledSvg,
  body: `
  <h3>Por qué va aparte</h3>
  <p>Cada pin de un transistor ocupa una <b>columna entera</b> del mismo grupo (filas f–j). Tres transistores son nueve columnas, más nueve de las resistencias: 18 columnas que la placa ya no tiene libres. Montarlo en la placa obliga a dejar el audio o el RF sin sitio.</p>
  <h3>Monta esto (en una placa perforada de 3 × 2 cm)</h3>
  <ol class="steps">
    <li>LED <b>ánodo común</b> a +5 V. Cada cátodo pasa por su resistencia de 150 Ω al colector de su transistor.</li>
    <li>Emisor de los tres transistores a GND.</li>
    <li>Base de cada uno por su resistencia de <b>1 kΩ</b> a su GPIO: rojo <code>IO47</code>, verde <code>IO21</code>, azul <code>IO2</code>.</li>
    <li>Del conjunto salen 4 cables al escudo: <code>+5 V</code>, <code>R</code>, <code>G</code>, <code>B</code>; y 3 al ESP32.</li>
  </ol>
  ${ledSvg}
  <div class="box check"><b>Antes de encender:</b> con el multímetro en el modo de diodo, cada canal debe caer entre 1,8 y 2,2 V. Si marca 0, el LED está al revés o el transistor está invertido.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> encender rojo, verde y azul por separado, y luego blanco con los tres. Si un color no enciende, es su transistor o su GPIO.</div>
  <div class="box danger">No conectes el LED directo a 5 V sin resistencia: se quema en el acto.</div>`
});

/* ---------------------------------------------------------------- E9 */
const e9w = [
  W('+5 V', ['rf', 'VCC'], ['rail', 'top', 60], C.rf),
  W('GND', ['rf', 'GND'], ['rail', 'bot', 60], C.rf),
  W('RF_DATA', ['rf', 'DATA'], ['HT', 'p14'], C.rf),
  W('+5 V', ['HT', 'p18'], ['rail', 'top', 49], C.v5),
  W('GND', ['HT', 'p9'], ['rail', 'bot', 41], C.gnd),
  W('GND', ['HT', 'p1'], ['rail', 'bot', 49], C.gnd),
  W('GND', ['HT', 'p2'], ['rail', 'bot', 48], C.gnd),
  W('GND', ['HT', 'p3'], ['rail', 'bot', 47], C.gnd),
  W('GND', ['HT', 'p4'], ['rail', 'bot', 46], C.gnd),
  W('GND', ['HT', 'p5'], ['rail', 'bot', 45], C.gnd),
  W('GND', ['HT', 'p6'], ['rail', 'bot', 44], C.gnd),
  W('GND', ['HT', 'p7'], ['rail', 'bot', 43], C.gnd),
  W('GND', ['HT', 'p8'], ['rail', 'bot', 42], C.gnd),
  W('OSC1', ['HT', 'p15'], ['hole', [35, 'b']], C.rf),
  W('+5 V', ['hole', [39, 'b']], ['rail', 'top', 39], C.v5),
  W('GND', ['hole', [40, 'b']], ['rail', 'bot', 40], C.gnd),
  W('OSC2', ['HT', 'p16'], ['hole', [37, 'b']], C.rf),
  W('3V3', ['CD', 'p1'], ['hole', [50, 'e']], C.v33),
  W('GND', ['CD', 'p8'], ['rail', 'bot', 58], C.gnd),
  W('GND', ['CD', 'p14'], ['rail', 'bot', 53], C.gnd),
  W('VT', ['HT', 'p17'], ['CD', 'p11'], C.rf, 'VT'),
  W('D8', ['HT', 'p10'], ['CD', 'p3'], C.rf, 'D8'),
  W('D9', ['HT', 'p11'], ['CD', 'p5'], C.rf, 'D9'),
  W('D10', ['HT', 'p12'], ['CD', 'p7'], C.rf, 'D10'),
  W('D11', ['HT', 'p13'], ['CD', 'p9'], C.rf, 'D11'),
  W('RF_D8', ['CD', 'p2'], ['ESP', 'IO42'], C.rf, 'D8 → IO42'),
  W('RF_D9', ['CD', 'p4'], ['ESP', 'IO41'], C.rf, 'D9 → IO41'),
  W('RF_D10', ['CD', 'p6'], ['ESP', 'IO48'], C.rf, 'D10 → IO48'),
  W('RF_D11', ['CD', 'p10'], ['ESP', 'IO38'], C.rf, 'D11 → IO38'),
  W('RF_VT', ['CD', 'p12'], ['ESP', 'IO40'], C.rf, 'VT → IO40')
];
const e9parts = [
  { type: 'res', a: [35, 'b'], b: [37, 'b'], label: 'R17 51 kΩ' },
  { type: 'cap', a: [39, 'b'], b: [40, 'b'], label: 'C5 100 nF' },
  { type: 'cap', a: [49, 'c'], b: [50, 'c'], label: 'C7 100 nF' }
];
stations.push({
  id: 'e9', num: 9, title: 'Radio 433 MHz: HT12D + CD4050',
  lead: 'Tu kit trae el decodificador HT12D y el buffer CD4050. El receptor entrega un flujo serie; el HT12D lo convierte en 4 bits (D8–D11) más una señal de válido (VT). El CD4050 baja esos 5 V a 3,3 V antes del ESP32.',
  off: ['rf'], wires: e9w, parts: e9parts, ht: true, cd: true,
  active: { ESP: ['IO42', 'IO41', 'IO48', 'IO38', 'IO40'] },
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li>El HT12D va <b>girado</b>: la muesca a la derecha. Así el pin 1 (A0) queda en la columna 49, fila f, y los nueve cables de GND bajan sin cruzarse con los pines del otro lado.</li>
    <li>Los ocho pines de dirección (A0–A7, pines 1–8, fila f) van a GND, y el pin 9 (VSS) también: nueve cables al riel de abajo.</li>
    <li>Pin 18 (VDD, columna 49 fila e) a 5 V. Pin 14 (DIN, columna 45 fila e) recibe el <code>DATA</code> del receptor.</li>
    <li><b>R17 de 51 kΩ</b> entre los pines 15 y 16 (el oscilador del decodificador, fila e). Sin ella no decodifica.</li>
    <li>El CD4050 se monta igual, con la muesca a la izquierda, en las columnas 51 a 58.</li>
    <li>Los cuatro bits y VT pasan <b>por el CD4050</b>: D8→pin 3, D9→pin 5, D10→pin 7, D11→pin 9, VT→pin 11. Las salidas van al ESP32: pines 2, 4, 6, 10 y 12.</li>
  </ol>
  ${table(e9w)}
  <div class="box danger"><b>El esquema de KiCad tiene estos cuatro buffers al revés.</b> Ahí los bits del HT12D llegan a las <i>salidas</i> del CD4050 (1Y, 2Y, 3Y, 4Y) y las entradas quedan al aire. Este dibujo los conecta bien: <b>HT12D → entrada (pin impar), salida → ESP32</b>. Si cables siguiendo la hoja, los dos chips se pelean.</div>
  <div class="box check"><b>Antes de encender:</b> con el HT12D desenchufado, mide 3,3 V en el pin 1 del CD4050 y 5 V en el pin 18 del HT12D.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> pulsa cada botón del mando y mira los 5 GPIO: D8–D11 cambian y VT se pone en alto solo mientras hay transmisión. Si VT nunca sube, el problema está en el receptor o en el oscilador (R17).</div>
  <div class="box note"><b>Atajo si esto se vuelve pesado:</b> un mando de fábrica con receptor superheterodino entrega un solo pin de datos y se conecta con 3 cables. Cuesta $50–120 y elimina 25 conexiones de esta estación.</div>`
});

/* ---------------------------------------------------------------- E10 */
const e10w = [
  W('VBAT', ['bat', 'P+'], ['reg', 'IN+'], C.v5),
  W('GND', ['bat', 'P-'], ['reg', 'IN-'], C.gnd),
  W('+5 V', ['reg', 'OUT+'], ['rail', 'top', 23], C.v5),
  W('GND', ['reg', 'OUT-'], ['rail', 'bot', 24], C.gnd)
];
stations.push({
  id: 'e10', num: 10, title: 'Batería, fusible, interruptor y regulador',
  lead: 'Aquí se cambia la fuente: se desconecta el USB y el 5 V pasa a salir del LM2596. Es el único paso donde se conecta el pack.',
  off: ['bat', 'reg'], wires: e10w,
  body: `
  <h3>Monta esto</h3>
  <ol class="steps">
    <li><b>Desconecta el USB</b> del ESP32 antes de empezar. No se usan las dos fuentes a la vez.</li>
    <li>Pack <code>P+</code> → <b>fusible de 3 A</b> → <b>interruptor KCD1</b> → borne <code>IN+</code> del LM2596.</li>
    <li>Pack <code>P−</code> → borne <code>IN−</code> del LM2596.</li>
    <li>Salida del regulador: <code>OUT+</code> al riel de 5 V y <code>OUT−</code> al riel de GND.</li>
    <li>El jack de carga va al <b>BMS</b>, no al interruptor: <code>C+</code>/<code>C−</code> si el BMS es de puerto separado, o a <code>P+</code>/<code>P−</code> si es de puerto común.</li>
    <li>Ajusta el LM2596 a <b>5,00 V</b> con una carga de prueba (resistencia de 10 Ω / 2 W), desconectado del robot. Gira el potenciómetro, mide la salida y séllalo con silicón: no se vuelve a tocar.</li>
    <li>El jack de carga no aparece en el dibujo porque va al BMS, no a la placa: <code>C+</code>/<code>C−</code> si el BMS es de puerto separado, o a <code>P+</code>/<code>P−</code> si es de puerto común.</li>
  </ol>
  ${table(e10w)}
  <div class="box check"><b>Antes de encender:</b> con el interruptor en OFF, no debe haber continuidad entre <code>P+</code> del pack y el riel de 5 V. Mide polaridad dos veces: invertirla destruye el regulador y la placa.</div>
  <div class="box ok"><b>Prueba de aceptación:</b> enciende y mide el riel de 5 V con todo funcionando: debe quedar entre 4,9 y 5,1 V. Si cae por debajo de 4,7 V al mover los motores, el fusible o el BMS están flojos.</div>
  <div class="box danger"><b>Nunca</b> cargues el pack con el robot encendido, ni ajustes el LM2596 con el destornillador tocando otras piezas.</div>`
});

/* ============================ HTML ============================ */
const css = `
:root{
  --ink:#1b1a17; --muted:#6b6a63; --paper:#fbfaf7; --card:#ffffff;
  --line:#e3e0d8; --accent:#0f766e; --accent2:#b45309;
  --ok:#ecfdf5; --okline:#6ee7b7; --warn:#fffbeb; --warnline:#fcd34d;
  --danger:#fef2f2; --dangerline:#fca5a5; --note:#eff6ff; --noteline:#93c5fd;
}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);
  font:16px/1.55 "Segoe UI",system-ui,-apple-system,sans-serif;}
.wrap{max-width:1180px;margin:0 auto;padding:32px 24px 80px}
header.top{border-bottom:3px solid var(--ink);padding-bottom:20px;margin-bottom:8px}
header.top .kicker{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
h1{font-size:40px;line-height:1.1;margin:6px 0 10px;letter-spacing:-.02em}
.lead{font-size:18px;color:#3f3e38;max-width:70ch}
.meta{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;color:var(--muted);margin-top:14px}
nav.toc{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:26px 0 40px}
nav.toc a{display:flex;gap:10px;align-items:baseline;padding:9px 12px;background:var(--card);
  border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink);font-size:14px}
nav.toc a:hover{border-color:var(--accent)}
nav.toc b{font-variant-numeric:tabular-nums;color:var(--accent);font-size:15px}
section.station{margin:0 0 56px;padding-top:8px;border-top:1px solid var(--line)}
h2{font-size:26px;margin:22px 0 6px;letter-spacing:-.01em;display:flex;gap:14px;align-items:baseline}
h2 .num{display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:40px;
  background:var(--ink);color:var(--paper);border-radius:50%;font-size:17px}
h3{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:24px 0 8px}
p{margin:8px 0}
.steps{margin:8px 0;padding-left:22px}
.steps li{margin:6px 0}
code{background:#f0eee8;padding:1px 5px;border-radius:4px;font:13px/1.4 ui-monospace,Consolas,monospace}
figure{margin:18px 0;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;overflow-x:auto}
svg.diagram{display:block;width:100%;height:auto;min-width:640px}
figcaption{font-size:12px;color:var(--muted);padding:6px 4px 0}
table.wires{width:100%;border-collapse:collapse;font-size:13.5px;margin:10px 0}
table.wires th{text-align:left;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);
  border-bottom:1px solid var(--line);padding:6px 8px}
table.wires td{padding:5px 8px;border-bottom:1px solid #f0eee8;vertical-align:top}
table.wires td:nth-child(1){white-space:nowrap;font-weight:600}
.sw{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:7px;vertical-align:-1px}
.box{border-radius:8px;padding:10px 14px;margin:12px 0;font-size:14.5px;border:1px solid}
.box.check{background:var(--note);border-color:var(--noteline)}
.box.ok{background:var(--ok);border-color:var(--okline)}
.box.warn{background:var(--warn);border-color:var(--warnline)}
.box.danger{background:var(--danger);border-color:var(--dangerline)}
.box.note{background:#f5f3ee;border-color:var(--line)}
.legend{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;margin:14px 0}
.legend span{display:flex;align-items:center;gap:6px}
footer{margin-top:60px;padding-top:18px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}
@media print{
  body{background:#fff}
  .wrap{max-width:none;padding:0}
  nav.toc{display:none}
  section.station{page-break-before:always;border-top:none}
  figure{overflow:visible;border:none}
  svg.diagram{min-width:0}
  h2 .num{background:#000}
}
/* --- svg --- */
.board{fill:#f3f0e8;stroke:#cfc9ba;stroke-width:1.5}
.boardInner{fill:#faf8f2;stroke:none}
.rail{fill:#efe9dc;stroke:#d6cfbe;stroke-width:1}
.railLabel{font-size:10px;font-weight:700;font-family:inherit}
.railLabel.pos{fill:#b91c1c}
.railLabel.neg{fill:#111827}
.hole{fill:#c9c3b4}
.coord{font-size:8.5px;fill:#a8a294;font-family:inherit}
.mod{stroke-width:1.2;fill-opacity:.55}
.mod.esp{fill:#e7eef7;stroke:#93a9c4}
.mod.amp{fill:#efe7f6;stroke:#a98cc4}
.mod.dip{fill:#e9eee7;stroke:#8fa88a}
.mod.off{fill:#fdfcf8;stroke:#a8a294;stroke-dasharray:4 3}
.split{stroke:#cfc9ba;stroke-width:1.4;stroke-dasharray:3 3}
.modTitle.big{font-size:15px}
.modSub.big{font-size:9px}
.qbody{fill:#dcfce7;stroke:#15803d;stroke-width:1.2}
.modTitle{font-size:12px;font-weight:700;fill:#3f3e38;font-family:inherit;text-anchor:middle;paint-order:stroke;stroke:#fff;stroke-width:3px}
.modSub{font-size:9.5px;fill:#7d7b72;font-family:inherit;text-anchor:middle;paint-order:stroke;stroke:#fff;stroke-width:3px}
.pin{fill:#fff;stroke:#8b8778;stroke-width:1}
.pin.on{fill:#0f766e;stroke:#0f766e}
.pinLabel{font-size:8.4px;fill:#6b6a63;font-family:inherit;paint-order:stroke;stroke:#fff;stroke-width:2.6px}
.pinLabel.on{fill:#0f766e;font-weight:700}
.padLabel{font-size:8.4px;fill:#6b6a63;font-family:inherit}
.padLabel.on{fill:#0f766e;font-weight:700}
.dipNum{font-size:7.6px;fill:#8b8778;font-family:inherit;paint-order:stroke;stroke:#fff;stroke-width:2.4px}
.zone{fill:#ea580c;opacity:.10;stroke:#ea580c;stroke-opacity:.25}
.wire{fill:none;stroke-width:2.6;stroke-linecap:round;opacity:.9}
.wdot{opacity:.95}
.lead{stroke:#57534e;stroke-width:1.4}
.body.res{fill:#fde68a;stroke:#a16207;stroke-width:1}
.body.cap{fill:#bfdbfe;stroke:#1d4ed8;stroke-width:1}
.partLabel{font-size:8.4px;fill:#57534e;font-family:inherit;paint-order:stroke;stroke:#fff;stroke-width:3px}
.tagbg{fill:#fff;stroke:#d6d3c9;stroke-width:.8}
.tagtext{font-size:8px;font-weight:700;fill:#3f3e38;font-family:inherit;text-anchor:middle}
.qbody{fill:#dcfce7;stroke:#15803d;stroke-width:1.2}
.borne{fill:#bbf7d0;stroke:#15803d;stroke-width:.8}
.borneLabel{font-size:6.5px;fill:#14532d;font-family:inherit;text-anchor:middle}
.notch{fill:none;stroke:#8fa88a;stroke-width:1.2}
.sline{stroke:#57534e;stroke-width:1.6}
.sfill{fill:none;stroke:#57534e;stroke-width:1.6}
.sbox{fill:#fde68a;stroke:#a16207;stroke-width:1.2}
.sboxlabel{font-size:11px;fill:#3f3e38;font-family:inherit;text-anchor:middle;font-weight:600}
.slabel{font-size:11px;fill:#57534e;font-family:inherit}
.snote{font-size:11.5px;fill:#7d7b72;font-family:inherit}
.scircle{fill:#dcfce7;stroke:#15803d;stroke-width:1.4}
`;

function renderStation(st, idx) {
  const opts = {
    activePins: st.active || {},
    parts: st.parts || [],
    off: st.off || [],
    ht: !!st.ht, cd: !!st.cd, mic: !!st.mic, amp: st.num >= 3
  };
  const fig = st.wires && st.wires.length
    ? `<figure>${svgStation(st.wires, opts)}<figcaption>Estación ${st.num} · solo se dibujan los cables de este paso. Las conexiones de pasos anteriores ya están puestas.</figcaption></figure>`
    : (st.schematic ? `<figure>${st.schematic}<figcaption>Estación ${st.num} · esquema eléctrico. Se arma fuera de la protoboard.</figcaption></figure>` : '');
  return `<section class="station" id="${st.id}">
    <h2><span class="num">${st.num}</span>${st.title}</h2>
    <p class="lead">${st.lead}</p>
    ${fig}
    ${st.body}
  </section>`;
}

const toc = stations.map(s => `<a href="#${s.id}"><b>${s.num}</b>${esc(s.title)}</a>`).join('\n');

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Montaje en protoboard — robot Learning Kids</title>
<style>${css}</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <div class="kicker">Learning Kids · robot asistente</div>
  <h1>Montaje en protoboard, paso por paso</h1>
  <p class="lead">Diez estaciones. En cada una se monta <b>una sola cosa</b>, se mide y se prueba antes de pasar a la siguiente. La batería entra hasta el final: todo lo anterior se alimenta con el USB de la computadora.</p>
  <div class="meta">
    <span>Placa: 830 puntos · 63 columnas × 10 filas</span>
    <span>Fuente: netlist <code>robot.net</code> del 22/11/2026</span>
    <span>Versión 1.0</span>
  </div>
</header>

<div class="legend">
  <span><i class="sw" style="background:${C.v5}"></i>5 V</span>
  <span><i class="sw" style="background:${C.gnd}"></i>GND</span>
  <span><i class="sw" style="background:${C.v33}"></i>3,3 V</span>
  <span><i class="sw" style="background:${C.i2s}"></i>audio I2S</span>
  <span><i class="sw" style="background:${C.spi}"></i>pantalla SPI</span>
  <span><i class="sw" style="background:${C.mot}"></i>motores</span>
  <span><i class="sw" style="background:${C.rf}"></i>radio 433</span>
  <span><i class="sw" style="background:${C.sig}"></i>sensor</span>
</div>

<nav class="toc">${toc}</nav>

<div class="box note" style="margin-bottom:34px">
  <b>Antes de empezar:</b> tu protoboard de 400 puntos (85 × 55 mm) <b>no alcanza</b>. El ESP32 ocupa 25 de las 30 columnas y los módulos de audio y el decodificador necesitan 32 más. Este manual está dibujado sobre una de <b>830 puntos (165 × 55 mm)</b>. Si prefieres no comprarla, se puede hacer con dos de las 400 unidas por un puente de cables; dime y adapto el dibujo.
</div>

${stations.map(renderStation).join('\n')}

<footer>
  <p>Generado con <code>generar.js</code> a partir de <code>plano.js</code>. Las conexiones salen del netlist de KiCad, no de memoria: si cambias un GPIO en el esquema, vuelve a generar este documento.</p>
  <p>Referencias: <code>robot/manuales/obsidian-docs/Esquemas de conexión.md</code> · <code>robot/manuales/obsidian-docs/Guía de ensamble y distribución.md</code></p>
</footer>
</div>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');
console.log('index.html escrito:', (html.length / 1024).toFixed(0) + ' KB');
