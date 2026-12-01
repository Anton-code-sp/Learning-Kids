# Plan de implementación — esquemas de conexión (KiCad)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Producir un proyecto KiCad 10 abrible, con ERC limpio, que dibuje todas las conexiones del robot Learning Kids en 8 hojas hijas más una raíz, y exportarlo a SVG y PDF para la bóveda de Obsidian.

**Architecture:** Una hoja raíz A3 con 8 bloques de hoja; cada bloque declara puertos jerárquicos que `add_sheet` escribe también como etiquetas jerárquicas dentro del hijo. Dentro de cada hijo, cada pin de módulo lleva un hilo de 5 mm y una etiqueta local con el nombre de la red; los puertos se conectan a su red con un hilo de 10 mm y una etiqueta local del mismo nombre. La conectividad se demuestra con el netlist, no con la vista.

**Tech Stack:** KiCad 10.0.8 + MCP `kicad` (herramientas ejecutadas con `tools.kicad.execute_tool`), `kicad-cli` para ERC, netlist y exportación. El ejecutor trabaja en Code Mode: los bucles sobre tablas se escriben como `for` en un bloque `execute`, no como llamadas sueltas.

**Spec:** `C:\Learning kids\docs\obsidian-docs\Esquemas de conexión — diseño.md`

## Global Constraints

- **KiCad 10.0.8**, `C:\Program Files\KiCad\10.0\bin\kicad-cli.exe`. Librerías estándar en `C:\Program Files\KiCad\10.0\share\kicad\symbols\`.
- **Directorio del proyecto:** `C:\Learning kids\robot\electronica\`. Todos los `.kicad_sch` viven ahí, sin subcarpetas.
- **Sin PCB.** No se crea `.kicad_pcb`, ni huellas, ni se usa `create_project`.
- **`lib_id` sólo admite `^[a-zA-Z0-9_\-:]+$`**: no hay `+`, `.`, `/` ni espacios. Por eso **no se pueden colocar símbolos de la librería `power`** (`power:+5V` falla): las tensiones se llevan como etiquetas jerárquicas.
- **`create_schematic` no carga el archivo**: después de crear hay que llamar `open_schematic`.
- **`add_sheet` se niega si el archivo hijo ya existe**, siempre crea hijos en **A4**, y coloca las etiquetas jerárquicas del hijo en `x = 30`, `y = 40 + 5·i` (ángulo 180), en el orden del array `pins`. Los pines del bloque van en `x`, `y + 5 + 2.54·i`.
- **Los símbolos sólo se resuelven si existe `sym-lib-table` en el directorio del proyecto** apuntando a la librería; si no, `add_symbol` devuelve `resolved: false`, escribe `(lib_symbols)` vacío y el archivo no abre bien. Globalmente KiCad usa una tabla anidada que este MCP no expande, así que **Device y learning-kids deben declararse explícitamente en la tabla del proyecto**.
- **Todo pin de símbolo propio es de tipo `passive`.** Es lo que mantiene el ERC en cero sin símbolos de alimentación.
- **Un hilo sólo conecta si termina exactamente en la coordenada del pin.** Las coordenadas se leen de `add_symbol` (campo `pins`) o de `get_pin_position`, nunca se calculan a mano.
- **Nombres de red** (exactos, sin `+`): `VBAT`, `5V`, `3V3`, `GND`, `BCLK`, `LRC`, `MIC_SD`, `AMP_DIN`, `TFT_SCK`, `TFT_MOSI`, `TFT_CS`, `TFT_DC`, `TFT_RST`, `IN1`, `IN2`, `IN3`, `IN4`, `ENA`, `ENB`, `TRIG`, `ECHO`, `RF`, `RF_D8`, `RF_D9`, `RF_D10`, `RF_D11`, `LED_R`, `LED_G`, `LED_B`, `RF_DATA`, `RF_TX`, `VBTX`, `SPK_P`, `SPK_N`, `M1A`, `M1B`, `M2A`, `M2B`, `CHG_P`, `CHG_N`.
- **Sin git:** no hay repositorio. El versionado es una copia del directorio completo en `electronica\_historial\AAAA-MM-DD-HHMM\` al terminar cada tarea de hoja.
- **Idioma:** todo el texto visible del esquema (valores, notas, títulos de hoja) en español; los nombres de red y de símbolo en el ASCII de la lista de arriba.

## Review Focus

1. **Un hilo que no toca el pin por 0,01 mm** produce un esquema que se ve bien y un netlist sin conexión. Toda hoja se acepta por netlist, nunca por inspección visual.
2. **Un puerto jerárquico sin etiqueta local del mismo nombre** deja la red flotando dentro de la hoja: `analyze_cross_sheet_nets` dice `matched` porque compara padre contra hijo, no contra el circuito interno.
3. **Un pin de alimentación sin conectar** (por ejemplo `5V` del MAX98357A olvidado) no rompe el ERC porque todos los pines son `passive`: la única prueba es la lista de pines esperados en el netlist.
4. **El mismo nombre de etiqueta en dos hojas** une esas redes aunque no se quiera. Las redes de una sola hoja (`SPK_P`, `M1A`, `RF_TX`, `VBTX`) no se declaran como puerto.
5. **Un símbolo colocado dos veces con la misma referencia** hace que KiCad renombre al abrir y rompe el netlist. Referencias únicas por hoja según las tablas de este plan.

---

### Task 1: Proyecto, tabla de librerías y primer símbolo

Deja un proyecto que abre, resuelve símbolos estándar y exporta. Es la base de todas las demás tareas: si esto falla, nada de lo demás sirve.

**Files:**
- Create: `robot/electronica/sym-lib-table`
- Create: `robot/electronica/learning-kids.kicad_sym` (vía `create_symbol`)
- Create: `robot/electronica/robot_learning_kids.kicad_sch`
- Create: `robot/electronica/robot_learning_kids.kicad_pro`

**Interfaces:**
- Produces: tabla con las libs `Device`, `Connector` y `learning-kids`; archivo raíz abierto como documento activo en el MCP.

- [ ] **Step 1: Crear el directorio y la tabla de librerías**

`sym-lib-table` con exactamente estas entradas (las rutas con `/`, no `\`):

```
(sym_lib_table
	(version 7)
	(lib (name "Device")(type "KiCad")(uri "C:/Program Files/KiCad/10.0/share/kicad/symbols/Device.kicad_sym")(options "")(descr ""))
	(lib (name "Connector")(type "KiCad")(uri "C:/Program Files/KiCad/10.0/share/kicad/symbols/Connector.kicad_sym")(options "")(descr ""))
	(lib (name "learning-kids")(type "KiCad")(uri "${KIPRJMOD}/learning-kids.kicad_sym")(options "")(descr ""))
)
```

- [ ] **Step 2: Crear el primer símbolo y comprobar que resuelve**

```js
await tools.kicad.execute_tool({tool_name:"create_symbol", arguments:{
  output_path: "C:\\Learning kids\\robot\\electronica\\learning-kids.kicad_sym",
  name: "PRUEBA", reference_prefix: "U", pins: [
    {number:"1", name:"A", type:"passive", side:"left"},
    {number:"2", name:"B", type:"passive", side:"right"}]}});
