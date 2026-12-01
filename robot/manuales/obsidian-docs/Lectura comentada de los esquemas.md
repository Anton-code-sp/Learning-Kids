# Lectura comentada de los esquemas

> **Qué es esto:** el recorrido de cada hoja, cable por cable, con el porqué de cada valor y qué pasa si te equivocas ahí.
> **Cómo usarlo:** abre la hoja en el visor y sigue esta nota al lado. Cada número que aparece aquí se puede medir.
> **Base:** [[Esquemas de conexión]] · [[Esquemas de conexión — diseño]] · [[Plan de estudio — electrónica y firmware]]

---

## Cómo leer cualquier hoja en cuatro preguntas

Antes de mirar cables, contesta esto. Sirve para las nueve hojas y para cualquier circuito que veas en tu vida:

1. **¿Qué entra y qué sale?** Tensiones por un lado, señales por el otro.
2. **¿Quién manda?** En cada cable, alguien genera y alguien escucha. Nunca hay dos mandando.
3. **¿Por dónde va la energía y por dónde vuelve?** Si la vuelta no existe, nada funciona.
4. **¿Qué pasa si desconecto esto?** Un cable que no rompe nada es un cable de datos; uno que apaga todo es de alimentación.

Con eso, cualquier hoja se lee en dos minutos y el resto es detalle.

---

## Hoja 1 · Alimentación

**Qué resuelve:** convertir 7,4 V de batería en 5 V estables, y repartirlos sin que los motores hundan el resto.

### El recorrido

1. **`P+` del pack → fusible de 3 A.** El fusible va lo más cerca posible de la batería, porque lo que protege es el cable, no el circuito. Si hay un corto, el fusible abre antes de que el cable se ponga al rojo.
2. **Fusible → interruptor KCD1.** El interruptor corta el positivo, nunca la masa. Así, con el robot apagado, no queda nada vivo.
3. **Interruptor → `VBAT`.** Es la red de 7,4 V. De aquí comen **solo** los motores y el regulador.
4. **`VBAT` → `IN+` del LM2596.** El regulador baja a 5 V.
5. **`OUT+` del regulador → bus de 5 V.** De aquí comen la placa, la pantalla, el audio, el sensor y el bloque de RF.
6. **`P−` del pack → línea de masa.** Y a esa misma línea bajan el regulador, los condensadores y el driver.
7. **Jack de carga → `C+`/`C−` del pack.** No pasa por el fusible ni por el interruptor: la carga entra directamente al BMS.

### Los números

- **Pack 2S:** 8,4 V lleno, 7,4 V nominal, 6,6 V cuando lo cortas para no maltratarlo.
- **Consumo del bus de 5 V:** unos 0,6 A de media y picos de 1,3 A cuando el amplificador golpea.
- **El regulador disipa:** (7,4 − 5) × 0,6 ≈ 1,4 W. Por eso lleva disipador y por eso no conviene subir el consumo.
- **Los motores no pasan por el regulador.** Van directos a `VBAT`. Si pasaran por él, el arranque de las ruedas apagaría la placa.
- **470 µF en `VBAT`:** guarda energía para el golpe de corriente del arranque. Sin él, la tensión del pack cae un instante y el regulador se queda sin margen.
- **470 µF en 5 V:** hace lo mismo del lado de la lógica.

### Dónde se rompe

- **Polaridad invertida en el pack:** destruye el regulador y probablemente la placa. El BMS protege de sobrecorriente, no de que tú conectes al revés.
- **Fusible de 3 A con dos motores bloqueados:** dos TT en bloqueo pueden rozar 2 A cada uno. Si abres el fusible al empujar el robot, sube a 5 A, pero entonces el BMS es tu única protección.
- **Cargar con el robot encendido:** el cargador y el pack se pelean. Nunca.

### Cómo lo compruebas

Con el multímetro, en este orden: continuidad entre `5V` y masa con todo desconectado (no debe pitar), luego 7,4 V en `VBAT`, luego 5,00 ± 0,1 V en el bus.

---

## Hoja 2 · La placa

**Qué resuelve:** decir en qué pin físico entra cada cable.

### Lo que hay que entender

