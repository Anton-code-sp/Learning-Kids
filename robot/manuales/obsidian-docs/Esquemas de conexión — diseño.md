# Diseño — esquemas de conexión del robot Learning Kids (KiCad)

> **Estado:** propuesta para aprobación · 22 de noviembre de 2026
> **Qué produce:** un proyecto KiCad 10 con los esquemas eléctricos del robot, exportado a PDF/SVG/PNG para la bóveda.
> **Base:** [[Guía de ensamble y distribución]] §6 (cableado) y §7 (mapa de pines) · [[Lista de componentes]]
> **Modelo 3D de referencia:** `../../mecanica/Armado_Robot_v3_esqueleto.FCStd`

---

## 1. Para qué sirve

Dos usos, y el diseño tiene que servir a los dos a la vez:

| Uso | Qué necesita del esquema |
|---|---|
| **Armar en la mesa** | Saber qué jumper va de qué pin a qué pin, con el orden físico real de cada módulo y el número de GPIO impreso en la placa. Se sigue con el dedo sobre la protoboard. |
| **Expediente técnico** | Un esquema eléctrico correcto: redes con nombre, ERC limpio, PDF que se pueda imprimir y archivar, y un lugar donde estén escritas las decisiones y las advertencias. |

**No es** un diseño de PCB: la placa sigue siendo la protoboard de 400 puntos. Tampoco incluye firmware, ni el modelo 3D, ni los planos de las piezas impresas.

## 2. Decisiones tomadas

| # | Decisión | Quién |
|---|---|---|
| 1 | Herramienta **KiCad 10**, proyecto en `../../electronica/` | Constructor |
| 2 | Sin PCB: solo esquemático, sin huellas ni ruteo | Constructor |
| 3 | Una hoja raíz con diagrama de bloques y **8 hojas hijas** por subsistema | Constructor |
| 4 | Las redes llevan **los mismos nombres que las etiquetas del cable** del §6 (`SCK`, `WS`, `SD`, `BCLK`, `LRC`, `DIN`, `IN1`…`IN4`, `ENA`, `ENB`, `TRIG`, `ECHO`, `RF`, `5V`, `GND`) | Constructor |
| 5 | **Símbolos propios** en una librería `learning-kids`, con el orden físico del header de cada módulo. La numeración coincide con la serigrafía salvo el ESP32 (usa J1/J3 y el nombre del GPIO) y el S8050 (hay que guiarse por E/B/C) | Constructor |
| 6 | **Mapa de pines corregido** (§5): `TRIG` sale de GPIO 1 y el azul del escudo de GPIO 2; 38 y 48 se usan para los bits RF y se acepta que el LED RGB de la placa parpadee | Constructor |
| 7 | Alimentación: **pack 2S con BMS y jack de carga** | Persona |
| 8 | Dos ramas: motores a `VBAT` por el L298N, lógica a `5V` por el LM2596, masa en estrella en el **P− del BMS** | Guía §6 |
| 9 | **Al L298N se le quitan los dos jumpers**: el de 5 V (para que su lógica venga del LM2596) y los de `ENA`/`ENB` (para que no inyecten 5 V en GPIO 13 y 14) | Constructor |
| 10 | Solo `ECHO` entra por divisor (**1 k/2 k**). El bloque de RF va a **5 V** y sus cinco señales (`D8`–`D11` y `VT`) pasan por el **CD4050** a 3,3 V | Constructor |
| 11 | El TFT se alimenta de `3V3` (VCC y LED); si sale tenue o en blanco, se mueve a `5V` | Constructor |
| 12 | El LED RGB del escudo se dibuja con **ánodo común**: el común va a 5 V y cada dado baja por su resistencia hasta el colector de su NPN | Constructor |
| 13 | **Mando de 5 botones** con los 4 bits del HT12E: cuatro direcciones y uno de «escuchar» que no toca ningún bit. «Detener» es la liberación del botón; «saludar» queda por voz | Persona |
| 14 | El LED RGB enciende desde el bus de **5 V conmutado por 3 transistores NPN**, no desde el GPIO | Persona |
| 15 | El botón de respaldo va en **GPIO 3** con el pull-up interno, separado del RF | Constructor |