await tools.kicad.execute_tool({tool_name:"create_schematic", arguments:{
  path:"C:\\Learning kids\\robot\\electronica\\robot_learning_kids.kicad_sch", paper:"A3"}});
await tools.kicad.open_schematic({schematic_path:"C:\\Learning kids\\robot\\electronica\\robot_learning_kids.kicad_sch"});
await tools.kicad.execute_tool({tool_name:"add_symbol", arguments:{lib_id:"learning-kids:PRUEBA", reference:"U99", value:"PRUEBA", x:80, y:80}});
await tools.kicad.execute_tool({tool_name:"add_symbol", arguments:{lib_id:"Device:R", reference:"R99", value:"1k", x:120, y:80}});
```

Esperado: las dos llamadas devuelven `"resolved": true` y un array `pins` con coordenadas.

- [ ] **Step 3: Borrar los dos símbolos de prueba**

`delete_symbol` con `U99` y con `R99`. `get_schematic_info` debe reportar `symbol_count: 0`.

- [ ] **Step 4: Crear el archivo de proyecto vacío y exportar**

Escribir `robot_learning_kids.kicad_pro` con el contenido mínimo `{"board":{},"schematic":{},"sheets":[],"meta":{"filename":"robot_learning_kids.kicad_pro","version":1}}` (KiCad lo completa al abrirlo). Luego:

```js
await tools.kicad.execute_tool({tool_name:"save_schematic", arguments:{}});
await tools.kicad.execute_tool({tool_name:"run_erc", arguments:{}});
await tools.kicad.execute_tool({tool_name:"export_schematic_svg", arguments:{output_path:"C:\\Learning kids\\robot\\electronica\\_export\\00_raiz.svg"}});
```

Esperado: `passed: true`, `error_count: 0`, y el SVG existe.

- [ ] **Step 5: Snapshot**

```powershell
$s = "C:\Learning kids\robot\electronica"; $d = "$s\_historial\$(Get-Date -Format yyyy-MM-dd-HHmm)"; New-Item -ItemType Directory -Force $d | Out-Null; Copy-Item "$s\*" $d -Recurse -Exclude "_historial"
```

---

### Task 2: Librería completa de símbolos

**Files:**
- Modify: `robot/electronica/learning-kids.kicad_sym`

**Interfaces:**
- Produces: 22 símbolos con nombre `learning-kids:<NOMBRE>` y numeración de pines 1…n igual a la serigrafía del módulo, que las tareas 4–11 consumen por `lib_id`.

- [ ] **Step 1: Crear los símbolos**

Una sola llamada `create_symbol` por símbolo, todas con `type: "passive"`. Pines por lado, en este orden exacto:

| Símbolo | Ref | Pines (número: nombre — lado) |
|---|---|---|
| `ESP32_S3` | U | 1..22 izquierda: `3V3,3V3,RST,4,5,6,7,15,16,17,18,8,3,46,9,10,11,12,13,14,5V,GND` · 23..44 derecha: `GND,TX,RX,1,2,42,41,40,39,38,37,36,35,0,45,48,47,21,20,19,GND,GND` |
| `INMP441` | U | 1..6 izquierda: `L_R,WS,SCK,SD,VDD,GND` |
| `MAX98357A` | U | 1..7 izquierda: `VIN,GND,SD,GAIN,DIN,BCLK,LRC` · 8..9 derecha: `SPK_P,SPK_N` |
| `TFT_ST7796S` | U | 1..9 izquierda: `VCC,GND,CS,RESET,DC,SDI,SCK,LED,SDO` |
| `L298N` | U | 1..6 izquierda: `ENA,IN1,IN2,IN3,IN4,ENB` · 7..13 derecha: `VMOT,GND,VL5,OUT1,OUT2,OUT3,OUT4` |
| `HCSR04` | U | 1..4 izquierda: `VCC,TRIG,ECHO,GND` |
| `HT12D` | U | 1..9 izquierda: `A0,A1,A2,A3,A4,A5,A6,A7,VSS` · 10..18 derecha: `D8,D9,D10,D11,DIN,OSC1,OSC2,VT,VDD` |
| `HT12E` | U | 1..9 izquierda: `A0,A1,A2,A3,A4,A5,A6,A7,VSS` · 10..18 derecha: `AD8,AD9,AD10,AD11,TE,OSC2,OSC1,DOUT,VDD` |
| `RF_RX` | U | 1..4 izquierda: `VCC,DATA,DATA2,GND` |
| `FS1000A` | U | 1..3 izquierda: `DATA,VCC,GND` |
| `LM2596` | U | 1..4 izquierda: `IN_P,IN_N,OUT_P,OUT_N` |
| `BAT2S` | BT | 1..4 izquierda: `P_P,P_N,C_P,C_N` |
| `JACK_DC` | J | 1..2 izquierda: `TIP,SLEEVE` |
| `TFT_CABLE` | J | 1..12 izquierda: `T1,T2,T3,T4,T5,T6,T7,T8,T9,GND,3V3,RESERVA` |
| `SPEAKER` | LS | 1..2 izquierda: `P,N` |
| `MOTOR` | M | 1..2 izquierda: `A,B` |
| `FUSE` | F | 1..2 izquierda: `A,B` |
| `SWITCH` | SW | 1..2 izquierda: `A,B` |
| `BUTTON` | B | 1..2 izquierda: `A,B` |
| `DIODE` | D | 1..2 izquierda: `A,K` |
| `NPN` | Q | 1..3 izquierda: `B,C,E` |
| `LED_RGB` | LED | 1..4 izquierda: `R,G,B,COM` |

El símbolo `PRUEBA` de la Task 1 queda en la librería como sobrante: `create_symbol` agrega, no reemplaza. No se coloca en ninguna hoja y no molesta.

- [ ] **Step 2: Comprobar que los 22 resuelven y que ningún pin se pisa**

Para cada símbolo: colocarlo en el raíz con referencia `X01`…`X22`, leer `pins` de la respuesta y comprobar que **todas las coordenadas son distintas** y que `pins.length` coincide con la tabla. Borrar todos después.

- [ ] **Step 3: Comprobar el símbolo de 44 pines**

`add_symbol` con `learning-kids:ESP32_S3`, referencia `U1`, en `(100, 100)`. Guardar, exportar `_export\_prueba_esp32.svg` y confirmar que el SVG pesa más de 5 kB (una caja vacía pesa menos). Borrar `U1`.

- [ ] **Step 4: Snapshot** (mismo comando que Task 1, Step 5)

---

### Task 3: Raíz con las 8 hojas y sus puertos

**Files:**
- Create: `01_alimentacion.kicad_sch`, `02_esp32.kicad_sch`, `03_audio.kicad_sch`, `04_pantalla.kicad_sch`, `05_motores.kicad_sch`, `06_sensores.kicad_sch`, `07_rf_receptor.kicad_sch`, `08_rf_emisor.kicad_sch`
- Modify: `robot_learning_kids.kicad_sch`

**Interfaces:**
- Produces: cada hijo con sus etiquetas jerárquicas en `x=30, y=40+5i` en el orden del array `pins`; árbol cargado con `open_hierarchy` y `select_sheet` funcionando para las tareas siguientes.

- [ ] **Step 1: Añadir las 8 hojas con sus puertos**

`add_sheet` una vez por hoja, todas con `shape: "passive"`. Bloques en la raíz, 3 por fila, `width 60`, `height 45`:

| Hoja | Archivo | x, y | Puertos (en este orden) |
|---|---|---|---|
| Alimentación | `01_alimentacion.kicad_sch` | 20, 40 | `VBAT, 5V, 3V3, GND` |
| ESP32 | `02_esp32.kicad_sch` | 100, 40 | `5V, 3V3, GND, BCLK, LRC, MIC_SD, AMP_DIN, TFT_SCK, TFT_MOSI, TFT_CS, TFT_DC, TFT_RST, IN1, IN2, IN3, IN4, ENA, ENB, TRIG, ECHO, RF, RF_D8, RF_D9, RF_D10, RF_D11, LED_R, LED_G, LED_B` |
| Audio | `03_audio.kicad_sch` | 180, 40 | `5V, 3V3, GND, BCLK, LRC, MIC_SD, AMP_DIN` |
| Pantalla | `04_pantalla.kicad_sch` | 20, 110 | `3V3, GND, TFT_SCK, TFT_MOSI, TFT_CS, TFT_DC, TFT_RST` |
| Motores | `05_motores.kicad_sch` | 100, 110 | `VBAT, 5V, GND, IN1, IN2, IN3, IN4, ENA, ENB` |
| Sensores | `06_sensores.kicad_sch` | 180, 110 | `5V, GND, TRIG, ECHO, RF, LED_R, LED_G, LED_B` |
| RF receptor | `07_rf_receptor.kicad_sch` | 20, 180 | `5V, GND, RF, RF_D8, RF_D9, RF_D10, RF_D11` |
| RF emisor | `08_rf_emisor.kicad_sch` | 100, 180 | *(ninguno: es autónomo)* |

`add_sheet` con `pins: []` es válido para la hoja del emisor.

- [ ] **Step 2: Guardar y recargar como jerarquía**

`save_schematic`, luego `open_hierarchy` con `root3`-style: `{root_path: "…\\robot_learning_kids.kicad_sch"}`. Esperado: `sheet_count: 9`, `missing_sheets: []`, `cycles: []`.

- [ ] **Step 3: Verificar los puertos**

`analyze_cross_sheet_nets`. Esperado: `port_mismatches: []` y **70 puertos** `matched` (4+28+7+7+9+8+7+0). Confirmar que el número coincide con la suma de la tabla del Step 1.

- [ ] **Step 4: Snapshot**

---

### Task 4: Hoja 01 — alimentación

**Files:** Modify `01_alimentacion.kicad_sch`

**Interfaces:**
- Consumes: puertos `VBAT, 5V, 3V3, GND` en `x=30` (Task 3).
- Produces: las cuatro redes globales de la hoja con su topología; el resto de hojas las consume por nombre.

- [ ] **Step 1: Colocar los símbolos**

En A4 (297×210). Referencias y valores:

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| BT1 | `learning-kids:BAT2S` | Pack 2S 7,4 V | 60, 60 |
| J1 | `learning-kids:JACK_DC` | Carga 8,4 V | 60, 100 |
| F1 | `learning-kids:FUSE` | 3 A | 110, 55 |
| SW1 | `learning-kids:SWITCH` | KCD1 | 140, 55 |
| U11 | `learning-kids:LM2596` | 7,4 a 5 V | 180, 90 |
| C1 | `Device:C_Polarized` | 470uF | 120, 120 |
| C2 | `Device:C_Polarized` | 470uF | 200, 120 |
| C3 | `Device:C` | 100nF | 230, 120 |

- [ ] **Step 2: Cablear con hilos directos**

| Desde | Hasta |
|---|---|
| BT1 `P_P` | F1 pin 1 |
| F1 pin 2 | SW1 pin 1 |
| SW1 pin 2 | U11 `IN_P` **y** C1 positivo (nodo `VBAT`) |
| U11 `OUT_P` | C2 positivo **y** C3 pin 1 (nodo `5V`) |
| BT1 `P_N` | U11 `IN_N`, C1 negativo, C2 negativo, C3 pin 2 (nodo `GND`, con `add_junction`) |
| BT1 `C_P` | J1 `TIP` |
| BT1 `C_N` | J1 `SLEEVE` |

- [ ] **Step 3: Nombrar las redes**

Hilo de 10 mm desde cada puerto `(30, y)` hasta `(40, y)` y etiqueta con el mismo nombre en `(40, y)`. Luego, sobre el circuito: `VBAT` en el nodo SW1→U11, `5V` en `OUT_P` de U11, `GND` en el nodo de masas. El puerto `3V3` se dibuja pero **no se conecta a nada en esta hoja**: lo alimenta el regulador de la placa ESP32 desde la hoja 02, y así el esquema enseña que ese rail no nace aquí.

- [ ] **Step 4: Añadir la nota del BMS**

Texto libre (`add_label` no sirve para notas: usar el campo `Value` de BT1) — `Pack 2S con BMS; si el BMS es de puerto separado, el jack va a C_P/C_N y no a P_P/P_N`.

- [ ] **Step 5: Verificar**

`save_hierarchy`, `export_hierarchical_netlist`, y en el `.net` comprobar que existen cuatro redes y que cada una contiene los pines esperados:

```powershell
Select-String -Path "…\_export\robot.net" -Pattern '\(name "(VBAT|5V|3V3|GND)"\)' -Context 0,8
```

Esperado: `VBAT` con SW1-2, U11-IN_P, C1-1 · `5V` con U11-OUT_P, C2-1, C3-1 · `GND` con U11-IN_N, C1-2, C2-2, C3-2. `3V3` aparece como red vacía (sólo el puerto): es correcto y se anota.

- [ ] **Step 6: Snapshot**

---

### Task 5: Hoja 02 — ESP32

**Files:** Modify `02_esp32.kicad_sch`

**Interfaces:**
- Consumes: 28 puertos (Task 3, Step 1).
- Produces: cada GPIO usado con su etiqueta local, que es el contrato de todas las demás hojas.

- [ ] **Step 1: Colocar U1**

`learning-kids:ESP32_S3`, ref `U1`, valor `ESP32-S3 N16R8`, en `(140, 100)`.

- [ ] **Step 2: Numeración a etiqueta**

El símbolo numera 1…44. Esta es la tabla exacta de qué etiqueta lleva cada pin usado (el resto va con `add_no_connect`):

| Pin | Etiqueta | Pin | Etiqueta |
|---|---|---|---|
| 4 | `BCLK` | 26 | `TRIG` |
| 5 | `LRC` | 27 | `LED_B` |
| 6 | `MIC_SD` | 28 | `RF_D8` |
| 7 | `AMP_DIN` | 29 | `RF_D9` |
| 8 | `TFT_SCK` | 30 | `RF` |
| 9 | `TFT_MOSI` | 31 | `ECHO` |
| 10 | `TFT_CS` | 39 | `LED_R` |
| 11 | `TFT_DC` | 40 | `LED_G` |
| 12 | `TFT_RST` | 13 | `RF_D10` |
| 15 | `IN1` | 14 | `RF_D11` |
| 16 | `IN2` | 1, 2 | `3V3` |
| 17 | `IN3` | 21 | `5V` |
| 18 | `IN4` | 22, 23, 43, 44 | `GND` |
| 19 | `ENA` | | |
| 20 | `ENB` | | |

- [ ] **Step 3: Dibujar hilos y etiquetas**

Para cada pin de la tabla: hilo de 5 mm hacia afuera (los pines 1–22 salen a la izquierda, 23–44 a la derecha) y etiqueta local en el extremo. Los pines sin etiqueta llevan `add_no_connect` en su coordenada.

- [ ] **Step 4: Conectar los puertos**

Hilo `(30, y)`→`(40, y)` y etiqueta local del mismo nombre para los 28 puertos.

- [ ] **Step 5: Verificar**

`save_hierarchy`, `export_hierarchical_netlist`. Esperado: 28 redes con nombre (más `GND`, `5V`, `3V3`) y ninguna `unconnected-(U1-…)`. Comprobación:

```powershell
Select-String -Path "…\_export\robot.net" -Pattern 'unconnected-\(U1'
```

Esperado: sin resultados.

- [ ] **Step 6: Snapshot**

---

### Task 6: Hoja 03 — audio

**Files:** Modify `03_audio.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U2 | `learning-kids:INMP441` | INMP441 | 70, 70 |
| U3 | `learning-kids:MAX98357A` | MAX98357A 3 W | 170, 70 |
| LS1 | `learning-kids:SPEAKER` | 8 Ω 1,5 W | 240, 110 |
| C4 | `Device:C` | 100nF | 200, 120 |
- [ ] **Step 2: Etiquetas por pin**