- **31 pines usados, 11 libres.** Los del aspa no se tocan: `RST`, `TX`, `RX`, `IO0`, `IO19`, `IO20`, `IO35`, `IO36`, `IO37`, `IO45` e `IO46`. `IO35`–`IO37` son la PSRAM; `IO19`/`IO20`, el USB.
- **`IO26` a `IO37` no existen en el conector** en esta placa: se los comió la flash y la PSRAM. Por eso el mapa del plan original no servía.
- **`IO38` e `IO48` comparten el LED RGB de la placa.** Se usan para dos bits del mando; el LED puede parpadear con la RF, pero su entrada es de alta impedancia y la señal se lee igual.
- **`IO3` es de arranque**, pero solo elige de dónde viene el depurador. Un botón que lo deja en alto al arrancar no molesta, y por eso el pulsador de respaldo vive ahí.
- **Los pines 3V3 no son una fuente:** entregan lo que el regulador de la placa pueda dar, unos 600 mA. Todo lo que cuelgue de ahí compite con el ESP32.

### Los números

- Corriente disponible en 3,3 V: ~600 mA. Consumes unos 40 mA (micrófono, lógica de pantalla, CD4050), así que hay margen.
- En 5 V, el pin de la placa no entrega nada: **recibe**. La placa se alimenta por ahí.

### Dónde se rompe

- Meter 5 V en un GPIO. Casi todos los pines aguantan 3,6 V como máximo. Es la forma más rápida de matar un ESP32.

---

## Hoja 3 · Audio

**Qué resuelve:** que el robot oiga y hable. Dos módulos que **comparten reloj**.

### El recorrido

1. **`VDD` del micrófono → 3,3 V, `GND` → masa.** El INMP441 no tolera 5 V.
2. **`L/R` → masa.** Con eso el micrófono ocupa el canal izquierdo.
3. **`SCK` del micrófono y `BCLK` del amplificador comparten un cable** (`BCLK`), y **`WS`/`LRC` comparten otro.** Es un solo reloj para los dos: por eso se llaman señales de bus.
4. **`SD` del micrófono → `MIC_SD` → GPIO 6.** Es la voz, en un solo cable.
5. **`DIN` del amplificador → `AMP_DIN` → GPIO 7.** Es lo que hay que reproducir.
6. **`SPK+` y `SPK−` → altavoz.** Salidas diferenciales: no van a masa nunca.
7. **`SD` del amplificador → `Vin`.** Queda siempre encendido.

### Los números

- **Micrófono:** 1,4 mA. Nada.
- **Amplificador:** con 5 V y 8 Ω puede dar ~1,5 W; en reposo ~10 mA, pero en un golpe de sonido pide 300–500 mA. De ahí el condensador de 100 nF al lado y el de 470 µF en el bus.
- **`GAIN` al aire = 9 dB.** Si algún día suena bajo, se puentea a `Vin` para 6 dB o a masa para 12 dB.
- **`SD` a `Vin`:** con más de 1,4 V el amplificador reproduce el canal izquierdo. Justo lo que queremos, porque el micrófono también está en el izquierdo.

### Dónde se rompe

- **Invertir `VDD` y `GND` del micrófono:** lo destruye al instante.
- **Altavoz a masa:** quema la etapa de salida.
- **Poner el amplificador en 3,3 V:** funciona, pero suena mucho más bajo.

---

## Hoja 4 · Pantalla

**Qué resuelve:** llevar nueve señales por el cuello hasta la cabeza.

### El recorrido

1. **`VCC` y `LED` → 3,3 V.** El `LED` es la luz de fondo: con él apagado no se ve nada, y por eso va fijo a 3,3 V.
2. **`CS` → GPIO 17.** «Es para mí»: sin esto, la pantalla ignora todo.
3. **`RESET` → GPIO 8.** La placa reinicia la pantalla al arrancar.
4. **`DC` → GPIO 18.** Le dice si lo que llega es una orden o un píxel. Es el pin que más confunde.
5. **`SDI` → GPIO 16 y `SCK` → GPIO 15.** Datos y reloj.
6. **`SDO` sin conectar.** La pantalla solo recibe; no necesita contestar.

### Los números

- **Corriente:** unos 25 mA de lógica y 80–100 mA de luz de fondo. Es el segundo consumidor del robot después del amplificador.
- **Velocidad:** el chip aguanta 40 MHz, pero con cables Dupont de 30 cm lo realista es 20–27 MHz. Si aparecen franjas o se queda en blanco, baja la velocidad antes de sospechar del cableado.

### Dónde se rompe

- **`CS`, `DC` y `RESET` cruzados:** pantalla en blanco. Es el 90 % de los casos.
- **Pines sin soldar:** el módulo viene con almohadillas. Sin header, no hay contacto.

---

## Hoja 5 · Motores

**Qué resuelve:** mover dos ruedas en los dos sentidos y a varias velocidades.

### El recorrido