**Por qué el mapa de pines cambia.** La placa N16R8 lleva un LED RGB propio; según la variante cuelga de GPIO 38 o de GPIO 48. La guía original usaba 38 para `TRIG` y 48 para el azul del escudo. El mapa final mueve `TRIG` a GPIO 1 y el azul a GPIO 2, pero **usa 38 y 48 para `RF_D11` y `RF_D10`**. Se decidió **aceptar** el conflicto: la entrada del WS2812 es de alta impedancia y no impide leer los bits, aunque el LED de la placa puede parpadear con la RF. Si molesta, se desuelda el LED o se mueven esos dos bits a 43/44 (UART libre si no se usa la consola serie).

**Por qué se quitan los jumpers del L298N.** Con el jumper de 5 V puesto, el LM78M05 del módulo fabrica su propia lógica desde `VBAT`. Con el pack a media carga (6,4 V) esa salida cae a ~4,4 V, por debajo del mínimo de 4,5 V del L298N: el driver empieza a comportarse de forma errática justo cuando la batería baja. Alimentando el borne `5V` desde el bus del LM2596, la lógica queda estable hasta el corte del BMS. Los jumpers de `ENA`/`ENB` traen el módulo conectado a 5 V de fábrica: si se quedan puestos, empujan 5 V contra GPIO 13 y 14.

**Por qué el LED lleva transistores.** Los dados azul y verde de un LED RGB de 4 patas tienen una caída de 2,8–3,4 V. Alimentados desde 3,3 V casi no conducen: el escudo se vería rojo y nada más. Con el común a `5V`, tres NPN en corte-saturación y 150 Ω, cada color queda en 8–12 mA y el GPIO solo entrega la corriente de base (≈3 mA).

**Por qué el bloque de RF va a 5 V y pasa por el CD4050.** El HT12D entrega sus salidas al nivel de su alimentación. A 5 V daría 5 V en cuatro GPIO del ESP32-S3, que no tolera más de 3,6 V. El CD4050B se alimenta a 3,3 V y baja las cinco señales (`D8`–`D11` y `VT`) sin divisores; sus entradas admiten más que VDD, así que no hacen falta resistencias serie. El receptor 433 queda a 5 V, con mejor sensibilidad, y la antena de 17 cm se mide en la prueba M0.

## 3. Arquitectura eléctrica

```
Pack 2S 7,4 V ── BMS ── fusible 3 A ── interruptor KCD1 ──┬── VBAT ── L298N +12V
   (P+ / P−)                                              │
   jack carga 8,4 V ── a C+/C− o a P+/P−                  └── LM2596 IN ── OUT 5 V ── bus 5 V
                                                                                          │
                          ┌───────────────────────────────────────────────────────────────┤
                          │            │             │            │             │        │
                        ESP32       MAX98357A     HC-SR04      HT12D        RF receptor   LED RGB (vía NPN)
                        5V pin           Vin          VCC        VDD             VCC

ESP32 3V3 ── INMP441 VDD · TFT VCC · TFT LED
Estrella de masa: P− del BMS ← GND del LM2596, GND del L298N y el bus GND de la protoboard
```

**Reglas que el esquema debe hacer visibles:**

1. `VBAT` y `5V` son redes distintas y solo se juntan dentro del L298N, en su etapa de potencia, nunca en la lógica.
2. El altavoz solo existe entre `SPK+` y `SPK−`.
3. `ECHO` es la única señal de 5 V que entra al ESP32, y lo hace por divisor. `VT` y los cuatro bits del mando entran por el **CD4050**, que los baja a 3,3 V.
4. El L298N cae ~2 V por puente: a los motores les llegan ~5,4 V de los 7,4 V. Es deseable, no un defecto.
5. La masa de motores y la de lógica se encuentran **solo** en el P− del BMS. El retorno de los motores no corre por el bus de lógica.
6. Con el pack conectado y el interruptor en ON, no se conecta el USB-C de alimentación.

> [!warning] El LM2596 no regula cerca del corte
> Es un reductor puro: con 5 V a la salida necesita unos 1,5 V de margen, así que deja de regular alrededor de **6,6 V** de entrada. Con un 2S eso deja fuera el último tramo de la descarga. Se mantiene el módulo por ahora y se compensa con dos cosas: el BMS corta a **6,6 V** (el firmware no mide `VBAT`: no hay divisor en el esquema), y los condensadores de 470 µF absorben el golpe de los motores. Si más adelante se quiere usar todo el pack, hay que cambiarlo por un **buck-boost de 5 V**. La tensión real que verán los motores, con la caída del L298N, es de unos 5,4 V.

## 4. Estructura del proyecto

