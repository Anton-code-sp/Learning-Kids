> **Convención:** el **Estado** se infiere de las anotaciones originales: precio registrado sin observación → *Comprado*; «tengo» → *Tengo*; «no comprado» / «sin comprar» / «sin decidir» → *Pendiente*; «sin cotizar» → *Sin cotizar*. Los importes se expresan en MXN.
>
> **Bloqueante:** marca la etapa de `../../compras/guia_compra.md` que no se puede completar hasta resolver el punto indicado. Los cuatro bloqueantes son los renglones 5, 7, 8 y 12.

### Componentes principales

#### 1. Chasis

- **Foto:** ![[Pasted image 20261119223517.png]]
- **Características:**
  - Dimensiones del acrílico: 139 mm (diámetro) × 2.4 mm (espesor)
  - Dimensiones de las ruedas motrices: 68 × 25 mm
  - Dimensiones de la rueda loca: 25 × 12 mm
  - Peso total: 302 g
  - Capa protectora superior e inferior con adhesivo mate
  - Ruedas traseras de goma antideslizante y ruedas locas de nylon duradero
  - Compatible con sensores de velocidad tipo encoder
  - Ideal para prácticas de electrónica, programación y mecánica básica
  - Dimensiones armado: 14.4 × 14 × 6.5 cm
- **Especificaciones:**
  - Voltaje de alimentación: 3 ~ 9 V
  - Relación de caja de engranajes: 1:48
  - Tracción: 2 ruedas motrices y 2 ruedas locas
  - Velocidad sin carga (5 V): 200 rpm / 40 m por minuto
  - Diseño mecánico de fácil armado y ajuste
  - Material: acrílico transparente de alta resistencia
- **Incluye:**
  - 2 × chasis de carro en acrílico transparente
  - 2 × motor de engranajes (1:48)
  - 2 × ruedas encoders de velocidad
  - 2 × llantas
  - 2 × rueda loca
  - 4 × soportes para motor
  - 1 × caja para 2 baterías AA (baterías no incluidas)
  - 1 × kit de tornillos, tuercas y separadores metálicos
- **Cantidad:** 1 kit
- **Costo (MXN):** $186
- **Estado:** Comprado

#### 2. Placa ESP32-S3 (Dual USB-C, N16R8)

- **Foto:** ![[Pasted image 20261119223547.png]]
- **Características:**
  - Modelo N8R2 / N16R8; chip / módulo ESP32-S3-WROOM-1 / 1U
  - Procesador dual-core Xtensa LX7 (32 bits), hasta 240 MHz
  - Memoria: FLASH 8 / 16 MB, PSRAM 2 / 8 MB, ROM 384 KB, SRAM 512 KB + 16 KB SRAM RTC
  - GPIO e interfaces: 45 GPIO, 4 × SPI, 3 × UART, 2 × I²C, 14 táctiles, 2 × ADC, LCD, DVP
  - USB dual Tipo-C (USB OTG + USB-Serial / alimentación)
  - LEDs PWR y RGB (GPIO38)
  - Botones RESET y BOOT
- **Especificaciones:**
  - Voltaje de alimentación: 5 V (USB-C); pines 3V3 y 5 V disponibles
  - Antena PCB integrada
  - WiFi 802.11 b/g/n, hasta 150 Mbps, banda 2.412–2.484 GHz
  - Bluetooth LE 5 + Bluetooth Mesh (125 Kbps, 500 Kbps, 1 Mbps, 2 Mbps)
  - Dimensiones: 57.15 × 27.94 mm
  - Peso: 12.14 g
- **Incluye:** 1 placa
- **Cantidad:** 1
- **Costo (MXN):** $231
- **Estado:** Comprado

#### 3. Micrófono omnidireccional I2S INMP441 (MH-ET LIVE)

- **Foto:**![[Pasted image 20261119223637.png]]
- **Características:**
  - Interfaz digital I2S con datos de alta precisión de 24 bits
  - Relación señal/ruido: 61 dBA
  - Sensibilidad: -26 dBFS
  - Respuesta de frecuencia estable: 60 Hz a 15 kHz
  - Bajo consumo: 1.4 mA
  - PSR alto: -72 dBFS
