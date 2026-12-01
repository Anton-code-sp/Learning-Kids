# Plan de estudio — electrónica y firmware del robot

> **Para qué:** entender lo que ya está dibujado, no romper módulos al conectarlos, y poder revisar un diseño sin depender de nadie.
> **Cómo se usa:** un tema por semana. La práctica se hace **antes** de pasar al siguiente; si no puedes predecir el resultado antes de medir, repite el tema.
> **Duración realista:** 14 semanas a 2–3 h por semana. Se puede comprimir a 8 si ya trabajas con hardware.
> **Base:** [[Esquemas de conexión]] · [[Guía de ensamble y distribución]] · [[Lista de componentes]]

---

## La regla que ordena todo

Un tema está aprendido cuando puedes **predecir un número y luego comprobarlo con el multímetro**. No cuando puedes repetir la explicación.

Ejemplo: "en el divisor de `ECHO` debe haber 3,33 V". Si lo predices y mides 3,31 V, aprendiste. Si mides 1,2 V, tienes una pregunta mejor que la que tenías.

---

## Nivel 0 · antes de tocar nada (semana 1)

| # | Tema | Qué dominar | Práctica | Hecho |
|---|---|---|---|---|
| 0.1 | Seguridad con litio | Qué hace un BMS, por qué un pack se hincha, por qué no se carga y se usa a la vez | Localiza `+` y `−` en los ocho módulos y anótalos en una tabla | [ ] |
| 0.2 | El multímetro | Continuidad, tensión continua, corriente, y cómo no hacer un corto con la punta | Mide el pack, el bus de 5 V y el de 3,3 V antes de conectar el ESP32 | [ ] |
| 0.3 | Cortocircuito y fusible | Por qué el fusible va en serie y por qué 3 A | Mide continuidad entre `5V` y `GND` con todo desconectado: no debe pitar | [ ] |

> [!warning] No avances al nivel 1 sin haber hecho 0.2
> Todos los diagnósticos posteriores dependen de saber medir bien. Es la única semana que no se puede saltar.

---

## Nivel 1 · electricidad (semanas 2–5)

| # | Tema | Por qué en tu robot | Práctica | Hecho |
|---|---|---|---|---|
| 1.1 | Ley de Ohm, potencia, serie y paralelo | Todo lo demás se apoya en esto | Calcula el divisor `1 k` / `2 k` de `ECHO`, predice 3,33 V y mídelo | [ ] |
| 1.2 | Niveles lógicos 3,3 V y 5 V | El error más caro posible: 5 V en un pin del ESP32 | Mide las cinco salidas del HT12D a un lado y otro del CD4050 | [ ] |
| 1.3 | Resistencias: pull-up, pull-down, limitar corriente | Los 100 k del mando y los 150 Ω del escudo | Calcula la resistencia del LED rojo a 5 V y 10 mA, y mide la corriente real | [ ] |
| 1.4 | Diodos y transistores como interruptores | Los 1N4148 del `TE` y los S8050 del escudo | Monta en protoboard un LED con su transistor y enciéndelo desde un GPIO | [ ] |
| 1.5 | Condensadores y desacoplo | Los 470 µF que evitan que el robot se reinicie | Mide el bus de 5 V al arrancar los motores, con y sin el condensador | [ ] |

**Sabes que terminaste el nivel 1 cuando** puedes explicar, con el esquema delante, por qué el divisor de `ECHO` lleva dos resistencias y no una.

---

## Nivel 2 · alimentación, motores y buses (semanas 6–10)

| # | Tema | Por qué en tu robot | Práctica | Hecho |
|---|---|---|---|---|
| 2.1 | Fuentes conmutadas: buck, *dropout*, eficiencia | El LM2596 deja de regular cerca del corte | Alimenta el regulador con 8,4 / 7,4 / 6,8 / 6,4 V y anota dónde cae la salida | [ ] |
| 2.2 | Baterías 2S, BMS y carga CC/CV | Tu bloqueante más serio y el que más dinero mueve | Lee la etiqueta del BMS, calcula la autonomía con el consumo medido | [ ] |
| 2.3 | Motores DC: corriente de arranque y de bloqueo | Dimensiona fusible, BMS y driver | Mide la corriente de un motor al arrancar y al bloquearlo con la mano | [ ] |
| 2.4 | Puente H y PWM | Por qué el L298N pierde 2 V y cómo se controla la velocidad | Rampa de velocidad de 0 a 100 % y mide la tensión en el motor | [ ] |
| 2.5 | Buses: SPI, I2S y UART | La pantalla, el audio y la consola | Con analizador lógico: mira `SCK`/`MOSI` de la pantalla y `BCLK`/`LRC`/`SD` del micrófono | [ ] |
| 2.6 | El ESP32-S3 en concreto | Pines de arranque, flash y PSRAM ocupadas | Haz tu propio mapa de pines y compáralo con la hoja 2 | [ ] |

**Sabes que terminaste el nivel 2 cuando** puedes decir, sin mirar, cuánta corriente pide el robot al arrancar y qué pasa con la batería si está a media carga.

---

## Nivel 3 · diseño y firmware (semanas 11–14 y en adelante)

