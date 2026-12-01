# Esquemas de conexión — robot Learning Kids

> **Qué es:** el proyecto KiCad con el cableado completo del robot, en una hoja por subsistema.
> **Dónde vive:** `../../electronica/` (fuente) · `esquemas/` (exportaciones para esta bóveda).
> **Base:** [[Guía de ensamble y distribución]] §6 y §7 · [[Lista de componentes]]
> **Diseño y decisiones:** [[Esquemas de conexión — diseño]]
> **PDF completo:** `esquemas/esquemas.pdf`

---

## Cómo usar esto en la mesa

Cada hoja es una lista de conexiones disfrazada de dibujo. Lo que está cerca está **cableado**: la cadena de potencia, el altavoz, los motores, el divisor del sensor, las tres cadenas del escudo y los canales del mando se siguen con el dedo de punta a punta.

Lo que viaja lejos lleva **etiqueta**, y esa etiqueta es el nombre del cable: dos pines con la misma etiqueta van juntos, aunque estén en hojas distintas.

1. Busca el módulo que tienes en la mano en la hoja que le toca.
2. Sigue el cable dibujado hasta donde termina, o lee la etiqueta de su pin.
3. Si termina en etiqueta, busca esa misma etiqueta en la hoja del ESP32: ahí está el número de GPIO y su posición física en la placa.

> [!tip] Los pines del ESP32 llevan el nombre de la serigrafía
> El símbolo numera los pines 1 a 44: `1`–`22` son la fila de la izquierda (la de `3V3`, `3V3`, `RST`) y `23`–`44` la de la derecha (la de `TX`, `RX`), contando desde el extremo del módulo con los USB-C hacia abajo. En la hoja verás `IO4`, `IO41`… que es lo que está impreso en la placa como `4`, `41`.

## Las nueve hojas

### 00 · Raíz
![[00_raiz.svg]]
*Índice: las ocho hojas, las dos ramas de tensión y por dónde se cruzan.*

### 01 · Alimentación
![[01_alimentacion.svg]]
*Pack 2S con BMS → fusible 3 A → interruptor → `VBAT`. El LM2596 fabrica el bus de 5 V. El jack de carga entra al BMS. La masa se junta en un solo punto.*

### 02 · ESP32-S3
![[02_esp32.svg]]
*Los 44 pines de la placa. Los 11 pines con aspa no se usan: `RST`, `TX`, `RX`, `IO0`, `IO19`, `IO20`, `IO35`, `IO36`, `IO37`, `IO45`, `IO46`.*

### 03 · Audio
![[03_audio.svg]]
*Micrófono y amplificador comparten `BCLK` y `LRC`. El altavoz vive solo entre `SPK_P` y `SPK_N`.*

### 04 · Pantalla
![[04_pantalla.svg]]
*El TFT y el conector de 12 pines del cuello, hilo por hilo.*

### 05 · Motores
![[05_motores.svg]]
*L298N sin jumpers: la lógica la alimenta el bus de 5 V, no su regulador interno.*

### 06 · Sensores y escudo
![[06_sensores.svg]]
*HC-SR04 con su divisor en `ECHO`, los tres transistores del LED, y el botón de respaldo en GPIO 3.*

### 07 · RF receptor
![[07_rf_receptor.svg]]
*Receptor 433 a 5 V → HT12D → CD4050, que baja las cinco señales a 3,3 V antes de entrar al ESP32.*

### 08 · RF emisor
![[08_rf_emisor.svg]]
*El mando: HT12E, cinco pulsadores —cuatro direcciones y el de escuchar—, oscilador de 1,1 M y el módulo FS1000A.*

| Pulsador | Patrón | Orden |
|---|---|---|
| B2 | solo `D8` en bajo | Avanzar |
| B3 | solo `D9` en bajo | Retroceder |
| B4 | solo `D10` en bajo | Girar izquierda |
| B5 | solo `D11` en bajo | Girar derecha |
| B6 | los cuatro en alto | **Escuchar** |

El de escuchar va directo entre `TE` y `GND_TX`: no toca ningún bit, así que transmite con los cuatro en 1, una combinación que ninguna dirección produce. Al soltar cualquier botón se deja de transmitir y el robot se detiene.

---