- **Especificaciones (pines):**
  - SCK: reloj de datos serie para la interfaz I2S
  - WS: selección de palabra de datos en serie I2S
  - L/R: selección de canal izquierdo/derecho (nivel bajo → canal izquierdo; nivel alto → canal derecho)
  - SD: salida de datos en serie I2S
  - VCC: alimentación de entrada, 1.8–3.3 V
  - GND: tierra de alimentación
- **Cantidad:** 1
- **Costo (MXN):** $93
- **Estado:** Comprado
- **Notas:** Micrófono MEMS omnidireccional de alto rendimiento, bajo consumo y salida digital con puerto inferior.

#### 4. Amplificador MAX98357A I2S 3W Clase D

- **Foto:** ![[Pasted image 20261121215617.png]]
- **Características:**
  - Hasta 3.2 W de salida de sonido claro mediante puerto digital I2S
  - Bajo consumo; admite entrada I2S para reproducción en espacios reducidos
  - Ideal para parlantes portátiles, automatización del hogar, sistemas alimentados por batería y aplicaciones integradas
  - Compatibilidad plug and play
- **Especificaciones:**
  - Tipo: chip pequeño
  - Tamaño: aprox. 1.77 × 1.86 cm (0.7 × 0.73 pulgadas)
- **Incluye:** 1 módulo amplificador de sonido MAX98357 I2S
- **Cantidad:** 1
- **Costo (MXN):** $87
- **Estado:** Pendiente
- **Notas:** Anotación original: «$87 pesos, no comprado».

#### 5. Altavoz

- **Características:** Se encontró altavoz de 8 Ω y 1.5 W
- **Especificaciones:** Sin cable
- **Incluye:** 1 bocina
- **Cantidad:** 1
- **Costo (MXN):** ~$39
- **Estado:** Pendiente
- **Bloqueante F4/F6:** El plan pide altavoz de 4 Ω / ~3 W **con cable** para que se escuche en el aula; este es de 8 Ω / 1.5 W y sin cable. Funciona con el MAX98357A, pero suena más bajo: cablear a `SPK+/SPK−` y medir volumen en F6. Si no se escucha, cambiar por uno de 4 Ω (~$40–80, dentro del margen de presupuesto).
- **Notas:** Anotación original: «No he comprado, aprox $39».

#### 6. Sensor de distancia HC-SR04

- **Foto:** ![[Pasted image 20261121212821.png]]
- **Características:** Estándar
- **Incluye:** 1 sensor
- **Cantidad:** 1
- **Costo (MXN):** Sin cotizar
- **Estado:** Sin cotizar

#### 7. Control inalámbrico RF 433 MHz

- **Foto:** ![[Pasted image 20261121220333.png]]
- **Características:**
  - HT12E (codificador): circuito lógico DIP de 14 pines, corriente de salida 20 mA, alimentación 4–12 V
  - Módulos RF transmisor/receptor de bajo costo, ideales para control inalámbrico hasta 100 m, banda libre de 433 MHz
  - Comunicación simplex (solo transmisor → receptor)
  - Compatibles con MCUs y circuitos codificadores/decodificadores; para un control remoto simple se recomiendan HT12D y HT12E
- **Especificaciones:**
  - HT12D (decodificador): DIP de 14 pines, corriente de salida 20 mA, alimentación 4–12 V
  - **Transmisor:** 3.5–12 V; nivel TTL; corriente máx. 40 mA (12 V); oscilador SAW; modulación ASK/OOK; 433.92 MHz; potencia 25 mW (12 V) / 10 mW (5 V); error de frecuencia ±150 kHz máx.; velocidad de transmisión 10 kbps; alcance 20 m sin antena; transferencia 4 kb/s; baud rate recomendado 2400; antena no incluida (cobre de 17 cm recomendada)
  - **Receptor:** 4.5–5 V; corriente de operación 5.5 mA; receptor superregenerativo; modulación ASK/OOK; 433.92 MHz; sensibilidad -100 dBm; velocidad 9.6 kbps; antena no incluida (cobre de 25 cm en espiral, recomendada)
