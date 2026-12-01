# Revisión de los esquemas — 29 de noviembre de 2026

> **Qué es esto:** la revisión técnica de las nueve hojas de `esquemas/`, con lo que se corrigió y lo que queda pendiente, ordenado por prioridad.
> **Cómo se hizo:** lectura hoja por hoja + ERC real con KiCad 10.0.8 + netlist + render del PDF y los SVG.
> **Base:** [[Esquemas de conexión]] · [[Esquemas de conexión — diseño]] · [[Lectura comentada de los esquemas]] · [[Etiquetas de los esquemas]]

---

## Resultado en una línea

La arquitectura es correcta y la documentación es muy buena. Antes de esta pasada el proyecto **no pasaba ERC** (11 errores y 248 infracciones) y tenía dos fallos que impedían que el robot funcionara: el CD4050 estaba cableado al revés y el diodo D4 del mando no tocaba su nodo. Los dos están corregidos y el ERC quedó en **0 infracciones** (0 errores y 0 avisos).

| | Antes | Después |
|---|---|---|
| Errores ERC | 11 | **0** |
| Avisos ERC | 237 | **0** |
| Fallos funcionales conocidos | 2 | 0 |
| PDF/SVG publicados | Del 22/11, desfasados | Regenerados el 29/11 |

> [!success] Rejilla limpia
> Los 236 avisos de rejilla se eliminaron alineando todo el proyecto a 1,27 mm. Antes y después de la alineación se comparó el netlist: **89 redes, 0 diferencias**. Los dos fallos que quedaban a 1,27 mm de su pin (D4 y `M1A`) ya no pueden repetirse por ese motivo.

---

## Lo que se corrigió (P0)

### 1. CD4050: los cuatro bits ya pasan por el búfer

**Antes:** `D8`–`D11` del HT12D (pines 10–13) iban directos a las **salidas** `1Y`–`4Y` del CD4050 (pines 2, 4, 6, 10) y de ahí al ESP32. Las entradas `A1`–`A4` (pines 3, 5, 7, 9) quedaban al aire. Solo `VT` pasaba de verdad por el búfer.

Eso dejaba **dos salidas push-pull en la misma red** (HT12D a 5 V y CD4050 a 3,3 V) y metía 5 V en `IO42`, `IO41`, `IO38` e `IO48`.

**Ahora:**

| HT12D | CD4050 entrada | CD4050 salida | Red |
|---|---|---|---|
| `D8` (10) | `A1` (3) | `1Y` (2) | `RF_D8` |
| `D9` (11) | `A2` (5) | `2Y` (4) | `RF_D9` |
| `D10` (12) | `A3` (7) | `3Y` (6) | `RF_D10` |
| `D11` (13) | `A4` (9) | `4Y` (10) | `RF_D11` |
| `VT` (17) | `A5` (11) | `5Y` (12) | `RF` |

El netlist lo confirma: `Net-(U12-A1) = U7.10 + U12.3`, y `RF_D8 = U12.2 + U1.28`. Cada red de datos tiene **un solo driver**.

No hacen falta resistencias en serie: el CD4050B está diseñado justo para esto y sus entradas admiten más que VDD (hasta 18 V, con 1 µA de fuga).

### 2. D4: el cátodo ya llega a `AD11`

Faltaba la **unión** del tramo vertical con el cable horizontal del bit `AD11`, no el pin. Se añadió en `(146.51, 165)`.

Netlist: `AD11 = B5.1 + D4.2 + R14.2 + U8.13`. El botón «Girar derecha» ya arrastra `TE` y transmite.

### 3. Símbolo BT2: pines sin usar con `no-connect`

El portapilas 3×AA usaba el símbolo `BAT2S` del pack 2S (`P+/P-/C+/C-`) y dejaba `C+`/`C-` al aire. Se marcaron con aspa en `(25.95, 232.46)` y `(25.95, 237.54)`.

> [!tip] Mejor todavía
> Cambiar BT2 por un símbolo de pila de **dos pines**. El `BAT2S` es del pack con BMS y no representa un portapilas de tres AA.