1. **`+12V` del driver (que en realidad es `VBAT`) → 7,4 V.** El nombre del borne es comercial; el chip acepta de 5 a 35 V.
2. **`GND` → masa.** Por aquí vuelve toda la corriente de los motores, y por eso su cable es el más grueso.
3. **`5V` del driver → bus de 5 V.** Es la **entrada** de lógica del chip, no una salida: los jumpers se quitaron justamente para eso.
4. **`IN1` e `IN2` → una rueda; `IN3` e `IN4` → la otra.** Un par por motor: uno en alto y otro en bajo gira en un sentido; al revés, en el otro; los dos en alto, frena.
5. **`ENA` y `ENB` → PWM.** La velocidad, no la dirección.
6. **`OUT1`/`OUT2` → motor izquierdo, `OUT3`/`OUT4` → derecho.**

### Los números

- **Caída del L298N:** 1,8 a 3,2 V a 1 A. Con 7,4 V de pack, a los motores llegan unos 5 V. Es deseable: los TT son de 3–6 V.
- **Calor:** a 1 A disipa ~2 W. El disipador no es decorativo.
- **Corriente de bloqueo:** un TT puede pedir 1 A. Dos a la vez, 2 A. De ahí el fusible y el BMS.
- **Frecuencia de PWM:** por encima de 20 kHz para que no zumben los motores.

### Dónde se rompe

- **Dejar los jumpers puestos:** el módulo mete 5 V en los GPIO de `ENA`/`ENB`.
- **Alimentar los motores desde el bus de 5 V:** el regulador se apaga en cada arranque.

---

## Hoja 6 · Sensores y escudo

**Qué resuelve:** medir distancia y dar luz al pecho. Son dos circuitos que solo comparten la hoja.

### El divisor, paso a paso

1. El sensor devuelve `ECHO` a **5 V**, y eso no puede entrar a la placa.
2. **`ECHO` → 1 kΩ → nodo → 2 kΩ → masa.** En el nodo quedan:

   **5 V × 2 k / (1 k + 2 k) = 3,33 V**

3. Por el divisor pasan 1,67 mA: suficiente para que la señal sea firme y poco para cargar al sensor.
4. El nodo va a **GPIO 39**.

Si cambias las resistencias, cambia la cuenta: con 1 k y 1 k tendrías 2,5 V, que el ESP32 lee mal.

### El escudo, dado por dado

1. **El común del LED va a 5 V.** Es de ánodo común: la corriente entra por ahí y sale por cada color.
2. **Cada color baja por su resistencia de 150 Ω** hasta el colector de su transistor.
3. **El emisor va a masa.** Cuando el transistor conduce, cierra el camino.

   Rojo: (5 − 2,0 − 0,2) / 150 ≈ **19 mA**
   Verde y azul: (5 − 3,2 − 0,2) / 150 ≈ **11 mA**

   Por eso el rojo se ve más fuerte: no es un fallo, es la física del dado.

4. **La base va por 1 kΩ al GPIO.** Con 3,3 V: (3,3 − 0,7) / 1 k = 2,6 mA de base. Con una ganancia de 100, el transistor podría mover 260 mA; solo necesita 19. Está saturado, que es como debe estar un interruptor.

### El botón

Va entre **GPIO 3** y masa, con el pull-up interno de la placa. Suelto lee alto; apretado, bajo.

### Los números del sensor

El HC-SR04 lanza un pulso de ultrasonido y mide cuánto tarda el eco. El sonido viaja a 343 m/s, o sea **58 µs por centímetro** de ida y vuelta. La placa solo tiene que medir el ancho del pulso y dividir.

### Dónde se rompe

- **Sin divisor en `ECHO`:** 5 V al GPIO.
- **Transistor al revés:** no conmuta y el dado queda siempre encendido o siempre apagado.
- **LED de cátodo común con esta conexión:** no enciende ninguno. Habría que cambiar los NPN por PNP.

---

## Hoja 7 · Mando, receptor

**Qué resuelve:** convertir una señal de radio en cuatro bits que la placa pueda leer sin quemarse.

### El recorrido

1. **La antena recibe 433,92 MHz** y el receptor la convierte en un tren de pulsos en `DATA`.
2. **`DATA` → `DIN` del HT12D.** El HT12D busca su dirección; si no coincide, ignora todo.
3. **`A0` a `A7` a masa.** La dirección del receptor es cero, y el mando tiene que decir cero también.
4. **`OSC1` y `OSC2` con 51 kΩ.** Marca el ritmo al que el decodificador muestrea.
5. **`VT` se pone en alto solo cuando la trama es válida.** Ese pin es el que te dice «esto es una orden de verdad».
6. **`D8` a `D11` guardan los cuatro bits.** Y aquí está el detalle: **son un latch**. Conservan el último valor aunque la radio se calle. Por eso `VT` es imprescindible.
7. **Las cinco señales pasan por el CD4050**, que baja de 5 a 3,3 V sin cambiar nada más.
8. **El CD4050 se alimenta a 3,3 V**, pero sus entradas aguantan 5 V. Es exactamente para lo que sirve ese chip.

