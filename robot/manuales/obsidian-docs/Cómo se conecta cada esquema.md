# Cómo se conecta cada esquema

> **Qué es esto:** el recorrido **pin a pin** de las nueve hojas, generado contra el netlist actual (no contra la documentación antigua). Cada fila dice qué pin, qué nombre tiene, en qué red está y a qué otro pin va.
> **Base:** [[Esquemas de conexión]] · [[Etiquetas de los esquemas]] · [[Referencias de los componentes]] · [[Lectura comentada de los esquemas]]
> **Estado:** 29/11/2026 · ERC 0 errores / 0 avisos · 90 redes.

---

## Cómo leer las tablas

- **Red:** el nombre del cable. Si está entre comillas invertidas, es una etiqueta global: el mismo nombre en otra hoja es el mismo cable.
- **Va a:** los otros pines de esa red. `bus` significa que la red es un riel (GND, 5 V, 3V3, VBAT, GND_TX o VBTX); la lista completa está en la [matriz de redes](#matriz-de-redes).
- **Físico (solo U1):** `J1-n` o `J3-n` es el pin del header de la DevKitC-1; el nombre `IOx` es lo que va impreso en la placa.
- Los pines con `unconnected-` llevan aspa de no-conexión y no se tocan.

---

## Mapa de las nueve hojas

| Hoja | Qué resuelve |
|---|---|
| 00 Raíz | Índice de las ocho hojas; la unión real entre hojas son las etiquetas globales. |
| 01 Alimentación | Pack 2S → fusible → interruptor → `VBAT`; LM2596 → `5V`; jack de carga. |
| 02 ESP32 | Los 44 pines de la DevKitC-1 y el reparto de GPIO. |
| 03 Audio | INMP441 y MAX98357A compartiendo `BCLK`/`LRC`; altavoz. |
| 04 Pantalla | TFT ST7796S y conector del cuello, pin a pin. |
| 05 Motores | L298N en lógica/potencia y las dos ruedas. |
| 06 Sensores | HC-SR04 con divisor, LED RGB con tres NPN y botón. |
| 07 RF receptor | 433 → HT12D → CD4050 → ESP32. |
| 08 RF emisor | HT12E, cinco botones, diodos de `TE` y FS1000A. |

---

## Hoja 01 — Alimentación

**Recorrido:** `BT1.P+` → `F1` (3 A) → `SW1` (KCD1) → **`VBAT`**. De `VBAT` salen dos ramas: `U11.IN+` (el LM2596 que fabrica `5V`) y `U5.7` (`+12V` del L298N, que en realidad recibe 7,4 V). `BT1.P-` va directo a **`GND`**. El jack `J1` no pasa por fusible ni interruptor: `TIP` va a `BT1.C+` y `SLEEVE` a `BT1.C-`; es la entrada de carga del BMS.

**Condensadores:** `C1` (470 µF/25 V) está entre `VBAT` y `GND`; `C2` (470 µF/10 V) y `C3` (100 nF) entre `5V` y `GND`. `U11.IN-` y `U11.OUT-` van a `GND`.

**Cuidado:** el jack es solo para cargar; el robot debe estar apagado. El centro positivo no está dibujado: verifica el cargador antes de enchufarlo.

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| BT1 | 1 | P+ | `Net-(BT1-P+)` | F1.1 |
| BT1 | 2 | P- | `GND` | bus `GND` |
| BT1 | 3 | C+ | `Net-(BT1-C+)` | J1.1 |
| BT1 | 4 | C- | `Net-(BT1-C-)` | J1.2 |
| J1 | 1 | TIP | `Net-(BT1-C+)` | BT1.3 |
| J1 | 2 | SLEEVE | `Net-(BT1-C-)` | BT1.4 |
| F1 | 1 | A | `Net-(BT1-P+)` | BT1.1 |
| F1 | 2 | B | `Net-(F1-B)` | SW1.1 |
| SW1 | 1 | A | `Net-(F1-B)` | F1.2 |
| SW1 | 2 | B | `VBAT` | bus `VBAT` |
| C1 | 1 | A | `VBAT` | bus `VBAT` |
| C1 | 2 | B | `GND` | bus `GND` |
| C2 | 1 | A | `5V` | bus `5V` |
| C2 | 2 | B | `GND` | bus `GND` |
| C3 | 1 | A | `5V` | bus `5V` |
| C3 | 2 | B | `GND` | bus `GND` |
| U11 | 1 | IN+ | `VBAT` | bus `VBAT` |
| U11 | 2 | IN- | `GND` | bus `GND` |
| U11 | 3 | OUT+ | `5V` | bus `5V` |
| U11 | 4 | OUT- | `GND` | bus `GND` |

### Redes que salen de la hoja

- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `VBAT` → hoja 01, 05.

---

## Hoja 02 — La placa ESP32

**Recorrido:** `U1` es la DevKitC-1. Los pines 1–22 son la fila **J1** y los 23–44 la fila **J3**, contados desde el extremo con los USB-C hacia abajo. La placa se alimenta por `J1-21` (`5V`); su regulador devuelve `3V3` por `J1-1` y `J1-2`. Los cuatro `GND` (22, 23, 43, 44) van a masa.

**Reparto:** `IO4`/`IO5` son los relojes I2S; `IO6`/`IO7` los datos de micrófono/amplificador; `IO15`–`IO18` e `IO8` la pantalla; `IO9`–`IO12` los motores; `IO13`/`IO14` los PWM; `IO1` el trigger; `IO39` el eco; `IO3` el botón; `IO47`/`IO21`/`IO2` el LED; `IO40`–`IO42`, `IO38`, `IO48` el RF.

**C6:** 100 nF entre `3V3` y `GND`, junto a la placa.

**Pines libres:** `RST`, `TX`, `RX`, `IO0`, `IO19`, `IO20`, `IO35`–`IO37`, `IO45` e `IO46`. `IO38` e `IO48` se usan para dos bits del mando y comparten el LED RGB de la placa; el LED puede parpadear.

### Pines

| Ref | Pin | Físico | Nombre | Red | Va a |
|---|---|---|---|---|---|
| U1 | 1 | J1-1 | 3V3 | `3V3` | bus `3V3` |
| U1 | 2 | J1-2 | 3V3 | `3V3` | bus `3V3` |
| U1 | 3 | J1-3 | RST | `unconnected-(U1-RST-Pad3)` | — |
| U1 | 4 | J1-4 | IO4 | `BCLK` | U2.3, U3.6 |
| U1 | 5 | J1-5 | IO5 | `LRC` | U2.2, U3.7 |
| U1 | 6 | J1-6 | IO6 | `MIC_SD` | U2.4 |
| U1 | 7 | J1-7 | IO7 | `AMP_DIN` | U3.5 |
| U1 | 8 | J1-8 | IO15 | `TFT_SCK` | J2.7, U4.7 |
| U1 | 9 | J1-9 | IO16 | `TFT_MOSI` | J2.6, U4.6 |
| U1 | 10 | J1-10 | IO17 | `TFT_CS` | J2.3, U4.3 |
| U1 | 11 | J1-11 | IO18 | `TFT_DC` | J2.5, U4.5 |
| U1 | 12 | J1-12 | IO8 | `TFT_RST` | J2.4, U4.4 |
| U1 | 13 | J1-13 | IO3 | `BTN` | B1.1 |
| U1 | 14 | J1-14 | IO46 | `unconnected-(U1-IO46-Pad14)` | — |
| U1 | 15 | J1-15 | IO9 | `IN1` | U5.2 |
| U1 | 16 | J1-16 | IO10 | `IN2` | U5.3 |
| U1 | 17 | J1-17 | IO11 | `IN3` | U5.4 |
| U1 | 18 | J1-18 | IO12 | `IN4` | U5.5 |
| U1 | 19 | J1-19 | IO13 | `ENA` | U5.1 |
| U1 | 20 | J1-20 | IO14 | `ENB` | U5.6 |
| U1 | 21 | J1-21 | 5V | `5V` | bus `5V` |
| U1 | 22 | J1-22 | GND | `GND` | bus `GND` |
| U1 | 23 | J3-1 | GND | `GND` | bus `GND` |
| U1 | 24 | J3-2 | TX | `unconnected-(U1-TX-Pad24)` | — |
| U1 | 25 | J3-3 | RX | `unconnected-(U1-RX-Pad25)` | — |
| U1 | 26 | J3-4 | IO1 | `TRIG` | U6.2 |
| U1 | 27 | J3-5 | IO2 | `LED_B` | R8.2 |
| U1 | 28 | J3-6 | IO42 | `RF_D8` | U12.2 |
| U1 | 29 | J3-7 | IO41 | `RF_D9` | U12.4 |
| U1 | 30 | J3-8 | IO40 | `RF` | U12.12 |
| U1 | 31 | J3-9 | IO39 | `ECHO` | R1.1, R2.2 |
| U1 | 32 | J3-10 | IO38 | `RF_D11` | U12.10 |
| U1 | 33 | J3-11 | IO37 | `unconnected-(U1-IO37-Pad33)` | — |
| U1 | 34 | J3-12 | IO36 | `unconnected-(U1-IO36-Pad34)` | — |
| U1 | 35 | J3-13 | IO35 | `unconnected-(U1-IO35-Pad35)` | — |
| U1 | 36 | J3-14 | IO0 | `unconnected-(U1-IO0-Pad36)` | — |
| U1 | 37 | J3-15 | IO45 | `unconnected-(U1-IO45-Pad37)` | — |
| U1 | 38 | J3-16 | IO48 | `RF_D10` | U12.6 |
| U1 | 39 | J3-17 | IO47 | `LED_R` | R6.2 |
| U1 | 40 | J3-18 | IO21 | `LED_G` | R7.2 |
| U1 | 41 | J3-19 | IO20 | `unconnected-(U1-IO20-Pad41)` | — |
| U1 | 42 | J3-20 | IO19 | `unconnected-(U1-IO19-Pad42)` | — |
| U1 | 43 | J3-21 | GND | `GND` | bus `GND` |
| U1 | 44 | J3-22 | GND | `GND` | bus `GND` |
| C6 | 1 | — | A | `3V3` | bus `3V3` |
| C6 | 2 | — | B | `GND` | bus `GND` |

### Redes que salen de la hoja

- `3V3` → hoja 02, 03, 04, 07.
- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `AMP_DIN` → hoja 02, 03.
- `BCLK` → hoja 02, 03.
- `BTN` → hoja 02, 06.
- `ECHO` → hoja 02, 06.
- `ENA` → hoja 02, 05.
- `ENB` → hoja 02, 05.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `IN1` → hoja 02, 05.
- `IN2` → hoja 02, 05.
- `IN3` → hoja 02, 05.
- `IN4` → hoja 02, 05.
- `LED_B` → hoja 02, 06.
- `LED_G` → hoja 02, 06.
- `LED_R` → hoja 02, 06.
- `LRC` → hoja 02, 03.
- `MIC_SD` → hoja 02, 03.
- `RF` → hoja 02, 07.
- `RF_D8` → hoja 02, 07.
- `RF_D9` → hoja 02, 07.
- `RF_D10` → hoja 02, 07.
- `RF_D11` → hoja 02, 07.
- `TFT_CS` → hoja 02, 04.
- `TFT_DC` → hoja 02, 04.
- `TFT_MOSI` → hoja 02, 04.
- `TFT_RST` → hoja 02, 04.
- `TFT_SCK` → hoja 02, 04.
- `TRIG` → hoja 02, 06.

---

## Hoja 03 — Audio

**Recorrido:** el micrófono `U2` y el amplificador `U3` comparten los dos relojes: `BCLK` (`U2.SCK` y `U3.BCLK`) y `LRC` (`U2.WS` y `U3.LRC`). La voz sale por `U2.SD` como `MIC_SD` y entra en `IO6`; la música entra por `U3.DIN` como `AMP_DIN` desde `IO7`. `U2.L/R` a `GND` y `U3.SD` a `5V` dejan los dos en el canal izquierdo.

**Alimentación:** `U2.VDD` a `3V3` (el INMP441 no tolera 5 V); `U3.Vin` a `5V`. `C4` (100 nF) entre `5V` y `GND`.

**Altavoz:** `LS1` va **solo** entre `U3.SPK+` y `U3.SPK-`, sin masa. `U3.GAIN` queda al aire (9 dB).

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| U2 | 1 | L/R | `GND` | bus `GND` |
| U2 | 2 | WS | `LRC` | U1.5, U3.7 |
| U2 | 3 | SCK | `BCLK` | U1.4, U3.6 |
| U2 | 4 | SD | `MIC_SD` | U1.6 |
| U2 | 5 | VDD | `3V3` | bus `3V3` |
| U2 | 6 | GND | `GND` | bus `GND` |
| U3 | 1 | Vin | `5V` | bus `5V` |
| U3 | 2 | GND | `GND` | bus `GND` |
| U3 | 3 | SD | `5V` | bus `5V` |
| U3 | 4 | GAIN | `unconnected-(U3-GAIN-Pad4)` | — |
| U3 | 5 | DIN | `AMP_DIN` | U1.7 |
| U3 | 6 | BCLK | `BCLK` | U1.4, U2.3 |
| U3 | 7 | LRC | `LRC` | U1.5, U2.2 |
| U3 | 8 | SPK+ | `Net-(LS1-P)` | LS1.1 |
| U3 | 9 | SPK- | `Net-(LS1-N)` | LS1.2 |
| LS1 | 1 | P | `Net-(LS1-P)` | U3.8 |
| LS1 | 2 | N | `Net-(LS1-N)` | U3.9 |
| C4 | 1 | A | `5V` | bus `5V` |
| C4 | 2 | B | `GND` | bus `GND` |

### Redes que salen de la hoja

- `3V3` → hoja 02, 03, 04, 07.
- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `AMP_DIN` → hoja 02, 03.
- `BCLK` → hoja 02, 03.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `LRC` → hoja 02, 03.
- `MIC_SD` → hoja 02, 03.

---

## Hoja 04 — Pantalla

**Recorrido:** el cable del cuello `J2` (2×6) lleva las señales a `U4`; los pines 1–9 van uno a uno: `T1`→`VCC`, `T2`→`GND`, `T3`→`CS`, `T4`→`RESET`, `T5`→`DC`, `T6`→`SDI`, `T7`→`SCK`, `T8`→`LED`, `T9`→`SDO`. Los pines 10 y 11 son `GND` y `3V3` de refuerzo; el 12 es reserva.

**Alimentación:** `U4.VCC` y `U4.LED` a `3V3`; `U4.GND` a masa. Si el módulo no trae resistencia en el `LED`, añade una en serie; el backlight queda siempre encendido.

**Vuelta:** `U4.SDO` se lleva al cable (`SDO_SIN_USO`) pero **no** al ESP32: la pantalla solo recibe.

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| J2 | 1 | T1 | `3V3` | bus `3V3` |
| J2 | 2 | T2 | `GND` | bus `GND` |
| J2 | 3 | T3 | `TFT_CS` | U1.10, U4.3 |
| J2 | 4 | T4 | `TFT_RST` | U1.12, U4.4 |
| J2 | 5 | T5 | `TFT_DC` | U1.11, U4.5 |
| J2 | 6 | T6 | `TFT_MOSI` | U1.9, U4.6 |
| J2 | 7 | T7 | `TFT_SCK` | U1.8, U4.7 |
| J2 | 8 | T8 | `3V3` | bus `3V3` |
| J2 | 9 | T9 | `SDO_SIN_USO` | U4.9 |
| J2 | 10 | GND | `GND` | bus `GND` |
| J2 | 11 | 3V3 | `3V3` | bus `3V3` |
| J2 | 12 | RESERVA | `unconnected-(J2-RESERVA-Pad12)` | — |
| U4 | 1 | VCC | `3V3` | bus `3V3` |
| U4 | 2 | GND | `GND` | bus `GND` |
| U4 | 3 | CS | `TFT_CS` | J2.3, U1.10 |
| U4 | 4 | RESET | `TFT_RST` | J2.4, U1.12 |
| U4 | 5 | DC | `TFT_DC` | J2.5, U1.11 |
| U4 | 6 | SDI | `TFT_MOSI` | J2.6, U1.9 |
| U4 | 7 | SCK | `TFT_SCK` | J2.7, U1.8 |
| U4 | 8 | LED | `3V3` | bus `3V3` |
| U4 | 9 | SDO | `SDO_SIN_USO` | J2.9 |

### Redes que salen de la hoja

- `3V3` → hoja 02, 03, 04, 07.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `TFT_CS` → hoja 02, 04.
- `TFT_DC` → hoja 02, 04.
- `TFT_MOSI` → hoja 02, 04.
- `TFT_RST` → hoja 02, 04.
- `TFT_SCK` → hoja 02, 04.

---

## Hoja 05 — Motores

**Recorrido:** `U5` es un solo módulo L298N dibujado en dos unidades. `U5A` es la lógica (`ENA`, `IN1`–`IN4`, `ENB` desde el ESP32); `U5B` es la potencia (`+12V`←`VBAT`, `GND`, `5V`←`5V`, `OUT1`–`OUT4`).

**Puentes:** al módulo se le quitan los **tres** jumpers: el de 5 V (para que su lógica venga del bus) y los de `ENA`/`ENB` (para no meter 5 V en `IO13`/`IO14`).

**Ruedas:** `OUT1`/`OUT2` → `M1` (izquierda); `OUT3`/`OUT4` → `M2` (derecha). El `GND` de los motores va a la **bornera**, no al header lógico.

**Recomendado:** 100 µF en `+12V` y 100 nF en cada motor (ruido de escobillas).

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| U5A | 1 | ENA | `ENA` | U1.19 |
| U5A | 2 | IN1 | `IN1` | U1.15 |
| U5A | 3 | IN2 | `IN2` | U1.16 |
| U5A | 4 | IN3 | `IN3` | U1.17 |
| U5A | 5 | IN4 | `IN4` | U1.18 |
| U5A | 6 | ENB | `ENB` | U1.20 |
| U5B | 7 | +12V | `VBAT` | bus `VBAT` |
| U5B | 8 | GND | `GND` | bus `GND` |
| U5B | 9 | 5V | `5V` | bus `5V` |
| U5B | 10 | OUT1 | `Net-(M1-A)` | M1.1 |
| U5B | 11 | OUT2 | `Net-(M1-B)` | M1.2 |
| U5B | 12 | OUT3 | `Net-(M2-A)` | M2.1 |
| U5B | 13 | OUT4 | `Net-(M2-B)` | M2.2 |
| M1 | 1 | A | `Net-(M1-A)` | U5.10 |
| M1 | 2 | B | `Net-(M1-B)` | U5.11 |
| M2 | 1 | A | `Net-(M2-A)` | U5.12 |
| M2 | 2 | B | `Net-(M2-B)` | U5.13 |

### Redes que salen de la hoja

- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `ENA` → hoja 02, 05.
- `ENB` → hoja 02, 05.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `IN1` → hoja 02, 05.
- `IN2` → hoja 02, 05.
- `IN3` → hoja 02, 05.
- `IN4` → hoja 02, 05.
- `VBAT` → hoja 01, 05.

---

## Hoja 06 — Sensores y escudo

**Distancia:** `U6.VCC` a `5V`; `U6.TRIG` recibe `TRIG` del ESP32 (3,3 V basta). `U6.ECHO` (5 V) entra por `R1` (1 kΩ) al nodo **`ECHO`**, y de ahí `R2` (2 kΩ) a `GND`: 5 × 2/(1+2) = 3,33 V, que va a `IO39`.

**Escudo:** `LED1` es de ánodo común; el `COM` va a `5V`. Cada cátodo (`R`, `G`, `B`) pasa por `R3`/`R4`/`R5` (150 Ω) al colector de `Q1`/`Q2`/`Q3` (S8050). Los emisores a `GND`; las bases, por `R6`/`R7`/`R8` (1 kΩ), a `LED_R`/`LED_G`/`LED_B` (`IO47`/`IO21`/`IO2`).

**Botón:** `B1` entre `BTN` (`IO3`) y `GND`, con el pull-up interno.

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| U6 | 1 | VCC | `5V` | bus `5V` |
| U6 | 2 | TRIG | `TRIG` | U1.26 |
| U6 | 3 | ECHO | `Net-(R1-B)` | R1.2 |
| U6 | 4 | GND | `GND` | bus `GND` |
| R1 | 1 | A | `ECHO` | R2.2, U1.31 |
| R1 | 2 | B | `Net-(R1-B)` | U6.3 |
| R2 | 1 | A | `GND` | bus `GND` |
| R2 | 2 | B | `ECHO` | R1.1, U1.31 |
| LED1 | 1 | R | `Net-(LED1-R)` | R3.1 |
| LED1 | 2 | G | `Net-(LED1-G)` | R4.1 |
| LED1 | 3 | B | `Net-(LED1-B)` | R5.1 |
| LED1 | 4 | COM | `5V` | bus `5V` |
| R3 | 1 | A | `Net-(LED1-R)` | LED1.1 |
| R3 | 2 | B | `Net-(Q1-C)` | Q1.3 |
| R4 | 1 | A | `Net-(LED1-G)` | LED1.2 |
| R4 | 2 | B | `Net-(Q2-C)` | Q2.3 |
| R5 | 1 | A | `Net-(LED1-B)` | LED1.3 |
| R5 | 2 | B | `Net-(Q3-C)` | Q3.3 |
| Q1 | 1 | E | `GND` | bus `GND` |
| Q1 | 2 | B | `Net-(Q1-B)` | R6.1 |
| Q1 | 3 | C | `Net-(Q1-C)` | R3.2 |
| Q2 | 1 | E | `GND` | bus `GND` |
| Q2 | 2 | B | `Net-(Q2-B)` | R7.1 |
| Q2 | 3 | C | `Net-(Q2-C)` | R4.2 |
| Q3 | 1 | E | `GND` | bus `GND` |
| Q3 | 2 | B | `Net-(Q3-B)` | R8.1 |
| Q3 | 3 | C | `Net-(Q3-C)` | R5.2 |
| R6 | 1 | A | `Net-(Q1-B)` | Q1.2 |
| R6 | 2 | B | `LED_R` | U1.39 |
| R7 | 1 | A | `Net-(Q2-B)` | Q2.2 |
| R7 | 2 | B | `LED_G` | U1.40 |
| R8 | 1 | A | `Net-(Q3-B)` | Q3.2 |
| R8 | 2 | B | `LED_B` | U1.27 |
| B1 | 1 | A | `BTN` | U1.13 |
| B1 | 2 | B | `GND` | bus `GND` |

### Redes que salen de la hoja

- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `BTN` → hoja 02, 06.
- `ECHO` → hoja 02, 06.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `LED_B` → hoja 02, 06.
- `LED_G` → hoja 02, 06.
- `LED_R` → hoja 02, 06.
- `TRIG` → hoja 02, 06.

---

## Hoja 07 — RF receptor

**Recorrido:** `U9` (receptor 433) trabaja a `5V`; su `DATA` es `RF_DATA` y entra en `U7.DIN`. El HT12D compara la dirección: `A0`–`A7` a `GND` (dirección 0, igual que el mando). `R17` (51 kΩ) entre `OSC1` y `OSC2` fija su ritmo.

**Niveles:** las salidas del HT12D son de 5 V. `D8`–`D11` entran en `U12.A1`–`A4`; `VT` entra en `U12.A5`. El CD4050 se alimenta a `3V3` y devuelve las cinco señales a 3,3 V: `1Y`–`4Y` son `RF_D8`–`RF_D11` y `5Y` es `RF`. `A6` a `GND`; `6Y` y los `NC` al aire.

**Desacoplos:** `C5` (100 nF) en `5V`; `C7` (100 nF) en `3V3`. **Antena:** el receptor superregenerativo no trae pad; el emisor sí (17,3 cm).

**`DATA2`:** el receptor tiene dos pines `DATA` unidos por dentro; el segundo (`U9.3`) queda con aspa.

**Símbolo:** el `HT12D` se dejó con la fila derecha en orden lógico `10→18`; el DIP real es `18→10`. Guíate por el número de pin.

### Pines

| Ref | Pin | Nombre | Red | Va a |
|---|---|---|---|---|
| U9 | 1 | VCC | `5V` | bus `5V` |
| U9 | 2 | DATA | `RF_DATA` | U7.14 |
| U9 | 3 | DATA2 | `unconnected-(U9-DATA2-Pad3)` | — |
| U9 | 4 | GND | `GND` | bus `GND` |
| U7 | 1 | A0 | `GND` | bus `GND` |
| U7 | 2 | A1 | `GND` | bus `GND` |
| U7 | 3 | A2 | `GND` | bus `GND` |
| U7 | 4 | A3 | `GND` | bus `GND` |
| U7 | 5 | A4 | `GND` | bus `GND` |
| U7 | 6 | A5 | `GND` | bus `GND` |
| U7 | 7 | A6 | `GND` | bus `GND` |
| U7 | 8 | A7 | `GND` | bus `GND` |
| U7 | 9 | VSS | `GND` | bus `GND` |
| U7 | 10 | D8 | `Net-(U12-A1)` | U12.3 |
| U7 | 11 | D9 | `Net-(U12-A2)` | U12.5 |
| U7 | 12 | D10 | `Net-(U12-A3)` | U12.7 |
| U7 | 13 | D11 | `Net-(U12-A4)` | U12.9 |
| U7 | 14 | DIN | `RF_DATA` | U9.2 |
| U7 | 15 | OSC1 | `Net-(R17-A)` | R17.1 |
| U7 | 16 | OSC2 | `Net-(R17-B)` | R17.2 |
| U7 | 17 | VT | `Net-(U12-A5)` | U12.11 |
| U7 | 18 | VDD | `5V` | bus `5V` |
| U12 | 1 | VCC | `3V3` | bus `3V3` |
| U12 | 2 | 1Y | `RF_D8` | U1.28 |
| U12 | 3 | A1 | `Net-(U12-A1)` | U7.10 |
| U12 | 4 | 2Y | `RF_D9` | U1.29 |
| U12 | 5 | A2 | `Net-(U12-A2)` | U7.11 |
| U12 | 6 | 3Y | `RF_D10` | U1.38 |
| U12 | 7 | A3 | `Net-(U12-A3)` | U7.12 |
| U12 | 8 | VSS | `GND` | bus `GND` |
| U12 | 9 | A4 | `Net-(U12-A4)` | U7.13 |
| U12 | 10 | 4Y | `RF_D11` | U1.32 |
| U12 | 11 | A5 | `Net-(U12-A5)` | U7.17 |
| U12 | 12 | 5Y | `RF` | U1.30 |
| U12 | 13 | NC | `unconnected-(U12-NC-Pad13)` | — |
| U12 | 14 | A6 | `GND` | bus `GND` |
| U12 | 15 | 6Y | `unconnected-(U12-6Y-Pad15)` | — |
| U12 | 16 | NC | `unconnected-(U12-NC-Pad16)` | — |
| R17 | 1 | A | `Net-(R17-A)` | U7.15 |
| R17 | 2 | B | `Net-(R17-B)` | U7.16 |
| C5 | 1 | A | `5V` | bus `5V` |
| C5 | 2 | B | `GND` | bus `GND` |
| C7 | 1 | A | `3V3` | bus `3V3` |
| C7 | 2 | B | `GND` | bus `GND` |

### Redes que salen de la hoja

- `3V3` → hoja 02, 03, 04, 07.
- `5V` → hoja 01, 02, 03, 05, 06, 07.
- `GND` → hoja 01, 02, 03, 04, 05, 06, 07.
- `RF` → hoja 02, 07.
- `RF_D8` → hoja 02, 07.
- `RF_D9` → hoja 02, 07.
- `RF_D10` → hoja 02, 07.
- `RF_D11` → hoja 02, 07.

---

## Hoja 08 — RF emisor (mando)

**Recorrido:** `BT2.P+` → `SW2` → **`VBTX`**; `BT2.P-` → **`GND_TX`**. El HT12E `U8` se alimenta entre `VBTX` y `GND_TX`; sus direcciones `A0`–`A7` a `GND_TX` (dirección 0).

**Bits:** `R11`–`R14` (100 kΩ) suben `AD8`–`AD11` a `VBTX`. Cada pulsador (`B2`–`B5`) baja su bit a `GND_TX`. Los diodos `D1`–`D4` llevan el bit bajo a `TE` (ánodo en `TE`, cátodo en el bit); `R15` (10 kΩ) mantiene `TE` alto. `B6` va directo de `TE` a `GND_TX`: transmite con los cuatro bits en 1 («escuchar»).

**Radio:** `U8.OSC1/OSC2` con `R16` (1,1 MΩ); `U8.DOUT` es `RF_TX` y entra en `U10.DATA`. `U10.VCC` a `VBTX`, `GND` a `GND_TX`. **Antena:** alambre recto de 17,3 cm en el pad `ANT` (pin 4, marcado no-connect porque no es una red).

**BT2:** es un portapilas de 3×AA; el símbolo trae `C+`/`C-` pero el portapilas no, así que esos dos pines quedan con aspa.

**Símbolo:** el `HT12E` está dibujado con la fila derecha en el orden físico del DIP: `18 VDD` arriba, `17 DOUT`, `16 OSC1`, `15 OSC2`, `14 TE`, `13 AD11`, `12 AD10`, `11 AD9` y `10 AD8` abajo.

### Pines

| Ref | Pin | Nombre | Red                                               | Va a                                 |
| --- | --- | ------ | ------------------------------------------------- | ------------------------------------ |
| U8  | 1   | A0     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 2   | A1     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 3   | A2     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 4   | A3     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 5   | A4     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 6   | A5     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 7   | A6     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 8   | A7     | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 9   | VSS    | `GND_TX`                                          | bus `GND_TX`                         |
| U8  | 10  | AD8    | `AD8`                                             | B2.1, D1.2, R11.2                    |
| U8  | 11  | AD9    | `AD9`                                             | B3.1, D2.2, R12.2                    |
| U8  | 12  | AD10   | `AD10`                                            | B4.1, D3.2, R13.2                    |
| U8  | 13  | AD11   | `AD11`                                            | B5.1, D4.2, R14.2                    |
| U8  | 14  | TE     | `TE`                                              | B6.1, D1.1, D2.1, D3.1, D4.1, R15.1  |
| U8  | 15  | OSC2   | `Net-(R16-A)`                                     | R16.1                                |
| U8  | 16  | OSC1   | `Net-(R16-B)`                                     | R16.2                                |
| U8  | 17  | DOUT   | `RF_TX`                                           | U10.1                                |
| U8  | 18  | VDD    | `VBTX`                                            | bus `VBTX`                           |
| R11 | 1   | A      | `VBTX`                                            | bus `VBTX`                           |
| R11 | 2   | B      | `AD8`                                             | B2.1, D1.2, U8.10                    |
| R12 | 1   | A      | `VBTX`                                            | bus `VBTX`                           |
| R12 | 2   | B      | `AD9`                                             | B3.1, D2.2, U8.11                    |
| R13 | 1   | A      | `VBTX`                                            | bus `VBTX`                           |
| R13 | 2   | B      | `AD10`                                            | B4.1, D3.2, U8.12                    |
| R14 | 1   | A      | `VBTX`                                            | bus `VBTX`                           |
| R14 | 2   | B      | `AD11`                                            | B5.1, D4.2, U8.13                    |
| R15 | 1   | A      | `TE`                                              | B6.1, D1.1, D2.1, D3.1, D4.1, U8.14  |
| R15 | 2   | B      | `VBTX`                                            | bus `VBTX`                           |
| R16 | 1   | A      | `Net-(R16-A)`                                     | U8.15                                |
| R16 | 2   | B      | `Net-(R16-B)`                                     | U8.16                                |
| D1  | 1   | A      | `TE`                                              | B6.1, D2.1, D3.1, D4.1, R15.1, U8.14 |
| D1  | 2   | K      | `AD8`                                             | B2.1, R11.2, U8.10                   |
| D2  | 1   | A      | `TE`                                              | B6.1, D1.1, D3.1, D4.1, R15.1, U8.14 |
| D2  | 2   | K      | `AD9`                                             | B3.1, R12.2, U8.11                   |
| D3  | 1   | A      | `TE`                                              | B6.1, D1.1, D2.1, D4.1, R15.1, U8.14 |
| D3  | 2   | K      | `AD10`                                            | B4.1, R13.2, U8.12                   |
| D4  | 1   | A      | `TE`                                              | B6.1, D1.1, D2.1, D3.1, R15.1, U8.14 |
| D4  | 2   | K      | `AD11`                                            | B5.1, R14.2, U8.13                   |
| B2  | 1   | A      | `AD8`                                             | D1.2, R11.2, U8.10                   |
| B2  | 2   | B      | `GND_TX`                                          | bus `GND_TX`                         |
| B3  | 1   | A      | `AD9`                                             | D2.2, R12.2, U8.11                   |
| B3  | 2   | B      | `GND_TX`                                          | bus `GND_TX`                         |
| B4  | 1   | A      | `AD10`                                            | D3.2, R13.2, U8.12                   |
| B4  | 2   | B      | `GND_TX`                                          | bus `GND_TX`                         |
| B5  | 1   | A      | `AD11`                                            | D4.2, R14.2, U8.13                   |
| B5  | 2   | B      | `GND_TX`                                          | bus `GND_TX`                         |
| B6  | 1   | A      | `TE`                                              | D1.1, D2.1, D3.1, D4.1, R15.1, U8.14 |
| B6  | 2   | B      | `GND_TX`                                          | bus `GND_TX`                         |
| BT2 | 1   | P+     | `Net-(BT2-P+)`                                    | SW2.1                                |
| BT2 | 2   | P-     | `GND_TX`                                          | bus `GND_TX`                         |
| BT2 | 3   | C+     | `unconnected-(BT2-C+-Pad3)`                       | —                                    |
| BT2 | 4   | C-     | `unconnected-(BT2-C--Pad4)`                       | —                                    |
| SW2 | 1   | A      | `Net-(BT2-P+)`                                    | BT2.1                                |
| SW2 | 2   | B      | `VBTX`                                            | bus `VBTX`                           |
| U10 | 1   | DATA   | `RF_TX`                                           | U8.17                                |
| U10 | 2   | VCC    | `VBTX`                                            | bus `VBTX`                           |
| U10 | 3   | GND    | `GND_TX`                                          | bus `GND_TX`                         |
| U10 | 4   | ANT    | `unconnected-(U1![[08_rf_emisor.svg]]0-ANT-Pad4)` | —                                    |

---

## Conectores

### J1 — jack de carga 8,4 V

| Pin | Nombre | Red | Va a |
|---|---|---|---|
| 1 | TIP | `Net-(BT1-C+)` | `BT1.C+` (positivo de carga del BMS) |
| 2 | SLEEVE | `Net-(BT1-C-)` | `BT1.C-` (negativo de carga) |

### J2 — conector del cuello 2×6

| J2 | Red | U4 | Función |
|---|---|---|---|
| 1 (T1) | `3V3` | 1 VCC | Alimentación de la pantalla |
| 2 (T2) | `GND` | 2 GND | Masa |
| 3 (T3) | `TFT_CS` | 3 CS | Chip select |
| 4 (T4) | `TFT_RST` | 4 RESET | Reset |
| 5 (T5) | `TFT_DC` | 5 DC | Dato/comando |
| 6 (T6) | `TFT_MOSI` | 6 SDI | Datos SPI |
| 7 (T7) | `TFT_SCK` | 7 SCK | Reloj SPI |
| 8 (T8) | `3V3` | 8 LED | Luz de fondo |
| 9 (T9) | `SDO_SIN_USO` | 9 SDO | Vuelta, no se usa en el ESP32 |
| 10 | `GND` | — | Masa de refuerzo |
| 11 | `3V3` | — | Alimentación de refuerzo |
| 12 | — | — | Reserva |

---

## Matriz de redes

Los rieles primero; después las redes de señal y las locales.

| Red | Nodos |
|---|---|
| GND | B1.2, BT1.2, C1.2, C2.2, C3.2, C4.2, C5.2, C6.2, C7.2, J2.10, J2.2, Q1.1, Q2.1, Q3.1, R2.1, U1.22, U1.23, U1.43, U1.44, U11.2, U11.4, U12.14, U12.8, U2.1, U2.6, U3.2, U4.2, U5.8, U6.4, U7.1, U7.2, U7.3, U7.4, U7.5, U7.6, U7.7, U7.8, U7.9, U9.4 |
| 5V | C2.1, C3.1, C4.1, C5.1, LED1.4, U1.21, U11.3, U3.1, U3.3, U5.9, U6.1, U7.18, U9.1 |
| 3V3 | C6.1, C7.1, J2.1, J2.11, J2.8, U1.1, U1.2, U12.1, U2.5, U4.1, U4.8 |
| VBAT | C1.1, SW1.2, U11.1, U5.7 |
| GND_TX | B2.2, B3.2, B4.2, B5.2, B6.2, BT2.2, U10.3, U8.1, U8.2, U8.3, U8.4, U8.5, U8.6, U8.7, U8.8, U8.9 |
| VBTX | R11.1, R12.1, R13.1, R14.1, R15.2, SW2.2, U10.2, U8.18 |

| Red | Nodos |
|---|---|
| `AD8` | B2.1, D1.2, R11.2, U8.10 |
| `AD9` | B3.1, D2.2, R12.2, U8.11 |
| `AD10` | B4.1, D3.2, R13.2, U8.12 |
| `AD11` | B5.1, D4.2, R14.2, U8.13 |
| `AMP_DIN` | U1.7, U3.5 |
| `BCLK` | U1.4, U2.3, U3.6 |
| `BTN` | B1.1, U1.13 |
| `ECHO` | R1.1, R2.2, U1.31 |
| `ENA` | U1.19, U5.1 |
| `ENB` | U1.20, U5.6 |
| `IN1` | U1.15, U5.2 |
| `IN2` | U1.16, U5.3 |
| `IN3` | U1.17, U5.4 |
| `IN4` | U1.18, U5.5 |
| `LED_B` | R8.2, U1.27 |
| `LED_G` | R7.2, U1.40 |
| `LED_R` | R6.2, U1.39 |
| `LRC` | U1.5, U2.2, U3.7 |
| `MIC_SD` | U1.6, U2.4 |
| `Net-(BT1-C+)` | BT1.3, J1.1 |
| `Net-(BT1-C-)` | BT1.4, J1.2 |
| `Net-(BT1-P+)` | BT1.1, F1.1 |
| `Net-(BT2-P+)` | BT2.1, SW2.1 |
| `Net-(F1-B)` | F1.2, SW1.1 |
| `Net-(LED1-B)` | LED1.3, R5.1 |
| `Net-(LED1-G)` | LED1.2, R4.1 |
| `Net-(LED1-R)` | LED1.1, R3.1 |
| `Net-(LS1-N)` | LS1.2, U3.9 |
| `Net-(LS1-P)` | LS1.1, U3.8 |
| `Net-(M1-A)` | M1.1, U5.10 |
| `Net-(M1-B)` | M1.2, U5.11 |
| `Net-(M2-A)` | M2.1, U5.12 |
| `Net-(M2-B)` | M2.2, U5.13 |
| `Net-(Q1-B)` | Q1.2, R6.1 |
| `Net-(Q1-C)` | Q1.3, R3.2 |
| `Net-(Q2-B)` | Q2.2, R7.1 |
| `Net-(Q2-C)` | Q2.3, R4.2 |
| `Net-(Q3-B)` | Q3.2, R8.1 |
| `Net-(Q3-C)` | Q3.3, R5.2 |
| `Net-(R1-B)` | R1.2, U6.3 |
| `Net-(R16-A)` | R16.1, U8.15 |
| `Net-(R16-B)` | R16.2, U8.16 |
| `Net-(R17-A)` | R17.1, U7.15 |
| `Net-(R17-B)` | R17.2, U7.16 |
| `Net-(U12-A1)` | U12.3, U7.10 |
| `Net-(U12-A2)` | U12.5, U7.11 |
| `Net-(U12-A3)` | U12.7, U7.12 |
| `Net-(U12-A4)` | U12.9, U7.13 |
| `Net-(U12-A5)` | U12.11, U7.17 |
| `RF` | U1.30, U12.12 |
| `RF_D8` | U1.28, U12.2 |
| `RF_D9` | U1.29, U12.4 |
| `RF_D10` | U1.38, U12.6 |
| `RF_D11` | U1.32, U12.10 |
| `RF_DATA` | U7.14, U9.2 |
| `RF_TX` | U10.1, U8.17 |
| `SDO_SIN_USO` | J2.9, U4.9 |
| `TE` | B6.1, D1.1, D2.1, D3.1, D4.1, R15.1, U8.14 |
| `TFT_CS` | J2.3, U1.10, U4.3 |
| `TFT_DC` | J2.5, U1.11, U4.5 |
| `TFT_MOSI` | J2.6, U1.9, U4.6 |
| `TFT_RST` | J2.4, U1.12, U4.4 |
| `TFT_SCK` | J2.7, U1.8, U4.7 |
| `TRIG` | U1.26, U6.2 |

### Pines sin conectar

| Pin | Red |
|---|---|
| BT2.3 | `unconnected-(BT2-C+-Pad3)` |
| BT2.4 | `unconnected-(BT2-C--Pad4)` |
| J2.12 | `unconnected-(J2-RESERVA-Pad12)` |
| U1.36 | `unconnected-(U1-IO0-Pad36)` |
| U1.42 | `unconnected-(U1-IO19-Pad42)` |
| U1.41 | `unconnected-(U1-IO20-Pad41)` |
| U1.35 | `unconnected-(U1-IO35-Pad35)` |
| U1.34 | `unconnected-(U1-IO36-Pad34)` |
| U1.33 | `unconnected-(U1-IO37-Pad33)` |
| U1.37 | `unconnected-(U1-IO45-Pad37)` |
| U1.14 | `unconnected-(U1-IO46-Pad14)` |
| U1.3 | `unconnected-(U1-RST-Pad3)` |
| U1.25 | `unconnected-(U1-RX-Pad25)` |
| U1.24 | `unconnected-(U1-TX-Pad24)` |
| U3.4 | `unconnected-(U3-GAIN-Pad4)` |
| U9.3 | `unconnected-(U9-DATA2-Pad3)` |
| U10.4 | `unconnected-(U10-ANT-Pad4)` |
| U12.15 | `unconnected-(U12-6Y-Pad15)` |
| U12.13 | `unconnected-(U12-NC-Pad13)` |
| U12.16 | `unconnected-(U12-NC-Pad16)` |

---

## Reglas que se ven en el cableado

1. **Dos ramas:** los motores comen de `VBAT` por `U5.7`; la lógica, de `5V` por `U11.OUT+`. No se cruzan.
2. **Una masa:** todo lo del robot vuelve a `GND`; el mando tiene su propia `GND_TX`, aislada.
3. **El altavoz** solo entre `SPK+` y `SPK-`.
4. **`ECHO` es la única señal de 5 V que entra al ESP32**, y lo hace por el divisor 1 k/2 k. Las del RF pasan por el CD4050.
5. **El L298N pierde los tres jumpers** (5 V, ENA y ENB).
6. **El mando no transmite si no aprietas:** `TE` solo baja por los diodos o por B6.