### 4. Etiquetas sueltas eliminadas

| Etiqueta | Hoja | Dónde estaba |
|---|---|---|
| `PRUEBA_06` | Raíz | `(20, 200)` — era una *label*, no un texto |
| `M1A` | 05 Motores | `(190.32, 87.68)` |
| `RF` | 06 Sensores | `(218.22, 110)` |
| `GND` | 06 Sensores | `(281.78, 110)` |

Las cuatro generaban error de ERC y podían unir redes sin querer si alguien dibujaba cerca.

### 5. Etiquetas fuera de los pines (legibilidad)

- **Hoja 04 (pantalla):** las 9 etiquetas de U4 se movieron de `x=210.95` a `x=190`, sobre el mismo cable. Ahora se leen `TFT_CS`, `TFT_RST`, `TFT_DC`, `TFT_MOSI`, `TFT_SCK`, `SDO_SIN_USO` y los pines `1`–`9` de la pantalla, sin solapes.
- **Hoja 02 (ESP32):** las 20 etiquetas de la columna izquierda se movieron 10,16 mm a la izquierda con un tramo de cable. Los números `1`–`22` y los nombres `3V3`, `IO4`… `IO14` quedaron visibles.
- **Valores movidos:** `ESP32-S3 N16R8` pasó debajo del símbolo y `Conector del cuello 2x6` debajo de J2.

El netlist se comparó antes y después de mover las etiquetas: **idéntico** (89 redes, 0 diferencias).

### 6. Exportaciones regeneradas

- `robot/manuales/obsidian-docs/esquemas/`: los 9 SVG + `esquemas.pdf`.
- `electronica/_export/`: `esquemas.pdf`, `robot.net` y los 9 SVG.
- Copia de seguridad del estado anterior: `electronica/_historial/2026-11-29-1535-antes-p0/`.

### 6 bis. Rejilla, títulos, raíz y notas

- **Rejilla:** todo el proyecto alineado a 1,27 mm. ERC: **0 infracciones**. Netlist comparado antes/después: **idéntico** (89 redes, 0 diferencias).
- **Títulos:** `Robot Learning Kids · Esquema eléctrico`, fecha `2026-11-29`, revisión `B` y empresa `Learning Kids` en las 9 hojas.
- **Raíz:** los dos bloques de la columna izquierda se movieron +10,16 mm; las etiquetas `Archivo:` se justificaron a la izquierda para que no se salgan del marco.
- **Notas visibles:** `S8050: guíate por E/B/C…` en la hoja 06 y `FS1000A: antena recta de 17,3 cm…` en la hoja 08.
- **Notas de montaje:** carga segura en la 01, conflicto IO38/48 en la 02, backlight y `SDO` en la 04, GND del L298N y desacoplos en la 05, y ramas `VBAT`/`5V`/`3V3` en la raíz.
- **Símbolos:** S8050 a TO-92 (`1=E, 2=B, 3=C`); L298N en dos unidades `U5A` (lógica) y `U5B` (potencia); FS1000A con pin `ANT` y antena dibujada. Netlist: 89 redes funcionales + `U10.4` en `no-connect` (90 en total), sin cambios en las demás.

Copia de seguridad antes de la rejilla: `electronica/_historial/2026-11-29-1645-antes-rejilla/`.

---

## Pendiente P1 — antes de armar

### 7. IO38 e IO48: conflicto aceptado

La documentación decía que 38 y 48 quedaban libres «porque pueden compartir línea con el LED RGB de la placa». El esquema los usa para `RF_D11` y `RF_D10`. En la DevKitC-1 el WS2812 cuelga de 38 o de 48 según la revisión.

**Decidido:** se acepta el conflicto. La entrada del WS2812 es de alta impedancia y no impide leer los bits; el LED de la placa puede parpadear con la RF. Está anotado en la hoja 02, en [[Esquemas de conexión]] y en el documento de diseño. Si molesta, desoldar el LED o mover esos dos bits a 43/44 (UART libre si no se usa la consola serie).

### 8. S8050: numeración corregida (TO-92)

