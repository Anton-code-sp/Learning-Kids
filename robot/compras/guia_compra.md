# Guía de compra y elaboración — Robot asistente Learning Kids

**Versión:** 1.0  
**Escenario de movimiento:** **B — Móvil sin brazos** (decidido, ver `lista_compra_robot_learning_kids.md` §2)  
**Control de conversación:** mando **inalámbrico RF 433 MHz** (botón en el mando; respaldo cableado en el robot)  
**Cara / expresiones:** pantalla **TFT ST7796S 3.5" 320×480 SPI** como cara completa circular, montada en la cabeza-bola  
**Chasis (ya elegido):** acrílico de 2 niveles, 14×14×6.5 cm (2 motores TT, ruedas, rueda de giro, portapilas)  
**Plazo:** 2 semanas de desarrollo + tiempo de envío de componentes  
**Montaje final:** protoboard **sin soldar**  
**Presupuesto de hardware:** $1,500–$3,000 MXN (objetivo: $2,600–$3,000)  
**Documentos de apoyo:** `propuesta_robot_learning_kids.md` (técnica completa) · `lista_compra_robot_learning_kids.md` (categorías y complejidad)

---

## 1. Información necesaria

### 1.1 Datos que debes reunir antes de comprar (hoy)

| Dato | Por qué | Quién/ dónde |
|---|---|---|
| Fecha de la demo / entrega | Fija el día 0 del plan de 2 semanas | Coordinador del proyecto |
| Contenido exacto del kit | Si trae ESP32, driver, batería o servos, se compra menos | Página del vendedor (lista de piezas) |
| Precio final con envío y fecha de entrega | El envío es el camino crítico del proyecto | Cotización en carrito |
| Voltaje nominal de los motores y del portapilas | Define batería y reguladores | Ficha técnica del kit |
| Si hay Wi-Fi y enchufe en el lugar de la demo | El robot depende de la nube | Escuela |
| Muestras del material docente de Learning Kids | Para probar el prompt y la recuperación de contenido | Docente / plataforma |
| Claves de API disponibles (voz, IA, TTS) | El backend no puede probarse sin ellas | Equipo de software |
| Nivel de ruido del aula | Afecta el micrófono y la ubicación | Observación en el salón |

### 1.2 Información técnica de referencia (para el montaje)

**Comandos de movimiento permitidos** (los únicos que el firmware aceptará): `AVANZAR`, `RETROCEDER`, `GIRAR_IZQUIERDA`, `GIRAR_DERECHA`, `SALUDAR` (giro + expresión de la cara, sin brazos), `DETENER`. La IA **nunca** envía instrucciones directas a los GPIO.

**Estados del LED RGB:** Azul = grabando · Amarillo = procesando · Verde = respuesta lista · Rojo = error/sin conexión.