## Mapa de pines

| GPIO | Pin físico | Red | Va a |
|---|---|---|---|
| 4 | J1-4 | `BCLK` | INMP441 `SCK` · MAX98357A `BCLK` |
| 5 | J1-5 | `LRC` | INMP441 `WS` · MAX98357A `LRC` |
| 6 | J1-6 | `MIC_SD` | INMP441 `SD` |
| 7 | J1-7 | `AMP_DIN` | MAX98357A `DIN` |
| 15 | J1-8 | `TFT_SCK` | TFT pin 7 |
| 16 | J1-9 | `TFT_MOSI` | TFT pin 6 |
| 17 | J1-10 | `TFT_CS` | TFT pin 3 |
| 18 | J1-11 | `TFT_DC` | TFT pin 5 |
| 8 | J1-12 | `TFT_RST` | TFT pin 4 |
| 9–12 | J1-15…18 | `IN1`…`IN4` | L298N |
| 13–14 | J1-19…20 | `ENA`, `ENB` | L298N |
| — | J1-21 / J1-22 | `5V` / `GND` | Bus de 5 V y masa |
| 1 | J3-4 | `TRIG` | HC-SR04 |
| 2 | J3-5 | `LED_B` | R 1 k → base Q3 |
| 42 | J3-6 | `RF_D8` | HT12D `D8` |
| 41 | J3-7 | `RF_D9` | HT12D `D9` |
| 40 | J3-8 | `RF` | salida 12 del CD4050 ← `VT` del HT12D |
| 39 | J3-9 | `ECHO` | divisor 1 k/2 k del HC-SR04 |
| 3 | J1-13 | `BTN` | botón de respaldo a `GND` |
| 48 | J3-16 | `RF_D10` | salida 6 del CD4050 ← HT12D `D10` |
| 38 | J3-10 | `RF_D11` | salida 10 del CD4050 ← HT12D `D11` |
| 47 | J3-17 | `LED_R` | R 1 k → base Q1 |
| 21 | J3-18 | `LED_G` | R 1 k → base Q2 |

> [!note] IO38/IO48 y el LED de la placa
> `RF_D11` y `RF_D10` usan GPIO 38 y 48, que en la DevKitC-1 comparten línea con su LED RGB. Se acepta que el LED parpadee con la RF; la entrada del LED es de alta impedancia y no impide leer los bits. Si molesta, se desuelda el LED o se mueven esos dos bits a 43/44.

## Las seis reglas que no se negocian

1. **Dos ramas.** Los motores van a `VBAT` por el L298N; la lógica a 5 V por el LM2596. Las dos tensiones no se tocan.
2. **Una sola masa.** Todo se encuentra en el `P−` del BMS. El retorno de los motores no corre por el bus de lógica.
3. **El altavoz solo** entre `SPK+` y `SPK−`. Nunca a un GPIO.
4. **Una sola señal de 5 V** entra directa al ESP32 sin pasar por el búfer: `ECHO`, y lo hace por divisor 1 k/2 k. El bloque de RF también es de 5 V, pero sus cinco señales pasan por el **CD4050**, que las baja a 3,3 V.
5. **El L298N pierde sus tres jumpers**: el de 5 V y los dos de `ENA`/`ENB`. Si se quedan, meten 5 V en GPIO 13 y 14.
6. **Pack y USB-C, no a la vez.** Con el interruptor en ON no se conecta el cable de alimentación.

## Cinco cosas que fallan y cómo se ven

| Síntoma | Causa más probable |
|---|---|
| La pantalla sale en blanco | Orden de los 9 pines del TFT distinto al estándar; o `VCC` a 3,3 V que no alcanza: pásalo a 5 V |
| El altavoz no suena | `SD` del MAX98357A por debajo de 0,16 V (se apaga): puentea `SD` a `Vin` |
| El mando no hace nada | Oscilador: 1,1 M en el emisor y 51 k en el receptor, nunca el mismo valor |
| El sensor no dispara | `TRIG` a 3,3 V contra un HC-SR04 a 5 V; aliméntalo a 3,3 V y quita el divisor |
| El ESP32 se reinicia al arrancar | Faltan los 470 µF de `VBAT` y del bus de 5 V |

## Materiales que añaden los esquemas