| #   | Tema                                      | Por qué                                                    | Práctica                                                                                 | Hecho |
| --- | ----------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----- |
| 3.1 | Leer hojas de datos                       | La habilidad de mayor rendimiento de todo el plan          | Del MAX98357A extrae: alimentación, corriente, ganancia, qué hace `SD` y qué hace `GAIN` | [ ]   |
| 3.2 | Esquemático, red y ERC                    | Revisar un diseño antes de comprarlo                       | Sigue una red de punta a punta en el netlist; provoca un error y míralo en el ERC        | [ ]   |
| 3.3 | Presupuesto de energía                    | Decidir condensadores, fusible y pack con números          | Suma el consumo de los nueve módulos, añade los picos y compáralo con el pack            | [ ]   |
| 3.4 | Radiofrecuencia básica                    | Antena, alcance y por qué el receptor necesita 5 V limpios | Mide el alcance con y sin la antena de 17 cm                                             | [ ]   |
| 3.5 | Firmware: máquina de estados y `millis()` | La parada por pérdida de señal es firmware, no hardware    | Convierte la tabla del mando en una máquina de estados con tiempo límite                 | [ ]   |
| 3.6 | Integración: voz, placa y backend         | Unir las piezas del proyecto completo                      | Pregunta → respuesta hablada → giro de saludo, sin bloqueos                              | [ ]   |

> [!tip] El 3.5 es el que más te va a servir
> Casi todo lo que falla en un robot de este tipo falla en el firmware: esperas bloqueantes, rebotes, tiempo límite. Un fin de semana con `millis()` vale más que un mes de teoría.

---

## Las cuatro prácticas grandes

No son ejercicios de clase: son cosas que tu robot necesita y que además te enseñan.

### A · La tabla de verdad del mando
Escribe en papel las cinco combinaciones (cuatro bits y el de escuchar), con qué botón las produce y qué debe hacer el robot. Después conviértelo en código. Si la tabla está bien, el código es corto.

### B · El mapa de consumos
Mide cada módulo por separado y arma una tabla: módulo, tensión, corriente en reposo, corriente en pico. Compara con la hoja 1. Ahí entiendes por qué el pack y el fusible son lo que son.

### C · El punto de *dropout*
Alimenta el LM2596 con una fuente variable y encuentra en qué tensión deja de dar 5,00 V. Contrasta con lo que dice la nota de la hoja 1. Es la observación que hizo el revisor, comprobada por ti.

### D · Seguir una red
Toma `BCLK` en el netlist y sigue todos sus nodos: micrófono, amplificador y placa. Después hazlo con `GND`. La segunda es la que enseña de verdad, porque la masa tiene cincuenta nodos.

---

## Recursos, en orden de utilidad

| Para | Qué usar |
|---|---|
| Fundamentos con dibujos | *Practical Electronics for Inventors* (Scherz). Es de consulta, no se lee de corrido |
| Lo básico explicado corto | All About Circuits, capítulos de DC y de lógica digital |
| ESP32-S3 | Documentación de Espressif + Random Nerd Tutorials para ejemplos concretos |
| Buses | Los artículos de SPI e I2S de SparkFun; para I2S, los ejemplos de ESP-IDF |
| Baterías | Battery University (las secciones de litio y de carga) |
| KiCad | Documentación oficial y el tutorial «Getting to Blinky» |
| Tus propios componentes | Las hojas de datos de INMP441, MAX98357A, ST7796S, L298N, HT12D y FS1000A |

---

## Lo que puedes dejar para después

Diseño de PCB, soldadura SMD, integridad de señal y ajuste fino de RF. Nada de eso hace falta para este robot. Si algún día quieres fabricar la placa en vez de usar protoboard, entonces sí.

---

## Cómo encaja con las nueve hojas

| Semana | Hoja que puedes leer mejor |
|---|---|
| 1 | Hoja 1 · alimentación, para reconocer cada pieza |
| 2–3 | Hoja 6 · el divisor del sensor |
| 4–5 | Hoja 6 · el escudo y sus transistores |
| 6–7 | Hoja 1 · el regulador y los condensadores |
| 8 | Hoja 5 · motores y driver |
| 9–10 | Hoja 3 · audio y hoja 4 · pantalla |
| 11–12 | Hoja 7 · el receptor y el CD4050 |
| 13–14 | Hoja 8 · el mando, y el firmware que lo lee |

---

## Seguimiento

| Semana | Tema | Fecha | Hecho |
|---|---|---|---|
| 1 | Seguridad y multímetro | | [ ] |
| 2 | Ley de Ohm y divisor | | [ ] |
| 3 | Niveles lógicos | | [ ] |
| 4 | Resistencias y transistores | | [ ] |
| 5 | Condensadores | | [ ] |
| 6 | Fuentes conmutadas | | [ ] |
| 7 | Baterías | | [ ] |
| 8 | Motores y PWM | | [ ] |
| 9 | Buses | | [ ] |
| 10 | El ESP32-S3 | | [ ] |
| 11 | Hojas de datos | | [ ] |
| 12 | Esquemático y ERC | | [ ] |
| 13 | Energía y RF | | [ ] |
| 14 | Firmware | | [ ] |

---

## Relacionados

- [[Esquemas de conexión]]
- [[Guía de ensamble y distribución]]
- [[Mapa del proyecto]]