U2: 1→`GND`, 2→`LRC`, 3→`BCLK`, 4→`MIC_SD`, 5→`3V3`, 6→`GND`.
U3: 1→`5V`, 2→`GND`, 3→`SD` (no connect, con nota), 4→`GAIN` (no connect), 5→`AMP_DIN`, 6→`BCLK`, 7→`LRC`.
U3 8→`SPK_P`, 9→`SPK_N`; LS1 1→`SPK_P`, 2→`SPK_N` (hilo directo entre ambos, sin etiqueta).
C4: pin 1→`5V`, pin 2→`GND` (desacoplo del amplificador, a menos de 2 cm del módulo en el montaje).

- [ ] **Step 3: Puertos y nota**

Hilo y etiqueta para los 7 puertos. Nota en el campo `Value` de U3: `SD al aire; si no hay sonido, puentear SD a VIN`.

- [ ] **Step 4: Verificar**

En el netlist, `BCLK` debe contener U2-3 **y** U3-6; `SPK_P` sólo U3-8 y LS1-1.

- [ ] **Step 5: Snapshot**

---

### Task 7: Hoja 04 — pantalla

**Files:** Modify `04_pantalla.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U4 | `learning-kids:TFT_ST7796S` | ST7796S 320x480 | 60, 80 |
| J2 | `learning-kids:TFT_CABLE` | Cable cuello 12 pines | 180, 80 |

- [ ] **Step 2: Cable hilo por hilo**

J2 `T1`…`T9` ↔ U4 pin 1…9, un hilo directo por par (9 hilos). J2 `GND`→`GND`, J2 `3V3`→`3V3`, J2 `RESERVA`→`add_no_connect`.

- [ ] **Step 3: Etiquetas**

U4: 1→`3V3`, 2→`GND`, 3→`TFT_CS`, 4→`TFT_RST`, 5→`TFT_DC`, 6→`TFT_MOSI`, 7→`TFT_SCK`, 8→`3V3`, 9→no connect. Puertos: los 7 de la hoja.

- [ ] **Step 4: Verificar**

Netlist: `TFT_MOSI` con U4-6 y U1 no aparece aquí (está en otra hoja, es el puerto). Dentro de esta hoja la red `TFT_MOSI` debe tener U4-6 y el puerto.

- [ ] **Step 5: Snapshot**

---

### Task 8: Hoja 05 — motores

**Files:** Modify `05_motores.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U5 | `learning-kids:L298N` | L298N | 130, 80 |
| M1 | `learning-kids:MOTOR` | Motor izq. | 210, 60 |
| M2 | `learning-kids:MOTOR` | Motor der. | 210, 110 |