```
../../electronica/
├── robot_learning_kids.kicad_pro
├── robot_learning_kids.kicad_sch        hoja raíz: bloques + índice
├── 01_alimentacion.kicad_sch
├── 02_esp32.kicad_sch
├── 03_audio.kicad_sch
├── 04_pantalla.kicad_sch
├── 05_motores.kicad_sch
├── 06_sensores.kicad_sch
├── 07_rf_receptor.kicad_sch
├── 08_rf_emisor.kicad_sch
└── learning-kids.kicad_sym              símbolos propios
```

| Hoja | Contenido | Sirve para |
|---|---|---|
| `00` raíz | Diagrama de bloques con las 8 hojas, las dos ramas de tensión y el índice de redes | Explicar el robot de un vistazo |
| `01` alimentación | Pack 2S + BMS, jack de carga, fusible, interruptor, LM2596, buses `VBAT` / `5V` / `3V3`, condensadores y la estrella de masa | Entender de dónde sale cada tensión |
| `02` ESP32 | La placa completa: 44 pines en dos filas con su número físico y su etiqueta de GPIO, y una etiqueta global en cada pin usado | Encontrar el pin en la placa |
| `03` audio | INMP441 y MAX98357A compartiendo `BCLK`/`LRC`, altavoz en la bornera | Conectar el audio |
| `04` pantalla | TFT de 9 pines, el conector de 12 del cuello y el cable | Conectar la pantalla |
| `05` motores | L298N, `ENA/IN1–IN4/ENB`, `OUT1–OUT4` y los dos motores | Conectar la tracción |
| `06` sensores | HC-SR04 con su divisor, LED RGB con sus 3 transistores y botón de respaldo | Conectar lo que va al frente |
| `07` RF receptor | Receptor 433, HT12D, oscilador, dirección, `VT` y los 4 bits por el CD4050 | Armar el receptor |
| `08` RF emisor | HT12E, oscilador, 4 botones con sus diodos, pila y FS1000A | Armar el mando |

## 5. Mapa de pines definitivo

Con la posición física en la placa: `J1` es la fila de la izquierda (la de `3V3`, `3V3`, `RST`) y `J3` la de la derecha (la de `TX`, `RX`), contando **desde el extremo del módulo**, con los USB-C hacia abajo.

| Función | Red | GPIO | Pin físico | Va a |
|---|---|---|---|---|
| Reloj I²S | `BCLK` | 4 | J1-4 | INMP441 `SCK` · MAX98357A `BCLK` |
| Selector I²S | `LRC` | 5 | J1-5 | INMP441 `WS` · MAX98357A `LRC` |
| Datos del micrófono | `MIC_SD` | 6 | J1-6 | INMP441 `SD` |
| Datos al amplificador | `AMP_DIN` | 7 | J1-7 | MAX98357A `DIN` |
| Pantalla reloj | `TFT_SCK` | 15 | J1-8 | TFT 7 `SCK` |
| Pantalla datos | `TFT_MOSI` | 16 | J1-9 | TFT 6 `SDI` |
| Pantalla chip select | `TFT_CS` | 17 | J1-10 | TFT 3 `CS` |
| Pantalla data/command | `TFT_DC` | 18 | J1-11 | TFT 5 `DC` |
| Pantalla reset | `TFT_RST` | 8 | J1-12 | TFT 4 `RESET` |
| Motor 1 | `IN1` | 9 | J1-15 | L298N `IN1` |
| Motor 2 | `IN2` | 10 | J1-16 | L298N `IN2` |
| Motor 3 | `IN3` | 11 | J1-17 | L298N `IN3` |
| Motor 4 | `IN4` | 12 | J1-18 | L298N `IN4` |
| PWM izquierda | `ENA` | 13 | J1-19 | L298N `ENA` |
| PWM derecha | `ENB` | 14 | J1-20 | L298N `ENB` |
| Alimentación | `5V` | — | J1-21 | Bus `5V` |
| Masa | `GND` | — | J1-22 | Estrella de masa |
| Sensor de distancia | `TRIG` | 1 | J3-4 | HC-SR04 `TRIG` |
| LED azul | `LED_B` | 2 | J3-5 | R 1 k → base Q3 |
| Bit 0 del mando | `RF_D8` | 42 | J3-6 | CD4050 2 ← HT12D 10 `D8` |
| Bit 1 del mando | `RF_D9` | 41 | J3-7 | CD4050 4 ← HT12D 11 `D9` |
| Mando válido | `RF` | 40 | J3-8 | CD4050 12 ← HT12D 17 `VT` |
| Eco del sensor | `ECHO` | 39 | J3-9 | Divisor 1 k/2 k ← HC-SR04 `ECHO` |
| LED rojo | `LED_R` | 47 | J3-17 | R 1 k → base Q1 |
| LED verde | `LED_G` | 21 | J3-18 | R 1 k → base Q2 |
| Bit 2 del mando | `RF_D10` | 48 | J3-16 | CD4050 6 ← HT12D 12 `D10` |
| Bit 3 del mando | `RF_D11` | 38 | J3-10 | CD4050 10 ← HT12D 13 `D11` |
| Botón de respaldo | `BTN` | 3 | J1-13 | Botón a `GND`, pull-up interno |