El símbolo era `1=B, 2=C, 3=E`; el TO-92 es `1=E, 2=B, 3=C`. **Corregido:** el símbolo y la copia de la hoja 06 usan ahora `1=E`, `2=B`, `3=C`. Verificado en el netlist: `Q1.1` va a `GND` (emisor), `Q1.2` a `R6` (base) y `Q1.3` a `R3` (colector). La nota de la hoja 06 sigue siendo válida.

### 9. L298N: lógica y potencia separadas

El símbolo juntaba el header, la bornera y las salidas en un bloque de 13 pines con **un solo `GND`**.

**Corregido:** ahora es un símbolo de **dos unidades**: `U5A` (lógica, pines 1–6) y `U5B` (potencia, pines 7–13). Los pines 1–9 conservan su posición y sus cables; los cuatro `OUT` bajaron al bloque de potencia y sus cables se reajustaron. El netlist es **idéntico**. La nota de la hoja 05 recuerda que el GND de motores va a la bornera.

### 10. FS1000A: pin `ANT` añadido

**Corregido:** el símbolo tiene ahora el pin `4` `ANT` a la derecha, con la antena dibujada y la nota «antena recta de 17,3 cm en el pad ANT». El pin va marcado `no-connect` porque el pad no es una red eléctrica; es un alambre que se suelda. Es la única red nueva del netlist (`U10.4`).

### 11. Falta el sensado de la batería

El documento de diseño ya se corrigió: el corte a 6,6 V lo hace el BMS, no el firmware. Si se quiere que el firmware mida la batería, hay que añadir un divisor (100 k/33 k) a un pin libre; hoy no existe.

### 12. Carga: polaridad y enclavamiento

J1 (8,4 V) va directo a `C+/C-`, sin fusible, sin marca de centro positivo y sin nada que impida cargar con el robot encendido. La guía dice «nunca cargar encendido», pero el hardware no lo impide.

**Arreglo:** jack conmutado (corta la carga al meter el plug), centro positivo marcado y PTC en la entrada. Confirmar que el BMS del pack hace CC/CV; si no, el cargador 2S es obligatorio.

### 13. Backlight del TFT

`VCC` y `LED` van fijos a `3V3`. Verificar la corriente del módulo: si no trae resistencia propia, se está sobreexcitando. Además no se puede atenuar.

**Arreglo:** resistencia serie o transistor + PWM desde un GPIO libre.

### 14. Conector del cuello (2×6)

`3V3` en 1, 8 y 11; `GND` en 2 y 10; las cinco señales SPI juntas, sin masa entre ellas, por 30 cm a 20–27 MHz. Funciona, pero es la causa típica de franjas o pantalla en blanco.

**Arreglo:** alternar `GND` entre señales, al menos junto a `SCK` y `MOSI`.

### 15. Desacoplos y transitorios de motor

- C4 (amplificador), C5 (HT12D) y C7 (CD4050) están como bloques sueltos, no junto a su chip. Moverlos al pin VCC.
- Falta 100 nF en el HC-SR04 y 100 µF en `+12V` del L298N.
- Faltan 100 nF en cada motor: el ruido de escobillas reinicia el ESP32 y ensucia la RF.

---

## Pendiente P2 — documentación y acabado

### 16. Contradicciones entre documentos y esquema (corregidas)

La fuente de verdad es la **tabla §5 de [[Esquemas de conexión]]**, que coincide con el netlist. En esta pasada se alinearon:

| Tema | Antes | Ahora |
|---|---|---|
| Bloque RF | Diseño §2.10: 3,3 V sin CD4050 | 5 V + CD4050 en el diseño y en el esquema |
| `VT` | «con divisor» | `A5` directo (el 4050 lo baja) |
| Botón de respaldo | GPIO40, en paralelo con RF | GPIO3, con pull-up interno |
| `TRIG` | GPIO38 en diseño y guía | GPIO1 |
| `LED_B` | GPIO48 en diseño | GPIO2 |
| Tamaño de hoja | A3/A4 según carga | todas A3 |
| ERC | 0 errores | 0 infracciones |
| 100 nF | 3 o 4 según la nota | 5 |