- [ ] **Step 2: Etiquetas y hilos**

U5: 1→`ENA`, 2→`IN1`, 3→`IN2`, 4→`IN3`, 5→`IN4`, 6→`ENB`, 7→`VBAT`, 8→`GND`, 9→`5V`.
U5 10(`OUT1`)→M1 `A`, 11(`OUT2`)→M1 `B`, 12(`OUT3`)→M2 `A`, 13(`OUT4`)→M2 `B`: hilos directos.

- [ ] **Step 3: Puertos**

Los 9 de la hoja. Nota en U5: `Sin jumper de 5 V y sin jumpers de ENA/ENB`.

- [ ] **Step 4: Verificar**

Netlist: `VBAT` con U5-7; `5V` con U5-9; ningún pin de U5 en `unconnected`.

- [ ] **Step 5: Snapshot**

---

### Task 9: Hoja 06 — sensores, escudo y botón

**Files:** Modify `06_sensores.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U6 | `learning-kids:HCSR04` | HC-SR04 | 60, 60 |
| R1 | `Device:R` | 1k | 110, 50 |
| R2 | `Device:R` | 2k | 120, 70 |
| LED1 | `learning-kids:LED_RGB` | LED RGB catodo comun | 60, 140 |
| Q1 | `learning-kids:NPN` | S8050 | 110, 130 |
| Q2 | `learning-kids:NPN` | S8050 | 110, 150 |
| Q3 | `learning-kids:NPN` | S8050 | 110, 170 |
| R3 | `Device:R` | 150 | 80, 125 |
| R4 | `Device:R` | 150 | 80, 145 |
| R5 | `Device:R` | 150 | 80, 165 |
| R6 | `Device:R` | 1k | 145, 125 |
| R7 | `Device:R` | 1k | 145, 145 |
| R8 | `Device:R` | 1k | 145, 165 |
| B1 | `learning-kids:BUTTON` | Respaldo | 200, 60 |

- [ ] **Step 2: Divisor de ECHO**

U6 `ECHO` → R1 pin 1; R1 pin 2 → nodo con R2 pin 1 y etiqueta `ECHO`; R2 pin 2 → `GND`.

- [ ] **Step 3: Escudo**

Cada color es una cadena en serie: `5V` → Rx (150 Ω) → ánodo del LED → cátodo del LED → colector del transistor → emisor a `GND`. Concretamente:

| Cadena | Elementos |
|---|---|
| Rojo | `5V` → R3-1, R3-2 → LED1-1(`R`), LED1-1 → Q1 colector, Q1 emisor → `GND`, Q1 base → R6-2, R6-1 → `LED_R` |
| Verde | `5V` → R4-1, R4-2 → LED1-2(`G`), LED1-2 → Q2 colector, Q2 emisor → `GND`, Q2 base → R7-2, R7-1 → `LED_G` |
| Azul | `5V` → R5-1, R5-2 → LED1-3(`B`), LED1-3 → Q3 colector, Q3 emisor → `GND`, Q3 base → R8-2, R8-1 → `LED_B` |

LED1 pin 4 (`COM`) → `add_no_connect`, con nota: `Catodo comun no usado: cada dado se conmuta por separado`.

- [ ] **Step 4: Sensor y botón**

U6: `VCC`→`5V`, `TRIG`→`TRIG`, `GND`→`GND`. B1: pin 1→`RF`, pin 2→`GND`.

- [ ] **Step 5: Verificar**

Netlist: `ECHO` contiene U6-ECHO **no** (contiene R1-2 y R2-1 y el puerto); `TRIG` contiene U6-2; `RF` contiene B1-1; `LED_R` contiene R6-1.

- [ ] **Step 6: Snapshot**

---

### Task 10: Hoja 07 — RF receptor

**Files:** Modify `07_rf_receptor.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U9 | `learning-kids:RF_RX` | Receptor 433 | 60, 60 |
| U7 | `learning-kids:HT12D` | HT12D | 150, 80 |
| R9 | `Device:R` | 10k | 110, 110 |
| R10 | `Device:R` | 20k | 120, 130 |
| R17 | `Device:R` | 51k | 210, 60 |
| C5 | `Device:C` | 100nF | 210, 110 |