**Pines delicados:** GPIO 38 (J3-10) y 48 (J3-16) se usan para `RF_D11` y `RF_D10` y comparten línea con el LED RGB de la placa. **Se acepta** que el LED parpadee; si molesta, desoldarlo o mover los bits a 43/44. Reservados: 19 y 20 (USB), 35, 36 y 37 (PSRAM), 0 (BOOT).

> [!warning] GPIO 3 es pin de arranque
> El botón de respaldo vive en GPIO 3, que selecciona la fuente de JTAG. Con el pull-up interno, suelto queda alto y no estorba; apretado durante el arranque puede cambiar el modo de depuración. Se documenta: **no apretar el botón de respaldo al encender ni al programar**.

> [!note] El botón de respaldo va aparte
> Va entre GPIO 3 y GND, con el pull-up interno de la placa. No comparte pin con el RF: así el botón no reproduce la última orden recibida y el firmware distingue «avanzar» de «tengo una trama válida».

## 6. Conexión de cada módulo

Las etiquetas de esta tabla son las que se imprimen en la hoja y las que se pegan en el cable.

| Módulo | Pin 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| **INMP441** | `L/R`→GND | `WS`→`LRC` | `SCK`→`BCLK` | `SD`→`MIC_SD` | `VDD`→`3V3` | `GND`→GND | | | |
| **MAX98357A** | `Vin`→`5V` | `GND`→GND | `SD`→ver nota | `GAIN`→— | `DIN`→`AMP_DIN` | `BCLK`→`BCLK` | `LRC`→`LRC` | `SPK+`→altavoz | `SPK−`→altavoz |
| **TFT ST7796S** | `VCC`→`3V3` | `GND`→GND | `CS`→`TFT_CS` | `RESET`→`TFT_RST` | `DC`→`TFT_DC` | `SDI`→`TFT_MOSI` | `SCK`→`TFT_SCK` | `LED`→`3V3` | `SDO`→— |
| **L298N lógica** (U5A) | `ENA`→`ENA` | `IN1`→`IN1` | `IN2`→`IN2` | `IN3`→`IN3` | `IN4`→`IN4` | `ENB`→`ENB` | | | |
| **L298N potencia** (U5B) | `+12V`→`VBAT` | `GND`→GND | `5V`→`5V` | `OUT1`→M1+ | `OUT2`→M1− | `OUT3`→M2+ | `OUT4`→M2− | | |
| **HC-SR04** | `VCC`→`5V` | `TRIG`→`TRIG` | `ECHO`→divisor 1 k/2 k→`ECHO` | `GND`→GND | | | | | |
| **Receptor RF** | `VCC`→`5V` | `DATA`→`RF_DATA` | `DATA`→— | `GND`→GND | | | | | |
| **HT12D** | 1–8 `A0–A7`→GND | 9 `VSS`→GND | 10–13→CD4050 `A1`–`A4` | 14 `DIN`→`RF_DATA` | 15–16→R 51 k | 17 `VT`→CD4050 `A5` | 18 `VDD`→`5V` | | |
| **CD4050** | 1 `VCC`→`3V3` | 8 `VSS`→GND | 3, 5, 7, 9, 11 → HT12D `D8`–`D11`, `VT` | 2, 4, 6, 10, 12 → `RF_D8`–`RF_D11`, `RF` | 14 `A6`→GND | 13, 15, 16→— | | | |
| **HT12E** | 1–8 `A0–A7`→GND | 9 `VSS`→`GND_TX` | 10–13→botones B2–B5 | 14 `TE`→10 k a `VBTX` y B6 | 15–16→R 1,1 M | 17 `DOUT`→`RF_TX` | 18 `VDD`→`VBTX` | | |

### 6.1 Escudo del LED (hoja 06)