### Los números

- **HT12D a 5 V, 51 kΩ:** oscila cerca de 150 kHz.
- **CD4050:** consume ~1 mA y solo tiene que mover cinco entradas de GPIO, que son de altísima impedancia.
- **Alcance:** 20–30 m sin antena, más con ella. En un aula sobra.

### Dónde se rompe

- **Conectar las salidas del HT12D directas a la placa:** 5 V en cuatro pines. Esto es lo que el CD4050 evita.
- **Direcciones distintas entre mando y receptor:** no decodifica nunca, y no hay síntoma visible.
- **Osciladores con el mismo valor:** el decodificador y el codificador tienen que correr a ritmos distintos, en proporción de ~50 a 1.

---

## Hoja 8 · Mando, emisor

**Qué resuelve:** que un niño pueda dar cinco órdenes con un aparato de pilas.

### El recorrido

1. **3 pilas AA → interruptor → `VBTX`.** 4,5 V para el HT12E y el transmisor.
2. **Cuatro resistencias de 100 k suben cada bit a `VBTX`.** Así, en reposo, los cuatro bits valen 1.
3. **Cada botón baja su bit a masa.** Al apretarlo, ese bit vale 0.
4. **El diodo lleva el bit bajo hasta `TE`.** Su ánodo está en `TE` y su cátodo en el bit: cuando el bit cae, el diodo conduce y arrastra `TE`. Así el mando **solo transmite mientras aprietas**.
5. **`R15` de 10 k mantiene `TE` en alto cuando no hay nada apretado.**
6. **El botón de escuchar va directo entre `TE` y masa, sin tocar bits.** Resultado: transmite con los cuatro en 1, una combinación que ninguna dirección produce.
7. **`OSC1` y `OSC2` con 1,1 MΩ.** Un ritmo mucho más lento que el del receptor.
8. **`DOUT` → `FS1000A`,** y de ahí a la antena.

### Los números

- **La antena de 17 cm no es un número al azar:** a 433,92 MHz la onda mide 69 cm, y un cuarto de onda son **17,3 cm**. Es la antena más simple que funciona.
- **Relación de osciladores:** 150 kHz del decodificador contra ~3,25 kHz del codificador da unos 46 a 1, cerca del 50 a 1 que pide el fabricante.
- **Consumo:** unos 10 mA transmitiendo, casi nada en reposo. Con tres AA dura meses.

### Dónde se rompe

- **Diodos al revés:** `TE` se queda siempre en bajo y el mando transmite sin parar; las pilas duran una semana y el robot nunca se detiene solo.
- **Poner 51 k en los dos osciladores:** no se sincronizan.
- **Sin antena:** alcanza metros, pero no el aula.

---

## Los cuatro errores que ya cometimos

Vale la pena tenerlos presentes porque son los mismos que aparecen en cualquier proyecto:

| Error | Qué pasaba | Cómo se notaba |
|---|---|---|
| El LED quedó con el dado cortocircuitado | La resistencia, el dado y el colector eran el mismo nodo | El escudo no encendía nunca y las resistencias se calentaban |
| Los osciladores del mando y del receptor compartían nombres | Los dos osciladores quedaron en paralelo | El mando no hacía nada, sin ningún síntoma visible |
| Los diodos de `TE` al revés | `TE` siempre en bajo | Transmitía sin parar, sin ahorro y sin parada automática |
| El botón de respaldo sobre el mismo pin que `VT` | Un pulsador y una señal de estado mezclados | El botón reproducía la última orden recibida, no «avanzar» |

Los cuatro son de la misma familia: **dos cosas que parecen una**. Casi todos los fallos de un circuito así son eso.

---

## Cómo comprobar que entendiste

Sin mirar las hojas, contesta:

1. ¿Por qué el fusible va antes del interruptor y no después?
2. ¿Por qué los motores no se alimentan del bus de 5 V?
3. ¿Qué pasa si quito el CD4050 y conecto el HT12D directo?
4. ¿Por qué el rojo del escudo brilla más que el azul?
5. ¿Por qué el mando se detiene solo al soltar el botón?

Si las cinco salen sin dudar, ya no estás leyendo un dibujo: estás leyendo un circuito.