- [ ] **Step 2: Cablear**

U9: `VCC`→`5V`, `DATA`→`RF_DATA`, `DATA2`→no connect, `GND`→`GND`.
U7: `A0`…`A7`→`GND` (8 etiquetas), `VSS`→`GND`, `VDD`→`5V`, `DIN`→`RF_DATA`, `VT`→R9 pin 1; R9 pin 2 → nodo `RF` con R10 pin 1; R10 pin 2 → `GND`. `OSC1`/`OSC2` ↔ R17 (hilos directos). `D8`→`RF_D8`, `D9`→`RF_D9`, `D10`→`RF_D10`, `D11`→`RF_D11`.
C5: pin 1→`5V`, pin 2→`GND` (desacoplo del HT12D).

- [ ] **Step 3: Puertos y nota**

Los 7 puertos. Nota en U7: `Direccion A0-A7 toda a GND, igual que el emisor`.

- [ ] **Step 4: Verificar**

Netlist: `RF` contiene R9-2, R10-1 y el puerto, **no** U7-VT; `RF_DATA` contiene U9-DATA y U7-DIN.

- [ ] **Step 5: Snapshot**

---

### Task 11: Hoja 08 — RF emisor

**Files:** Modify `08_rf_emisor.kicad_sch`

- [ ] **Step 1: Símbolos**