El conflicto IO38/IO48 con el LED RGB de la placa se cerró como **aceptado** (ver §7). La guía de etiquetas, el BOM y la guía de ensamble ya usan `Net-(M1-A)`, `Net-(R17-A/B)`, `Net-(LS1-P/N)` y 5 × 100 nF.

Pendiente menor: `1,1M` con coma y `470uF` vs `µF`; unificar para la lista de compra.

### 17. Raíz (parcial)

Los ocho bloques no tienen pines jerárquicos (todo va por etiquetas globales) y no muestran las dos ramas de tensión. No es el «diagrama de bloques» que promete el diseño.

**Hecho:** los dos bloques de la columna izquierda se movieron +10,16 mm y las etiquetas `Archivo:` se justificaron a la izquierda; ya no se salen del marco.

**Pendiente:** dibujar las ramas `VBAT`/`5V`/`3V3` con notas, o convertir la raíz en un índice limpio sin pretender ser un diagrama.

### 18. Título de las hojas (hecho)

Título, fecha, revisión y empresa ya están en las 9 hojas (`Robot Learning Kids · Esquema eléctrico`, `2026-11-29`, `B`, `Learning Kids`).

### 19. Rejilla (hecho)

Todo el proyecto está a 1,27 mm. ERC: **0 infracciones**. El netlist se comparó antes y después: **89 redes, 0 diferencias**. Ya no queda ningún `endpoint_off_grid`.

### 20. Nombres de las dos masas

`GND_TX`/`VBTX` frente a `GND`/`VBAT` se confunden a tamaño de impresión. Renombrar a `GND_MANDO`/`VBAT_MANDO` y poner una nota en la hoja 08: «mando aislado; no unir con GND/VBAT».

### 21. Cableado ortogonal

Quedan diagonales largas y cables que cruzan símbolos, aunque ya no afectan la conexión:

- **07:** R17 (51 k) está en la esquina superior derecha y sus dos cables cruzan el cuerpo de U12.
- **08:** R16 y R15 cruzan la hoja; un cable pasa por la caja de la etiqueta `VBTX`.
- **01:** diagonales de 45° para `VBAT`/`5V`; el cable de C2 cruza media hoja.
- **06:** el bus de emisores cruza Q1/Q2/Q3; el cable de `ECHO` entra en diagonal y parece ir a `TRIG`.
- **03:** el altavoz está en la esquina opuesta con dos diagonales largas.

**Arreglo:** solo horizontal/vertical, y los componentes pasivos cerca de su chip. No cambia el netlist, pero sí la lectura.

### 22. Versiones visuales

Las hojas de `esquemas-visuales/` **no se tocaron** en esta pasada. No muestran el cableado fino del CD4050, pero si se actualiza la tabla §5 o los nombres de las redes, hay que revisar que sigan coincidiendo.

---

## Revisión independiente (subagente)

Se lanzó un revisor independiente sobre el `.kicad_sch` y el PDF. Veredicto: **eléctricamente correcto** (ERC 0/0, 90 redes, ningún pin en dos redes), pero **el dibujo todavía induce a error** en varias hojas.

### Corregido tras el informe