- **Incluye:** Kit módulo RF 433 MHz HT12D HT12E Arduino
- **Cantidad:** 1 kit
- **Costo (MXN):** $95
- **Estado:** Comprado
- **Bloqueante F2/F4:** Lo comprado (foto) es un kit **FS1000A + receptor superregenerativo + HT12E/HT12D**, no el **mando de fábrica con pila + receptor superheterodyne** que pide el plan (§4.1, renglón 7). No trae mando ni antena (solo el pad `ANT`), y el HT12D entrega salidas paralelas, no un pin de datos para GPIO 32. Adaptación: soldar antena recta de ~17 cm, usar el pin `VT` del HT12D (o `DATA` del receptor con `rc-switch`) hacia GPIO 32, armar un emisor con botón + pila y probar en F2 antes de ensamblar. Alternativa: comprar el set superheterodyne compatible ($50–120).

#### 8. Módulo TFT ST7796S 320×480 SPI 3.5 pulgadas

- **Foto:** ![[Pasted image 20261121220604.png]]
- **Características:**
  - Tamaño de la pantalla: 74.5 × 50 mm
  - PCB: 94.8 × 59.19 mm
  - Peso: 41 g
- **Especificaciones:**
  - Modelo: pantalla TFT, chip ST7796S
  - Color de la placa: azul
  - Tipo de panel: TFT (IPS)
  - Voltaje de funcionamiento: 3.3 / 5 VDC
  - Protocolo de comunicación: SPI
  - Resolución: 320 RGB × 480
  - Diagonal: 3.5 pulgadas
  - Pines: 9, sin soldar; puerto paralelo: sí
- **Incluye:** 1 pantalla
- **Cantidad:** 1
- **Costo (MXN):** $211
- **Estado:** Comprado
- **Bloqueante F2/F4:** La foto confirma que vienen solo almohadillas, **sin pines soldados**, y el plan exige «pines soldados» para la prueba de F2. Soldar un header de 9 pines y confirmar que sea el variante **SPI ST7796S a 3.3 V** compatible con TFT_eSPI antes de dar por buena la recepción.

#### 9. Driver de motores L298N

- **Foto:** ![[Pasted image 20261121220724.png]]
- **Características:**
  - Chip L298N, 2 canales (2 motores DC o 1 motor PAP)
  - Voltaje lógico: 5 V
  - Voltaje de operación: 5–35 V
  - Consumo de corriente (digital): 0–36 mA
  - Capacidad de corriente: 2 A (picos de hasta 3 A)
  - Potencia máxima: 25 W
  - Peso: 30 g
  - Dimensiones: 43 × 43 × 27 mm
- **Especificaciones:**
  - Microcontrolador: ATmega328P
  - Voltaje de funcionamiento: 5 V
  - Frecuencia del reloj: 1 MHz
  - Memoria flash: 1 KB
  - SRAM: 1 KB
  - EEPROM: 1 KB
  - Entradas analógicas: 1
  - Pines digitales de E/S: 1
- **Incluye:** 1 módulo puente H
- **Cantidad:** 1
- **Costo (MXN):** $65
- **Estado:** Comprado
- **Notas:** El bloque «Especificaciones» estaba escrito como una tabla anidada rota; se conserva tal cual. Esas características (ATmega328P, 1 MHz, cable USB) parecen copiadas de otro producto y no corresponden al L298N: conviene verificarlas.

#### 10. LED RGB y resistencias

- **Características:** RGB de 4 patas + resistencias 220–330 Ω
- **Cantidad:** 1 juego
- **Costo (MXN):** $0
- **Estado:** Tengo

#### 11. Regulador de 5 V (LM2596)