| Ref | Símbolo | Valor | x, y |
|---|---|---|---|
| U8 | `learning-kids:HT12E` | HT12E | 120, 90 |
| U10 | `learning-kids:FS1000A` | FS1000A | 230, 90 |
| BT2 | `learning-kids:BAT2S` | 3xAA 4,5 V | 30, 160 |
| SW2 | `learning-kids:SWITCH` | Deslizante | 60, 160 |
| B2–B5 | `learning-kids:BUTTON` | Avanzar/Retroceder/Izq./Der. | 60, 55 / 60, 75 / 60, 95 / 60, 115 |
| D1–D4 | `learning-kids:DIODE` | 1N4148 | 90, 55 / 90, 75 / 90, 95 / 90, 115 |
| R11–R14 | `Device:R` | 100k | 90, 130 / 90, 140 / 90, 150 / 90, 160 |
| R15 | `Device:R` | 10k | 150, 40 |
| R16 | `Device:R` | 1.1M | 190, 60 |

- [ ] **Step 2: Cableado**

Alimentación: BT2 `P_P`→SW2 pin 1, SW2 pin 2→`VBTX`, BT2 `P_N`→`GND`. Nota en U10: `Antena: 17 cm de alambre recto en el pad ANT`.
U8: `VDD`→`VBTX`, `VSS`→`GND`, `A0`…`A7`→`GND`, `OSC1`/`OSC2`↔R16, `TE`→R15 pin 1 + cátodo de D1–D4; R15 pin 2→`VBTX`; `DOUT`→`RF_TX`.
B2–B5: pin 1→`VBTX`, pin 2→ respectivo `AD8`…`AD11` y al ánodo de su diodo; R11–R14 de `AD8`…`AD11` a `GND`.
U10: `DATA`→`RF_TX`, `VCC`→`VBTX`, `GND`→`GND`.