| Hallazgo | Hoja | Arreglo |
|---|---|---|
| B1: los dos cables de carga a 0,46 mm | 01 | dos columnas separadas 5,08 mm, con un cruce a 90° sin unión |
| B2: M1 y M2 solapados 5,08 mm | 05 | M2 bajado 10,16 mm; OUT3/OUT4 horizontales |
| G1: 5 V cruzando U11 y rozando OUT− | 01 | diagonal sustituida por etiqueta `5V` en C2.A |
| G2: GND atravesando C3 | 01 | bajante por la derecha (x = 283) |
| G8: U5B sin referencia | 05 | `U5B` visible bajo el bloque de potencia |
| G4: R17 fuera del marco y cables por U12 | 07 | resistor pequeño `RES_S` vertical entre `OSC1`/`OSC2`, cables horizontales |
| G5: C5/C7 con pin 2 fuera del marco | 07 | movidos 12,7 mm a la izquierda; `GND` anclado fuera |
| G7: `OSC1_TX`/`OSC2_TX` cortadas | 08 | etiquetas borradas; solo cambian los nombres de red (`Net-(R16-A/B)`), no la conexión |
| G3: altavoz lejos y cables por U3 | 03 | LS1 junto a U3; `SPK+`/`SPK−` con tramos H/V |
| G9: GND atravesando Q2/Q3 | 06 | bus bajado a x=144,78 con derivaciones a cada emisor; junctions viejas y cables de longitud cero borrados |
| G10: `ECHO` en la fila de `TRIG` | 06 | cable al sensor con codo H/V (x=219,71) |
| G6: etiquetas dentro de los símbolos | 08 | B3/B4 con derivación vertical; `GND_TX`/`RF_TX` a la izquierda de U10; `VBTX` en el pin de R15. R15 bajado 5,08 mm para separarlo de U10 |
| m4: nota de 100 µF/100 nF | 05 | redactada como «Recomendado» (no están en el BOM) |
| m5: R15/U10 solapados | 08 | R15 bajado 5,08 mm |
| m7: cables de longitud cero | 06 | borrados |
| m9: `SDO_SIN_USO` | docs | ahora dice «va al cable del cuello, no al ESP32» |
| m10: 100 k «a masa» | docs | ahora dice «pull-up a `VBTX`» en las dos tablas |
| m11: «60 piezas» | docs | ahora «58 referencias» |
| m1–m2: `GND` dentro de C6/C4 | 02/03 | etiqueta al pin B, fuera del cuerpo |
| m3: valores que tapan pines | 03/06/07 | U2, U6 y U9 con el valor debajo del cuerpo |
| m6: antena como `polyline` de hoja | 08 | movida al símbolo `FS1000A` (ya viaja con U10) |
| m8: etiquetas del TFT a mitad de cable | 04 | movidas junto a los pines de J2 |
| m12: raíz sin pines jerárquicos | raíz | nota que explica que la unión es por etiquetas globales y los bloques son el índice |

Netlist verificado después: **90 redes, 0 diferencias** (G3–G6, G9, G10 y m1–m12); G7 solo renombra las dos redes del oscilador del mando.

### Pendiente del informe

Ninguno. Los hallazgos del subagente están cerrados; solo quedan los objetivos generales de P2 (raíz como diagrama, cableado ortogonal fino y versiones visuales), que no son hallazgos del subagente.

### Segunda revisión — solapes (subagente)

El segundo revisor encontró un problema **sistémico**: las 138 etiquetas globales usaban `justify left`, así que el texto se dibujaba **hacia el cable**; 87 quedaban tachadas en 7 de las 9 hojas. No era un fallo de una etiqueta concreta, sino de orientación.

**Corregido:**

- 72 etiquetas movidas al extremo libre de su cable y con `justify` hacia el lado sin cable. Las hojas 02, 03, 05 y 07 y la mayoría de 08 quedaron limpias.
- Las 9 etiquetas del TFT (04) estaban en mitad de un cable: se les añadió un tramo vertical de 2,54 mm y una unión; el texto queda por encima del cable.
- 01: `GND` del bus a la izquierda; valor del LM2596 bajado; valor de J1 fuera del cuerpo; cables de carga movidos a columnas a la derecha de J1, sin atravesarlo; nota bajada bajo el bus.
- 04: 9 uniones nuevas.
- 06/07: números de pin del S8050 y nombres `A`/`B` de R17 ocultos.
- Pasada final: R16 a resistor pequeño como R17; stubs en B3/A0/`RF_TX`; `VBTX` con derivación; vertical de LS1 a 252,73; columna de carga de J1 y números de J1 ocultos; valores `P-`, `Pack 2S` y `9`/`GND_TX` corregidos.