- **Foto:** ![[Pasted image 20261119224214.png]]
- **Características:**
  - Tipo de regulador: DC-DC
  - Función: step-down
  - Voltaje de entrada: 4.5–40 V
  - Voltaje de salida: 1.5–35 V (ajustable)
  - Corriente máxima de salida: 3 A
  - Potencia: 25 W
  - Frecuencia: 150 kHz
  - Eficiencia de conversión: 92 %
  - Temperatura de funcionamiento: 0–85 °C
  - Altura 4.2 cm, ancho 2.1 cm, largo 1.4 cm
  - Peso: 11 g
  - Salida regulable: sí
  - Protección contra cortocircuito: sí
  - Cortacorriente: sí
- **Especificaciones:**
  - Basado en el regulador LM2596
  - Entrada 4.5–40 V; salida 1.5–35 V ajustable; corriente de salida máxima 3 A
  - Dimensiones: 43 × 20 × 14 mm
  - Frecuencia de switching: 150 kHz
  - Reduce al mínimo el uso de componentes externos para simplificar fuentes de alimentación
  - Permite regular un voltaje mayor a uno menor (p. ej. de 12 V a 5 V, 3.3 V, 2.2 V, etc.)
- **Incluye:** 2 × regulador de voltaje DC-DC LM2596
- **Cantidad:** 2
- **Costo (MXN):** $76
- **Estado:** Comprado

#### 12. Batería

- **Cantidad:** 1 (por definir)
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente
- **Bloqueante F3/F5:** El portapilas del chasis es de **2 AA = 3 V**, pero el LM2596 requiere **≥4.5 V**; un 18650 suelto (3.7 V) tampoco alcanza. Sin esto no enciende el robot ni se integra con el backend. Salida: pack **2S (7.4 V) con protección** para motores vía L298N y alimentar el ESP32 por USB-C / power bank (o el LM2596 desde el pack 2S), manteniendo separadas las ramas de lógica y motores (§2.2).
- **Notas:** Sin decidir o encontrar.

#### 13. Interruptor de corte + fusible

- **Cantidad:** 1 juego
- **Costo (MXN):** Sin cotizar
- **Estado:** Sin cotizar

### Materiales de montaje

#### 14. Protoboard

- **Foto:** ![[Pasted image 20261121221638.png]]
- **Características:**
  - Compatible con cables de calibre 20–29 AWG
  - 2 buses de alimentación
  - Espaciado estándar de 0.1"
  - Compatible con las fuentes para protoboard
  - Vida útil de más de 10.000 inserciones
  - Adhesivo en la parte posterior
  - 400 puntos
  - Excelente calidad de contacto
  - Dimensiones: 85 × 55 × 9 mm
  - Peso: 39 g
- **Incluye:** 5 × protoboard 400 puntos, Proto Arduino
- **Cantidad:** 5
- **Costo (MXN):** $96
- **Estado:** Comprado

#### 15. Jumper Dupont

- **Características:** Macho-macho y macho-hembra de varias longitudes
- **Incluye:** 40 piezas
- **Cantidad:** 40 piezas
- **Costo (MXN):** $0
- **Estado:** Tengo

#### 16. Cable de potencia

- **Características:** AWG 22-24 rojo/negro, para batería → driver → regulador
- **Cantidad:** 2 m
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente

#### 17. Terminales y conectores

- **Foto:** ![[Pasted image 20261119224308.png]]
- **Características:**
  - Bornes de tornillo (si el driver no los trae), conectores JST o del tipo del kit
  - Tipo: borna / clema de conexión
  - Tipo de conexión: tornillo de acero
  - Tipo de anclaje: soldar en PCB
  - Voltaje máximo: 300 V
  - Intensidad máxima: 15 A
  - Polos: 2 pines
  - Rango de temperatura: -30 ~ 120 °C
  - Dimensiones: 9 × 4 × 2 mm
  - Peso: 29 g
- **Incluye:** 20 × clema de 2 pines, terminales de tornillo para PCB Arduino PIC
- **Cantidad:** 20
- **Costo (MXN):** $69
- **Estado:** Comprado

#### 18. Sujetadores

- **Incluye:** sinchos
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente

#### 19. Tornillería y fijación

- **Incluye:** Tornillos, tuercas, abrazaderas para fijar protoboard, pantalla y cabeza al chasis
- **Cantidad:** 1 juego
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente

#### 20. Cabeza del robot — bola

- **Características:** Recipiente redondo plástico de ~12–14 cm (o media esfera) + panel frontal circular ~11–12 cm con ventana rectangular para la pantalla de 3.5"
- **Cantidad:** 1 juego
- **Costo (MXN):** Sin cotizar
- **Estado:** Por definir
- **Notas:** Tal vez se imprima o se arme con otro material.

#### 21. Cinta y aislamiento

- **Incluye:** Cinta aisladora y termocontráctil o manguera
- **Cantidad:** 1
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente

#### 22. Botón de respaldo

- **Incluye:** Momentáneo con cable, cableado en paralelo al GPIO 32 (contingencia si falla el RF en la demo)
- **Cantidad:** 1
- **Costo (MXN):** Sin cotizar
- **Estado:** Pendiente

---

## Materiales que añaden los esquemas de conexión

> **Origen:** [[Esquemas de conexión]]. Son componentes que el cableado exige y que no estaban en la lista original. Todos están en estado *Falta*.

| Componente                               | Cantidad | Para qué                                                  | Estado |
| ---------------------------------------- | -------- | --------------------------------------------------------- | ------ |
| Resistencia 1 kΩ                         | 4        | Divisor de `ECHO` + 3 bases de los transistores           | Falta  |
| Resistencia 2 kΩ                         | 1        | Divisor de `ECHO`                                         | Falta  |
| Resistencia 10 kΩ                        | 1        | Pull-up de `TE` en el mando                               | Falta  |
| Resistencia 51 kΩ                        | 1        | Oscilador del HT12D (receptor)                            | Falta  |
| Resistencia 1,1 MΩ                       | 1        | Oscilador del HT12E (emisor)                              | Falta  |
| Resistencia 100 kΩ                       | 4        | Referencia a masa de los 4 bits del encoder               | Falta  |
| Resistencia 150 Ω                        | 3        | Limitación de los tres dados del LED                      | Falta  |
| Transistor NPN S8050 (TO-92: E-B-C)      | 3        | Conmutar el LED RGB desde el bus de 5 V                   | Falta  |
| Diodo 1N4148                             | 4        | Unir cada pulsador del mando con `TE`                     | Falta  |
| Pulsador momentáneo                      | 5        | Mando: cuatro direcciones y el de escuchar                | Falta  |
| CD4050BE (hex buffer)                    | 1        | Bajar de 5 V a 3,3 V las cinco señales del HT12D          | Falta  |
| Portapilas 3×AA + interruptor deslizante | 1        | Alimentación del mando                                    | Falta  |
| Condensador 470 µF / 25 V                | 1        | Reserva en `VBAT` contra el arranque de los motores       | Falta  |
| Condensador 470 µF / 10 V                | 1        | Reserva en el bus de 5 V                                  | Falta  |
| Condensador 100 nF                       | 5        | Desacoplo local: ESP32, MAX98357A, HT12D, CD4050 y LM2596 | Falta  |
| Jack DC de carga 8,4 V                   | 1        | Entrada de carga del pack 2S                              | Falta  |
| Cargador 2S 8,4 V CC/CV                  | 1        | Cargar el pack                                            | Falta  |

> [!note] Correcciones a esta lista
> El HT12D y el HT12E son **DIP de 18 pines**, no de 14 como dice el renglón 7. Y el oscilador de cada uno lleva un valor distinto: 51 kΩ en el decodificador y 1,1 MΩ en el codificador. El esquema lleva **5** condensadores de 100 nF, no 4. El S8050 es TO-92 (1=E, 2=B, 3=C): guíate por las letras, no por el número.

---

## Relacionados

- [[Guía de ensamble y distribución]]
- [[Esquemas de conexión]]
- [[Referencias de los componentes]]
- [[Mapa del proyecto]]