| Nodo | Desde | Hasta |
|---|---|---|
| `LED_R` | GPIO 47 | R 1 k → base Q1 (S8050) |
| `LED_G` | GPIO 21 | R 1 k → base Q2 |
| `LED_B` | GPIO 2 | R 1 k → base Q3 |
| — | emisores Q1–Q3 | `GND` |
| — | común del LED | `5V` |
| — | cátodo `R` del LED | R 150 Ω → colector de Q1 |
| — | cátodo `G` del LED | R 150 Ω → colector de Q2 |
| — | cátodo `B` del LED | R 150 Ω → colector de Q3 |

> El módulo se dibuja de **ánodo común**: el terminal común va a `5V` y cada dado baja por su resistencia hasta el colector de su transistor. Con el GPIO en alto el NPN conduce y el dado enciende. Si el LED que llega resulta ser de cátodo común, no se puede conmutar así: hay que cambiar los tres NPN por PNP y llevar el común a `GND`.

### 6.2 Mando (hoja 08)

| Nodo | Desde | Hasta |
|---|---|---|
| `VBTX` | 3×AA en serie (4,5 V) → interruptor deslizante | HT12E 18 y FS1000A `VCC` |
| — | HT12E 10–13 | R 100 k a `VBTX` **y** pulsador a `GND_TX` |
| `TE` | HT12E 14 | R 10 k a `VBTX` |
| — | cada pulsador | ánodo de 1N4148 a `TE`, cátodo al pin de datos |
| `RF_TX` | HT12E 17 | FS1000A `DATA` |
| — | FS1000A `GND`, HT12E 9 | `GND_TX` (masa propia del mando, no la del robot) |
| — | antena | alambre recto de 17 cm en el pad `ANT` |

**Cómo funciona:** los cuatro bits están en alto por sus resistencias de 100 k. Al apretar un pulsador su bit baja a 0 y, por el diodo, arrastra `TE` a bajo, así que el HT12E **solo transmite mientras se aprieta**. Al soltarlo, `VT` cae y el robot se detiene solo: la parada es la ausencia de señal, no un comando. El firmware lee los bits **activos en bajo**.

| Pulsador | Patrón que llega | Orden |
|---|---|---|
| B2 | solo `D8` en bajo | Avanzar |
| B3 | solo `D9` en bajo | Retroceder |
| B4 | solo `D10` en bajo | Girar izquierda |
| B5 | solo `D11` en bajo | Girar derecha |
| B6 | **los cuatro en alto** | Escuchar |

El quinto pulsador, **B6**, va directo entre `TE` y `GND_TX`, sin tocar ningún bit: al apretarlo el HT12E transmite con `AD8–AD11` en 1111, una combinación que ningún botón de dirección produce. Así se le pide al robot que escuche sin gastar otro GPIO ni otro canal del mando.

### 6.3 Notas impresas junto a los símbolos

- **INMP441:** el pin 1 es `L/R`; si el módulo no responde, revisar la orientación antes de energizar (invertir `VDD`/`GND` lo destruye).
- **MAX98357A:** `GAIN` al aire da 9 dB. `SD` no se deja al aire a ciegas: en la foto del módulo hay una resistencia `501` entre `SD` y `Vin`, que lo pone en ~5 V y selecciona el canal izquierdo; si al probar no hay sonido, se puentea `SD` a `Vin`. Con `SD` por debajo de 0,16 V el amplificador se apaga, y es el fallo más común de este módulo.
- **TFT:** el pin 9 `SDO` no se usa con TFT_eSPI en modo escritura. El conector del cuello es **2×6** (12 pines): 1–9 = `VCC, GND, CS, RST, DC, MOSI, SCK, LED, SDO`, 10 = `GND` de refuerzo, 11 = `3V3` de refuerzo, 12 = reserva.
- **L298N:** sin el jumper de 5 V, el borne `5V` pasa a ser **entrada** de lógica y se alimenta del bus. `+12V` es el nombre comercial: aquí recibe `VBAT` (7,4 V), dentro de su rango de 5–35 V.
- **HC-SR04:** `TRIG` a 3,3 V contra un sensor alimentado a 5 V queda cerca del umbral. Si no dispara en la prueba M0, se alimenta el sensor a `3V3` (con lo que además desaparece el divisor de `ECHO`, porque su salida pasa a ser de 3,3 V).
- **HT12D:** `A0–A7` **todos a GND**, igual que en el emisor; sin eso no decodifica nada. `OSC1–OSC2` con 51 kΩ en el decodificador y **1,1 MΩ en el codificador**: no es el mismo valor y no es opcional, porque el decodificador trabaja a ~50 veces la frecuencia del codificador.