- [ ] **Step 3: Nota**

En R16: `1,1M con 4,5 V; 470k con pila de 9 V`.

- [ ] **Step 4: Verificar**

Netlist: `RF_TX` contiene U8-DOUT y U10-DATA; `TE` contiene U8-TE, R15-1 y los 4 cátodos; `VBTX` contiene U8-VDD, U10-VCC, R15-2 y los 4 pulsadores.

- [ ] **Step 5: Snapshot**

---

### Task 12: Cotejo, ERC global y entrega

**Files:**
- Create: `_export\00_raiz.svg`, `01_alimentacion.svg` … `08_rf_emisor.svg`, y los mismos en PDF
- Create: `robot/manuales/obsidian-docs/Esquemas de conexión.md`
- Modify: `robot/manuales/obsidian-docs/Lista de componentes.md`

- [ ] **Step 1: ERC de la jerarquía completa**

`open_hierarchy` sobre la raíz y `run_erc`. Esperado `error_count: 0`. Cada aviso restante se justifica o se corrige; no se acepta ningún error.

- [ ] **Step 2: Cotejo contra la guía**

Recorrer la tabla §6 de la guía (16 renglones) y la §6 del diseño (9 módulos) y marcar en una lista cada conexión con el netlist en la mano. Las desviaciones permitidas son sólo las del §2 del diseño: `TRIG` en GPIO 1, LED en 47/21/2, botón en GPIO 40, L298N sin jumpers.

- [ ] **Step 3: Exportar**

Para cada hoja: `select_sheet` + `export_schematic_svg` + `export_schematic_pdf` a `_export\`. Los SVG se incrustan en Obsidian; no hace falta PNG.

- [ ] **Step 4: Escribir la nota de la bóveda**

`robot/manuales/obsidian-docs/Esquemas de conexión.md` con: enlace a cada SVG, la tabla de mapa de pines del §5 del diseño, la tabla de cables del §6, las 6 reglas eléctricas y los 5 puntos de falla conocidos. Enlazarla desde `[[Guía de ensamble y distribución]]` §6.

- [ ] **Step 5: Actualizar la lista de componentes**

Añadir al final de `robot/manuales/obsidian-docs/Lista de componentes.md` la tabla del §7 del diseño como «Materiales que añaden los esquemas», con estado *Falta*.

- [ ] **Step 6: Snapshot final y resumen**

Copia a `_historial`, y reportar: hojas generadas, número de redes, errores de ERC, y las tres cosas que un humano debe verificar en la mesa (serigrafía del TFT, serigrafía del receptor RF, si el LED es de cátodo común).