**Auditoría final del subagente:** **0 A, 0 B, 0 C, 0 D, 0 E.** No quedan etiquetas sobre cables, ni etiquetas contra etiquetas, ni valores sobre pines, ni cables dentro de cuerpos. ERC 0/0 y netlist de 90 redes sin cambios.

---

## Cómo verificarlo

```powershell
& "C:\Program Files\KiCad\10.0\bin\kicad-cli.exe" sch erc --severity-all `
  -o erc.rpt robot_learning_kids.kicad_sch

& "C:\Program Files\KiCad\10.0\bin\kicad-cli.exe" sch export netlist `
  -o robot.net robot_learning_kids.kicad_sch
```

Criterio de aceptación:

- **0 infracciones** de ERC (0 errores y 0 avisos).
- En el netlist, `RF_D8`…`RF_D11` solo tienen `U12` (salida) y `U1` (GPIO); `U7` está en `Net-(U12-A1..A4)`.
- `AD11` incluye `D4.2`.
- `BT2.3` y `BT2.4` no aparecen como redes sueltas.
- La única red nueva es `unconnected-(U10-ANT-Pad4)`, con `no-connect`.
- `U5` aparece como `U5A`/`U5B`; los 13 pines siguen en las mismas redes.
- Ninguna etiqueta `label_dangling`.

## Cómo regenerar el PDF y los SVG

```powershell
& "C:\Program Files\KiCad\10.0\bin\kicad-cli.exe" sch export pdf `
  -o _export/esquemas.pdf robot_learning_kids.kicad_sch

& "C:\Program Files\KiCad\10.0\bin\kicad-cli.exe" sch export svg `
  -o _export/svg robot_learning_kids.kicad_sch
```

Después se copian a `robot/manuales/obsidian-docs/esquemas/` con el nombre de su hoja (`00_raiz.svg`…`08_rf_emisor.svg`).

---

## Checklist

- [x] CD4050: entradas `A1`–`A4` desde `D8`–`D11`
- [x] CD4050: salidas `1Y`–`4Y` solo hacia el ESP32
- [x] D4: cátodo unido a `AD11`
- [x] BT2: `no-connect` en `C+`/`C-`
- [x] Etiquetas sueltas `PRUEBA_06`, `M1A`, `RF`, `GND`
- [x] Etiquetas de la 02 y la 04 fuera de los pines
- [x] PDF, SVG y netlist regenerados
- [x] Rejilla 1,27 mm y ERC sin avisos (0 infracciones)
- [x] Título, fecha y revisión de las hojas
- [x] IO38/IO48: conflicto aceptado y documentado
- [x] S8050: símbolo corregido a TO-92 (1=E, 2=B, 3=C)
- [x] L298N: lógica/potencia separadas (U5A/U5B)
- [x] FS1000A: pin `ANT` + antena dibujada
- [x] Revisión del subagente: B1 carga y B2 motores corregidos
- [x] Revisión del subagente: G1 (5 V), G2 (GND C3) y G8 (U5B) corregidos
- [x] Revisión del subagente: G4 (R17), G5 (C5/C7) y G7 (OSC)
- [x] Revisión del subagente: G3 (altavoz), G9 (GND) y G10 (ECHO)
- [x] Revisión del subagente: G6 (etiquetas dentro de B3/B4/U10/R15)
- [x] Menores m1–m12 (todos)
- [x] Segunda revisión: 0 solapes (auditor del subagente, A/B/C/D/E = 0)
- [ ] Sensado de `VBAT`
- [ ] Carga: jack conmutado y polaridad (nota visible en la hoja 01)
- [ ] Backlight del TFT (nota visible en la hoja 04)
- [ ] Conector del cuello: masas entre señales
- [ ] Desacoplos junto a los chips + 100 nF por motor (nota visible en la hoja 05)
- [x] Documentos alineados con la tabla §5
- [ ] Diagrama de bloques de la raíz (nota de ramas visible)
- [ ] Cableado ortogonal en 01, 03, 06, 07 y 08
- [ ] Versiones visuales revisadas

---

## Relacionados

- [[Esquemas de conexión]]
- [[Lectura comentada de los esquemas]]
- [[Mapa del proyecto]]