## 7. Material que el esquema añade a la lista

| Componente | Cantidad | Para qué |
|---|---|---|
| Resistencia 1 kΩ | 4 | Divisor de `ECHO` + 3 bases de los NPN |
| Resistencia 2 kΩ | 1 | Divisor de `ECHO` |
| Resistencia 10 kΩ | 1 | Pull-up del `TE` del emisor |
| Resistencia 20 kΩ | 0 | Ya no se usa: el bloque de RF va a 3,3 V |
| Resistencia 51 kΩ | 1 | Oscilador del HT12D |
| Resistencia 1,1 MΩ | 1 | Oscilador del HT12E |
| Resistencia 100 kΩ | 4 | Pull-up a `VBTX` de los 4 bits del encoder |
| Resistencia 150 Ω | 3 | Limitación de los tres dados del LED |
| CD4050 (hex buffer) | 1 | Bajar de 5 V a 3,3 V las cinco señales del HT12D |
| Transistor NPN S8050 | 3 | Conmutar el LED desde 5 V |
| Diodo 1N4148 | 4 | Unir cada pulsador con `TE` |
| Pulsador momentáneo | 5 | Mando: cuatro direcciones y «escuchar» |
| Portapilas 3×AA + interruptor deslizante | 1 | Alimentación del mando |
| Condensador 470 µF / 25 V | 1 | Reserva en `VBAT` contra el arranque de los motores |
| Condensador 470 µF / 10 V | 1 | Reserva en el bus de 5 V |
| Condensador 100 nF | 5 | Desacoplo local: ESP32, MAX98357A, HT12D, CD4050 y LM2596 |
| Jack DC de carga 8,4 V | 1 | Ya previsto en el panel trasero |
| Cargador 2S 8,4 V CC/CV | 1 | Cargar el pack |

**Por qué los condensadores.** Dos motores que arrancan sobre el mismo pack que alimenta un ESP32 y un amplificador de clase D es la receta clásica del reinicio al arrancar y del zumbido en el altavoz. Sin ellos el robot funciona en la mesa y falla al moverse.

## 8. Cómo se verifica

| Comprobación | Criterio |
|---|---|
| ERC de KiCad | 0 errores y 0 avisos. Los pines sin conectar van con `no-connect`. |
| Cada pin usado | Tiene etiqueta global, y esa etiqueta existe también en la otra hoja. |
| Cada red del §6 | Aparece al menos una vez con el mismo nombre. |
| Exportación | PDF A3 y SVG por hoja, y PNG a 200 ppp para el vault. |
| Vista previa | Cada hoja se revisa como imagen antes de darla por buena: los símbolos no se enciman y el texto es legible impreso. |
| Cotejo contra la guía | La tabla §6 de la guía coincide renglón por renglón con lo dibujado, salvo las desviaciones listadas en el §2. |

## 9. Riesgos

| Riesgo | Efecto | Mitigación |
|---|---|---|
| La serigrafía real del TFT o del receptor RF no coincide | Jumper equivocado, pantalla en blanco o RF mudo | Los dos símbolos llevan la nota «orden estándar, confirmar contra la serigrafía» y la prueba M0 los cubre |
| El BMS del pack es de puerto separado | El jack no tiene dónde entrar | El esquema usa `C+/C−`; si el pack es de puerto común, mover el jack a `P+/P−` |
| El fusible de 3 A abre con los dos motores en stall | El robot se apaga al empujar | Se documenta; si pasa, subir a 5 A manteniendo el BMS como protección de fondo |
| El valor del oscilador del HT12E no cae en la ventana | El mando no decodifica | Se anota el valor medido y la alternativa: 470 k con pila de 9 V, 1,1 M con 4,5–5 V |
| El MCP de KiCad no cubre alguna primitiva (jerarquía, símbolos propios) | La hoja queda incompleta | Se cae a editar el `.kicad_sch` directamente; el formato es texto y el proyecto se valida abriéndolo en KiCad |

## 10. Lo que queda a criterio del constructor

- El reparto exacto de las cajas (las nueve hojas son A3).
- El estilo del diagrama de bloques de la hoja raíz.
- Los nombres de los símbolos en la librería y el orden de sus pines gráficos (siempre que el número coincida con la serigrafía).
- El orden de los cuatro pulsadores sobre el mando y qué dirección recibe cada uno.