| Componente | Cantidad | Para qué |
|---|---|---|
| 1 kΩ | 4 | Divisor de `ECHO` + 3 bases de los transistores |
| 2 kΩ | 1 | Divisor de `ECHO` |
| 10 kΩ | 1 | Pull-up de `TE` en el mando |
| 51 kΩ | 1 | Oscilador del HT12D |
| 1,1 MΩ | 1 | Oscilador del HT12E |
| 100 kΩ | 4 | Pull-up a `VBTX` de los 4 bits del encoder |
| 150 Ω | 3 | Limitación de los dados del LED |
| S8050 | 3 | Conmutar el LED desde 5 V |
| 1N4148 | 4 | Unir cada pulsador de dirección con `TE` |
| Pulsador | 5 | Mando: cuatro direcciones y «escuchar» |
| CD4050 (hex buffer) | 1 | Bajar de 5 V a 3,3 V las cinco señales del HT12D |
| Portapilas 3×AA + interruptor | 1 | Alimentación del mando |
| 470 µF / 25 V | 1 | Reserva en `VBAT` |
| 470 µF / 10 V | 1 | Reserva en el bus de 5 V |
| 100 nF | 5 | Desacoplo del ESP32, amplificador, HT12D, CD4050 y LM2596 |
| Jack DC 8,4 V + cargador 2S | 1 + 1 | Cargar el pack |

## Versión visual

Las mismas conexiones, sin símbolos eléctricos: módulos como cajas, pines como círculos y cada cable con el color que se va a usar. Están en `esquemas-visuales/`.

![[visual_00_portada.svg]]
*Hoja 0 · quién es quién: las nueve piezas y para qué sirve cada una.*

![[visual_01_alimentacion.svg]]
*Hoja 1 · el recorrido de la energía, del pack a cada módulo.*

![[visual_02_esp32.svg]]
*Hoja 2 · la placa: a qué pin entra cada cable.*

![[visual_03_audio.svg]]
*Hoja 3 · micrófono, amplificador y altavoz.*

![[visual_04_pantalla.svg]]
*Hoja 4 · los nueve pines de la pantalla.*

![[visual_05_motores.svg]]
*Hoja 5 · el driver y las dos ruedas.*

![[visual_06_sensores.svg]]
*Hoja 6 · el sensor de distancia y el escudo del pecho.*

![[visual_07_rf_receptor.svg]]
*Hoja 7 · de la antena a la placa: receptor, HT12D y CD4050.*

![[visual_08_rf_emisor.svg]]
*Hoja 8 · el mando: cinco botones, su pila y su antena.*





## Qué es cada pieza: U1, R3, C2…

El inventario de las 60 piezas con su referencia, y la diferencia entre referencia, valor y etiqueta.

→ [[Referencias de los componentes]]

## Diccionario de etiquetas

Cada nombre escrito en las hojas, con quién lo genera y quién lo lee.

→ [[Etiquetas de los esquemas]]

## Para entender cada cable

El recorrido comentado de las nueve hojas, con el porqué de cada valor y los cuatro errores que ya cometimos en este mismo proyecto.

→ [[Lectura comentada de los esquemas]]

## Para cablear pin a pin

La tabla de cada hoja: qué pin, qué nombre tiene, en qué red está y a qué otro pin va. Generada contra el netlist actual, no contra la documentación antigua.

→ [[Cómo se conecta cada esquema]]

## Para quien quiera entenderlo a fondo

El cableado no se aprende de memoria: se aprende midiendo. Hay un plan de estudio de 14 semanas atado a estas mismas hojas, con una práctica por tema.

→ [[Plan de estudio — electrónica y firmware]]

## Cómo se regenera
```
../../electronica/robot_learning_kids.kicad_sch
kicad-cli sch export svg -o _export/svg robot_learning_kids.kicad_sch
kicad-cli sch export pdf -o _export/esquemas.pdf robot_learning_kids.kicad_sch
```

Después se copian los SVG a `robot/manuales/obsidian-docs/esquemas/` con el nombre de su hoja.

---

## Relacionados

- [[Guía de ensamble y distribución]]
- [[Lista de componentes]]
- [[Revisión de esquemas]]
- [[Mapa del proyecto]]