**Expresiones de la cara (pantalla 3.5"):** ojos abiertos = en espera · parpadeo = escuchando · ojos de "pensando" = procesando · sonrisa = respuesta lista · tachado en rojo = error. La cara es el display completo; el LED RGB queda como respaldo de estado.

**Mapa de pines de referencia** (ESP32 convencional; validar con la placa real):

| Función | GPIO |
|---|---|
| Micrófono INMP441: SCK / WS / SD | 26 / 25 / 33 (L/R a GND) |
| Amplificador MAX98357A: BCLK / LRC / DIN | 26 / 25 / 22 (comparte relojes con el mic) |
| Driver motores: IN1–IN4 | 18 / 19 / 23 / 5 |
| Driver motores: ENA / ENB (PWM) | 21 / 4 |
| Sensor HC-SR04: TRIG / ECHO | 27 / 34 (ECHO **con divisor de tensión**) |
| Mando inalámbrico RF 433 MHz (datos del receptor) | 32 (pull-up interno; botón de respaldo cableado en paralelo) |
| Pantalla TFT ST7796S (SPI): SCK / MOSI / CS / DC / RST | 16 / 17 / 15 / 13 / 14 (evitar 0 y 12 por strap; no usar 18/19/23: van al driver) |

**Flujo de una interacción:** alumno pulsa el mando inalámbrico → el receptor avisa al ESP32 (GPIO 32) → ESP32 captura audio → envía por HTTPS → backend valida → transcribe → recupera material docente → IA genera respuesta → TTS → devuelve texto + audio + acción permitida → robot reproduce la respuesta, muestra la expresión en la cara y ejecuta el giro de saludo.

**Frase de contingencia obligatoria:** *"No encuentro esa información en el material de tu clase; vamos a consultarlo con tu profesor."*

---

## 2. Consideraciones

### 2.1 De compra y logística
- **Pedir hoy:** el envío es el camino crítico. Si supera 4-5 días, comprar local (Mercado Libre/Amazon con entrega rápida) aunque cueste más.
- Confirmar el contenido del kit **antes de pagar**; si no trae ESP32 compatible, ajustar la lista.
- Mantener el techo de $3,000 MXN con reserva de $150–250 para envío o piezas faltantes.
- El presupuesto es de hardware: **APIs, backend e Internet se cotizan aparte.**
- Recortar por Escenario B: no comprar servos sueltos (ver §4.3).
- Comprar mando y receptor **juntos y compatibles** (misma frecuencia, típicamente 433.92 MHz); verificar que el mando traiga pila.
- El control inalámbrico agrega ~$50–120 MXN al presupuesto (ver §4.1, renglón 7).
- **Pantalla TFT 3.5" (~$212 MXN):** verificar **pines soldados**, lógica 3.3 V y precio con envío; la versión táctil no hace falta (si trae, se ignora).
- **Chasis elegido:** confirmar si incluye driver L298N — si no, comprarlo aparte (~$40–80 MXN) — y que el portapilas sea de celdas protegidas.

### 2.2 Eléctricas y de alimentación
- **Separar ramas:** lógica (5 V/3.3 V) vs. motores (voltaje nominal del kit). GND común, pero la corriente de motores no circula por pistas ni cables de señal.
- Batería **con protección**; confirmar voltaje y configuración del portapilas antes de conectar la placa.
- Regulador de 5 V dimensionado al consumo real (amplificador + futuros servos); 3 A como punto de partida.
- El altavoz se conecta **solo** a SPK+/SPK− del amplificador, nunca a un GPIO.
- ECHO del HC-SR04 puede ser de 5 V → divisor de tensión obligatorio (GPIO 34 es solo entrada).
- Interruptor general + fusible; **no cargar baterías** con el robot en uso con estudiantes.
- La pantalla va por **SPI** (GPIO 16/17/15/13/14) alimentada desde 3.3 V; retroiluminación ~40–80 mA. No usar los pines VSPI por defecto (18/19/23): están al driver.

### 2.3 Para protoboard sin soldar
- Motores **a los bornes de tornillo del driver**, nunca a la protoboard (allí solo señal lógica).
- Fijar la protoboard al chasis; sujetar cables con nylon o silicón (la vibración suelta los jumpers).
- Usar jumpers con buena sujeción y longitud mínima; cable de potencia aparte del cableado de señal.
- Validar cada subsistema por separado antes de integrar (falla de audio ≠ falla de red).
- Tener jumpers y módulos de repuesto a la mano: en sin soldar, un pin dañado es común.
- **Antena del receptor RF:** un alambre recto de ~17 cm, alejado del driver y de los motores (el ruido eléctrico de los motores ensucia la señal); probar el alcance con el robot encendido y en movimiento.
- La **cabeza es una pieza desmontable**: deja holgura en los cables de la pantalla y del LED para poder abrirla sin desmontar todo.

### 2.4 De seguridad física
- Cubrir ruedas, engranajes y puntos de pellizco; estabilidad del chasis.
- Parada física de movimiento accesible en el **cuerpo del robot** (interruptor general + parada de motor): el mando inalámbrico no la sustituye.
- Detección frontal de obstáculos y límite de velocidad; supervisión adulta siempre.
- Frase de contingencia de voz también cuando el robot no se pueda mover.
- **Cabeza-bola:** el peso de la pantalla arriba sube el centro de gravedad → aceleración y frenado suaves en firmware, batería montada lo más baja posible y cabeza bien asegurada al chasis.

### 2.5 De tiempo
- **No secuencial:** el software (backend con respuestas simuladas) se desarrolla mientras llega el envío.
- Puerta de decisión al día 11: si todo funciona, brazos como mejora opcional; si no, demo en Escenario B/D.
- Cada etapa del flujo (§3) tiene una verificación: no avanzar sin cumplirla.

### 2.6 Educativa y de privacidad
- Captura de audio **solo al pulsar el mando inalámbrico** (o su respaldo cableado) y solo el tiempo necesario; ninguna escucha continua.
- Respuestas ancladas al material docente; permitir la abstención ante falta de evidencia.
- No prometer que la IA responderá solo con el material solo por incluirlo en el prompt: evaluar respuestas y evitar citas inventadas.
- Minimizar grabaciones y definir retención de datos de menores.

---

## 3. Flujo de elaboración

### 3.1 Diagrama del flujo

```
[Día 0] Pedido de componentes ──────────────┐
                                            ▼ (envío = camino crítico)
[F1] Días 1-3 (en paralelo): Backend con respuestas simuladas
        │                                   │
        ▼                                   ▼
[F2] Recepción → prueba de mesa de cada módulo (motores, mic, ampli, LED, sensor, RF + mando, pantalla TFT)
        │
        ▼
[F3] Ensamblaje mecánico + movimiento (chasis, driver, motores, parada)
        │
        ▼
[F4] Audio, cara y control (INMP441 + MAX98357A + RF + pantalla TFT como cara)
        │
        ▼
[F5] Integración robot ↔ backend (pregunta real → respuesta hablada)
        │
        ▼
[F6] Pruebas: latencia, batería, obstáculos, alcance del mando, respuestas vs. material
        │
        ▼
[Día 12-14] Demo ──(si sobra tiempo y funciona)──▶ [Stretch] Brazos con servos del kit
```

### 3.2 Etapas con actividades y verificación

| Etapa | Días | Actividades | Verificación para avanzar |
|---|---|---|---|
| **F0 Compra** | Hoy | Pedir según §4; si envío > 4-5 días, comprar local | Confirmación de pedido con fecha de entrega |
| **F1 Software paralelo** | 1-3 | Backend Node.js con transcripción/IA/TTS simuladas; probar prompt con material docente | Pregunta de prueba devuelve respuesta simulada y bien formada |
| **F2 Recepción** | Según envío | Prueba de mesa: cada módulo por separado (motores, mic, ampli, LED, sensor, RF con su mando, pantalla) | Cada módulo pasa su prueba individual; el mando activa el ESP32 a ~3 m y la pantalla muestra la figura de prueba |
| **F3 Mecánica y movimiento** | 4-6 | Chasis, driver, motores, parada física, corte del panel frontal de la cabeza (cara circular) y comandos locales (`AVANZAR`, `GIRAR`, `DETENER`) | Robot se mueve y se detiene con comando local, sin Internet |
| **F4 Audio, cara y control** | 7-8 | INMP441 (captura), MAX98357A (reproducción), mando/receptor RF, pantalla TFT con expresiones de la cara, estados de LED | Grabación y reproducción estables; el mando inicia la captura a distancia; la cara muestra las expresiones de los 4 estados |
| **F5 Integración** | 9-11 | HTTPS real robot ↔ backend; transcripción, material docente, TTS; latencia | Pregunta oral completa → respuesta hablada; medición de latencia registrada |
| **F6 Pruebas** | 12-13 | Batería, Wi-Fi inestable, parada, alcance del mando, respuestas vs. material, uso supervisado | Lista de incidencias con arreglo o contingencia definida |
| **F7 Demo** | 14 | Demostración completa | Funciona: pregunta → respuesta basada en material → giro + expresión de la cara |
| **Stretch** | Solo si F5 cumplió el día 11 | Montar servos del kit como brazos | Opcional; si no, queda para versión 2 |

**Regla de oro:** no pasar a una etapa sin cumplir su verificación. Si una etapa se retrasa, se recorta el *stretch* primero y, si hace falta, la movilidad (degradar a voz + LED).

---

## 4. Lista específica de componentes y materiales a comprar

### 4.1 Comprar — obligatorios (si el kit no los incluye)

| # | Componente | Especificación exacta | Cant. | Estimado (MXN) | Verificar antes de comprar |
|---|---|---|---:|---|---|
| 1 | Chasis robótico (ya elegido) | Acrílico 2 niveles 14×14×6.5 cm + 2 motores TT + ruedas + rueda de giro + portapilas | 1 | Según kit elegido | Confirmar si incluye driver y ESP32; voltaje y configuración del portapilas |
| 2 | Placa controladora | ESP32 o ESP32-S3 DevKitC-1 (reutilizar la del kit si es compatible) | 1 | $0–$250 | Compatible con la base; pines libres vs. mapa §1.2 |
| 3 | Micrófono digital | **INMP441** (I2S, 3.3 V) | 1 | $70–$100 | Módulo con pines SCK/WS/SD/L-R |
| 4 | Amplificador I2S | **MAX98357A** (5 V) | 1 | $90–$140 | Que sea el módulo I2S, no un ampli analógico |
| 5 | Altavoz | 4 Ω, ~3 W, con cable | 1 | $40–$80 | Impedancia 4 Ω; tamaño que quepa en la cabeza |
| 6 | Sensor de distancia | **HC-SR04** | 1 | $50–$80 | Módulo estándar; prever divisor para ECHO |
| 7 | Control inalámbrico RF 433 MHz | Mando emisor de fábrica (1 botón, con pila) + receptor superheterodyne (p. ej. RX480E/SYN480R) a 433.92 MHz | 1 juego | $50–$120 | Mando y receptor compatibles en frecuencia; alcance; probar en F2 antes de ensamblar |
| 8 | **Pantalla TFT (la cara)** | **ST7796S 3.5" 320×480 SPI**, lógica 3.3 V (ref.: $211.59 MXN en Mercado Libre) | 1 | ~$212 | Pines soldados; el táctil no hace falta (si trae, se ignora); driver ST7796 en la librería TFT_eSPI |
| 9 | Driver de motores | **L298N** u otro (solo si el chasis no lo incluye) | 1 | $0–$80 | Verificar contenido del kit del chasis |
| 10 | LED RGB + resistencias | RGB de 4 patas + resistencias 220–330 Ω | 1 juego | $20–$50 | Pinout común ánodo/cátodo; funciona como respaldo de estado |
| 11 | Regulador de 5 V | ≥3 A (punto de partida; recalcular con consumo real) | 1 | $100–$180 | Si el kit ya trae uno adecuado, omitir |
| 12 | Batería protegida | Según portapilas del kit (p. ej. 18650 protegida o pack Li-ion) | 1 | (en kit / $100–200) | Voltaje y polaridad del portapilas; protección integrada |
| 13 | Interruptor + fusible | Interruptor general de corte + fusible adecuado | 1 juego | (incluido en cableado) | Corriente máxima del circuito de motores |

### 4.2 Comprar — materiales de montaje (proto sin soldar)

| # | Material | Especificación | Cant. | Estimado (MXN) |
|---|---|---|---:|---|
| 14 | Protoboard sin soldar | Tamaño suficiente para ESP32 + driver + módulos de audio (p. ej. 7×9 cm o mayor) | 1 | $30–$80 |
| 15 | Jumpers Dupont | Macho-macho y macho-hembra, varias longitudes | 1 set (~40 pzas) | $30–$60 |
| 16 | Cable para potencia | AWG 22-24 rojo/negro, para batería → driver → regulador | 2 m | $20–$40 |
| 17 | Terminales y conectores | Bornes de tornillo (si el driver no los trae), conectores JST o del tipo del kit | 1 juego | $20–$50 |
| 18 | Sujetadores | Nylon (cable ties) + silicón en frío o pistola de silicona | 1 juego | $30–$60 |
| 19 | Tornillería y fijación | Tornillos, tuercas, abrazaderas para fijar protoboard, pantalla y cabeza al chasis | 1 juego | $30–$60 |
| 20 | **Cabeza-bola** | Recipiente redondo plástico de ~12–14 cm (o media esfera) + panel frontal circular ~11–12 cm con ventana rectangular para la pantalla de 3.5" | 1 juego | $60–$150 |
| 21 | Cinta y aislamiento | Cinta aisladora y termocontráctil o manguera | 1 | $15–$30 |
| 22 | Botón de respaldo | Momentáneo con cable, cableado en paralelo al GPIO 32 (contingencia si falla el RF en la demo) | 1 | $20–$40 |

### 4.3 NO comprar (Escenario B)

| Componente | Motivo |
|---|---|
| Servomotores MG90S (sueltos) | Vienen en el kit probablemente; se montan solo como mejora opcional (§3 F-Stretch). Si el kit **no** los trae y se quiere el stretch: 2 × $80–$200, opcional |
| Material específico para brazos | Se compra solo si se activa el stretch |
| Driver L298N **si el chasis ya lo trae** | No duplicar; ver §4.1, renglón 9 |
| Pantalla OLED o matriz LED 8×8 | Ya se eligió el TFT 3.5" como cara (§4.1, renglón 8); no comprar dos pantallas |
| Control por Bluetooth/WiFi o segundo ESP32 | El RF 433 MHz es más simple: sin emparejar, sin router, pila propia y firmware mínimo |
| Cámara / módulos de visión | Fuera del alcance (propuesta §14) |
| Tarjeta SD y sensores extra | Fuera del alcance de la versión 1; la pantalla de la cara ya está en §4.1, renglón 8 |

### 4.4 Reutilizar si el kit lo trae (no gastar dos veces)

ESP32 · driver de motores · portapilas/batería · servos (para stretch) · tornillería básica del kit · material de la base.

### 4.5 Resumen de presupuesto

| Concepto | Estimación |
|---|---:|
| Chasis + electrónicos, con control RF y pantalla TFT (§4.1) | $2,350–$2,950 MXN |
| Materiales de montaje y cabeza-bola (§4.2) | $250–$570 MXN |
| Reserva de envío / piezas faltantes | $150–$250 MXN |
| **Total objetivo** | **$2,600–$3,000 MXN** |
| Tope máximo | $3,000 MXN |

*Estimaciones de planificación, no cotizaciones: los rangos de las filas no se suman línea por línea. El precio real del chasis es la variable principal — si el kit costó menos de lo que presupuestó la propuesta ($1,700–2,000), hay margen para la pantalla. Verificar precios con envío antes de pagar. No incluye APIs, backend ni Internet.*
